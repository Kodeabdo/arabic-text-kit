# Changelog

## 0.2.1

- Fix: `numberToArabicWords` writes hundreds of thousands and millions correctly. 200,000 is now «مئتا ألف» (was «مئتان ألف»), and 102,000 is «مائة ألف وألفان» (was «مائة واثنان ألف»).

## 0.2.0

- New: `numberToArabicWords(n)` writes whole numbers in Arabic words, up to 999,999,999 (١٢٣ → مائة وثلاثة وعشرون).
- New: works in the browser as `window.ArabicTextKit`, with no build step.
- New: live demo page in `docs/`.
- New: tests run automatically on Node 20 and 22.

## 0.1.0

- First release: normalization, tashkeel and tatweel removal, digit conversion, text direction, slugs, Arabic-aware search and reading time.
