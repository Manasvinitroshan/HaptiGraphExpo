# Design decisions

Status values: **PROPOSED** (awaiting approval) · **APPROVED** · **IMPLEMENTED** (in code on `dev/pilot-readiness`, unit-tested, **not device-validated**) · **NOT COVERED** (not in the 2026-12-04 approvals; not implemented) · **NEEDS REVIEW** (made during implementation; please confirm).

## Reviewed against the user approvals of 2026-12-04

| ID | Decision | Approval coverage | Status | Notes |
|---|---|---|---|---|
| D-1 | Pitch encodes height; vibration encodes slope direction and steepness; speech on demand | Covered: "pitch represents function height", "vibrotactile represents slope direction and steepness". **Speech on demand was NOT covered** | IMPLEMENTED (pitch + vibration); speech on demand NOT IMPLEMENTED | Height: log scale 220–880 Hz. Direction: 1 pulse rising, 2 pulses falling, tick flat. Steepness: two strength levels. Evidence: P01 p.3, P07 p.8/p.15, P13 p.4, P37 p.9, P38 p.6–7 |
| D-2 | Exclude concavity/"curvature" haptics from the pilot | Covered: "defer curvature encoding if it interferes". Approval was conditional; we deferred **unconditionally**, because no evidence yet shows it does *not* interfere | IMPLEMENTED (deferred) | f″ is still computed and documented as f″ (not geometric curvature) |
| D-3 | Adaptive = one preset per trial, logged propensity, no personalization claim | Covered: "one bandit preset per trial", "treat adaptive as exploratory". **Algorithm choice not covered** (proposal said uniform-random or Thompson sampling) | IMPLEMENTED with ε-greedy, NEEDS REVIEW | ε-greedy (ε = 0.2, sample averages) chosen because it gives an explicit explore/exploit label per decision (requested) and exact propensities. Thompson sampling does not label exploration. Adaptive condition is **off by default** |
| D-4 | Claude advisor excluded from participant sessions | Covered | IMPLEMENTED | Blocked by `studyGuard` for the lifetime of the study screen. **Kept in learning mode** (not a participant session), where it still sends free-text comments to the local server, which forwards them to the Anthropic API. NEEDS REVIEW if learning mode is ever used with participants |
| D-5 | Self-paced stepping navigation (keyboard/swipe), finger-drag optional | **NOT COVERED** | NOT IMPLEMENTED | Study mode uses replayable left-to-right playback with Play/Pause/Resume/Stop. Literature supports self-paced navigation (P01 p.4, p.7–8; P04 p.5–6). Decide before the main study; it changes the exploration measure |
| D-6 | Structured questions + Wikki Stix reconstruction replace typed guesses | Covered | IMPLEMENTED | 7 core feature questions; reconstruction step with photo label; the rubric and blinded rating are done off-device (P23 p.6–7) |
| D-7 | Normalize slope to the display window before mapping to levels | Implied by "two or three distinguishable levels" (levels must be meaningful per stimulus) | IMPLEMENTED, NEEDS REVIEW | Thresholds: \|angle\| < 15° flat, ≥ 50° steep, in display space |
| D-8 | Replace iOS success/warning landmark haptics with neutral rhythm patterns | **NOT COVERED** | NOT IMPLEMENTED | The default landmark cue set still uses iOS notification haptics. Covered by device checklist §2; decide after the bench test |
| — | Learning mode separated from experimental mode | Covered | IMPLEMENTED | Study mode has its own entry, screens and stimulus bank; no equation entry |
| — | Persistent local logging and export | Covered | IMPLEMENTED | JSONL per session in the app documents folder; JSON + 2 CSV exports via share sheet |

## Decisions made during implementation (all NEEDS REVIEW)

| Date | Decision | Rationale / evidence | Risk | Validation |
|---|---|---|---|---|
| 2026-12-04 | **Parser: unary minus binds looser than `^`** (`-x^2` = −(x²)) | Standard mathematical convention. The old parser computed (−x)², which inverted every `-x^2` stimulus | Any old saved expressions written expecting the old behaviour change meaning | `math.parser.test.js` precedence tests |
| 2026-12-04 | Encoding parameters: 80 ms per point (~16 s per playback), vibration on every 2nd point, 60 ms double-pulse gap, 400 ms pause at discontinuities | Leaves room for the falling-slope double pulse; HYPOTHESIS | Too fast or too slow for participants; pulses may merge on some motors | Device checklist §2–3; pilot timing |
| 2026-12-04 | Presets redefined to change **only vibration strength** (light / normal / heavy pairs) and **never** sound; volume scaling removed | Keeps audio identical across conditions (true ablation) and keeps two steepness levels in every preset | Presets may feel too similar on some phones | Device checklist §2 |
| 2026-12-04 | Study window x ∈ [−5, 5]; 3 template-matched test sets (line, parabola, cubic, wave) + disjoint practice items (growth curves, simple lines) | All continuous; every test stimulus yields all 7 questions unambiguously (tested) | Template repetition across conditions may produce learning effects | Counterbalancing; pilot item analysis |
| 2026-12-04 | Questions omitted when ambiguous (features at the window edge, ties for highest point, slope near the flat threshold) | Avoids scoring perception against an unclear truth | Different trials may have different question counts (not the case for test stimuli) | `study.integrity.test.js` |
| 2026-12-04 | Complete counterbalancing of condition order (2 or 6 orders); stimulus set assigned by condition (each condition meets each set equally) | A position-based rotation was confounded (caught by tests) | Needs participant numbers assigned in sequence | `study.integrity.test.js` |
| 2026-12-04 | 2 practice trials (with feedback) + 4 test trials (no feedback) per condition; practice in the adaptive block uses the default preset | Practice must not feed the bandit; feedback must not reach scored trials | Training may be too short (P03 p.14; P23 used ~30 min) | Pilot dry run |
| 2026-12-04 | Playback is unavailable after "I am done listening" | Keeps exploration time and question answering separable | Participants may want to re-listen | Pilot feedback |
| 2026-12-04 | Research data screen has **no delete** control; export is a deliberate researcher action | Prevents accidental data loss | Device storage accumulates | Manual cleanup procedure in the protocol |

## History

The original 2026-12-04 proposals (D-1…D-8) are in git history (commit `128f03e`, `research/design-decisions.md`).
