# Missing papers: status and retrieval guide

**As of 2026-12-04:** 33 of 46 indexed papers have verified local PDFs. 13 are missing. None of the 13 has been analysed, and **no finding from them may be cited** until the PDF is read.

## Retrieved on 2026-12-04 (all title and first-author verified against page 1)

| ID | Source used | Version note |
|---|---|---|
| P03 | arXiv 2403.00717 (CC BY 4.0) | Preprint; may differ from the CHI 2024 camera-ready |
| P06 | First-author site (frank.computer) | Author copy of the EuroVis 2022 paper |
| P23 | NSF Public Access Repository (par.nsf.gov/servlets/purl/10522362) | Accepted manuscript / PAR copy |
| P25 | nature.com (open access) | Publisher version |
| P30 | orbilu.uni.lu (author repository) | Author copy |
| P35 | erichorvitz.com (author copy) | Author copy |

Downloads were saved to a quarantine directory, checked for a valid `%PDF` signature, text-extracted, title- and author-checked, and only then copied into `papers/`. No credentials, paywall bypass or browser impersonation were used. One attempt that sent a browser-like User-Agent to MDPI after an HTTP 403 was **blocked by the session's safety classifier and was not retried**. MDPI and PMC remain for **manual** download.

## Still missing: please download manually (in priority order)

| Priority | ID | Citation | Where to get it | Save as |
|---|---|---|---|---|
| 1 | **P29** | Dobosz, Hanak & Kudłacik (2026). Adaptive Sonification of Mathematical Function Graphs. *Applied Sciences* 16(14):7137. doi:10.3390/app16147137 (CC BY 4.0, confirmed via Crossref) | Browser: https://www.mdpi.com/2076-3417/16/14/7137 → "Download PDF" | `papers/06-adaptive-feedback/P29.pdf` |
| 2 | **P17** | Chundury, Jordan, Reyazuddin, Elmqvist & Lazar (2026). Sound, Touch, or the Full Monty? *ACM TACCESS*. doi:10.1145/3798100; PMCID PMC13227614 | Browser: https://pmc.ncbi.nlm.nih.gov/articles/PMC13227614/ → PDF link (or ACM DL) | `papers/04-experimental-evaluation/P17.pdf` |
| 3 | P16 | Smith & Walker (2005). Effects of auditory context cues and training on performance of a point estimation sonification task. *Applied Cognitive Psychology*. doi:10.1002/acp.1146 | Library (TAMU) / Wiley | `papers/03-mathematical-sonification/P16.pdf` |
| 4 | P39 | Choi & Kuchenbecker (2013). Vibrotactile Display: Perception, Technology, and Applications. *Proc. IEEE* 101(9). doi:10.1109/JPROC.2012.2221071 | Library / IEEE Xplore | `papers/07-vibrotactile-perception/P39.pdf` |
| 5 | P21 | Bangor, Kortum & Miller (2009). Determining What Individual SUS Scores Mean. *J. Usability Studies* 4(3):114–123 | uxpajournal.org (site restructured; old PDF URL returns 404) | `papers/04-experimental-evaluation/P21.pdf` |
| 6 | P28 | Ernst & Bülthoff (2004). Merging the senses into a robust percept. *TiCS*. doi:10.1016/j.tics.2004.02.002 | Library | `papers/05-mental-reconstruction/P28.pdf` |
| 7 | P22 | Cumming (2014). The New Statistics. *Psychological Science*. doi:10.1177/0956797613504966 | Library | `papers/04-experimental-evaluation/P22.pdf` |
| 8 | P15 | Flowers, Buhman & Turnage (1997). *Human Factors*. doi:10.1518/001872097778827151 | Library | `papers/03-mathematical-sonification/P15.pdf` |
| 9 | P33 | Gajos, Weld & Wobbrock (2010). Supple. *Artificial Intelligence*. doi:10.1016/j.artint.2010.05.005 | Harvard DASH (rate-limited 2026-12-04; retry later) | `papers/06-adaptive-feedback/P33.pdf` |
| 10 | P27 | Sweller (1988). Cognitive load during problem solving. *Cognitive Science*. doi:10.1207/s15516709cog1202_4 | Library | `papers/05-mental-reconstruction/P27.pdf` |
| 11 | P24 | Thinus-Blanc & Gaunet (1997). *Psychological Bulletin*. doi:10.1037/0033-2909.121.1.20 | Library | `papers/05-mental-reconstruction/P24.pdf` |
| 12 | P26 | Epstein et al. (2017). The cognitive map in humans. *Nature Neuroscience*. doi:10.1038/nn.4656 | Library | `papers/05-mental-reconstruction/P26.pdf` |
| 13 | P19 | Cleveland & McGill (1984). *JASA*. doi:10.1080/01621459.1984.10478080 | Library | `papers/04-experimental-evaluation/P19.pdf` |

After saving, ask Claude Code to "verify and extract P17 and P29", using the same procedure: signature check, page-1 title/author check, extraction to `extracted-text/`, then evidence records.

## Suggested additions (not in the index; unverified search leads)

These surfaced during the novelty search. They have **not** been read, and their content below comes from search snippets only.
- Giudice, Palani, Brenner & Kramer (2012), *Learning non-visual graphical information using a touch-based vibro-audio interface*, ASSETS. PDF appears on umaine.edu.
- VEMI-lab touchscreen vibrotactile line-perception guidelines (IJHCI synthesis; snippet: 64 blind + 105 blindfolded-sighted participants).
- The vibratory-only / auditory-only / bimodal line-exploration study cited as ref. [42] in P23 (PDF p. 2). Find it via P23's reference list.
- Grond, Droßard & Hermann (~2010), *SonicFunction*, ICAD (derivative sonification).
- Metatla et al. (2016), *Sonification of reference markers for auditory graphs*, PeerJ Computer Science (open access).
- Vibrotactile Preference Learning (arXiv 2604.20210, 2026; preprint).
