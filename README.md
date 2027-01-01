# Batch File Renamer – Free Demo (preview only)

Browser-based batch renamer preview. Static HTML/CSS/JS, no backend, works on GitHub Pages. Files are never uploaded or read; only their names are used.

**[Buy the full version](https://tpt12.gumroad.com/l/batch-file-renamer)** <!-- placeholder: fill in when the listing exists; also BUY_URL in app.js -->

## What the demo does
- Choose files or a whole folder (or load sample names)
- Rules, applied in order: find/replace (plain or regex, optional match case), case change (lower, UPPER, Title, kebab, snake), numbering (start, step, digits, separator, at start or end), prefix/suffix, keep-extension toggle
- Live table: old name → new name, with warnings for duplicate results, clashes with files that are not renamed, empty or invalid names (illegal characters, reserved names, trailing dot/space, too long) and bad regex

## Demo limits
- **Preview only.** It does not rename anything on disk; browsers cannot do that without extra permissions.
- No saved rules.
- "Apply renames" and "Saved rules" show an upsell popup.

## Full version
Applies renames to your files and saves reusable rule sets.

## Run
Open `index.html` in a browser, or `python -m http.server` and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.
