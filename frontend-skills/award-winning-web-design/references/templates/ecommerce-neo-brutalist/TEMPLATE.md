# Template — E-commerce · Neo-Brutalist Pop

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** e-commerce / DTC product brand (demo: "CULT SAUCE", a small-batch hot-sauce brand).
**Aesthetic direction:** Neo-Brutalist Pop — see `../../aesthetic-directions.md` #4. Thick borders, hard zero-blur offset shadows, flat saturated color, oversized off-grid type, sticker rotations.
**Mechanisms stolen:** e-commerce thesis from `../../gallery-by-vertical.md` §1 (product-first, one coherent motion language, every animation reduces buy-flow friction); hard-shadow "snap" is the single signature move. Deliberately avoids the "Shopify-Dawn" default the vertical file warns about.

## What's in it
Preloader (counter + mask reveal) · sticky shrinking header · cart with live count + bump + aria-live toast · fire-marquee · kinetic hero (line reveal) with SVG bottle + rotated stickers · heat-index strip with animated meters · sticky "how it's made" 3-step with changing number · asymmetric bento shop grid (4 products, add-to-cart) · rotated testimonial cards · bundle CTA · newsletter + oversized-type footer · custom cursor (desktop) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` reset + per-effect fallbacks · `:focus-visible` rings · single `<h1>` · semantic landmarks · aria-live cart toast · `svh` hero · IntersectionObserver reveals · responsive (900/520 breakpoints) · custom cursor gated behind `(hover:hover) and (pointer:fine)`.

## Design tokens
- **Palette:** `--ink:#0a0a0a` · `--paper:#f3ecdd` · `--fire:#ff4d00` · `--blue:#2b3fff` · `--yellow:#ffcf00` · `--mint:#00e39a`
- **Type:** Archivo Black (display/logo) + Space Grotesk (body/UI) — Google Fonts, with Impact/system fallbacks.
- **Signature CSS:** `box-shadow: 8px 8px 0 var(--shadow)` + `border:3px solid` + hover `transform:translate(8px,8px); box-shadow:0 0 0`.

## How to adapt (swap points)
1. **Brand:** replace "CULT SAUCE" logo/name, hero copy, product names, prices, SVG bottle colors/labels, testimonials, footer.
2. **Palette:** change the 6 `:root` tokens — keep 1 dominant + 2 accents, high contrast for body text (Neo-Brutalism fails contrast if color-on-color).
3. **Products:** each `.card` is self-contained; duplicate/remove and adjust `data-name`, price, `.heatdots`, the inline `<svg class="bottle">`.
4. **Vertical shift:** the shell (header/marquee/hero/feature-strip/sticky-steps/grid/quotes/CTA/footer) works for any physical-product DTC brand (coffee, snacks, cosmetics, apparel) — swap the "heat index" strip for the relevant spec (roast level, size run, etc.).
5. **Keep it un-templated:** if the result could be any brand with a logo swap, change the signature move or a type/color decision (per the direction's "AI/template tell").

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
