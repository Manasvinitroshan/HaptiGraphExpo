/**
 * functionFamily.js
 *
 * Classifies an equation into a function family from its syntax tree.
 * Replaces the regex classifier in src/ml/rewardModel.js, which labelled
 * 1/x, sqrt(x), log(x) and abs(x) as "linear" (research/codebase-audit.md C1).
 *
 * Used only for learning-mode practice questions and the learning-mode advisor.
 * Study (experimental) mode scores feature questions, not families.
 *
 * Families: constant, linear, quadratic, cubic, polynomial, sinusoidal,
 *           exponential, logarithmic, rational, other.
 */

import { compileExpression, parseExpression } from './graphParser';

export const FAMILIES = [
  'constant', 'linear', 'quadratic', 'cubic', 'polynomial',
  'sinusoidal', 'exponential', 'logarithmic', 'rational', 'other',
];

export const FAMILY_LABELS = {
  constant: 'Constant', linear: 'Linear', quadratic: 'Quadratic', cubic: 'Cubic',
  polynomial: 'Polynomial (degree 4 or more)', sinusoidal: 'Sine or cosine wave',
  exponential: 'Exponential', logarithmic: 'Logarithmic', rational: 'Rational (x in a denominator)',
  other: 'Other',
};

const SUPERFAMILY = {
  constant: 'polynomial', linear: 'polynomial', quadratic: 'polynomial', cubic: 'polynomial',
  polynomial: 'polynomial', sinusoidal: 'oscillating', exponential: 'growth',
  logarithmic: 'growth', rational: 'rational', other: 'other',
};

export function superfamilyOf(family) {
  return SUPERFAMILY[family] ?? 'other';
}

const SINUSOID = new Set(['sin', 'cos']);
const OTHER_CALLS = new Set(['tan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'abs', 'ceil', 'floor', 'round', 'sign']);
const LOGS = new Set(['log', 'log2', 'log10']);

/**
 * Walks the AST. Returns { hasX, freeX, tags } where
 *   hasX  – x appears anywhere in the subtree
 *   freeX – x appears outside any transcendental or non-polynomial construct
 *   tags  – set of non-polynomial constructs that contain x
 */
function analyze(node) {
  switch (node.type) {
    case 'Number':
      return { hasX: false, freeX: false, tags: new Set() };
    case 'Identifier':
      return node.name === 'x'
        ? { hasX: true, freeX: true, tags: new Set() }
        : { hasX: false, freeX: false, tags: new Set() };
    case 'UnaryMinus':
      return analyze(node.operand);
    case 'Call': {
      const a = analyze(node.arg);
      if (!a.hasX) return { hasX: false, freeX: false, tags: new Set() };
      const tags = new Set(a.tags);
      if (SINUSOID.has(node.name)) tags.add('sinusoid');
      else if (node.name === 'exp') tags.add('exp');
      else if (LOGS.has(node.name)) tags.add('log');
      else tags.add('other');
      // Nested non-linear argument (e.g. sin(x^2)) is not a plain family.
      if (a.tags.size > 0 || (a.freeX && !isLinearInX(node.arg))) tags.add('other');
      return { hasX: true, freeX: false, tags };
    }
    case 'BinaryOp': {
      const l = analyze(node.left);
      const r = analyze(node.right);
      const tags = new Set([...l.tags, ...r.tags]);
      if (node.op === 'CARET') {
        if (r.hasX) {
          tags.add(l.hasX ? 'other' : 'exp');
          return { hasX: true, freeX: false, tags };
        }
        if (l.hasX) {
          const k = constantValue(node.right);
          if (!(Number.isInteger(k) && k >= 0)) tags.add(k < 0 && Number.isInteger(k) ? 'rational' : 'other');
        }
        return { hasX: l.hasX, freeX: l.freeX, tags };
      }
      if (node.op === 'SLASH' && r.hasX) {
        tags.add(r.tags.size === 0 && l.tags.size === 0 ? 'rational' : 'other');
        return { hasX: true, freeX: true, tags };
      }
      return { hasX: l.hasX || r.hasX, freeX: l.freeX || r.freeX, tags };
    }
    default:
      return { hasX: false, freeX: false, tags: new Set(['other']) };
  }
}

function constantValue(node) {
  try {
    const fn = compileExpressionFromAst(node);
    return fn(0);
  } catch {
    return NaN;
  }
}

function compileExpressionFromAst(node) {
  // Constant subtrees contain no x, so evaluate at any x.
  const ev = (n) => {
    switch (n.type) {
      case 'Number': return n.value;
      case 'Identifier': return { pi: Math.PI, PI: Math.PI, e: Math.E, E: Math.E, tau: 2 * Math.PI }[n.name] ?? NaN;
      case 'UnaryMinus': return -ev(n.operand);
      case 'BinaryOp': {
        const a = ev(n.left), b = ev(n.right);
        return { PLUS: a + b, MINUS: a - b, STAR: a * b, SLASH: a / b, CARET: Math.pow(a, b) }[n.op];
      }
      case 'Call': return Math[n.name] ? Math[n.name](ev(n.arg)) : NaN;
      default: return NaN;
    }
  };
  return () => ev(node);
}

function isLinearInX(node) {
  const a = analyze(node);
  if (a.tags.size > 0) return false;
  return polynomialDegree((x) => evaluateNode(node, x)) <= 1;
}

function evaluateNode(node, x) {
  switch (node.type) {
    case 'Number': return node.value;
    case 'Identifier': return node.name === 'x' ? x : compileExpressionFromAst(node)();
    case 'UnaryMinus': return -evaluateNode(node.operand, x);
    case 'BinaryOp': {
      const a = evaluateNode(node.left, x), b = evaluateNode(node.right, x);
      return { PLUS: a + b, MINUS: a - b, STAR: a * b, SLASH: a / b, CARET: Math.pow(a, b) }[node.op];
    }
    case 'Call': return Math[node.name](evaluateNode(node.arg, x));
    default: return NaN;
  }
}

/**
 * Degree of a polynomial function from finite differences on x = 0..8.
 * Returns Infinity if no difference order up to 7 vanishes.
 */
function polynomialDegree(fn) {
  let vals = Array.from({ length: 9 }, (_, i) => fn(i));
  if (vals.some((v) => !Number.isFinite(v))) return Infinity;
  const scale = Math.max(1, ...vals.map(Math.abs));
  for (let d = 0; d <= 7; d++) {
    if (vals.every((v) => Math.abs(v - vals[0]) <= 1e-7 * scale)) return d;
    vals = vals.slice(1).map((v, i) => v - vals[i]);
  }
  return Infinity;
}

/**
 * @param {string} equation
 * @returns {string} one of FAMILIES ('other' for unparseable input)
 */
export function classifyFamily(equation) {
  let ast;
  try {
    ast = parseExpression(equation);
  } catch {
    return 'other';
  }
  const a = analyze(ast);
  if (!a.hasX) return 'constant';

  const tags = a.tags;
  if (tags.size === 0) {
    const fn = compileExpression(equation);
    const degree = fn ? polynomialDegree(fn) : Infinity;
    if (degree === 0) return 'constant';
    if (degree === 1) return 'linear';
    if (degree === 2) return 'quadratic';
    if (degree === 3) return 'cubic';
    return 'polynomial';
  }
  if (tags.size > 1 || tags.has('other')) return 'other';
  const [tag] = [...tags];
  if (tag === 'rational') return 'rational';
  // A transcendental part combined with free x (x*sin(x), x + exp(x)) is mixed.
  if (a.freeX) return 'other';
  return { sinusoid: 'sinusoidal', exp: 'exponential', log: 'logarithmic' }[tag] ?? 'other';
}
