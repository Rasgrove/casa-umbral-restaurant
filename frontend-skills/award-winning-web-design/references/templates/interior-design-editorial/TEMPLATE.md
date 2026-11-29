# Template — Interior Design · Warm Editorial

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts link with system fallbacks; all imagery inline SVG/CSS/gradients).
**Vertical:** interior design studio / atelier (demo: "Malva & Oak", a warm-editorial interior atelier working in Lisbon & Copenhagen).
**Aesthetic direction:** Warm Editorial — adapted from `../../aesthetic-directions.md` #10 (Warm Paper Luxury). Warm neutrals with an **ochre / olive / walnut** accent triad (deliberately NOT the banned cream + terracotta default), serif display (Fraunces), magazine pacing, large room plates. Texture per `../../color-texture-atmosphere.md` (multiply grain overlay).
**Mechanisms stolen:** editorial luxury from #10 (flipped serif-display/sans-body roles, drop of light, oldstyle numerals, quiet line-mask reveals); the single signature move is the **alternating editorial project layout** — plate/caption sides swap every row with sticky magazine rhythm.

## What's in it
Line-mask hero reveal (100svh) with philosophy line + inline-SVG room plate & caption · sticky shrinking blurred header · scrolling material-services marquee · selected-work section of **alternating large room plates + captions** (each a hand-built inline SVG interior, tags, view-project link) · dark walnut services/process 3-step (roman-numeral studio method) · materials/moodboard swatch strip (6 gradient material chips with captions) · press/awards grid + client pull-quote · warm dark inquiry footer (mailto CTA, studios, links) · custom cursor (desktop) with view/lift states · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` reset + per-effect fallbacks (reveals reset to visible, line-masks snap, marquee/cursor off) · `:focus-visible` rings · exactly one `<h1>` (`aria-label` on the split hero headline) · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`) · skip link · every inline-SVG plate carries `role="img"` + descriptive `aria-label`, decorative SVG interiors marked `aria-hidden` · `svh` hero · IntersectionObserver reveals with non-JS fallback · responsive (1000/640 breakpoints, mobile-first fluid `clamp()` type) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · `Escape`/focus-managed overlay menu.

## Design tokens
- **Palette:** `--paper:#efe7d8` · `--paper-2:#e7ddc9` · `--plaster:#f6f0e4` · `--ink:#241d16` (walnut ink) · `--ochre:#b8863b` / `--ochre-deep:#8f6626` · `--olive:#5c6043` / `--olive-deep:#42462f` · `--walnut:#5a3f2c` / `--walnut-deep:#3d2a1c`. Warm-neutral base, ochre/olive/walnut accents — no terracotta, no high-contrast didone.
- **Type:** Fraunces (display/headings, italic accents, `opsz`, oldstyle numerals) + Inter (body/UI/labels) — Google Fonts, with Georgia/system fallbacks. The *flipped* serif-display / sans-body pairing is what reads as magazine.
- **Signature CSS:** `.project{grid-template-columns:1fr 1fr}` + `.project:nth-child(even) .p-media{order:2}` (alternating plate side) · line-mask reveal (`.lmask>span{transform:translateY(105%)}` → `.loaded` releases) · grain via `body::after` `feTurbulence` at `.05` `mix-blend-mode:multiply`.

## How to adapt (swap points)
1. **Brand:** replace "Malva & Oak" logo/mark, hero philosophy line, `--hero-title` `aria-label`, project names/locations/copy, studio steps, award names, footer email & studios.
2. **Palette:** re-tune the `:root` tokens — keep the warm-neutral base + a 3-hue accent triad; if you move off ochre/olive/walnut, keep the accents *warm* (this direction dies if cooled). Grain + oldstyle numerals are load-bearing, not the exact hex.
3. **Projects:** each `.project` is self-contained — duplicate/remove rows and the alternating `nth-child(even)` swap keeps working automatically. Rebuild the inline `<figure class="plate">` SVG per room and update its `aria-label`, `.p-index`, `h3`, `.p-loc`, `.p-tags`.
4. **Vertical shift:** the shell (hero plate / marquee / alternating plates / dark process / material strip / press / inquiry footer) fits any craft-portfolio studio — architecture, landscape, ceramics, furniture, atelier fashion. Swap the "materials/moodboard" strip for the relevant spec (finishes, plant palette, glaze library, fabric run).
5. **Keep it un-templated:** if it could be any studio with a logo swap, change the signature (alternating layout rhythm) or a type/color decision — per the direction's "AI/template tell", asymmetric weighting + grain + warm accent are what keep it from reading generated.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
