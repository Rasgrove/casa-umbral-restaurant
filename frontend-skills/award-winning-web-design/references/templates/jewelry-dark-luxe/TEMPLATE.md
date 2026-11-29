# Template — Jewelry Atelier · Dark Luxe

**File:** `index.html` (single self-contained file, zero JS dependencies — vanilla JS + modern CSS; one Google Fonts `<link>` with real system fallbacks).
**Vertical:** fine jewellery / atelier boutique (demo: "Maison Vireaux", an invented independent Paris jewellery atelier, est. 1974).
**Aesthetic direction:** Dark Luxe / fashion editorial — see `../../aesthetic-directions.md` #10 (Warm Paper Luxury, **inverted onto a near-black canvas**) crossed with the restraint of #12 (Kinetic Type Lab). Near-black warm-tinted void, champagne/gold accents, bone text, a high-contrast display serif, slow elegant reveals, product-as-hero, lots of negative space.
**Mechanisms:** luxury/editorial thesis — one coherent slow-motion language, product rendered as hero, generous whitespace, gold used as *emissive* light not fill. The single signature move is **slow luxe reveals + gold hairline details on black**: line-mask headline that rises into place, section rules that "draw themselves" left-to-right (`scaleX` on a champagne gradient), and fade-rise sections — all gated behind `prefers-reduced-motion: no-preference` with the final visible state as the default. Deliberately avoids the banned cream + high-contrast-serif + terracotta luxury default (this is warm-*black* with champagne, no terracotta, serif+fine-sans not serif-only).

## What's in it
Fixed shrinking header (blur + gold hairline on scroll) · mobile overlay menu (animated burger, Esc to close) · full-`100svh` hero with an inline-SVG hero piece (octagon-bezel diamond pendant, gold-gradient facets, shimmer + sway loops) plus floating spec-pins, line-mask serif `<h1>`, gold-sheen italic word, explore-the-collection CTA and animated scroll cue · slow gold marquee strip (duplicated, `aria-hidden`) · collection grid of 6 pieces, each an inline SVG, with a refined hover (gold wash rises, corner ticks draw in, piece scales) · craftsmanship/story block (loupe SVG + guilloché ring texture + 3 numbered steps) · materials detail (4 metal/stone swatches on a raised panel) · by-appointment CTA with a validated email form (aria-live status) · footer with link columns and a giant outlined-serif wordmark · custom gold cursor (dot + lerped ring, grows over interactive targets) gated to desktop.

## Craft floor (met)
`prefers-reduced-motion` universal reset **plus** a real static fallback for every effect (reveals default to `opacity:1`, marquee/sway/shimmer/cursor all disabled — content never stuck at `opacity:0`) · `:focus-visible` champagne ring, no bare `outline:none` · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`) · skip-link · `aria-live` form status · hero SVG has `role="img"` + `<title>`, decorative SVGs `aria-hidden` · `100svh` hero · `IntersectionObserver` reveals with per-element `--d` stagger · responsive mobile-first (960 + 560 breakpoints: nav → overlay, hero stacks, 3-col grid → 2 → 1) · all imagery inline SVG/CSS/gradients (no external image URLs) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · fluid `clamp()` type scale (keeps `rem` term for zoom).

## Design tokens
- **Palette:** `--void:#0B0A08` (warm near-black) · `--coal:#131108` · `--umber:#1D1A12` · `--line:#3A3122` (gold-brown hairline) · `--gold:#C6A25A` (champagne, primary accent) · `--gold-2:#E8CF95` (light specular gold) · `--brass:#9C7C3E` · `--bone:#EDE7D8` (primary text) · `--stone:#9B927E` (muted meta)
- **Type:** Fraunces (high-contrast display serif — headlines, brand, italics) + Jost (fine geometric sans — body/UI/labels) — Google Fonts, with `Georgia`/`Times New Roman` and `system-ui`/`Segoe UI` fallbacks.
- **Signature CSS:** the drawing gold hairline —
  ```css
  .rule-draw::after{content:"";position:absolute;inset:0;
    background:linear-gradient(90deg,transparent,var(--gold) 12%,var(--gold) 88%,transparent);
    transform:scaleX(0);transform-origin:left;transition:transform 1.4s var(--ease);}
  .rule-draw.in::after{transform:scaleX(1);}
  ```
  and the line-mask reveal (`overflow:hidden` clip + `translateY(102%)` → `0`), both driven by a shared `--ease:cubic-bezier(.19,1,.22,1)`.

## How to adapt (swap points)
1. **Brand:** replace "Maison·Vireaux" wordmark (header, mobile menu, footer, giant footer wordmark), hero eyebrow/headline/lede, atelier story (address, year, copy), and the `<title>`/meta description with your own invented names.
2. **Palette:** retune the `:root` tokens — keep the recipe of **1 warm near-black + 2 gold tones (base `--gold` + highlight `--gold-2`) + bone text**; verify body/meta text still hits WCAG AA against `--void` and against the darkest part of the hero bloom. Swap gold→silver by shifting the gradient stops in `#goldGrad`/`#chainGrad` and the `--gold*` tokens toward cool greys.
3. **Pieces:** each `.piece` is self-contained — duplicate/remove and edit its inline `<svg>`, `.piece-name`, `.piece-mat` and `.piece-price`; adjust `01 — 06` in `.section-num`. The hero piece SVG (`.hero-piece`) is a separate, larger drawing — reshape the bezel polygon and facet lines for a different silhouette (ring, earring, cuff).
4. **Materials:** the 4 `.mat` cards map metal/stone to a CSS-gradient `.swatch` (`.sw-gold/.sw-rose/.sw-plat/.sw-onyx`); rename and recolour for your stock.
5. **Vertical shift:** the shell (shrinking header / hero-with-SVG-hero / marquee / refined-hover grid / story block / spec-detail strip / appointment CTA / footer) works for any slow-luxury, product-as-hero boutique — watches, perfume, couture, rare spirits, bespoke furniture. Swap the "Materials" strip for the relevant spec (movement/complication, notes/concentration, cloth/weave) and the appointment form copy accordingly.
6. **Keep it un-templated:** if a logo swap would make it "any dark luxury site," change the signature — e.g. reshape the hero-piece silhouette, or change the reveal (line-mask vs. clip-path wipe) — per the direction's AI/template tell (evenly-spaced symmetry + no grain reads as generated; the warm vignette + faint grain are load-bearing here).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
