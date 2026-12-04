/**
 * trialBandit.js
 *
 * Per-trial ε-greedy bandit over haptic presets (approved 2026-12-04:
 * one preset per trial, not per point; research/design-decisions.md D-3).
 * Replaces the per-point Q-learner in banditModel.js for learning and study
 * modes (audit A5, C5, C6).
 *
 * - One decision per trial; exactly one reward per decision.
 * - Every decision records whether it came from the exploration branch,
 *   whether the chosen arm was greedy, and its exact selection probability
 *   (propensity), so policies can be evaluated offline later (P43 p.5).
 * - Estimates are sample averages, which assumes stationary rewards (P42
 *   p.2–3). Practice effects violate that, so the adaptive condition is
 *   EXPLORATORY: no claim of personalization benefit from pilot data.
 * - Seeded for reproducibility.
 */

import { mulberry32 } from '../utils/rng';

/**
 * @param {{ arms: string[], epsilon?: number, seed?: number, initialEstimate?: number }} options
 */
export function createTrialBandit({ arms, epsilon = 0.2, seed = 1, initialEstimate = 0.5 }) {
  if (!Array.isArray(arms) || arms.length < 2) throw new Error('A bandit needs at least two arms.');
  if (!(epsilon >= 0 && epsilon <= 1)) throw new Error('epsilon must be in [0, 1].');
  const rng = mulberry32(seed);
  const K = arms.length;
  const counts = new Array(K).fill(0);
  const sums = new Array(K).fill(0);
  const decisions = new Map();
  let n = 0;

  const estimates = () => counts.map((c, i) => (c > 0 ? sums[i] / c : initialEstimate));

  function selectArm() {
    const est = estimates();
    const best = Math.max(...est);
    const greedy = est.map((v, i) => (v === best ? i : -1)).filter((i) => i >= 0);
    const explored = rng() < epsilon;
    const armIndex = explored ? Math.floor(rng() * K) : greedy[Math.floor(rng() * greedy.length)];
    const chosenIsGreedy = greedy.includes(armIndex);
    const propensity = epsilon / K + (chosenIsGreedy ? (1 - epsilon) / greedy.length : 0);
    const id = `d${++n}`;
    const decision = {
      id,
      arm: arms[armIndex],
      armIndex,
      explored,
      chosenIsGreedy,
      propensity: Number(propensity.toFixed(6)),
      epsilon,
      estimatesBefore: est.map((v) => Number(v.toFixed(6))),
      countsBefore: counts.slice(),
    };
    decisions.set(id, { armIndex, rewarded: false });
    return decision;
  }

  function update(decisionId, reward) {
    const d = decisions.get(decisionId);
    if (!d) throw new Error(`Unknown bandit decision: ${decisionId}`);
    if (d.rewarded) throw new Error(`Decision ${decisionId} already has a reward.`);
    if (!(typeof reward === 'number' && reward >= 0 && reward <= 1)) throw new Error('Reward must be a number in [0, 1].');
    d.rewarded = true;
    counts[d.armIndex] += 1;
    sums[d.armIndex] += reward;
    return { decisionId, arm: arms[d.armIndex], reward, estimatesAfter: estimates().map((v) => Number(v.toFixed(6))), countsAfter: counts.slice() };
  }

  function getState() {
    return { arms: arms.slice(), epsilon, seed, counts: counts.slice(), estimates: estimates(), decisions: n };
  }

  return { selectArm, update, getState };
}
