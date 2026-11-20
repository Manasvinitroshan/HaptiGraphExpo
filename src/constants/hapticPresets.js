/**
 * hapticPresets.js
 *
 * The three gain presets Claude can recommend (Stage 1 personalization).
 *
 * A preset shifts the slope → tap-strength mapping by one step and scales the
 * tone volume. Pulse speed and the per-point volume changes stay as in the
 * original playback, and landmark patterns are never changed.
 *
 *   light   flat → light,  moderate → light,  steep → medium   (tone ×0.65)
 *   normal  flat → light,  moderate → medium, steep → heavy    (default)
 *   heavy   flat → medium, moderate → heavy,  steep → heavy    (tone ×1.35)
 *
 * Keep these descriptions in sync with the system prompt in server/advisor.js.
 */

export const PRESET_IDS = ['light', 'normal', 'heavy'];
export const DEFAULT_PRESET = 'normal';

export const HAPTIC_PRESETS = {
  light:  { id: 'light',  label: 'Light',  impactShift: -1, volumeScale: 0.65 },
  normal: { id: 'normal', label: 'Normal', impactShift:  0, volumeScale: 1.0  },
  heavy:  { id: 'heavy',  label: 'Heavy',  impactShift:  1, volumeScale: 1.35 },
};

const IMPACT_LEVELS = ['impactLight', 'impactMedium', 'impactHeavy'];

/**
 * Applies a preset to one point.
 *
 * Pulse speed and tone volume vary point by point exactly as in the original
 * playback (taken from the bandit's per-point choice, `baseEvent`). The preset
 * shifts tap strength by one step and scales the volume up or down.
 * Landmark events keep their semantic pattern.
 *
 * @param {{ type: string, feature?: string }} event        from buildHapticSequence()
 * @param {'light'|'normal'|'heavy'} presetId
 * @param {{ delay: number, action?: { toneVol?: number } }} baseEvent  from getAdaptiveHaptic()
 * @returns {{ type: string, delay: number, feature?: string, toneVol: number }}
 */
export function applyPreset(event, presetId, baseEvent) {
  const preset  = HAPTIC_PRESETS[presetId] ?? HAPTIC_PRESETS[DEFAULT_PRESET];
  const delay   = baseEvent?.delay ?? event.delay;
  const toneVol = Math.min(1, (baseEvent?.action?.toneVol ?? 0.55) * preset.volumeScale);

  if (event.feature) {
    return { type: event.type, delay, feature: event.feature, toneVol };
  }

  const level   = Math.max(0, IMPACT_LEVELS.indexOf(event.type));
  const shifted = Math.min(IMPACT_LEVELS.length - 1, Math.max(0, level + preset.impactShift));
  return { type: IMPACT_LEVELS[shifted], delay, feature: undefined, toneVol };
}

/**
 * Names a bandit arm (0/1/2 in banditModel.ACTIONS) with the matching preset
 * id, so bandit sessions can be described in the same vocabulary.
 * @param {number} armIdx
 */
export function presetForArm(armIdx) {
  return PRESET_IDS[armIdx] ?? DEFAULT_PRESET;
}
