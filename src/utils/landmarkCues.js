/**
 * landmarkCues.js
 *
 * The cue each graph landmark fires during playback: one vibration pattern
 * plus one sound, chosen by the participant (either can be switched off).
 * Used in both Bandit and Claude modes. The bandit and the gain presets never
 * change landmark cues; they only shape the points between landmarks.
 *
 * Design (references in README, "Landmark cues"):
 *   - Vibration patterns differ mainly by rhythm, the dimension phone
 *     actuators render most reliably (Tactons; rhythm-based haptic icons).
 *   - Several sounds share their rhythm or contour with a vibration pattern,
 *     so a cue learned by feel is recognised by ear and vice versa
 *     (crossmodal icons).
 *   - "Spoken word" says the landmark's name. Spoken labels are the easiest
 *     to learn; short musical cues are less intrusive once learned.
 *   - The "Standard" set is the app's original cues with the original
 *     timing, so earlier sessions stay comparable.
 *
 * State lives at module level, like the bandit's Q-table: choices carry over
 * between graphs until the app restarts.
 */

import * as Speech from 'expo-speech';
import { playHapticEvent } from './hapticEngine';
import soundEngine from './soundEngine';

export const LANDMARKS = ['peak', 'valley', 'zeroCrossing'];

export const LANDMARK_LABELS = {
  peak:         'Peak',
  valley:       'Valley',
  zeroCrossing: 'Zero crossing',
};

const SPOKEN_WORDS = { peak: 'peak', valley: 'valley', zeroCrossing: 'zero' };

// ─── Cue catalogue ────────────────────────────────────────────────────────────
// holdMs: minimum time between a cue starting and the next graph point, so
// the next tap or tone does not cut it off. Playback already pauses 155–280 ms
// after every landmark; 0 keeps that original pause unchanged.

const taps = (type, times) => times.map((at) => ({ at, type }));

export const VIBRATION_CUES = {
  success:          { label: 'System success',     holdMs: 0,   steps: taps('notificationSuccess', [0]) },
  warning:          { label: 'System warning',     holdMs: 0,   steps: taps('notificationWarning', [0]) },
  tick:             { label: 'Light tick',         holdMs: 0,   steps: taps('selection', [0]) },
  double:           { label: 'Double tap',         holdMs: 200, steps: taps('impactHeavy', [0, 110]) },
  triple:           { label: 'Triple tap',         holdMs: 270, steps: taps('impactMedium', [0, 90, 180]) },
  long:             { label: 'Long buzz',          holdMs: 240, steps: taps('impactHeavy', [0, 30, 60, 90, 120, 150]) },
  softStrongSoft:   { label: 'Soft-strong-soft',   holdMs: 250, steps: [
    { at: 0, type: 'impactLight' }, { at: 80, type: 'impactHeavy' }, { at: 160, type: 'impactLight' },
  ] },
  strongSoftStrong: { label: 'Strong-soft-strong', holdMs: 250, steps: [
    { at: 0, type: 'impactHeavy' }, { at: 80, type: 'impactLight' }, { at: 160, type: 'impactHeavy' },
  ] },
  off:              { label: 'Off',                holdMs: 0,   steps: [] },
};

// f: Hz, t: start offset (ms), d: duration (ms), v: volume 0–1, w: waveform,
// e: 'bell' for a struck, ringing envelope (default: flat with soft edges).
const note = (f, t, d, v, w = 'sine', e) => ({ f, t, d, v, w, ...(e ? { e } : {}) });

export const SOUND_CUES = {
  risingChime:  { label: 'Rising chime',  holdMs: 0, notes: [
    note(523, 0, 80, 0.55), note(659, 70, 80, 0.65), note(784, 140, 130, 0.75),
  ] },
  fallingChime: { label: 'Falling chime', holdMs: 0, notes: [
    note(392, 0, 80, 0.55), note(330, 70, 80, 0.55), note(261, 140, 130, 0.65),
  ] },
  tick:         { label: 'Tick',          holdMs: 0, notes: [note(440, 0, 45, 0.4, 'triangle')] },
  upDown:       { label: 'Up-down notes', holdMs: 270, notes: [
    note(523, 0, 80, 0.55), note(784, 80, 80, 0.7), note(523, 160, 110, 0.55),
  ] },
  downUp:       { label: 'Down-up notes', holdMs: 270, notes: [
    note(392, 0, 80, 0.6), note(262, 80, 80, 0.65), note(392, 160, 110, 0.6),
  ] },
  doubleBeep:   { label: 'Double beep',   holdMs: 200, notes: [
    note(880, 0, 60, 0.45), note(880, 110, 60, 0.45),
  ] },
  bell:         { label: 'Bell',          holdMs: 300, notes: [
    note(1047, 0, 700, 0.5, 'sine', 'bell'), note(2889, 0, 350, 0.12, 'sine', 'bell'),
  ] },
  spoken:       { label: 'Spoken word',   holdMs: 550, speak: true },
  off:          { label: 'Off',           holdMs: 0, notes: [] },
};

// ─── Starting sets ────────────────────────────────────────────────────────────
// Participants pick a set, then fine-tune any landmark.

export const CUE_SETS = {
  standard: {
    label: 'Standard',
    description: 'The original cues.',
    cues: {
      peak:         { vibration: 'success', sound: 'risingChime' },
      valley:       { vibration: 'warning', sound: 'fallingChime' },
      zeroCrossing: { vibration: 'tick',    sound: 'tick' },
    },
  },
  shape: {
    label: 'Shape',
    description: 'Cues trace the curve: up then down at a peak, down then up at a valley. Each sound matches its vibration\'s rhythm.',
    cues: {
      peak:         { vibration: 'softStrongSoft',   sound: 'upDown' },
      valley:       { vibration: 'strongSoftStrong', sound: 'downUp' },
      zeroCrossing: { vibration: 'double',           sound: 'doubleBeep' },
    },
  },
  spoken: {
    label: 'Spoken',
    description: 'Says "peak", "valley" or "zero", with the standard vibrations.',
    cues: {
      peak:         { vibration: 'success', sound: 'spoken' },
      valley:       { vibration: 'warning', sound: 'spoken' },
      zeroCrossing: { vibration: 'tick',    sound: 'spoken' },
    },
  },
};

export const DEFAULT_CUE_SET = 'standard';

// ─── Store ────────────────────────────────────────────────────────────────────
// `current` is replaced, never mutated, so a snapshot taken at play start
// stays valid for logging and works with useSyncExternalStore.

const copyCues = (cues) => Object.fromEntries(LANDMARKS.map((k) => [k, { ...cues[k] }]));

let current = copyCues(CUE_SETS[DEFAULT_CUE_SET].cues);
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

export function getLandmarkCues() {
  return current;
}

export function subscribeLandmarkCues(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/**
 * @param {'peak'|'valley'|'zeroCrossing'} landmark
 * @param {'vibration'|'sound'} channel
 * @param {string} optionId  key of VIBRATION_CUES or SOUND_CUES
 */
export function setLandmarkCue(landmark, channel, optionId) {
  const options = channel === 'vibration' ? VIBRATION_CUES : channel === 'sound' ? SOUND_CUES : null;
  if (!LANDMARKS.includes(landmark) || !options?.[optionId]) return;
  current = { ...current, [landmark]: { ...current[landmark], [channel]: optionId } };
  emit();
}

export function applyCueSet(setId) {
  const set = CUE_SETS[setId];
  if (!set) return;
  current = copyCues(set.cues);
  emit();
}

/** The id of the starting set these cues match exactly, or null if customised. */
export function matchingCueSet(cues = current) {
  return Object.keys(CUE_SETS).find((id) => LANDMARKS.every((k) =>
    CUE_SETS[id].cues[k].vibration === cues[k]?.vibration
    && CUE_SETS[id].cues[k].sound === cues[k]?.sound,
  )) ?? null;
}

// ─── Playback ─────────────────────────────────────────────────────────────────

/**
 * Fires one landmark's cue.
 * @param {'peak'|'valley'|'zeroCrossing'} landmark
 * @param {object} [cues]  a getLandmarkCues() snapshot; defaults to the current cues
 * @param {{ vibration?: boolean, sound?: boolean }} [channels]  pass false to skip one
 */
export function playLandmarkCue(landmark, cues = current, channels = {}) {
  const cue = cues?.[landmark];
  if (!cue) return;

  if (channels.vibration !== false) {
    for (const step of VIBRATION_CUES[cue.vibration]?.steps ?? []) {
      if (step.at === 0) playHapticEvent(step);
      else setTimeout(() => playHapticEvent(step), step.at);
    }
  }

  if (channels.sound !== false) {
    const sound = SOUND_CUES[cue.sound];
    if (sound?.speak) speak(SPOKEN_WORDS[landmark]);
    else if (sound?.notes?.length) soundEngine.playNotes(sound.notes);
  }
}

function speak(word) {
  if (soundEngine.isMuted()) return;
  try {
    Speech.stop();                       // never queue words behind each other
    Speech.speak(word, { rate: 1.1 });
  } catch {
    // Speech unavailable — the vibration still marks the landmark
  }
}

/** Cuts off a spoken landmark name, e.g. when playback is stopped. */
export function stopLandmarkSpeech() {
  try { Speech.stop(); } catch {}
}

/** Minimum ms from this landmark's cue to the next point (0 = original pause). */
export function landmarkHoldMs(landmark, cues = current) {
  const cue = cues?.[landmark];
  if (!cue) return 0;
  return Math.max(VIBRATION_CUES[cue.vibration]?.holdMs ?? 0, SOUND_CUES[cue.sound]?.holdMs ?? 0);
}

// ─── Descriptions ─────────────────────────────────────────────────────────────

/** Short label for the UI, e.g. "Double tap + Double beep", or "Off". */
export function cueSummary(landmark, cues = current) {
  const cue = cues?.[landmark];
  if (!cue) return '';
  const parts = [
    cue.vibration !== 'off' && (VIBRATION_CUES[cue.vibration]?.label ?? cue.vibration),
    cue.sound !== 'off' && (SOUND_CUES[cue.sound]?.label ?? cue.sound),
  ].filter(Boolean);
  return parts.length ? parts.join(' + ') : 'Off';
}

/** Explicit description for logs and the advisor, e.g. "vibration double tap, sound off". */
export function describeLandmarkCue(cue) {
  const vibration = (VIBRATION_CUES[cue?.vibration]?.label ?? String(cue?.vibration)).toLowerCase();
  const sound     = (SOUND_CUES[cue?.sound]?.label ?? String(cue?.sound)).toLowerCase();
  return `vibration ${vibration}, sound ${sound}`;
}

/**
 * Plain-language problems with a set of cues: landmarks switched off, or two
 * landmarks that would feel and sound the same.
 * @returns {string[]}
 */
export function findCueProblems(cues = current) {
  const problems = [];
  const isOff = (c) => c.vibration === 'off' && c.sound === 'off';

  for (const k of LANDMARKS) {
    if (isOff(cues[k])) problems.push(`${LANDMARK_LABELS[k]}s are switched off.`);
  }
  for (let i = 0; i < LANDMARKS.length; i++) {
    for (let j = i + 1; j < LANDMARKS.length; j++) {
      const a = cues[LANDMARKS[i]];
      const b = cues[LANDMARKS[j]];
      // A spoken word says each landmark's own name, so it always differs.
      const same = a.vibration === b.vibration && a.sound === b.sound && a.sound !== 'spoken';
      if (same && !isOff(a)) {
        problems.push(`${LANDMARK_LABELS[LANDMARKS[i]]} and ${LANDMARK_LABELS[LANDMARKS[j]].toLowerCase()} use the same cue, so they will be hard to tell apart.`);
      }
    }
  }
  return problems;
}
