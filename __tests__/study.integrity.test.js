/**
 * Experimental-integrity tests (Phase 2 / Phase 5): stimulus validity,
 * counterbalancing, condition fidelity, answer non-disclosure, and logging.
 */

import { parseEquationAdvanced } from '../src/utils/graphParser';
import { CORE_QUESTION_IDS, generateQuestions } from '../src/study/questions';
import { PRACTICE_POOL, SET_IDS, STUDY_DOMAIN, TEST_SETS, allStimuli } from '../src/study/stimuli';
import { assignOrder, permutations } from '../src/study/counterbalance';
import { createStudySession } from '../src/study/session';

const clock = () => { let t = 1_000_000; return () => (t += 250); };

function runSession(opts = {}) {
  const events = [];
  const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 42, now: clock(), log: (e) => events.push(e), ...opts });
  const phases = [];
  let guard = 0;
  while (!['complete', 'aborted'].includes(s.getView().phase) && guard++ < 1000) {
    phases.push({ phase: s.getView().phase, view: s.getView() });
    s.autoAdvanceForTest();
  }
  return { s, events, phases };
}

describe('stimulus bank', () => {
  const stimuli = allStimuli();

  test('ids and expressions are unique; practice is disjoint from test', () => {
    expect(new Set(stimuli.map((s) => s.id)).size).toBe(stimuli.length);
    expect(new Set(stimuli.map((s) => s.expression)).size).toBe(stimuli.length);
  });

  test.each(stimuli.map((s) => [s.id, s.expression]))('%s (%s) is continuous on the study window', (_, expr) => {
    const g = parseEquationAdvanced(expr, STUDY_DOMAIN);
    expect(g.segments).toBe(1);
    expect(g.features.discontinuities).toHaveLength(0);
    expect(g.points).toHaveLength(STUDY_DOMAIN.steps + 1);
  });

  test.each(SET_IDS.flatMap((set) => TEST_SETS[set].map((s) => [s.id, s.expression])))(
    'test stimulus %s yields every core question unambiguously', (_, expr) => {
      const ids = generateQuestions(parseEquationAdvanced(expr, STUDY_DOMAIN)).map((q) => q.id);
      expect(ids).toEqual(CORE_QUESTION_IDS);
    });

  test('the three test sets are matched by template', () => {
    const templates = (set) => TEST_SETS[set].map((s) => s.template).sort();
    expect(templates('B')).toEqual(templates('A'));
    expect(templates('C')).toEqual(templates('A'));
  });

  test('every practice block has two items', () => {
    PRACTICE_POOL.forEach((block) => expect(block).toHaveLength(2));
  });
});

describe('counterbalancing', () => {
  test('two conditions alternate AB / BA', () => {
    expect(assignOrder(1).conditionOrder).toEqual(['audio', 'fixed']);
    expect(assignOrder(2).conditionOrder).toEqual(['fixed', 'audio']);
    expect(assignOrder(3).conditionOrder).toEqual(['audio', 'fixed']);
  });

  test('three conditions cycle through all 6 orders; each condition in each position twice', () => {
    const orders = [1, 2, 3, 4, 5, 6].map((p) => assignOrder(p, { includeAdaptive: true }).conditionOrder);
    expect(new Set(orders.map((o) => o.join())).size).toBe(6);
    for (const c of ['audio', 'fixed', 'adaptive']) {
      for (let pos = 0; pos < 3; pos++) expect(orders.filter((o) => o[pos] === c)).toHaveLength(2);
    }
    expect(permutations([1, 2, 3])).toHaveLength(6);
  });

  test('stimulus sets are not confounded with condition across participants', () => {
    const pairs = new Set();
    for (let p = 1; p <= 6; p++) {
      const { conditionOrder, setOrder } = assignOrder(p, { includeAdaptive: true });
      conditionOrder.forEach((c, k) => pairs.add(`${c}:${setOrder[k]}`));
      expect(new Set(setOrder).size).toBe(3); // no set reused within a participant
    }
    for (const c of ['audio', 'fixed', 'adaptive']) for (const s of SET_IDS) expect(pairs.has(`${c}:${s}`)).toBe(true);
  });

  test('invalid participant numbers are rejected', () => {
    expect(() => assignOrder(0)).toThrow();
    expect(() => assignOrder(1.5)).toThrow();
  });
});

describe('session integrity', () => {
  test('completes, with each stimulus used once', () => {
    const { s } = runSession();
    expect(s.getView().phase).toBe('complete');
    const ids = s.plan.trials.map((t) => t.stimulus.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(s.getResults()).toHaveLength(ids.length);
  });

  test('test trials never show feedback; practice trials never ask for reconstruction', () => {
    const { phases, events } = runSession();
    const started = events.filter((e) => e.type === 'trial_start');
    const kindOf = (trialId) => started.find((e) => e.trialId === trialId).kind;
    const recon = events.filter((e) => e.type === 'reconstruction_start').map((e) => kindOf(e.trialId));
    expect(new Set(recon)).toEqual(new Set(['test']));
    // Feedback phases only occur during practice trials.
    const feedbackLabels = phases.filter((p) => p.phase === 'feedback').map((p) => p.view.trialLabel);
    expect(feedbackLabels.every((l) => l.startsWith('Practice'))).toBe(true);
    expect(feedbackLabels.length).toBeGreaterThan(0);
  });

  test('fixed uses the default preset; audio has no vibration; adaptive gets one decision per test trial', () => {
    const { events } = runSession({ includeAdaptive: true, participantNumber: 3 });
    const starts = events.filter((e) => e.type === 'trial_start');
    starts.filter((e) => e.condition === 'fixed').forEach((e) => expect(e.preset).toBe('normal'));
    starts.filter((e) => e.condition === 'audio').forEach((e) => expect(e.preset).toBeNull());
    const adaptiveTest = starts.filter((e) => e.condition === 'adaptive' && e.kind === 'test').map((e) => e.trialId);
    const decisions = events.filter((e) => e.type === 'bandit_decision');
    const rewards = events.filter((e) => e.type === 'bandit_reward');
    expect(decisions.map((e) => e.trialId)).toEqual(adaptiveTest);
    expect(rewards.map((e) => e.decisionId)).toEqual(decisions.map((e) => e.id));
    decisions.forEach((d) => {
      expect(typeof d.explored).toBe('boolean');
      expect(d.propensity).toBeGreaterThan(0);
      expect(d.propensity).toBeLessThanOrEqual(1);
    });
    rewards.forEach((r) => { expect(r.reward).toBeGreaterThanOrEqual(0); expect(r.reward).toBeLessThanOrEqual(1); });
  });

  test('audio-only playback contains no vibration', () => {
    const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 1, now: clock() });
    s.beginBlock();                     // participant 1 starts with audio-only
    s.startExploring();
    const { encoded } = s.getPlayback();
    expect(encoded.config.condition).toBe('audio');
    expect(encoded.events.every((e) => e.haptic === null && !e.landmarkVibration)).toBe(true);
  });

  test('playback is only available during exploration; answering requires a play', () => {
    const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 1, now: clock() });
    expect(s.getPlayback()).toBeNull();
    s.beginBlock();
    expect(s.getPlayback()).toBeNull();
    s.startExploring();
    expect(s.getPlayback()).not.toBeNull();
    expect(() => s.finishExploring()).toThrow(/at least once/);
    s.recordPlayback('playback_start');
    s.finishExploring();
    expect(s.getPlayback()).toBeNull();
    expect(() => s.beginBlock()).toThrow(/not allowed/);
    expect(() => s.answer('no-such-option')).toThrow(/Unknown option/);
  });

  test('results stay hidden until complete, and after an abort', () => {
    const s = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 1, now: clock() });
    expect(() => s.getResults()).toThrow(/not complete/);
    s.abort('test');
    expect(s.getView().phase).toBe('aborted');
    expect(() => s.getResults()).toThrow(/not complete/);
  });

  test('participant codes that look like names or contain spaces are rejected', () => {
    for (const code of ['Jane Doe', '', 'a'.repeat(21), 'P01;DROP']) {
      expect(() => createStudySession({ participantCode: code, participantNumber: 1 })).toThrow(/study code/);
    }
  });

  test('log: session_start first, session_end last, every answer logged with correctness and RT', () => {
    const { events, s } = runSession();
    expect(events[0].type).toBe('session_start');
    expect(events[events.length - 1].type).toBe('session_end');
    const answered = events.filter((e) => e.type === 'question_answered');
    const totalQuestions = s.getResults().reduce((n, r) => n + r.total, 0);
    expect(answered).toHaveLength(totalQuestions);
    answered.forEach((a) => {
      expect(typeof a.correct).toBe('boolean');
      expect(a.rtMs).toBeGreaterThan(0);
    });
    events.forEach((e) => expect(e.sessionId).toBe(s.sessionId));
  });

  test('sessions are reproducible from the seed (same plan and log)', () => {
    const strip = (evs) => evs.map(({ t, ...rest }) => rest);
    expect(strip(runSession({ includeAdaptive: true }).events)).toEqual(strip(runSession({ includeAdaptive: true }).events));
  });
});
