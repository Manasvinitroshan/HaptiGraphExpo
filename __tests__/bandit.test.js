/**
 * Per-trial bandit tests (Phase 4 / Phase 5).
 */

import { createTrialBandit } from '../src/ml/trialBandit';

const ARMS = ['light', 'normal', 'heavy'];

test('logged propensity matches the empirical selection frequency', () => {
  // Make 'normal' clearly best, then sample many decisions without updating.
  const b = createTrialBandit({ arms: ARMS, epsilon: 0.2, seed: 11 });
  for (const [arm, r] of [['light', 0.2], ['normal', 0.9], ['heavy', 0.3]]) {
    let d;
    do { d = b.selectArm(); } while (d.arm !== arm);
    b.update(d.id, r);
  }
  const N = 30000;
  const freq = { light: 0, normal: 0, heavy: 0 };
  const prop = {};
  let explored = 0;
  for (let i = 0; i < N; i++) {
    const d = b.selectArm();
    freq[d.arm] += 1;
    prop[d.arm] = d.propensity;
    if (d.explored) explored += 1;
  }
  for (const arm of ARMS) expect(Math.abs(freq[arm] / N - prop[arm])).toBeLessThan(0.01);
  expect(prop.normal).toBeCloseTo(0.2 / 3 + 0.8, 5);
  expect(prop.light).toBeCloseTo(0.2 / 3, 5);
  expect(Math.abs(explored / N - 0.2)).toBeLessThan(0.01);
});

test('ties among greedy arms are split in the propensity', () => {
  const b = createTrialBandit({ arms: ARMS, epsilon: 0.2, seed: 3 });
  const d = b.selectArm();                                  // all estimates equal
  expect(d.propensity).toBeCloseTo(1 / 3, 5);
  expect(d.chosenIsGreedy).toBe(true);
});

test('exactly one reward per decision, bounded in [0, 1]', () => {
  const b = createTrialBandit({ arms: ARMS, seed: 5 });
  const d = b.selectArm();
  expect(() => b.update(d.id, 1.5)).toThrow(/\[0, 1\]/);
  expect(() => b.update('d999', 0.5)).toThrow(/Unknown/);
  const u = b.update(d.id, 0.75);
  expect(u.countsAfter.reduce((a, c) => a + c, 0)).toBe(1);
  expect(() => b.update(d.id, 0.75)).toThrow(/already/);
});

test('same seed gives the same decision sequence', () => {
  const run = () => {
    const b = createTrialBandit({ arms: ARMS, seed: 99 });
    return Array.from({ length: 20 }, (_, i) => { const d = b.selectArm(); b.update(d.id, (i % 4) / 4); return d.arm; });
  };
  expect(run()).toEqual(run());
});

test('rejects invalid configuration', () => {
  expect(() => createTrialBandit({ arms: ['only'] })).toThrow();
  expect(() => createTrialBandit({ arms: ARMS, epsilon: 2 })).toThrow();
});
