# Evidence records — 02 Audio-haptic systems

Conventions: see `01-accessible-graph-exploration.md` (PDF page indices; evidence-type labels; "HaptiGraph implication" lines are our inference). Glasgow ePrints copies (P08, P10, P11, P12) have a cover sheet at PDF p. 1.

---

## P07 — Slide-tone and Tilt-tone (Fan et al., CHI 2022)

- **File:** `papers/02-audio-haptic-systems/P07.pdf` (19 pp.). Read pp. 1, 7–12, 15–16; formative workshop pages 4–6 skimmed.
- **Population:** formative workshops n = 3; controlled study **n = 8** BVI adults (4 totally blind, 4 very low vision; 2 lost sight after age 40), ~90 min, $50 (PDF p. 8, §5.1).
- **Conditions (within-subject, Latin square for graph × condition order):** (1) interactive tactile graphic on a touchscreen; (2) sonification only (pitch ∝ y, with the user moving a platform along an x-rail; speech value retrieval); (3) **Slide-tone** = sonification + 0th-order finger *position* cue for y; (4) **Tilt-tone** = sonification + 1st-order fingerpad *inclination* cue for the local tangent (slope) (PDF p. 7–8, §5.2.1, Fig. 4).
- **Stimuli/tasks:** 4 real-world line datasets (COVID cases, stock price, search trends, bank balance); tasks: maximum localization, value comparison, value retrieval, mean estimation; a 5-min free exploration and verbal description before the tasks; 30-min training; 7-point ratings of performance, mental effort, frustration (PDF p. 8–9, §5.2.2–5.3).
- **Analysis:** mixed-effects logistic (accuracy) and linear (time) models with likelihood-ratio tests; Tukey post-hoc. Lenient scoring: max and value tasks correct within 10% of the range, mean within 20% (PDF p. 9, §5.4.2).
- **Findings (EMPIRICAL):**
  - Accuracy: **no significant effect of condition** (χ²(3) = 0.80, P < .85). Mean estimation was hard in every condition (1–3 of 8 correct) (PDF p. 10, §5.5.2).
  - Time: significant condition effect (χ²(3) = 9.26, P = .03); Tilt-tone (x̄ = 33 s, SE 4.95) was faster than the interactive tactile graphic (x̄ = 50 s, SE 2.85), t.ratio(11) = 2.91, P = .02 (PDF p. 10).
  - Subjective ratings: condition affected perceived performance (χ²(3) = 10.22, P = .02) and mental effort (χ²(3) = 8.77, P = .03) but not frustration. The only significant pairwise contrast was sonification-only (5.13) higher than the tactile graphic (3.63) on perceived performance (PDF p. 11).
  - Feature mentions in free descriptions (counts out of 8): **curvature** was mentioned in tactile graphic 5, Tilt-tone 4, Slide-tone 2, sonification-only 1. Slope *direction* was mentioned by ≥ 7/8 in all conditions, but only 2/8 compared slopes between regions (PDF p. 10, §5.5.1). The authors caution these counts are not definitive because feature prevalence varied across real datasets (PDF p. 16, §7).
  - Qualitative: participants said slope magnitude and curvature were hard to get from sonification alone ("does not tell me the slope at any point", P1) (PDF p. 12). Half the participants (P1, P6–8) misread Tilt-tone's platform **edge height as the y-value** (a 0th-order reading of a 1st-order cue) (PDF p. 15, §6.2). Haptic lag relative to audio was tolerated, but haptics leading audio was noticed as a discrepancy (PDF p. 15, §6.3). 6/8 preferred having the additional haptic cue (PDF p. 15).
- **Limitations (authors):** basic tasks could not separate the conditions, and harder tasks such as feature and slope estimation are recommended; single point of contact; prototype actuator lag; small N (PDF p. 15–16, §7).
- **HaptiGraph implications (HYPOTHESIS):**
  - (a) This is **direct prior art for "slope as a haptic cue + pitch as height"**. HaptiGraph's slope-to-vibration mapping is different hardware (a phone vibration motor, not inclination) and must be justified as such.
  - (b) A cue meant to carry slope can be misread as height. HaptiGraph should test explicitly that users interpret vibration intensity as *steepness* and not as *y-value* or as *sign*.
  - (c) Use harder, feature-specific tasks (slope comparison, curvature/inflection, monotonic intervals) to avoid ceiling effects.
  - (d) Keep haptic latency ≤ audio latency, or at least never let haptics lead audio.
- **Literature-review cross-check:** the user notes' claims (no accuracy difference; Tilt-tone faster than tactile graphics) match the PDF.

---

## P08 — Constructing Sonified Haptic Line Graphs (Ramloll et al., ASSETS 2000)

- **File:** `papers/02-audio-haptic-systems/P08.pdf` (9 pp., ePrints cover at p. 1). Selective reading of pp. 2–8.
- **Type:** position and design paper with classroom observations (Royal Blind School; 3 junior and 3 senior students observed) and informal pilots (e.g., "three blind folded users and a blind user") (PDF p. 3, p. 7). **No controlled study.**
- **Observations (QUALITATIVE / pilot):** in PHANToM force-feedback rendering, a raised line was hard to track because the stylus slips off. A **groove (engraved) line** was more intuitive to follow (PDF p. 7). Two lines with different friction (sticky/slippery) were not readily distinguished on raised surfaces (PDF p. 7). Users' post-exploration drawings ("renditions") were **less accurate than their logged stylus trajectories**, which the authors attribute to memory load, and some users denied having felt parts of the curve they had touched (PDF p. 8). A single point of contact makes an overview difficult (PDF p. 8). Spatial sound may disturb classroom communication (PDF p. 6).
- **Design choice (AUTHOR-CLAIM):** y → pitch kept "as there is enough evidence … that this is an effective approach" (PDF p. 5), citing others.
- **HaptiGraph implications (HYPOTHESIS):** (a) the touchscreen analogue of a "groove" is an on-curve snap or attraction cue, and is worth comparing; (b) **reconstruction (drawing / Wikki Stix) confounds perception with memory**, so pair it with immediate verbal or feature questions and log touch trajectories so perception can be separated from recall.

---

## P10 — Comparing Two Haptic Interfaces (Yu & Brewster, HAPTICS 2002)

- **File:** `papers/02-audio-haptic-systems/P10.pdf` (8 pp.). Read pp. 2–6 selectively.
- **Population:** **blindfolded sighted** university students, two groups of 16, between-groups by device (the authors justify sighted participants by an earlier null blind-vs-sighted difference) (PDF p. 4).
- **Stimuli/conditions:** bar charts; WingMan force-feedback mouse (audio vs. audio + haptic) and PHANToM (haptic vs. audio + haptic); 4 questions per graph; NASA-TLX (PDF p. 4–5).
- **Findings (EMPIRICAL):**
  - WingMan: correct answers 82.81% (audio) vs. 88.59% (multimodal), T15 = 3.278, p = .005. Overall TLX workload 50.92% vs. 44.08%, T15 = 2.542, p = .023. Physical demand was higher with force feedback (PDF p. 5).
  - PHANToM: correct answers 85.78% (haptic) vs. 89.22% (multimodal), T15 = 2.112, p = .052. Multimodal was faster (T15 = 3.034, p = .008) and had lower workload (59.13% vs. 43.63%, T15 = 7.538, p < .001) (PDF p. 6).
  - **Note:** the PDF text also says the PHANToM accuracy difference was "significantly different" despite p = .052. This is internally inconsistent, so cite it as non-significant.
- **Limitations (our reading):** blindfolded sighted sample; bar charts, not functions; force-feedback devices, not vibrotactile; multiple t-tests.
- **HaptiGraph implications (HYPOTHESIS):** multimodal (audio + haptic) lowered workload relative to a single modality in this setting, which supports measuring NASA-TLX in HaptiGraph's audio-only vs. audio-haptic comparison. It does **not** show that vibrotactile cues on a phone help.

---

## P11 — Multimodal VR vs. Printed Medium (Yu & Brewster, ASSETS 2002)

- **File:** `papers/02-audio-haptic-systems/P11.pdf` (9 pp.). Read pp. 2–8 selectively.
- **Population:** **17 blind or visually impaired** participants from the Royal Blind College, Hereford (PDF p. 6).
- **Conditions:** bar charts as tactile diagrams vs. a multimodal VR system (PHANToM with engraved bars + speech + MIDI pitch ∝ bar height) (PDF p. 4–5).
- **Findings (EMPIRICAL):** correct answers 87.06% (tactile) vs. **96.03% (multimodal)**, T16 = 5.914, p < .001. Time used was 24.54% (tactile) vs. **38.21% (multimodal)** of the maximum allowed, T16 = 7.398, p < .001, so multimodal was **slower**. TLX workload 39.86% (tactile) vs. **58.84% (multimodal)**, T16 = 3.742, p = .0018, so multimodal had **higher workload** (PDF p. 6–7).
- **Limitations (our reading):** participants were highly familiar with tactile diagrams and new to the VR device (the authors note short training) (PDF p. 8); bar charts only; single-point force feedback.
- **HaptiGraph implications (HYPOTHESIS):** an accuracy gain can come with a **time and workload cost**. Pre-register accuracy, time and TLX as separate outcomes, and do not treat "more accurate" as "better" without considering the cost.

---

## P12 — Haptic Graphs for Blind Computer Users (Yu, Ramloll & Brewster, LNCS 2058, 2001)

- **File:** `papers/02-audio-haptic-systems/P12.pdf` (7 pp.). Read pp. 2–6 selectively.
- **Population:** 10 sighted (blindfolded or screen hidden) + 5 blind participants. The authors state that 5 is "insufficient to provide any statistically meaningful results" (PDF p. 3–4).
- **Stimuli:** PHANToM line graphs; friction "key" (sticky/slippery) to distinguish lines; toggled haptic gridlines (PDF p. 3–4).
- **Findings (EMPIRICAL, descriptive):** 93.3% correct line identification by friction across 30 tests (PDF p. 4). Gridlines were inconclusive for estimating max/min (mean rated effectiveness 7/10) (PDF p. 4–5). Line intersections and jagged joints between segments caused misperception of the graph layout (PDF p. 5). Counting gridlines is slow and memory-intensive, so another modality such as sound is needed (PDF p. 5–6).
- **HaptiGraph implications (HYPOTHESIS):** (a) render smooth curves without artefacts at segment joints, since discontinuities in the haptic signal may be read as features; (b) reference grids by touch alone are weak, so use audio or speech for values; (c) multiple curves at once are a known source of confusion, so restrict the pilot to one curve.

---

## P09 — Accessible Mathematics: Functions Through Sound and Touch (Gatto et al., IEEE Access 2024)

- **File:** `papers/02-audio-haptic-systems/P09.pdf` (18 pp.). Read pp. 1, 5–8, 11–15.
- **System (DESIGN):** "GraficiAccessibili" Unity app (Android/iOS) for **lines and parabolas only**. x is conveyed by metronome beats (strong beats at −5, 0, +5). y is conveyed by **quadrant-coded pentatonic notes** (A3 220 Hz Q1; G3 Q2; E3 Q3; D3 Q4; C3 for horizontal lines; a semitone step in the upper half of each quadrant gives 8 distinguishable y-levels). A bell marks axis intersections. **Vibration is triggered on the axes and on every 4th curve segment** (binary contact cue, a battery/attention compromise) with spoken coordinates on the axes. A "Trova Equazione" mode has users find 6 points on the curve (PDF p. 5–6, §III.B–D).
- **Study 1 (EMPIRICAL):** 31 **sighted** psychology students (18–28), **sound-only** 4-alternative recognition of 10 functions after a 5-min familiarization. Accuracy 70% (218/310); 75% counting partial answers; lines 79%, vertical-axis parabolas 69%. SUS = 76.12 (PDF p. 7–11).
- **Study 2 (QUALITATIVE case reports):** 5 visually impaired participants (2 totally blind, 1 partially blind, 2 low vision); protocols varied per person (one session lasted 5 min); individual score tables. Participants said speech coordinates were crucial for orienting. Vibration was interpreted as "key points that indicate the direction to follow" (blind participant 1). Requested additions: directional speech ("right/left", clock positions), vibrating dividers, and stating the coordinates of intersections and extrema (PDF p. 12–14).
- **Limitations (authors):** lines and parabolas only; worse on iPad because of lack of haptic feedback there; tutorial needed (PDF p. 14–15). Our reading: the haptic contribution was **never isolated** (no audio-only vs. audio + haptic comparison); there was no inferential statistics with the target population; and the quantitative test used sighted users and sound only.
- **HaptiGraph implications (HYPOTHESIS):**
  - (a) **Novelty threat:** a touchscreen app that combines function sonification with on-curve vibration for blind learners already exists. HaptiGraph cannot claim "first audio-haptic function graph app".
  - (b) Defensible differences: continuous **parametric** (derivative-informed) vibrotactile encoding instead of binary contact, controlled within-subject comparison with blind participants, and adaptive personalization. These differences are claims to test, not established advantages.
  - (c) Users requested directional guidance back to the curve and spoken landmark coordinates.
