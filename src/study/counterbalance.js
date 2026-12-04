/**
 * counterbalance.js
 *
 * Condition order and stimulus-set assignment by participant number.
 *
 * - Condition order: all permutations of the included conditions, cycled by
 *   participant number (complete counterbalancing; 2 orders for two
 *   conditions, 6 for three). P07 p.9 used a Latin square; with 2–3
 *   conditions complete counterbalancing is feasible and also balances
 *   first-order carry-over.
 * - Stimulus sets: assigned by CONDITION and participant number,
 *   set = SETS[(conditionIndex + participantNumber - 1) mod 3]. Each participant
 *   sees distinct sets, and over every 6 participants (one full cycle of the
 *   3-condition orders) each condition is paired with each set exactly twice,
 *   so set and condition are not confounded. (A position-based rotation was
 *   tried first and left adaptive×A unpaired; caught by tests.)
 */

import { SET_IDS } from './stimuli';

export const BASE_CONDITIONS = ['audio', 'fixed'];
export const ALL_CONDITIONS = ['audio', 'fixed', 'adaptive'];

export function permutations(items) {
  if (items.length <= 1) return [items.slice()];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}

/**
 * @param {number} participantNumber  1-based
 * @param {{ includeAdaptive?: boolean }} [options]
 * @returns {{ conditionOrder: string[], setOrder: string[], orderIndex: number }}
 */
export function assignOrder(participantNumber, { includeAdaptive = false } = {}) {
  if (!Number.isInteger(participantNumber) || participantNumber < 1) {
    throw new Error('Participant number must be a whole number of 1 or more.');
  }
  const conditions = includeAdaptive ? ALL_CONDITIONS : BASE_CONDITIONS;
  const orders = permutations(conditions);
  const orderIndex = (participantNumber - 1) % orders.length;
  const conditionOrder = orders[orderIndex];
  const setOrder = conditionOrder.map((c) => SET_IDS[(ALL_CONDITIONS.indexOf(c) + participantNumber - 1) % SET_IDS.length]);
  return { conditionOrder, setOrder, orderIndex };
}
