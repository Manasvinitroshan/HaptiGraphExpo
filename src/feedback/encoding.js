/**
 * encoding.js
 *
 * Pure mapping from parsed graph data to a cue stream (no React, no devices).
 * One encoder serves all three experimental conditions, so they differ only
 * in the haptic channel (research/development-roadmap.md P0-4):
 *
 *   audio     sound + landmark sounds; no vibration at all
 *   fixed     audio + slope vibration + landmark vibration, preset 'normal'
 *   adaptive  as fixed, but the preset is chosen once per trial by the bandit
 *
 * The stream is deterministic: the same graph and options always give the
 * same events (no per-point random exploration, audit A5).
 */

import { ENCODING } from '../constants/encodingConfig';
import { DEFAULT_PRESET, FLAT_TICK, PRESET_IDS, getPreset } from '../constants/hapticPresets';

export const CONDITIONS = ['audio', 'fixed', 'adaptive'];

const LANDMARK_PRIORITY = ['peak', 'valley', 'zeroCrossing'];

/**
 * @param {number|null} angleDeg  display-space slope angle (degrees)
 * @returns {{ slopeClass: 'flat'|'moderate'|'steep', direction: 'rising'|'falling'|'none' }}
 */
export function classifySlope(angleDeg, thresholds = ENCODING.slope) {
  const a = Number.isFinite(angleDeg) ? angleDeg : 0;
  const mag = Math.abs(a);
  if (mag < thresholds.flatBelowDeg) return { slopeClass: 'flat', direction: 'none' };
  return {
    slopeClass: mag >= thresholds.steepFromDeg ? 'steep' : 'moderate',
    direction: a > 0 ? 'rising' : 'falling',
  };
}

/** Log-scale pitch for a height fraction in [0, 1]. */
export function pitchForHeight(heightFraction, pitch = ENCODING.pitch) {
  const h = Math.min(1, Math.max(0, Number.isFinite(heightFraction) ? heightFraction : 0));
  return Math.round(pitch.minHz * Math.pow(pitch.maxHz / pitch.minHz, h));
}

/**
 * Haptic pattern for one slope state.
 *   flat     → one light selection tick
 *   rising   → one pulse  at the preset's strength for the steepness level
 *   falling  → two pulses at the preset's strength for the steepness level
 */
export function hapticForSlope(slopeClass, direction, presetId = DEFAULT_PRESET) {
  if (slopeClass === 'flat') return { pattern: 'tick', strength: FLAT_TICK };
  const strength = getPreset(presetId).slopeStrengths[slopeClass];
  return { pattern: direction === 'falling' ? 'double' : 'single', strength };
}

function landmarkIndexMap(features = {}) {
  const map = new Map();
  for (const kind of LANDMARK_PRIORITY) {
    const list = kind === 'zeroCrossing' ? features.zeroCrossings : features[`${kind}s`];
    for (const f of list ?? []) {
      if (Number.isInteger(f.index) && !map.has(f.index)) map.set(f.index, kind);
    }
  }
  return map;
}

/**
 * @param {object} graphData  output of parseEquationAdvanced()
 * @param {{ condition?: 'audio'|'fixed'|'adaptive', preset?: string, overrides?: object }} [options]
 * @returns {{ events: object[], config: object }}
 */
export function encodeGraph(graphData, options = {}) {
  const condition = options.condition ?? 'fixed';
  if (!CONDITIONS.includes(condition)) throw new Error(`Unknown condition: ${condition}`);
  // The study session pins the fixed condition to DEFAULT_PRESET; learning
  // mode may pass any preset the user chose.
  const preset = options.preset ?? DEFAULT_PRESET;
  if (!PRESET_IDS.includes(preset)) throw new Error(`Unknown preset: ${preset}`);
  const cfg = { ...ENCODING, ...(options.overrides ?? {}) };
  const hapticsOn = condition !== 'audio';

  const points = graphData?.points ?? [];
  const slope = graphData?.slope ?? [];
  const landmarks = landmarkIndexMap(graphData?.features);

  let sinceHaptic = Infinity;
  const events = points.map((p, i) => {
    const segmentStart = i === 0 || points[i - 1].segment !== p.segment;
    if (segmentStart) sinceHaptic = Infinity;
    const { slopeClass, direction } = classifySlope(slope[i]?.angleDeg, cfg.slope);
    const landmark = landmarks.get(i);

    let haptic = null;
    if (hapticsOn && !landmark) {
      if (sinceHaptic >= cfg.hapticEveryN) {
        haptic = hapticForSlope(slopeClass, direction, preset);
        sinceHaptic = 0;
      }
    }
    sinceHaptic++;

    return {
      index: i,
      x: p.x,
      segment: p.segment,
      segmentStart,
      gapBeforeMs: segmentStart && i > 0 ? cfg.segmentGapMs : 0,
      heightFraction: p.heightFraction,
      outOfView: Boolean(p.outOfView),
      tone: landmark ? null : { freq: pitchForHeight(p.heightFraction, cfg.pitch), volume: cfg.toneVolume, durMs: cfg.pointIntervalMs },
      slopeClass,
      direction,
      haptic,
      landmark,
      landmarkVibration: hapticsOn,
      delayMs: cfg.pointIntervalMs,
    };
  });

  return {
    events,
    config: {
      condition,
      preset,
      pointIntervalMs: cfg.pointIntervalMs,
      pitch: cfg.pitch,
      slope: cfg.slope,
      hapticEveryN: cfg.hapticEveryN,
      doublePulseGapMs: cfg.doublePulseGapMs,
      segmentGapMs: cfg.segmentGapMs,
    },
  };
}
