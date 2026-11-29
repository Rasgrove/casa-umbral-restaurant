# Template — Wellness · Organic Soft

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** wellness / skincare / supplement DTC brand (demo: "Solène", a small-batch botanical barrier-skincare brand).
**Aesthetic direction:** Organic Blob / Goo — see `../../aesthetic-directions.md` #7 (and `../../color-texture-atmosphere.md` §7 "Organic / Blobby"). Soft organic blob shapes, warm calming palette, generous negative space, gentle spring motion, rounded everything.
**Mechanisms stolen:** wellness/DTC thesis from `../../gallery-by-vertical.md` (product-first, one calm coherent motion language, every animation lowers friction rather than shouting); the signature move is **organic blob masks + gentle spring reveals**, deliberately avoiding the flat "pastel gradient + centered sans" wellness default. Grain overlay from `../../color-texture-atmosphere.md` "ship a grain layer" law.

## What's in it
Fixed blur-on-scroll header · cart with live count + spring bump + aria-live toast · calm 100svh hero (product SVG bottle nested in an organic blob mask, three breathing background blobs, floating spec tags, word-em headline) · botanical marquee · benefits row (4 blob-icon cards) · ingredients section with a gooey SVG-metaball cluster (`feGaussianBlur` + `feColorMatrix` goo filter) and a 4-item botanical list with % chips · sticky routine/steps block with a scroll-synced changing step number · testimonial cards (rotate-on-hover) · bundle CTA (add-to-cart, price + save badge, 3-product SVG) · footer with newsletter (validated, aria-live status) + link columns + socials · custom cursor (desktop) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + per-effect fallbacks (`.reveal` defaults to visible, blobs/bob/marquee/drip all gated) · `prefers-reduced-transparency` (glass header → solid) · `prefers-contrast: more` (grain off, darker body text) · `:focus-visible` rings · single `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`) · aria-live cart toast + newsletter status · `100svh` hero · IntersectionObserver spring reveals + step-number sync · responsive (940/560 breakpoints: nav collapses to overlay, grids reflow to 2→1 col) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · all imagery inline SVG/CSS/gradients, no external assets, no CDN JS.

## Design tokens
- **Palette:** `--cream:#f6efe4` · `--cream-2:#fbf7f0` · `--sand:#e8dcc6` · `--sand-deep:#d9c7a8` · `--sage:#8a9a7b` · `--sage-deep:#5f6f52` · `--clay:#c17a5f` · `--clay-soft:#e0a98f` · `--blush:#eac5b4` · `--ink:#39352d` · `--ink-soft:#6a6355`
- **Type:** Fraunces (soft humanist serif — display/headlines, italic emphasis) + Nunito Sans (rounded body/UI) — Google Fonts, with `ui-serif`/`Georgia` and `system-ui`/`-apple-system` fallbacks.
- **Signature CSS:** breathing blob via animated 8-value radius `border-radius:38% 62% 63% 37% / 41% 44% 56% 59%` → keyframe to `62% 38% 41% 59% / 55% 62% 38% 45%`; gooey metaballs via `filter:url(#goo)` (`feGaussianBlur stdDeviation=7` + `feColorMatrix … 0 0 0 20 -9`); spring easing `--spring:cubic-bezier(.34,1.42,.5,1)` on every reveal/hover; product bottles masked inside organic `<path>` blobs.

## How to adapt (swap points)
1. **Brand:** replace "Solène" logo/mark/name, hero headline (`.word`/`em` split), product names, the three inline `<svg>` bottles (hero serum, bundle trio), testimonials, ingredient names, footer copy.
2. **Palette:** change the `:root` tokens — keep 1 dominant warm neutral (`--cream`) + a calm hue (`--sage`) + one warm accent (`--clay`); verify body text (`--ink` / `--ink-soft`) stays ≥4.5:1 on cream (pastels fail contrast fast — the `prefers-contrast` block darkens `--ink-soft` as a safety net).
3. **Ingredients / benefits:** each `.ing` and `.benefit` is self-contained; duplicate/remove and adjust the swatch gradient, `<h3>`, blurb, and `.pct` / blob-icon SVG. The gooey metaball cluster scales by editing circle `cx/cy/r` inside the two `filter="url(#goo)"` groups.
4. **Vertical shift:** the shell (header/marquee/hero/benefits/ingredients/sticky-steps/quotes/bundle/newsletter-footer) works for any calm consumables brand (supplements, teas, candles, baby care) — swap the "ingredients %" list for the relevant spec (dose, burn time, fabric) and the 3-step ritual for the relevant flow.
5. **Keep it un-templated:** if the result could be any wellness brand with a logo swap, change the signature move (blob-mask shape, goo cluster) or a type/color decision — per the direction's "AI/template tell" (evenly-spaced symmetric blobs with no grain read as generated; keep placement asymmetric and the grain on).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
