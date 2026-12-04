# Development roadmap: pilot readiness

**Status (updated 2026-12-04, after approval):** directions approved with conditions; implementation on branch `dev/pilot-readiness`.
- **Done in code** (unit-tested, not device-validated): P0-1, P0-2, P0-3, P0-4, P0-5, P0-6, P0-7, P0-10, and P1-4 (test suite).
- **Partly done:** P0-8 (global stop done; calibration not built). P1-2 is not done (speech on demand was not covered by the approvals).
- **Open:** P0-9 (device bench test → `device-testing-checklist.md`), P0-11 (protocol and approvals), P1-1 (navigation, D-5 not covered), P1-3, P1-5, P1-6, P1-7.
- See `implementation-status.md` and `design-decisions.md`.
**Target:** pilot-ready build within one week (≈ 2026-12-11). "Pilot" here means **feasibility testing with a small number of blind or low-vision adults, only after institutional approval**. Engineering shake-down with team members may happen earlier.
**Inputs:** `codebase-audit.md` (IDs A1–D5), `improvement-recommendations.md`, `evidence-records/`.

---

## Guiding decisions (need your approval)

| # | Proposed decision | Why | Evidence |
|---|---|---|---|
| D-1 | **Pitch encodes y (height)**; haptics encode **slope class + sign** and landmarks; speech gives values on demand. | The current app cannot distinguish y = x from y = −x (verified). | Audit A1–A2; P01 p.3, P07 p.8, P23 p.3 (y → pitch is standard); P07 p.15 (complementary roles) |
| D-2 | **Pilot excludes concavity/"curvature" haptics** (or makes it a separate, later factor). | Limits dimensions and avoids the f″ ≠ curvature issue. | Audit A3, A6; P38 p.6–7 (more dimensions → lower identification) |
| D-3 | **Adaptive condition = one session-level preset chosen per trial** (uniform-random or Thompson sampling, logged with propensities). The pilot **does not claim personalization benefit**. | Per-point bandit noise breaks the encoding, and pilot N cannot support claims. | Audit A5, C5–C6; P42–P46; P43 p.5 |
| D-4 | **Claude advisor excluded from participant sessions** until IRB covers third-party data transfer and the server is secured. | Privacy, reproducibility. | Audit C8 |
| D-5 | **Self-paced stepping exploration (keyboard/swipe) is in scope for the pilot; free finger-drag exploration is optional.** | Navigation control was valued, and stepping is easier to make robust in one week. | P01 p.4, p.7–8; P04 p.5–6; audit B2 |
| D-6 | **Responses are structured feature questions + Wikki Stix reconstruction**, not typed equations. | Typed equations confound input skill, and regex class matching is invalid. | Audit B5, C1; P23 p.6–7 |

---

## P0: Essential before any pilot session (blockers)

| # | Work item | Fixes | Evidence basis | Risk if skipped | Validation test (must pass) | Effort |
|---|---|---|---|---|---|---|
| P0-1 | **Study mode:** hidden stimulus set (predefined functions, never shown or spoken), experimenter-assigned locked condition, Latin-square order, participant/session IDs | B1, C2, C9 | P07 p.9; P23 p.6 | Data invalid (answer visible and read aloud) | Screen reader walk-through: the equation is never announced; condition controls are not reachable by the participant; trial order matches the generated Latin square | 1 day |
| P0-2 | **Encoding fix:** y → pitch (log scale, adjustable range); slope sign + 2–3 normalized magnitude levels on haptics; one landmark cue per crossing | A1, A2, A4, A8 | P01, P07, P13 p.4, P38 | The core manipulation conveys neither direction nor height | Unit tests: `x` vs `-x`, `x^2` vs `-x^2`, `x^2` vs `x^2+5` produce **different** cue streams; every stimulus uses ≥2 slope levels; landmark fires once | 1 day |
| P0-3 | **Landmark detection fix:** exact-zero samples, discontinuities (do not bridge NaN gaps; detect large jumps), no fake extrema at asymptotes; restrict pilot stimuli to continuous functions on the shown domain | A7 | P05 p.8; P12 p.5 | False landmarks corrupt the most useful information | Unit tests: `sin(x)` has zero crossings at 0, ±π, …; `x`, `2x+1` have one zero each; `tan(x)`, `1/x` produce no fake extrema (or are excluded from the stimulus set) | 0.5 day |
| P0-4 | **Three conditions as ablations of one engine:** audio-only / fixed audio-haptic / adaptive audio-haptic; identical audio and speech across all three | A6, C9 | CLAUDE.md; P10, P11 | Confounded comparisons | Automated test: for a fixed stimulus, the audio event stream is byte-identical across the 3 conditions; the haptic stream is empty in audio-only | 0.5 day |
| P0-5 | **Research-grade logging + export:** append-only JSONL on device (participant, session, condition, order, stimulus ID, every cue event with timestamp, navigation steps, answers, timings split into explore/respond, arm + propensity + seed); export via share sheet | C6, C7 | P43 p.5; P23 p.4 | Lost or unanalysable data | Kill and relaunch the app mid-session: no data lost; export file parses; a synthetic session replays to the same cue sequence | 1 day |
| P0-6 | **Reward redefinition (for logging and adaptive arm):** bounded [0,1] proportion correct on pre-registered feature items; time and confidence logged separately | C1, C3, C4 | P42 p.3 | Bandit optimizes typing speed and regex artefacts | Unit tests on scoring rubric; reward is independent of response latency | 0.5 day |
| P0-7 | **Adaptive condition rework:** per-trial preset choice (2–3 arms), uniform-random or seeded TS; practice block first; no per-point exploration; announce the setting in every condition with identical wording | A5, C5, C6 | P42–P46; P31 p.6; P34 G18 | Adaptive condition is noise, not adaptation | Simulation test: with a fixed seed, arm sequence reproducible; propensities logged; no within-trial parameter change | 0.5 day |
| P0-8 | **Safety and control:** global stop (cancels haptics, tones, speech immediately), volume and intensity calibration with comfort check, maximum session length, tested with VoiceOver and TalkBack | B3, A11 | CLAUDE.md; P23 p.8; P35 (6) | Participant discomfort; no stop | Manual test on each target device with the screen reader on: stop latency subjectively immediate; calibration reachable; settings persist | 0.5 day |
| P0-9 | **On-device actuator and latency check** for each pilot phone: perceived distinctness of the 2–3 haptic levels and landmark patterns; audio-haptic offset | A9, A10 | P23 p.9; P38 p.3; P07 p.15 | Levels indistinguishable on hardware | Team bench test: ≥90% correct absolute identification of each level in a blind (eyes-closed, not visually-impaired) check by ≥3 team members; record offsets with a phone video at 240 fps | 0.5 day |
| P0-10 | **Repository hygiene:** gitignore `research/papers/` and `research/extracted-text/`; keep participant logs out of git | D5 | README's own instruction | Copyright and privacy leak on a public remote | `git status` shows the folders ignored; `git check-ignore` passes | 10 min |
| P0-11 | **Protocol + approvals:** finalize `experimental-protocol.md`; institutional review; consent text covering logging (and any third-party transfer) | C8 | CLAUDE.md | Cannot run participants | Approval letter on file | External (start now) |

**Estimated P0 engineering effort:** ≈ 6–6.5 developer-days. This is tight for one week; P0-1, P0-2, P0-3, P0-5 and P0-8 are the irreducible core. If time runs short, run the pilot with **audio-only vs. fixed audio-haptic only** (drop the adaptive arm) and collect reward-signal data in the fixed arm.

## P1: Strongly recommended for the pilot (do if P0 is done)

| # | Work item | Evidence | Validation |
|---|---|---|---|
| P1-1 | Self-paced stepping navigation (fine/coarse step, return to start, next/previous landmark, auto-play overview) | P01 p.4, p.7–8; P03 p.12 | Screen-reader usability walk-through; gestures do not conflict with VoiceOver/TalkBack |
| P1-2 | On-demand speech: x, y, rising/falling/flat, nearest landmark; verbosity setting | P01 p.4; P04 p.6; P05 p.8; P09 p.12–14 | Spoken values match parser values in unit tests |
| P1-3 | Training-to-criterion module per condition (with calibration anchors) | P23 p.6; P03 p.14; P37 p.9 | Pilot timing: training ≤ 30 min |
| P1-4 | Unit test suite (parser, features, mapping, reward, condition ablation) in CI via `npm test` | Audit D1 | Tests run green |
| P1-5 | Accessible NASA-TLX and SUS administration (spoken items, numeric entry) | P20 p.8, p.39 | Administered end-to-end with a screen reader |
| P1-6 | Chartability critical-heuristic audit of the study build | P06 p.4 | Checklist completed and issues logged |
| P1-7 | Wikki Stix kit + function-specific rubric + rater training on sample reconstructions | P23 p.6–7 | Two raters, weighted κ ≥ 0.6 on practice set |

## P2: Optional / after the pilot

| # | Work item | Rationale |
|---|---|---|
| P2-1 | Finger-drag 2-D exploration with on-curve vibration and proximity cue | P01, P23 (p.9 proximity cue), P09. Higher engineering and latency risk. |
| P2-2 | Concavity (sign of f″) or geometric-curvature cue as a separate factor | Only after slope is reliably perceived (P07, P38) |
| P2-3 | Thompson-sampling personalization across sessions with persistent per-user posteriors | Needs many trials per user (P42–P46) |
| P2-4 | Claude advisor as a *non-experimental* coaching feature (with IRB, auth, payload minimization) | Audit C8 |
| P2-5 | Stereo pan / spatial audio for x (redundant cue) | P01, P23; single-earbud caveat (P02 p.4) |
| P2-6 | Axis/tick earcons and reference markers | P02 p.7, P09 p.5; Metatla et al. 2016 (unread lead) |
| P2-7 | Expanded stimulus classes (discontinuities, asymptotes) with explicit cues | Requires redesign of landmark detection |
| P2-8 | Remove duplicate `src/hooks/ useHaptics.js`; refresh README | Audit D2, D4 |

---

## Day-by-day plan (assuming approval on day 0)

| Day | Work |
|---|---|
| 1 | P0-10 (hygiene), P0-3 (landmarks) + tests, P0-2 (encoding) + tests |
| 2 | P0-4 (condition ablation), P0-6 (reward), P0-7 (adaptive arm) + tests |
| 3 | P0-1 (study mode, hidden stimuli, Latin square), P0-5 (logging/export) |
| 4 | P0-8 (stop/calibration), P0-9 (device bench test), P1-1 (stepping navigation) |
| 5 | P1-2 (speech), P1-3 (training), P1-5 (TLX/SUS), P1-4 test suite clean-up |
| 6 | Internal shake-down with team members (not participants); P1-6 Chartability audit; fix issues |
| 7 | Dry run of the full protocol and timing; freeze build; rater training (P1-7) |

**Parallel, non-engineering:** read P17 and P29 (novelty), submit or confirm institutional approval, recruit, prepare the Wikki Stix kit.

## Explicitly out of scope for the pilot

- Claims that adaptation or personalization improves comprehension.
- Claims based on synthetic rewards or the existing 3-trial summary.
- Claims about vibration psychophysics on phones beyond what the bench test (P0-9) measured.
