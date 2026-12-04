/**
 * questions.js
 *
 * Structured comprehension questions generated from a graph's features
 * (approved 2026-12-04: replaces typed function guesses and the regex reward;
 * research/design-decisions.md D-6). Questions span the search/query task
 * types of Brehmer & Munzner (P18 p.3): locate (highest point), browse
 * (direction at the edges), identify/count (peaks, valleys, zeros) and
 * compare (end heights).
 *
 * A question is OMITTED when its answer would be ambiguous for that graph
 * (e.g. two equally high peaks in different thirds, a feature at the very
 * edge of the window, a slope near the flat/sloped threshold). Study stimuli
 * are validated in tests to produce every core question unambiguously.
 *
 * Correct answers live only in the question objects. Participant-facing code
 * must use toPublicQuestion(), which strips them.
 */

import { classifySlope } from '../feedback/encoding';
import { FAMILIES, FAMILY_LABELS, classifyFamily, superfamilyOf } from '../utils/functionFamily';

export const QUESTION_VERSION = 'q-2026-12-04';

export const CORE_QUESTION_IDS = [
  'direction_start', 'direction_end', 'peak_count', 'valley_count',
  'zero_count', 'max_location', 'end_height',
];

const DIRECTION_OPTIONS = [
  { id: 'up', label: 'Going up' },
  { id: 'down', label: 'Going down' },
  { id: 'flat', label: 'Flat' },
];
const COUNT_OPTIONS = [
  { id: '0', label: 'None' },
  { id: '1', label: 'One' },
  { id: '2', label: 'Two' },
  { id: '3+', label: 'Three or more' },
];
const THIRD_OPTIONS = [
  { id: 'left', label: 'Left third' },
  { id: 'middle', label: 'Middle third' },
  { id: 'right', label: 'Right third' },
];
const END_OPTIONS = [
  { id: 'left_higher', label: 'Higher at the left end' },
  { id: 'right_higher', label: 'Higher at the right end' },
  { id: 'same', label: 'About the same height' },
];

/** Ambiguity margins (fractions of the display window). */
const EDGE_WINDOW = 0.04;        // edge direction is averaged over the outer 4%
const EDGE_FEATURE_MARGIN = 0.02; // features this close to an edge are ambiguous
const THIRD_MARGIN = 0.05;       // max this close to a third boundary is ambiguous
const HEIGHT_MARGIN = 0.1;       // height differences below 10% of the range are "same"

const countId = (n) => (n >= 3 ? '3+' : String(n));

function edgeDirection(graph, fromLeft) {
  const { points, slope, view } = graph;
  const width = view.xMax - view.xMin;
  const inEdge = points
    .map((p, i) => ({ p, a: slope[i]?.angleDeg }))
    .filter(({ p, a }) => Number.isFinite(a) && (fromLeft
      ? p.x <= view.xMin + EDGE_WINDOW * width
      : p.x >= view.xMax - EDGE_WINDOW * width));
  if (inEdge.length === 0) return null;
  const mean = inEdge.reduce((s, e) => s + e.a, 0) / inEdge.length;
  const { slopeClass, direction } = classifySlope(mean);
  // Near the flat threshold the encoding itself is borderline: ambiguous.
  if (Math.abs(Math.abs(mean) - 15) < 4) return null;
  if (slopeClass === 'flat') return 'flat';
  return direction === 'rising' ? 'up' : 'down';
}

function featureNearEdge(list, view) {
  const width = view.xMax - view.xMin;
  return list.some((f) => f.x - view.xMin < EDGE_FEATURE_MARGIN * width || view.xMax - f.x < EDGE_FEATURE_MARGIN * width);
}

function thirdOf(x, view) {
  const t = (x - view.xMin) / (view.xMax - view.xMin);
  return t < 1 / 3 ? 'left' : t < 2 / 3 ? 'middle' : 'right';
}

function maxLocation(graph) {
  const { points, view, features } = graph;
  if (graph.segments !== 1) return null;
  const range = view.yMax - view.yMin;
  // Candidates for "highest point": every peak plus both ends of the curve.
  const first = points[0];
  const last = points[points.length - 1];
  const candidates = [...features.peaks, { x: first.x, y: first.y }, { x: last.x, y: last.y }];
  const best = candidates.reduce((a, b) => (b.y > a.y ? b : a));
  const t = (best.x - view.xMin) / (view.xMax - view.xMin);
  if (Math.abs(t - 1 / 3) < THIRD_MARGIN || Math.abs(t - 2 / 3) < THIRD_MARGIN) return null;
  const third = thirdOf(best.x, view);
  // Ambiguous if a different local maximum in another third is nearly as high.
  const rival = candidates.some((c) => c !== best && thirdOf(c.x, view) !== third && c.y >= best.y - HEIGHT_MARGIN * range);
  return rival ? null : third;
}

function endHeight(graph) {
  const { points, view } = graph;
  if (graph.segments !== 1) return null;
  const range = view.yMax - view.yMin;
  const d = points[0].y - points[points.length - 1].y;
  if (Math.abs(d) < HEIGHT_MARGIN * range) {
    return Math.abs(d) < 0.03 * range ? 'same' : null;
  }
  return d > 0 ? 'left_higher' : 'right_higher';
}

/**
 * @param {object} graph  output of parseEquationAdvanced()
 * @param {{ includeFamily?: boolean, expression?: string }} [options]
 *        includeFamily adds the learning-mode "which family?" question.
 * @returns {{ id, prompt, options: {id,label}[], correctOptionId }[]}
 */
export function generateQuestions(graph, options = {}) {
  const qs = [];
  const { features, view } = graph;
  const add = (id, prompt, opts, correct) => {
    if (correct !== null && correct !== undefined) qs.push({ id, prompt, options: opts, correctOptionId: correct });
  };

  add('direction_start', 'At the far left of the graph, is the curve going up, going down, or flat?',
    DIRECTION_OPTIONS, edgeDirection(graph, true));
  add('direction_end', 'At the far right of the graph, is the curve going up, going down, or flat?',
    DIRECTION_OPTIONS, edgeDirection(graph, false));
  add('peak_count', 'How many peaks (high turning points) does the curve have?',
    COUNT_OPTIONS, featureNearEdge(features.peaks, view) ? null : countId(features.peaks.length));
  add('valley_count', 'How many valleys (low turning points) does the curve have?',
    COUNT_OPTIONS, featureNearEdge(features.valleys, view) ? null : countId(features.valleys.length));
  add('zero_count', 'How many times does the curve meet the horizontal axis, where the height is zero?',
    COUNT_OPTIONS, featureNearEdge(features.zeroCrossings, view) ? null : countId(features.zeroCrossings.length));
  add('max_location', 'Where is the highest point of the curve?', THIRD_OPTIONS, maxLocation(graph));
  add('end_height', 'Compare the two ends of the curve. Which end is higher?', END_OPTIONS, endHeight(graph));

  if (options.includeFamily && options.expression) {
    const family = classifyFamily(options.expression);
    add('family', 'Which kind of function do you think this is?',
      FAMILIES.filter((f) => f !== 'constant' && f !== 'polynomial').map((f) => ({ id: f, label: FAMILY_LABELS[f] })),
      family === 'constant' || family === 'polynomial' ? 'other' : family);
  }
  return qs;
}

/** Participant-safe copy of a question (no correct answer). */
export function toPublicQuestion(q) {
  return { id: q.id, prompt: q.prompt, options: q.options.map((o) => ({ id: o.id, label: o.label })) };
}

/** Whether a response is correct. */
export function isCorrect(question, optionId) {
  return question.correctOptionId === optionId;
}

/**
 * Proportion correct over the asked questions. Response time and confidence
 * are deliberately NOT part of the score (audit C3, C4); log them separately.
 *
 * @param {object[]} questions
 * @param {{ questionId: string, optionId: string }[]} responses
 */
export function scoreResponses(questions, responses) {
  const byId = new Map(responses.map((r) => [r.questionId, r.optionId]));
  const scored = questions.filter((q) => q.id !== 'family');
  const correct = scored.filter((q) => byId.get(q.id) === q.correctOptionId).length;
  return { correct, total: scored.length, proportion: scored.length ? correct / scored.length : 0 };
}

/** Learning-mode family result in the advisor's vocabulary. */
export function familyResult(trueFamily, guessedFamily) {
  if (trueFamily === guessedFamily) return 'correct';
  return superfamilyOf(trueFamily) === superfamilyOf(guessedFamily) ? 'partial' : 'incorrect';
}
