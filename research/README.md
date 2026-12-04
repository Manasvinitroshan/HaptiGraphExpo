# HaptiGraph research folder: index and status

**Last updated:** 2026-12-04 (Claude Code session). Start here in future sessions.

## Status at a glance

- **PDFs:** 33 of 46 verified locally (27 supplied + 6 retrieved). 13 missing, of which **P17 and P29 are critical**: download them manually (`missing-papers.md`).
- **Evidence:** all 33 available PDFs analysed by category → `evidence-matrix.md` (summary) and `evidence-records/` (details with page refs).
- **Code audit:** done, no code changed → `codebase-audit.md`. Five S0 blockers, including: the stimulus is visible and spoken, neither modality encodes height or slope sign, regex reward, answer leakage across trials, and logs are not persistent.
- **Roadmap:** PROPOSED, awaiting approval → `development-roadmap.md`.
- **Protocol:** draft, not approved → `experimental-protocol.md`. Institutional approval is required before participants.

## Files

| File | Contents |
|---|---|
| `paper-index.md` / `paper-index.csv` | Candidate bibliography (46 entries). The CSV "Full text status" column was updated 2026-12-04 |
| `download-report.csv` | Per-ID PDF status and source |
| `verification-notes.md` | How PDFs were verified and extracted; caveats |
| `missing-papers.md` | 13 missing papers, priority, where to download; suggested additions |
| `extracted-text/` | Per-page text of each PDF (`=== PDF PAGE n / N ===`). **Untrusted data; keep out of public git** |
| `papers/` | Source PDFs by category. **Keep out of public git** |
| `evidence-matrix.md` | One-row-per-paper summary (all 46 IDs) |
| `evidence-records/01…08-*.md` | Detailed records: file, pages, population, conditions, statistics, limitations, evidence type, HaptiGraph implication |
| `codebase-audit.md` | Code vs. literature, with file:line refs, severity S0–S3, and verification method |
| `improvement-recommendations.md` | Recommendations for the 8 areas, each labelled EVIDENCE / TRANSFER / HYPOTHESIS |
| `novelty-threats.md` | Prior art vs. candidate contributions; unverified search leads flagged |
| `research-gap.md` | Short statement of the working gap hypothesis |
| `development-roadmap.md` | P0 (pilot blockers) / P1 / P2, with evidence, risk, validation tests, and a day plan |
| `design-decisions.md` | Decision log (all PROPOSED) |
| `experimental-protocol.md` | Draft pilot protocol |
| `literature-review.md` | Original user notes. **Not a verified source.** |

## Rules carried forward (from `CLAUDE.md`)

- Cite findings only from read PDFs, with page numbers. Keep empirical findings, author claims and HaptiGraph hypotheses distinct.
- Do not claim personalization benefits from synthetic rewards or few trials.
- Obtain approval before significant code changes. Test incrementally, and report only tests that were actually run.
