# Motion & Scroll Recipes

Copy-pasteable recipes for scroll choreography and load/route motion on award-caliber sites. When a brief calls for scroll-linked reveals, pinning, horizontal scroll, parallax, preloaders, or page transitions, pull the matching pattern below, adapt the selectors/timing, and ship the `prefers-reduced-motion` fallback that ships with it — every pattern here includes one and it is non-negotiable.

---

## 0. The award-caliber motion model (read first)

The "wow" is never one big effect. It is **layered**: a single smooth-scroll engine driving one virtual scroll position, with scrubbed reveals, pinned acts, depth parallax, and velocity-reactive micro-motion stacked on top — all gated behind reduced-motion. Two rules govern the whole file:

1. **Native first, GSAP/WebGL for the 20%.** CSS scroll-driven animations and View Transitions run in the **compositor**, off the main thread — automatically jank-free and interruption-safe. Use them for reveals, progress, sticky-state, parallax, and page transitions (the 80%). Reach for GSAP ScrollTrigger only for pinned timeline scrubbing with complex sequencing; reach for WebGL only for shaders/3D/particles (§22).
2. **Animate only `transform`, `opacity`, `filter`, and registered `@property` values.** Never animate `top`/`left`/`margin`/`height`/`width` — those trigger layout and thrash. `clip-path` is compositor-safe and is the correct tool for wipes.

**Easing vocabulary** (use these names consistently):
- Reveals / enters: `power3.out`, `expo.out`, or `cubic-bezier(0.16,1,0.3,1)`.
- Overlays / curtains / morphs: `power3.inOut` or `cubic-bezier(0.76,0,0.24,1)`.
- Text: `expo.out`.
- Organic / SVG morph: `sine.inOut`.
- Signature "hop" ease (Codrops house): `cubic-bezier(0.56,0,0.35,0.98)` — define once with GSAP `CustomEase` and reuse for brand consistency.

**Timing instincts:** page transitions feel premium at **0.8–1.25s** (0.3s reads abrupt, 2s+ annoys on repeat). Stagger: chars `0.01–0.02s`, lines `0.04s`, cards/images `0.08–0.1s`, or `stagger:{amount:0.25}` to fit a fixed window regardless of count.

> **Browser-support numbers verified against caniuse.com / MDN Baseline as of 07/2026 — re-check before relying on any `@supports` gate; native-CSS support dates move fast.**

---

## 1. Smooth scroll foundation (Lenis)

**Lenis** (darkroom.engineering) is framework-agnostic, ~4kb, keeps native anchor/DOM behavior, and is the default in the React/Next award scene. The package is plain `lenis` (not `@studio-freight/lenis`).

**Canonical Lenis + GSAP ScrollTrigger wiring — one RAF loop.** This is the single most-botched detail: run *one* requestAnimationFrame loop or you get jitter.

```js
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false })
lenis.on('scroll', ScrollTrigger.update)            // keep ST in sync with virtual scroll
gsap.ticker.add((time) => lenis.raf(time * 1000))   // single RAF; ticker is in s, lenis wants ms
gsap.ticker.lagSmoothing(0)                          // no catch-up jump after tab blur
```

**Settings that matter:**
- `lerp` (0.08–0.12) gives a snappier, more controllable feel than `duration`; only one of the two applies — prefer `lerp`.
- **Mobile: leave `syncTouch: false`.** Emulating momentum on touch fights the OS and feels laggy. Top studios let touch scroll natively. (`smoothTouch` was renamed `syncTouch` in current versions.)

**Pitfalls:**
- Never run Lenis `autoRaf:true` *and* drive `lenis.raf()` from `gsap.ticker` — double RAF = visible jitter.
- Pinning works under Lenis because ScrollTrigger reads the same virtual scroll position.

**Alternative — GSAP ScrollSmoother** (tightly coupled to ScrollTrigger; shines for `data-speed` parallax):

```js
ScrollSmoother.create({
  wrapper: '.wrapper', content: '.content',
  smooth: 1.2, effects: true, normalizeScroll: true,
})
```
`effects:true` enables `data-speed`/`data-lag`. `normalizeScroll:true` fixes address-bar resize jank and inconsistent wheel deltas on mobile Chrome. Pinned elements **must live inside the smooth `content` wrapper**.

**Reduced motion:** destroy the smooth engine entirely so the OS handles scroll natively.
```js
if (matchMedia('(prefers-reduced-motion: reduce)').matches) lenis?.destroy()
```

---

## 2. ScrollTrigger mental model

A ScrollTrigger maps a scroll range (`start`→`end`) to either toggle states or scrubbed progress. Defaults: `start:"top bottom"`, `end:"bottom top"`.

```js
gsap.to('.box', {
  y: -200,
  scrollTrigger: {
    trigger: '.box', start: 'top 80%', end: 'bottom 20%',
    scrub: 1,                                  // number = smoothing seconds; true = hard-link
    toggleActions: 'play none none reverse',   // only for non-scrub (fire-and-forget) triggers
    invalidateOnRefresh: true,
  },
})
```

- **`scrub`** → scroll-linked timelines (the cinematic look). **`toggleActions`** → fire-and-forget reveals.
- `scrub: 1` (a number, not `true`) smooths the catch-up and is almost always nicer.
- **`invalidateOnRefresh: true`** recomputes start values (e.g. responsive `y` in `vh`) on resize. Without it, pinned/parallax values go stale.
- Use **function-based values** so they re-evaluate on refresh: `x: () => -(track.scrollWidth - innerWidth)`.

**Refresh discipline.** ScrollTrigger caches positions at init. Anything that changes layout *after* init — fonts loading, images decoding, accordion opening, route change — requires `ScrollTrigger.refresh()`. Register a `load` / `document.fonts.ready` listener; in SPAs call `ScrollTrigger.refresh()` after route transitions. **Debounce** it — never call on every resize event.

---

## 3. Pinning (the pinned "act")

```js
ScrollTrigger.create({
  trigger: '.panel', pin: true, pinSpacing: true,
  start: 'top top', end: '+=1200', anticipatePin: 1,
})
```

- `anticipatePin: 1` prevents a flash/jump when scrolling fast into a pin.
- **Never animate the pinned element itself** — animate its children. Pinning wraps the element in a pin-spacer and switches it to `position:fixed`; tweening the pinned node breaks measurements.
- **Do not combine native CSS `position:sticky` with GSAP `pin` on the same node** — pick one mechanism.
- Under ScrollSmoother, the pinned element must be inside the smooth `content` wrapper.

**Seen on (pinned scrollytelling):** [lusion.co](https://lusion.co), [activetheory.net](https://activetheory.net), [darkroom.engineering](https://darkroom.engineering) — *verify the site is still live before citing in client work — studio sites rotate.*

---

## 4. Horizontal / sideways scroll

Drive horizontal motion from vertical scroll: pin a track, tween its `x`, and nest inner triggers via `containerAnimation`.

```js
const track = document.querySelector('.track')
const tween = gsap.to(track, {
  x: () => -(track.scrollWidth - innerWidth),
  ease: 'none',                                // MANDATORY — containerAnimation math breaks otherwise
  scrollTrigger: {
    trigger: '.track-wrap', pin: true, scrub: 1,
    end: () => '+=' + (track.scrollWidth - innerWidth),
    invalidateOnRefresh: true,
  },
})

// Animate items as they cross the viewport horizontally:
gsap.from('.card', {
  opacity: 0, y: 40,
  scrollTrigger: { trigger: '.card', containerAnimation: tween, start: 'left 80%' },
})
```

**Critical:** the container tween must be `ease:'none'`. Always compute width via function-based `end`/`x` so resize is correct.

**Seen on (horizontal scroll):** [cuberto.com](https://cuberto.com), [Awwwards horizontal-scroll collection](https://www.awwwards.com/inspiration/horizontal-scroll-workspace-studio) — *verify the site is still live before citing in client work — studio sites rotate.*

**Reduced motion:** drop the horizontal mechanic; let the track wrap normally and scroll vertically.
```js
const mm = gsap.matchMedia()
mm.add('(prefers-reduced-motion: no-preference)', () => { /* pin + horizontal tween here */ })
// reduce branch: do nothing — section becomes a normal vertical list
```

---

## 5. Sticky stacked cards

**Route A — pure CSS (cheapest, accessible, degrades gracefully):** each card `position:sticky` inside a tall section; later cards slide up and overlap earlier ones. Zero JS.

```css
.stack__card { position: sticky; top: 6rem; }
```

Add depth with a scrub timeline that scales/dims cards as they're covered:

```js
gsap.utils.toArray('.stack__card').forEach((card) => {
  gsap.to(card, {
    scale: 0.9, filter: 'brightness(0.6)',
    scrollTrigger: { trigger: card, start: 'top top+=80', end: '+=420', scrub: true },
  })
})
```

**Pitfall:** don't `pin` every card *and* use CSS sticky — pick one. CSS-sticky stacks survive reduced motion unchanged; only gate the scale/dim enhancement.

---

## 6. Marquee / ticker (infinite loop)

Use GSAP's official **`horizontalLoop` helper** (xPercent-based, so it survives resize and returns a timeline with `next()/previous()/toIndex()`). Make it **scroll-velocity-reactive**:

```js
const loop = horizontalLoop('.marquee__item', { repeat: -1, speed: 1, paddingRight: 32 })
ScrollTrigger.create({
  onUpdate: (self) => loop.timeScale(self.direction === 1 ? 2 : -2), // speed up + flip with scroll dir
})
```

**Pitfall:** CSS-duplicate marquees (copy the strip twice + `animation: scroll linear infinite`) are simpler but desync on resize and can't react to velocity. The GSAP helper is the award-grade choice.

**Reduced motion:** stop the loop; show the content static. With the CSS approach, `@media (prefers-reduced-motion: reduce){ .marquee__item { animation: none } }`. With GSAP, gate creation inside `matchMedia` `no-preference`.

---

## 7. Parallax & velocity skew

**Parallax — cheapest with ScrollSmoother `data-speed`:**
```html
<img data-speed="0.85" />     <!-- <1 lags behind scroll -->
<h2 data-speed="1.15">…</h2>  <!-- >1 leads ahead of scroll -->
```

**Manual parallax (Lenis-friendly):**
```js
gsap.to('.bg', { yPercent: -15, ease: 'none', scrollTrigger: { trigger: '.bg', scrub: true } })
```
Always animate `transform`/`yPercent`, never `top`/`margin`.

**Velocity-driven skew** — the signature "speed warps the page" move:
```js
const skewSetter = gsap.quickSetter('.skewElem', 'skewY', 'deg')  // bypasses per-frame tween creation
const clamp = gsap.utils.clamp(-12, 12)                          // cap the warp
const proxy = { skew: 0 }

ScrollTrigger.create({
  onUpdate: (self) => {
    const skew = clamp(self.getVelocity() / -300)
    if (Math.abs(skew) > Math.abs(proxy.skew)) {
      proxy.skew = skew
      gsap.to(proxy, {
        skew: 0, duration: 0.8, ease: 'power3', overwrite: true,
        onUpdate: () => skewSetter(proxy.skew),
      })
    }
  },
})
```
The same `getVelocity()` pattern drives scale-on-velocity and blur-on-velocity.

**Reduced motion:** parallax is a vestibular trigger — drop it entirely. Keep opacity fades only.

---

## 8. Scrub-linked text reveals (SplitText)

GSAP went fully free in April 2025 (incl. SplitText, MorphSVG, DrawSVG) via Webflow — no excuse not to use it. **Requires GSAP 3.13+ for the rewritten SplitText (`autoSplit`/`mask`, ~50% smaller) — older pinned versions will throw on `autoSplit`.**

```js
const split = SplitText.create('.headline', { type: 'lines,words', mask: 'lines', autoSplit: true })
gsap.from(split.words, {
  yPercent: 120, opacity: 0, stagger: 0.04, duration: 0.8, ease: 'expo.out',
  scrollTrigger: { trigger: '.headline', start: 'top 80%' },
})
```

- `mask: 'lines'` wraps each line in an `overflow:hidden` mask → the clean "rise from behind the line" reveal.
- `autoSplit: true` re-splits responsively; SplitText restores screen-reader text automatically (manual char-splitting destroys a11y — never do it by hand).

**Pitfall:** SplitText must run **after fonts load** or it splits at the wrong widths. `await document.fonts.ready` first; `split.revert()` before re-splitting on resize.

**Reduced motion:** skip the split; fade the whole headline in (or show it instantly).

---

## 9. Section snapping & gesture control (Observer)

For fullPage.js-style one-notch-per-section, use the **Observer** plugin — it unifies wheel/touch/pointer so you fully control transitions:

```js
Observer.create({
  type: 'wheel,touch', tolerance: 10, preventDefault: true,
  onDown: () => gotoSection(current - 1),
  onUp:   () => gotoSection(current + 1),
})
```
**Pitfall:** momentum scrolling fires multiple deltas — guard with an `animating` flag so one gesture = one section.

**Reduced motion:** don't hijack scroll. Disable Observer; let sections scroll natively.

---

## 10. State-to-state layout morphs (Flip)

**Flip** handles the award staple: grid→detail "hero" expand, filter reorder, loader-hero handoff. Record state, mutate the DOM, animate the difference.

```js
const state = Flip.getState('.grid-item, .detail-hero')
mutateDOM()  // move/swap/reparent elements
Flip.from(state, { duration: 0.7, ease: 'power3.inOut', absolute: true })
```
`absolute: true` takes morphing elements out of flow so siblings don't reflow mid-animation.

**Reduced motion:** call `mutateDOM()` without the `Flip.from` — instant swap, no morph.

---

## 11. CSS scroll-driven animations (native, compositor-driven)

Two timeline types replace `IntersectionObserver` + scroll handlers:
- `scroll()` — progress through a **scroll container** (reading bars, scroll-linked nav).
- `view()` — progress of an **element through the viewport** (reveals, parallax).

```css
/* Reading-progress bar — zero JS */
.progress { transform-origin: left; animation: grow linear; animation-timeline: scroll(root block); }
@keyframes grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }

/* Reveal as element crosses the viewport */
@keyframes reveal { from { opacity: 0; translate: 0 40px } to { opacity: 1; translate: 0 0 } }
.card {
  animation: reveal linear both;          /* `both` is mandatory — see pitfall */
  animation-timeline: view();
  animation-range: entry 0% cover 35%;
}
```

- **`animation-range` is the control surface.** Named ranges: `cover` (default, first pixel in → last out), `contain` (only fully visible), `entry`, `exit`. Mix sources: `animation-range: entry 0% cover 40%`.
- **Fill-mode pitfall:** the animation only "exists" inside its range, so the `from` styles aren't applied before the range starts and the element flashes unstyled. Fix with `both` (= `backwards` + `forwards`).
- **Easing trick:** scroll-driven keyframes respect `animation-timing-function`, so a `linear()` multi-stop or tight `cubic-bezier` gives "spring" feel with no JS. Keep it subtle — overshoot on scrubbed motion feels "cursed" because the user controls the clock.

**Seen on (native scroll-driven):** [scroll-driven-animations.style](https://scroll-driven-animations.style) (Bramus / Chrome), [Codrops intro to `scroll()` & `view()`](https://tympanus.net/codrops/2024/01/17/a-practical-introduction-to-scroll-driven-animations-with-css-scroll-and-view/) — *verify the demo is still live before citing in client work — reference sites rotate.*

**Named timelines** decouple the tracked element from the animated one:
```css
main { timeline-scope: --hero; }
.hero { view-timeline: --hero block; }
.sidebar-dot { animation: pulse linear both; animation-timeline: --hero; animation-range: cover; }
```

**Support / progressive enhancement.** Chrome/Edge 115+, Safari 26+; Firefox has it fully implemented but **DISABLED BY DEFAULT** (behind `layout.css.scroll-driven-animations.enabled`) as of mid-2026 — so Firefox users get the un-timelined fallback. **~85% global reach, NOT Baseline.** Gate hard with `@supports` and **always ship the static fallback.** The element is fully styled without the timeline, so this is naturally a PE. The official polyfill does **not** handle named/linked timelines reliably.
```css
@supports (animation-timeline: scroll()) and (animation-range: entry) { /* enhanced */ }
```

**Reduced motion (mandatory):**
```css
@media (prefers-reduced-motion: no-preference) {
  .card { animation: reveal linear both; animation-timeline: view(); }
}
```

---

## 12. Scroll-state container queries (`stuck` / `snapped` / `scrollable`)

Chrome 133+ lets CSS react to browser-managed scroll state — no JS scroll listener. Set `container-type: scroll-state` on the element whose state matters, query from a descendant.

```css
/* Sticky header gains shadow only when actually stuck */
.header-wrap { position: sticky; top: 0; container-type: scroll-state; }
@container scroll-state(stuck: top) {
  .header { box-shadow: 0 5px 15px rgb(0 0 0 / .2); backdrop-filter: blur(8px); }
}

/* Carousel caption animates in only on the snapped card */
.card { container-type: scroll-state; scroll-snap-align: center; }
.card figcaption { translate: 0 100%; transition: translate .4s; }
@container scroll-state(snapped: x) { .card figcaption { translate: 0 0; } }
```
States: `stuck: top|bottom|inline-start|…`; `snapped: x|y|inline|block`; `scrollable: top|right|bottom|left` (great for showing fade gradients only when more content exists). Chrome 133+ only as of 2026 — wrap in `@supports (container-type: scroll-state)` and treat the styled state as a bonus. The `transition` already honors reduced motion if you keep it `transition: none` under `prefers-reduced-motion: reduce`.

---

## 13. Pure-CSS carousels (`::scroll-marker`, `::scroll-button`)

CSS Overflow L5 builds a full carousel — prev/next + dot markers + snap — with no JS:
```css
.carousel { scroll-snap-type: x mandatory; scroll-marker-group: after; }
.slide { scroll-snap-align: center; }
.slide::scroll-marker { content: ""; }                  /* generates a dot */
.carousel::scroll-marker-group { display: flex; gap: .5rem; }
::scroll-marker:target-current { /* active dot styling */ }
.carousel::scroll-button(left)  { content: "‹"; }
.carousel::scroll-button(right) { content: "›"; }
```
Chrome 135+ territory; ship a normal scroll-snap carousel as fallback (markers/buttons just won't render; scrolling still works). Combine with `scroll-state(snapped)` from §12 for active-slide effects.

---

## 14. View Transitions — same-document (SPA)

Wrap any DOM mutation; the browser snapshots old/new and cross-fades by default.

```js
if (document.startViewTransition) document.startViewTransition(() => updateDOM())
else updateDOM()  // graceful fallback
```
Returns `.finished`, `.ready`, `.updateCallbackDone` promises — wrap your router's commit.

**Shared-element "magic move"** (thumbnail → hero): give both the same `view-transition-name`.
```css
.thumb[data-id="42"] { view-transition-name: hero; }   /* same name on the detail page */
::view-transition-old(hero), ::view-transition-new(hero) { animation-duration: .4s; }
```

**Collision-avoidance pattern** (assign the shared name to *only* the clicked element right before the transition, then clear it so no two elements ever hold `hero` at once):
```js
async function openDetail(el) {
  el.style.viewTransitionName = 'hero'                 // tag ONLY the clicked thumbnail
  const transition = document.startViewTransition(() => updateDOM(el))
  try {
    await transition.finished                          // wait out the animation (and any skip/abort)
  } finally {
    el.style.viewTransitionName = ''                   // always release the name — even on abort
  }
}
```
If the destination element is a *different* node, tag it inside `updateDOM()` and clear both in the `finally`. The `finally` is load-bearing: a leftover `hero` on a still-visible node collides on the next navigation and aborts silently.

**Pitfalls:**
- Two visible elements can't share a `view-transition-name` simultaneously — a collision throws and aborts the transition. Assign the name dynamically right before, clear it after `transition.finished` (see pattern above).
- Snapshotting a huge subtree janks. Scope `view-transition-name` only to elements that move; use `view-transition-class` to share rules across many items without unique names. Consider Chrome 140+ scoped `element.startViewTransition`.

---

## 15. View Transitions — cross-document (MPA)

Real multi-page sites get app-like transitions with **CSS only**. Both pages opt in:
```css
@view-transition { navigation: auto; }
```

Directional/typed transitions are decided in JS on the incoming page. **The `pagereveal` listener must be a parser-blocking `<head>` script** (runs before first paint):
```js
addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return
  const from = +new URL(e.activation.from?.url ?? location.href).searchParams.get('p')
  const to   = +new URL(e.activation.entry.url).searchParams.get('p')
  e.viewTransition.types.add(to < from ? 'backwards' : 'forwards')
})
```
```css
html:active-view-transition-type(forwards)  ::view-transition-new(content) { animation-name: slide-in-right }
html:active-view-transition-type(backwards) ::view-transition-new(content) { animation-name: slide-in-left }
```
Use `pageswap` (outgoing) to tag the clicked thumbnail before snapshotting; `pagereveal` (incoming) to tag its destination.

**Caveats:** Chrome/Edge 126+, Safari 18.2+. **Firefox does NOT ship cross-document View Transitions as of mid-2026 — Firefox users get plain navigation (which is a fine fallback).** Keep the typed/directional logic optional. Same-origin only; 4s timeout auto-skips. **Astro `<ClientRouter />` and Nuxt `experimental.viewTransition` ship this in ~2 lines** — treat as enhancement, never a routing dependency.

**Reduced motion (cleanest pattern for both §14 and §15):** wrap all `view-transition-name` declarations in `@media (prefers-reduced-motion: no-preference)` so reduced-motion users fall back to a plain root cross-fade. For a hard kill:
```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```
Reduced motion ≠ no feedback: keep instant opacity changes and the navigation itself; drop translates, scale, parallax, spin, 3D.

---

## 16. `@property` — animatable custom properties

Registering a custom property with a `syntax` makes it interpolatable, unlocking animated gradients, conic angles, and counters that previously needed JS. Baseline-safe (Chrome 85+, Firefox 128+, Safari 16.4+).

```css
@property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.border {
  background: conic-gradient(from var(--angle), #f0f, #0ff, #f0f);
  animation: spin 4s linear infinite;
}
@keyframes spin { to { --angle: 360deg } }
```
Same engine drives animated gradient borders, hover glows, and number counters (`@property --n { syntax:"<integer>" }` + `counter()`).

**Reduced motion:** `@media (prefers-reduced-motion: reduce){ .border { animation: none } }`.

---

## 17. Entry/exit animations: `@starting-style` + `allow-discrete`

Baseline since Aug 2024. Animate elements in **from `display:none`**, plus popovers and dialogs, with pure CSS.

```css
dialog {
  opacity: 0; translate: 0 20px;
  transition: opacity .4s, translate .4s, display .4s allow-discrete, overlay .4s allow-discrete;
}
dialog[open] {
  opacity: 1; translate: 0 0;
  @starting-style { opacity: 0; translate: 0 20px; }   /* the "from" before first paint */
}
```
- `allow-discrete` swaps discrete props (`display`, `overlay`) at the 50% mark so the element stays visible through its exit.
- **Pitfall:** for top-layer elements (`dialog`, `[popover]`) you MUST transition `overlay … allow-discrete` or the backdrop pops off instantly. `::backdrop` animates too.
- Support: Chrome/Edge 117+, Firefox 129+, Safari 17.4+.

**Reduced motion:** drop the `translate`, keep the opacity fade (or set durations to `0s`).

---

## 18. Animate to `height:auto` (`interpolate-size` / `calc-size()`)

The decade-old "can't transition to auto" problem is solved natively. Pair with `<details>`/`<summary>` for a zero-JS accordion.

```css
:root { interpolate-size: allow-keywords; }   /* opt in document-wide */
.accordion__panel { height: 0; overflow: clip; transition: height .3s ease; }
.accordion[open] .accordion__panel { height: auto; }   /* now actually animates */
```
Scope without the global opt-in via `calc-size()`: `height: calc-size(auto, size);` (math allowed: `calc-size(max-content, size * .5)`). Chrome 129+; ship a `max-height` fallback for others.

**Reduced motion:** `@media (prefers-reduced-motion: reduce){ .accordion__panel { transition: none } }`.

---

## 19. CSS Anchor Positioning — kill the tooltip/popover JS

Chrome 125+ / Safari 26 shipped; Firefox still landing (behind flag as of early 2026) — **NOT Baseline**, so treat it as progressive enhancement: keep the `@supports (anchor-name: --x)` gate or the OddBird polyfill, with a static-position fallback. Tether floating UI declaratively with auto-reflow.

```css
.btn { anchor-name: --btn; }
[popover] {
  position: absolute; position-anchor: --btn;
  position-area: top; position-try-fallbacks: flip-block, flip-inline;
}
.tooltip { max-width: anchor-size(width); }
```
`position-area` places on a 3×3 grid; `position-try-fallbacks` auto-flips on overflow. Combine with the `popover` attribute + `@starting-style` (§17) for a fully native, accessible dropdown. OddBird's polyfill covers older browsers; feature-detect `@supports (anchor-name: --x)`.

---

## 20. Preloaders & load choreography

**Mental model: load is a timeline, not a spinner.** Motion should *hide latency and create continuity*, never *add* latency. Three overlapping phases:

1. **Phase 0 — instant skeleton (0ms):** server-rendered shell paints immediately. The preloader overlay sits *on top*; the real LCP element is already in the DOM underneath. **Never gate first paint on a heavy WebGL bundle, and never lazy-load the LCP element.**
2. **Phase 1 — counter / mask fill (~0.8–2.5s):** driven by **real asset progress** (Three.js `LoadingManager.onProgress`, or `Promise.all` over image decodes), faked smoothly when assets finish early so the number never stalls then jumps.
3. **Phase 2 — exit + reveal handoff (~0.6–1.2s):** the overlay leaves *while* the hero enters (synced). The loader's final frame morphs/wipes into a hero element — this shared-element handoff is what separates "loader" from "intro."

**Counter tied to real progress, display decoupled via a tweened proxy:**
```js
const proxy = { v: 0 }
manager.onProgress = (_, loaded, total) => {
  gsap.to(proxy, {
    v: (loaded / total) * 100, duration: 0.6, ease: 'power2.out',
    onUpdate: () => counterEl.textContent = Math.round(proxy.v),
  })
}
```

**Patterns with timing:**
- **Counter 0→100.** "Chunky" feel comes from `ease:"steps(14)"` over ~3s rather than smooth interpolation. Use a `tabular-nums` font so digits don't reflow.
- **Mask / wipe reveal.** Overlay animates `clip-path: inset(100% 0 0 0)` → `inset(0% 0 0 0)` with `power3.inOut`, ~1.0–1.25s. Animate `clip-path`/`transform`, **never `height`**.
- **Logo morph / fill.** SVG draw-on (`stroke-dashoffset`) or `clip-path` wordmark fill, then *relocate* the logo into its header position — relocate, don't dissolve; that's the continuity win. MorphSVG for shape-to-shape.
- **Typographic reveal.** `SplitText` with `mask` (§8), chars at `yPercent:-120/105`, `ease:"expo.out"`, stagger ~0.01–0.04s.

**First-paint reveal choreography:** orchestrate as ONE timeline so order reads intentionally — media in (0.8–1.0s `power3.out`) → headline lines (stagger 0.04s `expo.out`) → subcopy → CTA → nav. Use **Flip** (§10) to make the loader's hero image *become* the page hero (capture `Flip.getState()` before the DOM swap) so there's zero visual jump.

**Don't punish repeat visitors:** run the full intro once, then gate with `sessionStorage`.
```js
if (sessionStorage.getItem('seen')) skipToContent()
else { play(); sessionStorage.setItem('seen', '1') }
```
On multi-page Barba/swup sites, fire the intro on `once` only, never on every `enter`.

**Reduced motion:** show the content immediately, skip the overlay theatre.
```js
const mm = gsap.matchMedia()
mm.add('(prefers-reduced-motion: no-preference)', () => { /* full intro timeline */ })
mm.add('(prefers-reduced-motion: reduce)', () => { gsap.set('.hero', { opacity: 1 }); skipToContent() })
```

---

## 21. Route/page transitions — choosing the engine

| Need | Use |
|---|---|
| Marketing/portfolio MPA, least JS | Native cross-document View Transitions (§15) + CSS/GSAP intro |
| App-like SPA (Next/React Router/SvelteKit) | Wrap router commits in `startViewTransition` (§14) |
| Persistent state across nav (single Three.js canvas, sticky audio player, scroll-driven WebGL §22) | **Barba.js** (~25KB) or **swup** (~12KB) + GSAP |
| Hero "intro that becomes the page" | GSAP **Flip** shared-element handoff (§10), any router |

View Transitions tear down the document; Barba/swup keep your JS context alive. swup is lighter with a clean plugin system; Barba has richer hooks and `sync:true` dual-container choreography.

**Seen on (page transitions):** [lusion.co](https://lusion.co), [darkroom.engineering](https://darkroom.engineering), [cuberto.com](https://cuberto.com) — *verify the site is still live before citing in client work — studio sites rotate.*

**Barba/swup load-while-animating trick** — fetch the next page *during* the leave animation so the transition *is* the loading time:
```js
barba.init({ transitions: [{
  name: 'curtain', sync: true,
  before() { wrapper.classList.add('is-transitioning') },                 // block double-nav
  leave({ current }) {
    return gsap.to(current.container, { scale: .6, opacity: 0, duration: 1.25, ease: 'power3.inOut' })
  },
  enter({ next }) {
    return gsap.fromTo(next.container,
      { clipPath: 'inset(100% 0 0 0)' },
      { clipPath: 'inset(0% 0 0 0)', duration: 1.25, ease: 'power3.inOut' })
  },
  after() { gsap.set('[data-barba]', { clearProps: 'all' }); wrapper.classList.remove('is-transitioning') },
}]})
```
Always **`return` the tween/Promise** so Barba awaits it; kill timelines `onComplete` to avoid leaks; reset scroll in `enter`. Four reusable flavors (Codrops): clip-path overlay (`inset` + scale 0.6→1, `power3.inOut`), WebGL noise dissolve (shader `uProgress` 1.5→-0.75), SVG morph curtain (two path morphs staggered 0.5s, `sine`), pseudo-element curtain (animate `--clip`).

**Reduced motion:** keep the navigation and an instant opacity swap; drop the scale/clip-path choreography. For native View Transitions use the `@media (prefers-reduced-motion)` patterns in §15.

---

## 22. WebGL scroll & hover (the shader 20%)

This is the "reach for WebGL only for shaders/3D/particles" 20% that §0 flags — velocity-reactive full-bleed heroes and portfolio-grid image distortion (Lusion / Active Theory / Cuberto territory). The rule that makes it feel jank-free: **one persistent canvas, one RAF loop — the same `gsap.ticker` loop from §1**, with the Lenis virtual scroll position and velocity fed in as uniforms. Never spin up a second `requestAnimationFrame`.

**Seen on:** [lusion.co](https://lusion.co), [activetheory.net](https://activetheory.net), [cuberto.com](https://cuberto.com), Codrops' [On-Scroll WebGL demos](https://tympanus.net/codrops/tag/scroll/) — *verify the site is still live before citing in client work — studio sites rotate.*

### 22a. Velocity-reactive full-screen hero (one canvas, one loop)

One full-screen canvas (OGL if you want ~10kb, Three.js if you already ship it). Feed **`uScroll`** and **`uVelocity`** from Lenis into the shader in the *same* ticker callback that already drives `lenis.raf` (§1) — do **not** add a second RAF:

```js
import Lenis from 'lenis'
import gsap from 'gsap'
// ... Three.js or OGL scene set up with a full-screen plane + ShaderMaterial ...

const uniforms = { uScroll: { value: 0 }, uVelocity: { value: 0 }, uTime: { value: 0 } }
const lenis = new Lenis({ lerp: 0.1, autoRaf: false })
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

// frame-rate-independent damp (exponential decay). GSAP has no built-in damp util,
// so roll one from gsap.ticker.deltaRatio() (=1 at 60fps) — NOT a raw += lerp.
const damp = (cur, target, lambda, dtRatio) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dtRatio / 60))

// SINGLE loop — extend the §1 ticker, never create a new requestAnimationFrame
gsap.ticker.add((time) => {
  lenis.raf(time * 1000)                                   // §1: drive Lenis
  uniforms.uTime.value = time
  uniforms.uScroll.value = lenis.scroll                    // absolute virtual scroll (px)
  // frame-rate-independent decay toward 0 so fast scroll smears, then settles on stop
  const target = reduce ? 0 : lenis.velocity               // reduced-motion → freeze at 0
  uniforms.uVelocity.value = damp(uniforms.uVelocity.value, target, 6, gsap.ticker.deltaRatio())
  renderer.render(scene, camera)
})
gsap.ticker.lagSmoothing(0)
```

Minimal fragment shader — RGB-shift aberration + curl-noise displacement scaled by `uVelocity`, so fast scroll smears/aberrates and settles to a clean image on stop:

```glsl
uniform sampler2D uTexture;
uniform float uVelocity;   // signed scroll velocity, damped toward 0
uniform float uTime;
varying vec2 vUv;

// cheap curl-ish displacement (swap in real curl noise for production)
vec2 curl(vec2 p, float t){
  return vec2(sin(p.y*8.0 + t), cos(p.x*8.0 + t)) * 0.5;
}

void main(){
  float v = clamp(uVelocity * 0.0015, -0.06, 0.06);   // clamp so it never tears
  vec2 disp = curl(vUv, uTime) * v;                    // curl-noise smear on fast scroll
  vec2 uv = vUv + disp;
  // RGB shift grows with |velocity| → chromatic aberration under speed
  float a = abs(v);
  float r = texture2D(uTexture, uv + vec2(a, 0.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv - vec2(a, 0.0)).b;
  gl_FragColor = vec4(r, g, b, 1.0);
}
```
At `uVelocity == 0` (idle, or reduced-motion) `disp` and the shift collapse to zero, so the shader renders the pristine texture — the static fallback is built in, not bolted on.

### 22b. Portfolio-grid hover image-distortion

A textured plane per grid item with a `uHover` uniform lerped `0→1` on pointer enter/leave. Use a **frame-rate-independent** damp (`THREE.MathUtils.damp`), never a raw `+=`, or the ramp speed changes with framerate:

```js
const item = { uHover: { value: 0 }, uTarget: 0 }
plane.material.uniforms.uHover = item.uHover

el.addEventListener('pointerenter', () => { if (!reduce) item.uTarget = 1 })
el.addEventListener('pointerleave', () => { item.uTarget = 0 })

// inside the SAME single gsap.ticker loop from above:
const dt = gsap.ticker.deltaRatio()   // ~1 at 60fps
item.uHover.value = THREE.MathUtils.damp(item.uHover.value, item.uTarget, 8, dt / 60)
```
```glsl
uniform sampler2D uTexture;
uniform float uHover;      // 0 → 1, damped
varying vec2 vUv;
void main(){
  // pull UVs toward center as hover ramps → subtle zoom + ripple displacement
  vec2 centered = vUv - 0.5;
  float wave = sin(vUv.y * 18.0) * 0.02 * uHover;
  vec2 uv = 0.5 + centered * (1.0 - 0.08 * uHover) + vec2(wave, 0.0);
  gl_FragColor = texture2D(uTexture, uv);
}
```
`uHover == 0` renders the flat image, so hover distortion self-disables when frozen.

### 22c. Reduced-motion gate + performance ties

- **Reduced motion:** the `reduce` flag above freezes `uVelocity` and `uHover` at `0` (set `uTarget = 0` and skip the enter handler) so every plane renders its **static texture** — no smear, no aberration, no ripple. Still show the imagery; just kill the motion.
- **DPR ≤ 2 clamp:** `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` — beyond 2× you pay 4× the fragments for no visible gain, and phones lie about DPR.
- **On-demand render:** if the hero is static most of the time, only render while `|uVelocity| > epsilon` or a hover is animating — otherwise skip `renderer.render`. See the render-throttle + `content-visibility` notes in **craft-and-performance.md**; the same single-RAF discipline from §1 and the §23 checklist applies here.

---

## 23. Performance & cleanup checklist (every motion build)

- Animate only `transform`, `opacity`, `filter`, `clip-path`, and registered `@property` values. Never layout props.
- `will-change` costs memory — set it only on actively-animating elements, remove after (GSAP: `force3D:true` then `clearProps:'all'`).
- Add `content-visibility: auto` to offscreen sections to skip their render work.
- In React, kill ScrollTriggers on unmount: `gsap.context()` / `useGSAP()` and `ctx.revert()`.
- Throttle scroll-driven WebGL to the GSAP ticker — never a second RAF (double-RAF jitter).
- **Wrap every motion pattern in `gsap.matchMedia()` / `@media (prefers-reduced-motion)`.** `matchMedia` auto-reverts and kills triggers when the query stops matching — also the clean way to branch desktop vs mobile.
- Test scroll on a real mid-tier Android — that's where double-RAF and `syncTouch` jank surface.

```js
const mm = gsap.matchMedia()
mm.add('(prefers-reduced-motion: no-preference)', () => { /* ALL scroll FX live here */ })
mm.add('(prefers-reduced-motion: reduce)', () => {
  lenis?.destroy()                 // native scroll
  gsap.set('[data-reveal]', { opacity: 1, clearProps: 'transform' })  // end-states instantly
})
```
