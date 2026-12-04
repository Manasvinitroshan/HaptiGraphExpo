# Evidence records — 08 Bandit personalization

Conventions: see `01-accessible-graph-exploration.md`.

**Cross-cutting caveat:** all five papers are algorithmic or theoretical, with simulated or web-scale data (thousands to millions of plays). **None** involves haptics, accessibility, small-N human studies, or rewards derived from comprehension. Their guarantees are asymptotic or finite-time regret bounds under stated assumptions; they **do not** imply that a bandit will personalize usefully within one pilot session.

---

## P42 — Finite-time Analysis of the Multiarmed Bandit Problem (Auer, Cesa-Bianchi & Fischer, Machine Learning 2002)

- **File:** `papers/08-bandit-personalization/P42.pdf` (22 pp.). Read pp. 1–3, 11, 13, 15 selectively; proofs not reviewed.
- **Assumptions (stated):** rewards for each arm are **i.i.d.** with unknown mean; independent across arms; **bounded support in [0, 1]** for UCB1 (PDF p. 2–3). The regret guarantees are stated under these assumptions.
- **Results (THEORY):** UCB1 achieves logarithmic regret uniformly over time for bounded rewards (Theorem 1) (PDF p. 3). Variants include εn-greedy and UCB-normal.
- **Results (SIMULATION):** on Bernoulli arms, UCB1-TUNED "performs substantially better than UCB1 in essentially all of our experiments" (PDF p. 11). A well-tuned εn-greedy almost always performed best, but degraded rapidly if mistuned (PDF p. 13).
- **HaptiGraph implications (HYPOTHESIS):** (a) rewards must be normalized to [0, 1] and should be (approximately) stationary. **Human learning across trials violates stationarity**, because performance improves with practice regardless of the arm. (b) UCB requires playing each arm at least once, so with K arms and only a few trials, the "adaptive" condition is mostly forced exploration.

---

## P43 — Contextual-Bandit Approach to News Recommendation (Li, Chu, Langford & Schapire, WWW 2010)

- **File:** `papers/08-bandit-personalization/P43.pdf` (10 pp.). Read pp. 1–2, 4–6 selectively.
- **Contribution:** LinUCB (disjoint and hybrid linear models) for contextual bandits, plus an **offline replay evaluator** that is unbiased **if the logging policy chose arms uniformly at random** and events are i.i.d. (PDF p. 2, p. 5).
- **Findings (EMPIRICAL, web-scale):** "12.5% click lift" over a context-free bandit (PDF p. 1 abstract), using ~4.7 M events for tuning and ~36 M for evaluation (PDF p. 6).
- **HaptiGraph implications (HYPOTHESIS):** (a) to evaluate alternative policies offline from pilot logs, the pilot must **log the arm chosen, the propensity (selection probability) and the context for every decision**, and ideally include a uniformly random arm-selection block; (b) contextual bandits need far more data than a pilot provides, so **use the pilot to collect unbiased data, not to claim personalization**.

---

## P44 — Contextual Bandits with Linear Payoff Functions (Chu, Li, Reyzin & Schapire, AISTATS 2011)

- **File:** `papers/08-bandit-personalization/P44.pdf` (7 pp.). Read p. 1 (abstract and introduction).
- **Result (THEORY):** an O(√(Td ln³(KT ln(T)/δ))) regret bound with probability 1−δ for a simple UCB algorithm with linear payoffs; lower bound Ω(√(Td)) (PDF p. 1).
- **HaptiGraph implications (HYPOTHESIS):** regret grows with feature dimension d. Any context features (e.g., function type, slope band, user expertise) multiply the data needed, so keep the context small or absent for a pilot.

---

## P45 — An Empirical Evaluation of Thompson Sampling (Chapelle & Li, NeurIPS 2011)

- **File:** `papers/08-bandit-personalization/P45.pdf` (9 pp.). Read pp. 1–5 selectively.
- **Algorithm:** Bernoulli Thompson sampling with a Beta(α, β) prior (Beta(1,1) default) (PDF p. 2, Algorithm 2).
- **Findings (SIMULATION/EMPIRICAL):** in simulations (T from 10² to 10⁷), Thompson sampling achieved lower regret than UCB and appeared asymptotically optimal, including under some prior mismatch (PDF p. 3–4). **Delayed or batched feedback:** TS degraded less than UCB as feedback delay grew (e.g., δ = 1000: UCB regret 226,220 vs. TS 59,256) (PDF p. 5, Table 1). Applied to display advertising and news data (PDF p. 5–6).
- **HaptiGraph implications (HYPOTHESIS):** if rewards arrive only at the end of a trial or session (delayed), TS is the more robust choice among the reviewed algorithms. A Beta–Bernoulli TS needs a **binary** reward (e.g., task correct/incorrect); a continuous composite reward needs a different likelihood (e.g., Gaussian) or a documented binarization.

---

## P46 — Analysis of Thompson Sampling (Agrawal & Goyal, COLT 2012)

- **File:** `papers/08-bandit-personalization/P46.pdf` (26 pp.). Read p. 1 (abstract).
- **Result (THEORY):** first proof that Thompson sampling achieves logarithmic expected regret for the stochastic multi-armed bandit, e.g., O(ln T/Δ + 1/Δ³) for two arms (PDF p. 1).
- **HaptiGraph implications (HYPOTHESIS):** the bound depends on the gap Δ between arm means. If haptic presets produce similar comprehension (small Δ, as P07 and P10 suggest is plausible), a bandit needs **many** plays to identify the best arm. A pilot can estimate Δ, but it cannot exploit it.

---

## Synthesis for HaptiGraph (HYPOTHESIS, derived from P42–P46 together)

1. Use the pilot to **validate the reward signal and logging**, not to demonstrate personalization.
2. Reward must be bounded, defined before data collection, computed from **non-synthetic** user outcomes, and logged with the arm, propensity, context and timestamp.
3. Practice effects make rewards non-stationary. Counterbalance the order of presets, or include a practice block before the bandit starts.
4. Any claim that the adaptive condition beats the fixed condition requires a powered between-condition comparison, and the reviewed bandit papers cannot support it.
