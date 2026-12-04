/**
 * player.js
 *
 * Side-effecting playback of encoded cue events (from encoding.js) on the
 * device: expo-haptics for vibration, the WebView audio engine for tones,
 * and landmarkCues for peak / valley / zero-crossing cues.
 *
 * Physical behaviour (strength, latency, iOS vs Android mapping) is NOT
 * verified here; see research/device-testing-checklist.md.
 */

import { ENCODING } from '../constants/encodingConfig';
import { playHapticEvent } from '../utils/hapticEngine';
import { landmarkHoldMs, playLandmarkCue, stopLandmarkSpeech } from '../utils/landmarkCues';
import soundEngine from '../utils/soundEngine';

const pendingTimers = new Set();

/** Fires one slope haptic: one pulse, two pulses (falling) or a tick (flat). */
export function fireHaptic(haptic, gapMs = ENCODING.doublePulseGapMs) {
  if (!haptic) return;
  playHapticEvent({ type: haptic.strength });
  if (haptic.pattern === 'double') {
    const id = setTimeout(() => {
      pendingTimers.delete(id);
      playHapticEvent({ type: haptic.strength });
    }, gapMs);
    pendingTimers.add(id);
  }
}

/** Plays a tone of the given frequency and duration. */
export function fireTone(tone) {
  if (!tone) return;
  soundEngine.playTone({ toneFreq: tone.freq, toneVol: tone.volume, toneWave: 'sine', durMs: tone.durMs });
}

/**
 * Plays one encoded event. Returns how long the caller should wait before the
 * next event (a landmark cue may need longer than one point interval).
 *
 * @param {object} event       one item of encodeGraph().events
 * @param {object} landmarks   landmark cue set (getLandmarkCues())
 * @param {{ doublePulseGapMs?: number }} [config]
 */
export function playCueEvent(event, landmarks, config = {}) {
  if (event.landmark) {
    playLandmarkCue(event.landmark, landmarks, { vibration: event.landmarkVibration });
    return Math.max(event.delayMs, landmarkHoldMs(event.landmark, landmarks));
  }
  fireTone(event.tone);
  fireHaptic(event.haptic, config.doublePulseGapMs);
  return event.delayMs;
}

/** Cancels scheduled second pulses and any landmark speech immediately. */
export function silenceAll() {
  for (const id of pendingTimers) clearTimeout(id);
  pendingTimers.clear();
  stopLandmarkSpeech();
}
