# Recipe — Animated Hero (Lenis + one GSAP RAF + optional WebGL shader)

**What this builds:** one complete, copy-paste-runnable animated hero — Lenis smooth scroll and every animation driven by a *single* `gsap.ticker` loop, a SplitText headline reveal on load, a scrubbed ScrollTrigger feeding a `uProgress` shader uniform, and a minimal full-screen fragment shader layer. **When to use:** you need the three core spines wired together *correctly* from the first commit, instead of reassembling snippets from five reference files and getting the RAF wrong.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap selectors, colors, and copy for the brief.

> **Cross-links (read alongside):** the single-RAF wiring is the canonical pattern from `motion-and-scroll.md` §1 (Lenis) — do not diverge from it. Richer shaders (gradient mesh, flowmap, RGB-shift, dithering) live in `webgl-3d-shaders.md` §2; lift them into the `LAYER` block here. Before you ship, this hero must still clear every gate in `craft-and-performance.md` — the checklist at the bottom defers to it.

---

## 1. Dependencies (all free / OSS, versions current as of 2026-07)

```bash
npm i lenis gsap three     # or swap `three` for `ogl` (lighter, see note)
```

| Package | Min version | Notes |
|---|---|---|
| `lenis` | `>=1.3` | darkroom.engineering, ~4kb, MIT. Package is **`lenis`** — the old `@studio-freight/lenis` is deprecated. |
| `gsap` | `>=3.13` | **100% free for commercial use since 2025-04-30** (Webflow). 3.13 ships the *rewritten* SplitText (half the size, `autoSplit`, `aria` a11y baked in). SplitText + ScrollTrigger are core now — no Club license. |
| `three` | `>=r171` | Zero-config `three/webgpu` with automatic WebGL2 fallback (r171, Sept 2025). Use plain `three` for the WebGL2 path below. MIT. |
| `ogl` *(alt)* | `>=1.0` | ~8kb gzipped, zero-dep, MIT. The lighter choice when the hero is **one** full-screen shader and you don't need a scene graph. Same single-RAF wiring applies — only the render call changes. |

For a full-screen gradient/grain hero, `ogl` is the better default; reach for `three` only if the hero grows into a real scene (meshes, GLTF, lighting).

---

## 2. The single-RAF core (the most-botched detail)

**One** loop drives everything. Lenis's own RAF is off; `gsap.ticker` is the *only* clock, and it advances Lenis **and** every shader uniform. Never open a second `requestAnimationFrame` — double-RAF is the #1 source of hero jitter. (This is verbatim the `motion-and-scroll.md` §1 pattern; keep it identical so the two can't drift.)

```js
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import SplitText from 'gsap/SplitText'
gsap.registerPlugin(ScrollTrigger, SplitText)

const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false })
lenis.on('scroll', ScrollTrigger.update)          // keep ScrollTrigger synced to the virtual scroll
gsap.ticker.add((time) => {
  lenis.raf(time * 1000)                          // ticker is in seconds; Lenis wants ms
  renderHero(time)                                // ← advance shader uniforms here, NOT in a new rAF
})
gsap.ticker.lagSmoothing(0)                       // no catch-up jump after a tab blur
```

`renderHero(time)` is defined in §4/§5 below. If you use `ogl`/`three` on-demand rendering (§6), `renderHero` early-returns when the hero is off-screen — the ticker keeps running for Lenis, the GPU does not.

---

## 3. Reduced-motion + capability branch (decide before you animate)

Everything below forks here. `gsap.matchMedia()` auto-reverts when the query flips, so a user toggling the OS flag live is handled for free.

```js
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches
const DPR    = Math.min(window.devicePixelRatio || 1, 2)   // clamp DPR ≤ 2 — never raw on 3× phones

if (REDUCE) {
  lenis.destroy()                                  // hand scroll back to the OS
  gsap.ticker.remove(renderHero)                   // freeze uniforms; §5 renders ONE static frame
  renderHero(0)
}
```

---

## 4. The scroll-linked hero (SplitText reveal + scrubbed `uProgress`)

HTML — real, indexable DOM text sits **over** the canvas (SEO + screen readers read this, not the shader):

```html
<section class="hero">                     <!-- ⟨your hero section⟩ -->
  <canvas id="hero-gl" aria-hidden="true"></canvas>
  <h1 class="hero__title">⟨Your headline goes here⟩</h1>
</section>
```

SplitText **must** run after fonts resolve or it splits at the wrong widths. Load reveal (`expo.out`, char stagger `0.02`) + a scrubbed ScrollTrigger writing normalized progress into `uProgress`:

```js
await document.fonts.ready
const mm = gsap.matchMedia()

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const split = SplitText.create('.hero__title', { type: 'chars', mask: 'chars', autoSplit: true })
  gsap.from(split.chars, {
    yPercent: 120, opacity: 0, stagger: 0.02, duration: 0.9, ease: 'expo.out',
  })

  // Scrubbed scroll → uProgress (0 at hero top, 1 when it has fully scrolled past)
  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: (self) => { uniforms.uProgress.value = self.progress },
    invalidateOnRefresh: true,
  })
  return () => split.revert()                       // matchMedia cleanup on flip/unmount
})
// reduce branch: no split, no scrub — the <h1> is already visible; uProgress stays 0.
```

**Frame-rate-independent mouse-follow.** Never `pos += (target - pos) * 0.1` — that speed is tied to frame rate and pops on a 120 Hz display. Use exponential damping (identical to `THREE.MathUtils.damp`):

```js
const target = { x: 0, y: 0 }, mouse = { x: 0, y: 0 }
addEventListener('pointermove', (e) => {           // write to a ref — never a React re-render per move
  target.x = (e.clientX / innerWidth)  * 2 - 1
  target.y = -(e.clientY / innerHeight) * 2 + 1
})
const LAMBDA = 6                                    // higher = snappier
function damp(a, b, lambda, dt) { return b + (a - b) * Math.exp(-lambda * dt) }
// inside renderHero(time), with dt in seconds:
mouse.x = damp(mouse.x, target.x, LAMBDA, dt)
mouse.y = damp(mouse.y, target.y, LAMBDA, dt)
```

---

## 5. Optional shader layer (minimal full-screen fragment shader)

A gradient + film grain hero — no geometry, runs everywhere. The grain is seeded off `gl_FragCoord` + `fract(uTime)` so it resamples per frame; **do not** seed off `uv * uTime`, which slides the noise into visible diagonal aliasing.

```glsl
precision highp float;
uniform vec2  uResolution;
uniform float uTime;
uniform float uProgress;   // 0→1 from the scrubbed ScrollTrigger (§4)
uniform vec2  uMouse;      // damped, −1..1 (§4)

// hash → per-pixel white noise, reseeded each frame via fract(uTime)
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec3 top = vec3(0.05, 0.06, 0.12);        // ⟨brand color A⟩
  vec3 bot = vec3(0.35, 0.12, 0.42);        // ⟨brand color B⟩
  vec3 col = mix(bot, top, uv.y + uMouse.y * 0.08);
  col = mix(col, col.bgr, uProgress * 0.6); // scroll shifts the palette
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 137.0) - 0.5;
  col += grain * 0.06;                       // subtle — 0.04–0.08
  gl_FragColor = vec4(col, 1.0);
}
```

Minimal `ogl` wiring (the `three` equivalent is a `ShaderMaterial` on a full-screen quad):

```js
import { Renderer, Triangle, Program, Mesh } from 'ogl'
const renderer = new Renderer({ canvas: document.querySelector('#hero-gl'), dpr: DPR })
const gl = renderer.gl
const uniforms = {
  uResolution: { value: [gl.canvas.width, gl.canvas.height] },
  uTime:     { value: 0 },
  uProgress: { value: 0 },
  uMouse:    { value: [0, 0] },
}
const mesh = new Mesh(gl, {
  geometry: new Triangle(gl),                       // one full-screen triangle, cheaper than a quad
  program: new Program(gl, { vertex: /* passthrough */ VERT, fragment: FRAG, uniforms }),
})
let last = 0
function renderHero(time) {
  if (!visible) return                              // §6 IntersectionObserver guard
  const dt = Math.min(time - last, 0.05); last = time
  uniforms.uTime.value = REDUCE ? 0 : time          // frozen frame under reduced-motion
  uniforms.uMouse.value[0] = mouse.x; uniforms.uMouse.value[1] = mouse.y
  renderer.render({ scene: mesh })
}
```

For anything richer — gradient mesh via `fbm`, flowmap deformation, RGB-shift hover, Bayer dithering — lift the GLSL straight from `webgl-3d-shaders.md` §2 into `FRAG` and add its uniforms; the wiring above does not change.

---

## 6. The mandatory gates (inline — none are optional)

```js
// (a) prefers-reduced-motion — handled in §3/§4/§5: no SplitText, uTime frozen, one static render.

// (b) DPR clamp ≤ 2 — set at renderer creation (§5). On resize, re-clamp:
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight)
  renderer.dpr = Math.min(window.devicePixelRatio || 1, 2)
  uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height]
  ScrollTrigger.refresh()                            // debounced by ST internally
})

// (c) Pause the GPU when the hero scrolls out of view (battery / fan noise).
let visible = true
new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  .observe(document.querySelector('.hero'))
document.addEventListener('visibilitychange', () => { visible = !document.hidden })

// (d) WebGL context-lost guard — without this a lost context leaves a dead black canvas.
gl.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); visible = false }, false)
gl.canvas.addEventListener('webglcontextrestored', () => {
  // re-create programs/textures here (re-run the §5 setup), then:
  visible = true
}, false)
```

---

## 7. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Single RAF only** — Lenis driven by `gsap.ticker`, `lagSmoothing(0)`, zero extra `requestAnimationFrame`.
- [ ] **Reduced-motion path verified** — flip the OS flag live: scroll goes native, SplitText skipped, one static shader frame, `uProgress`/`uTime` frozen.
- [ ] **DPR clamped ≤ 2** at creation and on every resize; the hero *text* (not the canvas) is the LCP element.
- [ ] **Off-screen + tab-blur pause** via IntersectionObserver + `visibilitychange`; `webglcontextrestored` re-runs setup.
- [ ] **Real DOM headline** over the canvas (`aria-hidden` on the canvas); skip-link past the hero; `:focus-visible` ring intact.
- [ ] **SplitText runs after `document.fonts.ready`**; `ScrollTrigger.refresh()` fires after fonts/images/route changes.
- [ ] **Mouse-follow is frame-rate-independent** (`exp` damping, not raw `+=`); pointer writes hit a ref/uniform, never a React re-render.
- [ ] **Non-WebGL fallback**: on `save-data` / `deviceMemory < 4` / no WebGL context, skip the canvas and let the CSS-gradient hero stand — then run the full `craft-and-performance.md` pre-ship checklist.
