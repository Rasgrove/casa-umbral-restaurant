# Recipe — Pinned Horizontal-Scroll Section (Lenis + one GSAP ticker + `containerAnimation`)

**What this builds:** one complete, copy-paste-runnable pinned *horizontal-scroll* act — a track that is pinned to the viewport while the vertical wheel/scroll is mapped to horizontal `translateX`, inner cards that reveal *as they cross the viewport horizontally* via ScrollTrigger `containerAnimation`, correct pin/end math that survives resize, a **mandatory** mobile branch that drops the pin for a native `scroll-snap` strip, a `prefers-reduced-motion` path that collapses the whole thing to a normal vertical stack, and full teardown. Lenis smooth scroll is driven from the *single* `gsap.ticker` — the same corrected single-RAF wiring used everywhere else in this library. **When to use:** a chaptered "our work / process / timeline" act where sideways motion is the point (a print-manual reading rhythm), *not* a generic content section you turned sideways because it looked cool — read the "when NOT to use" caution at the bottom before you commit.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap selectors, spans, colors, and copy for the brief.

> **Cross-links (read alongside):** the single-RAF Lenis wiring is the canonical pattern from `motion-and-scroll.md` §1, and the horizontal-scroll + `containerAnimation` core is `motion-and-scroll.md` §4 — this recipe is the *fully-gated* buildable assembly of those two sections; do not diverge from the single-clock rule. The **mandatory** mobile branch (pin killed → vertical stack / native snap strip) is owned by `responsive-mobile-craft.md` §5 ("Horizontal-scroll & pinned sections → vertical stack on mobile") — read it; the point there is *that you must branch*. The `ease:'none'` requirement on the container tween and the easing vocabulary for the reveals are `motion-easing-and-timing.md`. Before you ship, every gate defers to `craft-and-performance.md` — the checklist at the bottom is a pointer to it, not a replacement.

**Exemplars (verified in `award-winning-gallery.md`):**
- **Patrick Heng — Portfolio** (https://patrickheng.com/, Awwwards SOTD) — full horizontal-scroll navigation as the *primary structure*, laid out like a print manual, with Three.js imagery. The canonical "pin a track, map vertical wheel to `x`, reveal items via `containerAnimation` as cards cross horizontally" move this recipe implements.
- **Locomotive® / Wolverine Worldwide** (https://www.awwwards.com/sites/locomotive-r, https://www.awwwards.com/sites/wolverine-worldwide, Locomotive, Awwwards SOTD) — chaptered, cinematic scroll choreography with pinned narrative sections; Wolverine is the studio's 2026 SOTD (Craft CMS + GSAP + Locomotive Scroll). Study how the *timing* carries a two-color palette so the horizontal act reads as authored, not as a downloaded effect.

---

## 1. Dependencies (all free / OSS, versions current as of 2026-07)

```bash
npm i lenis gsap
```

| Package | Min version | Notes |
|---|---|---|
| `lenis` | `>=1.3` | darkroom.engineering, ~4kb, MIT. Package is **`lenis`** — the old `@studio-freight/lenis` is deprecated. Provides the virtual scroll position ScrollTrigger reads. |
| `gsap` | `>=3.13` | **100% free for commercial use since 2025-04-30** (Webflow). ScrollTrigger is core now — no Club license. `containerAnimation` is a ScrollTrigger property, not a plugin. |

No WebGL is required for the mechanic itself. If you're layering Three.js/`ogl` imagery on the cards (the Patrick Heng / Five Years of -99 look), sync the shader scroll-offset to the **same** ScrollTrigger virtual position driving the tween so DOM and GL never desync — that bridge is `hero-lenis-gsap-webgl.md` §2 / `r3f-hero-scene.md` §5, not re-derived here.

**The whole mechanic is optional.** The section must be fully readable with zero JS — as a plain horizontal `scroll-snap` strip (§4 mobile CSS is also the no-JS fallback). GSAP only *upgrades* it to a pinned scrubbed act on capable desktops. Build the CSS strip first; layer the pin on top.

---

## 2. The single-RAF core (Lenis driven from the one `gsap.ticker`)

**One** loop drives everything. Lenis's own RAF is off (`autoRaf: false`); `gsap.ticker` is the *only* clock and it advances Lenis. Never open a second `requestAnimationFrame` — double-RAF is the #1 source of horizontal-scroll jitter, and it desyncs the pin from the tween. This is verbatim the `motion-and-scroll.md` §1 pattern — keep it identical so the two can't drift.

```js
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false })
lenis.on('scroll', ScrollTrigger.update)          // keep ScrollTrigger synced to the virtual scroll
const tick = (time) => lenis.raf(time * 1000)     // ticker is in seconds; Lenis wants ms
gsap.ticker.add(tick)                             // single RAF — the ONLY clock
gsap.ticker.lagSmoothing(0)                       // no catch-up jump after a tab blur
```

> **Do NOT set `syncTouch: true`.** On touch, emulating momentum fights the OS and feels laggy — and the mobile branch (§4) hands horizontal scrolling back to native CSS anyway, so there is nothing for Lenis to smooth there. Leave `syncTouch` at its default `false` (`motion-and-scroll.md` §1).

---

## 3. The desktop pinned track + `containerAnimation` reveals

### 3a. Markup + base CSS (the no-JS strip is also the fallback)

Author the DOM in reading order — cards are real content in source order, so keyboard/AT users traverse them in the order they appear visually (§6). The `.track-wrap` is what gets pinned; the `.track` is what moves.

```html
<!-- Cards are real landmarks/links, not divs — see §6 -->
<section class="track-wrap" aria-label="⟨Our work, chapter by chapter⟩">   <!-- ⟨your section⟩ -->
  <ul class="track" role="list">
    <li class="card"><article>⟨Card 1 — real, indexable content⟩</article></li>
    <li class="card"><article>⟨Card 2⟩</article></li>
    <li class="card"><article>⟨Card 3⟩</article></li>
    <li class="card"><article>⟨Card 4⟩</article></li>
    <li class="card"><article>⟨Card 5⟩</article></li>
  </ul>
</section>
```

```css
/* Base = the native horizontal strip. This is what mobile AND no-JS get (§4). */
.track {
  display: flex;
  gap: clamp(1rem, 3vw, 2.5rem);
  list-style: none;
  margin: 0;
  padding: clamp(1rem, 4vw, 3rem);
  /* Native scroll-snap strip — correct with zero JS, and the mobile fallback (§4). */
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;                 /* don't chain to the page / trigger back-nav */
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;                          /* optional: hide the bar; keep keyboard/AT reach */
}
.card {
  flex: 0 0 clamp(16rem, 70vw, 32rem);            /* ⟨card width — fluid⟩ */
  scroll-snap-align: center;                      /* each card snaps to center */
  min-height: 60svh;                              /* svh, never bare vh — responsive-mobile-craft.md */
}
```

### 3b. The desktop upgrade — pin + map vertical scroll to `x` (inside `matchMedia`)

Everything JS-driven forks through `gsap.matchMedia()` so a viewport/OS-flag change auto-reverts the desktop branch — GSAP restores the native strip for free. **`(pointer: fine)`** (a real pointer, i.e. desktop) **and** `(min-width: 64rem)` **and** `(prefers-reduced-motion: no-preference)` must *all* hold before the pin exists.

```js
const mm = gsap.matchMedia()

// DESKTOP + fine pointer + motion-OK → the pinned horizontal show.
mm.add(
  '(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  () => {
    const wrap  = document.querySelector('.track-wrap')
    const track = document.querySelector('.track')

    // When pinned/tweened, the track must NOT be a native scroll container —
    // GSAP owns x. Turn OFF the CSS strip for this branch only (reverted on flip).
    gsap.set(track, { overflow: 'visible', scrollSnapType: 'none' })

    // (a) The container tween: map vertical scroll → horizontal x.
    //     ease:'none' is MANDATORY — containerAnimation's crossing math breaks otherwise
    //     (gsap.com/docs ScrollTrigger: linear easing required). motion-easing-and-timing.md
    //     lists 'none' as valid ONLY for continuous tracks like this.
    const scrollDistance = () => track.scrollWidth - window.innerWidth   // off-screen overflow
    const tween = gsap.to(track, {
      x: () => -scrollDistance(),                 // function-based → re-evaluated on refresh
      ease: 'none',
      scrollTrigger: {
        trigger: wrap,
        pin: true,                                // pin the WRAP, animate the TRACK inside it
        pinSpacing: true,
        anticipatePin: 1,                         // no flash/jump on a fast pin-in
        scrub: 1,                                 // number, not true — smooths trackpad deltas
        start: 'top top',
        // Correct pin length = the horizontal overflow, so the pin releases exactly
        // when the last card is flush. Function-based so it recomputes on resize.
        end: () => '+=' + scrollDistance(),
        invalidateOnRefresh: true,                // flush cached x/end on resize (gsap docs)
      },
    })

    // (b) Inner reveals fired via containerAnimation — cards animate as they cross the
    //     viewport HORIZONTALLY. 'left 80%' = the card's left edge hits 80% across the
    //     viewport. Note: pinning/snapping are NOT available on a containerAnimation
    //     trigger (gsap docs) — that's fine; we only reveal here.
    const cards = gsap.utils.toArray('.card')
    const reveals = cards.map((card) =>
      gsap.from(card, {
        opacity: 0, yPercent: 12, scale: 0.96,
        duration: 0.6, ease: 'power3.out',        // reveals use power3.out — NOT 'none'
        scrollTrigger: {
          trigger: card,
          containerAnimation: tween,              // ← the crossing-detection magic
          start: 'left 85%',
          toggleActions: 'play none none reverse',
        },
      })
    )

    // matchMedia cleanup: when this query stops matching (resize to mobile, or the
    // reduced-motion flag flips on), GSAP runs this and reverts to the native strip.
    return () => {
      reveals.forEach((r) => r.scrollTrigger?.kill())
      reveals.forEach((r) => r.kill())
      tween.scrollTrigger?.kill()
      tween.kill()
      gsap.set(track, { clearProps: 'all' })      // restore the CSS strip styles from 3a
    }
  }
)
```

**Why `scrollWidth - innerWidth`, not `scrollWidth`.** The track only needs to travel by the amount that *overflows* the viewport — its total width minus one screen. Using bare `scrollWidth` over-scrolls by a full viewport (the last card slides off-screen left and you scrub through empty space). Both the tween's `x` and the ScrollTrigger `end` use the *same* `scrollDistance()` function so the pin releases exactly when the final card is flush against the right edge. (This is the corrected pin/end math from `motion-and-scroll.md` §4 — `spec end: '+=' + scrollWidth` alone is a common off-by-one-viewport bug.)

---

## 4. The MANDATORY mobile branch (pin OFF → native `scroll-snap` strip)

**Non-negotiable.** A pinned horizontal track on a phone fights native touch, the track is too wide, and the whole thing feels stuck (`responsive-mobile-craft.md` §5). On `(pointer: coarse)` / small screens the pin **must** be disabled and the track scrolls natively as a horizontal `scroll-snap` strip. The base CSS in §3a *is* that strip — so the mobile branch's job is simply to **not** create the pin, which `matchMedia` already guarantees because its query excludes coarse pointers and narrow widths.

There is nothing to build for mobile beyond confirming the strip works: the `.track` in §3a is already `overflow-x: auto; scroll-snap-type: x mandatory`. To be explicit and defensive against a stale desktop branch, force the native strip under the breakpoint:

```css
/* Belt-and-suspenders: guarantee the native strip on touch / small screens,
   even if a desktop-branch gsap.set() lingered a frame before matchMedia reverted. */
@media (max-width: 63.99rem), (pointer: coarse) {
  .track {
    overflow-x: auto !important;
    scroll-snap-type: x mandatory !important;
    transform: none !important;                   /* undo any leftover GSAP x */
    width: auto !important;
  }
}
```

```js
// Optional: an explicit coarse/small branch for clarity (does nothing but document intent).
// The pin lives ONLY in the desktop-and-fine-and-motion-OK branch above, so on
// coarse pointers no pin is ever created — the native CSS strip from §3a takes over.
mm.add('(max-width: 63.99rem), (pointer: coarse)', () => {
  // Intentionally empty: native scroll-snap owns horizontal scrolling here.
  // (If you shipped a shader on the cards, down-tier it in this branch —
  //  responsive-mobile-craft.md §5 / craft-and-performance.md tier ladder.)
})
```

**Why `scroll-snap` and not a JS carousel on mobile:** native snap runs on the compositor, respects momentum/OS physics, is keyboard- and AT-accessible for free, and can't jank a mid-tier Android. A DIY momentum carousel would fight the OS (`interaction-and-microcopy.md`: disable native snap if you DIY momentum — they stutter against each other). Keep `overscroll-behavior-x: contain` so a horizontal fling doesn't chain into browser back-navigation.

---

## 5. The reduced-motion path (drop the pin → normal vertical stack)

`prefers-reduced-motion: reduce` must get **no** horizontal hijack at all — not a slower version, *no* pin and *no* sideways scroll. Because the desktop branch's query includes `(prefers-reduced-motion: no-preference)`, a reduced-motion user *never* enters it — so the pin is never created and `matchMedia` handles the whole gate. All that's left is to render the section as a calm vertical stack instead of the horizontal strip:

```css
/* Reduced motion → NOT a horizontal strip. A plain vertical list. No scroll hijack,
   no sideways overflow, no snap. This overrides the §3a flex-row strip. */
@media (prefers-reduced-motion: reduce) {
  .track {
    flex-direction: column;
    overflow-x: visible;
    scroll-snap-type: none;
    width: auto;
    transform: none !important;                   /* kill any leftover GSAP x */
  }
  .card {
    flex-basis: auto;                             /* full-width stacked cards */
    min-height: auto;
    /* cards are already visible — the §3b gsap.from() reveal never ran (branch skipped),
       so there is no hidden opacity:0 state to clear. Belt-and-suspenders: */
    opacity: 1;
    transform: none;
  }
}
```

The load-bearing fact: **one gate does double duty.** `matchMedia('… (prefers-reduced-motion: no-preference)')` means a reduced-motion user on a desktop *also* gets the calm vertical stack — no pin, no `containerAnimation`, nothing to tear down for them because nothing was built (`responsive-mobile-craft.md` §5: "one gate, both concerns"). This CSS just makes the fallback a *vertical* stack rather than a sideways strip, which is the correct low-vestibular-load layout.

---

## 6. Accessibility + craft gates (inline — none are optional)

Horizontal sections are an accessibility minefield; these are the non-negotiables.

- **Keyboard-reachable, never a scroll trap.** The pin holds the section in place while the user scrolls *through* it — it must **release**. Never `preventDefault` the wheel to "capture" the section, and never loop the pin. A user tabbing into a card must be able to tab *out* the far side; a screen-reader linearizes the DOM regardless of the sideways transform, so the content must read correctly top-to-bottom in source order.
- **Focus order follows visual order.** Author the DOM left-to-right in the same order the cards appear on screen (§3a). The `translateX` moves *pixels*, not the tab sequence — the browser tabs in source order. Because you authored source order = visual order, they match. Never use `order`/DOM-reshuffling to "fix" a track authored out of sequence.
- **Focus must pull the card into view.** When a card receives keyboard focus while off-screen (pinned, translated away), it must scroll into view. With the *native strip* (§4, mobile/no-JS/reduced) this is automatic — the browser scrolls a focused child into a scroll container. With the *pinned desktop* branch the track isn't a scroll container, so wire a `focusin` handler to advance the virtual scroll to that card's position (or, simpler and more robust: make focusing a card jump the page scroll to the pin range that reveals it). When in doubt, prefer the native strip — it gets this right for free.
- **Provide the native fallback.** The §3a/§4 `scroll-snap` strip *is* the fallback: it works with zero JS, is fully keyboard-scrollable (Tab to focus a card, arrow keys / focus scroll the strip), and is what every non-desktop / reduced-motion / JS-failed user gets. The pin is pure enhancement over it.
- **Don't hide the scrollbar without a substitute.** `scrollbar-width: none` (§3a) removes the *discoverability* affordance — pair it with a visible progress indicator or arrow buttons so users know more content exists sideways (see the "when NOT to use" caution). On the pinned desktop branch, a scroll-progress bar tied to the tween's ScrollTrigger `onUpdate` is the honest signal.
- **44×44px targets, `:focus-visible` intact.** Interactive cards clear the 44px minimum (`responsive-mobile-craft.md`); the reveal `transform`/`opacity` must not clip the focus ring — keep `overflow: visible` on the focusable element or ring an inner wrapper.

```css
/* Reduced motion belt-and-suspenders reset for any lingering reveal state. */
@media (prefers-reduced-motion: reduce) {
  .card { animation: none !important; }
}
/* Keep the focus ring above the sideways transform. */
.card :focus-visible { outline: 2px solid var(--accent, currentColor); outline-offset: 3px; }
```

---

## 7. Cleanup / teardown (kill ScrollTrigger + ticker on unmount)

Every subscription created in §2/§3 must be torn down or you leak a running RAF and stale ScrollTriggers across SPA route changes. Three things to kill: the `matchMedia` context (reverts all branches + their `return () => …` cleanups), the Lenis instance, and the `gsap.ticker` callback.

```js
function destroyHorizontal() {
  mm.revert()                     // runs every branch's cleanup (kills tween + reveal triggers)
  lenis.destroy()                 // hand scroll back to the OS
  gsap.ticker.remove(tick)        // stop advancing Lenis — the single RAF we added in §2
  ScrollTrigger.getAll().forEach((st) => st.kill())   // sweep any stragglers
}

// React:      useEffect(() => { /* §2–§3 setup */; return destroyHorizontal }, [])
// Vue:        onUnmounted(destroyHorizontal)
// Astro/vanilla SPA (Barba/swup): call destroyHorizontal() in the route-leave hook,
//             then re-run setup + ScrollTrigger.refresh() on the incoming page.
```

**Resize discipline (already wired, stated explicitly):** all width math is function-based (`x`, `end` via `scrollDistance()`) and `invalidateOnRefresh: true` flushes the cached values, so a debounced `ScrollTrigger.refresh()` recomputes the track correctly. ScrollTrigger auto-refreshes on `resize`; call it manually only after *layout-changing* async work — fonts loading, images decoding, a route transition:

```js
await document.fonts.ready
ScrollTrigger.refresh()           // re-measure the track once fonts settle its width
// ScrollTrigger debounces its own resize refresh — do NOT add a raw resize listener that
// calls refresh() on every event (motion-and-scroll.md §2: refresh discipline).
```

---

## 8. CSS-only alternative (when GSAP is overkill)

If you don't need the *pin* (holding the section while vertical scroll drives `x`) and just want a horizontal strip with reveals, skip GSAP entirely. A pure `scroll-snap` strip + scroll-driven reveals via `animation-timeline: view()` is jank-free (compositor-run), needs zero JS, and is the same code the mobile branch already ships:

```css
.track {
  display: flex;
  gap: clamp(1rem, 3vw, 2.5rem);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
}
.card {
  flex: 0 0 clamp(16rem, 70vw, 32rem);
  scroll-snap-align: center;
}

/* Reveal each card as it enters the SCROLLPORT — bound to a horizontal view() timeline.
   NOT Baseline (Firefox is behind a flag as of 07/2026) → progressive enhancement only:
   cards are fully visible without it. Confirm support on caniuse / MDN Baseline. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .card {
      animation: card-rise linear both;
      animation-timeline: view(inline);           /* 'inline' = track the horizontal axis */
      animation-range: entry 0% entry 40%;
    }
    @keyframes card-rise {
      from { opacity: 0; transform: translateY(1.5rem) scale(0.97); }
      to   { opacity: 1; transform: none; }
    }
  }
}
```

`view(inline)` binds the timeline to the element's progress along the **inline (horizontal)** axis of its scroll container — the CSS-native equivalent of `containerAnimation`'s "reveal as it crosses horizontally." Because it's not Baseline, ship it *only* as enhancement over an already-visible strip (identical discipline to `bento-grid-system.md` §5). **Use this alternative when:** there's no pin requirement, no shader to sync, and no scrubbed timeline sequencing — i.e. the 80% case. Reach for the GSAP pin (§3) only when you genuinely need vertical-scroll-driven `x` with scrubbed inner sequencing.

---

## 9. When NOT to use horizontal scroll (read before you build)

Horizontal scroll carries a real **accessibility and discoverability cost**. Default to *not* using it; justify it before you do.

- **Discoverability.** Sideways content is easy to miss — users are trained to scroll down, not right. Without an explicit affordance (visible scrollbar, progress bar, arrow buttons, a peeking next-card edge) many users never see cards 2..n. If you hid the scrollbar (§3a), you *must* add another signal.
- **It fights the input device.** Trackpad users can scroll sideways naturally; mouse-wheel-only users cannot without the pin remapping vertical→horizontal, which itself is scroll-jacking and hostile if over-eased (`aesthetic-directions.md` §23: keep `scrub` low, never trap focus). Over-scrubbed horizontal jacking is a top complaint.
- **Vestibular / motion load.** Large sideways translation is a stronger vestibular trigger than vertical scroll — hence the mandatory reduced-motion vertical-stack path (§5). If your audience skews accessibility-sensitive, don't lead with it.
- **Content that has a reading order or must be scannable.** Docs, articles, pricing tables, checkout, e-commerce listings, anything the user needs to *compare* or *search* — horizontal scroll makes scanning and Ctrl-F harder and buries content. Use it only for genuinely *parallel, exploratory, narrative* content (a chaptered story, a manual-style walkthrough, a curated gallery) where the sideways rhythm is meaning, not decoration — the Patrick Heng / Locomotive case.
- **SEO / deep-linking.** Cards buried in a JS-driven pinned track can be harder to deep-link and (if lazy-mounted) to crawl. Keep the DOM real and in source order (§3a) so content is indexable with the mechanic removed.

**The test:** if the section works *better* as a vertical stack (which it must, for reduced-motion and mobile — you already built it in §4/§5), ask whether the horizontal version earns its cost. If sideways motion is just "different," ship the vertical stack. If sideways motion *is* the story, pin it — and pay every gate above.

---

## 10. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Single RAF only** — Lenis driven by the one `gsap.ticker`, `autoRaf: false`, `lagSmoothing(0)`, zero extra `requestAnimationFrame`.
- [ ] **Container tween is `ease: 'none'`** — mandatory, or `containerAnimation` crossing math breaks; inner reveals use `power3.out`, not `none`.
- [ ] **Correct pin/end math** — `x` and `end` both use `scrollWidth - innerWidth` via the *same* function; `invalidateOnRefresh: true`; the pin releases exactly when the last card is flush (no empty over-scroll).
- [ ] **Mandatory mobile branch verified** — on `(pointer: coarse)` / `<64rem` NO pin is created; the track is a native `overflow-x:auto; scroll-snap-type:x mandatory` strip with `overscroll-behavior-x: contain`.
- [ ] **Reduced-motion path verified** — flip the OS flag live: no pin, no sideways scroll; the section renders as a plain *vertical* stack; `matchMedia` reverts the desktop branch.
- [ ] **Keyboard-reachable, no scroll trap** — Tab into and *out* the far side; focusing an off-screen card scrolls it into view (automatic on the native strip); wheel is never `preventDefault`-captured.
- [ ] **Focus order = DOM order = visual order** — cards authored left-to-right in source order; `translateX` moved pixels only; `:focus-visible` ring not clipped by the reveal.
- [ ] **Discoverability affordance present** — visible scrollbar, progress bar, arrows, or a peeking card edge, especially if `scrollbar-width: none` is set.
- [ ] **Full teardown** — `mm.revert()` + `lenis.destroy()` + `gsap.ticker.remove(tick)` + sweep `ScrollTrigger.getAll().kill()` on unmount / route change; `ScrollTrigger.refresh()` after `document.fonts.ready`.
- [ ] **Justified** — the section reads *better* horizontally than as the vertical stack you already built; if not, ship the stack (§9). Then run the full `craft-and-performance.md` pre-ship checklist.
