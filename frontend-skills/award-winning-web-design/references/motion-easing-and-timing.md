# Motion Easing & Timing — the choreography bible

The **vocabulary and decision layer** for motion: open this to *choose an ease, a duration, and a stagger* — the WHY and the values. It is the consolidated home for the easing curves, duration ladder, and stagger math that previously lived only as scattered one-liners across the other files.

**This file vs. its siblings — don't confuse them:**
- **This file = the WHY + the values.** Which curve, how long, how much overlap. A lookup table plus the rules that make a set of numbers read as one authored system instead of AI-default soup.
- [`motion-and-scroll.md`](./motion-and-scroll.md) **= the HOW of scroll.** ScrollTrigger / Lenis wiring, pinning, horizontal scroll, preloaders, route transitions. Open THIS to pick `ease: 'expo.out'` and `duration: 0.8`; open THAT to wire the scroll that fires the tween.
- [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) **= pointer physics.** The frame-rate-independent lerp engine, cursors, magnetic buttons, drag inertia. §4 below is the *timing* theory (springs, damping) whose *pointer* implementation lives there — cross-linked, never duplicated.

Every animated value below carries a `prefers-reduced-motion` note. That is non-negotiable and it is the same law the rest of the library enforces: motion is *added* on top of a working static state, never the state's foundation.

> **Currency (re-verify each edit):** **GSAP is 100% free for any use — all plugins (CustomEase, SplitText, MorphSVG, InertiaPlugin, ScrollTrigger) — since 2025-04-30** (Webflow-sponsored). No license key, commercial use included. CSS `linear()` easing is Baseline (Chrome 113+, Safari 17.2+, Firefox 112+ — since late 2023). Both facts rot; confirm on caniuse / MDN Baseline and the GSAP pricing page before relying on them.

---

## 1. The named-easing table (pick a curve by feel and by phase)

The single most useful thing this file holds: for each signature curve, the raw `cubic-bezier()`, the GSAP name, what it *feels* like, and what it's *for*. Copy the value; don't eyeball a new one per element.

| Curve (raw) | GSAP name | Feel | Use for |
|---|---|---|---|
| `cubic-bezier(0.16, 1, 0.3, 1)` | `expo.out` (near-identical) | **Crisp snap** — leaps, then settles long and soft | The default reveal/enter ease. Headlines, cards, images entering. The award "arrives with authority" curve. |
| `cubic-bezier(0.22, 1, 0.36, 1)` | `power4.out` (approx) | Very fast start, very soft tail | Big hero entrances that need extra "whoosh" then a gentle landing. |
| `cubic-bezier(0.25, 1, 0.5, 1)` | `power3.out` (approx) | Fast, controlled settle | Workhorse UI enter — menus, tooltips, toasts, list items. Slightly less aggressive than `expo.out`. |
| `cubic-bezier(0.33, 1, 0.68, 1)` | `power2.out` (approx) | Gentle deceleration | Small, quick UI (hover states, toggles) where `expo` would feel theatrical. |
| `cubic-bezier(0.65, 0, 0.35, 1)` | `power3.inOut` | Symmetric, deliberate | **A→B moves**: curtains, page-fill, panel morphs, Flip layout transitions. Accelerates *and* decelerates. |
| `cubic-bezier(0.76, 0, 0.24, 1)` | (custom, ≈ `power4.inOut`) | Heavier symmetric ease | **Curtain / clip-path wipe / morph** where the move should feel weighty and cinematic (route transitions). |
| `back.out(1.7)` | `back.out(1.7)` | **Overshoot** — passes the target, springs back | One accent per view: a badge popping in, an icon confirming, a card that "lands" with bounce. The `1.7` is overshoot strength (GSAP default). |
| `cubic-bezier(0.56, 0, 0.35, 0.98)` | (custom "hop" — Codrops house) | Soft in, decisive out — a subtle "hop" | The brand signature curve. Define once as a `CustomEase` (§5) and reuse *everywhere* for coherence. |
| `linear` / `ease: 'none'` | `none` | Constant, mechanical | **Only** continuous loops: marquee, infinite rotation, progress bars, `containerAnimation` horizontal-scroll tracks. Never for a reveal. |

**Organic / SVG:** for shape morphs and squiggle paths, `sine.inOut` (`cubic-bezier(0.37, 0, 0.63, 1)`) reads as breathing/liquid — softer than `power*.inOut`.

### The phase rule (the one thing to internalize)

> **ease-OUT for things ENTERING** — fast then settle. The element is already on its way in when you look; it feels *responsive* because most of the motion is over quickly and it decelerates into place.
> **ease-IN for things LEAVING** — slow then accelerate off-screen. An exit that decelerates looks like it's hesitating; an exit that accelerates looks decisive.
> **ease-in-out only for A→B moves** — curtains, morphs, layout Flips, panels sliding between two rest states. Both ends are anchored, so both ends ease.
> **Never `linear` except for continuous loops** (marquee, rotation, progress). Linear on a discrete reveal is the flattest, most robotic tell there is.

Mixing this up — an ease-in reveal, or a linear card entrance — is a top AI-default signature. Getting *only* this rule right already separates the output from templated motion.

**Reduced motion:** the curve is irrelevant when there's no travel. Under `prefers-reduced-motion: reduce`, collapse enters/exits to an opacity-only fade (or instant), so the ease never runs. See §7's `linear()` note and the global gate in every sibling file.

---

## 2. The duration scale (a token ladder, not per-element guesses)

Durations should come from a **small fixed set** — a handful of tokens reused across the whole site. Ten arbitrary durations read as soup; four intentional ones read as a system (this is the [`craft-and-performance.md`](./craft-and-performance.md) "shared easing & timing system" discipline, quantified).

| Token | Range | For |
|---|---|---|
| `--dur-micro` | **120–200 ms** | Hover states, toggles, focus rings, button press, tooltip show. Sub-100 ms feels instant/janky; over ~250 ms feels laggy for a pointer action. |
| `--dur-ui` | **300–500 ms** | Element reveals, menu open, accordion, toast, list item stagger step, dropdown. The everyday "something happened" duration. |
| `--dur-hero` | **600–900 ms** | Hero / headline entrances, big section reveals, the SplitText load-in. Long enough to feel authored, short enough not to block. |
| `--dur-curtain` | **1000–1400 ms** | Full-screen curtain / page transition / clip-path wipe / preloader exit. Premium at ~0.8–1.25 s; 0.3 s reads abrupt, 2 s+ annoys on repeat. |

```css
:root {
  --dur-micro:   .16s;
  --dur-ui:      .4s;
  --dur-hero:    .8s;
  --dur-curtain: 1.15s;
  --ease-out:      cubic-bezier(0.16, 1, 0.3, 1);   /* enters */
  --ease-in-out:   cubic-bezier(0.76, 0, 0.24, 1);  /* curtains / morphs */
  --ease-hop:      cubic-bezier(0.56, 0, 0.35, 0.98);/* brand signature */
}
```

**Two principles that decide *where on the ladder* a given move sits:**

1. **Bigger travel / bigger element → longer duration.** A 24 px tooltip nudge and a full-viewport curtain are not the same duration. A good instinct: duration scales with the *distance the eye must track*. A tiny hover = micro; a full-screen wipe = curtain. When something feels "off," it's usually a big element moving on a UI-length duration (too fast, cheap) or a small element on a hero-length one (too slow, sluggish).
2. **Exits are ~30% faster than their matching enters.** An element should *arrive* with presence and *leave* without ceremony. If the enter is `800 ms`, the exit is ~`550 ms`. A menu that closes as slowly as it opens feels like it's fighting you.

```js
const ENTER = 0.8;
const EXIT  = ENTER * 0.7;   // ~30% faster leave — feels decisive, not sluggish
```

**Reduced motion:** drop every duration toward `0` (the global reset uses `.01ms !important` to keep transitionend/animationend events firing). The ladder still exists conceptually — it just resolves to "instant."

---

## 3. Stagger choreography (and the #1 GSAP confusion)

Stagger is what makes a group animate as a *sequence* rather than a flash. The values below are house numbers, tuned so the whole group finishes inside a readable window.

| What's staggering | Stagger per step | Why |
|---|---|---|
| Characters (kinetic type) | **0.02–0.05 s** | Small enough that a word still reads as a word, not a slow typewriter. |
| Words / lines | **0.05–0.1 s** | The "lines rise in sequence" headline reveal (pair with SplitText `mask`). |
| Cards / grid items / images | **0.08–0.12 s** | Slow enough that each entrance is individually legible. |

```js
gsap.from('.card', {
  y: 40, opacity: 0,
  duration: 0.6, ease: 'power3.out',
  stagger: 0.1,                          // 0.1s between each card
});
```

### `from` — where the wave originates

`stagger.from` sets the *origin* of the sequence. Valid values: `"start"` (default), `"center"`, `"edges"`, `"end"`, `"random"`, or a **numeric index** (`from: 4` starts at the 5th element and radiates out).

```js
stagger: { each: 0.08, from: 'center' }   // emanates outward from the middle item
stagger: { each: 0.06, from: 'edges' }    // converges from both ends toward center
stagger: { each: 0.05, from: 'random' }   // scattered, organic (v3.1+)
```

### 2D grid stagger (the wave that ripples across a real grid)

For a bento or image grid, `grid` makes the stagger 2-dimensional — the delay accounts for both row and column distance from the origin, so a `from: 'center'` wave ripples *outward in a circle*, not just left-to-right.

```js
gsap.from('.tile', {
  scale: 0.9, opacity: 0, duration: 0.6, ease: 'power3.out',
  stagger: {
    grid: 'auto',     // GSAP measures rows/cols via getBoundingClientRect() — responsive-safe
    from: 'center',
    amount: 0.8,      // TOTAL spread across the whole grid (see below)
  },
});
```
`grid: 'auto'` auto-detects columns from layout at call time — correct for responsive grids. Pass `grid: [rows, cols]` only if you must pin it.

### `amount` vs `each` — the #1 GSAP stagger confusion

These are **not interchangeable**, and mixing them up is the single most common stagger bug:

- **`each`** = fixed time **between each item**. `each: 0.1` → item N starts 0.1 s after item N−1, *regardless of how many items there are*. Total time grows with count. Use when you want a **consistent per-item rhythm** (a 6-card grid and a 60-card grid step at the same pace; the 60-card one just takes 10× longer).
- **`amount`** = **total time span** distributed across *all* items. `amount: 1` with 20 items → they're 0.05 s apart; with 100 items → 0.01 s apart. Use when you want the whole group to **finish inside a fixed window** no matter the count (the reveal always wraps up in ~1 s, whether it's 5 items or 500).

```js
stagger: { each: 0.1 }      // per-item pace fixed; total = count × 0.1
stagger: { amount: 1.0 }    // total fixed at 1s; per-item pace = 1.0 / (count − 1)
```

**Rule of thumb:** unknown/variable item count (CMS lists, search results) → `amount` (bounded window). Known small set where rhythm matters (nav links, a 4-card row) → `each`.

**Reduced motion:** don't stagger — reveal the whole group at once (opacity only) or show it instantly. A stagger *is* motion; wrap the tween in `gsap.matchMedia()` `no-preference` and, in the reduce branch, `gsap.set(items, { opacity: 1, clearProps: 'transform' })`.

---

## 4. Spring / physics timing (when a bezier is the wrong tool)

A cubic-bezier is a *fixed-duration* curve: it always takes exactly `duration` seconds regardless of how far the element travels. That's wrong for anything **interactive or continuous**, where the motion should respond to velocity and distance in real time.

**Reach for a spring / physics model instead of a bezier when:**
- **Drag release** — the element should keep gliding and decelerate naturally, at a speed set by the throw.
- **Magnetic snap** — a button pulling to the cursor, then springing back on exit (a linear return reads as robotic).
- **Natural bounce / settle** — an overshoot whose amplitude depends on incoming speed, not a hardcoded `back.out(1.7)`.
- **Anything the user is physically driving** — the target moves every frame, so there is no fixed "duration" to hand a bezier.

**GSAP options:**
- **Springs:** GSAP has no dedicated spring ease, but `elastic.out(amplitude, period)` (e.g. `elastic.out(1, 0.3)`) covers the magnetic-return bounce, and a `CustomEase` (§5) or the CSS `linear()` spring (§7) covers the rest.
- **Throw / flick / inertia:** **InertiaPlugin** (formerly ThrowPropsPlugin — **now free**, see currency note) takes a starting velocity and resistance and computes the glide-to-stop. It's what drives momentum carousels and drag-release. Its pointer-level wiring (Draggable + inertia) lives in [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) → *Drag, inertia & momentum carousels* — reuse it there, don't re-derive it here.

### The frame-rate-independent damping formula (the shared spine)

For a value chasing a moving target every frame (cursor follow, hover uniform, scroll velocity settling to 0), do **not** use `value += (target - value) * 0.1` — that factor eases roughly *twice as fast on a 120 Hz display as on 60 Hz*, so the same code feels different per machine. Use **exponential damping**, which is frame-rate-independent:

```js
// b = target, a = current, lambda = stiffness, dt = seconds since last frame
const damp = (a, b, lambda, dt) => b + (a - b) * Math.exp(-lambda * dt);
```

This is the **same formula** already used across the library — keep it identical so the three can't drift:
- The `lerp` engine in [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) (`1 - Math.pow(1 - base, dt * 60)` — algebraically the same normalization, expressed via `pow`).
- The `damp()` in [`recipes/hero-lenis-gsap-webgl.md`](./recipes/hero-lenis-gsap-webgl.md) §4 (`b + (a - b) * Math.exp(-lambda * dt)` — identical) and the velocity `damp` in [`motion-and-scroll.md`](./motion-and-scroll.md) §22. Treat those as the canonical implementations; this is the *timing theory* behind them.

**`lambda` → feel mapping** (with `dt` in seconds — this is the dial you actually tune):

| `lambda` | Feel | Use |
|---|---|---|
| `2–4` | Loose, floaty, heavy trailing lag | Lagging cursor ring, drifting follow-media, "underwater" parallax |
| `5–8` | Balanced — the default "premium" weight | Cursor dot, hover uniforms, magnetic snap, most follows |
| `10–16` | Snappy, tight, minimal lag | UI that must feel responsive; near-instant tracking with just a touch of ease |
| `20+` | Nearly rigid | Effectively "no smoothing" — rarely what you want; if you need this, question whether you need damping at all |

Higher `lambda` = faster convergence = less perceived weight. The *lag itself is the perceived quality* (see the "never snap to a target" law in `interaction-and-microcopy.md`), so resist cranking `lambda` to kill it.

**Reduced motion:** freeze the target so the spring never runs — set `target = rest` and skip the per-frame update (the recipe files do exactly this: `uVelocity`/`uHover` pinned at `0`). The element renders its static state; no bounce, no settle.

---

## 5. The one-easing-family discipline (pick ONE, define once)

> **Mixing eases across a site is a top AI-default tell.** A magnetic button on `back`, a menu on `power2`, a hero on `expo`, and a modal on the browser-default `ease` reads as four people who never spoke. One signature ease, applied everywhere, reads as one authored hand.

The discipline (this is [`craft-and-performance.md`](./craft-and-performance.md) line ~369, made concrete):

1. **Choose ONE signature ease** for the brand — usually an out-curve for enters (`expo.out` or the Codrops "hop"), plus its in-out sibling for A→B moves. That's the whole vocabulary.
2. **Set it as the GSAP default** so every tween inherits it and you never retype it:
   ```js
   gsap.defaults({ ease: 'power3.out', duration: 0.6 });
   ```
3. **Define the brand "hop" once as a `CustomEase`** and reference it by name everywhere. `CustomEase.create()` accepts the four-number `cubic-bezier()` shorthand directly:
   ```js
   import gsap from 'gsap';
   import CustomEase from 'gsap/CustomEase';
   gsap.registerPlugin(CustomEase);                       // required — or it tree-shakes away

   CustomEase.create('hop', '0.56, 0, 0.35, 0.98');       // Codrops house curve, four control-point numbers
   gsap.to('.brandmark', { y: -12, duration: 0.5, ease: 'hop' });
   ```
   Mirror it in CSS with the same values so DOM transitions and GSAP tweens match exactly:
   ```css
   :root { --ease-hop: cubic-bezier(0.56, 0, 0.35, 0.98); }
   .btn { transition: transform var(--dur-micro) var(--ease-hop); }
   ```
4. **Reuse relentlessly.** Every enter uses the out-curve; every curtain uses the in-out; the one accent per view may use `back.out` — and that's the *entire* easing budget. Restraint is the signature.

**Reduced motion:** the discipline is unaffected — a coherent ease system with durations collapsed to ~0 is still coherent. Define the eases, then let the global reduced-motion reset flatten the durations.

---

## 6. Choreography patterns (orchestration, not a flat trigger)

Once each element has its ease and duration, *sequencing* is what turns a pile of tweens into a reel.

### Overlap via the GSAP position parameter

The third argument to `.to()/.from()` in a timeline places the tween relative to the timeline — this is how you get **overlap** instead of strict end-to-end sequencing:

```js
const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 } });
tl.from('.curtain', { yPercent: -100, ease: 'power4.inOut', duration: 1.15 })
  .from('.logo',     { opacity: 0, y: 20 }, '-=0.6')   // start 0.6s BEFORE the previous ends (overlap)
  .from('.headline', { yPercent: 120 },      '<')      // start AT THE SAME TIME as the previous
  .from('.subhead',  { opacity: 0 },          '<0.15') // 0.15s after the previous STARTS
  .from('.cta',      { opacity: 0, y: 10 },   '-=0.3');
```

Position-parameter cheatsheet: `'<'` = start of previous tween · `'>'` = end of previous · `'-=0.3'` = 0.3 s of overlap · `'+=0.3'` = 0.3 s gap · `'<0.15'` = 0.15 s after previous *starts* · a number = absolute time.

### The "never all-at-once, never one-strict-sequence" rule

> Everything firing on frame 0 is a flat wall (no hierarchy — the eye has nowhere to land). A strict one-after-another sequence is a slow, boring list (the user waits through each step). **The reel feel lives in the overlap between:** each element *starts before the previous one finishes*. Aim for ~40–70% overlap between consecutive beats — enough that they feel connected, not enough that they collide into a wall.

### Load-in choreography order (the canonical hero reveal)

Reveal in *depth order* so the eye is led from the frame inward to the content:

```
mask / curtain  →  logo  →  headline chars  →  subhead  →  CTA  →  chrome (nav, footer, UI)
```

The frame (curtain/mask) resolves first, the brand mark asserts, the headline delivers the message, supporting copy and the action follow, and the persistent UI comes in last so it doesn't compete with the hero moment. This ordering — as one overlapping timeline — is what [`motion-and-scroll.md`](./motion-and-scroll.md) §20 wires with real asset progress and a preloader handoff; open that for the scroll/preloader plumbing.

**Reduced motion:** keep the *order* as a near-instant opacity cascade (or show everything at once), but drop the transforms — no curtain slide, no char rise. Wrap the timeline in `gsap.matchMedia()` `no-preference`; in the reduce branch set all end-states immediately.

---

## 7. CSS-native parity (when you don't need GSAP at all)

Not every animation needs a JS timeline. Modern CSS covers a large slice natively — and native runs on the compositor, off the main thread.

### `linear()` — springs and bounces in pure CSS

The `linear()` easing function approximates *any* curve — including springs, bounces, and elastic overshoots that a single `cubic-bezier()` mathematically cannot express — by listing many linear stops that trace the shape.

```css
/* A spring settle, hand-tuned or generated (see below). Do NOT author these stops by hand. */
.toast {
  transition: transform var(--dur-ui)
    linear(0, 0.006, 0.025, 0.101, 0.539, 0.826, 0.967, 1.041, 1.064, 1.06, 1.045, 1.011, 1.002, 1);
}
```

> **Generate the stops — never guess them.** Use a tool: **Kevin Grajeda's spring generator** ([kvin.me/css-springs](https://www.kvin.me/css-springs) — two params: bounce + duration) or **Jake Archibald's linear-easing generator** ([linear-easing-generator.netlify.app](https://linear-easing-generator.netlify.app/) — paste a JS easing fn or SVG curve, get the `linear()` back). Both output a paste-ready stop list. Hand-written `linear()` values are how you get a curve that looks *almost* right and subtly broken.

Support: Baseline — Chrome 113+, Safari 17.2+, Firefox 112+ (all late 2023). Older browsers ignore an unknown `linear()` and fall back to the previously-declared timing function, so declare a `cubic-bezier()` first for graceful degradation.

### `@property` + transition — animate custom properties

Registering a custom property with a `syntax` makes it *interpolatable*, so a CSS transition can animate it — unlocking spring-eased gradient angles, counters, and glow values with no JS. (Full recipe in [`motion-and-scroll.md`](./motion-and-scroll.md) §16.)

```css
@property --glow { syntax: '<length>'; inherits: false; initial-value: 0px; }
.card {
  box-shadow: 0 0 var(--glow) hsl(280 90% 60%);
  transition: --glow var(--dur-ui) var(--ease-out);   /* animatable BECAUSE it's registered */
}
.card:hover { --glow: 24px; }
```

### Where CSS transitions suffice vs. where you need GSAP

| Reach for **CSS transition / animation** | Reach for **GSAP** |
|---|---|
| Hover / focus / toggle state changes (2 states) | Multi-step timelines with precise overlap (position parameter) |
| A reveal with a fixed curve and duration | Scrubbed, scroll-linked, or velocity-reactive motion |
| Springs/bounces via generated `linear()` | Interactive springs whose target moves every frame (drag, magnetic) |
| Entry/exit with `@starting-style` + `allow-discrete` | SplitText/MorphSVG/Flip, InertiaPlugin throw physics |
| Animated `@property` values (gradients, counters) | Anything needing programmatic control, sequencing, or `matchMedia` branching |

Rule: **if it's a two-state change with a known curve, do it in CSS.** The moment you need sequencing, scrubbing, physics, or splitting text, it's a GSAP job.

**Reduced motion (applies to every example above):**
```css
@media (prefers-reduced-motion: reduce) {
  .toast, .card { transition-duration: .01ms; }   /* collapse toward instant; opacity-only if any state remains */
}
```
`linear()` springs are *especially* important to flatten — an overshoot is exactly the kind of motion vestibular users need gone.

---

## Seen on (study the timing in the wild)

- **[cuberto.com](https://cuberto.com)** — the "hop" ease and velocity-driven cursor skew; a textbook one-signature-ease site.
- **[darkroom.engineering](https://darkroom.engineering)** — Lenis makers; restrained, single-family easing with premium 0.8–1.2 s curtain transitions.
- **[exoape.com](https://www.exoape.com)** — editorial `expo.out` reveals and disciplined stagger; note how *little* easing vocabulary a top site actually uses.
- **[tympanus.net/codrops](https://tympanus.net/codrops)** — origin of the `cubic-bezier(0.56, 0, 0.35, 0.98)` "hop" and the reveal/curtain curves catalogued above; the reference for the choreography patterns in §6.

> **Verify before citing — studio sites rotate.** A signature ease present today may be gone next quarter, and a URL can lapse. Confirm a site is live and still demonstrates the technique before quoting it in a deliverable. Reference/tooling sites (Codrops, the `linear()` generators) are far more stable than studio homepages.

---

## Cross-links

- **Wire the scroll that fires these eases** → [`motion-and-scroll.md`](./motion-and-scroll.md) (ScrollTrigger, Lenis, pinning, preloaders, route transitions).
- **Pointer physics that consume the §4 damping theory** → [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) (lerp engine, cursors, magnetic buttons, drag inertia).
- **The one-ease/small-duration-set discipline in its original home** → [`craft-and-performance.md`](./craft-and-performance.md) ("A shared easing & timing system").
- **A complete hero using these values wired correctly** → [`recipes/hero-lenis-gsap-webgl.md`](./recipes/hero-lenis-gsap-webgl.md) (`expo.out` load-in, char stagger `0.02`, frame-rate-independent `damp()`).
