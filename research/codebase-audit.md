# HaptiGraph codebase audit against the literature

> **Update 2026-12-04 (later):** the S0 blockers and most S1 findings below were addressed on branch `dev/pilot-readiness`; see `implementation-status.md`. This audit describes the **baseline** code (commit `128f03e`).

**Date:** 2026-12-04 · **Scope:** `src/` (React Native / Expo 58), `server/` (Claude advisor), working tree including uncommitted changes. **No application code was modified.**
**Method:** read source files; ran the pure parser and mapping modules (`graphParser.js`, `hapticsConfig.js`, copied unchanged into a scratch directory) under Node to check behaviour. No device or user testing was done. Physical actuator behaviour is **unverified**.
**Evidence links** point to records in `evidence-records/` (PDF page refs there). "HYPOTHESIS" marks our inference.

Severity: **S0** = invalidates pilot data if unfixed · **S1** = threatens validity or safety, fix before pilot · **S2** = should fix · **S3** = optional.

---

## 1. What the app currently does (as built)

1. The participant (or experimenter) types an equation (`GraphInput`) → `parseEquationAdvanced` samples 201 points on x ∈ [−10, 10] with central-difference f′ and f″ (`src/utils/graphParser.js:361-364`, `:440-476`).
2. `LearningScreen` shows the **equation text and a visual graph** (`src/screens/LearningScreen.js:185`, `:208`). The user presses Play, and a **timed, passive sequence** plays left → right: one expo-haptics impact per point plus a short tone, with pauses set by delay (`src/hooks/useAdaptiveHaptics.js` runLoop). There is no finger-driven exploration of the graph.
3. Per point, in **bandit mode**: an ε-greedy contextual bandit picks one of 3 coupled actions (impact strength + delay + tone volume) for the state (|slope| bucket × |f″| bucket) (`src/ml/adaptiveEngine.js:143-148`, `src/ml/banditModel.js:49`, `:108`). In **Claude mode**: the bandit still picks the per-point delay and volume, and a preset shifts impact strength (`src/constants/hapticPresets.js` `applyPreset`).
4. Tone pitch = |slope| mapped exponentially to 150–900 Hz (`src/hooks/useAdaptiveHaptics.js:100-110`).
5. Landmarks (peak, valley, zero crossing) trigger configurable vibration, sound or speech cues (`src/utils/landmarkCues.js`).
6. After playback the user types a guess and picks a confidence. A reward is computed from **regex function class** match, response time and confidence (`src/ml/rewardModel.js`). The reward updates every per-point bandit action. The app shows the score and the **true class**. 3 trials repeat on the **same** function (`LearningScreen.js:27`).
7. Logs: an in-memory ring buffer of 200 entries (`src/ml/interactionLogger.js:34-38`). The Claude advisor server writes `server/logs/advisor.jsonl`.

There is **no** audio-only condition, **no** fixed audio-haptic condition separate from the adaptation modes, **no** calibration, **no** persistent or exportable logs, **no** hidden-stimulus (experimenter) mode, and **no** automated tests (no test script in `package.json`).

---

## 2. Findings

### A. Encoding validity (vibrotactile, sonification, slope/curvature)

| ID | Sev | Finding (file:line) | Verified how | Literature link |
|---|---|---|---|---|
| A1 | **S0** | **Neither modality encodes y (function height).** Tone pitch = \|f′\| (`useAdaptiveHaptics.js:100-110`); impact strength = \|f′\| (`hapticsConfig.js:35`); tempo = \|f″\| (`hapticsConfig.js:70`). | Node run: the non-landmark haptic+tone stream is **identical** for `x` vs `-x`, `x^2` vs `-x^2`, `x^2` vs `x^2+5`, `sin(x)` vs `-sin(x)`. | Every reviewed function/line-graph system maps **y → pitch** (P01 p.3; P07 p.8; P08 p.5; P09 p.5–6; P23 p.3–4). P07 participants said sonification gave height and slope *direction* but not slope *magnitude*. HaptiGraph currently gives the opposite: magnitude without direction or height. |
| A2 | **S0** | **Slope sign is discarded** everywhere (`Math.abs` at `hapticsConfig.js:35`, `:70`; `useAdaptiveHaptics.js:100`; `adaptiveEngine.js` buckets). Rising and falling segments are indistinguishable except via landmarks. | Node run (A1). `x` and `-x` also produce **no landmarks**, so their full output is identical. | CLAUDE.md: "Do not assume slope magnitude conveys sign." P07: ≥7/8 participants described slope *direction* in all conditions (p.10). Direction is the most basic feature, and HaptiGraph cannot convey it. |
| A3 | **S1** | **"Curvature" is f″, not geometric curvature** κ = \|f″\|/(1+f′²)^{3/2} (`hapticsConfig.js:46-74`, `graphParser.js` "curvature" field). It also uses \|f″\|, so concavity sign (up vs. down) is lost. | Code reading. | CLAUDE.md: do not treat the second derivative as geometric curvature. P07 found curvature hard to perceive from sonification alone (p.10, p.12). Encoding it needs a defined, tested meaning. |
| A4 | **S1** | **Fixed absolute thresholds** (\|f′\| < 2, < 6; \|f″\| < 1, < 5) are not scaled to the function's range, so the encoding carries no information for many functions. | Node run: `sin(x)` → all 201 points `impactLight`; `0.1*x^2` → 199/201 light; `x^2` → 142/201 heavy. | P38: few, well-separated levels are needed (3 roughness levels gave 50.2%; 2 levels raised overall to 81%) (p.6–7). Levels must be distinguishable *and* informative for each stimulus. |
| A5 | **S1** | **The bandit's per-point ε-exploration (20%) randomizes the encoding within a single playback** (`banditModel.js:108`). On ~1 in 5 points the impact strength, tempo and volume are random, unrelated to slope. | Code reading. | P36/P37: abstract tactile mappings must be **learned** (P36 p.5; P37 used ~10 min + 18 practice tasks). A mapping that changes randomly point to point cannot be learned. |
| A6 | **S1** | **Actions couple three variables** (impact type + delay + tone volume) (`banditModel.js:49`). Bandit mode therefore overrides the curvature→tempo mapping with the bandit's choice, so "tempo = curvature" holds only in the docs (`hapticsConfig.js` header) and not in bandit playback. | Code reading (`adaptiveEngine.js:148` uses `action.delay`). | CLAUDE.md: isolate experimental variables. P36: amplitude and frequency interact perceptually (p.5), so co-varying channels confound attribution. |
| A7 | **S1** | **Landmark false positives and misses.** NaN samples are skipped and the remaining points compared, so **asymptotes create fake peaks, valleys and zero crossings**. **Zeros that fall exactly on a sample are missed** (`a * b < 0`, `graphParser.js:348`). | Node run: `tan(x)` → 6 fake peaks, 6 fake valleys, fake zero crossings at ±1.5292, ±4.7876, ±7.846; `1/x` → fake peak, valley and zero at 0; `sin(x)`, `x`, `x^3`, `2x+1` → **zero crossing at the true zero missing**. | P12: rendering artefacts at joints and intersections caused wrong layout perception (p.5). P05: blind readers rank Level-2 content (extrema, intercepts) most useful (p.8), so false or missing landmarks directly corrupt the most useful information. |
| A8 | **S2** | **Each landmark fires on ~3 consecutive points** (tolerance 0.12 > step 0.1, `hapticsConfig.js:109`), plus a 120 ms pause each time. | Node run: `sin(x)` peaks matched 3,3,3 points. | Counting tasks ("how many peaks?") become ambiguous. P23 used per-element cues (p.3–4). |
| A9 | **S2** | **iOS "notificationSuccess/Warning" haptics carry semantic connotations** (success/warning) that are unrelated to peak/valley. Expo maps impact styles to different Android primitives, so **cross-platform equivalence is unverified**. | Code reading (`hapticEngine.js` `EXPO_HAPTIC_MAP`). | P38 p.3: phone actuators have limited bandwidth, so frequency is unsuitable as a parameter. P23 measured up to ~10 ms + ~10 ms latency on Galaxy devices (p.9). Physical output must be measured per device. |
| A10 | **S2** | **Audio path:** tones go through a WebView Web Audio context via `postMessage` from a JS `setTimeout` loop. "Zero latency" (`AudioEngine.js:5`) is an untested claim. Haptic-audio synchrony is not measured. | Code reading. | P07: haptics *leading* audio was noticed as a discrepancy (p.15). Synchrony needs measuring. |
| A11 | **S2** | **No calibration and no user-adjustable intensity or volume range** before trials, beyond presets and mute. | Code reading. | P23 recommends a calibration phase to learn the full cue range (p.6, p.8). P03: a participant with high-frequency hearing loss could not use pitch (p.12). CLAUDE.md: safe, comfortable, user-adjustable feedback. |

### B. Navigation and accessibility

| ID | Sev | Finding | Literature link |
|---|---|---|---|
| B1 | **S0** | **The stimulus is visible and spoken:** `LearningScreen.js:185` renders `{equation}` as text (VoiceOver/TalkBack will read it), and `:208` renders the visual graph. The participant also typed the equation on the previous screen. The comprehension task is therefore answerable without the feedback. | Any comprehension measure requires the stimulus to be hidden (P07 p.9 and P23 p.6 presented graphs nonvisually to BVI participants). |
| B2 | **S1** | **Passive playback only.** There is no finger-driven or keyboard-step exploration of x, so the user cannot revisit a region, compare two regions or jump to a landmark. The only controls are Play/Pause/Stop. | P01: touchscreen, keyboard (step = range/50, "return to center") and mouse exploration all had SUS 77–87 (p.7); keyboard users valued control and precision (p.8). P04: structure + navigation + description (p.1, p.5–6). P23: users re-oriented by moving to the edge and back (p.9). P02/P23: continuous drag causes accidental input, so both discrete and continuous modes are needed. |
| B3 | **S1** | **Stop control:** a Stop button exists in `HapticController` and Pause/Resume in the hook. Whether Stop also **silences in-flight audio and speech immediately**, and is reachable by a screen-reader gesture during playback, is **untested**. | CLAUDE.md: stop controls must be accessible. P34 G8/G17, P35 principle (6): efficient termination. |
| B4 | **S2** | **The visual graph has no accessibility label** (`GraphVisualizer.js`; grep found no `accessibilityLabel`). It needs a summary description and a decision to hide it in study mode. | P06 critical heuristics: "no title, summary, or caption", "content is only visual" (p.4). |
| B5 | **S2** | **Response entry is free-text equation typing** on a phone screen reader. That is slow, error-prone and depends on maths-notation skill (`LearningScreen.js` guess input). | P01: maths knowledge affected usability more than interface expertise (p.8). Typing confounds comprehension with input skill. |
| B6 | **S3** | Gesture conflicts with VoiceOver/TalkBack are not yet relevant because there is no touch exploration, but they will be once touch exploration is added. | P01 p.8 (participant confused app vs. VoiceOver gestures). |

### C. Bandit, reward and logging

| ID | Sev | Finding (file:line) | Literature link |
|---|---|---|---|
| C1 | **S0** | **Reward is regex function-class matching** (`rewardModel.js:35-54`): `1/x`, `sqrt(x)`, `log(x)` and `abs(x)` all classify as "linear"; `x` vs `-x` and `x^2` vs `-x^2+3` score as exact matches. The reward is insensitive to the shape errors the feedback is meant to fix. | P07, P23: shape and feature-specific scoring (rubrics, tolerance bands). The reward must measure what the encoding conveys. |
| C2 | **S0** | **Answer leakage across trials:** after trial 1 the Reward panel shows the **true class** (`LearningScreen.js:489-491`), and trials 2–3 use the **same function** (`MAX_TRIALS = 3`, `:27`). The "3-trial" improvement is uninterpretable. | CLAUDE.md: do not claim personalization from three trials. P42–P46 regret bounds need many independent plays. |
| C3 | **S1** | **Time penalty measures typing.** Response time runs from playback end to submit and includes equation typing. The penalty starts after 5 s and saturates at 15 s (`rewardModel.js:86-87`). Screen-reader users will nearly always be penalized. | P11: multimodal raised accuracy but also time (p.6). Time must be measured for the comprehension step separately from response entry. |
| C4 | **S1** | **Confidence is mixed into the reward** (+0.2 if confident and correct, −0.1 if confident and wrong; `rewardModel.js:142-148`). This couples metacognition and personality into the arm's value. | Keep confidence as a separate outcome. P42: the reward should reflect the arm's effect. |
| C5 | **S1** | **Credit assignment:** one trial-level reward updates **every per-point action** (~200 updates per trial) (`useAdaptiveHaptics.js:227`). This inflates the effective sample size about 200× and attributes a whole-trial outcome to individual points. | P42/P45: a bandit pull is one decision with one observed reward. The per-point design is not a bandit pull. P43: logs need the action *and propensity*. |
| C6 | **S1** | **Non-stationary, non-reproducible learner:** constant-step ε-greedy (α = 0.1, ε = 0.2, Q₀ = 0.5) with no seed (`banditModel.js:28-37`, `:108`). The Q-table is in memory only (`:66`) and **resets on app restart**. There is no record of exploration vs. exploitation, and no propensities. | P42: guarantees assume i.i.d. stationary rewards in [0,1] (p.2–3). P43: unbiased offline evaluation needs logged propensities, ideally uniform-random logging (p.5). |
| C7 | **S0** | **Logs are not research-grade:** an in-memory ring buffer of 200 entries, lost on restart, with no participant/session/condition/trial-order/device fields and no export (`interactionLogger.js:34-38`). The dominant state and action are summarized, and the per-point arm sequence is dropped. | CLAUDE.md: bandit reward logging. P43: logged arm, context and propensity. P23 logged finger positions every 0.3 s (p.4). |
| C8 | **S1** | **Claude advisor sends participant data to a third-party API:** recent sessions, including free-text **comments**, guesses and confidence, are sent with a per-launch random ID (`llmAdvisor.js:27`, `:104`, `:117-124`) and logged in `server/logs/advisor.jsonl`. The server listens on `0.0.0.0` with **no authentication** (`server/index.js:153`). | Needs IRB/consent disclosure and a data-handling plan before any participant use. An LLM recommender is non-deterministic, which is a reproducibility threat for an experimental condition. P34 G11/G18 (explain and notify changes). |
| C9 | **S2** | **A 4th condition is not in the protocol.** "Claude" mode is user-toggleable on the trial screen. Mode, preset and landmark cue set can all be changed by the participant mid-study (`LearningScreen.js` AdaptationToggle, LandmarkCueSettings). | CLAUDE.md: consistent experimental conditions. P31: order × condition interactions (p.6). The condition must be experimenter-assigned and locked. |

### D. Engineering and testing

| ID | Sev | Finding |
|---|---|---|
| D1 | S1 | No automated tests. The parser and reward bugs above were found by a 20-line Node script, so unit tests for the parser, features, mapping and reward are cheap and high-value. |
| D2 | S2 | Duplicate file `src/hooks/ useHaptics.js` (leading space in the filename) alongside `useHaptics.js`. This is error-prone for tooling. |
| D3 | S2 | The x-range is fixed at [−10, 10] with 201 samples. There is no stimulus-specific domain, so the same function at a different scale changes every cue. |
| D4 | S3 | `README.md` (uncommitted) states "No PDFs are included yet", which is now outdated (33 PDFs present). |
| D5 | S1 | **Repository hygiene:** `research/papers/` (33 copyrighted PDFs) and `research/extracted-text/` (full extracted text) are **not gitignored**, and the repo has a public GitHub remote. The README itself says to keep PDFs out of public version control. |

---

## 3. What is already sound (keep)

- Recursive-descent parser without `eval` (`graphParser.js` header), with division-by-zero → NaN.
- Landmark cue sets include a speech option and user-switchable presets, and the landmark snapshot is logged per trial (`landmarkCues.js`, `interactionLogger.js`).
- Accessibility roles and labels exist on most buttons (`LearningScreen.js`, `HapticController.js`, `GraphInput.js`).
- Pause/Resume/Stop exist in the playback hook.
- The advisor enforces the allowed-preset policy in code rather than trusting the model (`server/advisor.js:187` comment) and logs decisions. Both are good for auditability.

---

## 4. Verification artefacts

- Scratch checks (not part of the repo): copies of `graphParser.js` and `hapticsConfig.js` run under Node. The results are quoted in A1, A2, A4, A7, A8.
- Not verified: anything on a physical device (haptic strength, latency, Android vs. iOS mapping, screen-reader behaviour, Stop responsiveness).
