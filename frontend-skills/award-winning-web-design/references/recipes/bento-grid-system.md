# Recipe — Bento Grid System (intrinsic tracks + subgrid + container queries + staggered reveal)

**What this builds:** one complete, copy-paste-runnable bento *system* — a CSS-Grid spine on an intrinsic track set with a single dominant hero cell, responsive re-ranking driven by container width (not viewport) so it works inside any column, subgrid aligning the internals (header/body/footer) of every card, and a per-cell staggered reveal built native-first (`animation-timeline: view()`) with a GSAP fallback for the ~15% of browsers without it. **When to use:** you need a feature/portfolio/capabilities grid that reads as a *designed system* from the first commit — the deliberate answer to the banned AI-default look, not a layout you reshape three times before it stops looking generic.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap tracks, spans, colors, and copy for the brief.

> **Cross-links (read alongside):** the grid taxonomy and the *award-bento-vs-template-bento* ratio come from `typography-and-layout.md` §2 (bento) and §4 (subgrid) — this recipe is the buildable assembly of those two sections; don't diverge from the ratio. The reveal's motion tokens (easing, stagger, duration) and the single-RAF GSAP wiring are governed by `motion-and-scroll.md` — the native scroll-driven path here is progressive enhancement layered over that JS baseline. The accent token that carries the one deliberate splash of color is authored per `color-systems.md` (OKLCH + `@property`). Before you ship, every gate defers to `craft-and-performance.md` — the checklist at the bottom is a pointer to it, not a replacement.

**The banned look this replaces.** Per the library README, one of the three banned AI-default looks is *centered-hero + three-feature-cards + generic-SaaS-gradient*. The "three equal feature cards in a row" is its most common tell: three `1fr` columns, identical boxes, no hierarchy, no focal point. A bento **system** kills that by construction — unequal spans, exactly one dominant cell carrying the narrative, and internal rhythm enforced by subgrid. If your grid could be rebuilt as `repeat(3, 1fr)` with equal boxes, you built the banned look, not this.

---

## 1. Dependencies

None required. The spine, responsiveness, subgrid alignment, and the *native* reveal are 100% CSS. GSAP is optional — pulled in **only** as the reveal fallback for browsers without scroll-driven animations (§5).

| Feature | Baseline status (verify before shipping) | Role here |
|---|---|---|
| CSS Grid + `grid-template-areas` / `span N` | Baseline (universal) | §1 the spine — no fallback needed |
| `repeat(auto-fit, minmax(…, 1fr))` | Baseline (universal) | §2 media-query-free reflow |
| Container size queries (`container-type`, `@container`, `cq*` units) | **Baseline since 2023** (Chrome 105 / Firefox 110 / Safari 16) | §2 re-rank by container, not viewport |
| Subgrid (`grid-template-rows: subgrid`) | **Baseline since late 2023** (Chrome/Edge 117, Safari 16, Firefox 71) | §3 align nested internals |
| `animation-timeline: view()` / `scroll()` | **NOT Baseline** — ~85% (all majors except Firefox, which is behind a flag as of 07/2026) | §5 native reveal, *progressively enhanced* |

Because the reveal API isn't Baseline, §5 ships it as enhancement over a static, already-visible grid — never as the thing that makes content appear. Content is visible with zero JS and zero scroll-animation support. Re-confirm the `animation-timeline` support number on caniuse / MDN Baseline before relying on the native path alone.

---

## 2. The grid spine (intrinsic tracks + one dominant hero cell)

The spine is a fixed-column grid with **intrinsic auto-rows** and exactly **one** asymmetric hero cell. Cells span with `grid-column`/`grid-row: span N` (simpler to reshape than named areas when the cell count changes); named areas are shown after as the alternative when the layout is fixed and you want it self-documenting.

Canonical award ratio (from `typography-and-layout.md` §2): **4–8 cells** — under 4 reads sparse, over ~12 reads cluttered — with **one** hero cell carrying the brand narrative and the rest equal-weight carrying specs. That asymmetry *is* the hierarchy.

```html
<!-- Cells are real landmarks/links, not divs — see §6 -->
<ul class="bento" role="list">                          <!-- ⟨your section⟩ -->
  <li class="bento__cell bento__cell--hero">
    <article class="card">
      <h2 class="card__title">⟨Hero headline — the one thing⟩</h2>
      <p class="card__body">⟨One sentence of narrative⟩</p>
      <div class="card__foot"><a href="⟨/link⟩">⟨Learn more⟩</a></div>
    </article>
  </li>
  <li class="bento__cell"><article class="card">…</article></li>
  <li class="bento__cell bento__cell--wide"><article class="card">…</article></li>
  <li class="bento__cell"><article class="card">…</article></li>
  <li class="bento__cell bento__cell--tall"><article class="card">…</article></li>
  <li class="bento__cell"><article class="card">…</article></li>
</ul>
```

```css
.bento {
  display: grid;
  grid-template-columns: repeat(4, 1fr);          /* ⟨4-col spine; 3 or 6 also work⟩ */
  grid-auto-rows: minmax(11rem, auto);            /* intrinsic: floor height, grow to content */
  gap: clamp(0.75rem, 2vw, 1.5rem);
  grid-auto-flow: dense;                          /* backfill holes left by large spans */
  container-type: inline-size;                    /* make .bento itself a query container (§2) */
}

/* The ONE dominant cell — asymmetric on purpose (§4) */
.bento__cell--hero { grid-column: span 2; grid-row: span 2; }
.bento__cell--wide { grid-column: span 2; }
.bento__cell--tall { grid-row: span 2; }
```

**Named-areas alternative** — reach for this when the cell count is fixed and you want the layout legible at a glance (the ASCII map *is* the documentation):

```css
.bento {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: minmax(11rem, auto);
  gap: clamp(0.75rem, 2vw, 1.5rem);
  grid-template-areas:
    "hero hero  a    b"
    "hero hero  c    c"
    "d    e     f    f";
}
.bento__cell--hero { grid-area: hero; }
/* .bento__cell:nth-child(2) { grid-area: a; } … etc. */
```

**Craft gate:** `grid-auto-flow: dense` can reorder cells *visually* away from DOM order — fine for a parallel bento (no reading sequence), but it means visual order ≠ focus/DOM order. That is a feature here, handled deliberately in §6, not a bug to ignore.

---

## 3. Responsive without media queries (container-driven re-ranking)

Two mechanisms, no viewport media queries. Cells re-rank by the **container's** width, so the same grid is correct in a full-bleed section, a 2-column split, or a narrow sidebar — the viewport is irrelevant.

**(a) Intrinsic auto-placement** for the equal-weight cells — the track count *is* the available width divided by a minimum cell size:

```css
.bento {
  /* The min() trick: the track floor is the SMALLER of your ideal cell width and 100%.
     Without min(), on a viewport narrower than ⟨18rem⟩ the track can't shrink below
     18rem and the grid overflows horizontally. min(18rem, 100%) lets it collapse to
     one full-width column instead of scrolling. */
  grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));  /* ⟨18rem⟩ = min cell */
}
```

Use the fixed `repeat(4, 1fr)` spine from §2 when you want the hero's `span 2/2` to stay proportional; use `auto-fit`/`minmax` when the grid is a bag of equal cells that should simply pack. They compose: keep `auto-fit` for the equal cells and let the hero span override.

**(b) Container queries** to re-rank explicitly at container breakpoints — collapse the spine and, critically, **drop the hero's span** so it doesn't blow out a narrow container:

```css
/* .bento already has container-type: inline-size (§2) */
@container (max-width: 40rem) {
  .bento { grid-template-columns: repeat(2, 1fr); }
  .bento__cell--hero { grid-column: span 2; grid-row: span 1; }  /* wide banner, not 2×2 */
}
@container (max-width: 24rem) {
  .bento { grid-template-columns: 1fr; }                          /* single stack */
  .bento__cell--hero,
  .bento__cell--wide,
  .bento__cell--tall { grid-column: auto; grid-row: auto; }       /* everything one-up */
}
```

**Why container, not viewport:** a bento placed in a 320px sidebar on a 1440px monitor must collapse to one column — a viewport media query would keep it at 4 tracks and overflow. `@container` reads the *actual* space the grid was given. Query units (`cqi`, `cqw`) let type inside cells scale to the cell, too (§4).

---

## 4. Subgrid — align nested card internals across cells

Bento cells hold cards with a header, body, and footer of *different* lengths. Without alignment, titles sit at different heights and footers float — the tell of a template. Subgrid makes every card adopt the grid's row tracks so headers align to headers and footers to footers, with **no JS measuring and no fixed heights** (`typography-and-layout.md` §4).

```css
.card {
  display: grid;
  grid-template-rows: auto 1fr auto;   /* header / body / footer — body absorbs slack */
  block-size: 100%;                    /* fill the cell the card sits in */
}

/* When cells are single-row and you want internals aligned ACROSS cells,
   span the shared rows and inherit them with subgrid: */
.bento { grid-template-rows: masonry;         /* optional; else auto-rows from §2 */ }
.bento__cell {
  display: grid;
  grid-row: span 3;                    /* header + body + footer rows */
  grid-template-rows: subgrid;         /* ← inherit the 3 parent rows; internals line up */
}
.card__title { grid-row: 1; }
.card__body  { grid-row: 2; }
.card__foot  { grid-row: 3; align-self: end; }
```

Subgrid on rows is the common case (aligning header/footer bands); it also works on `grid-template-columns: subgrid` when you need a card's inner columns to line up with the parent gutter. Keep `gap` on the parent — subgrid inherits it, so internal rhythm matches the outer rhythm for free.

---

## 5. The hero cell + the motion layer

### 5a. Make the hero *read* as the focal point (scale of content, not just size)

A 2×2 cell that's just a bigger version of the small cells still reads as filler. The hero earns its span by changing the **scale of its content**, not only its footprint:

```css
.bento__cell--hero .card__title {
  /* type scales to the CELL via container query units — bigger cell, bigger headline */
  font-size: clamp(1.75rem, 6cqi, 3.5rem);   /* cqi = 1% of container inline size */
  text-wrap: balance;
  line-height: 1.02;
}
.bento__cell--hero { container-type: inline-size; }  /* so cqi resolves against the hero cell */

/* One oversized number/visual per grid — the anti-generic move (§7) */
.bento__cell--hero .card__stat {
  font-size: clamp(3rem, 12cqi, 8rem);
  font-variant-numeric: tabular-nums;
  color: var(--accent);                        /* the single accent token — color-systems.md */
  line-height: 0.9;
}
```

The rule: small cells carry one fact each at body scale; the hero carries the *idea* at display scale. That contrast in typographic scale — not the extra grid area alone — is what makes the eye land there first.

### 5b. Staggered reveal — native scroll-driven first, GSAP fallback

Each cell reveals as it scrolls into view, staggered so the grid assembles rather than popping. **Native path** (no JS, progressive enhancement) uses `animation-timeline: view()` — the animation is bound to each cell's own visibility in the scrollport:

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .bento__cell {
      animation: bento-rise linear both;
      animation-timeline: view();
      /* play across the first slice of the cell's entry, then hold */
      animation-range: entry 0% entry 40%;
    }
    @keyframes bento-rise {
      from { opacity: 0; transform: translateY(2rem) scale(0.98); }
      to   { opacity: 1; transform: none; }
    }
  }
}
```

`view()` gives each cell its *own* timeline, so cells reveal in DOM order as the user reaches them — that is the stagger, for free, without per-cell delays. If you want an explicit intra-row stagger, add a tiny `animation-delay` stepped by `nth-child`, but keep it under ~60ms total or it drags.

**GSAP fallback** for browsers without scroll-driven animations (Firefox as of 07/2026). Load per the single-RAF wiring in `motion-and-scroll.md` — do not open a second `requestAnimationFrame`:

```js
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

const supportsSDA = CSS.supports('animation-timeline: view()')
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches

if (!supportsSDA && !REDUCE) {
  gsap.from('.bento__cell', {
    opacity: 0, y: 32, scale: 0.98, duration: 0.6, ease: 'power2.out',
    stagger: { each: 0.06, grid: 'auto', from: 'start' },   // grid-aware stagger
    scrollTrigger: { trigger: '.bento', start: 'top 80%', once: true },
  })
}
// If supportsSDA: CSS already handles it — do nothing.
// If REDUCE: skip entirely — cells are already visible (see §6).
```

`stagger.grid: 'auto'` lets GSAP read the DOM as a grid and ripple the reveal across rows/columns, matching the native version's feel. `once: true` prevents replay on scroll-back.

---

## 6. A11y + craft gates (inline — none optional)

```css
/* (a) prefers-reduced-motion — the stagger is OFF and cells are visible with no animation.
   Both §5 paths are already gated: the native path is inside @media (no-preference),
   the GSAP path early-returns on REDUCE. Belt-and-suspenders reset: */
@media (prefers-reduced-motion: reduce) {
  .bento__cell { animation: none !important; opacity: 1 !important; transform: none !important; }
}
```

- **Cells are real landmarks/links, not `div`s.** Use `<ul role="list"><li>` for the grid and `<article>` / `<a>` for cell content (as in §1). A cell that is entirely one target is an `<a>` wrapping the card, not a `div` with an `onclick`. Screen-reader users get a real list of real regions.
- **Focus order follows the DOM, not the visual grid.** `grid-auto-flow: dense` and `order` reorder *pixels*, never the tab sequence — the browser tabs in source order. So author the DOM in the priority order you want keyboard/AT users to traverse (hero first), and let the visual placement differ. Never use `order`/`dense` to fix a DOM that's in the wrong reading order.
- **`:focus-visible` ring survives the reveal.** The `transform`/`opacity` animation must not clip the focus ring — keep `overflow: visible` on the focusable element, or the ring on an inner wrapper.
- **The oversized hero number is decorative-or-labelled.** If the big stat is purely visual flourish, `aria-hidden="true"` it; if it's real data, give it an accessible label so it isn't read as a bare number.
- **Contrast holds at the accent.** The one accent token (§7) must clear WCAG-AA against its cell background — verify per `color-systems.md` (`contrast-color()` / manual check).

---

## 7. Make it not look AI-generated

The banned look is equal boxes with no focal point. Every rule here pushes the opposite way — **deliberate imbalance read as intent**:

- **Asymmetry is the system.** One hero at `span 2/2`, the rest equal — never all-equal, never two co-equal heroes (that reads as indecision). If you can rebuild the grid as `repeat(3, 1fr)` equal boxes, you built the banned look. Break it.
- **One oversized number or visual per grid.** Exactly one — a stat, a glyph, a single image bleeding to the cell edges — at display scale (§5a). Two competing oversized elements cancel out; one is a focal point.
- **Deliberate whitespace imbalance.** Don't distribute padding evenly. Let the hero breathe with generous internal space while spec cells sit tighter; leave one cell intentionally sparse (a single word or number) as visual rest. Even whitespace reads as a template; uneven, purposeful whitespace reads as a designer's hand.
- **One accent, everywhere else restrained.** A single accent token (authored in OKLCH with an `@property`-registered custom prop per `color-systems.md`) on the hero's number and one CTA — the rest monochrome. Color used *once* is a decision; color used *everywhere* is a gradient template.
- **Consistent radius + padding so variety reads as system.** Vary size and content scale wildly; keep corner radius, border treatment, and base padding identical across every cell. That constant is what makes the size variety read as one designed system rather than random boxes (the Givingli lesson from `typography-and-layout.md` §2).

```css
:root {
  /* register so it animates and interpolates correctly — see color-systems.md */
  --accent: oklch(0.72 0.17 ⟨hue⟩);           /* ⟨your single accent⟩ */
}
.card {
  border-radius: clamp(0.75rem, 1.5cqi, 1.25rem);  /* one radius, all cells */
  padding: clamp(1rem, 3cqi, 1.75rem);             /* one base padding rhythm */
  background: var(--cell-bg, canvas);
  border: 1px solid ⟨hairline⟩;                    /* one border treatment */
}
```

**Where a bento is the wrong tool** (don't generate it here): e-commerce product listings, date-ordered editorial/blogs, and sequential forms/checkout — bento implies "explore in parallel," so only use it when the options genuinely *are* parallel (`typography-and-layout.md` §2).

---

## 8. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Ratio holds** — 4–8 cells, exactly *one* dominant hero, the rest equal-weight; it could NOT be rebuilt as `repeat(3, 1fr)` equal boxes.
- [ ] **Container-driven, not viewport** — the grid collapses correctly inside a narrow container (sidebar test), and the hero's span drops at the small `@container` breakpoint so it never overflows.
- [ ] **`min()` overflow guard** — `minmax(min(⟨cell⟩, 100%), 1fr)` present; no horizontal scroll at 320px.
- [ ] **Subgrid alignment** — card headers/footers line up across cells with no fixed heights and no JS measuring.
- [ ] **Hero reads as focal point** — via *content scale* (`cqi` type + one oversized element), not just the larger footprint.
- [ ] **Reveal is progressive enhancement** — cells are fully visible with zero JS / zero scroll-animation support; native `view()` path is `@supports`-gated; GSAP fallback loads only when `!CSS.supports('animation-timeline: view()')`, single-RAF, `once: true`.
- [ ] **Reduced-motion verified** — flip the OS flag live: no stagger, cells static and visible; both the native `@media` gate and the GSAP `REDUCE` early-return fire.
- [ ] **Real landmarks/links** — `<ul role="list">` + `<article>`/`<a>`, not `div`s with click handlers.
- [ ] **Focus order = DOM order** — `dense`/`order` moved pixels only; tab sequence is authored source order (hero first); `:focus-visible` ring not clipped by the reveal transform.
- [ ] **One accent, WCAG-AA** — single accent token clears contrast on its cell; everything else restrained. Then run the full `craft-and-performance.md` pre-ship checklist.
