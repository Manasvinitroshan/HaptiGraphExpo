/**
 * session.js
 *
 * Experimental-mode session: a pure, deterministic state machine (given a
 * seed and a clock). The UI renders getView() and calls the action methods;
 * every step is reported to `log` for the persistent research log.
 *
 * Integrity rules (approved 2026-12-04; audit B1, C2, C9):
 * - getView() is the ONLY participant-facing output. It never contains the
 *   expression, stimulus id, template, or any answer key.
 * - Test trials give no correctness feedback; only practice trials do.
 * - Results are available only once the session is complete.
 * - Each stimulus is used at most once per session.
 * - Conditions are assigned by counterbalancing, not chosen by the participant.
 *   'fixed' is pinned to the default preset; 'adaptive' gets one bandit
 *   decision per TEST trial (practice trials use the default preset).
 *
 * Phases: block_intro → trial_intro → explore → questions (→ feedback, practice
 * only) → reconstruction (test only) → trial_done → … → complete | aborted.
 */

import { DEFAULT_PRESET, HAPTIC_PRESETS, PRESET_IDS } from '../constants/hapticPresets';
import { ENCODING } from '../constants/encodingConfig';
import { encodeGraph } from '../feedback/encoding';
import { createTrialBandit } from '../ml/trialBandit';
import { parseEquationAdvanced } from '../utils/graphParser';
import { mulberry32, newSeed, randomId } from '../utils/rng';
import { assignOrder } from './counterbalance';
import { QUESTION_VERSION, generateQuestions, isCorrect, scoreResponses, toPublicQuestion } from './questions';
import { PRACTICE_POOL, STIMULUS_VERSION, STUDY_DOMAIN, TEST_SETS } from './stimuli';

export const SESSION_SCHEMA_VERSION = 1;

export const CONDITION_LABELS = {
  audio: 'Sound only',
  fixed: 'Sound and vibration',
  adaptive: 'Sound and vibration with changing settings',
};

const SOUND_TEXT = 'Pitch shows height: a higher pitch means a higher point on the curve. Landmark sounds mark peaks, valleys and places where the curve meets the horizontal axis.';
const VIBRATION_TEXT = 'Vibration shows slope: single pulses mean the curve is going up, double pulses mean it is going down, and light ticks mean it is flat. Stronger pulses mean steeper.';

const CONDITION_INSTRUCTIONS = {
  audio: `In this part you will only hear the graphs. ${SOUND_TEXT} There is no vibration.`,
  fixed: `In this part you will hear and feel the graphs. ${SOUND_TEXT} ${VIBRATION_TEXT}`,
  adaptive: `In this part you will hear and feel the graphs. ${SOUND_TEXT} ${VIBRATION_TEXT} The vibration strength setting may change between graphs; you will hear which setting is used.`,
};

const CODE_PATTERN = /^[A-Za-z0-9_-]{1,20}$/;

function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Builds the ordered trial plan for one participant.
 * @returns {{ conditionOrder, setOrder, orderIndex, blocks, trials }}
 */
export function buildPlan({ participantNumber, includeAdaptive = false, practicePerBlock = 2, rng }) {
  const { conditionOrder, setOrder, orderIndex } = assignOrder(participantNumber, { includeAdaptive });
  const trials = [];
  const blocks = conditionOrder.map((condition, b) => {
    const practice = PRACTICE_POOL[b].slice(0, practicePerBlock).map((s, k) => ({
      trialId: `${b + 1}-p${k + 1}`, blockIndex: b, condition, kind: 'practice', indexInKind: k,
      stimulus: { id: s.id, expression: s.expression, set: 'practice' },
    }));
    const test = shuffle(TEST_SETS[setOrder[b]], rng).map((s, k) => ({
      trialId: `${b + 1}-t${k + 1}`, blockIndex: b, condition, kind: 'test', indexInKind: k,
      stimulus: { id: s.id, expression: s.expression, set: setOrder[b], template: s.template },
    }));
    trials.push(...practice, ...test);
    return { blockIndex: b, condition, setId: setOrder[b], practiceCount: practice.length, testCount: test.length };
  });
  return { conditionOrder, setOrder, orderIndex, blocks, trials };
}

/**
 * @param {{
 *   participantCode: string, participantNumber: number, includeAdaptive?: boolean,
 *   seed?: number, now?: () => number, log?: (event: object) => void,
 *   sessionId?: string, epsilon?: number, practicePerBlock?: number, appVersion?: string,
 * }} options
 */
export function createStudySession(options) {
  const {
    participantCode, participantNumber, includeAdaptive = false,
    seed = newSeed(), now = () => Date.now(), log = () => {},
    epsilon = 0.2, practicePerBlock = 2, appVersion = 'unknown',
  } = options;
  if (!CODE_PATTERN.test(String(participantCode ?? ''))) {
    throw new Error('Use a study code of letters, numbers, - or _ (for example P01). Never use a name.');
  }

  const rng = mulberry32(seed);
  const plan = buildPlan({ participantNumber, includeAdaptive, practicePerBlock, rng });
  const sessionId = options.sessionId ?? randomId('S', rng);
  const bandit = includeAdaptive
    ? createTrialBandit({ arms: PRESET_IDS, epsilon, seed: (seed ^ 0x5bd1e995) >>> 0 })
    : null;

  const results = [];
  let phase = 'block_intro';
  let blockIndex = 0;
  let trialIndex = -1;
  let cur = null;          // runtime state of the current trial

  // Logging failures must not stop a session, but they must be visible: the
  // experimenter screen shows getLogErrorCount() (a silent loss of e.g.
  // session_start was caught by the export tests).
  let logErrors = 0;
  const emit = (type, data = {}) => {
    try {
      const r = log({ type, t: now(), sessionId, ...data });
      if (r && typeof r.catch === 'function') r.catch(() => { logErrors += 1; });
    } catch {
      logErrors += 1;
    }
  };

  emit('session_start', {
    schemaVersion: SESSION_SCHEMA_VERSION,
    appVersion,
    participantCode,
    participantNumber,
    includeAdaptive,
    seed,
    conditionOrder: plan.conditionOrder,
    setOrder: plan.setOrder,
    orderIndex: plan.orderIndex,
    stimulusVersion: STIMULUS_VERSION,
    questionVersion: QUESTION_VERSION,
    encoding: ENCODING,
    domain: STUDY_DOMAIN,
    plan: plan.trials.map((t) => ({ trialId: t.trialId, condition: t.condition, kind: t.kind, stimulusId: t.stimulus.id })),
    bandit: bandit ? { arms: PRESET_IDS, epsilon, policy: 'epsilon-greedy, sample-average, per test trial' } : null,
  });

  const require = (expected, action) => {
    const ok = Array.isArray(expected) ? expected.includes(phase) : phase === expected;
    if (!ok) throw new Error(`${action} is not allowed in phase "${phase}".`);
  };

  function loadTrial(index) {
    const t = plan.trials[index];
    const graph = parseEquationAdvanced(t.stimulus.expression, STUDY_DOMAIN);
    const questions = generateQuestions(graph);
    let preset = t.condition === 'audio' ? null : DEFAULT_PRESET;
    let decision = null;
    if (t.condition === 'adaptive' && t.kind === 'test') {
      decision = bandit.selectArm();
      preset = decision.arm;
    }
    const encoded = encodeGraph(graph, { condition: t.condition, preset: preset ?? DEFAULT_PRESET });
    trialIndex = index;
    cur = {
      plan: t, graph, questions, encoded, preset, decision,
      responses: [], questionIndex: 0, plays: 0,
      exploreStart: null, exploreEnd: null, questionShownAt: null,
      reconStart: null, reconEnd: null, lastCorrect: null,
    };
    phase = 'trial_intro';
    emit('trial_start', {
      trialId: t.trialId, blockIndex: t.blockIndex, condition: t.condition, kind: t.kind,
      stimulusId: t.stimulus.id, expression: t.stimulus.expression, set: t.stimulus.set,
      preset, questionIds: questions.map((q) => q.id),
      answerKey: Object.fromEntries(questions.map((q) => [q.id, q.correctOptionId])),
    });
    if (decision) emit('bandit_decision', { trialId: t.trialId, ...decision });
  }

  function showQuestion() {
    cur.questionShownAt = now();
    emit('question_shown', { trialId: cur.plan.trialId, questionId: cur.questions[cur.questionIndex].id, number: cur.questionIndex + 1 });
  }

  function afterQuestion() {
    cur.questionIndex += 1;
    if (cur.questionIndex < cur.questions.length) {
      phase = 'questions';
      showQuestion();
    } else if (cur.plan.kind === 'test') {
      phase = 'reconstruction';
      cur.reconStart = now();
      emit('reconstruction_start', { trialId: cur.plan.trialId });
    } else {
      completeTrial();
    }
  }

  function completeTrial() {
    const score = scoreResponses(cur.questions, cur.responses);
    const summary = {
      trialId: cur.plan.trialId,
      blockIndex: cur.plan.blockIndex,
      condition: cur.plan.condition,
      kind: cur.plan.kind,
      stimulusId: cur.plan.stimulus.id,
      preset: cur.preset,
      banditDecisionId: cur.decision?.id ?? null,
      correct: score.correct,
      total: score.total,
      accuracy: score.proportion,
      explorationMs: cur.exploreEnd - cur.exploreStart,
      plays: cur.plays,
      questionTimeMs: cur.responses.reduce((s, r) => s + r.rtMs, 0),
      reconstructionMs: cur.reconEnd !== null ? cur.reconEnd - cur.reconStart : null,
    };
    results.push(summary);
    emit('trial_end', summary);
    if (cur.decision) {
      const upd = bandit.update(cur.decision.id, score.proportion);
      emit('bandit_reward', { trialId: cur.plan.trialId, rewardDefinition: 'proportion of core questions correct', ...upd });
    }
    phase = 'trial_done';
  }

  // ─── Actions ────────────────────────────────────────────────────────────────

  function beginBlock() {
    require('block_intro', 'Starting a block');
    const b = plan.blocks[blockIndex];
    emit('block_start', { blockIndex, condition: b.condition, setId: b.setId });
    loadTrial(plan.trials.findIndex((t) => t.blockIndex === blockIndex));
  }

  function startExploring() {
    require('trial_intro', 'Starting exploration');
    phase = 'explore';
    cur.exploreStart = now();
    emit('exploration_start', { trialId: cur.plan.trialId });
  }

  /** Records a playback event from the player (play, pause, stop, complete). */
  function recordPlayback(type, detail = {}) {
    require('explore', 'Playback');
    if (type === 'playback_start') cur.plays += 1;
    emit(type, { trialId: cur.plan.trialId, ...detail });
  }

  function finishExploring() {
    require('explore', 'Finishing exploration');
    if (cur.plays === 0) throw new Error('Play the graph at least once before answering.');
    cur.exploreEnd = now();
    emit('exploration_end', { trialId: cur.plan.trialId, explorationMs: cur.exploreEnd - cur.exploreStart, plays: cur.plays });
    phase = 'questions';
    cur.questionIndex = 0;
    if (cur.questions.length === 0) { afterQuestion(); return; }
    showQuestion();
  }

  function answer(optionId) {
    require('questions', 'Answering');
    const q = cur.questions[cur.questionIndex];
    if (!q.options.some((o) => o.id === optionId)) throw new Error(`Unknown option: ${optionId}`);
    const rtMs = now() - cur.questionShownAt;
    const correct = isCorrect(q, optionId);
    cur.responses.push({ questionId: q.id, optionId, rtMs });
    cur.lastCorrect = { correct, answerLabel: q.options.find((o) => o.id === q.correctOptionId).label };
    emit('question_answered', { trialId: cur.plan.trialId, questionId: q.id, optionId, correct, rtMs, kind: cur.plan.kind });
    if (cur.plan.kind === 'practice') phase = 'feedback';
    else afterQuestion();
  }

  function continueAfterFeedback() {
    require('feedback', 'Continuing');
    afterQuestion();
  }

  function finishReconstruction(note = '') {
    require('reconstruction', 'Finishing reconstruction');
    cur.reconEnd = now();
    emit('reconstruction_end', {
      trialId: cur.plan.trialId,
      reconstructionMs: cur.reconEnd - cur.reconStart,
      photoLabel: `${sessionId}_${cur.plan.trialId}`,
      note: String(note).slice(0, 200),
    });
    completeTrial();
  }

  function nextTrial() {
    require('trial_done', 'Moving on');
    const next = trialIndex + 1;
    if (next < plan.trials.length && plan.trials[next].blockIndex === blockIndex) {
      loadTrial(next);
      return;
    }
    emit('block_end', { blockIndex, condition: plan.blocks[blockIndex].condition });
    cur = null;
    if (blockIndex + 1 < plan.blocks.length) {
      blockIndex += 1;
      phase = 'block_intro';
    } else {
      phase = 'complete';
      emit('session_end', { trials: results.length, banditState: bandit ? bandit.getState() : null });
    }
  }

  function abort(reason = 'ended by experimenter') {
    if (phase === 'complete' || phase === 'aborted') return;
    emit('session_abort', { reason: String(reason).slice(0, 200), phase, trialId: cur?.plan.trialId ?? null });
    phase = 'aborted';
  }

  // ─── Read-only access ───────────────────────────────────────────────────────

  /** Participant-safe view. Never contains expressions, stimulus ids or answers. */
  function getView() {
    const block = plan.blocks[blockIndex];
    const view = {
      phase,
      blockNumber: blockIndex + 1,
      blockCount: plan.blocks.length,
      conditionLabel: block ? CONDITION_LABELS[block.condition] : null,
      instructions: null,
      trialLabel: null,
      settingAnnouncement: null,
      canPlay: phase === 'explore',
      canFinishExploring: phase === 'explore' && (cur?.plays ?? 0) > 0,
      question: null,
      feedback: null,
      cueKey: cueKeyState(),
    };
    if (phase === 'block_intro') view.instructions = CONDITION_INSTRUCTIONS[block.condition];
    if (cur) {
      const isPractice = cur.plan.kind === 'practice';
      const n = isPractice ? block.practiceCount : block.testCount;
      view.trialLabel = `${isPractice ? 'Practice graph' : 'Graph'} ${cur.plan.indexInKind + 1} of ${n}`;
      if (cur.plan.condition !== 'audio') {
        view.settingAnnouncement = `Vibration setting: ${HAPTIC_PRESETS[cur.preset].label}.`;
      }
      if (phase === 'questions' || phase === 'feedback') {
        const q = cur.questions[cur.questionIndex];
        view.question = { ...toPublicQuestion(q), number: cur.questionIndex + 1, count: cur.questions.length };
      }
      if (phase === 'feedback') {
        view.feedback = { correct: cur.lastCorrect.correct, correctAnswer: cur.lastCorrect.answerLabel };
      }
    }
    return view;
  }

  /**
   * What the Feedback Key may preview right now (approved 2026-12-06): the
   * current part's condition, and the vibration strength of the current graph
   * (the default outside a graph; none in the sound-only condition). Null once
   * the session has ended.
   */
  function cueKeyState() {
    if (phase === 'complete' || phase === 'aborted') return null;
    const block = plan.blocks[blockIndex];
    if (!block) return null;
    const condition = block.condition;
    const preset = condition === 'audio' ? null : (cur?.preset ?? DEFAULT_PRESET);
    return { condition, preset };
  }

  /**
   * Logs one Feedback Key preview. Allowed in every phase until the session
   * ends, so analysts can check that access to the key was equal across
   * conditions.
   * @param {{ cue: string, channels: string[] }} detail
   */
  function recordCueKeyPreview(detail = {}) {
    const key = cueKeyState();
    if (!key) throw new Error(`The feedback key is not available in phase "${phase}".`);
    const channels = Array.isArray(detail.channels)
      ? detail.channels.filter((c) => c === 'sound' || c === 'vibration')
      : [];
    if (key.condition === 'audio' && channels.includes('vibration')) {
      throw new Error('Vibration previews are not available in the sound-only condition.');
    }
    emit('cue_key_preview', {
      phase,
      blockIndex,
      condition: key.condition,
      preset: key.preset,
      trialId: cur?.plan.trialId ?? null,
      cue: String(detail.cue ?? '').slice(0, 40),
      channels,
    });
  }

  /** Encoded cue stream for the player; only available while exploring. */
  function getPlayback() {
    if (phase !== 'explore') return null;
    return { trialId: cur.plan.trialId, encoded: cur.encoded };
  }

  /** Trial summaries; only after the session is complete. */
  function getResults() {
    if (phase !== 'complete') throw new Error('The session is not complete; results stay hidden until all scored tasks are done.');
    return results.map((r) => ({ ...r }));
  }

  /**
   * Performs the default next action (first option for questions). Used by
   * automated integrity tests and the experimenter dry-run; never by participants.
   */
  function autoAdvanceForTest() {
    switch (phase) {
      case 'block_intro': return beginBlock();
      case 'trial_intro': return startExploring();
      case 'explore': recordPlayback('playback_start'); return finishExploring();
      case 'questions': return answer(cur.questions[cur.questionIndex].options[0].id);
      case 'feedback': return continueAfterFeedback();
      case 'reconstruction': return finishReconstruction();
      case 'trial_done': return nextTrial();
      default: return undefined;
    }
  }

  return {
    sessionId,
    seed,
    plan,
    beginBlock, startExploring, recordPlayback, recordCueKeyPreview, finishExploring, answer,
    continueAfterFeedback, finishReconstruction, nextTrial, abort,
    getView, getPlayback, getResults, autoAdvanceForTest,
    getLogErrorCount: () => logErrors,
  };
}
