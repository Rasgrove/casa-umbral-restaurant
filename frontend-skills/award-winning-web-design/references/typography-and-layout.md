# Typography & Layout

Reference for generating award-caliber (Awwwards SOTD/SOTY, FWA, CSSDA) typography and composition. Treat typeface selection, fluid scale, spacing/precision, layout spine, and one signature kinetic move as **separate decisions** — pick from the named recipes and copy the snippets, then gate all motion behind `prefers-reduced-motion`.

---

## Operating principle

Type and layout do the work imagery used to. A winning screen reads in a thumbnail before anyone scrolls, so optimize the static composition first, motion last.

The repeatable winning pattern is four independent layers:
1. **Display layer** — one confident headline at extreme scale or weight.
2. **Body/utility layer** — quiet, well-spaced, signals craft.
3. **One signature kinetic move** — responds to input (scroll, hover, cursor), never autoplaying decoration.
4. **Mechanical precision** — optical alignment, trimmed leading, balanced wrapping, a strict grid you deliberately violate once per section.

Layout is the cheapest path to "award-feel" because judges scan a thumbnail before they scroll. Hierarchy comes from a grid you build strictly, then break exactly one or two things per viewport.

---

# PART 1 — TYPOGRAPHY

## Named typefaces & foundries (used on real winners, 2023–2026)

**Grotesques / neo-grotesques** (workhorse body + UI):
- ABC Diatype & Diatype Mono (Dinamo) — built for screens, the design-tech default
- Söhne (Klim) — Akzidenz/NYC-subway lineage
- Suisse Int'l; Neue Haas Grotesk / Neue Haas Unica
- PP Neue Montreal (Pangram Pangram) — ubiquitous in portfolios
- Founders Grotesk (Klim); Switzer; Agipo; Maison Neue

**Editorial / display serifs** (the "hero" layer):
- PP Editorial New (Pangram Pangram) — condensed narrow serif, the single most-cloned award display serif
- Reckless / Reckless Neue (Displaay) — high-contrast Plantin/Times lineage
- Signifier (Klim); Tobias; Editorial Old
- Migra (Pangram Pangram) — sharp high-contrast didone; Cardinal; Romana/DaVinci

**Mono / technical accent** (labels, timestamps, indices, captions — engineered feel):
- Diatype Mono; DM Mono; Disket Mono

**Free, commercially-licensed (budget = 0):**
- Geist (Vercel)
- Fontshare/ITF: Clash Display (variable), Satoshi, Cabinet Grotesk, Chillax, Switzer — credible free stand-ins for the paid grotesques above

## Pairing recipes (display + body + utility)

| Recipe | Display | Body | Utility | Free swap |
|---|---|---|---|---|
| **Editorial luxe** | PP Editorial New (wght 200–400, huge) | Suisse Int'l / Söhne | Diatype Mono | high-contrast serif + Switzer + DM Mono |
| **Brutalist-modern** | one family only (PP Neue Montreal *or* ABC Diatype) separated by size/weight/tracking | same | same | Satoshi or Switzer, single family |
| **Sharp couture** | Migra / Reckless Neue | Neue Haas Grotesk | Diatype Mono | Clash Display + Satoshi |
| **Warm editorial** | Founders Grotesk (headings) | Signifier / Reckless (serif for long reads) | DM Mono | Cabinet Grotesk + a serif body |

**Pairing rule — contrast the axis that isn't shared.**
- Two sans → contrast weight + width + size *dramatically* (e.g. 900 display vs 400 body).
- Serif + sans → let the serif own contrast/personality; keep the sans neutral.
- Never pair two faces with similar contrast and x-height — reads as a mistake, not a pairing.
- Never use 3+ display faces — reads as a circus.

## Fluid type: clamp() + modular scale

Award sites never use fixed-px headings. Define type at a min viewport and a max viewport and let the browser interpolate. Use the **Utopia.fyi method** (Trys Mudford & James Gilyead) — generate scales with the Utopia calculator rather than hand-tuning. `clamp(MIN, PREFERRED, MAX)` where `PREFERRED` mixes `rem + vw`.

```css
:root {
  /* min 320px → max 1240px; base 1rem→1.25rem; ratio ~1.25 minor-third → 1.333 */
  --step--1: clamp(0.83rem, 0.78rem + 0.27vw, 1rem);   /* small / caption */
  --step-0:  clamp(1rem, 0.86rem + 0.71vw, 1.25rem);   /* body */
  --step-1:  clamp(1.2rem, 0.99rem + 1.07vw, 1.67rem);
  --step-3:  clamp(1.95rem, 1.2rem + 3.76vw, 3.79rem); /* h2 */
  --step-6:  clamp(3.58rem, 1.1rem + 12.4vw, 9.5rem);  /* hero */
}
h1 { font-size: var(--step-6); line-height: 0.95; }
p  { font-size: var(--step-0); }
```

**A11y pitfall — never use bare `vw` for `font-size`** (fails WCAG 1.4.4: it ignores browser zoom). The `rem` term inside `clamp()` is what preserves zoom — always keep one. Cap your `MAX` so hero type doesn't overflow on 4K.

**Container-query-unit variant — scale to the *slot*, not the viewport.** When a card, a bento cell, or a CMS/AI-filled region can appear at wildly different widths on the same page, swap the `vw` term for `cqi` (1cqi = 1% of the nearest query container's inline size). The type then reads correctly whether the block lands in a sidebar or a hero — the exact "CMS/AI fills slots of varying size" problem the container-queries section (PART 2 §5) exists to solve. Requires a `container-type` ancestor.
```css
.card-slot { container-type: inline-size; }
.card h3   { font-size: clamp(1rem, 0.9rem + 2cqi, 1.5rem); } /* slot-relative, not viewport-relative */
```

## Variable fonts — animate weight / width / optical size

Highest-craft, lowest-weight move: one binary, many styles. Animate the axes via `font-variation-settings`: `wght` (100–900), `wdth`, `opsz` (optical size), `slnt`, plus any custom axes.

**Hover (transition):**
```css
.link {
  font-variation-settings: 'wght' 400, 'wdth' 100;
  transition: font-variation-settings .35s ease;
}
.link:hover { font-variation-settings: 'wght' 750, 'wdth' 120; }
```

**Per-character "breathe" / wave** — split with Splitting.js or GSAP SplitText, stagger via a generated `--char-index`. **The infinite loop below is illustrative of the axis only** — an at-a-glance demo of what `wght`/`wdth` can do. In production prefer the hover `transition` above: per the pitfall in the next block, animating `font-variation-settings` re-rasterizes the glyph every frame, so an always-on loop is exactly the jank that section warns against. Ship it as a one-shot on load, an input-driven transition, or gate it behind `prefers-reduced-motion`.
```css
h1 .char {
  --delay: calc((var(--char-index) + 1) * 40ms);
  animation: breathe 4s var(--delay) infinite both; /* demo only — see pitfall below */
}
@keyframes breathe {
  60%  { font-variation-settings: 'wght' 700, 'wdth' 100; }
  100% { font-variation-settings: 'wght' 100, 'wdth' 85; }
}
```

**Cursor-reactive weight** (a signature move): in JS, map each letter's distance from the cursor onto `wght` and write it to a CSS custom property the font reads — type "leans" toward the pointer.

**Pitfalls:**
- `font-variation-settings` does **not** inherit the way `font-weight` does — set it explicitly on the animated element.
- Animating it is costly (re-rasterization per frame). Keep it to headlines/short strings, never paragraphs; prefer `transition` over infinite loops.
- Always gate looping animations behind `prefers-reduced-motion`.
- Add `font-optical-sizing: auto` so `opsz` fonts thin their hairlines at display sizes.

## Kinetic typography (scroll + hover driven)

The award-caliber JS recipe is **GSAP SplitText + ScrollTrigger** (SplitText, ScrambleText, ScrollTrigger are **free for any use since 2024**, courtesy of Webflow). SplitText wraps chars/words/lines in spans, **preserves the original text for screen readers**, and offers aria/masking options.

```js
const split = new SplitText('h1', { type: 'lines,chars', mask: 'lines' });
gsap.from(split.chars, {
  yPercent: 120, opacity: 0, stagger: 0.02, ease: 'power3.out',
  scrollTrigger: { trigger: 'h1', start: 'top 80%' }
});
```

**Signature moves to offer:**
- **Line-mask reveals** — clip each line, slide it up from its own mask.
- **Per-word scrub** tied to scroll progress.
- **Infinite marquees** — duplicate the track, translate `-50%`, pause on hover via `animation-play-state`.
- **Scramble/decode** on load.

Keep stagger tight — **0.01–0.03s per char**. Slow staggers read amateur.

**Native (no-JS) alternative — scroll-driven animations.** `animation-timeline: view()` reveals text as it enters the viewport with zero JS (Chrome/Edge stable Dec 2024; Firefox behind flag; Safari needs the polyfill). Use for cheap reveals; reserve GSAP for choreographed, scrubbed, or cursor-coupled sequences.
```css
h2 {
  animation: wipe linear both;
  animation-timeline: view();
  animation-range: entry 10% cover 40%;
  background: linear-gradient(currentColor 0 0) no-repeat;
  background-size: 0 100%;
}
@keyframes wipe { to { background-size: 100% 100%; } }
```

**Animate `height: auto` — the accordion/reveal unblock.** The reveal, "read more," and accordion patterns this file recommends have always been blocked by the fact that CSS couldn't `transition` to/from intrinsic sizes (`auto`, `min-content`, `fit-content`) — forcing JS to measure `scrollHeight`. As of **Chrome/Edge 129+ (2024)** you opt in once and the browser interpolates the keyword for you. Chromium-only today, so treat it as pure progressive enhancement (without it the panel simply snaps open — no breakage):
```css
:root { interpolate-size: allow-keywords; }         /* opt in globally */
.panel {
  height: 0; overflow: clip;
  transition: height .4s ease;
}
.panel[data-open] { height: auto; }                  /* now animatable */
/* per-property alternative, no global opt-in: transition to calc-size(auto, size) */
```
`calc-size(auto, size)` unlocks the same behavior for one property without the `:root` opt-in. Gate the transition behind `prefers-reduced-motion` like any other motion.

## Type-as-hero (oversized headline)

The Mouthwash Studio / Kota / portfolio-winner move: a single massive headline (`--step-6`+, weight 200–500) *is* the entire above-the-fold.
- **Width over a grid**, not centered mush — let it bleed to the edges, break lines deliberately.
- **Tight leading** at large sizes: `line-height: 0.9–1.0` for display, never the body's 1.5.
- **Negative tracking** on big grotesques: `letter-spacing: -0.02em` to `-0.04em`. Display serifs usually need none.

## Mechanical precision (what separates "good font" from "award")

- **`text-wrap: balance`** on headings (Baseline 2024) — evens line lengths, kills orphans, ~10–100× faster than JS balancers. Works ≤6 lines (Chromium) / ≤10 (Firefox), so it's perfect for headlines. Do **not** apply to body.
- **`text-wrap: pretty`** on body paragraphs — prevents single-word last lines.
- **`text-wrap: stable`** for `contenteditable` / live-editing UIs — keeps the lines *above* the caret from re-flowing as the user types, so only the edited line re-wraps. Removes the distracting reflow jitter you get from `pretty`/`balance` mid-edit (Safari 17.5+, Firefox 121+, Chrome/Edge 130+). Reach for it on any inline editor, comment box, or CMS field.
- **`text-box-trim` + `text-box-edge`** (Chrome/Edge/Safari stable early 2025) — removes half-leading so text aligns to actual cap-height/baseline. Solves "button text looks 1px high": `text-box: trim-both cap alphabetic;` then `display: grid; place-items: center` centers first try. Modern replacement for line-height nudges.
- **`font-optical-sizing: auto`** for `opsz` fonts.
- **OpenType features:** `font-feature-settings: 'ss01' 1, 'liga' 1;` plus contextual alternates. `font-variant-numeric: tabular-nums` for data tables, `oldstyle-nums` for prose.
- **Performance:** self-host `woff2`; `font-display: swap` (or `optional` for body to avoid CLS); **subset** to used glyphs; preload only the one or two hero faces — `<link rel="preload" as="font" type="font/woff2" crossorigin>`. Prefer one variable font over 6 static weights.
- **Metric-match the fallback to kill the swap shift.** `font-display: swap` renders a system fallback first, then the web font — and if the two faces have different metrics, the swap re-flows the page (the CLS the bullet above warns about). Fix it precisely by making the fallback *measure the same* as the web font:
  - `font-size-adjust: from-font;` — sizes any fallback to match the web font's aspect (x-height / em) automatically, so the swap barely moves (Baseline 2024; Safari 17+, 16.4 partial).
  - The **`@font-face` metric-override trio** — `size-adjust`, `ascent-override`, `descent-override` (+ `line-gap-override`) on a *fallback* `@font-face` that points at a local system font. Tools like Fontaine / Next-font compute these from the web font so the fallback is a pixel-for-pixel stand-in, eliminating the FOUT layout shift entirely. (`size-adjust` is broadly supported; the `*-override` descriptors are Chromium/Firefox — Safari support lags, so treat them as progressive enhancement layered on top of `font-size-adjust`.)
```css
@font-face {                    /* metric-matched fallback for a swapping web font */
  font-family: 'Inter-fallback';
  src: local('Arial');
  size-adjust: 107%;            /* values computed from the web font by Fontaine/Next */
  ascent-override: 90%;
  descent-override: 22%;
}
body { font-family: 'Inter', 'Inter-fallback', sans-serif; }
h1   { font-size-adjust: from-font; } /* auto-match on faces where you can't precompute overrides */
```

```css
:root { font-optical-sizing: auto; }
.h-display { text-wrap: balance; letter-spacing: -0.03em; line-height: 0.95; }
.body      { text-wrap: pretty; max-width: 65ch; }
.btn       { text-box: trim-both cap alphabetic; display: grid; place-items: center; }
.data td   { font-variant-numeric: tabular-nums; }
```

---

# PART 2 — LAYOUT & COMPOSITION

## Core principle: build a strict grid, then deliberately violate it

Every "broken" award layout sits on a hidden grid. Define a strict system (columns, modular type scale, baseline), then break **one or two** things per viewport — an image overlapping a text column, a headline bleeding past the gutter, an asymmetric 60/40 split. Random placement reads amateur; controlled violation reads confident.

Three levers create hierarchy:
- **Size** — one dominant element per screen.
- **Position** — off-center beats centered for tension.
- **Whitespace** — negative space is a functional element, not leftover.

## 1. The breakout grid (full-bleed + content + feature/popout)

The single most reusable pattern. A parent grid defines nested named columns so any child opts into a width — `content`, `popout`, `feature`, `full` — without wrapper divs or counting line numbers.

```css
.layout {
  --gap: clamp(1rem, 6vw, 3rem);
  --full: minmax(var(--gap), 1fr);
  --content: min(60ch, 100% - var(--gap) * 2);
  --popout: minmax(0, 2rem);
  --feature: minmax(0, 5rem);
  display: grid;
  grid-template-columns:
    [full-start] var(--full)
    [feature-start] var(--feature)
    [popout-start] var(--popout)
    [content-start] var(--content) [content-end]
    var(--popout) [popout-end]
    var(--feature) [feature-end]
    var(--full) [full-end];
}
.layout > * { grid-column: content; }  /* default */
.popout  { grid-column: popout; }
.feature { grid-column: feature; }
.full    { grid-column: full; }        /* edge-to-edge media */
```

**Why it wins:** editorial rhythm — body stays at a readable ~60ch measure while pull-quotes pop out and hero images go full-bleed, all on one grid so alignments never drift. **Pitfall:** don't nest media queries to fake this — the `minmax(0, …)` + `min()` math is intrinsically fluid. (Ryan Mulligan / Josh Comeau breakout pattern.)

## 2. Bento grids — modular cards encoding hierarchy by size

Popularized by Apple's iPhone/Mac spec pages (2022); now dominant on SaaS (Linear, Vercel, Raycast, Resend), AI tools (Perplexity, ElevenLabs, Suno), and multidisciplinary portfolios. Big cell = big deal.

```css
.bento {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: minmax(180px, auto);
  gap: clamp(0.75rem, 2vw, 1.5rem);
  grid-auto-flow: dense;            /* backfill gaps from large spans */
}
.hero { grid-column: span 2; grid-row: span 2; }  /* one dominant */
.wide { grid-column: span 2; }
.tall { grid-row: span 2; }

.bento-slot { container-type: inline-size; }
@container (max-width: 600px) {     /* collapse by container, not viewport */
  .bento { grid-template-columns: repeat(2, 1fr); }
}
```

**Award bento vs template bento:** 4–8 cells (under 4 sparse, over 12 cluttered); exactly *one* hero cell carrying brand story while small cells carry specs; consistent internal padding + corner radius so variety reads as system; `grid-auto-flow: dense` to kill ragged holes.

**Where bento FAILS — do not generate it for:** e-commerce product listings (kills side-by-side comparison, ~14% conversion drop), date-ordered editorial/blogs, sequential forms/checkout. Bento implies "explore in parallel" — only use when options *are* parallel. (Study: Givingli interactive bento, Diego Toda de Oliveira.)

## 3. Broken / asymmetric grid (editorial off-grid)

The portfolio/agency signature. Start from 12 columns, then push elements off their expected tracks: a 7/5 or 8/4 split, an image overlapping the adjacent column, headlines starting in the gutter. Overlap via grid beats absolute positioning — items keep document flow and stay responsive.

```css
.collage { display: grid; grid-template-columns: repeat(12, 1fr); }
.collage .img  { grid-column: 1 / 7;  grid-row: 1; z-index: 1; }
.collage .text { grid-column: 5 / 11; grid-row: 1; z-index: 2; align-self: end; }
/* text overlaps cols 5–6 */
```

**Why it wins:** the layout itself signals creative capability — an off-balance composition tells visitors how the designer thinks. **Pitfall:** overlap must respect reading order (z-index + source order for screen readers); never let text overlap text; keep one stable spine (a left margin or baseline) so the eye has an anchor. (Examples: Hotel Jägerhof off-grid editorial; Cyd Stumpel Portfolio 2025 — SOTD built with native View Transitions + Scroll-Driven Animations, no GSAP/WebGL.)

## 4. Subgrid — cross-component alignment

Fixes "cards in a row whose titles/images/CTAs don't line up because each has different text length." Children adopt the parent's tracks — pixel-perfect rhythm with no JS measuring or fixed heights. ~95%+ support since 2024, production-safe; pairs with bento and editorial card walls.

```css
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
.card  {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;   /* image / title / footer align across all cards */
}
```

## 5. Container queries — components responsive to their slot

The modern replacement for viewport media queries inside reusable cards. A card in a sidebar and the same card in a hero region restyle by *their* width — critical when a CMS or AI fills slots of varying size.

```css
.card-slot { container-type: inline-size; }
@container (min-width: 28rem) {
  .card { grid-template-columns: 1fr 1fr; }  /* go horizontal when the slot is wide */
}
/* context-aware theming */
@container style(--theme: dark) { .card { background: #111; color: #fff; } }
```

## 6. Sticky multi-column / scroll-pinned editorial

The scrollytelling spine — pin one column (media or section label) while the other scrolls. Pure CSS, no JS.

```css
.story { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
.story .media { position: sticky; top: 10vh; height: fit-content; }
```

For chapter-synced media, upgrade to **CSS Scroll-Driven Animations** (`animation-timeline: view()` / `scroll()`) instead of JS scroll listeners — runs off the main thread, far smoother. (Genre: The Goonies scrollytelling, Joseph Berry; Longshot Features infinite side-scroll canvas.)

## 7. Full-bleed + aspect-driven media

Drive media boxes with `aspect-ratio` so the grid stays predictable before images load (prevents CLS). Combine a full-bleed hero band with a tight oversized type lockup — the most common award hero because it reads instantly at thumbnail size.

```css
figure     { aspect-ratio: 16 / 9; }
.portrait  { aspect-ratio: 3 / 4; }
.hero h1   { grid-column: full; font-size: clamp(2.5rem, 8vw, 7rem); line-height: 0.95; }
```

## 8. Motion between states — View Transitions API

**This is the 2025 award page/state-transition signature.** When a filter re-orders a grid, a thumbnail promotes to a hero, or the user navigates between routes, the browser snapshots the old and new states and crossfades/morphs between them — the SPA-grade page transition that used to require Framer Motion or a full JS router, now native. The file's own flagship editorial example, **Cyd Stumpel's Awwwards SOTD portfolio, is built on native View Transitions + Scroll-Driven Animations (no GSAP/WebGL)** — this section is the missing snippet behind that citation. For the routing/engine detail (SPA frameworks, Astro/Next router opt-in, Lenis interplay), cross-reference `motion-and-scroll.md`.

**(a) Same-document (SPA / in-place DOM change).** Wrap the DOM mutation; the browser animates old→new. If the API is absent, the callback still runs — the state just updates without animation (built-in progressive enhancement).
```js
function update() { /* re-order the grid, swap the route view, toggle a filter */ }
if (document.startViewTransition) document.startViewTransition(update);
else update();
```

**(b) Shared-element morph.** Give the element that persists across states the *same* `view-transition-name` in both states — the browser morphs its position, size, and shape instead of crossfading. Every name must be unique per snapshot (loop a list → assign `--i`-indexed names).
```css
.card.is-active .thumb,
.detail .hero-img { view-transition-name: hero-media; } /* one name, two states → morph */
```

**(c) Cross-document (MPA — real multi-page navigation).** Zero JS: opt both same-origin pages in with the CSS at-rule, then customize the animation through the `::view-transition-*` pseudo-elements.
```css
@view-transition { navigation: auto; }               /* on BOTH the source and destination page */

::view-transition-group(hero-media) { animation-duration: .5s; }
::view-transition-old(root) { animation: fade-out .3s both; }
::view-transition-new(root) { animation: fade-in  .3s both; }
```

**(d) View Transition *types* (2025) — direction-aware navigations.** Tag a transition with a type, then branch the animation in CSS via the `:active-view-transition-type()` pseudo-class — so "next" slides forward and "back" slides backward off *one* set of keyframes. Same-document passes types in the options object; cross-document sets them in the `pageswap`/`pagereveal` events.
```js
document.startViewTransition({ update, types: ['slide-forward'] }); // or ['slide-back']
```
```css
/* :active-view-transition-type() matches :root while that type is active; chain the pseudo-element */
:root:active-view-transition-type(slide-forward)::view-transition-old(root) { animation: slide-out-left .4s both; }
:root:active-view-transition-type(slide-forward)::view-transition-new(root) { animation: slide-in-right .4s both; }
```

**Support (treat as progressive enhancement).** Cross-document: Chrome/Edge 126+, Safari 18.2+. Same-document: those plus Firefox 144+. Firefox's initial same-document implementation ships *without* view-transition *types* and cross-document is still landing — so feature-detect (`document.startViewTransition`) and let non-supporting browsers fall through to an un-animated state change. Never make content *depend* on the transition.

**Reduced-motion is mandatory.** The pseudo animations run outside your normal CSS, so a blanket `* { animation: none }` does **not** reach them — you must disable the view-transition pseudos explicitly:
```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) { animation: none !important; }
}
```

## Modular scale & vertical rhythm

Define a scale (ratio ~1.2–1.333) as custom properties (see PART 1) and set vertical spacing as multiples of one `--space` unit. Hierarchy emerges from **scale jumps** (skip a step between H1 and body for drama) and from **one** accent color used sparingly (e.g. Obys: black/white + a single gold `#ECD06F`).

Author that accent in **OKLCH**, not hex, so you can derive states by moving a single perceptual axis instead of eyeballing a new swatch. `oklch(L C H)` keeps chroma and hue fixed while you shift lightness, so hovers/actives stay on-brand; `color-mix(in oklch, …)` mixes in the perceptually even space (no muddy midpoints):
```css
:root { --accent: oklch(0.82 0.14 90); } /* the Obys gold, in OKLCH */
.btn         { background: var(--accent); }
.btn:hover   { background: color-mix(in oklch, var(--accent) 85%, black); } /* darker, same hue */
```
(see `color-systems.md` for the full color/OKLCH system — palettes, contrast, gamut-mapping.)

```css
:root { --space: clamp(1rem, 0.7rem + 1.5vw, 2rem); }
section + section { margin-block-start: calc(var(--space) * 3); }
```

---

## Performance & accessibility (non-negotiable for awards)

- **Reading order:** grid `order`/placement reorders *visually only* — keep DOM order logical for keyboard and screen readers, never using grid to "fix" a broken source order. Where you must reorder visually, reach for `reading-flow: grid-order` (also `source-order` / `flex-visual` / `flex-flow`) plus per-item `reading-order: <int>` so keyboard focus and AT order follow visual placement — Chrome 137+ (2025), NOT Baseline, so keep a sane DOM order as the fallback.
- **CLS:** `aspect-ratio` + `min()`-based content widths keep layout stable; reserve space for breakout media.
- **Overlap contrast:** overlapping text needs sufficient contrast against whatever sits beneath at *every* breakpoint — test the collapse points where overlap can become illegible.
- **Fluidity over breakpoints:** prefer intrinsic sizing (`minmax`, `min`, `clamp`, `auto-fit`) so layouts degrade gracefully instead of snapping — judges test odd viewport widths.

## prefers-reduced-motion (mandatory)

Wrap every kinetic effect. Provide a static fallback — reveal text immediately (no stuck `opacity: 0` start state), freeze marquees, disable cursor-weight coupling. Never ship `opacity: 0` start states without a reduced-motion fallback (invisible content for some users, and for crawlers if JS fails).

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
```

In GSAP, register scroll/cursor tweens only inside a `no-preference` block so reduced-motion users land on final positions, not a blank page:

```js
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // SplitText / ScrollTrigger / cursor-weight tweens go here only
});
```

Gate native Scroll-Driven Animations the same way: only attach `animation-timeline` inside a `(prefers-reduced-motion: no-preference)` media query.

**The blanket `*` reset above does NOT reach View Transition pseudo-elements** — they live outside the normal box tree. Any page using `startViewTransition`/`@view-transition` must *also* ship the explicit `::view-transition-group/old/new(*) { animation: none !important; }` gate from PART 2 §8.

---

## Generation checklists

**Typography pipeline (four separate decisions):**
1. **Typeface** — pick a pairing recipe; contrast the unshared axis; max one display + one body + one mono.
2. **Scale** — fluid `clamp()` modular scale (Utopia), always with a `rem` floor; tight leading + negative tracking on display.
3. **Precision** — `text-wrap: balance` on headings, `pretty` on body; `text-box` trim for alignment; OpenType features; subset + preload hero faces.
4. **One kinetic move** — variable-font hover, line-mask scroll reveal, cursor-weight, or marquee — gated by reduced-motion.

**Composition pipeline:**
1. **Pick a spine:** breakout grid (content-heavy) · bento (parallel features/portfolio range) · asymmetric collage (creative/brand).
2. One dominant element per screen via size + off-center position.
3. Keep body text at 50–70ch regardless of full-bleed surroundings.
4. Align everything to the grid, then break exactly one rule per section.
5. Use subgrid + container queries so cards stay aligned and context-aware.
6. Reserve whitespace as structure.
7. For state/route changes, reach for the View Transitions API (§8) — shared-element `view-transition-name` for morphs, `@view-transition { navigation: auto }` for MPA — before importing a JS motion library.
8. Add motion last, gated by reduced-motion (including the `::view-transition-*` pseudos, which the `*` reset misses).

## Pitfall quick-reference

- Hero `vw` font with no `rem` floor → breaks zoom (WCAG 1.4.4).
- Animating `font-variation-settings` on long paragraphs → jank. Headlines only.
- `opacity: 0` start states with no reduced-motion fallback → invisible content.
- Two similar sans → muddy. 3+ display faces → circus.
- Centering long display lines → use `balance` + deliberate breaks.
- `text-wrap: balance` on body → it only balances short blocks; use `pretty`.
- Bento for product lists / blogs / checkout → wrong mental model, hurts conversion.
- Grid `order` to fix source order → breaks keyboard/SR reading order.
- View transition with only a `* { animation: none }` reduced-motion reset → pseudos still animate. Gate `::view-transition-*` explicitly.
- Duplicate `view-transition-name` in one snapshot → transition silently skips. Names must be unique per state.
- `interpolate-size`/`calc-size()` or `::view-transition-*` treated as a dependency → breaks in Firefox/Safari. Feature-detect; let it degrade to a snap.
- `font-display: swap` without a metric-matched fallback → the swap re-flows the page (CLS). Add `font-size-adjust` / metric-override.
