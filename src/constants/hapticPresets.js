/**
 * hapticPresets.js
 *
 * Haptic strength presets (2026-12-04 redesign; research/design-decisions.md
 * D-1, D-3). A preset changes ONLY how strongly the two steepness levels are
 * felt. It never changes sound, timing, rhythm (rising = 1 pulse, falling =
 * 2 pulses) or landmark cues, and it never merges the two steepness levels.
 * Audio is therefore identical across presets and conditions.
 *
 *   light   moderate → light tap,   steep → medium tap
 *   normal  moderate → light tap,   steep → heavy tap   (default; widest contrast)
 *   heavy   moderate → medium tap,  steep → heavy tap
 *   (flat stretches always give a light selection tick)
 *
 * The presets are the arms of the per-trial bandit in the adaptive condition
 * and the choices the learning-mode Claude advisor may suggest.
 * Keep these descriptions in sync with the system prompt in server/advisor.js.
 */

export const PRESET_IDS = ['light', 'normal', 'heavy'];
export const DEFAULT_PRESET = 'normal';

export const HAPTIC_PRESETS = {
  light: {
    id: 'light', label: 'Light',
    slopeStrengths: { moderate: 'impactLight', steep: 'impactMedium' },
    // Legacy fields used only by the pre-2026-12-04 per-point hook (useAdaptiveHaptics).
    impactShift: -1, volumeScale: 0.65,
  },
  normal: {
    id: 'normal', label: 'Normal',
    slopeStrengths: { moderate: 'impactLight', steep: 'impactHeavy' },
    impactShift: 0, volumeScale: 1.0,
  },
  heavy: {
    id: 'heavy', label: 'Heavy',
    slopeStrengths: { moderate: 'impactMedium', steep: 'impactHeavy' },
    impactShift: 1, volumeScale: 1.35,
  },
};

/** Strength used for flat stretches in every preset. */
export const FLAT_TICK = 'selection';

export function getPreset(presetId) {
  return HAPTIC_PRESETS[presetId] ?? HAPTIC_PRESETS[DEFAULT_PRESET];
}

const IMPACT_LEVELS = ['impactLight', 'impactMedium', 'impactHeavy'];

/**
 * @deprecated Legacy per-point preset application used by the pre-2026-12-04
 * hook src/hooks/useAdaptiveHaptics.js. Not used by learning or study mode.
 */
export function applyPreset(event, presetId, baseEvent) {
  const preset  = getPreset(presetId);
  const delay   = baseEvent?.delay ?? event.delay;
  const toneVol = Math.min(1, (baseEvent?.action?.toneVol ?? 0.55) * preset.volumeScale);
  if (event.feature) return { type: event.type, delay, feature: event.feature, toneVol };
  const level   = Math.max(0, IMPACT_LEVELS.indexOf(event.type));
  const shifted = Math.min(IMPACT_LEVELS.length - 1, Math.max(0, level + preset.impactShift));
  return { type: IMPACT_LEVELS[shifted], delay, feature: undefined, toneVol };
}

/** Names a bandit arm index with the matching preset id. */
export function presetForArm(armIdx) {
  return PRESET_IDS[armIdx] ?? DEFAULT_PRESET;
}
