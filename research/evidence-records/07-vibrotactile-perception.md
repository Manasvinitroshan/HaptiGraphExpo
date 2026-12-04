# Evidence records — 07 Vibrotactile perception

Conventions: see `01-accessible-graph-exploration.md`.

Missing from this category (not analysed; see `missing-papers.md`): **P39** Choi & Kuchenbecker 2013, *Vibrotactile Display: Perception, Technology, and Applications* (the main perception and actuator review; needed before claiming any psychophysical limits for phone actuators).

**Cross-cutting caveat:** P37, P38 and P41 used **dedicated voice-coil tactors (C2, TACTAID)** on the fingertip or forearm. P40 used a **force-feedback knob**. None used a smartphone's built-in LRA/ERM motor driven through iOS Core Haptics or Android VibrationEffect. Transferring their discrimination results to HaptiGraph's phone hardware is a **hypothesis** that requires on-device measurement.

---

## P36 — Tactons: Structured Tactile Messages (Brewster & Brown, AUIC 2004)

- **File:** `papers/07-vibrotactile-perception/P36.pdf` (10 pp.; ePrints cover at p. 1). Read pp. 2–5 selectively.
- **Type:** conceptual design paper. Parameters are summarized from cited literature, so **claims below are secondary citations** within P36.
- **Content (AUTHOR-CLAIM, citing others):** Tacton parameters are frequency, amplitude, waveform, duration, rhythm and body location (PDF p. 2, p. 5). "The range of 20–1000 Hz is perceivable but maximum sensitivity occurs around 250 Hz" (citing Gunther et al. 2002) (PDF p. 5). Amplitude changes alter perceived frequency, so some researchers suggest combining them into one parameter (PDF p. 5). Pulses < 0.1 s feel like taps or jabs; longer pulses with gradual attack and decay feel "smoothly flowing" (citing Gunther 2001) (PDF p. 5). Abstract mappings must be learned (PDF p. 5).
- **HaptiGraph implications (HYPOTHESIS):** (a) do not encode two quantities in amplitude and frequency independently, because they interact perceptually; (b) for a phone motor, prefer **rhythm or pulse rate** (temporal patterns) plus coarse intensity over fine frequency coding; (c) budget explicit training for any abstract mapping such as "faster pulses = steeper".

---

## P37 — A First Investigation into the Effectiveness of Tactons (Brown, Brewster & Purchase, WHC 2005)

- **File:** `papers/07-vibrotactile-perception/P37.pdf` (11 pp.). Read pp. 2–10 selectively.
- **Exp. 1 (roughness):** 18 sighted participants (9 per device; TACTAID VBW32 and EAI C2) compared 250 Hz sine with amplitude modulation at 20/30/40/50 Hz. All AM stimuli felt rougher than the unmodulated sine. On TACTAID only sine, mod40 and mod50 were reliably distinguished. On C2 all pairs except mod20/mod30 were distinguished. 4 TACTAID participants were confused by the term "roughness" (PDF p. 5–7).
- **Exp. 2 (two-parameter Tactons):** 17 participants; 3 rhythms × 3 roughness levels; ~10 min familiarization + 18 practice tasks. Recognition: **overall 71%, rhythm 93%, roughness 80%** (PDF p. 9–10; also abstract on p. 2).
- **Limitations (our reading):** sighted university participants; fingertip tactor; static hand; abstract notification semantics, not data values.
- **HaptiGraph implications (HYPOTHESIS):** rhythm was the most robust dimension in this line of work, which supports making **rhythm or pulse pattern a primary carrier** for categorical cues (e.g., "on curve", "landmark type") rather than intensity.

---

## P38 — Multidimensional Tactons for Mobile Devices (Brown, Brewster & Purchase, MobileHCI 2006)

- **File:** `papers/07-vibrotactile-perception/P38.pdf` (9 pp.). Read pp. 2–7 selectively.
- **Population:** 16 sighted participants; three C2 tactors on the forearm, with strength matched per participant (PDF p. 5).
- **Design:** 27 Tactons = 3 rhythms × 3 roughness levels × 3 forearm locations (PDF p. 4).
- **Findings (EMPIRICAL):** complete-Tacton identification **47.8%** (2.98 of 4.75 bits). Rhythm 96.7%; location > 90%; **roughness only 50.2%** (low 36.18%, medium 49.57%, high 64.96%). Reducing roughness to 2 levels raised complete identification to **81%** (PDF p. 2 abstract; p. 6–7, Tables 1–2).
- **Design statements (AUTHOR-CLAIM):** "frequency is unsuitable as a parameter in Tacton design when using most common vibrotactile actuators", because actuators such as the C2 are resonant at 250 Hz with limited bandwidth (PDF p. 3). A cited earlier study reports **three intensity levels distinguishable on a standard mobile-phone vibration motor** (secondary citation, ref. [5]; not read) (PDF p. 3).
- **HaptiGraph implications (HYPOTHESIS):** (a) **keep the number of distinguishable levels small (≈2–3 per dimension)** and test absolute identification on the target phones; (b) a continuous slope → intensity mapping with many levels is unlikely to be perceived as many distinct levels, so treat it as an ordinal or relative cue and test that users can at least rank "steeper vs. flatter"; (c) do not rely on vibration frequency on phone LRAs without measurement.

---

## P40 — Perceptual Design of Haptic Icons (MacLean & Enriquez, EuroHaptics 2003)

- **File:** `papers/07-vibrotactile-perception/P40.pdf` (13 pp.). Read pp. 1–10 selectively.
- **Apparatus:** a 1-DOF force-feedback **knob** (Maxon DC motor), not a vibrotactile actuator. Stimuli were 2-s periodic signals varying frequency (0.5–100 Hz, exponential steps), magnitude and wave shape (PDF p. 4–6).
- **Population:** sighted students aged 20–29; Exp. 1 n = 8; Exp. 2 n = 9 (3 overlapping) (PDF p. 6, p. 8).
- **Method:** cluster-sorting dissimilarity → multidimensional scaling.
- **Findings (EMPIRICAL):** frequency dominated perceived similarity; wave shape was second, closely followed by amplitude (PDF p. 7). Participants sorted "based on frequency and little else" in Exp. 2 (5–20 Hz) (PDF p. 10). The 5–20 Hz region (7–10 Hz in particular) gave the greatest spread of the other parameters (PDF p. 8–9).
- **Limitations:** different hardware class and low-frequency force signals; small samples; sorting similarity, not identification.
- **HaptiGraph implications (HYPOTHESIS):** temporal rate (here, low-frequency periodicity, analogous to pulse rate on a phone) may dominate perception over magnitude and shape. This is consistent with using **pulse rate or rhythm** rather than intensity as a primary carrier, but must be tested on phone hardware.

---

## P41 — VibViz: Organizing and Navigating Vibration Libraries (Seifi, Zhang & MacLean, WHC 2015)

- **File:** `papers/07-vibrotactile-perception/P41.pdf` (6 pp.). Read pp. 1–4 selectively.
- **Contribution:** a 120-item vibration library organized by five taxonomies (physical, sensory, emotional, metaphor, usage) and a navigation tool. Exploratory study with **12 participants** (8 with no VT background beyond phone notifications) wearing a C2 tactor wristband (PDF p. 2–4).
- **Findings (QUALITATIVE):** most users gravitated to sensory and emotional facets; navigation patterns varied widely (PDF p. 1 abstract). The motivating claim that tactile perception and aesthetic preferences vary between people is an **author claim citing other work** (PDF p. 1).
- **HaptiGraph implications (HYPOTHESIS):** individual variation in vibration preference is a plausible rationale for user-adjustable or personalized haptics, **but VibViz does not show that personalization improves task performance**. Offer users a small set of perceptually distinct, nameable presets ("smooth", "pulsing", "sharp") rather than raw parameters.
