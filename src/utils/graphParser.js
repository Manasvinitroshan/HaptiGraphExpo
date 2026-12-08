/**
 * graphParser.js
 *
 * Research-grade mathematical expression parser and evaluator for React Native.
 * No eval / new Function — pure recursive descent parser → AST → compiled evaluator.
 *
 * Grammar (operator precedence, low → high):
 *   expression := term     (('+' | '-') term)*
 *   term       := unary    (('*' | '/') unary)*
 *   unary      := '-' unary | power
 *   power      := primary  ('^' unary)?           ← right-associative
 *   primary    := NUMBER | IDENT | FUNC '(' expression ')' | '(' expression ')'
 *
 *   Unary minus binds more loosely than '^', as in standard notation:
 *   -x^2 = -(x^2) and 2^-x = 2^(-x). (Before 2026-12-04, -x^2 parsed as (-x)^2.)
 *
 * Exports:
 *   parseEquation(equation)                   → [{ x, y }]
 *   parseEquationAdvanced(equation, options?) → { points, slope, secondDerivative,
 *                                                 curvature (alias), features, view, segments }
 *   parseExpression(equation)                 → AST (for classification)
 *   compileExpression(equation)               → evaluator or null
 *
 * Correctness notes (2026-12-04, research/codebase-audit.md A3, A4, A7):
 *   - Features are found per continuous segment; asymptotes and jumps split
 *     segments, so they cannot create false peaks, valleys or zero crossings.
 *   - Zeros that fall exactly on a sample are detected.
 *   - "curvature" is the second derivative f''(x), not geometric curvature.
 */

// ─── Tokenizer ────────────────────────────────────────────────────────────────

/** Token type constants */
const T = {
  NUMBER: 'NUMBER',
  IDENT:  'IDENT',
  PLUS:   'PLUS',
  MINUS:  'MINUS',
  STAR:   'STAR',
  SLASH:  'SLASH',
  CARET:  'CARET',
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN',
  EOF:    'EOF',
};

/**
 * Converts a raw equation string into a flat list of typed tokens.
 * @param {string} src
 * @returns {{ type: string, value?: any }[]}
 */
function tokenize(src) {
  const tokens = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (/\s/.test(ch)) { i++; continue; }

    // Numeric literal (including decimals like ".5")
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let num = '';
      while (i < src.length && /[0-9.]/.test(src[i])) num += src[i++];
      tokens.push({ type: T.NUMBER, value: parseFloat(num) });
      continue;
    }

    // Identifier: function name, variable, or constant
    if (/[a-zA-Z_]/.test(ch)) {
      let name = '';
      while (i < src.length && /[a-zA-Z_0-9]/.test(src[i])) name += src[i++];
      tokens.push({ type: T.IDENT, value: name });
      continue;
    }

    // Single-character operators and delimiters
    const SINGLE = {
      '+': T.PLUS, '-': T.MINUS, '*': T.STAR,  '/': T.SLASH,
      '^': T.CARET, '(': T.LPAREN, ')': T.RPAREN,
    };
    if (ch in SINGLE) { tokens.push({ type: SINGLE[ch] }); i++; continue; }

    throw new Error(`Unexpected character: '${ch}' at position ${i}`);
  }

  tokens.push({ type: T.EOF });
  return tokens;
}

// ─── Parser → AST ─────────────────────────────────────────────────────────────

/**
 * Parses a token list into an Abstract Syntax Tree.
 *
 * AST node shapes:
 *   { type: 'Number',     value: number }
 *   { type: 'Identifier', name: string }
 *   { type: 'UnaryMinus', operand: Node }
 *   { type: 'BinaryOp',   op: T.*, left: Node, right: Node }
 *   { type: 'Call',       name: string, arg: Node }
 *
 * @param {{ type: string, value?: any }[]} tokens
 * @returns {object} AST root node
 */
function parse(tokens) {
  let pos = 0;

  const peek    = ()        => tokens[pos];
  const eat     = ()        => tokens[pos++];
  const match   = (...ts)   => ts.includes(peek().type);
  const expect  = (type)    => {
    if (peek().type !== type) {
      throw new Error(`Expected ${type}, got ${peek().type} at token ${pos}`);
    }
    return eat();
  };

  // expression := term (('+' | '-') term)*
  function expression() {
    let node = term();
    while (match(T.PLUS, T.MINUS)) {
      const op = eat().type;
      node = { type: 'BinaryOp', op, left: node, right: term() };
    }
    return node;
  }

  // term := unary (('*' | '/') unary)*
  function term() {
    let node = unary();
    while (match(T.STAR, T.SLASH)) {
      const op = eat().type;
      node = { type: 'BinaryOp', op, left: node, right: unary() };
    }
    return node;
  }

  // unary := '-' unary | power   (unary minus binds looser than '^')
  function unary() {
    if (match(T.MINUS)) { eat(); return { type: 'UnaryMinus', operand: unary() }; }
    return power();
  }

  // power := primary ('^' unary)?   — right-associative; exponent may be negated
  function power() {
    const base = primary();
    if (match(T.CARET)) {
      eat();
      return { type: 'BinaryOp', op: T.CARET, left: base, right: unary() };
    }
    return base;
  }

  // primary := NUMBER | IDENT '(' expr ')' | IDENT | '(' expr ')'
  function primary() {
    const tok = peek();

    if (tok.type === T.NUMBER) {
      eat();
      return { type: 'Number', value: tok.value };
    }

    if (tok.type === T.IDENT) {
      eat();
      if (match(T.LPAREN)) {         // function call: name(expr)
        eat();
        const arg = expression();
        expect(T.RPAREN);
        return { type: 'Call', name: tok.value, arg };
      }
      return { type: 'Identifier', name: tok.value };
    }

    if (tok.type === T.LPAREN) {
      eat();
      const node = expression();
      expect(T.RPAREN);
      return node;
    }

    throw new Error(`Unexpected token type: ${tok.type} at position ${pos}`);
  }

  const ast = expression();
  if (peek().type !== T.EOF) {
    throw new Error('Unexpected tokens after end of expression');
  }
  return ast;
}

// ─── Evaluator ────────────────────────────────────────────────────────────────

/** Supported mathematical functions */
const FUNCTIONS = {
  sin:   Math.sin,
  cos:   Math.cos,
  tan:   Math.tan,
  asin:  Math.asin,
  acos:  Math.acos,
  atan:  Math.atan,
  log:   Math.log,     // natural log (ln)
  log2:  Math.log2,
  log10: Math.log10,
  sqrt:  Math.sqrt,
  cbrt:  Math.cbrt,
  abs:   Math.abs,
  exp:   Math.exp,
  ceil:  Math.ceil,
  floor: Math.floor,
  round: Math.round,
  sign:  Math.sign,
};

/** Named mathematical constants */
const CONSTANTS = {
  pi: Math.PI,  PI: Math.PI,
  e:  Math.E,   E:  Math.E,
  tau: 2 * Math.PI,
};

/**
 * Recursively evaluates an AST node at a given x value.
 * @param {object} node  AST node
 * @param {number} x     Current variable value
 * @returns {number}
 */
function evaluate(node, x) {
  switch (node.type) {
    case 'Number':
      return node.value;

    case 'Identifier':
      if (node.name === 'x') return x;
      if (node.name in CONSTANTS) return CONSTANTS[node.name];
      throw new Error(`Unknown identifier: '${node.name}'`);

    case 'UnaryMinus':
      return -evaluate(node.operand, x);

    case 'BinaryOp': {
      const l = evaluate(node.left,  x);
      const r = evaluate(node.right, x);
      switch (node.op) {
        case T.PLUS:  return l + r;
        case T.MINUS: return l - r;
        case T.STAR:  return l * r;
        case T.SLASH: return r === 0 ? NaN : l / r;
        case T.CARET: return Math.pow(l, r);
      }
      break;
    }

    case 'Call': {
      const fn = FUNCTIONS[node.name];
      if (!fn) throw new Error(`Unknown function: '${node.name}'`);
      return fn(evaluate(node.arg, x));
    }
  }
  throw new Error(`Unknown AST node type: '${node.type}'`);
}

// ─── Compiler ─────────────────────────────────────────────────────────────────

/**
 * Compiles an equation string into a reusable evaluator function.
 * The AST is built once; subsequent calls only walk the tree.
 *
 * @param {string} equation
 * @returns {((x: number) => number) | null}  null on parse error
 */
function compile(equation) {
  try {
    const ast = parse(tokenize(equation));
    return (x) => evaluate(ast, x);
  } catch {
    return null;
  }
}

// ─── Numerical Analysis ───────────────────────────────────────────────────────

/**
 * Central-difference first derivative.
 * Error term: O(h²) — accurate to ~10 significant figures with h = 1e-5.
 *
 * @param {(x: number) => number} fn
 * @param {number} x
 * @param {number} h  Step size (default: 1e-5)
 */
function derivative1(fn, x, h = 1e-5) {
  return (fn(x + h) - fn(x - h)) / (2 * h);
}

/**
 * Central-difference second derivative.
 * Optimal h balances truncation error O(h²) and floating-point roundoff O(ε/h²).
 * h = 1e-4 minimises total error for IEEE-754 doubles.
 *
 * @param {(x: number) => number} fn
 * @param {number} x
 * @param {number} h  Step size (default: 1e-4)
 */
function derivative2(fn, x, h = 1e-4) {
  return (fn(x + h) - 2 * fn(x) + fn(x - h)) / (h * h);
}

/** Returns true if the value is a usable finite number. */
const isValid = (v) => typeof v === 'number' && isFinite(v) && !isNaN(v);

// ─── AST access (used by the function-family classifier) ─────────────────────

/**
 * Parses an equation into its AST. Throws on syntax errors.
 * @param {string} equation
 * @returns {object}
 */
export function parseExpression(equation) {
  return parse(tokenize(String(equation ?? '').trim()));
}

/**
 * Compiles an equation into an evaluator, or null if it does not parse.
 * @param {string} equation
 * @returns {((x: number) => number) | null}
 */
export function compileExpression(equation) {
  return compile(String(equation ?? '').trim());
}

// ─── Sampling and continuity ──────────────────────────────────────────────────

export const DEFAULT_DOMAIN = { xMin: -10, xMax: 10, steps: 200 };
const Y_CLAMP = 1e6;

/**
 * Bisection steps used to decide whether the function is continuous between two
 * neighbouring samples. 50 halvings shrink a 0.1-wide interval below double
 * precision for |x| > ~0.01, so a continuous function's change collapses.
 */
const BISECT_STEPS = 50;

function xRange(xMin, xMax, steps) {
  const step = (xMax - xMin) / steps;
  return Array.from({ length: steps + 1 }, (_, i) => xMin + i * step);
}

/** Safely calls fn(x); NaN on error, non-finite, or |y| above the clamp. */
function safeEval(fn, x) {
  try {
    const y = fn(x);
    if (!isValid(y) || Math.abs(y) > Y_CLAMP) return NaN;
    return y;
  } catch {
    return NaN;
  }
}

/** Like safeEval but without the clamp: poles must be allowed to grow. */
function rawEval(fn, x) {
  try {
    const y = fn(x);
    return isValid(y) ? y : NaN;
  } catch {
    return NaN;
  }
}

/**
 * Decides whether fn is continuous on [a, b] given valid endpoint values.
 *
 * Method: repeatedly halve the interval, keeping the half with the larger
 * change in y. For a continuous function that change shrinks with the
 * interval; across a pole or a jump it does not. This prevents the old
 * behaviour of comparing samples on either side of an asymptote, which
 * produced false peaks, valleys and zero crossings (audit A7).
 *
 * @returns {{ continuous: true } | { continuous: false, x: number, kind: 'pole'|'jump'|'undefined' }}
 */
function checkContinuity(fn, a, ya, b, yb, scale) {
  if (ya === yb) return { continuous: true };
  let lo = a, hi = b, ylo = ya, yhi = yb;
  for (let i = 0; i < BISECT_STEPS; i++) {
    const m  = (lo + hi) / 2;
    const ym = rawEval(fn, m);
    if (Number.isNaN(ym)) return { continuous: false, x: round4(m), kind: 'undefined' };
    if (Math.abs(ym - ylo) >= Math.abs(yhi - ym)) { hi = m; yhi = ym; }
    else { lo = m; ylo = ym; }
  }
  // Continuous if the change collapsed in absolute terms or relative to the
  // original change (the relative test admits infinite-slope points such as
  // sqrt(x) or cbrt(x) at 0, where |Δy| shrinks like a power of the width).
  const residual = Math.abs(yhi - ylo);
  if (residual <= Math.max(1e-6 * scale, 1e-9) || residual <= 1e-3 * Math.abs(yb - ya)) {
    return { continuous: true };
  }
  const endpointMag = Math.max(Math.abs(ya), Math.abs(yb), 1);
  const kind = Math.max(Math.abs(ylo), Math.abs(yhi)) > 100 * endpointMag ? 'pole' : 'jump';
  return { continuous: false, x: round4((lo + hi) / 2), kind };
}

const round4 = (v) => parseFloat(v.toFixed(4));
const round6 = (v) => parseFloat(v.toFixed(6));

/**
 * Classifies an undefined stretch between two valid samples: 'pole' if the
 * function blows up when approached from either side, otherwise 'undefined'.
 */
function classifyGap(fn, left, right) {
  const x = round4((left.x + right.x) / 2);
  const ref = 100 * Math.max(Math.abs(left.y), Math.abs(right.y), 1);
  const h = (right.x - left.x) / 2;
  for (let k = 1; k <= 12; k++) {
    const d = h * Math.pow(10, -k / 2);
    const a = rawEval(fn, x - d);
    const b = rawEval(fn, x + d);
    if (Math.abs(a) > ref || Math.abs(b) > ref) return { x, kind: 'pole' };
  }
  return { x, kind: 'undefined' };
}

function percentile(sorted, p) {
  if (sorted.length === 0) return NaN;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))));
  return sorted[idx];
}

// ─── Feature detection (per continuous segment) ──────────────────────────────

/**
 * Local extrema inside one continuous segment. Runs of equal values (plateaus)
 * are treated as one candidate. Segment endpoints are never extrema, because
 * the function's behaviour beyond them is not displayed or is undefined.
 * The x position is refined by parabolic interpolation through 3 samples.
 */
function findExtrema(pts, start, end, eps) {
  const peaks = [];
  const valleys = [];
  let i = start + 1;
  while (i < end) {
    let j = i;
    while (j + 1 < end && Math.abs(pts[j + 1].y - pts[i].y) <= eps) j++;
    const left  = pts[i - 1].y;
    const right = pts[j + 1].y;
    const here  = pts[i].y;
    const isPeak   = here - left > eps && here - right > eps;
    const isValley = left - here > eps && right - here > eps;
    if (isPeak || isValley) {
      const mid = Math.floor((i + j) / 2);
      let x = pts[mid].x;
      let y = pts[mid].y;
      if (i === j) {
        const y0 = pts[i - 1].y, y1 = pts[i].y, y2 = pts[i + 1].y;
        const denom = y0 - 2 * y1 + y2;
        if (denom !== 0) {
          const h = pts[i + 1].x - pts[i].x;
          const offset = (h * (y0 - y2)) / (2 * denom);
          if (Math.abs(offset) <= h) {
            x = pts[i].x + offset;
            y = y1 - ((y0 - y2) * (y0 - y2)) / (8 * denom);
          }
        }
      }
      (isPeak ? peaks : valleys).push({ x: round4(x), y: round6(y), index: mid });
    }
    i = j + 1;
  }
  return { peaks, valleys };
}

/** Refines a sign change of fn inside [a, b] by bisection. */
function refineRoot(fn, a, b) {
  let lo = a, hi = b;
  let flo = rawEval(fn, lo);
  for (let k = 0; k < 40; k++) {
    const m = (lo + hi) / 2;
    const fm = rawEval(fn, m);
    if (Number.isNaN(fm) || fm === 0) return m;
    if (Math.sign(fm) === Math.sign(flo)) { lo = m; flo = fm; } else { hi = m; }
  }
  return (lo + hi) / 2;
}

/**
 * x-intercepts inside one continuous segment.
 * - A sample whose value is zero (within eps) is a zero. The old detector
 *   missed these because it required y[i] * y[i+1] < 0 (audit A7).
 * - kind 'crossing' = sign change; 'touch' = the curve touches the axis
 *   without changing sign (e.g. x^2 at 0).
 * - Long runs of zeros (the function lies on the axis) are not reported.
 */
function findZeros(fn, pts, start, end, eps) {
  const zeros = [];
  let i = start;
  while (i <= end) {
    if (Math.abs(pts[i].y) <= eps) {
      let j = i;
      while (j + 1 <= end && Math.abs(pts[j + 1].y) <= eps) j++;
      if (j - i <= 1) {
        const before = i > start ? Math.sign(pts[i - 1].y) : 0;
        const after  = j < end ? Math.sign(pts[j + 1].y) : 0;
        const kind = before !== 0 && after !== 0 && before !== after ? 'crossing' : 'touch';
        const mid = Math.floor((i + j) / 2);
        zeros.push({ x: round4(pts[mid].x), kind, index: mid });
      }
      i = j + 1;
      continue;
    }
    if (i + 1 <= end && Math.abs(pts[i + 1].y) > eps && pts[i].y * pts[i + 1].y < 0) {
      const x = refineRoot(fn, pts[i].x, pts[i + 1].x);
      const index = Math.abs(x - pts[i].x) <= Math.abs(pts[i + 1].x - x) ? i : i + 1;
      zeros.push({ x: round4(x), kind: 'crossing', index });
    }
    i++;
  }
  return zeros;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Simple parser: raw (x, y) sample points over the default domain.
 *
 * @param {string} equation  e.g. "sin(x) + x^2"
 * @returns {{ x: number, y: number }[]}
 */
export function parseEquation(equation) {
  if (!equation || typeof equation !== 'string') return [];
  const fn = compile(equation.trim());
  if (!fn) return [];
  const { xMin, xMax, steps } = DEFAULT_DOMAIN;
  return xRange(xMin, xMax, steps).reduce((acc, x) => {
    const y = safeEval(fn, x);
    if (!isNaN(y)) acc.push({ x: round4(x), y: round4(y) });
    return acc;
  }, []);
}

/**
 * Samples a function and annotates it for nonvisual rendering.
 *
 * Output:
 * {
 *   points: [{ x, y, normalizedY, heightFraction, outOfView, segment }],
 *   slope:  [{ x, dy, screenSlope, angleDeg }]   aligned 1:1 with points
 *   secondDerivative: [{ x, d2y }]                aligned 1:1 with points
 *   curvature: same array as secondDerivative. NOTE: this is f''(x), not
 *              geometric curvature; the name is kept for backward compatibility.
 *   features: {
 *     peaks:   [{ x, y, index }]       local maxima (index into points)
 *     valleys: [{ x, y, index }]       local minima
 *     zeroCrossings: [{ x, kind, index }]   x-intercepts; kind 'crossing' | 'touch'
 *     discontinuities: [{ x, kind }]   'pole' | 'jump' | 'undefined' between displayed segments
 *   },
 *   view: { xMin, xMax, yMin, yMax, clipped },   display window used for pitch and steepness
 *   segments: number of continuous pieces
 * }
 *
 * Returns null on an invalid or entirely undefined equation.
 *
 * @param {string} equation
 * @param {{ xMin?: number, xMax?: number, steps?: number, yMin?: number, yMax?: number }} [options]
 */
export function parseEquationAdvanced(equation, options = {}) {
  if (!equation || typeof equation !== 'string') return null;
  const fn = compile(equation.trim());
  if (!fn) return null;

  const xMin  = options.xMin  ?? DEFAULT_DOMAIN.xMin;
  const xMax  = options.xMax  ?? DEFAULT_DOMAIN.xMax;
  const steps = options.steps ?? DEFAULT_DOMAIN.steps;

  // 1. Sample.
  const raw = xRange(xMin, xMax, steps).map((x) => ({ x, y: safeEval(fn, x) }));
  const finiteYs = raw.filter((p) => !Number.isNaN(p.y)).map((p) => p.y);
  if (finiteYs.length === 0) return null;

  const sortedYs = [...finiteYs].sort((a, b) => a - b);
  const scale = Math.max(sortedYs[sortedYs.length - 1] - sortedYs[0], 1e-12);

  // 2. Split into continuous segments.
  const points = [];
  const discontinuities = [];
  let segment = 0;
  let prev = null;          // previous valid raw sample
  let sawGap = false;
  for (const p of raw) {
    if (Number.isNaN(p.y)) { if (prev) sawGap = true; continue; }
    if (prev) {
      if (sawGap) {
        segment++;
        discontinuities.push(classifyGap(fn, prev, p));
      } else {
        const c = checkContinuity(fn, prev.x, prev.y, p.x, p.y, scale);
        if (!c.continuous) {
          segment++;
          discontinuities.push({ x: c.x, kind: c.kind });
        }
      }
    }
    points.push({ x: round4(p.x), y: round6(p.y), segment });
    prev = p;
    sawGap = false;
  }

  // 3. Display window. With poles the extreme values would flatten everything
  //    else, so a robust 5th–95th percentile window is used instead.
  const hasPole = discontinuities.some((d) => d.kind === 'pole');
  let yMin = options.yMin ?? (hasPole ? percentile(sortedYs, 0.05) : sortedYs[0]);
  let yMax = options.yMax ?? (hasPole ? percentile(sortedYs, 0.95) : sortedYs[sortedYs.length - 1]);
  if (!(yMax > yMin)) { yMin -= 1; yMax += 1; }
  const ySpan = yMax - yMin;
  const xSpan = xMax - xMin;
  const clipped = finiteYs.some((y) => y < yMin || y > yMax);

  for (const p of points) {
    const frac = (p.y - yMin) / ySpan;
    p.heightFraction = round6(Math.min(1, Math.max(0, frac)));
    p.normalizedY    = round6(2 * p.heightFraction - 1);
    p.outOfView      = frac < 0 || frac > 1;
  }

  // 4. Derivatives, aligned with points. screenSlope is the slope as drawn in
  //    the display window (dy/dx scaled by xSpan/ySpan): the basis for the
  //    range-normalised steepness classes (audit A4).
  const slope = points.map((p) => {
    const dyRaw = safeEval((v) => derivative1(fn, v), p.x);
    const dy = Number.isNaN(dyRaw) ? null : round6(dyRaw);
    const screenSlope = dy === null ? null : round6(dy * (xSpan / ySpan));
    const angleDeg = screenSlope === null ? null : round4((Math.atan(screenSlope) * 180) / Math.PI);
    return { x: p.x, dy, screenSlope, angleDeg };
  });
  const secondDerivative = points.map((p) => {
    const d2 = safeEval((v) => derivative2(fn, v), p.x);
    return { x: p.x, d2y: Number.isNaN(d2) ? null : round6(d2) };
  });

  // 5. Features, computed within each continuous segment only.
  const eps = 1e-9 * Math.max(1, scale);
  const peaks = [], valleys = [], zeroCrossings = [];
  let s = 0;
  while (s < points.length) {
    let e = s;
    while (e + 1 < points.length && points[e + 1].segment === points[s].segment) e++;
    const ext = findExtrema(points, s, e, eps);
    peaks.push(...ext.peaks);
    valleys.push(...ext.valleys);
    zeroCrossings.push(...findZeros(fn, points, s, e, eps));
    s = e + 1;
  }

  return {
    points,
    slope,
    secondDerivative,
    curvature: secondDerivative,
    features: { peaks, valleys, zeroCrossings, discontinuities },
    view: { xMin, xMax, yMin: round6(yMin), yMax: round6(yMax), clipped },
    segments: segment + 1,
  };
}
