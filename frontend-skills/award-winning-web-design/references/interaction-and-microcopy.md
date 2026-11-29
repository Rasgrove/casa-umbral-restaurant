# Interaction & Microcopy

Reach for this file when a brief calls for tactile, "alive" interaction — custom cursors, magnetic buttons, hover reveals, drag-inertia, scroll-driven animations, page & element transitions, link animations, form feedback — and when the copy on those elements needs to feel authored, not generated. Every technique here ships with its physics pattern, its hex/library specifics, and its `prefers-reduced-motion` fallback; implement them as a layer on top of a working static page, never as the page's foundation.

---

## The one rule that separates award sites from "nice" sites

**Never snap to a target — interpolate toward it every frame.** A button that jumps to the cursor reads as a div. A button that *eases* toward the cursor reads as a physical object with weight. The lag between the true pointer position and the rendered position *is* the perceived quality. Two corollaries that are also non-negotiable:

1. Animate only `transform` and `opacity` in hot loops (GPU-composited, no layout/paint).
2. Gate every pointer-physics effect behind both `(pointer: fine)` and `(prefers-reduced-motion: no-preference)`. Phones get a clean, fast, cursor-free page; vestibular users get a calm one.

---

## The core engine: frame-rate-independent lerp

Almost every premium pointer effect is a lerp (linear interpolation) running inside one `requestAnimationFrame` loop. Store the *real* pointer position on `pointermove` (cheap — no rendering there) and ease a *rendered* position toward it in the RAF loop.

```js
const lerp = (a, b, n) => a + (b - a) * n;       // n ≈ 0.075–0.15 = "weight"
let pos = { x: 0, y: 0 }, target = { x: 0, y: 0 };

addEventListener('pointermove', (e) => {
  target.x = e.clientX;
  target.y = e.clientY;
});

let last = performance.now();
function raf(now) {
  const dt = (now - last) / 1000; last = now;
  // Frame-rate-independent factor: same feel at 60Hz and 120Hz/144Hz.
  const n = 1 - Math.pow(1 - 0.1, dt * 60);
  pos.x = lerp(pos.x, target.x, n);
  pos.y = lerp(pos.y, target.y, n);
  el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
```

**Why a raw fixed factor is a bug:** `lerp(pos, target, 0.1)` eases roughly twice as fast on a 120Hz display as on 60Hz, so the same code "feels" different per machine. The `1 - Math.pow(1 - base, dt * 60)` correction normalizes it to a 60Hz reference.

**Production shortcut — GSAP `quickTo`:** a pre-baked, garbage-collection-friendly tween setter. Use it instead of hand-rolling lerp when GSAP is already in the bundle.

```js
const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
```

**Pitfalls:** (1) Use `pointer*` events, not `mouse*`, so pens and touch behave. (2) Never animate `top`/`left` — they trigger layout every frame. (3) One shared RAF loop for *all* pointer effects, not one loop per element.

---

## Custom cursors

Hide the native cursor with `cursor: none` on `body`, and make every cursor element `pointer-events: none` and `position: fixed` so it never blocks clicks or scrolls.

### 1. Follower cursor (baseline)
A fixed element lerped to the pointer. The classic two-part pattern: a small **dot** that tracks nearly instantly (high lerp factor) plus a larger lagging **ring** (lower factor). The differential between the two creates an elastic trailing band that reads as a physical tether.

### 2. Blend-mode cursor (the signature, highest impact / lowest effort)
Give the follower `mix-blend-mode: difference` and a light fill. Over dark sections it reads white; over light sections it inverts to dark; over imagery it produces psychedelic edge contrast — all from one element, zero per-section logic.

```css
.cursor {
  position: fixed;
  inset: 0 auto auto 0;          /* anchor top-left; drive with translate */
  width: 30px; height: 30px;
  border-radius: 50%;
  background: #bce4f2;            /* pale blue reads cleanly under `difference` */
  mix-blend-mode: difference;
  pointer-events: none;
  will-change: transform;
  z-index: 9999;
}
```

On hover of a heading or media element, scale the cursor up dramatically (e.g. `30px → 400px`) and optionally `filter: blur(8px)` it, so the cursor becomes a roving spotlight that engulfs text.

**Pitfalls:** `mix-blend-mode` forces the element onto its own compositing layer and is genuinely expensive over `<video>`/WebGL — test on mid-tier hardware. It also has a real **dead zone near `#808080` exactly**: under `mix-blend-mode: difference`, a fill against a background of the same value differences to near-black and the cursor effectively vanishes — the collision is at true mid-grey, not a broad "grey-ish" band. Ship a non-blended contrast fallback (a thin outline, or a second normally-blended ring) so the cursor stays visible across `#808080`-adjacent sections.

### 3. Contextual cursor (text / icon / media states)
The cursor swaps content based on what it is over — a word over a project thumb, "DRAG" over a slider, a play triangle over video. Drive states with `data-*` attributes so the content lives in markup, controllable by whoever writes the page:

```html
<a href="/work/atlas" data-cursor-text="Take a peek">…</a>
<div class="slider" data-cursor-text="Drag">…</div>
```

```js
document.querySelectorAll('[data-cursor-text]').forEach((el) => {
  el.addEventListener('mouseenter', () => {
    cursorLabel.textContent = el.dataset.cursorText;
    cursor.classList.add('is-text');           // CSS scales + transitions width
  });
  el.addEventListener('mouseleave', () => cursor.classList.remove('is-text'));
});
```

The de-facto library is Cuberto's open-source **Mouse Follower** (GSAP-dependent): supports `data-cursor-text`, `data-cursor-icon`, `data-cursor-img`, `data-cursor-stick` (magnetic snap to an element), plus a velocity-driven **skew** that squashes the cursor in its direction of travel. Build-it-yourself version: lerp a `--scale` custom property and swap an inner `<span>`'s text on enter/leave, transitioning `width` with a `cubic-bezier`.

> **This is where award-level microcopy lives.** "VIEW" is competent; "TAKE A PEEK", "DRAG ME", "POKE", "OPEN ↗" are what a juror remembers. Keep it ≤2 words — it must be legible at a glance while in motion.

**Localization caveat:** a ≤2-word English label is not ≤2 words everywhere. German and Finnish compounds routinely double the width ("DRAG" → "ZIEHEN", "TAKE A PEEK" → "WIRF EINEN BLICK"), overflowing a cursor pill sized for English. Don't hard-cap by word count — cap by rendered length, and let content authors override per locale with a fallback:

```html
<a data-cursor-text="Take a peek" data-cursor-text-max="12">…</a>
```

If the resolved label exceeds `data-cursor-text-max` characters, fall back to an icon-only cursor (arrow / plus) instead of clipping text — a legible glyph beats a truncated word.

### 4. Cursor-following media
On project hover, a thumbnail or muted-autoplay video appears and lerp-follows the cursor with a *slower* factor than the cursor itself, so it drifts behind. Add velocity-driven skew so fast flicks bend the image (the Obys / Cuberto house style):

```js
const skew = (target.x - pos.x) * 0.04;     // proportional to pointer velocity
media.style.transform =
  `translate3d(${pos.x}px, ${pos.y}px, 0) skewX(${skew}deg)`;
```

Stack multiple images with staggered lerp factors for a depth trail.

---

## Magnetic elements

A magnetic button pulls toward the cursor when the pointer enters its (usually padded) bounding box, then springs back on exit. The math is identical across GSAP and Framer Motion — **offset from element center to cursor, scaled down**:

```js
el.addEventListener('pointermove', (e) => {
  const { left, top, width, height } = el.getBoundingClientRect();
  const x = (e.clientX - (left + width / 2)) * 0.3;   // strength ≈ 0.2–0.4
  const y = (e.clientY - (top + height / 2)) * 0.3;
  xTo(x); yTo(y);                                      // gsap.quickTo setters
});
el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
```

The **elastic / spring return** is what sells it — a linear ease feels robotic. With GSAP use `ease: 'elastic.out(1, 0.3)'` on the return tween. Framer Motion equivalent:

```jsx
<motion.button
  animate={{ x, y }}
  transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
/>
```

**Layered magnetism (the pro touch):** translate the button *less* than its inner label (give the label a higher strength), so the text leads the box and creates micro-parallax inside the control.

**Pitfalls:** (1) Expand the trigger area with padding or a wrapper so the pull begins *before* the visible edge — magnetism that only starts on contact feels broken. (2) Cap `strength` so the element never detaches from its hit area, which would break the click target. (3) Disable entirely on touch and under reduced motion.

---

## Hover reveals & image trails

### Image trail (the portfolio "wow")
On `pointermove` across a gallery or hero, spawn images that pop in at the cursor and fade/scale out, throttled by *distance traveled* so density is velocity-independent:

```js
let lastSpawn = { x: 0, y: 0 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

container.addEventListener('pointermove', (e) => {
  const cur = { x: e.clientX, y: e.clientY };
  if (dist(lastSpawn, cur) > 80) {          // threshold in px
    spawnImage(cur);                         // recycle from a pool, don't create
    lastSpawn = cur;
  }
});
```

Cheap version: DOM `<img>` nodes recycled from a fixed pool. Premium version: one WebGL plane per image with a displacement shader. Popularized by Jesper Landberg; it is a benchmark portfolio flourish.

### WebGL hover distortion
Map a Three.js plane to a DOM thumbnail's `getBoundingClientRect()`, feed `uMouse` and a lerped `uHover` (0→1) into a fragment shader, and displace UVs by a noise or `sin` field around the pointer for a liquid ripple on hover. Animate `uHover` with a **GSAP tween**, not a per-frame `if`, and sync the renderer to `gsap.ticker` so DOM and GPU share one clock. Codrops documents the canonical variants: ripple (`uRippleProgress`), circular reveal (`smoothstep(prog - 0.1, prog, dist)`), and Kawase-blur carousels — all driven by animated uniforms.

**Perf:** cap `pixelRatio` at ~1.5, raycast only on pointer events (never every frame), and lazy-init WebGL after first paint so it doesn't block LCP.

---

## Drag, inertia & momentum carousels

Use **GSAP Draggable + InertiaPlugin**. Set `inertia: true` and the slider keeps gliding after release, decelerating naturally:

> **GSAP is 100% free for any use as of 2025-04-30 (Webflow-sponsored)** — InertiaPlugin, Draggable, MorphSVG, SplitText and all former Club plugins need no license key or membership. Every GSAP recommendation in this file (`quickTo`, `Draggable`, `InertiaPlugin`, `ScrollTrigger`) is now zero-cost, commercial use included.


```js
Draggable.create('.track', {
  type: 'x',
  inertia: true,
  throwResistance: 2000,   // higher = stops sooner
  edgeResistance: 0.85,    // rubber-band at the ends
  onThrowUpdate: syncDots,
});
```

For infinite loops, bind a proxy "playhead" to both scroll and drag deltas, position cards with `xPercent` (responsive across mixed-width cards), and use `gsap.utils.wrap` for seamless cycling. Make the affordance obvious with a contextual "DRAG" cursor plus `cursor: grab` / `:active { cursor: grabbing }`.

**Pitfalls:** (1) Disable native CSS scroll-snap if you DIY momentum — they fight and stutter. (2) Set `touch-action: pan-y` on the track so vertical page scroll still works while the carousel owns horizontal drags. (3) Under reduced motion, kill inertia entirely and fall back to discrete next/prev buttons.

---

## Scroll-driven animations

Scroll-linked reveals are page-scroll choreography, not pointer micro-interaction: native CSS `scroll()`/`view()` timelines — progress bars, reveal-on-enter with `animation-range`, named/linked timelines, the `@supports` gate and mandatory static fallback — are taught in full in **motion-and-scroll.md §11** ("CSS scroll-driven animations"). That section is the source of truth; not duplicated here.

Kept only because it is unique to this file — the JS fallback for a progress bar where `animation-timeline` is unsupported: `scaleX = scrollY / (scrollHeight - innerHeight)` on a passive `scroll` listener.

---

## Page & element transitions (View Transitions API)

Route/page transitions and shared-element hero-media morphs are page-level, not pointer-level — out of scope here. Same-document (SPA) View Transitions live in **motion-and-scroll.md §14**, cross-document (MPA, zero-JS `@view-transition`) in **§15** — both with the shared-element `view-transition-name` morph, `::view-transition-*` customization, and the reduced-motion gate.

Layout/route state-morphs (filter re-sort, thumbnail→hero promotion) are also taught in **typography-and-layout.md §8** ("Motion between states — View Transitions API").

---

## Sticky / expanding CTAs

A pill that is full-width text near the top of the page and *collapses* to a compact icon-plus-label once the user scrolls past a threshold, optionally re-expanding on hover. Keeps the conversion action persistently visible without hogging the viewport. Toggle a class with an `IntersectionObserver` watching a sentinel element rather than a scroll listener:

```js
new IntersectionObserver(
  ([entry]) => cta.classList.toggle('is-compact', !entry.isIntersecting)
).observe(heroSentinel);
```

Animate `width`/`padding` with a `cubic-bezier`, and animate the label out via `max-width` + `opacity` so the icon remains.

---

## Link animations

The award standard is a directional underline that reads as one continuous stroke: it grows in from the left on enter and exits to the right on leave, implying a single pen movement. Pure CSS, no JS, no jank.

```css
a {
  background-image: linear-gradient(currentColor, currentColor);
  background-size: 0% 1px;
  background-position: 0 100%;          /* enter wipe origin: left */
  background-repeat: no-repeat;
  transition: background-size .4s cubic-bezier(.6, .2, .1, 1);
}
a:hover { background-size: 100% 1px; }
```

For an "enter-left / exit-right" stroke that never reverses, swap to a `::after` underline with `transform: scaleX(0)` and flip `transform-origin` between `left` (on hover) and `right` (on leave). The other house favorite is **rolling text**: stack two copies of the label; on hover, translate the top copy up and out of an `overflow: hidden` clip while a duplicate slides up into its place.

```css
.roll { overflow: hidden; line-height: 1; }
.roll span { display: block; transition: transform .35s cubic-bezier(.6,.2,.1,1); }
.roll:hover span { transform: translateY(-100%); }   /* duplicate sits below */
```

---

## Tactile form feedback

Forms are where most sites go inert — keep them physical:

- **Floating labels** that lift on `:focus` and `:not(:placeholder-shown)`, with an underline that wipes in from the focus point (`scaleX` from center or from the caret side).
- **Inline validation** with an **animated checkmark** drawn on via SVG `stroke-dashoffset` (set `stroke-dasharray` to the path length, animate offset → 0). Validate field-by-field with color and microcopy, not a wall of red on submit.
- **Submit state copy** that narrates: `Send` → `Sending…` → `Got it ✓`. Distinct visible states are the whole point.
- **Haptics on mobile:** fire a short `navigator.vibrate(10)` on success for a physical confirmation (Android Chrome; iOS Safari ignores it — never make it load-bearing).

```css
input:focus + .underline { transform: scaleX(1); }   /* origin set to caret side */
.check path { stroke-dasharray: 24; stroke-dashoffset: 24;
  transition: stroke-dashoffset .35s ease; }
.is-valid .check path { stroke-dashoffset: 0; }
```

Per Dan Saffer's microinteraction anatomy — **trigger → rules → feedback → loops** — the *feedback* layer is where delight is won. Make every state visibly distinct.

---

## prefers-reduced-motion (non-negotiable)

WCAG 2.3.3 (Animation from Interactions) requires honoring this. Wrap *all* pointer-physics, parallax, trails, and inertia in a capability + preference gate, and **substitute** rather than merely delete motion.

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine   = matchMedia('(pointer: fine)').matches;
if (!reduce && fine) initCursorAndMagnets();   // safe state is the default
```

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**Substitutions, not deletions:**
- Transform-based reveals → opacity fades.
- Carousel inertia → instant discrete paging.
- Custom cursor → static or restore the native cursor.
- Image trails / WebGL distortion → off; show the static media.

Build progressively: static by default, motion *added* only when the user has not opted out, so the accessible state is also the fallback state. Test via DevTools → Rendering → "Emulate `prefers-reduced-motion`."

---

## Performance checklist

- Only `transform` / `opacity` in hot loops. Add `will-change: transform` sparingly — it costs memory; remove it after the interaction.
- One shared RAF loop for all pointer effects, not one per element.
- `pointer-events: none` on every overlay (cursor, ring, trail) so they never intercept clicks or scrolls.
- Throttle spawns by distance traveled; recycle DOM/WebGL objects from a pool.
- Cap `devicePixelRatio` (~1.5) for WebGL; raycast on pointer events only.
- Gate everything behind `(pointer: fine)` so phones ship a fast, cursor-free experience.

---

## Exemplar sites (study the real thing)

These are verified, award-recognized studios whose live work demonstrates the techniques above. Open them with DevTools and watch the RAF loop, the blend-mode cursor, and the transition snapshots in the wild.

| Site | What to study |
|---|---|
| [lusion.co](https://lusion.co/) | WebGL cursor interaction & hover distortion; Three.js scene reacting to the pointer |
| [activetheory.net](https://activetheory.net/) | WebGL-driven cursor and immersive hover states; performance-first creative engineering |
| [exoape.com](https://www.exoape.com/) | Magnetic links + rolling-text hovers; restrained, editorial motion (note: domain is `exoape.com`, no hyphen) |
| [obys.agency](https://obys.agency/) | Contextual cursor + cursor-following media; the velocity-skew "house style" |
| [cuberto.com](https://cuberto.com/) | Contextual cursor states and cursor-following media; ships the open-source [Mouse Follower](https://github.com/Cuberto/mouse-follower) library used above |
| [scroll-driven-animations.style](https://scroll-driven-animations.style/) | Native CSS `scroll()`/`view()` timelines — Bramus (Google Chrome), the canonical reference and debugger |

> **Verify before citing — studio sites rotate.** Portfolio and agency sites redesign or go dark on their own schedule; a cursor effect present today may be gone next quarter, and a URL can lapse. Confirm a site is live and still demonstrates the technique before quoting it to a client or in a deliverable. (The developer/reference sites — `scroll-driven-animations.style`, the Cuberto library repo — are far more stable than the studio homepages.)

---

## Award-level microcopy

Microcopy is the multiplier on every interaction above. The button physics get the juror to notice; the words make them smile. Principles:

- **Replace the generic with the specific and human.** Not "Required field" → "We need this to reach you." Not "Submit" → "Send it over." Not "Error" → "That email's missing an @."
- **Narrate state, don't just label it.** `Send` → `Sending…` → `Got it ✓`. Empty state → "Nothing here yet — let's fix that." 404 → "This page wandered off."
- **Cursor/hover labels carry voice.** "TAKE A PEEK", "DRAG ME", "POKE", "OPEN ↗", "SEE THE WORK". ≤2 words, legible mid-motion.
- **Earn delight; don't force it.** One memorable line per surface beats wall-to-wall jokes. Wit in a destructive-action confirmation reads as flippant — stay plain there.
- **Match the brand's register.** A fintech's "Got it ✓" and a studio portfolio's "Boom. Sent." are both correct *for their voice*; mismatch is the only failure.
- **Verbs over nouns on CTAs.** "Start the project" beats "Project inquiry." Lead with the user's action and outcome.

Quick swaps to apply by default. The **anti-pattern** column is the load-bearing one: "award-level" is not "louder" — over-punctuated, hype-stacked copy fails the register test just as hard as the generic version does.

| Generic | Award-level | Anti-pattern (don't) |
|---|---|---|
| Submit | Send it over | Submit your details now!! |
| Loading… | Hang tight… | Please wait while we work our magic ✨ |
| No results | Nothing matches — try fewer filters | Oops! We couldn't find anything :( |
| Sign up | Start the project | Get started free — no credit card, cancel anytime! |
| Error occurred | Hmm, that didn't go through | ⚠️ ERROR: Something went wrong!!! |
| Thank you | Sent — reply lands in your inbox soon. | You're all set!! Check your email now 🎉 |
| Read more | See the full story ↗ | Click here to read more!! |
| Contact us | Let's talk | Get in touch with our team today! |

The two "award-level" cells above were deliberately tightened from generic-startup phrasing (`Get started free`, `You're in. Watch your inbox.`) so the column obeys the **match the register** rule — the swap should sound authored, not like every SaaS hero. `Get started free` is a pricing claim wearing a CTA costume; `Start the project` names the user's actual action.
