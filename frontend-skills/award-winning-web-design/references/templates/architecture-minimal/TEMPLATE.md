# Template — Architecture · Museum Minimal

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** architecture / design studio portfolio (demo: "Atelier Skarn", a fictional practice working between Oslo and Zürich).
**Aesthetic direction:** Museum Minimal — see `../../aesthetic-directions.md`. Near-white paper, warm ink, one warm grey (all plate tints derive from it via `color-mix`), hairline rules, tiny mono labels, an oversized editorial name, and slow single-ease motion.
**Mechanisms stolen:** portfolio/studio thesis — content-first restraint, one coherent slow motion language, every effect earns its place; the signature move is the hand-drawn inline-SVG architectural "plate" (elevation/section drawings) that scales imperceptibly on hover. Deliberately avoids the generic dark-hero-with-image-grid portfolio default.

## What's in it
Fixed hairline header with live Oslo clock · skip link · kinetic hero (line-by-line reveal) with oversized offset name + coordinates + animated scroll cue · numbered "Selected work" section with six inline-SVG drawing plates (elevations & sections) on a 12-column asymmetric grid, each with stretched-link title + hover "View →" · "Studio" lead copy + tabular facts `<dl>` + three numbered principles · "Selected recognition" awards ledger with hover row-inset · footer/contact with oversized mailto + underline-wipe, four address/link columns, live copyright year.

## Craft floor (already met)
`prefers-reduced-motion: no-preference` gate on all reveals **plus** a universal reduced-motion reset · hidden reveal states exist only when `.js` is present (real no-JS/at-rest fallback) · `:focus-visible` rings · single `<h1>` · semantic landmarks (`header`/`main`/`section[aria-labelledby]`/`footer`) · `role="img"` + descriptive `aria-label` on every plate SVG · `aria-hidden` on decorative clock/cue · stretched-link focus handled · `100svh` hero · IntersectionObserver reveals with graceful fallback · `prefers-reduced-transparency` and `prefers-contrast: more` handling · responsive (680/820/880 breakpoints) · plate hover-scale gated behind `(hover:hover) and (pointer:fine)`.

## Design tokens
- **Palette:** `--paper:#FAF9F5` · `--plate:#F2EFE8` · `--ink:#191712` · `--ink2:#5F594B` · `--grey:#8B8271` (THE warm grey) · `--hair:rgba(25,23,18,.16)` — plate greys `--g1`…`--g5` are all `color-mix` tints/shades of the one `--grey`.
- **Type:** Inter Tight (display/body, weights 300/400/500) + IBM Plex Mono (labels/meta/numerals) — Google Fonts, with Helvetica Neue / ui-monospace fallbacks.
- **Signature CSS:** the one warm grey fanned into a plate scale via `--g1:color-mix(in oklch, var(--grey) 20%, var(--paper))` … `--g5:color-mix(in oklch, var(--grey) 55%, var(--ink))`; one ease everywhere `--ease:cubic-bezier(.19,1,.22,1)`; hairline rules `.rule{height:1px;background:var(--hair)}`; faint fractal-noise paper tooth via `body::after` + `mix-blend-mode:multiply`; slow line reveals `[data-line]{transform:scaleX(0)→scaleX(1)}` and `[data-reveal]{translateY(26px)→none}` staggered by `--d`.

## How to adapt (swap points)
1. **Brand:** replace "Atelier Skarn" wordmark + coordinates (`N 59.91°`), hero name/kicker/philosophy, studio copy, address columns, and `mailto:studio@atelierskarn.no` throughout; swap the Oslo `timeZone`/clock label for your city.
2. **Palette:** change the 6 `:root` base tokens — keep exactly one dominant paper + one ink + one grey, and let `--g1`…`--g5` keep deriving via `color-mix` so the plate greys stay a single family (that coherence is the whole look).
3. **Work / plates:** each `<article class="project project--*">` is self-contained; edit `data-*`-free `.p-idx`/`.p-title`/`.p-tags`/`.p-year`, and redraw the inline `<svg>` plate (or drop in your own image inside `.plate`) — keep the `role="img"` + descriptive `aria-label`. Add/remove projects by duplicating an article and changing the `project--full/right/left/half-a/half-b` span class.
4. **Vertical shift:** the shell (hairline header + clock / kinetic name hero / numbered sections / asymmetric plate grid / facts `<dl>` / principles / awards ledger / oversized-mailto footer) works for any restrained portfolio — design studio, photographer, furniture maker, editorial/agency — swap the drawing plates for image figures and rename "Selected work / Studio / Recognition" to fit.
5. **Keep it un-templated:** if the result could be any studio with a logo swap, change the signature move or a type/color decision (per the direction's "AI/template tell") — e.g. redraw the plates in your own hand, or shift the one grey to a warmer/cooler hue.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
