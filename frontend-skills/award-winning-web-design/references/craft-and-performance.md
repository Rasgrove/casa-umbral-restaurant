# Craft & Performance Floor

This is the non-negotiable quality floor for an award-caliber site. After you've picked a signature move (a hero idea), enforce *every* gate in this file — judges score craft, not spectacle. A jaw-dropping effect with 6s LCP, broken keyboard nav, or no reduced-motion path loses. Treat each section as a checklist you must satisfy before shipping; the concluding pre-ship checklist is the final gate.

---

## The judging model (what "floor" means)

Awwwards scores **Design, Usability, Creativity, Content**. Usability is half the rubric and the most common place imitators bleed points. A site wins because:
- Every transition is **intentional, timed, and reversible** (consistent easing, no random durations).
- The load is **choreographed** — no flash of unstyled content, no jank, no fake progress bar.
- There is **one** memorable idea executed flawlessly, surrounded by relentless polish on the basics.

The recurring failure mode of clones is **"effect soup"**: many uncoordinated animations, no shared easing, broken under keyboard / reduced-motion, slow load. The floor below is what prevents that. The award comes from the *coordination* of these gates, not any single effect.

---

## Preloader & asset strategy (kills the worst jank)

The preloader exists to move expensive, main-thread-blocking work to *before* the reveal, so the experience never hitches mid-scroll.

- **GPU-upload textures during preload.** `gl.texImage2D` is synchronous and stalls the main thread. Upload every texture to the GPU during the loading step so nothing uploads mid-experience. In Three.js, call `renderer.initTexture(texture)` (or render one off-screen frame using each material) before the reveal.
- **Pre-compile shaders — and `await` the compile.** `await renderer.compileAsync(scene, camera)` warms every program; also warm any FBOs/ping-pong render targets you'll need so the first interaction doesn't compile a shader at 60fps. Since ~Three r158, `compile()` is an async alias that returns a Promise, and under the `WebGPURenderer` backend (see the WebGPU section below) pipeline compilation is *inherently* asynchronous — so the reveal **must `await` it**, or the preloader's whole premise (no shader compile at 60fps on first interaction) silently fails and you get exactly the mid-scroll hitch you were trying to prevent.
- **Decode images before reveal.** `await img.decode()` (or `createImageBitmap`) so the canvas/hero doesn't flash unstyled. Only reveal when textures + critical fonts resolve.
- **Use real progress, never a fixed-duration fake bar.** Wire to `THREE.DefaultLoadingManager.onProgress` / a `LoadingManager`, or count resolved `fetch`/`decode` promises. A fake 3s bar that finishes before assets are ready produces a jank flash — the exact thing the preloader is supposed to hide.
- **Re-use the same preload path after `webglcontextrestored`** so a GPU context loss recovers cleanly instead of showing a black canvas.

```js
const manager = new THREE.LoadingManager()
manager.onProgress = (url, loaded, total) => setProgress(loaded / total)
manager.onLoad = async () => {
  // MUST await: compileAsync returns a Promise (r158+); WebGPU pipeline
  // compilation is inherently async, so skipping the await = shader compile
  // at 60fps on first interaction — the exact jank the preloader exists to kill.
  await renderer.compileAsync(scene, camera) // warm shader programs
  textures.forEach(t => renderer.initTexture(t)) // GPU upload now, not mid-scroll
  await document.fonts.ready             // avoid late text reflow on reveal
  revealTimeline.play()
}
```

Under `prefers-reduced-motion`, the preloader still runs (assets must load) but the reveal is an instant/fade end-state, not a choreographed sequence.

---

## GSAP is now free — no license gate on any plugin

> **As of April 30 2025, GSAP core + ALL former Club plugins (SplitText, ScrollTrigger, ScrollSmoother, MorphSVG, DrawSVG, InertiaPlugin) are 100% free for commercial use** following Webflow's acquisition of GreenSock. There is no license gate: `npm i gsap` gives you every plugin. The motion, smooth-scroll, and split-text patterns in this file all lean on these plugins — reach for them freely, but reach for them *only when the platform can't do the job* (see the native-CSS section below).

---

## Native CSS scroll-driven animations (prefer over JS when you can)

Before you pull in Lenis + ScrollTrigger for a *simple* entrance or parallax reveal, check whether a CSS scroll timeline does it. Scroll-driven animations run **off the main thread on the compositor** — no JS scroll listener, no Lenis RAF, no ScrollTrigger, and therefore **zero INP cost**. This is the cheapest possible reveal.

```css
@keyframes reveal {
  from { opacity: 0; translate: 0 40px; }
  to   { opacity: 1; translate: 0 0; }
}
.card {
  animation: reveal linear both;
  animation-timeline: view();          /* progresses as the element crosses the viewport */
  animation-range: entry 0% cover 40%; /* start on entry, finish 40% into view */
}
```

**Decision rule:**
- **CSS scroll timelines** (`animation-timeline: view()` / `scroll()`) for simple entrance reveals, fade-ups, and lightweight parallax — anything driven by a single element's position.
- **GSAP / ScrollTrigger** only when you need **pinning**, **scrubbed timelines**, or **coordinated multi-element sequencing** the declarative API can't express. Don't spin up a JS scroll engine for a fade.

**Support (verified 07/2026):** Chrome/Edge 115+, Safari 26+. Firefox is behind a flag. So **gate it with `@supports` and keep the static end-state as the fallback** — the content must be fully visible where the timeline doesn't run:

```css
/* Fallback: content visible by default (also the reduced-motion end state) */
.card { opacity: 1; translate: 0 0; }

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .card { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
  }
}
```

Note the reduced-motion guard: even a compositor-cheap reveal must not run for users who asked for less motion — the static end state above is what they get.

---

## prefers-reduced-motion (a hard gate, not a nicety)

Parallax and large-motion can make vestibular-disorder users physically ill. This is an accessibility requirement, not polish. **Branch from day one** — retrofitting is painful.

- Wrap all motion in `gsap.matchMedia()`. It auto-reverts/kills triggers when the query stops matching, and is also the clean way to branch desktop vs mobile.
- The reduced branch must still **deliver the content**: final/end states visible, no looping autoplay, no scroll-jacking, no infinite marquees, no scroll-velocity skew. Opacity fades are acceptable.
- Provide **static fallbacks for shader transitions** (the resolved image, not the displacement animation).
- In reduced mode, **destroy the smooth-scroll engine** (`lenis.destroy()`) so native scrolling returns.

```js
const mm = gsap.matchMedia()
mm.add('(prefers-reduced-motion: no-preference)', () => {
  // full timelines, parallax, pinning, skew, marquees
})
mm.add('(prefers-reduced-motion: reduce)', () => {
  lenis?.destroy()
  gsap.set('.reveal', { opacity: 1, y: 0 })   // jump to end state
  // opacity fades only — no transforms, no loops, no scroll-jack
})
```

Also honor a manual **"reduce effects" toggle** for users who don't set the OS flag but still want calm — store it and feed it into the same branch. Respect `prefers-contrast` for heavy chromatic/zoom transitions.

**Pure-CSS floor (the non-GSAP path).** `gsap.matchMedia()` only reverts *GSAP* animations. Any CSS transition, keyframe, or CSS scroll-timeline runs regardless — so ship this global safety net too, and it also covers the parts of the site that never touch GSAP:

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

This near-instant floor kills every animation/transition and any `scroll-behavior: smooth`. Then **override per-component** where a gentle fade is still the right, non-vestibular choice:

```css
@media (prefers-reduced-motion: reduce) {
  .fade-ok { transition-duration: .2s !important; } /* opacity-only fade is allowed back */
}
```

---

## Accessible & focus states

- **Never `outline: none` without a replacement.** Use `:focus-visible` for a strong, branded ring that only shows for keyboard users.
- **Every WebGL hotspot needs a real focusable DOM proxy.** A clickable point inside a canvas is invisible to keyboard and screen readers; back it with an actual `<button>`/`<a>` positioned over the canvas, and drive the 3D interaction from that element's focus/click events.
- **Keep real DOM for text and nav.** The canvas is decorative (`aria-hidden="true"`). Render text as HTML overlay (or, for text drawn *inside* WebGL as MSDF geometry, ship a visually-hidden DOM copy) so screen readers and SEO work. Note this visually-hidden-copy rule is for **WebGL-rendered text only** — DOM headings animated with GSAP `SplitText` no longer need it (see the SplitText note below).
- **Don't trap focus** inside scroll-jacked or pinned sections — the user must be able to Tab forward out of them.
- **Provide a skip-link** past the canvas hero straight to main content.
- **Decorative clones** (duplicated marquee/infinite-loop strips) get `aria-hidden="true"` so they aren't announced twice.
- Maintain a logical **tab order**; don't reorder focus with CSS such that it diverges from DOM order.
- **SplitText headings are handled for you now.** Since the April 2025 rewrite, GSAP `SplitText` has **baked-in screen-reader handling and native masking** — it keeps the original text accessible via `aria-label`/off-screen semantics automatically. **Do not** hand-maintain a visually-hidden duplicate copy of a split heading anymore; that was the pre-2025 workaround and it now double-announces. (This supersedes any older advice to clone split text — the "visually-hidden DOM copy" rule below applies to *WebGL/MSDF text*, not to DOM `SplitText`.)

```css
:focus-visible {
  outline: 2px solid var(--focus, #4f7cff); /* pick a high-contrast brand accent */
  outline-offset: 3px;
  border-radius: 2px;
}
:focus:not(:focus-visible) { outline: none; } /* mouse users only */

.skip-link {
  position: absolute; left: -9999px;
}
.skip-link:focus {
  left: 1rem; top: 1rem; z-index: 1000; /* yank it on-screen for keyboard */
}
```

```html
<a class="skip-link" href="#main">Skip to content</a>
<canvas aria-hidden="true"></canvas>
<!-- focusable proxy for a 3D hotspot -->
<button class="hotspot" style="position:absolute;left:42%;top:60%"
        aria-label="Open the lab scene">…</button>
<main id="main">…</main>
```

---

## Performance budgets (Core Web Vitals)

Heavy + fast is achievable — "WebGL means failing CWV" is a false dilemma. Targets:

| Metric | Target | What it measures |
|---|---|---|
| **LCP** | < 2.5s | Largest paint (hero text/image) |
| **INP** | < 200ms | Interaction-to-next-paint responsiveness |
| **CLS** | < 0.1 | Cumulative layout shift |

Tactics:

- **Make hero *text* the LCP element**, then lazy-init the canvas after first paint. The expensive 3D bundle should never block the largest paint.
- **Defer the 3D bundle** with dynamic `import()` so it isn't in the critical path.
- **Compress assets aggressively**: textures as **KTX2/Basis** (GPU-native, smaller upload), meshes with **Draco** or **meshopt**. Never ship a 30MB uncompressed GLB.
- **Keep INP low**: throttle pointer-driven uniform writes. Do **not** trigger React re-renders per `mousemove` — write straight to a `ref`/uniform or use `gsap.quickSetter`. Per-frame tween creation also spikes INP.
- **Cap DPR**: `Math.min(devicePixelRatio, 2)`. Raw DPR on a 3x phone quadruples fragment work for no visible gain — the #1 fan-noise/battery complaint.
- **Animate only `transform` and `opacity`** — they stay on the compositor and skip layout/paint. Never animate `top`/`left`/`margin`/`width`.
- **Prioritize the LCP hero image** with `fetchpriority="high"`, and keep it **out of lazy-load** (`loading="lazy"` delays the very paint you're being scored on). Lazy-load is for *below-the-fold* media only.
- **`content-visibility: auto`** on long below-the-fold sections skips their layout/paint until they scroll near the viewport — cheap way to cut initial render cost. Always pair it with **`contain-intrinsic-size`** (an estimate of the section's size) so the scrollbar and CLS stay stable while the section is un-rendered.
- **Speculation Rules API** for instant next-page navigation — the browser prerenders/prefetches the likely next route so it paints instantly on click. This extends the "choreographed load" discipline across *routes*, not just the first paint. **Support (verified 07/2026):** Production in Chromium (Chrome/Edge); Safari has an implementation behind a flag (not on by default); Firefox has a positive standards position on the *prefetch* portion but hasn't shipped — so **treat it as progressive enhancement**: unsupported browsers safely ignore the block and just navigate normally.
  - **Prerender safety — gate side-effectful init.** With `eagerness: "moderate"` (or `"eager"`) the next page is fully rendered *before* the user activates it — all its JS runs. On the heavy sites this file targets that is a real regression: the prerendered page can allocate a **second WebGL context** (browsers cap live contexts — the visible page can lose its own), start an **AudioContext**, **autoplay video**, or **double-fire analytics/pageviews** on a page the user never actually visited. Gate every side effect behind `if (!document.prerendering) { … }` and resume it on the `prerenderingchange` event when the page is activated. (This is the same class of bug behind the widely-reported "phantom pageview" analytics inflation from speculative loading.)

```html
<!-- LCP hero: eager + high priority, never lazy -->
<img src="hero.avif" fetchpriority="high" width="1600" height="900" alt="…">
```

```css
/* long below-the-fold section: skip its work until it's near the viewport */
.section-deep { content-visibility: auto; contain-intrinsic-size: auto 1200px; }
```

```html
<!-- prerender the likely next page for instant nav (Chromium; safely ignored elsewhere) -->
<script type="speculationrules">
{
  "prerender": [{ "where": { "href_matches": "/*" }, "eagerness": "moderate" }]
}
</script>
```

```js
// Prerender safety: don't create WebGL/Audio contexts, autoplay, or fire analytics
// while the page is only prerendered — resume once it's actually activated.
function startWhenActive(init) {
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', init, { once: true }) // fires on activation
  } else {
    init() // normal (already-activated) navigation
  }
}
startWhenActive(() => {
  initWebGL()        // avoid a second live WebGL context stealing the visible page's
  initAudioContext() // no audio on a page the user hasn't opened
  sendPageview()     // no double-counted / phantom analytics hits
})
```

```js
const Scene = dynamic(() => import('./Scene'), { ssr: false }) // defer 3D off critical path
```

### INP: yield the main thread during heavy init

The INP tactics above are WebGL-specific (don't re-render per `mousemove`, write to refs). This is the **general-purpose complement**: any long *synchronous* setup — building the scene graph, decode-and-upload loops over dozens of textures, hydrating a big data structure — is one uninterruptible long task. If a click lands during it, the input can't be processed until the whole block finishes, and INP tanks. Break the work into chunks and **yield between them** so the browser can service input:

- **`await scheduler.yield()`** between chunks of heavy synchronous work. It returns a Promise and (unlike `setTimeout(0)`) puts your continuation at the *front* of the queue, so you resume right after the browser handles pending input instead of going to the back of the line.
- **`scheduler.postTask(fn, { priority: 'background' })`** for genuinely non-urgent work (prewarming a secondary scene, precomputing offscreen data) so it never competes with user-blocking work.
- **Fallback for non-Chromium** (`scheduler.*` is Chromium-only; not in Safari): feature-detect and fall back to `requestIdleCallback` for the deferrable work, and a `setTimeout(0)` yield otherwise. `isInputPending()` is a last-resort yield check — Google no longer recommends it (false negatives, ignores animation/render work), so prefer an unconditional `yield`.

```js
// Yield-friendly heavy init: chunk the work, hand the main thread back between chunks.
const yieldToMain = () => {
  if ('scheduler' in window && 'yield' in scheduler) return scheduler.yield()
  return new Promise(r => setTimeout(r, 0)) // non-Chromium fallback
}

async function buildScene(chunks) {
  for (const chunk of chunks) {
    chunk() // e.g. add a batch of nodes, decode+upload a batch of textures
    await yieldToMain() // let a queued click/keypress run before the next batch → protects INP
  }
}

// Non-urgent work off the critical path (Chromium); requestIdleCallback fallback elsewhere.
function whenIdle(fn) {
  if ('scheduler' in window && 'postTask' in scheduler)
    return scheduler.postTask(fn, { priority: 'background' })
  if ('requestIdleCallback' in window) return requestIdleCallback(fn)
  return setTimeout(fn, 0)
}
whenIdle(() => prewarmSecondaryScene()) // won't fight user-blocking work
```

---

## On-demand WebGL rendering (battery / perf)

A static scene rendering at 60fps for no reason is the single biggest battery and fan-noise complaint.

- **R3F**: `<Canvas frameloop="demand" dpr={[1, 2]}>` and call `invalidate()` on any change. Caveat: anything mutating outside React (`OrbitControls`, raw `useFrame` tweens) won't auto-invalidate — call `invalidate()` manually.
- **Vanilla**: pause the RAF loop when an `IntersectionObserver` reports the canvas off-screen, and on `document.hidden` (tab blur).
- **Adaptive quality** (R3F drei): `<PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)}>`, plus `<AdaptiveDpr pixelated />` and `<AdaptiveEvents />` to drop resolution during camera movement and restore it when idle.
- **`antialias: false` when post-processing** — the SMAA/FXAA pass does AA; you save a full MSAA resolve.
- **Throttle scroll-driven WebGL to the GSAP ticker**, never a second RAF (double RAF = jitter).

```jsx
<Canvas frameloop="demand" dpr={[1, 2]} gl={{ antialias: false }}>
```

```js
// vanilla: stop burning GPU when off-screen
const io = new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop())
io.observe(canvas)
document.addEventListener('visibilitychange', () => document.hidden ? stop() : start())
```

---

## Smooth scroll wired correctly (Lenis + GSAP)

The integration most people get wrong: drive **one** RAF loop. Run Lenis from GSAP's ticker — never run Lenis's own `autoRaf` *and* the ticker (double RAF = jitter).

```js
import Lenis from 'lenis' // package is plain `lenis`, not `@studio-freight/lenis`
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false })
lenis.on('scroll', ScrollTrigger.update)          // keep ScrollTrigger in sync
gsap.ticker.add((t) => lenis.raf(t * 1000))       // single RAF, seconds → ms
gsap.ticker.lagSmoothing(0)                        // no jump after tab-blur
```

- **Use `lerp` (0.08–0.12)**, not `duration` — snappier and more controllable; only one applies.
- **Mobile: leave `syncTouch: false`.** Emulating momentum on touch fights the OS and feels laggy. Let touch scroll natively (most top studios do). `smoothTouch` was renamed `syncTouch`.
- Use **`100svh`**, not `100vh`, for full-height heroes (mobile Safari toolbar).
- **Refresh discipline**: ScrollTrigger caches positions at init. Anything that changes layout after init (fonts, images, accordion, route change) needs `ScrollTrigger.refresh()`. Debounce it; don't fire on every resize event. Use `invalidateOnRefresh: true` and **function-based values** so responsive `vh`/width math re-evaluates: `x: () => -(track.scrollWidth - innerWidth)`.
- **Disable smooth scroll entirely under reduced-motion** (`lenis.destroy()`).
- For infinite loops: duplicate the first section, `infinite: true`, and `aria-hidden="true"` the clone.

---

## Font loading without layout shift (protects CLS)

- **Self-host** — no third-party DNS lookup on the critical path.
- **Prefer a variable font** — one file covers all weights/widths.
- **`font-display: swap`** for the display face; consider `optional` for body text (avoids a late swap shift entirely).
- **Preload the one critical display font**: `<link rel="preload" as="font" type="font/woff2" crossorigin>`.
- **Metric-matched fallback** so the swap doesn't move layout — set `size-adjust`, `ascent-override`, `descent-override` on a fallback `@font-face`. This is what protects CLS during the swap.
- **Next.js**: `next/font` self-hosts and auto-generates fallback metrics.
- Reliable, owned display typefaces studios reach for: **PP Neue Montreal**, **Söhne**, **Suisse Int'l**, **GT Walsheim**, **Aeonik**; free/variable: **Inter**, **Satoshi**, **General Sans**, **Clash Display**. SplitText must run *after* `document.fonts.ready` or it splits at the wrong widths.

```html
<link rel="preload" href="/fonts/Display-Var.woff2" as="font" type="font/woff2" crossorigin>
```

```css
@font-face {
  font-family: 'Display'; src: url('/fonts/Display-Var.woff2') format('woff2');
  font-weight: 100 900; font-display: swap; /* variable: one file, all weights */
}
@font-face { /* metric-matched fallback → no swap shift → protects CLS */
  font-family: 'Display-fallback'; src: local('Arial');
  size-adjust: 97%; ascent-override: 92%; descent-override: 24%; line-gap-override: 0%;
}
body { font-family: 'Display', 'Display-fallback', sans-serif; }
```

---

## Lazy media & decoding

- **Below-the-fold images**: `loading="lazy"` + `decoding="async"`.
- **Serve AVIF/WebP** with a sized `srcset`/`sizes` so the LCP image is as small as possible.
- **`<video>`**: `preload="metadata"`, `playsinline`, `muted`, and **pause via `IntersectionObserver`** when off-screen. Don't autoplay heavy hero video without a poster.
- **Audio** (audio-reactive sites): gate behind a user gesture (autoplay policy) and always ship a visible **mute** control.
- Set explicit `width`/`height` (or aspect-ratio) on media so it reserves space — protects CLS.

```html
<img src="hero.avif" srcset="hero-800.avif 800w, hero-1600.avif 1600w"
     sizes="100vw" width="1600" height="900"
     loading="lazy" decoding="async" alt="…">
<video preload="metadata" muted playsinline poster="poster.avif"></video>
```

```js
const vio = new IntersectionObserver(([e]) =>
  e.isIntersecting ? e.target.play() : e.target.pause())
document.querySelectorAll('video').forEach(v => vio.observe(v))
```

---

## A shared easing & timing system

One signature creates coherence; ten random durations create soup.

- Pick **one easing family** for the whole site — e.g. `expo.out` for reveals, a single custom `cubic-bezier(0.16, 1, 0.3, 1)` for UI. Define it once (`gsap.defaults({ ease: 'expo.out' })`) and reuse.
- Use **overlapping (offset) timing**, not strictly sequential — the motion-design "reel" feel comes from elements that start before the previous one finishes.
- Keep durations in a small set (e.g. 0.4 / 0.8 / 1.2s). Consistency reads as intentional.
- **`will-change` sparingly** — it costs memory; set only on actively animating elements and remove after.
- In React, **kill triggers on unmount**: `useGSAP` / `gsap.context(...).revert()` to avoid leaks and stale ScrollTriggers after route changes.

---

## Page & route transitions

Bespoke GSAP page transitions are still the move when the transition needs **physics, scrubbing, or a WebGL crossfade** the platform can't express. But for the common case — element continuity between two states/pages — the standards-based **View Transitions API** is the cheaper, jank-free complement, and it captures/animates snapshots off the main thread.

- **Same-document (SPA / in-app state):** wrap the DOM change in `document.startViewTransition(() => updateDOM())`. The browser crossfades old→new and morphs any element you pair with a shared `view-transition-name`.
- **Cross-document (MPA / hard navigations):** opt both pages in with the CSS at-rule `@view-transition { navigation: auto; }` — no JS needed. (Chrome/Edge 126+, Safari 18.2+ (cross-document specifically — same-document shipped earlier); unsupported browsers just navigate normally.)

```js
if (document.startViewTransition) document.startViewTransition(() => applyRouteChange())
else applyRouteChange() // graceful fallback
```

```css
@view-transition { navigation: auto; } /* cross-document MPA transitions */
::view-transition-group(*) { animation-duration: .35s; } /* honor the shared easing system */
```

Keep GSAP for the transitions the API *can't* do (spring/inertia, scrubbed timelines, shader dissolves); let View Transitions own the ordinary route/state crossfades. **Both must respect reduced motion** — the pure-CSS floor above already flattens `::view-transition-*` durations under `prefers-reduced-motion: reduce`.

---

## How studios keep heavy sites fast (the discipline, condensed)

The lesson from SOTY/SOTD winners (Lusion, Active Theory, Immersive Garden, Basement, Phantom): the *creative system* is bespoke, but the *engineering discipline* is universal.

- **Bake expensive work offline.** Bake lighting/AO into textures in Blender; bake Houdini vertex-animation sims into a data texture (Lusion: 11 keyframes → 66 frames, 16-bit ints + divider, interpolated in-shader) so the runtime shader stays cheap.
- **One hero scene, scroll-scrubbed camera** — not many models loaded at once.
- **Instancing**: `InstancedMesh` / drei `<Instances>` for repeated geometry; merge static geometry; reuse materials/geometries created outside the render. **LOD** via `<Detailed>`.
- **Single-pass post**: prefer pmndrs `postprocessing` over legacy `EffectComposer` — it merges effects into one fullscreen pass. Keep ChromaticAberration offset tiny (≤0.002) and isolate Bloom to emissive>1 so it doesn't blow out the scene.
- **Fast raycasting** with a BVH (`<Bvh>` / three-mesh-bvh) instead of testing full meshes.
- **WebGPU as the fast path, WebGL2 as the floor.** Three.js r171+ ships a production `WebGPURenderer`: `import * as THREE from 'three/webgpu'` and you get WebGPU with **automatic WebGL2 fallback** built in. Author materials in **TSL** (`import { ... } from 'three/tsl'`) so a *single* codebase targets both backends. Feature-detect the fast path with `await navigator.gpu?.requestAdapter()` (presence of `navigator.gpu` alone doesn't guarantee a usable adapter). Treat WebGPU as the fast path and WebGL2 as the guaranteed floor — don't fork your material code.

```js
import * as THREE from 'three/webgpu'
import { Fn, positionLocal, uv } from 'three/tsl' // one material, both backends
const adapter = await navigator.gpu?.requestAdapter() // truthy → WebGPU fast path
const renderer = new THREE.WebGPURenderer({ antialias: false }) // auto WebGL2 fallback
```

- **WebGPU migration gotcha:** raw-GLSL `ShaderMaterial`/`RawShaderMaterial` and `onBeforeCompile` string patching do **not** run on the WebGPU backend — TSL is the portable material path (it transpiles to WGSL or GLSL as needed). So existing custom GLSL won't "just work" the moment you switch to `three/webgpu`; port those materials to TSL (or they'll only render on the WebGL2 fallback).

- **Tiered fallbacks**: full shader scene → reduced particles + no post → static poster/`<video>`/CSS gradient. **Don't key quality tiers off `WEBGL_debug_renderer_info` (`UNMASKED_RENDERER`) alone** — it's increasingly restricted for anti-fingerprinting (disabled under Firefox's `privacy.resistFingerprinting` and in hardened/privacy contexts, so it returns a masked or empty string on exactly the users you'd most want to down-tier). Instead **combine signals**: `navigator.gpu` presence, `navigator.deviceMemory`, `navigator.hardwareConcurrency`, a coarse-pointer check (`matchMedia('(pointer: coarse)')`), and — the only signal that can't be spoofed — a **live FPS probe** (drei `<PerformanceMonitor>` / `onDecline`) that drops quality when frames actually stall. Always ship a **non-WebGL, SEO-indexable hero** and hydrate the canvas on top.
- **Test on a real mid-tier Android** — that's where double-RAF, `syncTouch` jank, and DPR overdraw actually surface. Desktop will lie to you.

---

## Pre-ship checklist

**Performance**
- [ ] LCP < 2.5s (hero text is the LCP element; 3D bundle deferred via dynamic `import()`)
- [ ] INP < 200ms (no React re-render per `mousemove`; uniforms written to refs/quickSetter; heavy sync init chunked with `scheduler.yield()`, non-urgent work via `scheduler.postTask({priority:'background'})` / `requestIdleCallback` fallback)
- [ ] CLS < 0.1 (media has dimensions; metric-matched font fallback; no late-loading reflow)
- [ ] DPR capped at 2; `frameloop="demand"` or IO-paused RAF for static scenes
- [ ] Textures KTX2/Basis, meshes Draco/meshopt; no uncompressed multi-MB GLB
- [ ] Only `transform`/`opacity` animated; `will-change` removed after use
- [ ] LCP hero image is `fetchpriority="high"` and **not** lazy-loaded
- [ ] `content-visibility: auto` + `contain-intrinsic-size` on long below-the-fold sections
- [ ] Speculation Rules (`prerender`/`prefetch`) on likely next routes for instant nav (progressive enhancement); side-effectful init (WebGL/Audio context, autoplay, analytics) gated behind `!document.prerendering` + resumed on `prerenderingchange`

**Motion**
- [ ] Single RAF (Lenis driven by `gsap.ticker`, `lagSmoothing(0)`)
- [ ] Simple entrance/parallax reveals use CSS scroll timelines (`@supports`-gated, static fallback) — GSAP reserved for pinning/scrub/sequencing
- [ ] `gsap.matchMedia` reduced-motion branch: smooth-scroll destroyed, end-states set, no loops/skew/scroll-jack
- [ ] Global pure-CSS `prefers-reduced-motion: reduce` floor present (flattens all CSS animation/transition/scroll-behavior)
- [ ] Manual "reduce effects" toggle wired into the same branch
- [ ] Shared easing system across the whole site; offset (not sequential) timing
- [ ] Route/state transitions use View Transitions API where it fits; GSAP kept for physics/scrub only
- [ ] `100svh` not `100vh`; `ScrollTrigger.refresh()` after fonts/images/route changes

**Assets & load**
- [ ] Choreographed preloader: GPU-uploads textures, pre-compiles shaders (`await renderer.compileAsync` — never sync), real progress (not fake bar)
- [ ] Reveal only after `decode()` + `document.fonts.ready`
- [ ] Fonts self-hosted, variable, preloaded, `font-display: swap`/`optional`, metric-matched fallback
- [ ] Images AVIF/WebP + sized `srcset`; `loading="lazy"` + `decoding="async"` below fold
- [ ] Video `preload="metadata"` + `playsinline muted` + IO pause; audio gesture-gated with mute control

**Accessibility**
- [ ] Visible `:focus-visible` ring everywhere; no bare `outline:none`
- [ ] Skip-link past canvas hero; decorative canvas/clones `aria-hidden`
- [ ] Every WebGL hotspot has a focusable DOM proxy; no focus traps in pinned/scroll-jacked sections
- [ ] Real DOM text/nav for screen readers + SEO; logical tab order
- [ ] No hand-rolled visually-hidden copy on GSAP `SplitText` headings (rewrite handles SR/masking); visually-hidden copy reserved for WebGL/MSDF text
- [ ] Color contrast meets WCAG AA; `prefers-contrast` respected

**Resilience**
- [ ] Non-WebGL, SEO-indexable hero fallback; tiered degradation for low-power/mobile
- [ ] Quality tiers use combined signals (`navigator.gpu`, `deviceMemory`, `hardwareConcurrency`, coarse-pointer, live FPS probe) — never `UNMASKED_RENDERER` alone
- [ ] WebGPU fast path (`three/webgpu` + TSL) with automatic WebGL2 fallback verified; any raw-GLSL `ShaderMaterial`/`onBeforeCompile` ported to TSL (won't run on the WebGPU backend)
- [ ] `webglcontextrestored` re-runs preload path
- [ ] Verified on a real mid-tier Android device
