# Evidence records — 06 Adaptive feedback

Conventions: see `01-accessible-graph-exploration.md`.

Missing from this category (not analysed; see `missing-papers.md`): **P29** Dobosz, Hanak & Kudłacik 2026 "Adaptive Sonification of Mathematical Function Graphs" (**the highest novelty threat to HaptiGraph's adaptive condition; must be read before any novelty claim**); **P33** Gajos, Weld & Wobbrock 2010 (Supple).

None of the papers below involve blind users, haptics or graphs. They are evidence about **adaptive vs. user-controlled interfaces in general**, and their transfer to HaptiGraph is a hypothesis.

---

## P31 — Static, Adaptive, and Adaptable Menus (Findlater & McGrenere, CHI 2004)

- **File:** `papers/06-adaptive-feedback/P31.pdf` (8 pp.). Read p. 1 and pp. 3–8 selectively.
- **Population:** 27 sighted participants; controlled lab study (PDF p. 1).
- **Conditions:** split menus that were **static**, **adaptive** (system promotes frequent/recent items) or **adaptable** (user chooses top items); within subject, 3 presentation orders (PDF p. 3, p. 6).
- **Findings (EMPIRICAL):** main effect of menu on speed (F(1.44, 34.64) = 12.54, p < .001, η² = .343). Static was faster than adaptive in all orders (p = .002, < .001, < .001). Adaptable was faster than adaptive when not presented first (p = .041, .026). Order × menu interaction (F(2.89, 34.64) = 6.14, p = .002) (PDF p. 5–6). 55% preferred the adaptable menu (PDF p. 8).
- **HaptiGraph implications (HYPOTHESIS):** (a) a fixed design that is well chosen may outperform system-driven adaptation, so the "fixed audio-haptic" condition is a serious competitor, not a straw man; (b) an **adaptable** (user-tuned) condition is a plausible alternative or complement to bandit adaptation; (c) order effects interacted with condition, so counterbalance and model order.

---

## P32 — Predictability and Accuracy in Adaptive UIs (Gajos et al., CHI 2008)

- **File:** `papers/06-adaptive-feedback/P32.pdf` (4 pp.). Read pp. 1–4.
- **Population:** 23 sighted participants (ages 21–44) (PDF p. 1).
- **Design:** 2 (accuracy 50% / 70%) × 2 (predictability: most-recently-used vs. random) adaptive toolbar (PDF p. 2).
- **Findings (EMPIRICAL):** higher accuracy improved task time (F1,18 = 62.038, p < .001) and utilization of the adaptive area (70.6% → 86.4%; F1,22 = 11.420, p < .01). Predictable-but-50% vs. random-but-70%: the predictable condition was rated more predictable, but the accurate one was rated more useful and less frustrating (ordinal logistic, Bonferroni) (PDF p. 3).
- **HaptiGraph implications (HYPOTHESIS):** an adaptive haptic policy that is often *wrong* (e.g., early exploration of the bandit) may reduce trust and use. Bound exploration, prefer accurate defaults, and report how often the adaptation actually changed the cue.

---

## P34 — Guidelines for Human-AI Interaction (Amershi et al., CHI 2019)

- **File:** `papers/06-adaptive-feedback/P34.pdf` (19 pp.). Read pp. 1, 3 and searched pp. 5–11.
- **Validation:** 18 guidelines refined through multiple rounds, including a study with **49 design practitioners** evaluating 20 AI-infused products (PDF p. 1). **Not an end-user outcome study.**
- **Guidelines most relevant to HaptiGraph (PDF p. 3, Table 1):** G1 Make clear what the system can do; G2 Make clear how well it can do it; G8 Support efficient dismissal; G9 Support efficient correction; G11 Make clear why the system did what it did; G14 Update and adapt cautiously; G15 Encourage granular feedback; G16 Convey the consequences of user actions; G17 Provide global controls; G18 Notify users about changes.
- **Finding (EMPIRICAL, practitioner study):** G11 ("make clear why") had one of the highest numbers of violations (PDF p. 9).
- **HaptiGraph implications (HYPOTHESIS):** the adaptive condition should (a) announce when it changes a haptic setting (G18), (b) let the user undo or lock settings (G9, G17), (c) change gradually (G14), and (d) explain the change in one short spoken sentence (G11). **These requirements interact with experimental control:** announcing adaptations differs from the fixed condition, so script equivalent announcements in all conditions or document the difference.

---

## P35 — Principles of Mixed-Initiative User Interfaces (Horvitz, CHI 1999)

- **File:** `papers/06-adaptive-feedback/P35.pdf` (9 pp.; author copy). Read pp. 1–2 (the principles).
- **Type:** conceptual principles illustrated with the Lookout system. No controlled user study was extracted.
- **Principles (AUTHOR-CLAIM, PDF p. 1–2):** (1) significant value-added automation; (2) consider uncertainty about user goals; (3) consider user attention in timing; (4) infer ideal action under costs, benefits and uncertainty; (5) use dialog to resolve key uncertainties; (6) efficient direct invocation and termination; (7) minimize the cost of poor guesses; (8) scope precision of service to uncertainty ("doing less but doing it correctly"); (9) efficient agent–user collaboration to refine results; (10) socially appropriate behaviour; (11) maintain working memory of recent interactions; (12) continue to learn by observing.
- **HaptiGraph implications (HYPOTHESIS):** (a) do not adapt mid-trial while the user is attending to the graph; adapt between trials; (b) when the reward signal is uncertain (few trials), "do less", i.e., keep the default; (c) always allow immediate termination of haptics.

---

## P30 — Adapting UIs with Model-based Reinforcement Learning (Todi et al., CHI 2021)

- **File:** `papers/06-adaptive-feedback/P30.pdf` (13 pp.; author repository copy). Read pp. 1–4 and selected passages from pp. 6–12.
- **Approach (DESIGN):** model-based RL with Monte Carlo Tree Search and predictive HCI models (menu selection-time models) to plan *sequences* of adaptations. The policy is designed to be **conservative**, making changes only when they are predicted to help (PDF p. 1–4, p. 7).
- **Relevance to bandits (AUTHOR-CLAIM):** bandits and Bayesian optimization are described as "myopic", not planning over a series of changes (PDF p. 3).
- **Study (EMPIRICAL):** 18 sighted participants; Static vs. Frequency-based vs. MCTS menus; 6,480 trials. MCTS 2162 ms was faster than Frequency 2298 ms and Static 2283 ms (Tukey HSD; Static vs. Frequency n.s.) (PDF p. 10).
- **Limitations (authors):** requires accurate predictive models of the short- and long-term consequences of adaptation (PDF p. 12).
- **HaptiGraph implications (HYPOTHESIS):** HaptiGraph has **no validated predictive model** of how a haptic setting affects comprehension, so a model-based planner is not justified for the pilot. The conservative principle (change only with evidence of benefit, penalize switching costs) is transferable.
