# Design decisions

Status values: **PROPOSED** (awaiting approval) · APPROVED · REJECTED · DONE. Nothing below has been implemented.

| Date | Decision | Source and page | Assumption | Risk | Validation | Status |
|---|---|---|---|---|---|---|
| 2026-12-04 | D-1: Pitch encodes y (log scale, user-adjustable range); haptics encode slope class + sign and landmarks; speech on demand | P01 p.3; P07 p.8, p.15; P23 p.3; P13 p.4; audit A1–A2 | Users can integrate pitch (height) and vibration (slope) without confusing them | Haptic slope cue read as height (P07 p.15) | Unit test: x vs −x differ; pilot feature questions on direction and steepness | PROPOSED |
| 2026-12-04 | D-2: Exclude the concavity/"curvature" haptic from the pilot; rename f″ as "second derivative" in code | P38 p.6–7; P07 p.10–12; audit A3 | Fewer dimensions improves identification | Loses a potentially useful cue | Add later as a separate factor | PROPOSED |
| 2026-12-04 | D-3: Adaptive condition = per-trial session-level preset (uniform-random or seeded TS) with logged propensity; no personalization-benefit claim | P42 p.2–3; P43 p.5; P45 p.5; audit A5, C5–C6 | A comprehension-derived reward is meaningful per trial | Too few trials to learn anything (expected) | Reproducible arm sequence; propensities logged | PROPOSED |
| 2026-12-04 | D-4: Claude advisor excluded from participant sessions | Audit C8 | — | Loses an exploratory feature | IRB and security review before any reuse | PROPOSED |
| 2026-12-04 | D-5: Self-paced stepping navigation in pilot scope; finger-drag optional | P01 p.4, p.7–8; P04 p.5–6; audit B2 | Stepping is robust enough with a screen reader | Gesture conflicts | Screen-reader walk-through | PROPOSED |
| 2026-12-04 | D-6: Structured feature questions + Wikki Stix reconstruction replace typed-equation guessing and regex reward | P23 p.6–7; P18 p.3; audit B5, C1 | Feature questions capture comprehension | Question wording bias | Pilot item analysis; two-rater κ | PROPOSED |
| 2026-12-04 | D-7: Normalize slope to the displayed range before mapping to 2–3 levels | P38 p.6–7; audit A4 | Relative steepness is the meaningful quantity within a stimulus | Same physical slope feels different across stimuli | Every stimulus uses ≥2 levels (unit test) | PROPOSED |
| 2026-12-04 | D-8: Replace iOS success/warning notification haptics for landmarks with neutral rhythm patterns, measured per device | P37 p.9; P38 p.6; P23 p.9; audit A9 | Rhythm patterns are distinguishable on phone motors | Android/iOS differences | Bench test ≥90% identification (team) | PROPOSED |
