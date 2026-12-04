/**
 * llmAdvisor.js
 *
 * App side of Stage 1 personalization. Sends the participant's recent
 * sessions to the advisor server (server/index.js), which asks Claude for a
 * preset recommendation. The API key lives on the server, never in the app.
 *
 * The recommendation is only a suggestion: the app re-validates it here and
 * applies it only after the participant accepts (see LearningScreen).
 */

import Constants from 'expo-constants';
import { assertNoStudySession } from '../study/studyGuard';
import interactionLogger from './interactionLogger';
import { DEFAULT_PRESET, PRESET_IDS } from '../constants/hapticPresets';
import { DEFAULT_CUE_SET, describeLandmarkCue, matchingCueSet } from '../utils/landmarkCues';

const ADVISOR_PORT       = 8787;
const REQUEST_TIMEOUT_MS = 60_000;
const DECISION_TIMEOUT_MS = 10_000;
const MAX_SESSIONS_SENT  = 20;

// Module-level, like the bandit's Q-table: the mode and accepted preset carry
// over between graphs until the app restarts.
const state = {
  mode:          'manual',            // 'manual' | 'bandit' | 'claude' (learning mode only)
  preset:        DEFAULT_PRESET,
  participantId: `P-${Math.random().toString(36).slice(2, 8)}`,  // anonymous, per launch
};

export function getAdvisorState() {
  return { ...state };
}

export function setAdaptationMode(mode) {
  state.mode = ['manual', 'bandit', 'claude'].includes(mode) ? mode : 'manual';
}

export function setPreset(presetId) {
  if (PRESET_IDS.includes(presetId)) state.preset = presetId;
}

/**
 * Where the advisor server is. Defaults to the machine running Metro (the
 * laptop that served this bundle), on port 8787. Override with
 * EXPO_PUBLIC_ADVISOR_URL, e.g. when using `expo start --tunnel`.
 */
export function getAdvisorUrl() {
  const override = process.env.EXPO_PUBLIC_ADVISOR_URL;
  if (override) return override.replace(/\/+$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || 'localhost'}:${ADVISOR_PORT}`;
}

async function postJson(path, body, timeoutMs) {
  // No participant data may leave the device during a research session
  // (approved 2026-12-04; research/codebase-audit.md C8). This is the only
  // network path in this module, so the guard covers every advisor call.
  assertNoStudySession('The Claude advisor');
  const url = `${getAdvisorUrl()}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res  = await fetch(url, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
      signal:  controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? `The advisor returned HTTP ${res.status}.`);
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('The advisor took too long to answer.');
    if (err instanceof TypeError) {
      throw new Error(`Can't reach the advisor at ${getAdvisorUrl()}. Is "npm run advisor" running on a laptop on the same Wi-Fi?`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Landmark cues are sent only when they differ from the standard set, so
// Claude can tell when a confusion may come from a cue that was switched off
// or made identical to another landmark's.
function landmarksForAdvisor(cues) {
  if (!cues || matchingCueSet(cues) === DEFAULT_CUE_SET) return null;
  return {
    peak:          describeLandmarkCue(cues.peak),
    valley:        describeLandmarkCue(cues.valley),
    zero_crossing: describeLandmarkCue(cues.zeroCrossing),
  };
}

function toSession(record) {
  const landmarks = landmarksForAdvisor(record.landmarks);
  return {
    graph:       record.trueFunction.slice(0, 200),
    graph_class: record.trueClass,
    guess:       record.userGuess.slice(0, 200),
    guess_class: record.guessClass,
    result:      record.result,
    confidence:  record.confidence,
    response_ms: Math.min(Math.max(0, record.responseTime), 3_600_000),
    mode:        record.mode,
    preset:      record.preset,
    ...(landmarks ? { landmarks } : {}),
    ...(record.comment ? { comment: record.comment } : {}),
  };
}

/**
 * Asks the advisor for a preset recommendation based on recent sessions.
 * @returns {Promise<{
 *   id: string, presetBefore: string, preset: string, changed: boolean,
 *   reason: string, likelyDifficulty: string, evidence: string,
 * }>}
 */
export async function requestRecommendation() {
  const sessions = interactionLogger
    .getRecent(MAX_SESSIONS_SENT)
    .filter((r) => r.result)
    .map(toSession);
  if (sessions.length === 0) throw new Error('No answers recorded yet.');

  const presetBefore = state.preset;
  const data = await postJson('/recommend', {
    participant_id:  state.participantId,
    current_preset:  presetBefore,
    allowed_presets: PRESET_IDS,
    sessions,
  }, REQUEST_TIMEOUT_MS);

  // Never act on a setting outside the allowed list, whatever the server sent.
  if (!PRESET_IDS.includes(data.recommended_preset) || typeof data.reason !== 'string' || !data.id) {
    throw new Error('The advisor sent an invalid recommendation.');
  }

  return {
    id:               data.id,
    presetBefore,
    preset:           data.recommended_preset,
    changed:          data.recommended_preset !== presetBefore,
    reason:           data.reason,
    likelyDifficulty: data.likely_difficulty ?? '',
    evidence:         data.evidence ?? '',
  };
}

/**
 * Records whether the participant accepted a recommendation. Best effort:
 * a failure here never blocks the app.
 */
export function reportDecision(recommendation, accepted) {
  postJson('/decision', {
    id:             recommendation.id,
    participant_id: state.participantId,
    accepted,
    preset_before:  recommendation.presetBefore,
    preset_after:   accepted ? recommendation.preset : recommendation.presetBefore,
  }, DECISION_TIMEOUT_MS).catch(() => {});
}
