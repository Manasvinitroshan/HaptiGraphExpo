/**
 * stimuli.js
 *
 * Controlled stimulus bank for experimental (study) mode. Experimental-mode
 * screens must never display or announce `expression`.
 *
 * - Three matched TEST sets (A, B, C). Each set has one stimulus per template
 *   (line, parabola, cubic with two turning points, wave), so the conditions
 *   see equivalent shapes. Sets are rotated across conditions by participant
 *   number (counterbalance.js) so set is not confounded with condition.
 * - A separate PRACTICE pool, never used for test trials. It uses different
 *   shapes (growth curves, simple lines) so practice feedback does not reveal
 *   test answers.
 * - Every test stimulus is validated (tests) to produce all core questions
 *   unambiguously on the shared window x ∈ [-5, 5].
 * - All stimuli are continuous on the window (no asymptotes; audit A7).
 */

export const STIMULUS_VERSION = 'stim-2026-12-04';

export const STUDY_DOMAIN = { xMin: -5, xMax: 5, steps: 200 };

export const TEST_SETS = {
  A: [
    { id: 'A-line', template: 'line', expression: '0.6*x+1' },
    { id: 'A-parabola', template: 'parabola', expression: '(x-1)^2-4' },
    { id: 'A-cubic', template: 'cubic', expression: '0.2*x^3-1.5*x' },
    { id: 'A-wave', template: 'wave', expression: '2*sin(x+1)' },
  ],
  B: [
    { id: 'B-line', template: 'line', expression: '-0.8*x+0.5' },
    { id: 'B-parabola', template: 'parabola', expression: '-(x+1)^2+3' },
    { id: 'B-cubic', template: 'cubic', expression: '-0.2*x^3+1.5*x' },
    { id: 'B-wave', template: 'wave', expression: '-2*sin(x-1)' },
  ],
  C: [
    { id: 'C-line', template: 'line', expression: '0.5*x-1.5' },
    { id: 'C-parabola', template: 'parabola', expression: '0.5*(x-2)^2-2' },
    { id: 'C-cubic', template: 'cubic', expression: '0.15*x^3-1.2*x+1' },
    { id: 'C-wave', template: 'wave', expression: '2*cos(x+0.6)' },
  ],
};

export const SET_IDS = Object.keys(TEST_SETS);

/** Practice items, two per block position (block 1, 2, 3). */
export const PRACTICE_POOL = [
  [{ id: 'P1-line', expression: 'x' }, { id: 'P1-growth', expression: '0.3*exp(0.5*x)-1' }],
  [{ id: 'P2-line', expression: '-x+2' }, { id: 'P2-log', expression: '2*log(x+6)-2.5' }],
  [{ id: 'P3-arch', expression: '-0.5*x^2+3' }, { id: 'P3-decay', expression: '-0.3*exp(0.5*x)+1' }],
];

export function allStimuli() {
  return [
    ...SET_IDS.flatMap((s) => TEST_SETS[s].map((t) => ({ ...t, set: s, kind: 'test' }))),
    ...PRACTICE_POOL.flat().map((p) => ({ ...p, set: 'practice', kind: 'practice' })),
  ];
}
