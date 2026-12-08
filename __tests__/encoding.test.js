/**
 * Cue-encoding tests (Phase 1): pitch = height, vibration = slope direction and
 * steepness, condition ablation and preset isolation.
 */

import { parseEquationAdvanced } from '../src/utils/graphParser';
import { classifySlope, encodeGraph, hapticForSlope, pitchForHeight } from '../src/feedback/encoding';
import { ENCODING } from '../src/constants/encodingConfig';

const enc = (eq, opts = {}) => encodeGraph(parseEquationAdvanced(eq), { condition: 'fixed', ...opts }).events;
const tones = (events) => events.map((e) => (e.tone ? e.tone.freq : null));

describe('primitives', () => {
  test('pitch is log-scaled between the configured bounds', () => {
    expect(pitchForHeight(0)).toBe(ENCODING.pitch.minHz);
    expect(pitchForHeight(1)).toBe(ENCODING.pitch.maxHz);
    expect(pitchForHeight(0.5)).toBe(Math.round(Math.sqrt(ENCODING.pitch.minHz * ENCODING.pitch.maxHz)));
    expect(pitchForHeight(-3)).toBe(ENCODING.pitch.minHz);
    expect(pitchForHeight(NaN)).toBe(ENCODING.pitch.minHz);
  });

  test('slope classes use display-angle thresholds with sign', () => {
    expect(classifySlope(5)).toEqual({ slopeClass: 'flat', direction: 'none' });
    expect(classifySlope(30)).toEqual({ slopeClass: 'moderate', direction: 'rising' });
    expect(classifySlope(-30)).toEqual({ slopeClass: 'moderate', direction: 'falling' });
    expect(classifySlope(-80)).toEqual({ slopeClass: 'steep', direction: 'falling' });
    expect(classifySlope(null)).toEqual({ slopeClass: 'flat', direction: 'none' });
  });

  test('direction is rhythm (1 vs 2 pulses); steepness is strength; flat is a tick', () => {
    expect(hapticForSlope('moderate', 'rising', 'normal')).toEqual({ pattern: 'single', strength: 'impactLight' });
    expect(hapticForSlope('steep', 'falling', 'normal')).toEqual({ pattern: 'double', strength: 'impactHeavy' });
    expect(hapticForSlope('flat', 'none', 'heavy')).toEqual({ pattern: 'tick', strength: 'selection' });
  });

  test('every preset keeps moderate and steep distinct', () => {
    for (const preset of ['light', 'normal', 'heavy']) {
      expect(hapticForSlope('moderate', 'rising', preset).strength)
        .not.toBe(hapticForSlope('steep', 'rising', preset).strength);
    }
  });
});

describe('shape encoding', () => {
  test('x^2 falls (double pulses) on the left and rises (single pulses) on the right', () => {
    const ev = enc('x^2').filter((e) => e.haptic && e.haptic.pattern !== 'tick');
    const left = ev.filter((e) => e.x < -2).map((e) => e.haptic.pattern);
    const right = ev.filter((e) => e.x > 2).map((e) => e.haptic.pattern);
    expect(new Set(left)).toEqual(new Set(['double']));
    expect(new Set(right)).toEqual(new Set(['single']));
  });

  test('pitch tracks height: highest tone at the peak region of -x^2+4', () => {
    const ev = enc('-x^2+4').filter((e) => e.tone);
    const best = ev.reduce((a, b) => (b.tone.freq > a.tone.freq ? b : a));
    expect(Math.abs(best.x)).toBeLessThanOrEqual(0.2);
  });

  test.each(['x', 'x^2', 'sin(x)', 'log(x)', 'exp(x)', '1/x', '(x^2-1)/(x-2)'])(
    '%s: haptic pulses respect the minimum spacing inside each segment', (eq) => {
      const ev = enc(eq);
      let last = -Infinity;
      for (const e of ev) {
        if (e.segmentStart) last = -Infinity;
        if (e.haptic) {
          expect(e.index - last).toBeGreaterThanOrEqual(ENCODING.hapticEveryN);
          last = e.index;
        }
      }
    });

  test('sinusoid uses at least two steepness levels and both directions', () => {
    const ev = enc('sin(x)');
    expect(new Set(ev.map((e) => e.slopeClass)).size).toBeGreaterThanOrEqual(2);
    expect(new Set(ev.map((e) => e.direction))).toEqual(new Set(['rising', 'falling', 'none']));
  });

  test('a pause separates segments at discontinuities (tan has 7 segments)', () => {
    const ev = enc('tan(x)');
    const starts = ev.filter((e) => e.segmentStart);
    expect(starts).toHaveLength(7);
    expect(starts[0].gapBeforeMs).toBe(0);
    starts.slice(1).forEach((e) => expect(e.gapBeforeMs).toBe(ENCODING.segmentGapMs));
  });

  test('each landmark appears once, with priority peak > valley > zero', () => {
    const ev = enc('x^2');                     // valley and touch-zero share x = 0
    expect(ev.filter((e) => e.landmark)).toEqual([expect.objectContaining({ landmark: 'valley', x: 0 })]);
    const cubic = enc('x^3-3*x');
    expect(cubic.filter((e) => e.landmark).map((e) => e.landmark).sort())
      .toEqual(['peak', 'valley', 'zeroCrossing', 'zeroCrossing', 'zeroCrossing']);
  });
});

describe('condition ablation (one engine, haptic channel only differs)', () => {
  const graphs = ['x^3-3*x', 'sin(x)', 'log(x)'];

  test.each(graphs)('%s: identical audio in audio, fixed and adaptive conditions', (eq) => {
    const a = tones(enc(eq, { condition: 'audio' }));
    expect(tones(enc(eq, { condition: 'fixed' }))).toEqual(a);
    expect(tones(enc(eq, { condition: 'adaptive', preset: 'heavy' }))).toEqual(a);
  });

  test.each(graphs)('%s: audio-only has no vibration of any kind', (eq) => {
    const ev = enc(eq, { condition: 'audio' });
    expect(ev.every((e) => e.haptic === null && e.landmarkVibration === false)).toBe(true);
  });

  test('presets change only vibration strength, never pattern, timing or sound', () => {
    const base = enc('x^3-3*x', { preset: 'normal' });
    for (const preset of ['light', 'heavy']) {
      const other = enc('x^3-3*x', { condition: 'adaptive', preset });
      expect(other.map((e) => e.haptic?.pattern)).toEqual(base.map((e) => e.haptic?.pattern));
      expect(other.map((e) => e.delayMs)).toEqual(base.map((e) => e.delayMs));
      expect(tones(other)).toEqual(tones(base));
    }
  });

  test('unknown condition or preset is rejected', () => {
    const g = parseEquationAdvanced('x');
    expect(() => encodeGraph(g, { condition: 'visual' })).toThrow(/condition/);
    expect(() => encodeGraph(g, { preset: 'turbo' })).toThrow(/preset/);
  });
});
