# Experimental protocol: pilot (DRAFT, NOT APPROVED)

**Status:** draft for discussion, 2026-12-04. Requires (1) your approval of the roadmap decisions D-1…D-6 (`development-roadmap.md`) and (2) **institutional review/approval before any participant session**. Evidence references point to `evidence-records/`.

## Purpose of the pilot (feasibility, not efficacy)

1. Can blind/low-vision participants perceive the HaptiGraph encodings as intended (height by pitch; slope sign and magnitude class by vibration; landmarks)?
2. Are the tasks, timings, training, reconstruction rubric and logging workable?
3. What variance and effect-size ranges should a powered main study plan for?
4. Is the comprehension-derived reward signal reliable enough to drive adaptation later?

**Not a purpose:** demonstrating that haptics or adaptation improve comprehension. With pilot N, report descriptives and CIs only (P23 p.7 did the same with N = 5).

## Participants

- Target 6–8 adults who are blind or have low vision without functional vision for graphs, and who use a screen reader. Exclusion: uncorrected hearing loss that prevents pitch discrimination in the calibrated range (screen first; P03 p.12); conditions affecting touch sensitivity of the hands.
- Record: age, onset of vision loss, braille and tactile-graphics experience, highest maths level, screen reader and device, hearing self-report (P01 p.7; P25 p.8).
- Blindfolded sighted team members may be used **only** for engineering shake-down (P02 p.3).

## Apparatus

- Pilot phones, each bench-tested for haptic level distinctness and audio-haptic offset (roadmap P0-9). Headphones (record mono vs. stereo use; P02 p.4).
- Study-mode build with hidden stimuli, locked condition, append-only logging and export.
- Wikki Stix + a canvas matching the exploration area; overhead photo stand (P23 p.6).

## Conditions (within subject, Latin-square order)

| Condition | Audio | Haptics | Speech on demand |
|---|---|---|---|
| A. Audio-only | pitch = y (log scale), landmark sounds | off | yes |
| B. Fixed audio-haptic | as A | slope sign + 2–3 normalized magnitude levels; landmark vibrations; fixed preset | as A |
| C. Adaptive audio-haptic | as A | as B, but the session-level preset is chosen per trial (uniform-random or seeded Thompson sampling) after a practice block; the propensity is logged | as A |

Identical spoken announcement of the active setting in B and C (P34 G18). The concavity cue is excluded from the pilot (D-2).

## Stimuli

- Three matched sets (one per condition) of continuous functions on a fixed displayed domain, balanced for number of extrema, zero crossings and monotonic intervals. Example families: linear (±slope), quadratic (±a, shifted vertex), cubic with 0 or 2 extrema, damped or plain sinusoid segment. There are **no asymptotes or discontinuities** in the pilot (audit A7).
- Each stimulus is used once per participant, so a function is never repeated across trials (audit C2).

## Procedure (target ≤ 120 min, with breaks)

1. Consent and demographics (10 min).
2. Comfort and calibration: volume, haptic intensity, pitch range; hear and feel min/mid/max anchors (P23 p.6, p.8) (10 min).
3. Per condition (×3, Latin square):
   - **Training to criterion** (~10 min): practice stimuli with feedback until the criterion is met on feature questions (P23 p.6; P37 p.9).
   - **Test trials** (3–4 stimuli): self-paced exploration (overview auto-play + stepping) for a fixed maximum (pilot 2 vs. 4 min; P23 p.11 found 2 min too short for some), then structured feature questions, then Wikki Stix re-creation (fixed time) and a photo.
   - **NASA-TLX** (accessible administration; P20) and the per-condition **SUS**.
4. End: preference ranking, comfort, open interview (10 min).

## Measures

- **Primary (feasibility):** feature-question accuracy per condition. Example items: direction in a named interval; count of peaks and valleys; location of the global max (left/centre/right third); which of two regions is steeper; sign at x = 0. Built to span locate / browse / compare / summarize (P18 p.3).
- **Reconstruction:** function-adapted P23 rubric (extrema count and position, zero crossings, monotonic intervals, end behaviour, orientation, scale), scored by two blinded raters with weighted κ (P23 p.7).
- **Time:** exploration time and response time logged separately (audit C3).
- **Workload and usability:** NASA-TLX (weighted vs. raw pre-specified), SUS (P01, P03, P09 used SUS; P10/P11 used TLX).
- **Process:** navigation trace (step index or finger position every ≤300 ms; P23 p.4), cue events, speech requests.
- **Adaptive-arm data:** arm, propensity, seed, trial reward (bounded [0,1] proportion correct), trial index.
- **Comfort / adverse events.**

## Analysis plan (pilot)

- Descriptives and 95% CIs per condition. Per-participant profiles. No hypothesis tests for efficacy.
- Rater agreement (weighted κ). Training time to criterion. Missing or invalid log check.
- Estimate between- and within-participant variance to power a main study (mixed-effects model with participant random intercept, as P07 p.9 did).
- Reward-signal reliability: split-half or test–retest of trial scores within condition.

## Stopping rules and safety

- Participants may stop any cue or the whole session at any time via the global stop control or by saying "stop" to the experimenter (CLAUDE.md).
- Intensity is capped at the participant's comfort setting. Take breaks between conditions.

## Open items before approval

- [ ] Final stimulus sets and feature-question bank.
- [ ] Rubric adapted to functions, with rater training materials.
- [ ] Consent language for on-device logging (and for any third-party transfer, if the Claude advisor were ever used; excluded by D-4).
- [ ] Compensation (P07 paid $50 for ~90 min).
- [ ] Read P17 and P29 and revise the conditions and tasks if they report directly relevant results.
