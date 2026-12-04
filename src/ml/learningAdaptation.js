/**
 * learningAdaptation.js
 *
 * Learning mode only (never used in study sessions). Keeps one per-round
 * bandit for the lifetime of the app so "Bandit" mode can choose a haptic
 * preset at the start of each practice round and learn from that round's
 * feature-question accuracy. Same algorithm as the study's adaptive
 * condition (trialBandit.js): one decision and one reward per round.
 */

import { PRESET_IDS } from '../constants/hapticPresets';
import { newSeed } from '../utils/rng';
import { createTrialBandit } from './trialBandit';

let bandit = null;

export function getLearningBandit() {
  if (!bandit) bandit = createTrialBandit({ arms: PRESET_IDS, epsilon: 0.2, seed: newSeed() });
  return bandit;
}

export function resetLearningBandit() {
  bandit = null;
}
