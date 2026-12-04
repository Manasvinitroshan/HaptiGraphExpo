# Threats to research novelty

**Status:** working analysis, 2026-12-04. Based on 33 read PDFs plus web-search leads. Search leads are marked **[UNVERIFIED LEAD]**: only a search-result snippet or a secondary citation was seen, not the paper. **Two of the closest potential threats (P17, P29) are in the index but their PDFs are missing**, so novelty **cannot be asserted** until they are read.

## Candidate HaptiGraph contributions (HYPOTHESES)

H1. Smartphone vibrotactile encoding of **first-derivative (slope) sign and magnitude**, combined with pitch-for-height sonification, for nonvisual function-graph comprehension.
H2. A controlled within-subject comparison of **audio-only vs. fixed audio-haptic vs. adaptive audio-haptic** with blind participants, using feature-specific and reconstruction outcomes.
H3. **Bandit-based personalization** of haptic parameters for accessible graph comprehension, with a comprehension-derived reward.
H4. **Mental-reconstruction** outcomes (Wikki Stix + rubric) for *mathematical functions*, as opposed to data charts.

## Threat assessment

| Threat source | What it already covers | Threatened claim | Severity | Status of evidence |
|---|---|---|---|---|
| **P09 Gatto et al. 2024** (GraficiAccessibili) | Touchscreen app for blind learners; function sonification (x by metronome, y by quadrant notes) **plus vibration on the curve and axes**; lines and parabolas; SUS and case studies | "First audio + haptic smartphone app for function graphs" | **High** for an "app" claim; **low** for H1/H2, because its vibration is a binary contact cue with no slope encoding and the haptic contribution was never isolated (PDF p.6, p.14–15) | Read (PDF) |
| **P07 Fan et al. 2022** (Slide-tone/Tilt-tone) | **Slope conveyed haptically (fingerpad inclination) + pitch for height**, controlled within-subject study with 8 BVI participants vs. sonification-only and tactile graphics | H1 conceptually ("haptic slope + audio height") | **High** conceptually. HaptiGraph differs in hardware (commodity phone vibration vs. a motorized tilt platform) and in function graphs vs. data line graphs. The novelty must be framed as *commodity vibrotactile slope encoding* and must be tested; it cannot be assumed (PDF p.7–8, p.15) | Read (PDF) |
| **P23 Robinson-Moore et al. 2024** | Touchscreen vibro-audio graphs (histograms, scatter), spatial audio (pitch by y, pan by x), **Wikki Stix re-creation with a rubric** | H4 method; also the pitch-by-y design | **Medium.** H4 is a method borrowed from them, not a novel contribution, so cite it as such. The function-graph application and derivative features remain different (PDF p.4–7) | Read (PDF) |
| P23's cited study on lines under vibratory-only, auditory-only and bimodal feedback | Comparison of modalities for lines on touchscreens; **no significant difference** reported (as stated by P23 PDF p.2) | H2 (an audio vs. audio-haptic comparison is not new) and the expected effect | **High** for "first comparison"; also a substantive risk of a null result | **Secondary citation only** (P23 p.2); the primary source is not in the corpus. **Retrieve it.** |
| **P17 Chundury et al. 2026** "Sound, Touch, or the Full Monty?" (TACCESS) | Title indicates a comparative study of sound vs. touch vs. combined data-exploration systems with blind users | H2 | **Potentially high** | **PDF missing.** Do not characterize its findings. **Read before claiming H2 novelty.** |
| **P29 Dobosz et al. 2026** "Adaptive Sonification of Mathematical Function Graphs" (Applied Sciences) | Title indicates *adaptive* sonification of *function graphs* | H3 (adaptive personalization for function graphs) | **Potentially high** | **PDF missing** (MDPI blocked automated download). Do not characterize its method. **Read before claiming H3 novelty.** |
| P01 Ahmetovic et al. 2019 | Function-graph sonification (pitch = y, loudness = distance, pan = x), **on-demand f′ and f″ speech**, earcons at extrema and intercepts, multiple input modes, personalization proposed as future work (PDF p.3–4, p.9) | Derivative information access in general; landmark earcons | Medium: derivatives are available as **speech**, not as a continuous haptic encoding | Read (PDF) |
| SonicFunction (Grond, Droßard, Hermann, ~2010) | Search snippet: hybrid discrete/continuous sonification that **includes derivative information** and the sign of f | H1 (derivative encoding; here auditory) | Medium | **[UNVERIFIED LEAD]**: snippet only |
| Audiofunctions+ (2025–2026 workshop / CERME papers) | Search snippet: web app for function learning with continuous and discrete sonification modes | General function-sonification novelty | Low–medium | **[UNVERIFIED LEAD]** |
| Giudice et al. 2012 ASSETS vibro-audio interface; VEMI-lab touchscreen vibrotactile line-perception guidelines (search snippet: 64 blind + 105 blindfolded-sighted across 6 studies) | Vibration-on-contact touchscreen graphics; psychophysical line-width and gap guidelines | Touchscreen vibrotactile graphics in general; design parameters | Medium for H1 (contact vibration is established; slope encoding is not, per the snippets) | **[UNVERIFIED LEAD]**; open PDFs appear to exist (umaine.edu, par.nsf.gov) |
| Vibrotactile Preference Learning (arXiv 2604.20210, 2026) | Search snippet: uncertainty-aware preference learning to personalize vibration (13 participants, ~40 comparisons) | H3 (personalizing vibration parameters) | Medium (not accessibility, not comprehension-based) | **[UNVERIFIED LEAD]**; preprint |
| P41 VibViz; P31/P32/P30 adaptive UI literature | Individual differences in vibration preference; adaptive vs. adaptable interfaces | Rationale for H3 | Low as a novelty threat; **high as a validity threat** (P31: static beat adaptive on speed) | Read (PDF) |

## Defensible novelty (if supported after P17/P29 are read)

- **Most defensible:** a *comprehension-validated* commodity-phone vibrotactile encoding of slope **sign and magnitude**, shown to be perceived as intended (not confused with height), with blind participants, using function-specific feature tasks and reconstruction. Prior work either used special hardware (P07), binary contact vibration (P09, P23), or speech-only derivatives (P01).
- **Conditionally defensible:** *comprehension-derived reward* for adaptive haptics in accessibility, only after P29 is read and only framed as a feasibility study (no personalization-benefit claim from a pilot).
- **Not defensible as novel:** "first app combining sound and vibration for function graphs" (P09); "first audio vs. audio-haptic comparison" (P07, P10/P11, the study cited by P23, and possibly P17); "Wikki Stix reconstruction method" (P23).

## Actions

1. **Retrieve and read P17 and P29 manually (highest priority).**
2. Retrieve the primary source of P23's ref. [42] (the vibratory/auditory/bimodal line study) via P23's reference list.
3. Optionally add to the index and read: Giudice et al. 2012 (ASSETS); the VEMI touchscreen vibrotactile guidelines (IJHCI); SonicFunction (ICAD 2010); Metatla et al. 2016, *Sonification of reference markers for auditory graphs* (PeerJ CS, open access; directly relevant to axis and landmark cues).
4. Re-run this threat table after reading those papers. Update `research-gap.md`.
