/**
 * Mathematical correctness tests (Phase 1): parsing, features and families for
 * linear, quadratic, cubic, sinusoidal, logarithmic, exponential and rational
 * functions, plus discontinuities.
 */

import { parseEquationAdvanced, compileExpression } from '../src/utils/graphParser';
import { classifyFamily } from '../src/utils/functionFamily';

const xs = (arr) => arr.map((p) => p.x);
const close = (actual, expected, tol = 0.02) => {
  expect(actual).toHaveLength(expected.length);
  [...actual].sort((a, b) => a - b).forEach((v, i) => expect(Math.abs(v - expected[i])).toBeLessThanOrEqual(tol));
};
const f = (eq) => parseEquationAdvanced(eq).features;

describe('operator precedence', () => {
  test('-x^2 means -(x^2) and 2^-x means 2^(-x)', () => {
    expect(compileExpression('-x^2')(3)).toBe(-9);
    expect(compileExpression('2^-x')(1)).toBe(0.5);
    expect(compileExpression('2^3^2')(0)).toBe(512); // right-associative
    expect(compileExpression('-2^2')(0)).toBe(-4);
  });
});

describe('linear', () => {
  test.each([['x', 0], ['-x', 0], ['2*x+1', -0.5], ['3-x', 3]])('%s has a single zero at %d and no extrema', (eq, zero) => {
    const ft = f(eq);
    close(xs(ft.zeroCrossings), [zero]);
    expect(ft.peaks).toHaveLength(0);
    expect(ft.valleys).toHaveLength(0);
    expect(ft.discontinuities).toHaveLength(0);
  });
});

describe('quadratic', () => {
  test('x^2: valley at 0, touches the axis at 0', () => {
    const ft = f('x^2');
    close(xs(ft.valleys), [0]);
    expect(ft.peaks).toHaveLength(0);
    expect(ft.zeroCrossings).toEqual([expect.objectContaining({ x: 0, kind: 'touch' })]);
  });
  test('-x^2+4: peak at 0, crossings at ±2', () => {
    const ft = f('-x^2+4');
    close(xs(ft.peaks), [0]);
    close(xs(ft.zeroCrossings), [-2, 2]);
  });
  test('(x-3)^2-1: valley at 3, zeros at 2 and 4', () => {
    const ft = f('(x-3)^2-1');
    close(xs(ft.valleys), [3]);
    close(xs(ft.zeroCrossings), [2, 4]);
  });
});

describe('cubic', () => {
  test('x^3-3*x: peak at -1, valley at 1, zeros at 0 and ±sqrt(3)', () => {
    const ft = f('x^3-3*x');
    close(xs(ft.peaks), [-1]);
    close(xs(ft.valleys), [1]);
    close(xs(ft.zeroCrossings), [-Math.sqrt(3), 0, Math.sqrt(3)]);
  });
  test('x^3: no extrema, one crossing', () => {
    const ft = f('x^3');
    expect(ft.peaks).toHaveLength(0);
    expect(ft.valleys).toHaveLength(0);
    close(xs(ft.zeroCrossings), [0]);
  });
});

describe('sinusoidal', () => {
  test('sin(x) on [-10, 10]: 3 peaks, 3 valleys, 7 zeros at multiples of pi', () => {
    const ft = f('sin(x)');
    close(xs(ft.peaks), [-3 * Math.PI / 2, Math.PI / 2, 5 * Math.PI / 2]);
    close(xs(ft.valleys), [-5 * Math.PI / 2, -Math.PI / 2, 3 * Math.PI / 2]);
    close(xs(ft.zeroCrossings), [-3, -2, -1, 0, 1, 2, 3].map((k) => k * Math.PI));
  });
  test('-sin(x) swaps peaks and valleys', () => {
    close(xs(f('-sin(x)').peaks), xs(f('sin(x)').valleys));
  });
});

describe('logarithmic', () => {
  test('log(x): defined only for x > 0, zero at 1, no extrema, no false discontinuity', () => {
    const g = parseEquationAdvanced('log(x)');
    expect(g.points.every((p) => p.x > 0)).toBe(true);
    close(xs(g.features.zeroCrossings), [1]);
    expect(g.features.peaks).toHaveLength(0);
    expect(g.features.discontinuities).toHaveLength(0);
  });
});

describe('exponential', () => {
  test('exp(x) and 2^x: no landmarks, increasing', () => {
    for (const eq of ['exp(x)', '2^x']) {
      const g = parseEquationAdvanced(eq);
      expect(g.features.peaks).toHaveLength(0);
      expect(g.features.zeroCrossings).toHaveLength(0);
      expect(g.points[g.points.length - 1].y).toBeGreaterThan(g.points[0].y);
    }
  });
  test('exp(-x^2): a single peak at 0', () => {
    close(xs(f('exp(-x^2)').peaks), [0]);
  });
});

describe('rational and discontinuous functions', () => {
  test('1/x: pole at 0, no landmarks', () => {
    const ft = f('1/x');
    expect(ft.discontinuities).toEqual([expect.objectContaining({ x: 0, kind: 'pole' })]);
    expect(ft.peaks.length + ft.valleys.length + ft.zeroCrossings.length).toBe(0);
  });
  test('(x^2-1)/(x-2): pole at 2; real extrema at 2±sqrt(3) only; zeros at ±1', () => {
    const ft = f('(x^2-1)/(x-2)');
    close(xs(ft.discontinuities), [2]);
    close(xs(ft.peaks), [2 - Math.sqrt(3)], 0.03);
    close(xs(ft.valleys), [2 + Math.sqrt(3)], 0.03);
    close(xs(ft.zeroCrossings), [-1, 1]);
  });
  test('tan(x): 6 poles inside [-10, 10], zeros only at multiples of pi', () => {
    const ft = f('tan(x)');
    close(xs(ft.discontinuities), [-5, -3, -1, 1, 3, 5].map((k) => k * Math.PI / 2));
    expect(ft.discontinuities.every((d) => d.kind === 'pole')).toBe(true);
    close(xs(ft.zeroCrossings), [-3, -2, -1, 0, 1, 2, 3].map((k) => k * Math.PI));
  });
  test('floor(x/3): jumps, not poles; no zero crossings', () => {
    const ft = f('floor(x/3)');
    expect(ft.discontinuities.length).toBeGreaterThan(0);
    expect(ft.discontinuities.every((d) => d.kind === 'jump')).toBe(true);
  });
  test('sqrt(x) and abs(x) are continuous', () => {
    expect(f('sqrt(x)').discontinuities).toHaveLength(0);
    expect(f('abs(x)').discontinuities).toHaveLength(0);
    close(xs(f('abs(x)').valleys), [0]);
  });
});

describe('display window and steepness', () => {
  test('screen slope is scaled to the displayed ranges', () => {
    const g = parseEquationAdvanced('x');            // square window: 45 degrees
    expect(g.slope[100].angleDeg).toBeCloseTo(45, 1);
    const h = parseEquationAdvanced('-x');
    expect(h.slope[100].angleDeg).toBeCloseTo(-45, 1);
  });
  test('slope and second-derivative arrays align with points', () => {
    const g = parseEquationAdvanced('x^3-3*x');
    expect(g.slope).toHaveLength(g.points.length);
    expect(g.secondDerivative).toHaveLength(g.points.length);
    expect(g.curvature).toBe(g.secondDerivative);
  });
  test('robust window when the function has poles', () => {
    const g = parseEquationAdvanced('tan(x)');
    expect(g.view.clipped).toBe(true);
    expect(g.view.yMax).toBeLessThan(20);
  });
});

describe('function family classifier (replaces regex, audit C1)', () => {
  test.each([
    ['5', 'constant'], ['x-x', 'constant'], ['x', 'linear'], ['3-2*x', 'linear'],
    ['x^2', 'quadratic'], ['-x^2+3', 'quadratic'], ['x*x', 'quadratic'], ['(x-1)*(x+2)', 'quadratic'],
    ['x^3-3*x', 'cubic'], ['x^4', 'polynomial'],
    ['sin(x)', 'sinusoidal'], ['2*cos(x)+1', 'sinusoidal'], ['sin(2*x+1)', 'sinusoidal'],
    ['exp(x)', 'exponential'], ['2^x', 'exponential'], ['3*exp(-x)', 'exponential'],
    ['log(x)', 'logarithmic'], ['log10(x+5)', 'logarithmic'],
    ['1/x', 'rational'], ['(x^2-1)/(x-2)', 'rational'], ['x^-2', 'rational'],
    ['sqrt(x)', 'other'], ['abs(x)', 'other'], ['tan(x)', 'other'], ['x*sin(x)', 'other'],
    ['x+exp(x)', 'other'], ['sin(x^2)', 'other'], ['not an equation (', 'other'],
  ])('%s → %s', (eq, family) => {
    expect(classifyFamily(eq)).toBe(family);
  });
});
