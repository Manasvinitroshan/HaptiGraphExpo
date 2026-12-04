# HaptiGraph research folder: index and status

**Last updated:** 2026-12-04 (Claude Code sessions: research audit, then development on `dev/pilot-readiness`). Start here in future sessions.

## Status at a glance

- **PDFs:** 33 of 46 verified locally (27 supplied + 6 retrieved). 13 missing, of which **P17 and P29 are critical**: download them manually (`missing-papers.md`).
- **Evidence:** all 33 available PDFs analysed → `evidence-matrix.md` and `evidence-records/`.
- **Development (branch `dev/pilot-readiness`):** the six code-level blockers are fixed and covered by 163 passing tests → `implementation-status.md`. **Not pilot-ready:** physical-device validation (`device-testing-checklist.md`) and institutional approval are outstanding.
- **Decisions:** approvals reviewed and uncovered items flagged → `design-decisions.md`.
- **Protocol:** draft, not approved → `experimental-protocol.md`.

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
| `implementation-status.md` | What is fixed in code, test evidence, what remains unverified, open items |
| `device-testing-checklist.md` | Physical-device checks for iOS/Android incl. VoiceOver and TalkBack (not yet run) |
| `design-decisions.md` | Decision log: approval coverage, implemented / not covered / needs review |
| `experimental-protocol.md` | Draft pilot protocol |
| `literature-review.md` | Original user notes. **Not a verified source.** |

## Rules carried forward (from `CLAUDE.md`)

- Cite findings only from read PDFs, with page numbers. Keep empirical findings, author claims and HaptiGraph hypotheses distinct.
- Do not claim personalization benefits from synthetic rewards or few trials.
- Obtain approval before significant code changes. Test incrementally, and report only tests that were actually run.
