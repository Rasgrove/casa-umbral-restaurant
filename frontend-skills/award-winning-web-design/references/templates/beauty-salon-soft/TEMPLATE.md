# Template — Beauty Salon · Soft Luxe

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; all imagery is inline SVG/gradients).
**Vertical:** beauty salon / spa / aesthetics studio (demo: "AURELLE", a fictional beauty atelier for hair, skin and "quiet hours").
**Aesthetic direction:** Soft luxe pastel — blush/cream/petal with ONE rose-gold accent, elegant serif (Cormorant Garamond) + light sans (Jost), arched "framed botanical" plates, delicate reveals. Draws on `../../aesthetic-directions.md` #10 (Warm Paper Luxury: warm paper, grain, oldstyle numerals, quiet line reveals) and #7 (Organic: soft shapes as the anti-grid) — feminine without cliché: no script fonts, no lipstick-pink, no stock-photo glamour.
**Mechanisms stolen:** the price list is set like a fine menu (serif names, dotted leaders, small-caps durations, `oldstyle-nums` prices) — that typographic table IS the signature; arch/oval plates matted with an inner hairline ring read as framed prints; grain overlay from `../../color-texture-atmosphere.md` kills the "flat pastel template" look.

## What's in it
Sticky header (blur-on-scroll + reduced-transparency fallback) · 100svh hero with masked two-line headline, arch plate (magnolia line-art SVG) + drifting petals · italic serif marquee divider · services price list with accessible tabs (4 categories, roving tabindex + arrow keys, dotted-leader rows with hover shift) + booking-shortcut aside cards · 3 signature-ritual cards (staggered column, line-icon arch chips) · "the space" gallery of 4 illustrated plates (arch/rect/oval broken grid with captions) · team of 4 (stylised silhouette portraits in organic ovals that morph to arches on hover) · 3 offset testimonials with oversized quote marks · booking form (inline aria-live confirmation) + hours list with leaders + illustrated map plate · espresso-dark footer with giant watermark wordmark.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + per-effect fallbacks (reveals/marquee/petals gated behind `no-preference`; content never hidden without JS+motion) · `prefers-contrast` drops grain · `prefers-reduced-transparency` solid header · `:focus-visible` rings · single `<h1>` · semantic landmarks + skip link · `role="img"` + `aria-label` on meaningful SVGs, `aria-hidden` on decorative ones · `svh` hero · IntersectionObserver reveals · responsive mobile-first (860/920/960/1000 breakpoints) · fluid `clamp()` type scale with rem terms · no custom cursor (deliberate restraint for this direction).

## Design tokens
- **Palette:** `--cream:#FAF6F1` · `--milk:#FFFDFB` · `--blush:#F4E6E0` · `--petal:#EAD5CE` · `--rose:#B76E79` (large text/borders/fills only) · `--rose-deep:#9C5560` (small-text accent, ≥4.5:1 on cream) · `--ink:#41332E` · `--muted:#75605A`
- **Type:** Cormorant Garamond (display/serif voice, oldstyle numerals) + Jost (letter-spaced small-caps sans voice) — Google Fonts, Georgia/system fallbacks.
- **Signature CSS:** price row `display:flex` + `.price-leader{flex:1;border-bottom:1px dotted}` + `font-variant-numeric:oldstyle-nums`; arch plate `border-radius:12rem 12rem 1.4rem 1.4rem` with `::before` inner hairline "mat"; 4% SVG `feTurbulence` grain over everything.

## How to adapt (swap points)
1. **Brand:** replace "Aurelle" wordmark (header, hero eyebrow, footer watermark), hero headline/lede, address/phone/hours, team names/bios, testimonials, `<title>`/meta.
2. **Palette:** re-tune the 8 `:root` tokens — keep ONE metallic-ish accent in two strengths (`--rose` for large/decorative, `--rose-deep` for small text) or contrast fails; lavender/sage/champagne all work over the same cream base.
3. **Price list:** rows are self-contained `<li class="price-row">` — duplicate/edit name/duration/price; add or remove whole tab+panel pairs (keep `aria-controls`/`aria-labelledby` ids paired).
4. **Plates:** every illustration is an inline `<svg>` inside a `.plate` — swap the line-art paths for the new brand's motifs (or real photography via `<img>` in the same plate shells) while keeping the arch radius + inner mat ring.
5. **Vertical shift:** the shell (hero promise / menu-with-tabs / 3 signatures / space gallery / small team / voices / booking+hours) maps cleanly to any appointment business — dental spa, barber, wellness studio, boutique hotel spa; rename categories and swap the petal motif.
6. **Keep it un-templated:** the ownable moves are the menu typography, the matted arch plates, and the copy voice ("Leave lighter than you arrived", "slow Sundays") — if you neutralise the copy AND the plates, it collapses into a generic pastel theme; keep at least one.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
