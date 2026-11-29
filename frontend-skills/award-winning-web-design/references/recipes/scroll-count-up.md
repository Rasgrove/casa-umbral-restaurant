# Recipe — Animated stat count-up on scroll-into-view (native `@property`, IO-triggered)

**What this builds:** one complete, copy-paste-runnable "by the numbers" stat block whose numerals tween from 0 up to their final value *the moment the block scrolls into view* (not on page-load, so the reader actually sees it happen). The native path is **pure CSS** — a registered `@property` custom property animated in a keyframe and printed with `counter()`, triggered by a one-line `IntersectionObserver` that only toggles a class. A GSAP fallback path is included for the cases CSS `counter()` genuinely can't do: decimals, grouped thousands, currency, suffixes. **When to use:** the near-universal "10,000+ projects / 99.9% uptime / $2.4M raised" credibility strip on a landing page, about page, or case study — the pattern that otherwise gets shipped as either a load-time flash nobody sees or a whole animation library for four numbers.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap the numbers, labels, easing, and colors for the brief.

> **Cross-links (read alongside):** the `@property` + `counter()` mechanic is the fragment in `motion-and-scroll.md` §16; the tween-a-proxy-and-write-`textContent` mechanic is the fragment in `preloader-and-page-transitions.md` §20. Neither section assembles the two into a scroll-triggered, reduced-motion-safe, crawler-safe stat block — that's this recipe. Easing vocabulary for the count curve is `motion-easing-and-timing.md`. The reduced-motion and no-JS gates defer to `craft-and-performance.md` — the checklist at the bottom is a pointer to it, not a replacement.

---

## 1. The native path — `@property` + `counter()`, zero JS to do the counting

CSS can't animate the *text* of an element, but it **can** animate a registered custom property of type `<integer>`, and `counter()` can *render* an integer as text. Chain the two: animate `--num` from 0 to the target in a keyframe, and print `counter(num)` in a `::after`. The count is 100% CSS — JS never touches a number.

```html
<!-- Each stat carries its target as a custom property. The final value is ALSO in the
     real DOM text (.stat__value) so crawlers, no-JS, and reduced-motion users see it. -->
<section class="stats" aria-label="⟨Company by the numbers⟩">
  <div class="stat" style="--target: 10000">
    <span class="stat__value" data-count>10000</span><span class="stat__suffix">+</span>
    <span class="stat__label">⟨Projects shipped⟩</span>
  </div>
  <div class="stat" style="--target: 240">
    <span class="stat__value" data-count>240</span><span class="stat__suffix">k</span>
    <span class="stat__label">⟨Active users⟩</span>
  </div>
  <div class="stat" style="--target: 12">
    <span class="stat__value" data-count>12</span><span class="stat__suffix"> yrs</span>
    <span class="stat__label">⟨In business⟩</span>
  </div>
</section>
```

```css
/* Register the animatable counter var. Typed as <integer> so it TWEENS (an unregistered
   custom prop is a raw string and jumps 0→target with no in-between frames). */
@property --num {
  syntax: '<integer>';
  inherits: false;
  initial-value: 0;
}

.stat__value {
  /* tabular-nums = every digit is the same width, so 0→10000 doesn't reflow/jitter
     the layout as digit counts change. Non-negotiable for count-ups. */
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1;
}

/* The number the reader sees is drawn by counter() in ::after. The real text node
   (the "10000" in the DOM) is hidden ONLY while JS is confirmed present + animating.
   counter-reset MUST sit on the SAME element the keyframe animates, not on ::after:
   the keyframe drives --num on .stat__value, and custom props do NOT inherit into
   ::after (they'd resolve to the initial 0 there → a permanent stuck '0'). CSS
   counters DO cascade down the box tree, so seed the counter here and read it in ::after. */
.js .stat__value[data-count] {
  color: transparent; position: relative;
  counter-reset: num var(--num);         /* --num (animated on THIS element) feeds the counter each frame */
}
.js .stat__value[data-count]::after {
  content: counter(num);                 /* renders the inherited counter as text */
  position: absolute; inset: 0;
  color: var(--stat-ink, currentColor);
}

/* The tween runs ONLY once .is-counting is toggled on by the IntersectionObserver (§2),
   so it fires on scroll-into-view, never at page load. */
@media (prefers-reduced-motion: no-preference) {
  .stat.is-counting .stat__value[data-count] {
    animation: count-up 1.6s cubic-bezier(0.2, 0, 0, 1) forwards;  /* ⟨duration / ease⟩ */
  }
}

@keyframes count-up {
  from { --num: 0; }
  to   { --num: var(--target); }         /* per-stat target from the inline style */
}
```

Why `counter-reset: num var(--num)` **on `.stat__value`, not on `::after`**: `counter()` reads a CSS counter, and `counter-reset` is the one property that seeds a counter from a `<integer>` custom property. The keyframe animates `--num` on `.stat__value`, and custom properties don't inherit into a pseudo-element — put the `counter-reset` on `::after` and `var(--num)` there resolves to the registered `initial-value: 0`, freezing the display at `0`. Seed the counter on the animated element itself; CSS counters *do* cascade down the box tree, so `::after` reads the live value. As the keyframe drives `--num` up frame-by-frame, the counter re-seeds and `content: counter(num)` re-renders — an animated number, no script.

---

## 2. The trigger — a one-line IntersectionObserver that only toggles a class

The keyframe is inert until `.is-counting` lands on the stat. The observer's *entire* job is to add that class when the block enters the viewport (and to add `.js` to the root so the CSS in §1 only hides the real text when JS is actually running). No number math here — CSS owns the count.

```html
<!-- Inline in <head>, before first paint, so .js is on <html> before the stats render
     and there's no flash of the transparent (JS) state on a JS-disabled load. -->
<script>document.documentElement.classList.add('js');</script>
```

```js
// Fire each stat once, when it scrolls in. That's the whole trigger.
const stats = document.querySelectorAll('.stat');
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const io = new IntersectionObserver((entries, obs) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-counting');   // ← triggers the CSS keyframe
      obs.unobserve(e.target);                 // count once; don't replay on re-entry
    }
  }, { threshold: 0.4 });                      // ⟨fire when 40% visible⟩
  stats.forEach((s) => io.observe(s));
}
// No else branch needed: without JS or with reduced-motion, the real .stat__value text
// (the final number) is never hidden — the reader sees the correct value immediately.
```

The `matchMedia(... no-preference).matches` guard means reduced-motion users never get `.is-counting`, so the animation is never even armed — the CSS in §1 already renders the final DOM number for them.

---

## 3. Reduced-motion + no-JS: the final number, immediately (never a stuck 0)

The single most common bug in count-ups is a **stuck 0** — the element starts at `initial-value: 0`, and if the trigger never fires (reduced motion, JS disabled, observer unsupported, a crawler) the reader is left staring at `0`. This scaffold makes that impossible by construction:

- **The final value is real DOM text** (`<span class="stat__value">10000</span>`), not injected by JS. It is the default rendering.
- **The transparent-text trick is gated behind `.js`** — only added by script (§2). No JS → the real number is fully visible, `counter()` never comes into play.
- **The animation is gated behind `@media (prefers-reduced-motion: no-preference)`** AND behind `.is-counting`, which the observer only adds when motion is allowed. Reduced-motion → no class, no keyframe, real text shows.

```css
/* Belt-and-suspenders: if reduced-motion is on, guarantee the real number is opaque
   even on a .js load, and neutralize any lingering keyframe. */
@media (prefers-reduced-motion: reduce) {
  .js .stat__value[data-count] { color: var(--stat-ink, currentColor); }
  .js .stat__value[data-count]::after { content: none; }
  .stat.is-counting .stat__value[data-count] { animation: none; }
}
```

The load-bearing fact: **the correct end state is the no-JS, no-motion default.** The animation is pure enhancement layered on top of an already-correct static number — remove every script and every keyframe and the block is still right. That's why it's crawler-safe and screen-reader-safe: assistive tech and search bots read the real `10000`, not a transient `0`.

---

## 4. The JS path — when `counter()` can't do the job (decimals, thousands, currency)

`counter()` renders a **bare integer** only. It has no thousands grouping, no decimals, no currency symbol interpolation. So `1,240` / `$12.4k` / `99.9%` / `2.4M` **cannot** be done on the native path — the counter would show `1240`, `12`, `99`, `2`. When the design needs formatted numbers, tween a JS proxy and write formatted `textContent`. Native CSS first; reach here only when the format demands it.

```js
// GSAP path — decimals / grouped thousands / currency / suffix. gsap core is free for
// commercial use since 2025-04-30 (Webflow); check the current core size on
// bundlephobia / gsap.com at write time. No plugin needed for this.
import gsap from 'gsap';

function countUpFormatted(el) {
  const target   = parseFloat(el.dataset.target);        // e.g. 99.9 or 1240 or 2.4
  const decimals = parseInt(el.dataset.decimals ?? '0', 10);
  const prefix   = el.dataset.prefix ?? '';              // '$'
  const suffix   = el.dataset.suffix ?? '';              // '%'  'M'  'k'  '+'
  const nf = new Intl.NumberFormat(undefined, {          // locale-correct grouping
    minimumFractionDigits: decimals, maximumFractionDigits: decimals,
  });
  const proxy = { v: 0 };
  gsap.to(proxy, {
    v: target, duration: 1.6, ease: 'power2.out',        // ⟨duration / ease⟩
    onUpdate: () => { el.textContent = prefix + nf.format(proxy.v) + suffix; },
  });
}

// Trigger identically to §2, but reduced-motion → write the FINAL formatted value, don't tween.
const fmtStats = document.querySelectorAll('[data-count-fmt]');
const motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;
const io2 = new IntersectionObserver((entries, obs) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const el = e.target;
    if (motionOK) countUpFormatted(el);
    else {                                               // reduced motion: jump to final
      const nf = new Intl.NumberFormat(undefined, {
        minimumFractionDigits: +(el.dataset.decimals ?? 0),
        maximumFractionDigits: +(el.dataset.decimals ?? 0),
      });
      el.textContent = (el.dataset.prefix ?? '') + nf.format(+el.dataset.target) + (el.dataset.suffix ?? '');
    }
    obs.unobserve(el);
  }
}, { threshold: 0.4 });
fmtStats.forEach((s) => io2.observe(s));
```

```html
<!-- JS-path markup: final value in the DOM as the fallback; data-* drives the format. -->
<span data-count-fmt data-target="99.9" data-decimals="1" data-suffix="%">99.9%</span>
<span data-count-fmt data-target="2400000" data-prefix="$">$2,400,000</span>
```

No framework is required — the same proxy tween is ~10 lines of vanilla `requestAnimationFrame` if you don't already have GSAP on the page. Use GSAP only when it's already in the bundle; otherwise a plain rAF tween with an eased `t` keeps the payload at zero new dependencies. Apply `font-variant-numeric: tabular-nums` here too, or the width of `$2,400,000` will jitter every frame.

---

## 5. Gotchas (read before you ship)

- **`counter()` is integer-only — no decimals, no grouped thousands, no currency.** `1,240` / `$12.4k` / `99.9%` / `2.4M` all need the §4 JS path. If you try them on the native path the reader sees `1240` / `12` / `99` / `2`. Decide format first: integer with an optional plain suffix (`10000+`, `12 yrs`) → native §1; anything formatted → §4.
- **An *unregistered* custom property will not tween — it snaps.** Without the `@property { syntax: '<integer>' }` registration, `--num` is an untyped string and the keyframe jumps 0→target in one frame with no counting. The registration is what makes it interpolate; it is not optional.
- **Always ship `font-variant-numeric: tabular-nums`.** Proportional digits have different widths, so a counting number visibly reflows its own box (and shoves neighboring content) as it climbs from 1 to 5 digits. Tabular figures lock every digit to one width. Applies to *both* the native and JS paths.
- **The stuck-0 trap (two ways to hit it).** `initial-value: 0` means the *default* CSS render of `--num` is 0. (1) *No-trigger* stuck-0: if your final number lived only in `counter()`/JS and the trigger never fired (reduced motion, no JS, crawler, observer unsupported), the user would be stuck on `0`. Avoid it by keeping the real final value as DOM text and gating the transparent-text swap behind `.js` (§3); don't move the number into JS-only. (2) *Wrong-element* stuck-0: if `counter-reset: num var(--num)` sits on `::after` instead of on the animated `.stat__value`, `var(--num)` resolves to the registered `initial-value: 0` (custom props don't inherit into pseudo-elements) and the number is frozen at `0` on every JS-enabled load, even though the keyframe is running. Seed the counter on the element the keyframe animates; `::after` inherits the live counter down the box tree (§1).
- **Baseline support — state it honestly, don't fabricate.** The `@property` + `<integer>` + `counter()` native path is interoperable across current Chrome, Firefox, and Safari (registered `@property` reached cross-browser support in 2024 — Safari 16.4+, Firefox 128+, Chrome 85+). Confirm on caniuse / MDN Baseline at write time rather than pasting these numbers as gospel; where unsure, ship the JS §4 path (works everywhere `Intl.NumberFormat` does, i.e. universally) and treat the CSS path as the enhancement. Never invent a version you didn't verify.
- **`IntersectionObserver` `threshold` vs. tall stats.** If a stat block is taller than the viewport, `threshold: 0.4` may never be satisfied and the count never fires. For full-height stat sections use `threshold: 0` with a `rootMargin: '0px 0px -20% 0px'` so it triggers when the top scrolls into the lower portion of the viewport instead.

---

## 6. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Final value is real DOM text** — the correct number renders with zero JS and zero motion; nothing is injected only by script (no stuck-0).
- [ ] **`@property --num { syntax: '<integer>' }` registered** — the native path *tweens* rather than snapping; verified the counter actually climbs.
- [ ] **`counter-reset: num var(--num)` on the animated `.stat__value`, not on `::after`** — custom props don't inherit into pseudo-elements, so seeding on `::after` freezes the display at `0` on JS loads; the counter must be seeded where the keyframe animates `--num`.
- [ ] **`font-variant-numeric: tabular-nums`** on every counting element — no reflow/jitter as digit count grows (native AND JS paths).
- [ ] **Triggered on scroll-into-view, once** — `IntersectionObserver` adds `.is-counting` (or runs the tween) on enter and `unobserve`s; it does not fire at page load or replay on re-scroll.
- [ ] **Reduced-motion path verified** — flip the OS flag live: no keyframe, no tween; the final number shows immediately (native: real text opaque; JS: write final formatted value, don't animate).
- [ ] **Format matches the path** — integers (+ plain suffix) on native `counter()`; decimals / grouped thousands / currency on the §4 JS path (`counter()` can't do them).
- [ ] **Support stated honestly** — native `@property`/`counter()` path confirmed on caniuse / MDN Baseline at write time; unsure → JS path is the universal floor, CSS is the enhancement; no fabricated version numbers.
- [ ] **Then run the full `craft-and-performance.md` pre-ship checklist** — focus states, LCP, INP, and the reduced-motion gate apply to stat blocks too.
