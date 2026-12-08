/**
 * studyGuard.js
 *
 * Process-wide flag for "a research session is running". While it is set, any
 * code that would send data off the device (the learning-mode Claude advisor)
 * must refuse (approved 2026-12-04: no external API communication during
 * participant sessions; audit C8).
 */

let activeSessionId = null;

export function beginStudySession(sessionId) {
  activeSessionId = String(sessionId ?? 'session');
}

export function endStudySession() {
  activeSessionId = null;
}

export function isStudySessionActive() {
  return activeSessionId !== null;
}

export function activeStudySessionId() {
  return activeSessionId;
}

/** Throws if a research session is active. Call before any network request. */
export function assertNoStudySession(what = 'This feature') {
  if (activeSessionId !== null) {
    throw new Error(`${what} is disabled during research sessions; no data leaves the device.`);
  }
}
