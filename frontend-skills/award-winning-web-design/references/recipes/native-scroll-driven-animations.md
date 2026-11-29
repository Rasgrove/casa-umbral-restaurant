# Recipe — Native scroll-driven animation, pure CSS (`view()` / `scroll()` timelines, zero JS)

**What this builds:** five complete, copy-paste-runnable scroll-choreography blocks — reveal-on-enter, a staggered entrance, a sticky-section pinned crossfade, a reading-progress bar, and a parallax layer — driven entirely by CSS scroll timelines. **No scroll listener, no `IntersectionObserver`, no ScrollTrigger, no Lenis, no npm.** The browser binds keyframe *progress* to scroll *position* and runs it on the compositor, so it survives a busy main thread and adds **zero JS and zero dependency bytes**. **When to use:** any scroll choreography inside a single self-contained `index.html` — which is every template in `../templates/`. Two of the library's scroll recipes (`hero-lenis-gsap-webgl.md`, `horizontal-scroll-section.md`) assume npm/CDN dependencies, which the templates convention forbids (one file, all CSS/JS inline, zero CDN JS). `scroll-count-up.md` already clears that bar on its primary path — a registered `@property` counted in CSS, triggered by an inline `IntersectionObserver` that only toggles a class — as do the pure-CSS scroll-state queries in `motion-and-scroll.md` §12. What this recipe adds is the full choreography vocabulary — reveal, stagger, pin, parallax, progress — with no script at all.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap selectors, ranges, distances, and copy for the brief.

> **Cross-links (read alongside):** the fragment-level version of the mechanic is `motion-and-scroll.md` §11 (its `@supports` gate and named-timeline snippet included); this recipe is the assembled, shippable form. The GSAP-based pin is `horizontal-scroll-section.md`; the closest grid analogue is `bento-grid-system.md` §5b, which stages cells off each cell's *own* `view()` timeline rather than §4's range offsets — and whose "add a tiny `nth-child` `animation-delay`" tip is the inert pattern §4 exists to replace. Easing vocabulary for scrubbed motion is `motion-easing-and-timing.md` — its §7 (CSS-native parity) is the half that survives here, because scrubbed ≠ timed and the duration/delay half is inert on a progress timeline (§8 below). Reduced-motion, focus, and INP gates defer to `craft-and-performance.md`; the checklist at the bottom points at it, it does not replace it.

---

## 1. The mechanism in four lines

| Declaration | What it binds progress to |
|---|---|
| `animation-timeline: view()` | **the element's own traversal of the scrollport** — 0% as it starts entering, 100% as it finishes leaving |
| `animation-timeline: scroll(root block)` | **a scroll container's own progress** — 0% at scroll top, 100% at scroll bottom (`root` = document scroller) |
| `animation-range: entry 0% cover 40%` | **which slice** of that traversal drives it (`entry` / `exit` / `cover` / `contain`; start and end may name different ranges) |
| `timeline-scope: --name` + `view-timeline-name: --name` | lets a timeline declared on **one** element drive an animation on a **non-descendant** — how a top-of-page progress bar is driven by the article body (§5) |

`animation-duration` is meaningless here (scroll position *is* the clock) and `animation-delay` does nothing (§8). Stagger comes from `animation-range` offsets, not delays — that is why §4 is written the way it is.

---

## 2. The authoring law — finished state is the default, animation is the enhancement

**This is the point of the recipe, not a footnote.** Three rules, in this order, on every block below:

1. **Author the FINISHED state as the plain default.** Put the animation inside `@supports (animation-timeline: view())`. A browser without scroll timelines must render finished, readable content — never a stuck `opacity: 0`, never an off-screen `translate`. This is the CSS-side expression of the library's **NO-JS SAFETY** law: the hidden state may only exist where the thing that restores it is *proven* to exist.
2. **Wrap the whole thing in `@media (prefers-reduced-motion: no-preference)`.** Not `reduce` + `animation: none` — the positive gate, so the animation is never even armed.
3. **`animation-fill-mode: both`** (the `both` in the `animation:` shorthand) so the element holds its end state outside the range instead of snapping back to the `from` keyframe once it has scrolled past.

```css
/* The shape every block in this file uses. Read it once; it repeats verbatim. */
.⟨thing⟩ {
  /* FINISHED STATE — visible, in position, correct. This is what non-supporting
     browsers and reduced-motion users get. Nothing here hides anything. */
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry) {
    .⟨thing⟩ {
      animation: ⟨name⟩ linear both;   /* shorthand FIRST — see §8 gotcha 1 */
      animation-timeline: view();      /* then the timeline */
      animation-range: entry 0% cover 40%;
    }
  }
}
```

Why the double gate and not one: `@supports` alone would still animate for motion-averse users on Chromium; `@media` alone would still hide content in a browser that ignores `animation-timeline` (the shorthand would fall back to the *time* timeline and play the whole thing once at page load — a flash, not a scroll effect). Both, always.

---

## 3. Block A — reveal on enter (the workhorse)

```html
<section class="⟨section⟩">
  <h2 class="reveal">⟨Section heading⟩</h2>
  <p class="reveal">⟨Body copy that is fully readable with CSS animation unsupported.⟩</p>
  <figure class="reveal">⟨inline SVG / gradient panel⟩</figure>
</section>
```

```css
/* DEFAULT: nothing is hidden. No opacity:0, no transform. */
.reveal { /* finished state — intentionally empty */ }

@keyframes reveal-rise {
  from { opacity: 0; translate: 0 2rem; }   /* ⟨rise distance⟩ */
  to   { opacity: 1; translate: 0 0; }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry) {
    .reveal {
      animation: reveal-rise linear both;
      animation-timeline: view();
      /* Starts the moment the element's top edge enters the scrollport, finishes
         at 40% of the full cover range — i.e. well before it reaches centre. */
      animation-range: entry 0% cover 40%;
    }
  }
}
```

Use the standalone `translate` property, not `transform: translateY()`, so the reveal cannot clobber a `transform` the layout already depends on (rotation on a collage card, a `scale` hover). The two compose independently.

**Above-the-fold behaviour, by design:** an element already in the viewport at load has its `entry` range already complete, so it renders at 100% progress — finished — immediately. That is correct and is why default-finished authoring is safe. It also means a hero reveal will *never visibly play*. Don't spend the signature move above the fold; give the hero a plain timed entrance (`motion-easing-and-timing.md`) and start the scroll choreography at the second section.

---

## 4. Block B — staggered entrance from `animation-range` offsets (NOT delays)

Items on the same row cross the scrollport at the same moment, so `view()` alone reveals them simultaneously. `animation-delay` cannot fix this — it is a *time* offset and a progress timeline has no time. Offset the **range** instead: each item starts its reveal a few percent later along the same traversal.

(`bento-grid-system.md` §5b still suggests a small `nth-child`-stepped `animation-delay` for intra-row stagger. On the `view()` timeline it declares, that delay is inert — no error, no stagger. Treat it as a known correction pending in that file and use range offsets here.)

```html
<ul class="stagger" role="list">
  <li class="stagger__item" style="--i: 0">⟨Item 1⟩</li>
  <li class="stagger__item" style="--i: 1">⟨Item 2⟩</li>
  <li class="stagger__item" style="--i: 2">⟨Item 3⟩</li>
  <li class="stagger__item" style="--i: 3">⟨Item 4⟩</li>
</ul>
```

```css
.stagger__item { /* finished state — visible, in the grid, nothing hidden */ }

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry) {
    .stagger__item {
      animation: reveal-rise linear both;         /* reuse §3's keyframes */
      animation-timeline: view();
      /* BOTH endpoints name the SAME range (cover), so --i shifts an
         identical-length window later along an identical traversal.
         ⟨8%⟩ per item; keep (items - 1) * step + end <= 100% so the last
         item still completes before its cover range runs out.
         (cover 0% and entry 0% are the same instant — the element's first
         pixel touching the scrollport — so nothing is lost by using cover.) */
      animation-range:
        cover calc(0%  + var(--i) * 8%)
        cover calc(30% + var(--i) * 8%);
    }
  }
}
```

Four items stepping 8% apart = a 24% spread — three gaps, not four: `(items − 1) × step`, the same arithmetic as the cap in the rule above. Visible as a cascade, short enough that nothing is still animating when the reader's eye arrives. Above ~6 items the last one lags badly; either shrink the step or split the grid into two ranges. Cap the arithmetic yourself: percentages that push past the end of the range simply never complete, and the item stays mid-animation forever.

**Do not straddle two range names on one stagger.** `entry X% cover Y%` is fine for a single element (§3), but with `--i` in both endpoints it steps by 8% of `entry` on one side and 8% of `cover` on the other — two different scroll distances (`cover` ≈ element height + viewport height; `entry` is only the element's own height). Later items would then get progressively *longer* windows, not merely later ones, and the `(items - 1) * step + end <= 100%` rule stops holding because the two 100%s are not the same length.

---

## 5. Block C — reading-progress bar via `timeline-scope`

Two alternatives. The unscoped one tracks the **whole document**; the scoped one tracks the **article body only** (excludes header and footer, so the bar hits 100% at the last paragraph rather than at the bottom of the page furniture) and is the reason `timeline-scope` exists.

```html
<body>
  <div class="progress" aria-hidden="true"><span class="progress__bar"></span></div>
  <main>
    <article class="article">⟨long-form content⟩</article>
  </main>
</body>
```

**Ship exactly one of the two blocks below.** They are alternatives, not layers: in a supporting browser both `@supports` conditions are true, so pasting both leaves (b) silently winning on cascade order. Copy one, delete the other.

Both are self-contained, and that is deliberate: the track (`.progress`) is declared *inside* the `@supports` block alongside the bar, so a non-supporting browser gets nothing at all. Outside the block there is no permanently-full bar (a stuck 100% bar is a lie) and no empty 3px rule stranded across the top of the viewport either.

```css
/* Shared keyframe. Renders nothing on its own. */
@keyframes progress-grow { from { scale: 0 1; } to { scale: 1 1; } }
```

```css
/* ══ VARIANT (a) — whole-document progress. No scope, no timeline name needed. ══ */
@supports (animation-timeline: scroll()) {
  .progress {
    position: fixed; inset-block-start: 0; inset-inline: 0; z-index: 10;
    block-size: 3px; background: ⟨var(--rule)⟩;
  }
  .progress__bar {
    display: block; block-size: 100%; background: ⟨var(--accent)⟩;
    scale: 0 1; transform-origin: left center;
    animation: progress-grow linear both;
    animation-timeline: scroll(root block);
  }
}
```

```css
/* ══ VARIANT (b) — article-scoped progress. Delete variant (a) if you ship this. ══
   The bar is NOT a descendant of .article, so the timeline must be published into
   a shared ancestor's scope. Test `timeline-scope` as well: it shipped one
   Chromium version later than the rest of the family (116 vs 115), and in that
   window the two-clause condition passes, the name resolves to no timeline,
   and the bar sits frozen at `scale: 0 1`. */
@supports (animation-timeline: view()) and (animation-range: contain)
     and (timeline-scope: --article) {
  body     { timeline-scope: --article; }
  .article { view-timeline: --article block; }   /* = view-timeline-name + -axis */

  .progress {
    position: fixed; inset-block-start: 0; inset-inline: 0; z-index: 10;
    block-size: 3px; background: ⟨var(--rule)⟩;
  }
  .progress__bar {
    display: block; block-size: 100%; background: ⟨var(--accent)⟩;
    scale: 0 1; transform-origin: left center;
    animation: progress-grow linear both;
    animation-timeline: --article;
    animation-range: contain 0% contain 100%;    /* article top at scrollport top → article bottom at scrollport bottom */
  }
}
```

`timeline-scope` must sit on an element that is an ancestor of **both** the timeline's owner and the animated element — `body` or `:root` for a fixed bar. Variant (b) needs `contain`, which is degenerate for an article shorter than the viewport (see §8 gotcha 4).

**Reduced motion — the deliberate exception.** This block is *not* wrapped in `no-preference`. A progress bar is direct manipulation: it moves exactly and only as far as the reader's own scroll gesture, adds no independent motion, and is information rather than decoration. That is the one block here where keeping it on for reduced-motion users is defensible — but make it a decision you can defend, not an oversight. If the bar has any flourish beyond 1:1 scale (a pulse, a colour sweep, a spring), gate that flourish behind `no-preference` like everything else.

---

## 6. Block D — sticky-section pinned crossfade

A tall section with a sticky stage; panels crossfade as the section scrolls through. **The fallback here is not "finished state" — it is "no pinning at all",** because three stacked panels all at `opacity: 1` is a mess, not a finished design. So the sticky, the tall height, and the stacking *all* live inside the `@supports` block; the default is a plain vertical stack of panels that reads perfectly on its own.

```html
<section class="pin">
  <div class="pin__stage">
    <article class="pin__panel" style="--i: 0"><h3>⟨Panel one⟩</h3><p>⟨…⟩</p></article>
    <article class="pin__panel" style="--i: 1"><h3>⟨Panel two⟩</h3><p>⟨…⟩</p></article>
    <article class="pin__panel" style="--i: 2"><h3>⟨Panel three⟩</h3><p>⟨…⟩</p></article>
  </div>
</section>
```

```css
/* DEFAULT: ordinary flow. Three panels, one after another, fully readable.
   No height hack, no sticky, no stacking, no hidden panels. */
.pin__panel + .pin__panel { margin-block-start: ⟨4rem⟩; }

@keyframes pin-panel {
  0%, 12%   { opacity: 0; translate: 0 1.5rem; }
  28%, 72%  { opacity: 1; translate: 0 0; }
  88%, 100% { opacity: 0; translate: 0 -1.5rem; }
}

/* The LAST panel has nothing to hand over to — no exit phase, so it holds
   visible through release instead of leaving an empty pinned stage. */
@keyframes pin-panel-last {
  0%, 12%   { opacity: 0; translate: 0 1.5rem; }
  28%, 100% { opacity: 1; translate: 0 0; }
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: contain) {
    .pin        { block-size: 300svh; view-timeline: --pin block; }  /* ⟨100svh per panel⟩ */
    .pin__stage { position: sticky; inset-block-start: 0; block-size: 100svh;
                  display: grid; place-items: center; }
    .pin__panel { grid-area: 1 / 1; }                                /* stack all three */
    /* Reset the default gap at MATCHING specificity. A plain `.pin__panel` rule
       is (0,1,0) and loses to the (0,2,0) `+` rule above — conditional group
       rules add no specificity — so panels 2–3 would keep the ⟨4rem⟩ margin and,
       centred as margin boxes, sit ~2rem low: a jump on every crossfade. */
    .pin__panel + .pin__panel { margin-block-start: 0; }

    .pin__panel {
      animation: pin-panel linear both;
      animation-timeline: --pin;        /* descendants can read an ancestor's named timeline
                                           directly — no timeline-scope needed here */
      /* Each panel owns one third of the pinned duration. 100 / ⟨panel count⟩ = 33.333. */
      animation-range:
        contain calc(var(--i) * 33.333%)
        contain calc((var(--i) + 1) * 33.333%);
    }
    /* Longhand only — animation-name does NOT reset animation-timeline/-range,
       so this override is safe after the shorthand above (§8 gotcha 1). */
    .pin__panel:last-child { animation-name: pin-panel-last; }
  }
}
```

`contain` on a section taller than the viewport maps exactly to the period the sticky stage is pinned — 0% when the section's top reaches the scrollport top, 100% when its bottom reaches the scrollport bottom. That alignment is why `contain` and not `cover` here.

**Panel N never fades out.** `contain 100%` is also the release point, and `animation-fill-mode: both` holds whatever the keyframe ended on for the rest of the scroll. With the generic `pin-panel` curve the last panel would hit `opacity: 0` right as the stage unsticks, so the reader watches an empty stage scroll away for the remaining viewport of section. Hence the separate `pin-panel-last` keyframe — same entrance, no exit. Drive the timeline from the tall `.pin`, never from the sticky `.pin__stage`: a sticky element's own `view()` progress is measured against its sticky-constrained position, which stalls while it is pinned.

Use `svh`, not `vh`, for the stage — mobile browser chrome changes `vh` mid-scroll and the pin visibly jumps.

---

## 7. Block E — parallax layer

```html
<div class="hero">
  <div class="hero__layer hero__layer--back" aria-hidden="true"></div>
  <div class="hero__layer hero__layer--mid"  aria-hidden="true"></div>
  <h1 class="hero__title">⟨Headline⟩</h1>
</div>
```

```css
/* `clip`, deliberately — NOT `hidden`. Both crop the layers' -10% bleed, but `clip`
   forbids scrolling by any mechanism and so is not a scroll container, which leaves
   the view() timelines below measuring against the real scrollport. §8 gotcha 3. */
.hero { position: relative; overflow: clip; }
.hero__layer { position: absolute; inset: -10% 0; background: ⟨CSS gradient / inline SVG data-URI⟩; }

/* DEFAULT + reduced motion: layers sit at their composed mid-offset, so the
   design still reads as layered depth with zero motion. Do NOT leave them at 0. */
.hero__layer--back { translate: 0 -3%; }
.hero__layer--mid  { translate: 0  2%; }

@keyframes drift-back { from { translate: 0 -8%; } to { translate: 0  6%; } }
@keyframes drift-mid  { from { translate: 0  6%; } to { translate: 0 -4%; } }

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .hero__layer--back { animation: drift-back linear both; animation-timeline: view(); animation-range: cover; }
    .hero__layer--mid  { animation: drift-mid  linear both; animation-timeline: view(); animation-range: cover; }
  }
}
```

That mid-offset default is the "REAL per-effect fallback" the craft floor asks for: a parallax whose reduced-motion state is every layer at `translate: 0` collapses the composition flat. Bake the resting offset into the default and let the animation depart from it.

`animation-range: cover` (bare, no percentages) is the full traversal — enters at 0%, fully exited at 100%. It is the right range for parallax specifically because you *want* the drift to continue the whole time the element is on screen.

---

## 8. Gotchas (read before you ship)

- **The `animation` shorthand resets `animation-timeline` and `animation-range`.** Order is load-bearing: put `animation: name linear both;` **first**, `animation-timeline` / `animation-range` **after**. Reversed, they are reset to `auto` / `normal` and the animation silently binds to the *document time* timeline — so instead of scrubbing, it plays once, at page load, for everything on the page at once. This failure looks like "my reveals all flash on load", and the CSS looks correct.
- **`animation-delay` does nothing; `animation-duration` does nothing.** Both are time-based and a progress timeline has no clock. Every stagger must be expressed as `animation-range` offsets (§4). If you inherited a stagger built on `--i * 0.1s` delays, it will produce zero visible stagger and no error.
- **`overflow: hidden|auto|scroll` creates a scroll container; `overflow: clip` does not — and `view()` measures against the *nearest* scroll container.** `hidden` still permits programmatic scrolling, so per CSS Overflow 3 the box is a scroll container and silently retargets every `view()` timeline inside it; reveals then fire instantly, never, or at the wrong scroll position. `clip` forbids scrolling through any mechanism, so it crops without creating a scroll container (§7 uses it for exactly that reason). The usual real-world offender is `overflow-x: hidden` on `html`/`body`, pasted in to kill a horizontal-overflow bug: when one axis is `hidden` the other computes to `auto`, and the whole document scroller moves under your timelines. `overflow-x: clip` is the drop-in fix. When a reveal misbehaves, walk up the ancestor chain looking for a scrolling `overflow` before touching the ranges.
- **Ranges degenerate at both size extremes.** Subject *taller* than the viewport: `entry 0% entry 100%` spans the element's own height in scroll distance, so a 200svh figure takes two screens to finish fading in — use `entry 0% cover N%` or hang the timeline on a short sentinel element. Subject (or article) *shorter* than the viewport: `contain` is degenerate — it never fully contains — so §5's variant (b) progress bar and the §6 pin both misbehave; guard short articles with `scroll(root block)` instead.
- **Animate `opacity`, `translate`, `scale`, `rotate`, `transform` — nothing else.** These composite; a scroll-driven animation on `height`, `top`, `filter`, `box-shadow`, or `background-position` is main-thread layout/paint work re-run on every scroll frame, which reintroduces exactly the jank the JS version had, only now with no way to throttle it. The compositor guarantee is the entire reason to prefer this over a scroll listener; spend it carefully.

---

## 9. Support — stated honestly, verified, and re-checkable

Verified 2026-07 against MDN, the WebKit release blog, and the Interop 2026 focus-area list. **Re-confirm on MDN BCD / webstatus.dev / caniuse at write time — do not paste these as gospel.**

| Engine | Status |
|---|---|
| **Chromium (Chrome / Edge)** | Shipped in stable. caniuse lists first support at **115** for `animation-timeline: view()`. |
| **Safari (WebKit)** | Shipped in **Safari 26.0**; later 26.x releases moved it to the compositor thread and fixed range-progress bugs. |
| **Firefox** | **Not shipped in stable.** The Interop 2026 project lists **Scroll-driven Animations** among its focus areas (`wpt.fyi/interop-2026`), so it is actively being worked on — read current status off that dashboard, not off this row. |
| **Baseline** | MDN labels `animation-timeline` **"Limited availability"** — explicitly *not* Baseline, because it does not work in some of the most widely-used browsers. |
| **Global usage** | caniuse showed ≈84% at the time of writing — a number that moves; look it up rather than quoting this row. |

**No fabricated support claims.** The only valid Baseline states are *Limited* / *Newly available* / *Widely available* — do not invent a fourth. Do not print any version number or flag name you cannot confirm on MDN BCD / webstatus.dev at write time — "Firefox N ships it" is precisely the kind of sentence a public audit catches, and at least one such claim surfaced during research that could not be confirmed. Firefox support is also the row most likely to go stale first, so re-read it from the dashboard rather than from this table.

**The fallback is free and automatic.** A browser that does not support scroll timelines never enters the `@supports` block, so it renders the finished default: content visible, layout intact, no pin, no parallax, no bar. That is why this is safe to ship as an unconditional enhancement, and why it carries the whole choreography vocabulary in a zero-dependency single-file template without a line of script.

---

## 10. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Disable CSS animations entirely (or test in a non-supporting browser): every word is still readable and every element is in position.** No `opacity: 0`, no off-screen `translate`, no collapsed layout survives outside `@supports`. If anything disappears, the finished state was not the default.
- [ ] **`@supports (animation-timeline: view())` wraps every animation** — plus `and (animation-range: entry|contain)` wherever a named range is used, and `and (timeline-scope: --name)` wherever the timeline is published into a scope (§5 variant (b)): it shipped later, so the shorter condition passes while the name resolves to nothing.
- [ ] **`@media (prefers-reduced-motion: no-preference)` wraps every decorative block** — reveals, stagger, pin, parallax. Flip the OS flag live and confirm: no motion, and the parallax layers hold their composed mid-offset rather than collapsing to 0.
- [ ] **`animation:` shorthand declared BEFORE `animation-timeline` / `animation-range`** in every rule — the shorthand resets them, and the symptom is a page-load flash, not an error.
- [ ] **`animation-fill-mode: both`** on every scroll-driven animation, so elements hold their end state after the range instead of snapping back.
- [ ] **Stagger is built from `animation-range` offsets, not `animation-delay`** — delays are inert on a progress timeline — and **both endpoints of a staggered range name the same range** (`cover … cover`, not `entry … cover`), or later items get longer windows rather than later ones.
- [ ] **Only compositable properties animated** (`opacity` / `translate` / `scale` / `rotate` / `transform`); no `height`, `top`, `filter`, or `box-shadow` in a scroll-driven keyframe.
- [ ] **No unintended scroll container** — no `overflow: hidden|auto|scroll` ancestor between a `view()` subject and the viewport unless you meant it (check `overflow-x: hidden` on `html`/`body` first). `overflow: clip` is safe: it crops without becoming a scroll container.
- [ ] **Only one progress-bar variant pasted** (§5 (a) *or* (b)) — both `@supports` blocks match in a supporting browser and the later one wins silently.
- [ ] **The last pinned panel has no exit phase** — it holds visible through release instead of leaving an empty stage to scroll away.
- [ ] **Range extremes tested** — resize to 375px and to a tall desktop: taller-than-viewport subjects still complete; short articles do not break the `contain`-based progress bar or pin.
- [ ] **Sticky sections use `svh`, not `vh`**, and the timeline hangs on the tall section, never on the sticky child.
- [ ] **`timeline-scope` sits on a common ancestor** of both the timeline owner and the animated element (only needed for non-descendants — descendants read an ancestor's named timeline directly).
- [ ] **No fabricated support claims** — support re-confirmed on MDN BCD / webstatus.dev / caniuse at write time; Baseline stated as one of *Limited* / *Newly available* / *Widely available* only; no invented Firefox version, flag name, or date.
- [ ] **Zero JS, zero dependency bytes** — the CSS itself is bytes, but this recipe adds no script and nothing to fetch; if a scroll listener, observer, or library crept back in, the file no longer qualifies for a single self-contained template.
- [ ] **Then run the full `craft-and-performance.md` pre-ship checklist** — one `<h1>`, landmarks, `:focus-visible`, LCP/INP, and 375px overflow apply to scroll-animated pages too.
