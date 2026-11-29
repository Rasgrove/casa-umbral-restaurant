# Template — Creative Studio · Kinetic Type Lab

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; one Google Fonts `<link>` with real system fallbacks).
**Vertical:** creative / motion design studio landing (demo: "VELOCITÉ", an invented six-person kinetic-type & motion studio).
**Aesthetic direction:** Kinetic Type Lab — see `../../aesthetic-directions.md` #12. Oversized display type is the primary visual, restrained 2-colour palette + one accent so the type carries the identity, scroll-velocity skew, marquees, per-line reveals.
**Mechanisms stolen:** the direction's own signature — scroll velocity → a live CSS var (`--skew` for lean + `--wght` for the variable-weight axis), eased and decayed back to rest; per-line hero reveal (mask + `translateY`); the "one memorable idea, relentless polish on the basics" studio thesis from `../../craft-and-performance.md`. Deliberately avoids "effect soup": ONE signature move (velocity type), everything else quiet.

## What's in it
Preloader (real-ish counter tied to `document.fonts.ready` + a progress bar) with curtain reveal · fixed `mix-blend-mode:difference` header that shrinks on scroll · **kinetic hero** — huge 3-line headline revealing per-line, the whole lockup skewing with scroll velocity, the weight axis reacting too · a two-row **services marquee** (accent row + ghost/outline row, reverse direction, velocity nudges speed, pauses on hover) · **selected-work list** — big-type rows with an accent fill-wipe on hover/focus, mono index + tag, arrow reveal · **manifesto/about** block with IntersectionObserver line reveals and a 3-up stat row · centred **CTA** with an animated arrow link · **footer** with an oversized stroked **wordmark** that also skews with velocity · custom cursor (desktop only) with `view`/`send` labels · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **plus** a real per-effect fallback for every effect (hero lines forced visible, skew/weight frozen at rest values, marquees stopped & centred, reveals shown, preloader skipped, cursor hidden — nothing left at `opacity:0`/offscreen) · `:focus-visible` rings · exactly one `<h1>` (with `aria-label` of the full string, decorative line spans `aria-hidden`) · semantic landmarks (`header`/`nav`/`main`/`footer[role=contentinfo]`) · skip-link · `100svh` hero · IntersectionObserver reveals with a no-JS/no-IO fallback · responsive (900 / 760 / 520 breakpoints — nav collapses to an overlay menu, work rows and manifesto/stat grids reflow) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · marquee clones `aria-hidden` · no CDN JS, all imagery inline SVG/CSS.

## Design tokens
- **Palette (2 + 1):** `--ink:#0B0B0B` (near-black) · `--paper:#F4F1EA` (warm off-white) · `--accent:#FF4D2E` (electric coral). The two neutrals carry the page; the accent appears only on the reveal glyph, marquee, hover fills, cursor, and wordmark asterisk.
- **Type:** Space Grotesk (variable `300..700` — display/UI; the weight axis is what the velocity drives) + Space Mono (labels/index/eyebrows) — Google Fonts, with `ui-sans-serif`/`ui-monospace`/system fallbacks.
- **Signature CSS:** scroll velocity → CSS var, consumed by every kinetic element:

```css
.hero__type,
.wordmark   { transform: skewY(var(--skew)); transition: transform .35s var(--ease); }
.workrow    { transform: skewY(calc(var(--skew) * .4)); }
.hline > span { font-variation-settings: 'wght' var(--wght); }  /* weight axis reacts too */
```
```js
// onScroll: v = Δy/Δt (px/ms) → clamp → target skew/weight
targetSkew  = Math.max(-8, Math.min(8, v * 2.2));
targetWght  = 300 + Math.min(Math.abs(v) * 120, 360);
// rAF: ease current→target, then decay target back to rest (upright, base weight)
skew += (targetSkew - skew) * 0.12;  targetSkew *= 0.9;
root.style.setProperty('--skew', skew.toFixed(2) + 'deg');
```

## How to adapt (swap points)
1. **Brand:** replace "VELOCITÉ" logo/wordmark, the 3-line hero headline (keep it 2–4 short lines — kinetic type only works on short strings, never paragraphs), the meta blurb, manifesto copy, stats, contact email/address, footer columns.
2. **Palette:** change the 3 `:root` tokens. Keep it **2 neutrals + 1 accent** — the direction dies if you add a fourth hue; the discipline (type carries identity, colour stays minimal) IS the look. Ensure body text clears WCAG AA against `--ink`.
3. **Type:** swap Space Grotesk for another **variable** display grotesque with a real weight axis (Archivo, Anybody, or a Fontshare face like Clash Display) so `--wght` has something to animate — `font-variation-settings` does NOT inherit, so keep it on the animated element. Keep a mono for labels.
4. **Work list:** each `.workrow` is self-contained; duplicate/remove rows and edit `data-cursor`, the `aria-label`, `.workrow__idx`, `.workrow__name`, and `.workrow__tag`. Wire the `href`s to real case-study pages.
5. **Tune the signature:** adjust the clamp bounds (`±8` skew, `120`/`360` weight) and the ease/decay constants (`0.12` / `0.9`) to make the lean more aggressive or calmer; nudge `--marquee-speed` and the velocity gust. Keep ONE signature — don't stack a second big effect on top.
6. **Vertical shift:** the shell (hero / marquee / big-type list / manifesto / CTA / wordmark footer) fits any type-forward brand — a type foundry, fashion lookbook, film-title studio, festival, or agency homepage. Swap the "services" marquee for the relevant list and the "selected work" list for a program/collection.
7. **Keep it un-templated:** if the result could be any studio with a name swap, change the signature (e.g. velocity → cursor-driven weight, or add per-char reveals) or a type/colour decision — per the direction's "AI/template tell" (evenly-spaced everything with no velocity reaction reads as generated).

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
