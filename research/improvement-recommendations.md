# Improvement recommendations by area

Each item is labelled:
- **[EVIDENCE: Pxx p.N]**: directly supported by a reviewed PDF (see `evidence-records/`). "Supported" means the paper reports this, not that it was tested for HaptiGraph's exact setting.
- **[TRANSFER: Pxx]**: evidence exists in a different setting (sighted users, other hardware, other chart types), so it is a reasonable starting point that needs testing.
- **[HYPOTHESIS]**: our design reasoning; no reviewed evidence.

Audit IDs (A1…D5) refer to `codebase-audit.md`. Priorities are assigned in `development-roadmap.md`.

---

## 1. Vibrotactile feedback

1. **Use few, well-separated levels (2–3) per haptic dimension, and verify absolute identification on the target phones.** [EVIDENCE: P38 p.6–7, 3 roughness levels → 50.2%; reducing to 2 → 81% overall] [TRANSFER: C2 tactors, sighted users] (fixes A4)
2. **Prefer rhythm or pulse rate over vibration frequency or fine amplitude as the primary carrier.** [EVIDENCE: P37 p.9, rhythm 93% vs. roughness 80%; P38 p.6, rhythm 96.7%] [TRANSFER: P40 p.7–10, temporal frequency dominated similarity on a force knob] [EVIDENCE: P38 p.3, the authors state frequency is unsuitable on common actuators]
3. **Do not encode two quantities in amplitude and frequency at once**, because they interact. [EVIDENCE: P36 p.5, author claim citing others] (fixes A6)
4. **Normalize slope to the displayed range before thresholding**, e.g., use angle on screen or percentile of |f′| within the stimulus, so every stimulus uses the full level set. [HYPOTHESIS] (fixes A4)
5. **Replace iOS "success/warning" notification haptics for landmarks** with neutral, rhythm-distinct patterns, and **measure each pattern on iOS and Android**: duration, perceived strength, and onset latency (high-speed video or accelerometer). [EVIDENCE: P23 p.9, ~10 ms + ~10 ms latency observed on Galaxy] [HYPOTHESIS on semantic connotation] (A9)
6. **Remove per-point exploration noise from the encoding** (A5). Adaptation, if any, should change a *session-level* parameter (e.g., a preset) between trials, never the mapping point by point. [EVIDENCE: P36 p.5 and P37 p.9, abstract mappings must be learned] [EVIDENCE: P35 p.1, consider attention when timing changes]
7. **User-adjustable global intensity, a per-cue on/off switch, and a comfortable default**, checked in a comfort/calibration step. [CLAUDE.md requirement] [EVIDENCE: P23 p.8 recommends calibration]

## 2. Mathematical sonification

1. **Map y (normalized to the viewport) → pitch**, using a log-frequency (musical) scale over roughly 2–3 octaves within a comfortable band, with the range adjustable per user. [EVIDENCE: y → pitch is used in P01 p.3, P07 p.8, P08 p.5, P09 p.5, P23 p.3] [EVIDENCE: P13 p.4, perceived pitch is sub-linear in Hz (slope ≈0.73–0.80)] [TRANSFER: P01 used 200–2000 Hz linear; P23's 3.7 octaves may have distorted perceived scale, p.7–8] (fixes A1)
2. **Calibrate:** play min, mid and max pitch and the min/max haptic levels, with spoken anchors, before each condition. [EVIDENCE: P23 p.6, p.8]
3. **Hearing screen and pitch-range adjustment.** [EVIDENCE: P03 p.12, a high-frequency hearing loss participant could not use pitch]
4. **Do not rely on stereo pan alone for x**, because some users use one earbud. Use the timing or position of a sweep or finger as the main x cue and pan as redundancy. [EVIDENCE: P02 p.4, author claim citing other work]
5. **Silence off-curve, or use a very soft cue; avoid continuous noise beds.** [EVIDENCE: P02 p.7, brown noise was "overwhelming"]
6. **Axis and tick earcons** (an x = 0 crossing click, integer ticks) as optional scaffolds. [EVIDENCE: P02 p.7, axis sounds helped localization; P09 p.5, metronome beats for x]
7. **Validate polarity and scaling with the target users** rather than assuming them. [EVIDENCE: P13 p.10, author recommendation; P14 p.19, only 6.1% of mappings were ever formally assessed]

## 3. Slope and curvature encoding

1. **Encode slope sign explicitly**, separately from magnitude. Options to test (all HYPOTHESIS): (a) y-pitch already conveys direction if the sweep is continuous, so test whether that is enough; (b) a two-pattern rhythm for rising vs. falling; (c) a spoken "rising/falling" on request. **Test that users do not read magnitude as sign or as height.** [EVIDENCE: P07 p.15, half the participants misread the tilt cue as a y-value] (fixes A2)
2. **Represent slope magnitude ordinally (flat / moderate / steep)** after normalization, and test *relative* judgements ("which region is steeper?"), not absolute values. [EVIDENCE: P07 p.10, only 2/8 compared slopes between regions; P38, limited levels] [HYPOTHESIS for the phone-vibration mapping]
3. **Rename "curvature" to "second derivative / concavity"** in code and docs, and either (a) encode only the **sign of f″** (concave up/down) as a binary cue, or (b) compute geometric curvature κ if "sharpness of bend" is the intended meaning. Choose one, document it, and test it as a separate factor. [CLAUDE.md] [EVIDENCE: P07 p.10–12, curvature is hard via sonification; tilt helped some participants] (fixes A3)
4. **Do not deliver slope and concavity simultaneously in the first pilot.** Pilot slope-sign + magnitude first; add concavity only if slope is perceived reliably. [HYPOTHESIS] [EVIDENCE: P38 p.7, adding dimensions sharply reduced identification]
5. **Inflection points** (sign change of f″) are a feature in P23's rubric (p.7) and could be a landmark. Add them only after validating 1–3.

## 4. Audio-haptic integration

1. **Assign complementary, not redundant-and-conflicting, roles:** audio = height (pitch); haptic = slope class and landmarks; speech = values on demand. [EVIDENCE: P07 p.15, complementary vs. conflicting cues; P10 p.5–6 and P11 p.6–7, multimodal improved accuracy with mixed time/workload effects]
2. **Measure and bound audio-haptic asynchrony.** Ensure haptics never lead audio by a perceptible margin. [EVIDENCE: P07 p.15, haptics leading audio was noticed]
3. **Define the conditions as true ablations of one implementation:**
   - **Audio-only:** identical audio and speech; haptics off (including landmark vibration, with landmark *sounds* kept).
   - **Fixed audio-haptic:** audio-only + haptic channel with a fixed, documented mapping.
   - **Adaptive audio-haptic:** fixed audio-haptic + one adaptable or adapted session-level parameter.

   [CLAUDE.md, isolate variables] (fixes A6, C9)
4. **Expect possible null effects on accuracy.** P07 (p.10) found no accuracy difference with added haptics. P23 (p.2) cites a study finding no difference between vibratory, auditory and bimodal line exploration. Plan feature-specific tasks and workload and time outcomes as well. [EVIDENCE]
5. **Prevent alarm fatigue:** landmark cues should be short. One cue per landmark crossing, not 3 (A8).

## 5. Bandit-based personalization

1. **Reposition the pilot's adaptive condition as data collection for the reward signal**, not as a test of personalization benefit. No claim of a personalization benefit from the pilot. [EVIDENCE: P42 p.2–3, P45 p.3–4 and P46 p.1, guarantees need many plays and a stationary reward] [CLAUDE.md]
2. **One decision per trial (or per block), not per point.** Arms = 2–3 *session-level* presets (e.g., light/normal/strong haptic gain). Reward observed once per trial. (fixes C5, A5)
3. **Reward = pre-registered, bounded, non-synthetic comprehension score** from the trial's feature questions (e.g., proportion correct on 4–6 feature items), **excluding** typing time and confidence. Log time and confidence as separate outcomes. [EVIDENCE: P42 p.3, rewards in [0,1]] (fixes C1, C3, C4)
4. **Use Thompson sampling (Beta–Bernoulli on a binarized trial score, or Gaussian) with a fixed seed**, or, simpler and more defensible for a pilot, **uniform-random arm assignment with logged propensity**. The latter enables later unbiased offline policy evaluation. [EVIDENCE: P43 p.5, replay is unbiased under uniform-random logging; P45 p.5, TS is robust to delayed feedback]
5. **Handle practice effects:** a practice block before any adaptation; counterbalance preset order; include trial index in analysis. [EVIDENCE: P31 p.6, order × condition interaction] [HYPOTHESIS: learning violates stationarity]
6. **Follow human-AI interaction guidance:** announce changes, allow undo and lock, change gradually. Script the same announcement wording in the fixed condition ("using setting B") to keep conditions comparable. [EVIDENCE: P34 p.3, G9, G14, G17, G18] [EVIDENCE: P32 p.3, accuracy of adaptation mattered more than predictability for satisfaction and use] [EVIDENCE: P31 p.5–8, static beat adaptive; adaptable preferred by 55%]
7. **Consider an "adaptable" (user-chosen preset) arm** as a comparator or alternative. [EVIDENCE: P31]
8. **Claude advisor:** exclude from the pilot unless (a) IRB-approved for third-party data transfer, (b) free-text comments are removed from payloads, (c) the server is authenticated, and (d) outputs are logged with model version. Non-determinism makes it a poor *experimental* condition. [HYPOTHESIS] (C8)

## 6. Accessibility and navigation

1. **Experimenter/study mode:** load stimuli from a predefined, hidden set; never render or announce the equation; hide or blank the visual graph; lock condition, preset and cue set. (fixes B1, C9)
2. **Add self-paced exploration:**
   - (a) keyboard or swipe stepping along x (fine and coarse steps, "return to start/centre", "jump to next/previous landmark");
   - (b) optionally, finger-drag exploration on a bounded region with a tactile border.

   Keep the left-to-right auto-play as an "overview" action. [EVIDENCE: P01 p.4, p.7–8, step = range/50, fast 5×, return to centre, all modes usable; P03 p.12, whole-to-part overview then detail; P04 p.5–6, structure/navigation/description] (fixes B2)
3. **On-demand speech:** current x, y, "rising/falling/flat", "concave up/down", nearest landmark, with verbosity settings. [EVIDENCE: P01 p.4, on-demand f, f′, f″; P04 p.6, verbosity; P05 p.8, Level-2/3 content preferred] [EVIDENCE: P09 p.12–14, users asked for directional guidance and spoken coordinates of key points]
4. **Stop and silence:** a single, always-available gesture or button that immediately cancels haptics, tones and speech, tested with VoiceOver and TalkBack running. [CLAUDE.md] [EVIDENCE: P35 p.2, principle (6)] (B3)
5. **Avoid gesture conflicts with screen readers;** document the gestures used in each mode. [EVIDENCE: P01 p.8]
6. **Run the Chartability critical heuristics** as a pre-pilot audit (e.g., interaction has only one input, no explanation for how to read, user style change not respected). [EVIDENCE: P06 p.4, Table 1]
7. **Replace free-text equation typing** with multiple-choice or structured feature questions answered by large buttons or speech, entered by the participant or the experimenter. [HYPOTHESIS] [EVIDENCE: P01 p.8, maths knowledge confounds usability] (B5)

## 7. Mental graph reconstruction

1. **Adopt P23's Wikki Stix re-creation protocol, adapted to functions:** fixed exploration time (pilot 2 vs. 4 min), fixed re-creation time, a canvas of the same size as the exploration area, photographed, and **two blinded raters** with weighted kappa. [EVIDENCE: P23 p.6–7, Table 2; κ 0.6–1.0]
2. **Function-specific rubric** (0–3 or 1–4 per criterion): number and order of extrema; position of extrema (±% of width); zero crossings and intercepts; monotonic intervals and direction; end behaviour; concavity or inflection (only if encoded); plus P23's **orientation** and **scale** criteria. [EVIDENCE: P23 p.7 criteria] [HYPOTHESIS for the function-specific items]
3. **Pair reconstruction with immediate feature questions**, because reconstruction confounds perception with memory. [EVIDENCE: P08 p.8, renditions were less accurate than logged exploration] **Log exploration traces** (x position or step index per 100–300 ms) to separate "never visited" from "visited but forgot". [EVIDENCE: P23 p.4, 0.3 s logging]
4. **Include survey-type questions** (relative position and distance of landmarks). [TRANSFER: P25 p.1–2]
5. **Record covariates:** onset of blindness, braille and tactile-graphics experience, maths education, hearing. [EVIDENCE: P01 p.7, maths education; P25 p.8, braille experience correlated with performance; P03 p.12, hearing]

## 8. Experimental design

1. **Within-subject design, 3 conditions (audio-only, fixed AH, adaptive AH), Latin-square order, distinct but matched function sets per condition** (balanced for feature counts). This avoids the current same-function repetition. [EVIDENCE: P07 p.9, Latin square for graph × condition; P23 p.6, alternated order] [EVIDENCE: P07 p.16, use a feature codebook to build balanced stimulus sets]
2. **Tasks spanning the Brehmer–Munzner search/query space:**
   - locate extrema
   - browse monotonicity in an interval
   - compare the steepness of two regions
   - identify concavity (if encoded)
   - summarize via reconstruction

   Harder tasks avoid ceiling effects. [EVIDENCE: P18 p.3; P07 p.15, basic tasks did not separate conditions; P11 p.7, ceiling effect]
3. **Outcomes:** feature accuracy (primary, per pre-registered rubric), reconstruction score, time (exploration and response separately), NASA-TLX (accessible administration, weighted or raw decided in advance), SUS, preference, comfort. [EVIDENCE: P20; P10 p.5–6 and P11 p.6–7, TLX used in this exact comparison type; P01, P03, P09, SUS]
4. **Training to criterion** for each condition's mapping, as P23 did (~28–30 min with comprehension criterion). [EVIDENCE: P23 p.6; P03 p.14, 5-min tutorial insufficient; P37 p.9, practice before testing]
5. **Analysis:** with pilot N (≈5–8), report descriptives and CIs only. Use the pilot for feasibility, timing, effect-size and variance estimates, and reward-signal validity. Plan mixed-effects models (participant random intercept) for the main study. [EVIDENCE: P07 p.9, mixed-effects + LRT with N = 8; P23 p.7, descriptive only with N = 5]
6. **Population:** blind and low-vision adults with screen-reader experience. Blindfolded sighted participants may be used **only** for engineering shake-down, not as evidence. [EVIDENCE: P02 p.3, authors call sighted-blindfolded evaluation not ecologically valid; P10 p.4 used sighted participants and acknowledged it]
7. **Ethics and compliance:** institutional review and approval, consent covering any third-party data transfer, a comfort and stop protocol, and compensation (P07: $50 for ~90 min; P23: volunteers). Required before any participant session.
