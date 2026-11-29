# Template — Photography Agency · Duotone

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; all imagery is inline SVG/CSS/gradients, no external image URLs).
**Vertical:** photography studio / creative agency (demo: "HALIDE & SONS", a stills-and-motion studio for fashion, music and cultural brands).
**Aesthetic direction:** Duotone — see `../../aesthetic-directions.md` #6 and `../../color-texture-atmosphere.md` §6. Bold two-tone image treatment via CSS blend modes over a duotone pair, high-contrast grotesque + mono type, graphic and punchy.
**Mechanisms stolen:** pure-CSS duotone (grayscale image + one Screen layer for shadows + one Multiply layer for highlights) from the color-texture file §6; the single signature move is the **hue-swap on hover** — `@property`-typed custom props let the two duotone colors *tween* when a plate flips. Deliberately avoids the muddy "grayscale + hue-rotate sepia" shortcut and the ghoulish-skin trap by driving the map from real black/white tonal range in the SVGs.

## What's in it
Sticky header that flips light→ink text as it leaves the dark hero · duotone hero plate (inline SVG portrait treated two-tone) with a line-masked kinetic `<h1>` · auto marquee strip · 12-col work grid of 5 duotone plates, each `.flip`ping its two hues on hover (with a slow scale-in + reveal arrow) · ink-background approach/services block (3 service cells + tag pills) · electric stat row · clients row + awards cards · full-bleed contact CTA over a duotone crowd plate · wordmark footer with 3 link columns · inline `feTurbulence` grain overlay · custom cursor (desktop) · mobile overlay menu.

## Craft floor (already met)
Universal `prefers-reduced-motion` reset **plus** a real fallback for every effect (all `opacity:0`/`translateY` hidden states are gated behind `@media (prefers-reduced-motion: no-preference)`, so reduced-motion users and no-JS crawlers get content fully visible — verified) · `.reveal` defaults to `opacity:1` (JS adds `.js` before hiding, so content is never stranded) · single `<h1>` · semantic landmarks (`header`/`nav`/`main`/`footer`) · `:focus-visible` rings · skip-link · `aria-label` on every meaningful SVG plate, decorative plates `aria-hidden` · mobile menu with `aria-expanded` + Escape-to-close + scroll-lock · `100svh` hero · IntersectionObserver reveals · responsive (900/560 breakpoints: nav collapses to overlay, work grid reflows 6→12 col) · custom cursor gated behind `(hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)` · also honors `prefers-reduced-transparency` (frosted header → solid) and `prefers-contrast: more` (grain off, plate scrim darker). No console errors.

## Design tokens
- **Palette (duotone pair on paper):** `--ink:#0b1020` (deep blue-black) · `--electric:#2effc2` (electric mint) · `--electric-2:#5b8cff` (secondary accent / focus ring) · `--paper:#f2efe6` (warm paper) · `--paper-2:#e5e0d1` (paper shade) · `--ink-2:#131a30` (raised ink surface).
- **Type:** Archivo (500–900, display/body — the bold grotesque) + Space Mono (400/700, labels, indices, captions) — Google Fonts, with `Helvetica Neue`/Arial and `SFMono-Regular`/ui-monospace system fallbacks.
- **Signature CSS — the duotone plate + hover flip:**
```css
@property --duo-dark  { syntax:'<color>'; inherits:true; initial-value:#0b1020; }
@property --duo-light { syntax:'<color>'; inherits:true; initial-value:#2effc2; }
.duo{ position:relative; overflow:hidden; isolation:isolate; background:var(--duo-dark);
  transition:--duo-dark .55s var(--ease),--duo-light .55s var(--ease); }
.duo > svg{ filter:grayscale(1) contrast(1.6) brightness(1.06); }   /* full tonal range */
.duo::before{ content:""; position:absolute; inset:0; background:var(--duo-dark);  mix-blend-mode:screen; }   /* shadows → ink */
.duo::after { content:""; position:absolute; inset:0; background:var(--duo-light); mix-blend-mode:multiply; } /* highlights → electric */
@media (hover:hover) and (pointer:fine){
  .duo.flip:hover{ --duo-dark:var(--electric); --duo-light:var(--ink); } /* the flip: @property tweens both hues */
}
```

## How to adapt (swap points)
1. **Brand:** replace "HALIDE & SONS" logo/mark/wordmark, hero statement ("We shoot in two tones, one voice."), project names + tags, service copy, client names, award rows, contact details, footer.
2. **Palette:** change the duotone pair — set `--ink` (the dark) and `--electric` (the bright) plus the two `@property` `initial-value`s to match. Keep them **high-contrast and complementary in lightness** (one very dark, one very bright) or the two-tone map collapses. Update `--electric-2` (focus ring) to stay ≥3:1 on paper.
3. **Plates:** each `.work` is a self-contained `<a>` wrapping a `.duo.flip` with an inline grayscale `<svg>`. Duplicate/remove; swap the `<svg>` art, `.idx`, `<h3>`, and `.tag`. **Give every SVG real blacks (#0a–#15) and whites (#f0–#f6)** so the duotone has range — mid-gray-only art washes out. Swap real photos in by replacing the `<svg>` with an `<img>` (keep `filter:grayscale(1) contrast(1.6)` on it) — the ::before/::after blend layers do the rest; preview skin tones (the direction's ghoulish-face pitfall).
4. **Signature dial:** the hover *flip* is the memorable idea. Alternatives that stay on-direction: animate the hue on scroll instead of hover, or shift `--duo-light` per-section so the palette drifts down the page. Pick one — don't stack.
5. **Vertical shift:** the shell (header/hero-plate/marquee/work-grid/approach/clients+awards/CTA/footer) fits any image-led studio — film, motion, architecture, editorial, a record label, a fashion house. Rename "work" → "projects/releases/case studies" and the service cells accordingly.
6. **Keep it un-templated:** if the result could be any studio with a logo swap, change the duotone pair *or* the signature (per the direction's "faces can go ghoulish / preview real content" note) so the two-tone treatment feels chosen, not defaulted.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
