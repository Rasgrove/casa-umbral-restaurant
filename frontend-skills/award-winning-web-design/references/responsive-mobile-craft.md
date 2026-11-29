# Responsive & Mobile Craft

The mobile quality floor. `craft-and-performance.md` scatters the mobile rules as one-liners (100svh over 100vh, `syncTouch: false`, the coarse-pointer down-tier signal, the "test on a real mid-tier Android" law); this file consolidates them and goes deeper. **Desktop lies.** Every signature move you build on a 27-inch display behaves differently on a 3x-DPR phone held one-handed on a spotty connection — this is where you make it not embarrassing.

**Operating principle:** the phone build is not the desktop build shrunk. It's a different physical device — no hover, a fat imprecise pointer, a collapsing browser chrome, a weaker GPU, a metered radio, and a user whose thumb is the only input. Design the mobile experience as first-class, then *progressively enhance* up to the pointer-physics desktop show.

**Cross-links (this file points OUT; it does not restate their code):**
- `craft-and-performance.md` — the full pre-ship gate, the tiered-fallback combo-signal, the single-RAF Lenis wiring, the "test on real Android" law.
- `interaction-and-microcopy.md` — the `(pointer: fine)` gate and all custom-cursor / magnetic-button code (owned there; do not duplicate).
- `typography-and-layout.md` — the canonical fluid `clamp()` scale and container-query grids (owned there).
- `webgl-3d-shaders.md` — the WebGL fallback tier ladder and reduced-motion shader freeze.
- `motion-and-scroll.md` — the `gsap.matchMedia` desktop/mobile branch for pinned & horizontal sections.

Every motion note below carries a `prefers-reduced-motion` fallback. Reduced motion is not desktop-only — **touch users toggle it too**, and phones are exactly where scroll-jack and parallax make vestibular users ill.

---

## 1. Viewport units done right — svh / lvh / dvh

The classic bug: `height: 100vh` on a mobile hero. On mobile Safari and Chrome-Android, `vh` is fixed to the **largest** viewport (toolbar collapsed). When the page first loads with the toolbar *visible*, `100vh` is taller than the visible area, so the bottom of your hero — usually the CTA or scroll cue — sits hidden behind the browser chrome. Then the toolbar collapses on scroll and the layout jumps. This shipped broken on countless sites for a decade.

The fix is the three viewport-relative variants (Baseline Widely Available since June 2025 — Chrome/Edge 108+, Firefox 101+, Safari 15.4+):

| Unit | "Viewport" it measures | Toolbar state | Use it when |
|---|---|---|---|
| `svh` | **Small** — smallest possible viewport | Chrome fully *shown* | You must **guarantee content is never hidden** behind chrome. Safe default. |
| `lvh` | **Large** — largest possible viewport | Chrome fully *collapsed* | Rarely alone; you want the max and accept overflow while chrome is shown. |
| `dvh` | **Dynamic** — tracks the viewport live | Follows the collapsing/expanding chrome in real time | A **fill-the-screen hero** that must hug the visible area as the toolbar animates away. |

```css
/* Fill-the-screen hero that tracks the collapsing toolbar. dvh follows the
   chrome as it animates; the hero always == exactly the visible height. */
.hero { min-height: 100dvh; }

/* Guarantee the CTA is reachable on first paint (chrome visible) — never clipped. */
.sheet { min-height: 100svh; }

/* Old-browser floor first, modern unit second (progressive enhancement). */
.hero { min-height: 100vh; min-height: 100dvh; }
```

- **`dvh` gotcha:** it changes value *during* the toolbar animation, so a layout keyed to `dvh` can visibly reflow/jitter as you scroll. For a hero that's fine (it's meant to hug the screen). For body content that must not twitch, prefer `svh` and accept a little empty space when chrome collapses.
- **Never animate a property keyed to `dvh`** on scroll — you'll fight the browser's own toolbar animation and get jank. Set it, don't tween it.
- `svw`/`lvw`/`dvw` exist too but width rarely changes on mobile; `vw`/`100%` is almost always fine horizontally. The height variants are the ones that matter.
- **Reduced motion:** these are static layout units, no motion concern — but if you *do* pair a `dvh` hero with a parallax or scroll-scrubbed reveal, that motion still needs the reduced-motion gate (see §5).

### Safe-area insets (notch / Dynamic Island / home indicator)

Edge-to-edge phones have a notch/Dynamic Island up top and a home-indicator swipe bar at the bottom. Content under them is clipped or untappable. Two required pieces:

```html
<!-- 1. Opt into the full screen INCLUDING the unsafe areas -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

```css
/* 2. Pad content back OUT of the unsafe areas with env() insets.
   env(safe-area-inset-*) is 0 on devices without a notch — safe everywhere. */
.app-bar    { padding-top:    max(1rem, env(safe-area-inset-top)); }
.bottom-nav { padding-bottom: max(1rem, env(safe-area-inset-bottom)); }
.page       { padding-inline: max(1.25rem, env(safe-area-inset-left), env(safe-area-inset-right)); }
```

- **`viewport-fit=cover` is mandatory** — without it the insets resolve to `0` and your fix silently does nothing. This is the #1 "safe-area isn't working" cause.
- Wrap in `max(designPadding, env(...))` so you keep your normal padding on non-notched devices and only grow it where the hardware demands.
- Sticky/fixed bottom bars (mobile nav, sticky CTA — cross-link `interaction-and-microcopy.md`) are the usual victims: without `env(safe-area-inset-bottom)` the home indicator sits on top of your buttons.
- A full-bleed `100dvh` hero *should* extend under the notch (that's the immersive look) — apply the insets to the **inner content**, not the background.

---

## 2. Pointer & input adaptation

A phone has no pointer to follow and no hover state to reveal into. Every pointer-physics effect — custom cursor, magnetic buttons, hover-reveal media, blend-mode spotlight cursor — must be **gated off on touch**, and every hover-only affordance must have a visible/tap equivalent.

**Gate all pointer-physics behind `(hover: hover)` and `(pointer: fine)`.** This is the same rule `interaction-and-microcopy.md` enforces for cursors — the cursor code lives there; do not restate it. The point here: the gate is not cursor-specific, it governs *all* pointer-physics.

```css
/* Phones get a clean, fast, cursor-free page. Only true mouse pointers
   opt into pointer-physics. Both conditions matter: a stylus is fine-pointer
   but has no hover; a TV remote hovers but is coarse. Require both. */
@media (hover: hover) and (pointer: fine) {
  body { cursor: none; }          /* custom cursor takes over (code in interaction-and-microcopy.md) */
  .magnetic { /* enable magnetic pull */ }
  .reveal-on-hover .panel { /* hover-reveal choreography */ }
}
```

```js
// JS side — never even init the pointer-physics RAF loop on touch.
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (finePointer && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  initCursor(); initMagnetic();   // desktop-only show
}
```

### Replace hover-only affordances with tap equivalents

If information *only* appears on hover, it does not exist on a phone. Audit every hover reveal:

- **Hover tooltip / spec popover →** make it a tap-to-toggle disclosure (`<details>`, or a button that toggles `aria-expanded`), or just show it inline on small screens.
- **Hover-to-reveal caption over an image →** show the caption by default (or below the image) on touch; the hover overlay becomes the enhancement, not the only path.
- **Menu that opens on hover →** must open on tap/click on touch (and be keyboard-operable regardless).
- **"Hidden until hover" nav/actions →** visible on touch. Never hide a primary action behind hover.

### Tap feedback & touch targets

Touch has no hover pre-state, so you need an immediate **`:active` press** response — it's the only tactile confirmation a tap registered.

```css
/* Visible press feedback on touch (replaces the missing hover pre-state). */
.btn { transition: transform .12s ease, background-color .12s ease; }
.btn:active { transform: scale(.97); }

/* Kill the ugly grey iOS/Android tap flash; provide your OWN feedback instead. */
button, a, [role="button"] { -webkit-tap-highlight-color: transparent; }

@media (prefers-reduced-motion: reduce) {
  .btn { transition: background-color .12s ease; }   /* keep colour feedback, drop the scale */
  .btn:active { transform: none; }
}
```

- **Minimum touch target: 44×44 px (Apple HIG) / 48×48 px (Material).** Use 48px as the safe floor. A 16px icon needs padding or an invisible hit-area to reach it — the *visual* size can stay small, the *tappable* size cannot.
- Space adjacent targets ≥8px apart so fat thumbs don't hit the wrong one.
- **`touch-action`** stops the browser hijacking a gesture you handle yourself. A custom horizontal drag/swipe that the browser also interprets as a scroll feels broken; `touch-action: pan-y` says "I own the horizontal axis, you keep vertical." Use `none` only on a surface where you fully own all panning (a canvas, a custom slider) — never on the page body, or you kill scrolling.

```css
.custom-h-slider { touch-action: pan-y; }   /* let vertical page-scroll through, I handle horizontal */
.draw-canvas     { touch-action: none; }     /* I own every gesture on this surface */
```

- **`-webkit-tap-highlight-color: transparent`** removes the default grey/blue flash — but *only* pair it with your own `:active` feedback, or taps feel dead.

---

## 3. Smooth scroll on touch — let the OS drive

**Rule: leave `syncTouch: false` (the Lenis default).** Emulating momentum scrolling on touch means intercepting native touch-scroll and re-driving it through your RAF loop — which fights the OS's own highly-tuned fling physics and reads as **laggy, rubbery, one-frame-behind**. Native mobile scroll is the single most optimized interaction on the device; do not override it. Top studios ship smooth scroll on the **wheel** (desktop) and let touch scroll natively.

```js
// Smooth wheel on desktop; native, untouched scroll on phones.
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false })
```

- **`smoothTouch` was renamed `syncTouch`** in Lenis 1.x. Old tutorials pass `smoothTouch: true`; Lenis silently ignores the dead key, so touch scrolls natively anyway — but write `syncTouch` so intent is explicit. `syncTouch: true` re-enables the emulation and the jank; leave it `false`.
- The **single-RAF Lenis + `gsap.ticker` wiring, `lagSmoothing(0)`, and `lenis.destroy()` under reduced motion** are owned by `craft-and-performance.md` — do not re-derive them here.
- **Reduced motion:** destroy Lenis entirely (`lenis.destroy()`) so native scrolling returns — a touch user with reduced-motion set should get the OS scroll with zero interception.

### `overscroll-behavior` — contain pull-to-refresh & scroll-chaining

Two mobile-specific scroll leaks, both fixed by `overscroll-behavior`:

- **Pull-to-refresh** firing when a user drags down inside an in-page scroll area (a modal, a chat pane, a bottom sheet) — they meant to scroll the panel, they reloaded the page.
- **Scroll-chaining** — scrolling to the bottom of a modal/drawer keeps going and scrolls the page *behind* it.

```css
/* A scrollable modal / drawer / bottom-sheet that must NOT leak to the page. */
.modal-body { overflow-y: auto; overscroll-behavior: contain; }

/* Disable browser pull-to-refresh app-wide (only if you own the refresh UX). */
html { overscroll-behavior-y: none; }
```

- `contain` stops the chain but keeps the bounce; `none` also kills the bounce/pull-to-refresh. Prefer `contain` on inner panels, reserve `none` for app-shell surfaces you fully control.
- This is a static CSS behavior — no motion, no reduced-motion concern.

---

## 4. Responsive type & space without media-query soup

**Fluid type recap only — the canonical `clamp()` modular scale lives in `typography-and-layout.md`; do not duplicate it.** The mobile-relevant reminder: `clamp(min, preferred-with-vw, max)` lets one declaration scale type smoothly from phone to desktop with **zero breakpoints**, so headings never need a media-query per size.

```css
/* Fluid heading — scales continuously; the vw term does the work. See
   typography-and-layout.md for the full scale + the ratio/line-height system. */
h1 { font-size: clamp(2rem, 1.2rem + 4vw, 4.5rem); }
```

- **Always include a `rem` in the `vw` term** (`1.2rem + 4vw`, not raw `8vw`) so the text still scales when a user zooms — a pure-`vw` value defeats browser zoom and fails WCAG 1.4.4.

### Container queries — component-level responsiveness

Viewport breakpoints ask "how wide is the *screen*." Container queries ask "how wide is the *slot this component sits in*" — which is what you actually want for a card that appears both full-width on mobile and in a narrow sidebar on desktop. Same component, correct at every size, no viewport coupling.

```css
.card-slot { container-type: inline-size; }

/* cqi = 1% of the CONTAINER's inline size (not the viewport). */
.card { display: grid; gap: 1rem; }
@container (min-width: 28rem) {
  .card { grid-template-columns: 12rem 1fr; }   /* side-by-side only when the SLOT is wide enough */
}
.card-title { font-size: clamp(1rem, 0.8rem + 2cqi, 1.5rem); }  /* type scales to the container */
```

The grid recipes and `cqi` details are owned by `typography-and-layout.md` — cross-link, don't restate.

### Mobile-first cascade

Author the **phone layout as the base** (no media query), then *add* complexity with `min-width` queries as space appears. This keeps the small-screen path the simplest CSS the browser evaluates, and means a new/odd device with no matching breakpoint degrades to the clean mobile layout rather than a broken desktop one.

```css
.grid { display: grid; gap: 1rem; grid-template-columns: 1fr; }   /* mobile base: one column */
@media (min-width: 48rem) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 72rem) { .grid { grid-template-columns: repeat(4, 1fr); } }
```

---

## 5. Reworking signature moves for small screens

The award-winning desktop mechanics — horizontal scroll, pinned scrollytelling, heavy WebGL heroes, dense particle fields — mostly **do not survive** a phone unchanged. Give them a mobile branch.

### Horizontal-scroll & pinned sections → vertical stack on mobile

A pinned horizontal-scroll track (drive `x` from vertical scroll, `pin: true`) is a desktop move. On a phone the pin often fights native touch, the track is too wide, and the whole thing feels stuck. **Kill the pin under a breakpoint and let it stack vertically.** Use `gsap.matchMedia` to branch — the desktop/mobile branch pattern is owned by `motion-and-scroll.md` (§4 horizontal scroll); the point here is *that you must branch*, not the tween code.

```js
const mm = gsap.matchMedia()

// Desktop + motion-OK → the pinned horizontal show.
mm.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
  gsap.to('.track', { x: () => -(track.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: { trigger: '.wrap', pin: true, scrub: 1, invalidateOnRefresh: true } })
})

// Mobile OR reduced-motion → NO pin, NO horizontal tween. The track is just a
// normal vertical list (CSS: flex-direction: column). matchMedia auto-reverts
// the desktop branch when the query stops matching.
```

```css
/* The mobile fallback layout the reduced/mobile branch relies on. */
@media (max-width: 63.99rem) { .track { flex-direction: column; width: auto; } }
```

- **Reduced motion is folded into the same branch** — `(prefers-reduced-motion: no-preference)` on the desktop query means a reduced-motion desktop user *also* gets the calm vertical stack. One gate, both concerns.

### Heavy WebGL heroes → degrade to poster / `<video>` / CSS gradient

A full shader hero that runs at 120fps on a desktop GPU can melt a mid-tier phone (thermal throttle, battery drain, dropped frames). **Degrade down the tier ladder** — full shader scene → reduced particles + no post-processing → static poster / `<video>` / animated CSS gradient. This is the **tiered-fallback combo-signal owned by `craft-and-performance.md`** (the `navigator.gpu` + `deviceMemory` + `hardwareConcurrency` + coarse-pointer + live-FPS-probe combination) and the **fallback tier ladder in `webgl-3d-shaders.md`** — do not re-derive either. The mobile-specific reminders:

- Ship a **non-WebGL, SEO-indexable hero in the DOM** and mount the canvas on top; a phone that fails the tier check simply never gets the canvas and keeps the poster.
- Down-tier on `navigator.connection?.saveData` or `deviceMemory < 4` **straight to the poster** — don't even try the reduced-particle tier on a memory-starved device.

### Particle counts, DPR clamp, CSS over JS

```js
// NEVER render at raw devicePixelRatio — a 3x phone renders 9x the pixels of a
// 1x screen and torches the GPU/battery. Clamp to 2 (mobile GPUs choke past it).
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

// Scale particle count to the device, not a fixed number tuned on desktop.
const coarse = matchMedia('(pointer: coarse)').matches
const count = coarse ? 1500 : 8000
```

- **Prefer CSS over JS motion on low-power.** A CSS transform/opacity animation runs on the compositor thread and survives a busy main thread; a JS-RAF equivalent competes with everything else and drops frames first on a weak phone. Reach for CSS `@keyframes` / scroll-driven animations before a JS timeline when the effect allows it.
- **Reduced motion:** freeze `uTime`, kill scroll-velocity distortion, swap parallax for a static frame — the shader-freeze code is owned by `webgl-3d-shaders.md` §5. On touch it matters even more: parallax on a handheld device that's already moving in the user's hand is a top vestibular trigger.

---

## 6. Mobile performance floor

Desktop hides all of these. They only surface on a real phone on a real network.

- **Clamp DPR ≤ 2** for any canvas/WebGL/`<canvas>` 2D — `Math.min(devicePixelRatio, 2)`. Raw DPR on a 3x phone is 9x the fragment work.
- **Respect Save-Data & the Network Information API.** On `navigator.connection?.saveData === true` (or `effectiveType` of `2g`/`slow-2g`), skip autoplay video, skip the WebGL tier, serve the poster, defer non-critical images. The user *asked* for less data — honour it.
  ```js
  const c = navigator.connection
  const lite = c?.saveData || /2g/.test(c?.effectiveType ?? '')
  if (lite) { /* poster instead of video/canvas; smaller srcset; no prefetch */ }
  ```
- **Lazy-load below-the-fold media** — `loading="lazy"` + `decoding="async"` on images, `preload="metadata"` + `IntersectionObserver`-driven play/pause on video (owned by `craft-and-performance.md`). Below the fold on a phone is *most* of the page.
- **Avoid layout-thrash on scroll.** Never read layout (`offsetTop`, `getBoundingClientRect`, `scrollHeight`) and then write style in the same scroll handler — that forces synchronous reflow every frame. Batch reads, then writes; cache measurements; recompute only on `resize`/`ScrollTrigger.refresh()`, not on every scroll tick.
- **Only animate `transform` / `opacity`** — animating `top`/`left`/`width`/`height`/`margin` triggers layout on every frame and is the fastest way to jank a phone.
- **TEST ON A REAL MID-TIER ANDROID.** This is the law from `craft-and-performance.md` — reinforced here because §3's `syncTouch` jank, the double-RAF stutter, and DPR overdraw **only appear on the actual device**. An iPhone 15 Pro won't show it either — a mid-tier Android (throttled CPU, weaker GPU, more thermal limits) is the honest test bed. Use Chrome remote debugging / Lighthouse mobile throttling as a first pass, but the real device is the verdict. Desktop DevTools device-mode emulates the *viewport*, not the *silicon* — it cannot show you thermal throttle or GPU overdraw.

---

## 7. Mobile pre-ship checklist

Mirror of the `craft-and-performance.md` pre-ship format — run this before shipping any responsive build.

- [ ] Full-screen heroes use `dvh` (track collapsing toolbar) or `svh` (guarantee no clipping) — **never bare `100vh`**; old-browser `vh` fallback declared first
- [ ] `viewport-fit=cover` set **and** `env(safe-area-inset-*)` padding on notch/home-indicator-adjacent UI (bars, sticky CTAs)
- [ ] All interactive targets ≥ 44×44 px (48 preferred); ≥8px apart
- [ ] No content locked behind hover — every hover reveal has a visible/tap equivalent; pointer-physics gated behind `(hover: hover) and (pointer: fine)`
- [ ] `:active` tap feedback present; `-webkit-tap-highlight-color` reset (with own feedback supplied); `touch-action` set on custom-gesture surfaces
- [ ] `syncTouch: false` (native touch scroll); `overscroll-behavior: contain` on modals/drawers to stop chaining & accidental pull-to-refresh
- [ ] Fluid `clamp()` type includes a `rem` term (zoom-safe); container queries for component-level responsiveness; mobile-first cascade
- [ ] Pinned / horizontal-scroll sections have a `gsap.matchMedia` mobile branch (pin killed, vertical stack)
- [ ] Heavy WebGL degrades to poster/`<video>`/CSS-gradient below tier; DOM hero is SEO-indexable
- [ ] DPR clamped ≤ 2 (never raw `devicePixelRatio`); particle counts scaled to device; CSS over JS motion on low-power
- [ ] Save-Data / slow-connection path serves the light experience; below-fold media lazy-loaded; no read-then-write layout thrash on scroll
- [ ] `prefers-reduced-motion` honored on touch (parallax/scroll-jack off, smooth-scroll destroyed, shader frozen) — reduced-motion is not desktop-only
- [ ] **Tested on a real mid-tier Android**, not just DevTools device-mode

---

**Bottom line:** the phone is a different machine with a different input, a different viewport, a different GPU, and a different network. Build its experience first-class — correct viewport units, cursor-free and tap-first interaction, native touch scroll, fluid type, mobile branches for the signature moves, and a hard performance floor — then progressively enhance up to the desktop show. And verify it on real silicon, because desktop lies.
