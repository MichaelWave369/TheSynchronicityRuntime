# The Synchronicity Runtime

**Where Wonder Meets Discernment**  
Michael W. Hughes · First edition · v1.0

![Front cover of The Synchronicity Runtime](public/edition/The_Synchronicity_Runtime_v1_0_Front_Cover_Art.webp)

A grounded field guide for navigating meaningful coincidence with wonder, discernment, and receipts.

## Read the book

- [Digital reader (GitHub Pages)](https://michaelwave369.github.io/TheSynchronicityRuntime/)
- [Complete reader PDF (115 pages, with front and back cover)](public/edition/The_Synchronicity_Runtime_v1_0_Reader_Tagged.pdf)
- [Print interior PDF (113 pages, no covers)](public/edition/The_Synchronicity_Runtime_v1_0_Print_Interior_Tagged.pdf)
- [Editable manuscript archive](release/The_Synchronicity_Runtime_v1_0_Source.docx)
- [Front cover](public/edition/The_Synchronicity_Runtime_v1_0_Front_Cover_Art.webp) · [Back cover](public/edition/The_Synchronicity_Runtime_v1_0_Back_Cover_Art.webp)

The React reader provides a reflowable, searchable edition with chapter navigation, local bookmarks, reading position, adjustable type, light/dark themes, and direct links to the original PDF. It does not upload reading history or require an account. All five parts, 26 chapters, front and closing matter, appendices and 26 Runtime Principle callouts are included.

## About the release

The v1.0 manuscript is locked. The six supplied release originals are preserved byte-for-byte, with normalized filenames (the original manifest names the supplied WebP cover components as PNG; no art has been converted). See the [original release manifest](release/The_Synchronicity_Runtime_v1_0_Release_Manifest.txt), [verification record](release/VERIFICATION.md), and [SHA-256 checksums](release/SHA256SUMS).

This is a digital release and print-interior archive, **not a complete print-on-demand package**. ISBN is still a placeholder; a printer-specific spine/full-wrap cover and provider preflight remain outstanding. Tagged PDFs are not a claim of PDF/UA conformance.

## Run the reader locally

Requires Node.js 20.19+ or 22.12+ (Vite 7).

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

The production build is checked into `docs/` so GitHub Pages can publish it directly (Settings → Pages → Deploy from a branch → `main` / `docs`). All paths are relative and support project-site hosting.

The source text is extracted deterministically from the original DOCX in document order, preserving all nonempty manuscript paragraphs and callout contents; the printed table of contents is represented by the interactive navigation. To regenerate the data, install python-docx and run `python scripts/extract-book.py`. The PDF is the authoritative fixed-layout edition.

## Rights

© 2026 Michael W. Hughes. All rights reserved for the book, artwork and embedded manuscript. The existing MIT license is limited to the reader software. See [CONTENT_RIGHTS.md](CONTENT_RIGHTS.md).

### Browser smoke test

With the built site served locally (for example, `python -m http.server 8765 -d docs`), install Playwright for Python and Chromium, then run `python scripts/browser-smoke.py`. Set `READER_URL` to the server URL or `CHROMIUM_EXECUTABLE` to a locally installed Chromium binary if needed.
