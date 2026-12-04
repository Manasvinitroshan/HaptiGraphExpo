# Implementation status: pilot readiness

**Date:** 2026-12-04 · **Branch:** `dev/pilot-readiness` · **Baseline (original implementation preserved):** commit `128f03e`

## Verdict

**HaptiGraph is NOT ready for participant testing.** The six code-level blockers are fixed and covered by automated tests. Physical-device validation (`device-testing-checklist.md`) has **not** been run, and the protocol has no institutional approval yet. Several items below remain open.

## The six blockers

"Fixed in code" means the behaviour is implemented and an automated test that failed on the baseline now passes (`__tests__/blockers.regression.test.js`, 18 tests: all failed on `128f03e`, all pass now).

| # | Blocker (audit IDs) | Fixed in code | Test evidence | Still unverified |
|---|---|---|---|---|
| 1 | Stimulus visible and spoken; participant chooses condition (B1, C9) | Yes: separate study mode; no equation, graph or ids in any participant view; condition assigned by counterbalancing | Session-view test across full sessions; screen test checks all rendered text and accessibility labels | VoiceOver/TalkBack walk-through (checklist §5) |
| 2 | No height encoding; slope sign lost (A1, A2, A4) | Yes: pitch = height (log scale), rhythm = direction, strength = steepness, display-normalized thresholds | `x`/`-x`, `x^2`/`-x^2`, `sin`/`-sin`, `2x+1`/`-2x+1` streams differ; pitch direction; ≥2 levels on `sin(x)` | Whether people perceive it as intended (device bench + pilot) |
| 3 | False and missed landmarks (A7, A8) | Yes: per-segment features, bisection continuity test, exact-zero detection, one cue per landmark; unary-minus precedence fixed | 51 math tests across linear, quadratic, cubic, sinusoidal, logarithmic, exponential, rational, tan, floor, sqrt, abs | None in code; landmark cue *perception* is unverified |
| 4 | Regex reward; answer reveal; same function repeated (C1–C4) | Yes: structured feature questions; score = proportion correct (no time or confidence); no feedback on test trials; each stimulus once; results hidden until complete | Question and score tests; integrity tests | Question wording comprehension with screen readers (pilot) |
| 5 | Non-persistent logs; per-point bandit; one reward to ~200 actions (C5–C7) | Yes: append-only JSONL on device + JSON/CSV export; one bandit decision per trial with propensity, explore flag and one reward | Restart and crash tests; file-adapter test; export end-to-end; propensity vs empirical frequency | Force-quit and export on real devices (checklist §6) |
| 6 | Advisor sends participant data externally (C8) | Yes for study sessions: guard blocks the only network path | `fetch` never called while a session is active | Network monitoring on device if required (checklist §6) |

## Test inventory (`npm test`: 163 passing, 8 suites)

| Suite | Tests | Covers |
|---|---|---|
| `blockers.regression.test.js` | 18 | The six blockers |
| `math.parser.test.js` | 51 | Precedence, features and families for all required function types; discontinuities; display window |
| `encoding.test.js` | 24 | Pitch, slope classes, rhythm/strength, landmarks once, segment pauses, condition ablation, preset isolation |
| `study.integrity.test.js` | 46 | Stimulus validity, counterbalancing, condition fidelity, no disclosure, logging, reproducibility |
| `research.persistence.test.js` | 9 | Ordered append, restart, truncation, file adapter, export CSV/JSON, log-failure visibility |
| `bandit.test.js` | 5 | Propensities, explore rate, one reward per decision, seeding |
| `screens.test.js` | 4 | Study, setup, data and learning screens rendered; no leakage in text or accessibility labels |
| `modules.smoke.test.js` | 6 | Module imports |

Also verified: `npx expo export` bundles iOS (792 modules) and Android (791 modules) without errors.

## Open items before any participant session

1. **Physical-device checklist** on every pilot phone (`device-testing-checklist.md`). Highest risks:
   - Can people distinguish two vibration strengths and single vs double pulses on each motor?
   - Does Web Audio play with the **iOS silent switch** on?
   - Is VoiceOver/TalkBack leakage-free and usable?
2. **Read P17 and P29** (critical missing papers) and revisit conditions and novelty claims.
3. **Protocol and institutional approval** (`experimental-protocol.md`), including consent text for on-device logging and the export path.
4. **Decisions not covered by the approvals** (see `design-decisions.md`): D-5 self-paced navigation; D-8 landmark haptic patterns; speech on demand; review of all "NEEDS REVIEW" implementation decisions.
5. **Not built:**
   - accessible NASA-TLX/SUS (administer on paper or verbally for now);
   - calibration/comfort step inside the app (OS volume and the learning-mode presets are the only adjustments in study mode);
   - Wikki Stix scoring rubric adapted to functions, and rater training.
6. **Pilot dry run** with team members (timing: 2 practice + 4 test trials per condition).

## Known limitations

- The learning-mode visual graph draws one continuous line even across asymptotes (cosmetic; study mode shows no graph).
- Learning mode keeps the Claude advisor, which forwards learning-round comments to the Anthropic API via the local server. Do not use learning mode with participants unless approved.
- Legacy per-point modules are kept but unreachable from the app (`@deprecated` headers): `useAdaptiveHaptics`, `adaptiveEngine`, `banditModel`, `rewardModel`. Also unreachable, as before this work: `HapticController`, `FeedbackPanel`, `useHaptics` (and the duplicate `src/hooks/ useHaptics.js`), `userModel`, `adaptiveHaptics`, `hapticMapping`, `services/api.js`, `navigation/AppNavigator.js`.
- Encoding parameters are hypotheses, not validated optima (`src/constants/encodingConfig.js`).
