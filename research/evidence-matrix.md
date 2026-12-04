# Evidence matrix

**Updated 2026-12-04.** 33 of 46 indexed papers were read from local PDFs (27 originally supplied + 6 retrieved legitimately on 2026-12-04). 13 are missing and were **not** analysed.
- Full per-paper records, with quotations, statistics and page references: `evidence-records/<category>.md`.
- Page numbers are **PDF page indices** of the local file (see conventions in `evidence-records/01-accessible-graph-exploration.md`).
- **Evidence type:** E = empirical data reported by the paper; Q = qualitative/descriptive only; T = theory or simulation; D = design/framework without a test of that element; — = not read.
- The "HaptiGraph implication" column is **our hypothesis**, not a finding of the paper.
- Read depth: **F** = read in full (excluding references); **S** = selective (abstract + method + results + limitations located by section).

## 01 Accessible graph exploration

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P01 | 01-…/P01.pdf | 3–9 | 12 blind + 1 low-vision | Touchscreen / keyboard / touchpad; pitch = y (200–2000 Hz), loudness = distance, pan = x | SUS 86.7 / 82.7 / 77.7; touchpad lower (p<.05); loudness tracking less intuitive; maths education raised SUS | Usability only; no comprehension accuracy; uncorrected t-tests | E | y → pitch precedent; offer 1-D stepping + return-to-centre; record maths level | F |
| P02 | 01-…/P02.pdf | 4–9 | 1 blind co-designer + 2 blind experts | Scatterplot density → pitch; tick earcons; tap to speak | Accidental touches in drag; noise bed overwhelming; axis sounds helped | N = 3; scatterplots; no vibration | Q | Avoid noise beds; do not rely on stereo only (single earbud) | S |
| P03 | 01-…/P03.pdf (arXiv) | 9–15 | 11 blind | Text / sonification / braille / review, user-toggled | SUS 70–81 by chart; whole-to-part strategy common; pitch unusable with high-freq hearing loss | No comparison condition; "accurate interpretation" claim not backed by numbers in text | Q/E | Hearing screen; user-adjustable pitch; overview → detail | S |
| P04 | 01-…/P04.pdf | 1, 5–9 | 13 BVI | 3 screen-reader prototypes | Structure / navigation / description dimensions; redundancy slows | Charts, not functions | Q/D | Design explicit structure + navigation + verbosity | S |
| P05 | 01-…/P05.pdf | 1, 7–9 | 30 blind, 90 sighted | Rank 4 levels of description content | Blind readers prefer Level 2 (statistical) and Level 3 (trends) | Preference, not comprehension | E | Prioritize extrema, intercepts, trends in speech | S |
| P06 | 01-…/P06.pdf (author copy) | 1–9 | Practitioners (6 evaluated) | Heuristic audit tool | 10 critical heuristics | Not an end-user study | D/Q | Use as pre-pilot audit checklist | S |

## 02 Audio-haptic systems

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P07 | 02-…/P07.pdf | 1, 7–12, 15–16 | 8 BVI | Tactile graphic / sonification / Slide-tone (height) / Tilt-tone (slope) | No accuracy difference (χ²(3)=0.80); Tilt-tone faster than tactile (33 vs 50 s, P=.02); curvature mentioned 4/8 Tilt vs 1/8 sonification; half misread tilt edge as height | N = 8; lenient scoring; feature counts not definitive | E | Closest prior art for haptic slope; test that slope cue is not read as height; use harder tasks | S+ |
| P08 | 02-…/P08.pdf | 2–8 | Classroom observation; informal pilots | PHANToM force-feedback line graphs + sound | Groove > raised line; drawings less accurate than logged exploration | No controlled study | Q | Reconstruction confounds memory; log traces | S |
| P09 | 02-…/P09.pdf | 1, 5–8, 11–15 | 31 sighted (sound-only test); 5 VI case reports | Metronome x, quadrant notes y, vibration on curve every 4th segment | 70% sound-only recognition (sighted); SUS 76.1; VI users wanted directional guidance | Haptics never isolated; lines and parabolas only | E/Q | Novelty threat for "audio+vibration function app"; differentiate via slope encoding | S+ |
| P10 | 02-…/P10.pdf | 2–6 | 2 × 16 blindfolded sighted | Bar charts; audio vs audio+haptic (WingMan); haptic vs audio+haptic (PHANToM) | WingMan 82.8→88.6% (p=.005), TLX lower; PHANToM 85.8→89.2% (p=.052), faster, TLX lower | Sighted sample; text inconsistency on p=.052 | E | Measure TLX; multimodal can lower workload (force feedback) | S |
| P11 | 02-…/P11.pdf | 2–8 | 17 VI | Tactile diagram vs PHANToM + speech + MIDI | Accuracy 87.1→96.0% (p<.001) but slower (24.5→38.2% of time) and higher TLX (39.9→58.8%) | Familiarity confound; bar charts | E | Pre-register accuracy, time, workload separately | S |
| P12 | 02-…/P12.pdf | 2–6 | 10 sighted + 5 blind | PHANToM line graphs, friction key, gridlines | 93.3% friction discrimination; gridlines inconclusive; joint artefacts confuse layout | Authors: N = 5 blind insufficient | Q/E | Avoid rendering artefacts; one curve per stimulus | S |

## 03 Mathematical sonification

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P13 | 03-…/P13.pdf | 1–10 | Sighted undergraduates: 67 / 132 / 60 | Magnitude estimation; pitch, tempo vs conceptual dimensions | Polarity and scaling depend on data dimension; e.g., size:frequency majority negative; validate per listener group | Sighted; not graph y-position | E | Do not assume polarity; log-pitch scaling; calibration | S |
| P14 | 03-…/P14.pdf | 1, 4–20 | 179 publications, 495 mappings | Systematic review | Pitch most used; only 6.1% of mappings formally assessed | Physical quantities; polarity not studied | E (review) | Popularity ≠ evidence; test own mappings | S |

## 04 Experimental evaluation

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P18 | 04-…/P18.pdf | 1–9 | — | Task typology | Why / how / what; lookup/locate/browse/explore; identify/compare/summarize | Conceptual | D | Build a task battery spanning search and query types | S |
| P20 | 04-…/P20.pdf | 1–8, 32–39 | Lab and flight-task research | NASA-TLX development | 6 subscales; 15 pairwise weights | Noisy OCR; visual paper instrument | E/D | Accessible TLX administration; decide weighted vs raw | S |

## 05 Mental reconstruction

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P23 | 05-…/P23.pdf (NSF PAR) | 1–11 | 5 BVI (16–40) | Touchscreen vibration-on-element; standard vs spatial audio (pitch = y, pan = x) | Wikki Stix re-creation rubric (inflection, features, orientation, scale), κ 0.6–1.0; spatial audio slightly better trend but worse scale; vibration latency missed small targets | N = 5; descriptive only; 2-min limits | Q/E | Adopt rubric and two blinded raters; add calibration; measure latency | F |
| P25 | 05-…/P25.pdf | 1–11 | 10 VI + 10 sighted | Tactile map; distance, pointing, route, placement tasks | No group differences detected; braille experience linked to better performance | N = 10/group; null ≠ equivalence | E | Survey-type reconstruction questions; covariates | S |

## 06 Adaptive feedback

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P30 | 06-…/P30.pdf | 1–4, 6–12 | 18 sighted | Static / frequency / MCTS menus | MCTS faster (2162 vs ~2290 ms); bandits called myopic | Needs accurate predictive models | E/T | No predictive model exists for haptics; adopt the conservative principle | S |
| P31 | 06-…/P31.pdf | 1, 3–8 | 27 sighted | Static / adaptive / adaptable menus | Static faster than adaptive; adaptable preferred by 55%; order interaction | Menus, not haptics | E | Fixed condition is a strong competitor; consider an adaptable arm | S |
| P32 | 06-…/P32.pdf | 1–4 | 23 sighted | Accuracy 50/70% × predictability | Accuracy improved time, use, satisfaction more than predictability | Toolbar task | E | Inaccurate adaptation reduces use and trust | F |
| P34 | 06-…/P34.pdf | 1, 3, 5–11 | 49 practitioners, 20 products | 18 guidelines | G11 often violated; G14/G17/G18 relevant | Not an end-user outcome study | D/Q | Announce, undo, lock, adapt cautiously | S |
| P35 | 06-…/P35.pdf (author copy) | 1–2 | — | Mixed-initiative principles | 12 principles (uncertainty, timing, termination, do less) | Conceptual | D | Adapt between trials; immediate termination | S |

## 07 Vibrotactile perception

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P36 | 07-…/P36.pdf | 2–5 | — | Tacton design parameters | Frequency 20–1000 Hz, peak ~250 Hz; amplitude–frequency interaction; <0.1 s = tap (cited) | Secondary citations | D | Rhythm/pulse over frequency; train mappings | S |
| P37 | 07-…/P37.pdf | 2–10 | 18 + 17 sighted | AM roughness; rhythm × roughness Tactons | Rhythm 93%, roughness 80%, overall 71% | Tactors, fingertip, sighted | E | Rhythm as primary carrier | S |
| P38 | 07-…/P38.pdf | 2–7 | 16 sighted | 3 rhythms × 3 roughness × 3 locations | 47.8% overall; roughness 50.2%; 2 levels → 81% | Forearm tactors | E | ≤2–3 levels per dimension; test on phones | S |
| P40 | 07-…/P40.pdf | 1–10 | 8 + 9 sighted | Force knob; frequency, magnitude, shape; MDS | Frequency dominated; 5–20 Hz most expressive | Force knob, not vibration | E | Temporal rate likely salient (test on phone) | S |
| P41 | 07-…/P41.pdf | 1–4 | 12 | 120-item vibration library navigation | Users favour sensory/emotional facets; navigation varies | Exploratory; no task performance | Q | Offer nameable presets; personalization rationale only | S |

## 08 Bandit personalization

| ID | File | Pages used | Population / N | Conditions | Key findings | Limitations / uncertainty | Type | HaptiGraph implication | Read |
|---|---|---|---|---|---|---|---|---|---|
| P42 | 08-…/P42.pdf | 1–3, 11–15 | Simulation | UCB1, UCB1-tuned, εn-greedy | Log regret for i.i.d. rewards in [0,1]; tuned ε-greedy best if well tuned | Assumes stationarity | T | Bounded, stationary reward; practice effects violate it | S |
| P43 | 08-…/P43.pdf | 1–2, 4–6 | ~36 M web events | LinUCB; offline replay | 12.5% click lift; replay unbiased with uniform-random logging | Web scale | E/T | Log arm, propensity, context; uniform-random block | S |
| P44 | 08-…/P44.pdf | 1 | — | Linear contextual bandit theory | O(√(Td…)) regret | Theory | T | Keep context dimension small | S |
| P45 | 08-…/P45.pdf | 1–5 | Simulation + ad data | Thompson sampling vs UCB | TS lower regret; robust to delayed feedback | Large T | T/E | Prefer TS (or random) for delayed per-trial rewards | S |
| P46 | 08-…/P46.pdf | 1 | — | TS regret analysis | Logarithmic regret; depends on arm gap Δ | Theory | T | Small Δ → many plays needed | S |

## Missing papers: NOT analysed (no findings may be cited)

| ID | Title (short) | Category | Retrieval attempt (2026-12-04) | Priority for HaptiGraph |
|---|---|---|---|---|
| P17 | Sound, Touch, or the Full Monty? (Chundury et al., TACCESS 2026) | 04 | PMC PDF returned JS challenge; Europe PMC full text HTTP 500 | **Critical** (comparative audio/touch study; novelty) |
| P29 | Adaptive Sonification of Mathematical Function Graphs (Dobosz et al., 2026) | 06 | MDPI HTTP 403 to automated requests; CC BY 4.0 confirmed via Crossref | **Critical** (adaptive + function graphs; novelty) |
| P16 | Smith & Walker 2005, auditory context cues | 03 | No open copy found | High (axis/landmark context cues) |
| P39 | Choi & Kuchenbecker 2013, vibrotactile display review | 07 | No open copy found | High (actuator and perception limits) |
| P21 | Bangor et al. 2009, SUS adjective scale | 04 | Indexed URL 404; journal site moved | Medium (SUS interpretation) |
| P28 | Ernst & Bülthoff 2004, merging the senses | 05 | Not attempted (no OA link) | Medium (multisensory integration theory) |
| P15 | Flowers et al. 1997, auditory scatterplots | 03 | Not attempted (no OA link) | Medium |
| P33 | Gajos et al. 2010, Supple | 06 | Harvard DASH HTTP 429 (twice) | Low–medium |
| P22 | Cumming 2014, New Statistics | 04 | Not attempted (no OA link) | Medium (estimation-based analysis) |
| P27 | Sweller 1988, cognitive load | 05 | Not attempted (no OA link) | Low–medium |
| P24 | Thinus-Blanc & Gaunet 1997 | 05 | Not attempted (no OA link) | Low |
| P26 | Epstein et al. 2017, cognitive map | 05 | Not attempted (no OA link) | Low |
| P19 | Cleveland & McGill 1984 | 04 | Not attempted (no OA link) | Low (visual perception) |

See `missing-papers.md` for retrieval instructions.
