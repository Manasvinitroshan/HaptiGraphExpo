# Evidence records — 05 Mental reconstruction

Conventions: see `01-accessible-graph-exploration.md`.

Missing from this category (not analysed; see `missing-papers.md`): **P24** Thinus-Blanc & Gaunet 1997; **P26** Epstein et al. 2017; **P27** Sweller 1988; **P28** Ernst & Bülthoff 2004. Any HaptiGraph claim about cognitive load theory or optimal cue integration currently rests on **unread** sources and must not be cited as evidence until those PDFs are read.

---

## P23 — Spatial Audio-Enhanced Multimodal Graph Rendering on Touchscreens (Robinson-Moore et al., CHI 2024)

- **File:** `papers/05-mental-reconstruction/P23.pdf` (12 pp.; NSF Public Access Repository copy). Read pp. 1–11.
- **Population:** **5 BVI young adults** (ages 16–40; 4 braille readers) recruited from an orientation and mobility summer camp (PDF p. 4–5, §4.1, Table 1).
- **Apparatus:** Samsung Galaxy Tab S5e 10.5"; tape border, anti-slip dots, pop-sockets; circumaural headphones; finger positions logged every 0.3 s (PDF p. 3–4, §3).
- **Feedback schemes (DESIGN):** in both schemes, touching a data element (bar or point) **stops sound and starts a constant maximum-amplitude vibration** (`vibrateForever()`, ~200 Hz motor natural frequency), and empty space plays a "wave" sound. In the *spatial* scheme, the empty-space sound's pitch varies with finger y (293 Hz at the top → 23 Hz at the bottom; 44 semitones, 3.7 octaves) and its stereo balance with finger x (PDF p. 3–4, §2–3, Algorithm 1).
- **Stimuli/procedure:** bimodal 15-bin histogram; 100-point scatter plot with one inflection point (the paper spells it "infection"). Training of 28–30 min, criterion-based (5 comprehension questions). Per trial: **2 min exploration, then 2 min Wikki Stix re-creation on a plastic canvas of screen size**. Standard vs. spatial audio within subject, with alternated order; different data trends per scheme (PDF p. 5–6, §4.2–4.3).
- **Re-creation rubric (Table 2, PDF p. 7):** 4 criteria scored 1–4: inflection points; modes/curve features (with localization-error bands of ±15/30/45%); **orientation** (tilt bands 0–10°, 10–30°, 30–60°, ≥60°); **scale** (size bands 100–90%, 90–75%, 75–50%, ≤50%). Two raters; linear-weighted kappa 0.6–1.00, with 14/16 > 0.7 (PDF p. 7, §5.1).
- **Findings (EMPIRICAL, descriptive only; the authors ran no inferential tests):** with spatial audio, trend-related scores were slightly higher (e.g., histogram modes +0.38/4, scatter curve +0.25/4), but **scale was worse** (histograms −0.63/4, SD 1.11; scatter −0.50/4, SD 0.71) (PDF p. 7, §5.2). The authors interpret this as spatial audio possibly "skewing" the mental representation and recommend a **calibration phase** to learn the full pitch/direction range (PDF p. 6, p. 8). Preference: 4/5 preferred spatial audio for histograms and 5/5 for scatter plots (PDF p. 8, §5.3).
- **Interaction observations (QUALITATIVE):** participants started with discrete taps and had to be coached toward slow continuous sweeps. They re-oriented by moving to the screen edge and back. Fast swipes over 5 mm points failed to trigger a perceptible vibration because of computation and motor latency (cited as up to ~10 ms + ~10 ms on Galaxy devices). Proposed fixes: dedicated feedback threads and a **proximity "early notification" vibration** near targets (PDF p. 9, §5.4).
- **Limitations (authors):** N = 5; simple charts; a 2-min exploration limit may have truncated re-creations; inability to trace straight paths or separate dense points (PDF p. 10–11, §6).
- **HaptiGraph implications (HYPOTHESIS):**
  - (a) **Wikki Stix re-creation with a 4-criterion rubric and two blinded raters + weighted kappa is a published, reusable protocol.** HaptiGraph can adapt the criteria to function features (extrema, intercepts, monotonic intervals, inflection, end behaviour) and keep the orientation and scale criteria.
  - (b) Wide pitch ranges may distort perceived scale, so include a **calibration step** where the user hears and feels the minimum and maximum of every cue.
  - (c) Vibration onset latency can make narrow targets imperceptible during fast movement. Widen on-curve tolerance, consider a proximity cue, and **measure** actuator latency on the target phones.
  - (d) A 2-min exploration cap may be too short; pilot the timing.

---

## P25 — Cognitive Map Formation Through Tactile Map Navigation (Ottink et al., Scientific Reports 2022)

- **File:** `papers/05-mental-reconstruction/P25.pdf` (15 pp.; open access). Read p. 1 and selected passages from pp. 2–11.
- **Population:** 10 persons with visual impairment (PVIs; mostly early or congenital onset; mixed braille experience) and 10 sighted controls matched on age, gender and education (PDF p. 2–3, Table 1).
- **Method:** learning a tactile city-like map with 5 item locations, followed by distance estimation, direction pointing, route rebuilding and item placement, plus navigation-strategy questionnaires (PDF p. 1–2).
- **Findings (EMPIRICAL):** both groups performed well, and **no group differences** were detected (PDF p. 1 abstract). Within PVIs, braille experience was associated with faster navigation, lower pointing angle error and lower route distance error (Wilcoxon, p < .05 to < .01), which the authors attribute to coincidentally better navigators in a small subgroup (6 vs. 4) (PDF p. 8, p. 11).
- **Limitations (authors / our reading):** N = 10 per group, so a non-significant difference is **not evidence of equivalence**; a map task, not a function graph; self-selected good navigators.
- **HaptiGraph implications (HYPOTHESIS):** (a) record onset of blindness, braille literacy and tactile-graphics experience as covariates; (b) include "survey-type" reconstruction questions (relative position and distance between landmarks, e.g., "is the maximum left or right of the y-intercept, and roughly how far?") alongside drawing; (c) avoid claiming that blind and sighted users perform the same based on small-N nulls.
