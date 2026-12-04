# Evidence records — 01 Accessible graph exploration

Conventions (apply to all evidence-record files):
- **Page refs are PDF page indices** (`PDF p. N`) of the local file, as delimited in `research/extracted-text/<ID>.txt`. Repository copies with a cover sheet (Glasgow ePrints: P08, P10, P11, P12, P36, P37, P38) are therefore offset by +1 from the printed paper.
- Text was extracted with PyMuPDF (2026-12-04). Numbers below were copied from that text; quotations are marked with quotes. Figures and tables rendered as images were not readable and are flagged where relevant.
- **Evidence type** labels: `EMPIRICAL` (data reported by the paper), `DESIGN` (system description, no test of that element), `AUTHOR-CLAIM` (interpretation or future work stated by the authors), `HYPOTHESIS` (HaptiGraph inference, untested).
- "HaptiGraph implication" lines are **our inference**, not findings of the paper.

---

## P01 — AudioFunctions.web (Ahmetovic et al., W4A 2019)

- **File:** `papers/01-accessible-graph-exploration/P01.pdf` (10 pp.). Read in full (pp. 1–10).
- **Population:** 13 participants (12 blind or with no functional vision; 1 low vision, acuity < 2/10, analysed separately). Age 21–50. All had studied functions at least at high-school level; 4 at university (PDF p. 5–6, §4.1).
- **Setting/apparatus:** Remote study, participants' own devices (Windows/Mac PCs, mostly iPhone/Safari), headphones, experimenter by phone (PDF p. 6, §4.2).
- **Design:** Within-subject; 3 interaction modalities (touchscreen, keyboard, touchpad/mouse), counterbalanced; 3 functions (cusp log(x²), sin x, bell curve) randomly assigned to modalities; ~5 min training per modality on f(x)=x; ~1 h total. Measures: SUS + 6 custom Likert items, free verbal description of the function (PDF p. 6, §4.3).
- **System mappings (DESIGN):** pitch ∝ f(x), linear 200–2000 Hz over the viewport y-range; loudness encodes vertical distance from finger to curve (−30 dB to −10 dB, d_max = 0.1·y-range); stereo pan encodes x; verbal earcons "min", "max", "x", "y", "origin" at points of interest; musical earcons designed but **not evaluated**; on-demand speech of (x, f(x)), f′(x) and f″(x) values; keyboard step = x-range/50, fast step = 5×, "Return to Center" (PDF p. 3–4, §3.2–3.5).
- **Findings (EMPIRICAL):**
  - SUS: touchscreen 86.7 ± 9.90, keyboard 82.7 ± 8.36, touchpad/mouse 77.7 ± 10.5; touchpad/mouse significantly lower than touchscreen (t(11) = −2.21, p < .05) and keyboard (t(11) = −4.23, p < .01) (PDF p. 7, §5.1).
  - Participants with university-level maths gave higher touchpad/mouse SUS (86.88 ± 7.74 vs 73.13 ± 8.63, t(10) = 2.68, p < .05) (PDF p. 7).
  - Curve tracking by loudness was rated **less intuitive** than exploration on touchscreen (3.67 ± 0.89 vs 4.5 ± 0.67, t(11) = 4.02, p < .05) (PDF p. 8, §5.2).
  - Preferences: touchscreen preferred by 6 blind participants + the low-vision participant; keyboard by 5 (PDF p. 8, §5.3). Reported touchscreen problems: finding specific coordinates (5 participants), small screens, confusion with VoiceOver gestures (P2) (PDF p. 8).
  - 9 participants referenced key points in their function descriptions; 3 named the function equation (PDF p. 9, §6.3.2). This is descriptive, not a controlled comparison.
- **Authors' interpretation (AUTHOR-CLAIM):** domain (maths) knowledge affected usability more than interface expertise; personalization by expertise is proposed future work (PDF p. 8–9, §6.1, §7).
- **Limitations (our reading):** usability-only outcome; no objective comprehension or reconstruction accuracy; no audio-only vs. multimodal comparison; no haptics; many uncorrected paired t-tests at N = 12; function is confounded with modality within participant; remote heterogeneous hardware; low-vision participant only N = 1.
- **HaptiGraph implications (HYPOTHESIS):** (a) the 200–2000 Hz pitch range is a published precedent, not a validated optimum; (b) loudness-as-distance tracking was the least intuitive feature here, so a haptic "on-curve" cue is a reasonable candidate to test against it; (c) record maths education level as a covariate/stratifier; (d) app gestures must not collide with VoiceOver/TalkBack gestures; (e) provide a 1-D (x-only) exploration mode with a "return to centre" key alongside free 2-D touch.
- **Literature-review cross-check:** user notes on P01 (participants, mappings, touchscreen highest SUS) are consistent with the PDF.

---

## P02 — TactualPlot (Chundury et al., IEEE TVCG 2024)

- **File:** `papers/01-accessible-graph-exploration/P02.pdf` (11 pp.). Read pp. 1, 3–9 in full; pp. 2, 10–11 (background, references) skimmed.
- **Population:** 1 blind co-designer (3 participatory sessions, 2–3 h each); 2 blind expert reviewers (ages 59, 60; one hard-of-hearing with a cochlear implant) (PDF p. 5, §5.2; p. 8, §6.1, Table 3).
- **Stimuli/tasks:** scatterplots (10 or 50 points; 3 correlation levels; ±polarity); tasks: locating, trend, numerosity (PDF p. 5–6, §5.3, Table 1). **Not function graphs.**
- **System (DESIGN):** touch input → sonified output; pitch encodes local **data density** in a circular sampling area under the finger; stereo pan for screen position; tick-mark "click" earcon while dragging along axes; tap to verbalize value or count; a "click" when crossing the canvas midpoint; iPad Pro 11", 153 × 153 mm masked area (PDF p. 4–5, §4.3–4.5, §5.4; p. 7, §5.7).
- **Findings:** 
  - (EMPIRICAL, N = 1) The co-designer completed 8 numerosity trials (4 tactile graphics, 4 TactualPlot); estimates vs. actual in Table 2, e.g. TactualPlot T4 estimated 15 vs. actual 24 (PDF p. 8, Table 2).
  - (QUALITATIVE) Continuous dragging caused accidental or unintended verbalizations, and the co-designer switched to discrete taps. Continuous "buzzing" brown noise was "overwhelming" and was removed (PDF p. 7, §5.7). Axis sound design helped finger localization (PDF p. 7). With multiple fingers touching, it was hard to tell which finger was producing the sound (PDF p. 9, R2).
  - (AUTHOR-CLAIM) "blind users commonly use only one headphone…, so techniques that require both ears are not always practical" (PDF p. 4, §4.4, citing their ref. [13]). Pitch is said to be preferable to volume for quantitative values (PDF p. 4, citing [13]). These are secondary citations, not tested here.
  - (AUTHOR-CLAIM, future work) Vibrotactile feedback is proposed as a low-cost additional or replacement channel (PDF p. 9, §7.1).
- **Limitations (authors):** very small N (1 + 2) (PDF p. 9, §7.2). Our reading: no statistics; scatterplots only; no vibration tested.
- **HaptiGraph implications (HYPOTHESIS):** (a) do not rely on stereo pan as the only carrier of x-position, because some users wear a single earbud; (b) avoid continuous noise beds and prefer silence or discrete cues off-curve; (c) guard against accidental touches and unintended speech during continuous drag; (d) axis tick earcons are a reasonable scaffold to test.

---

## P03 — MAIDR (Seo et al., CHI 2024) — arXiv 2403.00717 preprint copy

- **File:** `papers/01-accessible-graph-exploration/P03.pdf` (22 pp.; arXiv v1, CC BY 4.0; may differ from the CHI camera-ready). Read pp. 1, 9–15; other pages skimmed.
- **Population:** 11 blind adults (ages 18–57, M = 35.73, SD = 13.92) using refreshable braille displays and JAWS/NVDA/Orca; remote via Zoom, 2.5–3 h, $30 (PDF p. 10, §5.1–5.2, Table 3).
- **Conditions/tasks:** four chart types (bar, heat map, box, scatter); modalities: text, sonification, braille, and a review mode, each toggleable by the user; 4–6 questions per chart; SUS per chart; interviews; key-press logs analysed as modality-state diagrams (PDF p. 11, §5.2–5.4).
- **Findings:**
  - (EMPIRICAL) SUS: bar 81.36 (SD 17.00), heat map 75.5 (18.36), box 74 (17.37), scatter 70.25 (21.49) (PDF p. 12, §6).
  - (QUALITATIVE) Most participants used a "whole-to-part" strategy (sonification or braille overview first, then detail). One used "part-to-whole" (text first) (PDF p. 12, §6.1.1). A participant with high-frequency hearing loss could not use pitch well and preferred text/braille (PDF p. 12, §6.1.2). A participant with strong relative pitch favoured sonification (PDF p. 12). Training and scaffolding were needed, and a 5-minute tutorial was not enough for an unfamiliar chart type (PDF p. 14, §6.2.3).
  - The abstract states that MAIDR "facilitated the accurate interpretation". **I found no per-task accuracy figures in the extracted text**, so treat that claim as unverified unless the figures or supplement report them.
- **Limitations (authors):** a single-line braille display cannot show nonverbal and verbal braille together (PDF p. 15). Our reading: no comparison condition; usability and qualitative outcomes only; preprint version.
- **HaptiGraph implications (HYPOTHESIS):** (a) let users toggle modalities and log which ones they use, because modality choice varies between people; (b) screen for hearing, especially high-frequency loss, and allow pitch-range adjustment; (c) budget training time well beyond 5 minutes per new representation; (d) offer an overview before detailed exploration.

---

## P04 — Rich Screen Reader Experiences (Zong et al., EuroVis/CGF 2022)

- **File:** `papers/01-accessible-graph-exploration/P04.pdf` (13 pp.). Read p. 1; pp. 5–9 searched for study details and navigation findings (selective reading).
- **Population:** 13 blind and visually impaired screen-reader users (Windows/Chrome n = 7, Mac/Safari n = 6), ages 20–50+; mixed-methods study of 3 prototypes (PDF p. 1 abstract; p. 7–8).
- **Contribution (DESIGN framework):** three design dimensions: **structure** (how chart entities are organized for traversal), **navigation** (structural, spatial and targeted operations), and **description** (content, composition, verbosity) (PDF p. 1 abstract; p. 5–6).
- **Findings (QUALITATIVE):** grouping data by category or interval helped participants keep their position. Tree navigation output could become redundant and slow (co-designer observation, PDF p. 5). Participants with data-analysis or tactile-graph experience formed a spatial understanding more easily (PDF p. 7–8). Ratings used 5-point ease/enjoyment scales; no condition comparison with inferential statistics was found in the passages read.
- **Limitations (our reading):** charts and tables, not continuous functions; no haptics; selectively read.
- **HaptiGraph implications (HYPOTHESIS):** design explicit **structure** (e.g., graph → intervals → landmarks → points), **navigation** (step by landmark or interval, jump to extremum) and **verbosity** settings, rather than free touch only.

---

## P05 — Four-Level Model of Semantic Content (Lundgard & Satyanarayan, IEEE TVCG 2022)

- **File:** `papers/01-accessible-graph-exploration/P05.pdf` (11 pp.). Read p. 1 and pp. 7–9 (evaluation) selectively.
- **Population:** 30 blind readers and 90 sighted readers (Prolific); blind readers self-rated high in visualization understanding (µ = 6.3/7) and statistics understanding (µ = 5.90/7) (PDF p. 7–8, §5.2).
- **Method:** model built by grounded-theory analysis of 2,147 sentences. Evaluation: readers ranked the usefulness of descriptions at Levels 1–4 for 15 visualizations (PDF p. 1, p. 7).
- **Findings (EMPIRICAL):** blind readers ranked **Level 2 (statistical: extrema, correlations) and Level 3 (perceptual/cognitive: trends, patterns)** most useful, and Levels 1 (encoding/construction) and 4 (domain context) least useful. Sighted readers ranked Levels 3–4 most useful (PDF p. 8, Fig. 4 text; pairwise p-values listed on p. 8).
- **Limitations (our reading):** these are stated preferences, not comprehension; the blind sample is self-selected and statistically literate; static descriptions only.
- **HaptiGraph implications (HYPOTHESIS):** spoken summaries and landmark announcements should prioritize Level 2–3 content (extrema, intercepts, monotonic intervals, overall trend) over encoding boilerplate. This must still be tested for function graphs specifically.

---

## P06 — Chartability (Elavsky, Bennett & Moritz, EuroVis/CGF 2022) — author copy

- **File:** `papers/01-accessible-graph-exploration/P06.pdf` (14 pp.; author copy from frank.computer). Read p. 1; pp. 2–9 searched selectively.
- **Contribution:** an accessibility heuristic set organized under POUR plus three new principles: **Compromising** (information and system redundancy, multiple access paths), **Assistive** (reduce the labour of access; multi-sensory), and **Flexible** (respect user settings) (PDF p. 4, §3).
- **10 critical heuristics (Table 1, PDF p. 4):** low contrast; small text; content is only visual; interaction has only one input; no interaction cues/instructions; no explanation for how to read; no title, summary, or caption; no table; data density inappropriate; user style change not respected.
- **Evaluation (EMPIRICAL, weak):** a light practitioner evaluation; 6 participants answered the evaluation questions, and novice practitioners reported more confidence after using Chartability (PDF p. 2, p. 8). Not an end-user study.
- **HaptiGraph implications (HYPOTHESIS):** use the 10 critical heuristics as a pre-pilot audit checklist. "Interaction has only one input", "no explanation for how to read", "no table" and "user style change not respected" (e.g., OS text size, reduced motion, screen-reader settings) are directly checkable in the app.
