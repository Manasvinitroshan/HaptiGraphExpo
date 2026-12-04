# Verification notes

## 2026-12-04: PDF verification and extraction (Claude Code session)

- **27 supplied PDFs verified.** Each file starts with a valid `%PDF` signature, has an extractable text layer (no OCR needed), and its page-1 text matches the index's verified title (word overlap 1.00 for 25 files) and first-author surname. P20 (0.80: "N A S A - T L X" is letter-spaced) and P44 (0.60: a ligature merges "Payoff Functions") were confirmed by reading page 1.
- **6 additional PDFs retrieved** from legitimate open sources and verified the same way: P03, P06, P23, P25, P30, P35 (sources in `missing-papers.md`). Version caveats: P03 is an arXiv preprint; P06, P30 and P35 are author copies; P23 is an NSF PAR copy.
- **13 papers remain missing:** P15, P16, P17, P19, P21, P22, P24, P26, P27, P28, P29, P33, P39. Details in `missing-papers.md`. `paper-index.csv` "Full text status" and `download-report.csv` were updated accordingly.
- **Extraction:** PyMuPDF `get_text("text")` per page → `extracted-text/<ID>.txt` with `=== PDF PAGE n / N ===` markers. Glasgow ePrints copies (P08, P10, P11, P12, P36, P37, P38) include a repository cover page at PDF p. 1. P20's text layer is OCR of a scan and is noisy.
- **Quotations and statistics** in `evidence-records/` were copied from extracted text. Figures and tables rendered as images were not readable and are flagged where relevant.
- **Copyright/privacy:** `research/papers/` and `research/extracted-text/` are not gitignored, and the repository has a public GitHub remote. Add them to `.gitignore` before committing (roadmap P0-10).

## Earlier notes (retained)

- All 46 titles matched to publication or author records, with two corrections: P12 publication year 2001 (workshop 2000), and P40 title Perceptual Design of Haptic Icons.
- Several sources provide only abbreviated author lists in the index. Use publisher citation exports to finalize authors.
- Do not infer that an unavailable open PDF is paywalled. Use the TAMU library for remaining access.
- The original literature review (`literature-review.md`) is user notes, not a verified source. Where cross-checked (P01, P07), its claims matched the PDFs.
