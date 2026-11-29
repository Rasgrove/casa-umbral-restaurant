# Recipe — Marquee / ticker, the seamless infinite scroller done once

**What this builds:** one canonical, copy-paste-runnable marquee — a strip that loops forever with no visible seam, pauses on hover *and* on `:focus-within`, carries a real no-JS pause control, scrolls at a constant perceived speed whether the strip holds four words or forty, and degrades under `prefers-reduced-motion` to a genuinely readable wrapped strip rather than a frozen track. Native CSS first: **zero JS required for the loop, the pause, or the reduced-motion path** — the one optional script only refines the *speed*. **When to use:** any looping strip — services, tags, "now booking", a headline ticker, a repeated wordmark in a footer — inside a single self-contained `index.html`.

This exists because the marquee is the library's worst duplication. [`component-patterns.md` → *Duplication ledger — the recipe queue*](../component-patterns.md#duplication-ledger--the-recipe-queue) measured it on 2026-07-27 across `references/templates/*/index.html` (**52 files**): **38 / 52 templates ship a marquee**, spelled with **10 competing `@keyframes` names** (`marquee`, `scroll`, `scroll-x`, `scrollx`, `scroll-l`, `scroll-r`, `scroll-grid`, `slide`, `strip-slide`, `cueSlide`) — nothing greppable, nothing fixable once. Worse, the reduced-motion story behind them is a blanket, not a fallback: **51 / 52** rely on a universal `animation-duration: .01ms !important` reset and only **11 / 52** use `animation-play-state: paused` anywhere. A universal duration reset does not *substitute* for a marquee, it **collapses** it. Re-run the ledger's own grep block before trusting those counts; when the numbers and the templates disagree, the templates win.

**The vocabulary this recipe fixes** — use these names and nothing else: block `.marquee`, elements `__viewport` / `__track` / `__group` / `__item` / `__toggle` / `__control`, modifiers `--clone` / `--reverse` / `--y`, keyframes **`marquee-x`** and **`marquee-y`**, tokens `--marquee-gap` / `--marquee-duration` / `--marquee-speed`.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap the items, gap, speed, and copy for the brief.

> **Cross-links (read alongside):** the GSAP `horizontalLoop` + scroll-velocity-reactive version is [`motion-and-scroll.md` §6 *Marquee / ticker (infinite loop)*](../motion-and-scroll.md) — that path buys velocity reactivity and `next()/toIndex()` at the cost of a dependency the templates convention forbids; this file is the zero-dependency canonical one. The one-line fragment "duplicate the track, translate `-50%`, pause on hover" lives in [`typography-and-layout.md` → *Kinetic typography (scroll + hover driven)*](../typography-and-layout.md); this recipe is the assembled form of that line, plus everything it leaves out. `linear` timing is licensed by [`motion-easing-and-timing.md` §1](../motion-easing-and-timing.md) — continuous loops are the *only* place it belongs (the gate is `validation-gates.md` G33). The clone-hidden-from-AT rule is `validation-gates.md` G43. The `overflow: clip` vs `hidden` distinction in §8 is the same fact as [`native-scroll-driven-animations.md` §8 gotcha 3](./native-scroll-driven-animations.md), applied to a different failure. Reduced-motion, focus, and INP gates defer to [`craft-and-performance.md`](../craft-and-performance.md) (*prefers-reduced-motion (a hard gate, not a nicety)*, *Accessible & focus states*, *Pre-ship checklist*); the checklist at the bottom points at it, it does not replace it.
>
> **One correction, so you don't hunt:** `component-patterns.md`'s footer section says marquee mechanics "live in `interaction-and-microcopy.md`". They do not — that file contains no marquee content (`grep -c quee` returns 0). The loop is `motion-and-scroll.md` §6 and this recipe.

---

## 1. Why `-50%` is seamless, and why a seam gap is arithmetic, not bad luck

Duplicate the content **exactly once** and translate the track by **exactly one copy's width**. At the end of the cycle, copy 2 sits precisely where copy 1 started, so the frame at 100% progress is *pixel-identical* to the frame at 0% and the restart is invisible. That is the whole trick, and `-50%` is how you say "one copy's width" without knowing what that width is: percentages on `translate` "refer to the size of bounding box" (MDN), and the track's bounding box is **two** copies wide — so 50% of it is one copy, whatever the font, the language, or the item count turns out to be. Nothing needs measuring.

Concretely — 3 items of 100px, gap 20px, trailing gap 20px:

| | width |
|---|---|
| one group `W` | `3 × 100 + 2 × 20 + 20` = **360px** |
| track (`max-content`, two groups) | **720px** |
| `translate: -50%` | **−360px** = exactly `W` |

At t=0: group A occupies `[0, 360)`, clone B `[360, 720)`. At t=1: A is at `[−360, 0)`, B is at `[0, 360)` — B is drawn exactly where A was. Loop.

**The off-by-one that produces the classic seam stutter.** Put `gap: 20px` on the **track** instead of a trailing gap on each group and the periodicity breaks:

```
track = A(340) + gap(20) + B(340) = 700px      →  -50% = -350px
one true period                                =  -360px      ✗ off by gap ÷ 2
```

Every cycle the strip snaps 10px sideways at the restart. It is not jitter, not a rounding bug, not the browser — it is `gap ÷ 2`, every time. **The repeating unit must own its own trailing gap.** The CSS below does that with `padding-inline-end` on each `.marquee__group` and **no gap on the track**, which also keeps the space *across* the seam identical to the space *inside* a copy — the other half of "seamless".

**Two more failure modes from the same arithmetic:**

- **`-100%` is not "further", it is blank.** 100% of the track is *both* copies; the strip walks entirely out of the viewport and you get an empty frame. `-100%` is only correct in a different construction (the animated element is one copy and the duplicate is placed by other means). In this one it is always wrong.
- **N copies need `-(100 ÷ N)%`.** Three copies translated `-50%` moves one-and-a-half copies and the seam lands mid-item. Match the two: 2 copies → `-50%`, 3 → `-33.333%`, 4 → `-25%`. You need extra copies when one copy is *narrower than the viewport* (§8, gotcha 2), and the moment you add one you must change the keyframe.

---

## 2. The canonical block — complete, runnable, zero JS

**Authoring law, same as [`native-scroll-driven-animations.md` §2](./native-scroll-driven-animations.md):** the **default state is the finished, readable one** — a static wrapped strip with a single copy — and the marquee is the enhancement, armed only inside `@media (prefers-reduced-motion: no-preference)`. Nothing here is hidden pending JavaScript, so no `.js` head-class gate is needed; the loop, the pause control, and the fallback are all CSS.

```html
<!-- Region + accessible name only if the strip is real content. If it is a decorative
     repeated wordmark whose words appear elsewhere on the page, use a <div> and put
     aria-hidden="true" on the whole .marquee instead — don't add a landmark for decor. -->
<section class="marquee" aria-label="⟨What the strip lists⟩">

  <!-- Pause control FIRST in DOM order, so a keyboard user can stop the strip
       BEFORE tabbing into it. A checkbox, not a button: it works with zero JS. -->
  <input class="marquee__toggle" type="checkbox" id="marquee-pause">
  <label class="marquee__control" for="marquee-pause">
    <span class="marquee__lbl marquee__lbl--pause">Pause</span>
    <span class="marquee__lbl marquee__lbl--play">Resume</span>
  </label>

  <div class="marquee__viewport">
    <div class="marquee__track">

      <!-- COPY 1 — the real content. Indexed, announced, printed, selectable. -->
      <ul class="marquee__group" role="list">
        <li class="marquee__item">⟨Item one⟩</li>
        <li class="marquee__item">⟨Item two⟩</li>
        <li class="marquee__item">⟨Item three⟩</li>
        <li class="marquee__item">⟨Item four⟩</li>
        <li class="marquee__item">⟨Item five⟩</li>
      </ul>

      <!-- COPY 2 — a byte-identical duplicate whose only job is to close the loop.
           aria-hidden keeps it out of the accessibility tree; inert additionally keeps
           anything focusable inside it out of the tab order (aria-hidden alone around a
           focusable element is an ARIA violation, and a tab stop on a clipped clone is a
           real keyboard trap). Keep BOTH — see §5. -->
      <ul class="marquee__group marquee__group--clone" role="list" aria-hidden="true" inert>
        <li class="marquee__item">⟨Item one⟩</li>
        <li class="marquee__item">⟨Item two⟩</li>
        <li class="marquee__item">⟨Item three⟩</li>
        <li class="marquee__item">⟨Item four⟩</li>
        <li class="marquee__item">⟨Item five⟩</li>
      </ul>

    </div>
  </div>
</section>
```

```css
/* ══ TOKENS — defined right here; nothing below depends on an outside file. ══ */
.marquee {
  --marquee-gap: 3rem;       /* space BETWEEN items and ACROSS the seam — one value, both jobs */
  --marquee-duration: 40s;   /* authored fallback; §3 refines it to a constant px/s */
  --marquee-speed: 60;       /* px per second — read only by the §3 measurer, unitless on purpose */
  position: relative;
}

/* ══ DEFAULT STATE ═══════════════════════════════════════════════════════════
   A static, wrapped, readable strip. No animation armed, no clone rendered,
   no control that does nothing. This is what reduced-motion users, print,
   crawlers, and a JS-disabled load get — and it is correct on its own.       */

/* clip, NOT hidden. `hidden` is still a scroll container, so a keyboard focus
   inside the track makes the browser scroll it and the marquee ends up
   permanently offset. `clip` forbids scrolling by any mechanism. §8 gotcha 3. */
.marquee__viewport { overflow: clip; }

.marquee__track { display: block; }

.marquee__group {
  display: flex;
  flex-wrap: wrap;                              /* static strip wraps and stays readable */
  gap: var(--marquee-gap);
  /* THE SEAM FIX: the repeating unit owns its own trailing gap, and the track
     carries no gap at all — so the period is exactly the group's width (§1).
     The `0` start also kills the UA's default list padding.                   */
  padding-inline: 0 var(--marquee-gap);
  margin: 0;
  list-style: none;                             /* role="list" restores the semantics */
}

/* One copy is all a static strip needs; the clone exists only to close a loop. */
.marquee__group--clone { display: none; }

/* Nothing is moving by default, so there is nothing to pause. Both parts of the
   control are display:none — not visually-hidden — so the checkbox is not a
   focusable no-op. CSS restores them; no script involved.                      */
.marquee__toggle,
.marquee__control { display: none; }

@keyframes marquee-x { from { translate: 0; } to { translate: -50%; } }

/* ══ THE MARQUEE — the enhancement, armed only when motion is welcome ════════
   NOTE: this block MUST come after the default rules above. A media query adds
   no specificity, so `.marquee__group--clone` at (0,1,0) in here beats the
   identical (0,1,0) rule above ONLY on source order. Do not reorder.          */
@media (prefers-reduced-motion: no-preference) {

  .marquee__track {
    display: flex;
    inline-size: max-content;                   /* = exactly two groups wide → -50% = one group */
    animation: marquee-x var(--marquee-duration) linear infinite;
    /* `linear` is correct here and only here: continuous loops are the one
       exception to the phase rule (motion-easing-and-timing.md §1).           */
  }

  .marquee__group {
    flex: 0 0 auto;                             /* never shrink — the period must not change */
    flex-wrap: nowrap;                          /* one line, or the period is a lie */
  }
  .marquee__group--clone { display: flex; }

  /* ── the pause control, restored ── */
  .marquee__toggle {
    display: block;                             /* focusable again… */
    position: absolute; inline-size: 1px; block-size: 1px;   /* …but visually hidden; */
    margin: -1px; padding: 0; border: 0;                     /* the label is the visible control */
    overflow: hidden; clip-path: inset(50%); white-space: nowrap;
  }
  .marquee__control {
    display: inline-flex; align-items: center;
    margin-block-end: .75rem; padding: .35rem .9rem;
    border: 1px solid currentColor; border-radius: 999px;
    font: inherit; color: inherit; cursor: pointer;
  }
  /* The real focus ring: the input is clipped, so paint the ring on its label. */
  .marquee__toggle:focus-visible ~ .marquee__control {
    outline: 2px solid currentColor; outline-offset: 3px;
  }
  /* Label text follows state. Both strings are in the DOM; CSS picks one. */
  .marquee__toggle:checked      ~ .marquee__control .marquee__lbl--pause,
  .marquee__toggle:not(:checked) ~ .marquee__control .marquee__lbl--play { display: none; }

  /* ── PAUSE: focus-within and the explicit control ──
     Specificity trace: the base rule is `.marquee__track` = (0,1,0) and its
     `animation:` shorthand resets play-state to `running`. A pseudo-class counts
     as a class, so `.marquee:focus-within .marquee__track` is (0,3,0) and
     `.marquee__toggle:checked ~ .marquee__viewport .marquee__track` is (0,4,0) —
     both win regardless of source order. That is deliberate; do not "fix" it
     with !important.                                                          */
  .marquee:focus-within .marquee__track,
  .marquee__toggle:checked ~ .marquee__viewport .marquee__track {
    animation-play-state: paused;
  }
}

/* Hover-pause is gated on a real hover pointer: on touch, :hover latches after a
   tap and the strip stays stuck. focus-within above is NOT gated — keyboard users
   need it everywhere. (0,3,0), so it also beats the base rule.                 */
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .marquee:hover .marquee__track { animation-play-state: paused; }
}
```

**Why a checkbox and not a `<button aria-pressed>`:** the button needs script to do anything, and a control that silently fails is worse than no control. The checkbox is keyboard-operable natively, announces its state, survives a JS error, and needs zero bytes. If your page already boots JS you may upgrade it — swap in a `<button type="button" aria-pressed="false">` and toggle a class — but ship the checkbox first and only replace it once the button demonstrably works.

---

## 3. Constant speed — the arithmetic first, the measurer second

A fixed `animation-duration` means a four-word strip crawls and a forty-word strip sprints, because duration is *time per full loop*, not speed. What you want is **px per second**, i.e. `duration = one group's width ÷ speed`.

**Path A — author it (no JS at all).** When the items are fixed-width — logo cards, tags, uniform chips — you can do the division yourself, once:

```css
/* ⟨8⟩ items × (⟨160px⟩ item + ⟨48px⟩ gap) = 1664px per copy
   1664px ÷ ⟨80⟩ px/s ≈ 20.8s  →  round it. */
.marquee { --marquee-duration: 21s; }
```

CSS cannot do this division for you today: in `calc()` the divisor has to be a `<number>`, so `calc(1664px / 80px)` is invalid. MDN documents *typed arithmetic*, which relaxes exactly that restriction — but MDN itself sends you to the `calc()` browser-compat table rather than claiming availability, so **treat length-by-length division as not-yet-portable and check `calc()` on MDN BCD / webstatus.dev before relying on it.**

**Path B — measure once, write once.** For text of unknown width (real copy, localisation, webfonts), measure a single group and set the duration. This is an *enhancement*: with the script removed, the authored `--marquee-duration` from §2 still runs the strip.

```html
<!-- Inline at the END of <body> — it queries .marquee, so the markup must already
     exist. In <head> it would find nothing and silently do nothing. -->
<script>
(function () {
  var marquees = document.querySelectorAll('.marquee');
  if (!marquees.length) return;
  var mm = window.matchMedia('(prefers-reduced-motion: no-preference)');
  var frame = 0;

  function sync() {
    frame = 0;
    if (!mm.matches) return;            // static strip: there is no speed to set

    // READ PHASE — every measurement first, nothing written yet.
    var reads = [];
    marquees.forEach(function (mq) {
      var group = mq.querySelector('.marquee__group');   // copy 1, never the clone
      if (!group) return;
      var speed = parseFloat(getComputedStyle(mq).getPropertyValue('--marquee-speed')) || 60;
      reads.push({ el: mq, width: group.getBoundingClientRect().width, speed: speed });
    });

    // WRITE PHASE — separated on purpose. Interleaving read/write forces a
    // synchronous layout per element (§8, gotcha 4).
    reads.forEach(function (r) {
      if (r.width > 0 && r.speed > 0) {
        r.el.style.setProperty('--marquee-duration', (r.width / r.speed).toFixed(2) + 's');
      }
    });
  }

  function schedule() {                 // coalesce bursts into one frame
    if (frame) return;
    frame = requestAnimationFrame(sync);
  }

  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(schedule);
    marquees.forEach(function (mq) { ro.observe(mq); });
  } else {
    addEventListener('resize', schedule);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  mm.addEventListener('change', schedule);   // OS motion setting flipped mid-session
  schedule();
})();
</script>
```

`--marquee-duration` is set inline on `.marquee` and inherits down to `.marquee__track`, where the `animation` shorthand reads it — no re-declaration, no class toggle, no reflow of the animation itself. Writing a duration cannot change any element's size, so the `ResizeObserver` cannot feed itself.

**The seam does not depend on this.** Fonts loading late, a longer translation, a resize — none of it can break the loop, because `-50%` is relative to whatever the track currently measures. That is the whole reason to prefer the percentage over a measured pixel offset: JS here tunes *speed*, and can never be responsible for *correctness*.

---

## 4. Reduced motion and no-JS — a wrapped strip, not a frozen track

The ledger's complaint, restated as a rule: **a universal `animation: none !important` does not substitute for a marquee, it deletes it** — leaving a strip clipped mid-item, a stray duplicate, and half the content outside the viewport with no way to reach it. Because §2 authors the static state as the *default*, the reduced-motion result is not a reset at all:

| | `reduce` / no CSS animation support | `no-preference` |
|---|---|---|
| `.marquee__track` | `display: block`, no animation | `flex`, `max-content`, `marquee-x` |
| `.marquee__group` | `flex-wrap: wrap` — every item visible, wrapped, readable at any width | `nowrap`, `flex: 0 0 auto` |
| `.marquee__group--clone` | `display: none` — nothing announced or shown twice | `display: flex` |
| `.marquee__toggle` / `__control` | `display: none` — no control for motion that isn't there | visible, keyboard-operable |

Flip the OS setting live and confirm all four rows. **Nothing in this recipe is hidden pending JavaScript** — no `opacity: 0` awaiting a class, no `visibility` restored by a listener — so the NO-JS SAFETY law needs no `.js` head-class gate here. If you later add one (a `<button>` upgrade, an autoplay preference), gate the hidden state behind a `.js` class set by an inline `<script>` in `<head>`, never behind a listener that runs after paint.

---

## 5. Semantics — do not announce the strip twice

- **Clone: `aria-hidden="true"` **and** `inert`.** `aria-hidden` removes it from the accessibility tree; `inert` additionally removes its descendants from the tab order and from hit-testing. You need both: `aria-hidden` around a focusable element is an ARIA violation, and a tab stop inside a clipped clone drops focus somewhere the user cannot see. `inert` is **Baseline: Widely available** per MDN (available across browsers since April 2023) — verify at write time; `aria-hidden` is the belt for any engine that isn't there yet. This is `validation-gates.md` **G43**.
- **`role="list"` on the `<ul>`s.** `list-style: none` removes list semantics in some engines; the explicit role restores them. Cheap, and it also documents that the strip *is* a list.
- **Do not reach for `role="marquee"`.** It is an ARIA live-region role whose announcement behaviour is inconsistent across screen readers and buys nothing for a decorative loop — confirm behaviour in a real screen reader before you rely on it anywhere.
- **Decorative strips get hidden wholesale.** A giant repeated wordmark whose words already appear as a real heading is decoration: `aria-hidden="true"` on the whole `.marquee`, no landmark, no accessible name. A ticker of real, unique information is content: keep copy 1 exposed and give the region a name.
- **Interactive items are a design decision, not a markup one.** `:focus-within` pauses the strip so a keyboard user can act on a link — but at the instant focus lands, that link may be clipped out of view, and `overflow: clip` (correctly) refuses to scroll it into view. The honest defaults: keep marquee items non-interactive; if they must be links, put the pause control before the strip in DOM order (as in §2) so the strip can be stopped first, and never clone a focusable item without `inert`.
- **WCAG 2.2 SC 2.2.2 *Pause, Stop, Hide* (Level A)** applies to "moving, blinking or scrolling information" that starts automatically, lasts more than five seconds, and is presented in parallel with other content — it requires "a mechanism for the user to pause, stop, or hide it". Hover is not that mechanism (it does not exist on touch and is not operable by keyboard); `:focus-within` is closer but is a side effect of navigation, not a control. **The visible toggle is what satisfies it.** Read the SC and its Understanding document yourself before citing it in an audit — quoted here from W3C, not paraphrased from memory.

---

## 6. Variants (all of them keep §2's structure)

```css
/* ── Reverse direction ── (0,2,0) beats the base (0,1,0); order-independent. */
.marquee--reverse .marquee__track { animation-direction: reverse; }

/* ── RTL ── `translate` is physical, not logical: -50% moves left in every writing
   mode. In an RTL context "forward" is rightward, so flip it there.            */
[dir="rtl"] .marquee__track { animation-direction: reverse; }

/* ── Vertical ── percentages on the Y component resolve against the box's height,
   so the same -50% logic holds; only the axis changes. Give the viewport a height
   or there is nothing to scroll through.                                       */
@keyframes marquee-y { from { translate: 0 0; } to { translate: 0 -50%; } }
@media (prefers-reduced-motion: no-preference) {
  .marquee--y .marquee__viewport { block-size: ⟨14rem⟩; }
  .marquee--y .marquee__track {
    flex-direction: column;
    inline-size: auto; block-size: max-content;
    animation-name: marquee-y;   /* longhand: does NOT reset duration/timing/iteration */
  }
  .marquee--y .marquee__group {
    flex-direction: column;
    padding-inline-end: 0;
    padding-block-end: var(--marquee-gap);   /* the trailing gap moves axis too (§1) */
  }
}

/* ── Edge fade (optional) ── purely decorative; if `mask-image` is unsupported the
   strip simply has hard edges. Keep the fade short: text under a 50%-opaque mask
   fails contrast, so never let the readable part of an item sit inside it.     */
.marquee__viewport {
  --marquee-edge: 4rem;
  mask-image: linear-gradient(to right,
    transparent, #000 var(--marquee-edge),
    #000 calc(100% - var(--marquee-edge)), transparent);
}
```

---

## 7. The scroll-driven variant — ship it *instead of*, never alongside

When the strip should advance only as the reader scrolls — a wordmark band that tracks page progress rather than running on its own clock — bind the same keyframe to a scroll progress timeline. Because the motion is then direct manipulation (it moves exactly as far as the reader's own gesture), it needs no pause control and no autoplay concession.

**This replaces §2's timed animation. If you ship it: delete the `animation:` line from `.marquee__track`, and delete the toggle markup and every pause rule** — otherwise `animation-play-state: paused` on hover will freeze a scroll-linked ticker, which reads as a bug.

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    .marquee--scroll .marquee__track {
      animation: marquee-x linear both;      /* shorthand FIRST — it resets timeline/range */
      animation-timeline: scroll(root block);/* …then bind. Reversed, it silently plays once on load. */
    }
  }
}
```

The `both` fill holds the end state past the range; the shorthand also resets `iteration-count` to 1 and `play-state` to running, which is what you want here. Everything else — the duplicate copy, the `-50%`, the seam arithmetic, the wrapped default — is unchanged.

---

## 8. Gotchas (read before you ship)

- **1 · A `gap` on the track puts a permanent stutter at the seam.** `gap` sits *between* children, so a two-copy track measures `2W − gap` and `-50%` lands half a gap short — the strip snaps sideways by `gap ÷ 2` on every cycle (§1). It looks like a rendering glitch and is pure arithmetic. Fix: no gap on the track; each `.marquee__group` carries `padding-inline-end: var(--marquee-gap)` so the repeating unit owns its own trailing space. Same trap on the vertical variant with `padding-block-end`. The other half of this bug is a clone that is not byte-identical (one extra item, a different `⟨…⟩` string, a hover style that changes a width) — the copies must measure the same or the period is wrong.
- **2 · Two copies are only enough if one copy is at least as wide as the viewport.** With copies of width `W` and a viewport `V`, the visible window at the end of the cycle runs to `W + V`, and the track is only `2W` long — so you need `W ≥ V` or the tail of the loop is blank canvas. A short strip on a wide desktop is where this bites (a 375px phone is the *safe* end). Fix by repeating the group until `(N − 1) × W ≥ V` **and changing the keyframe to `-(100 ÷ N)%` in the same edit** — 3 copies means `-33.333%`. Getting one without the other is the single most common "why is there a gap" bug.
- **3 · `overflow: hidden` on the viewport is a keyboard trap in slow motion.** `hidden` still permits programmatic scrolling, so it *is* a scroll container: when focus moves to a link inside the track, the browser scrolls that container to reveal it, the track ends up offset by some `scrollLeft`, and the marquee is visibly wrong for the rest of the session with no CSS explaining why. `overflow: clip` forbids scrolling through any mechanism, so it crops without becoming a scroll container. Same distinction, different symptom, as `native-scroll-driven-animations.md` §8 gotcha 3 — and watch for a page-level `overflow-x: hidden` on `html`/`body` for the same reason (`overflow-x: clip` is the drop-in fix).
- **4 · Measuring in a loop that also writes forces a layout per element.** `getBoundingClientRect()` (and `getComputedStyle()`) flush pending style and layout; alternate them with `style.setProperty()` and you pay a synchronous layout for every marquee on the page, on every resize. §3 batches: read all, then write all, inside one `requestAnimationFrame`. Two more from the same family — measure copy 1, never the clone (the clone is `display: none` in the static state and returns width 0); and re-measure after `document.fonts.ready`, because a webfont swap changes text width and therefore *speed* (never the seam).
- **5 · Sub-pixel jitter and where it actually comes from.** Fractional widths are fine — the compositor interpolates a fractional `translate` happily. Shimmer almost always means the animation left the compositor: a parent with a `filter`, a `border-radius` + `overflow` combination that forces a mask repaint each frame, or an animated property that is not `translate` / `transform` / `opacity` (animating `margin-left` or `left` is layout work every frame — never do it). `will-change: transform` on the track can force a layer if you have *measured* jank; add it last, and remove it if the track is thousands of pixels wide, because a very large layer is expensive to rasterize and shortening the repeating unit is the better fix.
- **6 · Narrow viewports and touch, together.** Below ~500px there is usually no hover, so hover-pause silently does not exist — the visible toggle is the only pause mechanism a phone user has (§5). Two more at 375px: the static reduced-motion strip must wrap without horizontal overflow (test it with the OS flag on, not just by imagining it), and duplicate `id`s break everything if you ship two marquees — `for="marquee-pause"` binds to the *first* match, so the second strip's control silently drives the first. Give each instance its own id.
- **7 · Changing the duration mid-flight jumps.** Progress is `time ÷ duration`; rewrite `--marquee-duration` on a running animation and the elapsed time is kept while the denominator changes, so the strip visibly hops. §3's `requestAnimationFrame` coalescing keeps this to one hop per resize gesture instead of one per resize event. If even that is unacceptable, only apply a new duration when it differs from the old one by more than a few percent.

---

## 9. Support — stated honestly, and re-checkable

Verified 2026-07-27 against MDN. **Re-confirm on MDN BCD / webstatus.dev at write time — do not paste this table as gospel.** The only valid Baseline states are **Limited availability**, **Newly available**, and **Widely available**; there is no fourth.

| Feature | Baseline (as read on MDN) |
|---|---|
| `translate` property (percentages "refer to the size of bounding box") | **Widely available** — available across browsers since August 2022 |
| `inert` attribute | **Widely available** — across browsers since April 2023 |
| `:focus-within` | **Widely available** — across browsers since January 2020 |
| `animation-play-state`, `@keyframes`, `prefers-reduced-motion`, `flex`, `max-content` | long-standing; treat as **Widely available** and re-check anything you are unsure of |
| `animation-timeline: scroll()` (§7 only) | **Limited availability** — MDN states it "is not Baseline because it does not work in some of the most widely-used browsers"; it is an Interop 2026 focus area, so read current status off `wpt.fyi` / webstatus.dev rather than from here |
| length-by-length division in `calc()` (typed arithmetic, §3) | MDN documents it but defers to the `calc()` compat table — **check before relying on it**; the authored-duration path needs no division |

The §2 core needs none of the limited features: it is `@keyframes` + `flex` + `translate` + `animation-play-state`. That is why it is safe to ship unconditionally in a single self-contained template, and why §7 is an opt-in behind `@supports` rather than the default.

**No fabricated support claims.** Do not print a version number, a flag name, a date, or a byte size you have not just confirmed. If you cannot confirm it, write "check on webstatus.dev / MDN BCD" and move on — an unverifiable version number is exactly what a public audit catches.

---

## 10. Before you ship this (checklist — full gate is [`craft-and-performance.md`](../craft-and-performance.md))

- [ ] **Watch one full loop at the seam.** No gap, no stutter, no jump. If it snaps sideways, measure `gap ÷ 2` before you touch anything else (§1).
- [ ] **The track carries no `gap`; every `.marquee__group` carries `padding-inline-end` (or `padding-block-end` when vertical).** The repeating unit owns its trailing space.
- [ ] **Copies are byte-identical**, and the translate percentage matches the copy count: 2 → `-50%`, 3 → `-33.333%`, 4 → `-25%`.
- [ ] **One copy is at least as wide as the widest viewport this will run in** — otherwise add copies *and* change the keyframe in the same edit (§8, gotcha 2).
- [ ] **Viewport uses `overflow: clip`, not `hidden`** — and no `overflow-x: hidden` on `html`/`body` upstream.
- [ ] **Pause works three ways:** hover (behind `@media (hover: hover)`), `:focus-within` (never gated), and the visible toggle. Tab into the page and confirm the control comes *before* the strip.
- [ ] **The toggle works with JavaScript disabled** — it is a checkbox, and the label swaps its own text in CSS. Turn JS off and check both states.
- [ ] **Reduced-motion path is a real strip, not a frozen one.** Flip the OS flag: single copy, wrapped, every item readable at 375px, no clone, no dead control, no clipped item.
- [ ] **Clone is `aria-hidden="true"` *and* `inert`; the `<ul>`s carry `role="list"`.** Run a screen reader over the strip: each item is announced once (`validation-gates.md` G43).
- [ ] **`linear` appears only on this loop** — nowhere else on the page (`motion-easing-and-timing.md` §1, gate G33).
- [ ] **Specificity traced, not assumed:** the pause rules — `.marquee:hover|:focus-within .marquee__track` (0,3,0) and `.marquee__toggle:checked ~ .marquee__viewport .marquee__track` (0,4,0), each pseudo-class counting as a class — outrank the base `.marquee__track` (0,1,0) whose `animation:` shorthand resets play-state to running; and the `no-preference` block sits **after** the default rules, because a media query adds no specificity.
- [ ] **The `@media (prefers-reduced-motion: no-preference)` block comes last, the `@keyframes` are defined, and every custom property (`--marquee-gap`, `--marquee-duration`, `--marquee-speed`) is declared on `.marquee`** — nothing resolves to nothing.
- [ ] **If the §3 script is used:** it sits at the end of `<body>` (not `<head>`), reads then writes in separate phases, measures copy 1 and not the clone, and — with the whole `<script>` deleted — the strip still scrolls at the authored duration.
- [ ] **Unique `id` per instance** if the page has more than one marquee.
- [ ] **No fabricated support claims** — Baseline stated only as *Limited* / *Newly available* / *Widely available*, re-confirmed on MDN BCD / webstatus.dev at write time; no invented version, flag, date, or byte size; the WCAG 2.2.2 wording checked against the W3C text, not recalled.
- [ ] **No fabricated *content* claims either** — a strip of client names, awards, certifications, or press logos is the most tempting place in a template to invent a company. Web-verify every demo brand name *with its industry* before use, prefer descriptive over coined names, and carry the template's fictional-demo marker. This recipe ships `⟨placeholders⟩` for exactly that reason.
- [ ] **Then run the full [`craft-and-performance.md`](../craft-and-performance.md) pre-ship checklist** — one `<h1>`, landmarks, `:focus-visible`, contrast, CLS, and 375px overflow apply to strips too.
