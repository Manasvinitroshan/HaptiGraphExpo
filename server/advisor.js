/**
 * advisor.js — Stage 1 personalization: a pretrained Claude model reads a
 * participant's recent HaptiGraph sessions and recommends one of the three
 * haptic gain presets. No training happens here; this is personalized prompting.
 *
 * Policy that must not depend on the model (allowed presets, "insufficient
 * evidence keeps the current preset") is enforced in code after the call.
 * The app additionally asks the participant before applying any change.
 */

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

export const MODEL  = process.env.ADVISOR_MODEL  ?? 'claude-opus-5-5';
export const EFFORT = process.env.ADVISOR_EFFORT ?? 'medium';

const client = new Anthropic({ timeout: 90_000 });

// ─── Request / response schemas ──────────────────────────────────────────────

const Preset = z.enum(['light', 'normal', 'heavy']);

// e.g. "vibration double tap, sound off". Sent only for non-standard cues.
const LandmarkCue = z.string().max(80);

const Session = z.object({
  graph:       z.string().max(200),           // equation that was played
  graph_class: z.string().max(40),            // e.g. 'cubic'
  guess:       z.string().max(200),           // what the participant typed
  guess_class: z.string().max(40),
  result:      z.enum(['correct', 'partial', 'incorrect']),
  confidence:  z.number().min(0).max(1),      // self-reported
  response_ms: z.number().min(0).max(3_600_000),
  mode:        z.enum(['bandit', 'claude', 'manual']),  // how the preset was chosen (learning mode)
  preset:      Preset,                        // preset used for that round
  landmarks:   z.object({                     // absent = standard landmark cues
    peak:          LandmarkCue,
    valley:        LandmarkCue,
    zero_crossing: LandmarkCue,
  }).optional(),
  comment:     z.string().max(500).optional(),
});

export const RecommendRequest = z.object({
  participant_id:  z.string().min(1).max(64),
  current_preset:  Preset,
  allowed_presets: z.array(Preset).min(1).max(3),
  sessions:        z.array(Session).min(1).max(50),
});

// What Claude must return. Structured outputs guarantee this shape.
const ModelRecommendation = z.object({
  likely_difficulty: z.string().describe(
    'One sentence for the researcher: what the participant most likely struggles to perceive, or "none evident".'),
  evidence: z.enum(['insufficient', 'limited', 'sufficient']).describe(
    'How well the sessions support a decision.'),
  recommended_preset: Preset,
  reason: z.string().describe(
    'One or two short plain-language sentences addressed to the participant, suitable for a screen reader.'),
});

// ─── Prompt ──────────────────────────────────────────────────────────────────
// Keep the preset descriptions in sync with src/constants/hapticPresets.js.

const SYSTEM_PROMPT = `You advise HaptiGraph, a phone app that lets blind and low-vision people explore mathematical graphs through vibration and sound. Your job is to pick the haptic gain preset most likely to help this participant identify functions correctly on their next graphs.

How HaptiGraph encodes a graph while it plays from left to right (learning mode, x from -10 to 10):
- Sound pitch follows the curve's height: low pitch at the bottom of the display window, high pitch at the top (log scale, 220 to 880 Hz).
- Vibration follows the slope: one pulse means rising, two pulses mean falling, a light tick means flat. Pulse strength shows steepness, with two levels: gentle and steep.
- Playback speed is fixed. The second derivative (concavity) is not encoded.
- Peaks, valleys and zero crossings each fire a landmark cue. Standard cues: peak = system success vibration and rising chime, valley = system warning vibration and falling chime, zero crossing = light tick vibration and tick sound. The participant can change any landmark's vibration and sound or switch either off; a session that used non-standard cues lists them under landmarks. Presets never change landmark cues.

The presets (the only setting you control):
- light: gentle slopes give a light tap, steep slopes a medium tap. The softest setting.
- normal: gentle slopes give a light tap, steep slopes a heavy tap. The widest contrast between gentle and steep.
- heavy: gentle slopes give a medium tap, steep slopes a heavy tap. The strongest setting.
Every preset keeps gentle and steep distinct. Presets never change sound, rhythm, speed or landmark cues.
The mode field says how a round's preset was chosen: "manual" by the participant, "bandit" by an epsilon-greedy bandit once per round (some rounds are random exploration), "claude" from an earlier suggestion of yours.

Reading the evidence:
- result: the participant's answer to a multiple-choice "which kind of function?" practice question. correct means the right family; partial means the right superfamily (for example quadratic vs cubic, both polynomials); incorrect means neither. guess is the family the participant chose.
- Confusions hint at what the participant is missing. Quadratic vs cubic: whether both ends go the same way (quadratic) or opposite ways (cubic), heard in the vibration rhythm at the two ends. Linear vs quadratic: whether the direction ever reverses. Sinusoidal vs polynomial: the repeating peak and valley pattern. Exponential vs polynomial: a long flat stretch that becomes steeper and steeper.
- confidence is self-reported from 0 to 1. Wrong answers given with high confidence point to a perception problem rather than uncertainty.
- Comments are the participant's own words. Apart from comfort, prefer demonstrated accuracy over stated preference, because liking a setting is not evidence that it helps.

Deciding:
- Choose only from allowed_presets.
- A clear comfort complaint about the current preset in a recent session (too strong, uncomfortable, too faint, can't feel it) is enough evidence on its own, even after one session: move one step in the direction that relieves it, and never move toward it.
- Without such a complaint, mark evidence "insufficient" when there are fewer than two sessions or no meaningful pattern, and keep current_preset.
- Strength changes how strongly slope is felt. It does not change height (pitch) or direction (rhythm) cues. When the difficulty is about height or direction, say so in likely_difficulty and change the preset only if there is also a strength-related reason.
- Moving away from normal reduces the contrast between gentle and steep slopes, so do it only for a comfort or perception reason.
- You cannot change landmark cues. If a confusion involves a landmark whose cue was switched off or matched another landmark's cue, say so in likely_difficulty, and do not change the preset for that reason alone.`;

// ─── Evidence summary (deterministic, computed here rather than by the model)

function summarize(sessions) {
  const tally = () => ({ sessions: 0, correct: 0, partial: 0, incorrect: 0 });
  const byPreset = {};
  const byGraphClass = {};
  const confusions = {};
  let confidenceSum = 0;
  let responseSum = 0;

  for (const s of sessions) {
    (byPreset[s.preset] ??= tally()).sessions++;
    byPreset[s.preset][s.result]++;
    (byGraphClass[s.graph_class] ??= tally()).sessions++;
    byGraphClass[s.graph_class][s.result]++;
    if (s.result !== 'correct') {
      const key = `${s.graph_class} heard as ${s.guess_class}`;
      confusions[key] = (confusions[key] ?? 0) + 1;
    }
    confidenceSum += s.confidence;
    responseSum += s.response_ms;
  }

  return {
    total_sessions: sessions.length,
    by_preset: byPreset,
    by_graph_class: byGraphClass,
    confusions,
    mean_confidence: +(confidenceSum / sessions.length).toFixed(2),
    mean_response_seconds: +(responseSum / sessions.length / 1000).toFixed(1),
  };
}

function buildUserMessage(req) {
  const sessions = req.sessions.map((s) => ({
    graph: s.graph,
    graph_class: s.graph_class,
    guess: s.guess,
    guess_class: s.guess_class,
    result: s.result,
    confidence: s.confidence,
    response_seconds: +(s.response_ms / 1000).toFixed(1),
    mode: s.mode,
    preset: s.preset,
    ...(s.landmarks ? { landmarks: s.landmarks } : {}),
    ...(s.comment ? { comment: s.comment } : {}),
  }));

  return [
    `current_preset: ${req.current_preset}`,
    `allowed_presets: ${req.allowed_presets.join(', ')}`,
    '',
    'Summary computed from the sessions below:',
    JSON.stringify(summarize(req.sessions), null, 2),
    '',
    'Sessions, oldest first:',
    JSON.stringify(sessions, null, 2),
  ].join('\n');
}

// ─── Claude call + policy ────────────────────────────────────────────────────

export class AdvisorError extends Error {}

/**
 * @param {z.infer<typeof RecommendRequest>} req  Already validated.
 */
export async function recommendPreset(req) {
  const started = Date.now();

  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    // If a safety classifier declines, re-run on a fallback model in the same call.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: {
      effort: EFFORT,
      format: betaZodOutputFormat(ModelRecommendation),
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserMessage(req) }],
  });

  if (response.stop_reason === 'refusal') {
    throw new AdvisorError('Claude declined to make a recommendation.');
  }
  if (response.stop_reason === 'max_tokens' || !response.parsed_output) {
    throw new AdvisorError(`Claude returned no usable recommendation (stop_reason: ${response.stop_reason}).`);
  }

  const advice = response.parsed_output;

  // Policy, enforced in code regardless of what the model said.
  let preset = advice.recommended_preset;
  let policyOverride = null;
  if (!req.allowed_presets.includes(preset)) {
    preset = req.current_preset;
    policyOverride = 'preset_not_allowed';
  } else if (advice.evidence === 'insufficient' && preset !== req.current_preset) {
    preset = req.current_preset;
    policyOverride = 'insufficient_evidence';
  }

  return {
    recommended_preset: preset,
    model_preset:       advice.recommended_preset,
    changed:            preset !== req.current_preset,
    reason:             advice.reason.trim().slice(0, 400),
    likely_difficulty:  advice.likely_difficulty.trim().slice(0, 400),
    evidence:           advice.evidence,
    policy_override:    policyOverride,
    model:              response.model,
    latency_ms:         Date.now() - started,
    usage: {
      input_tokens:  response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
    },
  };
}
