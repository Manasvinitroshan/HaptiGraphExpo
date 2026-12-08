/**
 * encodingConfig.js
 *
 * Parameters of the HaptiGraph cue encoding (approved 2026-12-04; see
 * research/design-decisions.md D-1, D-2, D-7). Every value here is a design
 * parameter to be validated on physical devices and in the pilot. None is a
 * validated optimum. Evidence notes point to research/evidence-records/.
 *
 *   Sound pitch  ← function HEIGHT (y within the display window), log scale.
 *       y → pitch is the convention in P01 p.3, P07 p.8, P09 p.5, P23 p.3.
 *       Log (musical) scaling because perceived pitch grows sub-linearly with
 *       Hz (P13 p.4). Two octaves rather than P23's 3.7 octaves, which may
 *       have distorted perceived scale (P23 p.7–8). HYPOTHESIS: 220–880 Hz.
 *
 *   Vibration    ← SLOPE direction and steepness (display-space angle).
 *       Direction by rhythm: rising = one pulse, falling = two pulses.
 *         Rhythm was the most reliably identified tactile parameter
 *         (P37 p.9: 93%; P38 p.6: 96.7%).
 *       Steepness by strength, only two levels (moderate, steep), plus a
 *         light tick for flat stretches. Few levels per dimension (P38 p.6–7).
 *       Thresholds are angles of the curve as displayed, so every stimulus
 *         uses the levels meaningfully (audit A4).
 *
 *   Second derivative / concavity: NOT encoded (deferred, design decision D-2).
 */

export const ENCODING = {
  /** Time per sampled point during playback. 201 points ≈ 16 s overview. */
  pointIntervalMs: 80,

  /** Pause inserted before a new continuous segment (after a discontinuity). */
  segmentGapMs: 400,

  pitch: {
    minHz: 220,   // A3: bottom of the display window
    maxHz: 880,   // A5: top of the display window
  },

  toneVolume: 0.5,

  /** Display-space slope angle thresholds, in degrees. */
  slope: {
    flatBelowDeg: 15,   // |angle| < 15°  → flat
    steepFromDeg: 50,   // |angle| ≥ 50°  → steep; otherwise moderate
  },

  /**
   * Vibrate on every Nth point. 2 × 80 ms = 160 ms between pulse groups,
   * which leaves room for the falling-slope double pulse.
   */
  hapticEveryN: 2,

  /** Gap between the two pulses of a falling-slope double pulse. */
  doublePulseGapMs: 60,
};

export const SLOPE_CLASSES = ['flat', 'moderate', 'steep'];
export const DIRECTIONS = ['rising', 'falling', 'none'];
