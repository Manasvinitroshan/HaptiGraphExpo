/**
 * Regression tests for the six pilot blockers identified in
 * research/codebase-audit.md (2026-12-04). Each describe block names the
 * blocker and the audit IDs it covers. These tests were written BEFORE the
 * fixes and failed against the baseline commit (128f03e).
 */

import { parseEquationAdvanced } from '../src/utils/graphParser';

const near = (xs, target, tol = 0.06) => xs.some((x) => Math.abs(x - target) <= tol);

// ─── Blocker 1: answer leakage in experimental mode (audit B1, C9) ───────────
describe('Blocker 1: experimental mode never exposes the stimulus', () => {
  const createStudySession = (...a) => require('../src/study/session').createStudySession(...a);

  test('participant-facing views never contain the expression, family or answer key', () => {
    const session = createStudySession({ participantCode: 'P01', participantNumber: 1, seed: 7 });
    const expressions = session.plan.trials.map((t) => t.stimulus.expression);
    const stimulusIds = session.plan.trials.map((t) => t.stimulus.id);
    let guard = 0;
    while (session.getView().phase !== 'complete' && guard++ < 500) {
      const json = JSON.stringify(session.getView());
      for (const expr of expressions) {
        // Very short expressions such as "x" occur inside ordinary words, so
        // check them as exact JSON values; longer ones as substrings.
        expect(json).not.toContain(JSON.stringify(expr));
        if (expr.length >= 3) expect(json).not.toContain(expr);
      }
      for (const id of stimulusIds) expect(json).not.toContain(id);
      expect(json).not.toMatch(/correctOptionId|answerKey|family|expression|stimulus|template/);
      session.autoAdvanceForTest();
    }
    expect(session.getView().phase).toBe('complete');
  });
});

// ─── Blocker 2: height and slope direction are encoded (audit A1, A2, A4) ────
describe('Blocker 2: pitch encodes height and vibration encodes slope direction', () => {
  const encodeGraph = (...a) => require('../src/feedback/encoding').encodeGraph(...a);
  const enc = (eq) => encodeGraph(parseEquationAdvanced(eq), { condition: 'fixed', preset: 'normal' }).events;
  const signature = (events) => events.map((e) => `${e.tone?.freq}|${e.haptic?.pattern}|${e.haptic?.strength}|${e.landmark}`).join(',');

  test.each([['x', '-x'], ['x^2', '-x^2'], ['sin(x)', '-sin(x)'], ['2*x+1', '-2*x+1']])(
    '%s and %s produce different cue streams', (a, b) => {
      expect(signature(enc(a))).not.toEqual(signature(enc(b)));
    });

  test('pitch rises with y for y = x and falls for y = -x', () => {
    // Landmark points play their landmark cue instead of a tone, so skip them.
    const up = enc('x').filter((e) => e.tone).map((e) => e.tone.freq);
    const down = enc('-x').filter((e) => e.tone).map((e) => e.tone.freq);
    expect(up[up.length - 1]).toBeGreaterThan(up[0]);
    expect(down[down.length - 1]).toBeLessThan(down[0]);
  });

  test('rising and falling slopes use different vibration patterns', () => {
    const rising = enc('x').filter((e) => e.haptic).map((e) => e.haptic.pattern);
    const falling = enc('-x').filter((e) => e.haptic).map((e) => e.haptic.pattern);
    expect(new Set(rising)).not.toEqual(new Set(falling));
  });

  test('sin(x) uses more than one steepness level (thresholds are range-normalised)', () => {
    const levels = new Set(enc('sin(x)').filter((e) => e.slopeClass).map((e) => e.slopeClass));
    expect(levels.size).toBeGreaterThanOrEqual(2);
  });
});

// ─── Blocker 3: landmark detection (audit A7, A8) ────────────────────────────
describe('Blocker 3: zero crossings, extrema and discontinuities', () => {
  test('zeros that fall exactly on a sample are detected', () => {
    expect(near(parseEquationAdvanced('sin(x)').features.zeroCrossings.map((z) => z.x), 0)).toBe(true);
    expect(near(parseEquationAdvanced('x').features.zeroCrossings.map((z) => z.x), 0)).toBe(true);
    expect(near(parseEquationAdvanced('2*x+1').features.zeroCrossings.map((z) => z.x), -0.5)).toBe(true);
    expect(near(parseEquationAdvanced('log(x)').features.zeroCrossings.map((z) => z.x), 1)).toBe(true);
  });

  test('asymptotes do not create false extrema or zero crossings', () => {
    const tan = parseEquationAdvanced('tan(x)').features;
    expect(tan.peaks).toHaveLength(0);
    expect(tan.valleys).toHaveLength(0);
    for (const z of tan.zeroCrossings) {
      expect(Math.abs(Math.sin(z.x))).toBeLessThan(0.05); // only at multiples of pi
    }
    const inv = parseEquationAdvanced('1/x').features;
    expect(inv.peaks).toHaveLength(0);
    expect(inv.valleys).toHaveLength(0);
    expect(inv.zeroCrossings).toHaveLength(0);
  });

  test('each landmark fires on exactly one point of the cue stream', () => {
    const { encodeGraph } = require('../src/feedback/encoding');
    const events = encodeGraph(parseEquationAdvanced('sin(x)'), { condition: 'fixed' }).events;
    expect(events.filter((e) => e.landmark === 'peak')).toHaveLength(3);
    expect(events.filter((e) => e.landmark === 'valley')).toHaveLength(3);
  });
});

// ─── Blocker 4: scoring measures comprehension; no disclosure (audit C1–C4) ──
describe('Blocker 4: structured questions, no repetition, no disclosure', () => {
  const generateQuestions = (...a) => require('../src/study/questions').generateQuestions(...a);
  const scoreResponses = (...a) => require('../src/study/questions').scoreResponses(...a);
  const createStudySession = (...a) => require('../src/study/session').createStudySession(...a);

  test('y = x and y = -x get different correct answers', () => {
    const answers = (eq) => generateQuestions(parseEquationAdvanced(eq)).map((q) => `${q.id}:${q.correctOptionId}`);
    expect(answers('x')).not.toEqual(answers('-x'));
  });

  test('score is the proportion of correct answers and ignores time and confidence', () => {
    const qs = generateQuestions(parseEquationAdvanced('x^2'));
    const allRight = qs.map((q) => ({ questionId: q.id, optionId: q.correctOptionId, rtMs: 60_000, confidence: 0 }));
    expect(scoreResponses(qs, allRight).proportion).toBe(1);
  });

  test('a session never repeats a stimulus and hides results until complete', () => {
    const s = createStudySession({ participantCode: 'P02', participantNumber: 2, seed: 3 });
    const ids = s.plan.trials.map((t) => t.stimulus.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(() => s.getResults()).toThrow(/not complete/i);
  });
});

// ─── Blocker 5: persistent logging; one bandit decision per trial (C5–C7) ────
describe('Blocker 5: persistent research log and per-trial adaptation', () => {
  const createResearchLog = (...a) => require('../src/research/researchLog').createResearchLog(...a);
  const createMemoryStorage = (...a) => require('../src/research/researchLog').createMemoryStorage(...a);
  const createTrialBandit = (...a) => require('../src/ml/trialBandit').createTrialBandit(...a);

  test('log survives a new logger instance (simulated app restart)', async () => {
    const storage = createMemoryStorage();
    const a = createResearchLog({ storage, sessionId: 'S1' });
    await a.append({ type: 'session_start', participantCode: 'P01' });
    await a.append({ type: 'trial_end', accuracy: 0.5 });
    const b = createResearchLog({ storage, sessionId: 'S1' });
    const events = await b.readAll();
    expect(events.map((e) => e.type)).toEqual(['session_start', 'trial_end']);
  });

  test('bandit makes one decision per trial with a logged propensity, and accepts one reward', () => {
    const bandit = createTrialBandit({ arms: ['light', 'normal', 'heavy'], epsilon: 0.2, seed: 1 });
    const d = bandit.selectArm();
    expect(d).toEqual(expect.objectContaining({ arm: expect.any(String), propensity: expect.any(Number), explored: expect.any(Boolean) }));
    bandit.update(d.id, 1);
    expect(() => bandit.update(d.id, 1)).toThrow();
  });

  test('a trial cue stream is deterministic (no per-point random exploration)', () => {
    const { encodeGraph } = require('../src/feedback/encoding');
    const g = parseEquationAdvanced('x^3-3*x');
    const a = JSON.stringify(encodeGraph(g, { condition: 'adaptive', preset: 'light' }).events);
    const b = JSON.stringify(encodeGraph(g, { condition: 'adaptive', preset: 'light' }).events);
    expect(a).toEqual(b);
  });
});

// ─── Blocker 6: no external transmission during study sessions (C8) ─────────
describe('Blocker 6: Claude advisor is blocked during research sessions', () => {
  test('requestRecommendation and reportDecision never call fetch while a session is active', async () => {
    const guard = require('../src/study/studyGuard');
    const advisor = require('../src/ml/llmAdvisor');
    const logger = require('../src/ml/interactionLogger').default;
    logger.logInteraction({ result: 'correct', userGuess: 'x', trueFunction: 'x', trueClass: 'linear', guessClass: 'linear', reward: 1 });
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }));
    guard.beginStudySession('S-test');
    try {
      await expect(advisor.requestRecommendation()).rejects.toThrow(/research session/i);
      advisor.reportDecision({ id: 'x', presetBefore: 'normal', preset: 'normal' }, true);
      await Promise.resolve();
      expect(global.fetch).not.toHaveBeenCalled();
    } finally {
      guard.endStudySession();
    }
  });
});
