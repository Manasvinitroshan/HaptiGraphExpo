# HaptiGraph research library

All 46 original paper entries, eight categories, existing literature notes and Claude Code research instructions are included. See `research/paper-index.md` for publication links, direct PDF links, and corrections; `research/paper-index.csv` is the machine-readable manifest.

**No PDFs are included yet.** Public web research worked, but the download runtime could not retrieve binary files. 31 direct PDF URLs were identified, and remaining references have publication or repository links. The direct Stanford link for P07 failed in web retrieval; try its project page. Some author lists remain abbreviated; six entries have no confirmed DOI. The index does not assert that all full texts are free or that the original literature notes are accurate.

## Download on your Mac

Unzip the archive, open Terminal, and change into the extracted folder. Run:

```sh
python3 download_papers.py
```

The script uses Python's standard library, makes requests only to the indexed public PDF URLs, checks PDF signatures, and checks likely titles if `pdftotext` is installed (optional: `brew install poppler`). It does not bypass paywalls or log in to sites. It saves successful files in the existing category folders using P01–P46 IDs and updates `research/paper-index.csv` plus `research/download-report.csv`. Review all downloaded PDFs for the correct publication/version; a preliminary title match is not conclusive. Use the publisher and university repository links for failures or manual retrieval through TAMU library.

After downloading, copy `research/` into your HaptiGraph repository and merge `CLAUDE.md` with existing instructions. Ask Claude Code to analyze only actual PDFs and distinguish them from your original notes. Do not use an index entry as evidence for paper findings. Keep copyrighted PDFs private and out of public version control.
