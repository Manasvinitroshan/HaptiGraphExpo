/**
 * exportData.js
 *
 * Builds analysis-ready exports from a session's research log:
 *   <session>.json            every event, as logged
 *   <session>_trials.csv      one row per trial
 *   <session>_responses.csv   one row per answered question
 *
 * Pure functions (no device APIs) so they are unit-tested; the screen writes
 * the files with fileStorage and opens the share sheet.
 */

export const TRIAL_COLUMNS = [
  'session_id', 'participant_code', 'participant_number', 'order_index', 'block', 'condition',
  'trial_id', 'kind', 'stimulus_id', 'stimulus_set', 'preset',
  'bandit_decision_id', 'bandit_explored', 'bandit_propensity', 'bandit_reward',
  'correct', 'total', 'accuracy', 'exploration_ms', 'plays', 'question_time_ms',
  'reconstruction_ms', 'photo_label', 'trial_start_iso', 'key_previews',
];

export const RESPONSE_COLUMNS = [
  'session_id', 'participant_code', 'participant_number', 'block', 'condition', 'trial_id', 'kind',
  'stimulus_id', 'preset', 'question_id', 'option_id', 'correct', 'rt_ms', 'answered_iso',
];

export function csvEscape(value) {
  if (value === null || value === undefined) return '';
  const s = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(columns, rows) {
  return [columns.join(','), ...rows.map((r) => columns.map((c) => csvEscape(r[c])).join(','))].join('\n') + '\n';
}

const iso = (t) => (Number.isFinite(t) ? new Date(t).toISOString() : '');

function index(events) {
  const session = events.find((e) => e.type === 'session_start') ?? {};
  const byTrial = new Map();
  const get = (id) => { if (!byTrial.has(id)) byTrial.set(id, {}); return byTrial.get(id); };
  for (const e of events) {
    if (!e.trialId) continue;
    const t = get(e.trialId);
    if (e.type === 'trial_start') t.start = e;
    else if (e.type === 'trial_end') t.end = e;
    else if (e.type === 'bandit_decision') t.decision = e;
    else if (e.type === 'bandit_reward') t.reward = e;
    else if (e.type === 'reconstruction_end') t.recon = e;
    else if (e.type === 'cue_key_preview') t.keyPreviews = (t.keyPreviews ?? 0) + 1;
  }
  return { session, byTrial };
}

export function buildTrialRows(events) {
  const { session, byTrial } = index(events);
  const rows = [];
  for (const [trialId, t] of byTrial) {
    if (!t.end) continue;               // unfinished trials are only in the JSON export
    rows.push({
      session_id: t.end.sessionId,
      participant_code: session.participantCode,
      participant_number: session.participantNumber,
      order_index: session.orderIndex,
      block: t.end.blockIndex + 1,
      condition: t.end.condition,
      trial_id: trialId,
      kind: t.end.kind,
      stimulus_id: t.end.stimulusId,
      stimulus_set: t.start?.set,
      preset: t.end.preset,
      bandit_decision_id: t.decision?.id,
      bandit_explored: t.decision?.explored,
      bandit_propensity: t.decision?.propensity,
      bandit_reward: t.reward?.reward,
      correct: t.end.correct,
      total: t.end.total,
      accuracy: t.end.accuracy,
      exploration_ms: t.end.explorationMs,
      plays: t.end.plays,
      question_time_ms: t.end.questionTimeMs,
      reconstruction_ms: t.end.reconstructionMs,
      photo_label: t.recon?.photoLabel,
      trial_start_iso: iso(t.start?.t),
      key_previews: t.keyPreviews ?? 0,
    });
  }
  return rows;
}

export function buildResponseRows(events) {
  const { session, byTrial } = index(events);
  return events.filter((e) => e.type === 'question_answered').map((e) => {
    const start = byTrial.get(e.trialId)?.start ?? {};
    return {
      session_id: e.sessionId,
      participant_code: session.participantCode,
      participant_number: session.participantNumber,
      block: Number.isInteger(start.blockIndex) ? start.blockIndex + 1 : '',
      condition: start.condition,
      trial_id: e.trialId,
      kind: e.kind,
      stimulus_id: start.stimulusId,
      preset: start.preset,
      question_id: e.questionId,
      option_id: e.optionId,
      correct: e.correct,
      rt_ms: e.rtMs,
      answered_iso: iso(e.t),
    };
  });
}

/** Returns { name: contents } for the three export files of one session. */
export function buildExportFiles(sessionId, events) {
  return {
    [`${sessionId}.json`]: `${JSON.stringify({ sessionId, exportedAt: new Date().toISOString(), events }, null, 2)}\n`,
    [`${sessionId}_trials.csv`]: toCsv(TRIAL_COLUMNS, buildTrialRows(events)),
    [`${sessionId}_responses.csv`]: toCsv(RESPONSE_COLUMNS, buildResponseRows(events)),
  };
}
