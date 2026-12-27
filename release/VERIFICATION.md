# v1.0 release verification

Verification date: December 27, 2026. No manuscript or art changes.

| Check | Result |
| --- | --- |
| Reader / print interior | 115 / 113 pages, respectively |
| All PDF pages | 432 × 648 pt (6 × 9 in) |
| Metadata | Title, author, subject, keywords agree with release manifest |
| PDF tagging | Both report Tagged: yes; encryption and JavaScript absent |
| Interior text parity | All 113 print pages equal the digital reader's interior pages in order |
| Interior render parity | All 113 interior pages rendered pixel-identically at 72 dpi (PyMuPDF) |
| Manuscript extraction | All 1,185 nonempty, non-TOC paragraphs and callout paragraphs extracted in exact source order; 45 navigable sections, 5 parts, 26 chapters, 26 callouts |
| PDF vs DOCX token comparison | 19,467 source tokens; PDF differs only by seven page-number tokens in text extraction |
| Visual review | All 115 pages rendered in a contact sheet; cover, title, TOC, part separators, text blocks and end matter present |
| File integrity | SHA-256 hashes in SHA256SUMS recorded from supplied originals |
| Original filenames | Reader PDF normalized to manifest name; DOCX/print PDF/manifest removed duplicate-download suffixes; cover files retained as supplied WebP, rather than mislabeled PNG |
| Copyright | Original copyright, AI-assistance disclosure and ISBN placeholder retained |

## Remaining gates

- No independent editorial, factual, legal or bibliographic audit was performed. This is a release-structure and fidelity check, not a claim that every assertion in the book is validated.
- No external PDF/UA conformance validator or print provider preflight was run.
- ISBN is a placeholder. Separate printer-specific full-wrap cover, spine, bleed and provider checks are needed for print distribution.
- The reader reflows content rather than reproducing fixed page layout; the PDF is the authoritative pagination and visual edition.
- The release manifest's generation date is June 23, 2026; repository verification is December 27, 2026.

## Reader implementation checks

- Production Vite build completed successfully.
- All three Node tests passed (edition structure, original SHA-256 verification, and static asset parity).
- Chromium desktop (1440 × 920) and mobile (390 × 844) interactive smoke tests passed: cover toggle, contents navigation, full-text search, bookmarking, persistent scroll position, type controls, light/dark themes, PDF chapter deep links, and mobile horizontal overflow check.
- Desktop landing page and reading view and mobile landing page and reading view were visually inspected after the responsive-navigation correction.
