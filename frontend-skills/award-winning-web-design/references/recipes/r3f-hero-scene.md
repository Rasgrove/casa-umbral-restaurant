# Recipe — Declarative R3F Hero Scene (`<Canvas>` + drei + a shader mesh)

**What this builds:** one complete, copy-paste-runnable **React Three Fiber** hero — a real indexable `<h1>` over an `aria-hidden` `<Canvas>`, a signature shader-displaced mesh, frame-rate-independent pointer follow via `useFrame` + exponential damping, a scroll-linked `uProgress`, and every performance/accessibility gate wired inline. **When to use:** you're in a React 19 app and want the *declarative* counterpart to `hero-lenis-gsap-webgl.md` (which is vanilla `ogl`/`three` + a hand-rolled single `gsap.ticker`) — R3F is the dominant modern 3D stack, and you want the scene graph, drei helpers, and Suspense for free instead of managing the render loop by hand.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap the mesh, colors, uniforms, and copy for the brief.

> **Cross-links (read alongside):** the raw GLSL for the displaced mesh (vertex displacement, gradient mesh, RGB-shift, dithering) lives in `webgl-3d-shaders.md` §2 — lift it into the `shaderMaterial` here rather than re-authoring. The **imperative** twin of this recipe (Lenis + one `gsap.ticker`, no React) is `hero-lenis-gsap-webgl.md`; if you drive scroll with Lenis instead of drei `<ScrollControls>`, reuse that file's single-RAF rule verbatim (§5 below). The damping formula is identical to `motion-and-scroll.md` (the `THREE.MathUtils.damp` pattern) and `hero-lenis-gsap-webgl.md` §4 — do not diverge. Before you ship, this hero must clear every gate in `craft-and-performance.md`; the checklist at the bottom defers to it, and the combined-signal quality tiering comes straight from `craft-and-performance.md` line 418.

---

## 1. Dependencies (all free / OSS — pins identical to `webgl-3d-shaders.md` line 9)

```bash
npm i three @react-three/fiber @react-three/drei @react-three/postprocessing react react-dom
```

| Package | Min version | Notes |
|---|---|---|
| `three` | `>=r171` | Zero-config `three/webgpu` with automatic WebGL2 fallback (r171, Sept 2025). Plain `three` for the WebGL2 path below. MIT. |
| `@react-three/fiber` | `v9` | Requires **React 19** (v9 is the React-19 line). Async `gl` prop + StrictMode-correct — see §2 gotchas. MIT. |
| `@react-three/drei` | latest | Helpers used here: `shaderMaterial`, `MeshDistortMaterial`, `ScrollControls`/`useScroll`, `PerformanceMonitor`, `AdaptiveDpr`. MIT. |
| `@react-three/postprocessing` | latest | Optional single-pass post (`Bloom`, tiny `ChromaticAberration`); merges effects into one fullscreen draw. MIT. |
| `react` / `react-dom` | `>=19` | R3F v9 targets the React 19 reconciler. MIT. |

GSAP is **not required** for this recipe — R3F owns the loop. Pull it in only for the Lenis bridge in §5 (GSAP is 100% free for commercial use since 2025-04-30). For a *single* full-screen shader with no scene graph, `ogl` in `hero-lenis-gsap-webgl.md` is lighter; reach for R3F when the hero is (or will become) a real scene.

---

## 2. The `<Canvas>` scaffold — DOM headline over an `aria-hidden` canvas

SEO and screen readers read the **DOM**, never the GL. The `<h1>` is real, indexable, selectable text positioned *over* the canvas; the canvas is decorative (`aria-hidden`). The headline — not the canvas — is your LCP element.

```jsx
// Hero.jsx
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import HeroMesh from './HeroMesh'

const DPR = [1, 2]                                   // clamp ≤ 2 — never raw devicePixelRatio on 3× phones

export default function Hero() {
  return (
    <section className="hero">                        {/* ⟨your hero section⟩ */}
      <div className="hero__canvas" aria-hidden="true">
        <Canvas
          dpr={DPR}
          frameloop="demand"                          {/* §6c — render on demand, not a free-running rAF */}
          gl={{ antialias: false, powerPreference: 'high-performance' }}  // SMAA/post handles AA
          camera={{ position: [0, 0, 3.2], fov: 45 }}
        >
          <Suspense fallback={null}>
            <HeroMesh />
          </Suspense>
        </Canvas>
      </div>

      <h1 className="hero__title">⟨Your headline goes here⟩</h1>
    </section>
  )
}
```

```css
.hero { position: relative; min-height: 100svh; display: grid; place-items: center; }
.hero__canvas { position: absolute; inset: 0; z-index: 0; }   /* canvas fills, sits behind */
.hero__title  { position: relative; z-index: 1; }             /* real text on top, indexable */
```

**R3F v9 copy-paste gotchas (verbatim-consistent with `webgl-3d-shaders.md` line 9):**

- **The `gl` prop can be a factory that returns a Promise** for the WebGPU renderer — do **not** destructure `gl` synchronously. R3F v9's `<Canvas>` awaits an async `gl` prop because `WebGPURenderer` needs async init:
  ```jsx
  import * as THREE from 'three/webgpu'
  // WebGPU fast path, automatic WebGL2 fallback — the callback may return a Promise:
  <Canvas gl={async (props) => { const r = new THREE.WebGPURenderer(props); await r.init(); return r }} />
  ```
  (Raw-GLSL `ShaderMaterial` does **not** run on the WebGPU backend — it renders only on the WebGL2 fallback; port to TSL for the fast path. The WebGL2 `shaderMaterial` in §3 is fine for the default plain-`three` `<Canvas>`.)
- **StrictMode double-invokes constructors and `attach` in dev.** Never do one-shot side effects — buffer allocations, event binds, imperative subscriptions — in a raw constructor body or inline in render. Guard them or move them into `useEffect`/`useLayoutEffect` **with a cleanup** so the second mount doesn't double-bind or leak. (This is why §3 defines geometry/material *outside* the component and §4/§6 do their binds in effects.)

---

## 3. The signature hero mesh (shader-displaced — GLSL lifted from `webgl-3d-shaders.md` §2)

Two options. Pick one.

**Option A — fastest path, drei's `MeshDistortMaterial`.** A ready-made noise-displacement material; no GLSL to write. Props: `distort` (amount), `speed`, `radius`.

```jsx
import { MeshDistortMaterial } from '@react-three/drei'
// <mesh> owns geometry; the material distorts vertices on the GPU.
<mesh geometry={GEO}>
  <MeshDistortMaterial color="#6d28d9" distort={0.35} speed={1.2} roughness={0.2} />
</mesh>
```

**Option B — a small custom `shaderMaterial` with `uTime`/`uMouse`/`uProgress`.** Use drei's `shaderMaterial(uniforms, vertex, fragment)` helper, register it once with `extend`, then it's a JSX element. The GLSL below is the **vertex-displacement staple lifted conceptually from `webgl-3d-shaders.md` §2** (displace along the normal by noise, ride the texture/color on the displacement) — swap in that file's `fbm`/RGB-shift/dithering GLSL without changing the wiring.

```jsx
// HeroMesh.jsx
import * as THREE from 'three'
import { useRef, useMemo } from 'react'
import { useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'

// --- Geometry + material created ONCE, OUTSIDE the component. ---
// Recreating geometries/materials per render is the #1 R3F leak (webgl-3d-shaders.md line 173).
const GEO = new THREE.IcosahedronGeometry(1, 24)     // module scope → one allocation, reused

const HeroMaterial = shaderMaterial(
  { uTime: 0, uProgress: 0, uMouse: new THREE.Vector2(0, 0),
    uColorA: new THREE.Color('#0d0c1d'), uColorB: new THREE.Color('#6d28d9') },  // ⟨brand A / B⟩
  /* glsl vertex */ `
    uniform float uTime; uniform float uProgress; uniform vec2 uMouse;
    varying float vDisp; varying vec3 vNormal;
    // ⟨drop snoise() from webgl-3d-shaders.md §2 here⟩ — placeholder cheap wave:
    float wave(vec3 p){ return sin(p.x*3.0 + uTime) * cos(p.y*3.0 + uTime*0.7); }
    void main() {
      vNormal = normal;
      float n = wave(position + vec3(uMouse * 0.6, 0.0));
      vDisp = n;
      vec3 pos = position + normal * n * (0.12 + uProgress * 0.25);  // scroll deepens the displacement
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }`,
  /* glsl fragment */ `
    uniform vec3 uColorA; uniform vec3 uColorB; uniform float uProgress;
    varying float vDisp; varying vec3 vNormal;
    void main() {
      float f = smoothstep(-1.0, 1.0, vDisp);
      vec3 col = mix(uColorA, uColorB, f + uProgress * 0.3);   // color rides the displacement
      col += pow(1.0 - abs(vNormal.z), 2.0) * 0.15;            // cheap rim light
      gl_FragColor = vec4(col, 1.0);
    }`
)
extend({ HeroMaterial })                              // → usable as <heroMaterial /> in JSX
```

---

## 4. Frame-rate-independent interaction (`useFrame` + exponential damping)

`useFrame((state, delta) => …)` is R3F's per-frame hook. `state.clock` drives `uTime`; `state.pointer` is the normalized −1..1 cursor (R3F maintains it — you never add a `pointermove` listener). Drive `uMouse` toward the pointer with **exponential damping** (`THREE.MathUtils.damp`), never a raw `+=` — raw lerp speed is tied to frame rate and pops on a 120 Hz display. **Never trigger a React re-render per pointer move**: write straight to the uniform via a ref; `state.pointer` mutates outside React, so nothing re-renders.

```jsx
// …continues HeroMesh.jsx
export default function HeroMesh() {
  const matRef = useRef()

  // prefers-reduced-motion, read once + kept live (§6a)
  const reduce = useMemo(
    () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const LAMBDA = 6                                    // higher = snappier (matches hero-lenis-gsap-webgl.md §4)

  useFrame((state, delta) => {
    const m = matRef.current
    if (!m) return
    if (reduce) { m.uProgress = m.uProgress; return } // §6a — no drift; render one static frame (see §6c)

    m.uTime = state.clock.elapsedTime                 // clock, not a hand-rolled accumulator
    // exponential damping toward the live pointer — frame-rate-independent, identical to MathUtils.damp:
    m.uMouse.x = THREE.MathUtils.damp(m.uMouse.x, state.pointer.x, LAMBDA, delta)
    m.uMouse.y = THREE.MathUtils.damp(m.uMouse.y, state.pointer.y, LAMBDA, delta)
    // NOTE: with frameloop="demand", pointer motion must call invalidate() to wake the loop — see §6c.
  })

  return (
    <mesh geometry={GEO}>
      <heroMaterial ref={matRef} key={HeroMaterial.key} />
    </mesh>
  )
}
```

`THREE.MathUtils.damp(current, target, lambda, dt)` is exactly `target + (current − target) * exp(−lambda * dt)` — the same formula the imperative recipes hand-roll. Keep `lambda` consistent across the hero so nothing feels out of sync.

---

## 5. Scroll linkage (pick ONE clock — never two rAFs)

**Option A — drei `<ScrollControls>` (stays inside R3F's loop).** Wrap the scene; read normalized scroll with `useScroll()` and write it into `uProgress` from `useFrame`. `scroll.offset` is 0→1 over the whole scroll; `scroll.range(from, distance)` gives a windowed 0→1. No extra rAF — it rides R3F's own loop.

```jsx
import { ScrollControls, useScroll } from '@react-three/drei'

function ScrollDriven() {
  const scroll = useScroll()
  const matRef = useRef()
  useFrame(() => { if (matRef.current) matRef.current.uProgress = scroll.offset })  // 0→1
  return <mesh geometry={GEO}><heroMaterial ref={matRef} key={HeroMaterial.key} /></mesh>
}
// In <Canvas>:  <ScrollControls pages={2} damping={0.2}><ScrollDriven /></ScrollControls>
```

**Option B — Lenis + one `gsap.ticker` (the imperative bridge from `hero-lenis-gsap-webgl.md`).** If the *page* already uses Lenis smooth scroll, do **not** open a competing rAF. R3F runs its own loop; Lenis wants to be advanced from a single clock. Correct single-clock reconciliation: put R3F on `frameloop="demand"` and, inside the **one** `gsap.ticker` callback that already advances Lenis (see `hero-lenis-gsap-webgl.md` §2), call R3F's `invalidate()` to request exactly one frame. One driver, one rAF, both in sync.

```jsx
import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
// Assumes the single gsap.ticker + Lenis setup from hero-lenis-gsap-webgl.md §2 already runs page-level.
function LenisBridge({ progressRef }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const onScroll = (e) => { progressRef.current = e.progress; invalidate() }  // Lenis 'scroll' → 1 frame
    window.__lenis?.on('scroll', onScroll)               // your shared Lenis instance
    return () => window.__lenis?.off('scroll', onScroll) // cleanup (StrictMode-safe, §2)
  }, [invalidate, progressRef])
  return null
}
```

Rule of thumb: **`<ScrollControls>` when the hero owns the scroll; the Lenis bridge when the whole page already has one smooth-scroll clock.** Never both, and never a fresh `requestAnimationFrame` alongside either.

---

## 6. The mandatory gates (inline — none are optional)

```jsx
import { useEffect, useMemo, useState } from 'react'
import { PerformanceMonitor, AdaptiveDpr } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
```

**(a) `prefers-reduced-motion` — a real branch, not a nicety.** Under reduce: no continuous drift. Either set `frameloop="never"` and render exactly **one** static frame, or zero the animation uniforms (`uTime`/`uMouse` held, §4 early-returns). Listen for live changes — users toggle the OS flag mid-session.

```jsx
function useReducedMotion() {
  const [reduce, setReduce] = useState(
    () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mql = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduce(mql.matches)
    mql.addEventListener('change', on)
    return () => mql.removeEventListener('change', on)   // cleanup — StrictMode-safe
  }, [])
  return reduce
}
// <Canvas frameloop={reduce ? 'never' : 'demand'} …>  then invalidate() ONCE after mount so the
// single static frame paints even in 'never' mode.
```

**(b) DPR clamp ≤ 2** — `dpr={[1, 2]}` on `<Canvas>` (§2). R3F re-clamps on resize automatically; you don't re-set it by hand.

**(c) On-demand + adaptive tiering (down-tier only when frames *actually* stall).** `frameloop="demand"` renders on prop changes; anything you mutate imperatively (the damped pointer in §4, `OrbitControls`, raw `useFrame` tweens) must call `invalidate()` to wake the loop. Combine with drei `<PerformanceMonitor>` + `<AdaptiveDpr>` to drop resolution when the **live FPS probe** declines and restore when idle. **Do not key quality off `WEBGL_debug_renderer_info` / `UNMASKED_RENDERER`** — it's masked for exactly the privacy-hardened users you'd most want to down-tier; use the combined-signal tiering in `craft-and-performance.md` line 418 (navigator.gpu + deviceMemory + hardwareConcurrency + coarse-pointer + a live FPS probe).

```jsx
function PointerInvalidate() {                          // demand mode needs a wake on pointer move
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const on = () => invalidate()
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)   // cleanup
  }, [invalidate])
  return null
}
// In <Canvas>:
// <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)}>
//   <AdaptiveDpr pixelated />
//   <PointerInvalidate />
//   {/* scene */}
// </PerformanceMonitor>
```

**(d) Reuse geometries/materials created OUTSIDE the component.** `GEO` and `HeroMaterial` live at module scope (§3). Recreating them per render is the #1 R3F leak (`webgl-3d-shaders.md` line 173). Dispose anything created per-instance on unmount.

**(e) WebGL context-lost handling** — without it, a lost context leaves a dead black canvas.

```jsx
function ContextLossGuard() {
  const { gl, invalidate } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    const onLost = (e) => e.preventDefault()             // preventDefault → allows a restore
    const onRestored = () => invalidate()                // re-request a frame; R3F rebuilds GL state
    canvas.addEventListener('webglcontextlost', onLost, false)
    canvas.addEventListener('webglcontextrestored', onRestored, false)
    return () => {                                        // cleanup (StrictMode-safe)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
    }
  }, [gl, invalidate])
  return null
}
```

**(f) Non-WebGL, SEO-indexable fallback.** On `save-data`, low `deviceMemory`, or no WebGL context, skip the `<Canvas>` entirely and let a poster/`<video>`/CSS-gradient hero stand. The `<h1>` from §2 renders regardless, so crawlers and slow connections still get the hero.

```jsx
function canRender3D() {
  if (typeof navigator !== 'undefined') {
    if (navigator.connection?.saveData) return false
    if ((navigator.deviceMemory ?? 8) < 4) return false
  }
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export function HeroWithFallback() {
  const [ok, setOk] = useState(false)
  useEffect(() => { setOk(canRender3D()) }, [])          // effect → SSR renders the DOM fallback first
  return (
    <section className="hero">
      {ok
        ? <div className="hero__canvas" aria-hidden="true">{/* <Canvas> from §2 */}</div>
        : <div className="hero__poster" aria-hidden="true" />  /* CSS gradient / <img> / <video> */}
      <h1 className="hero__title">⟨Your headline goes here⟩</h1>
    </section>
  )
}
```

```css
.hero__poster { position: absolute; inset: 0; z-index: 0;
  background: radial-gradient(120% 120% at 30% 20%, #6d28d9, #0d0c1d 70%); }  /* ⟨brand A/B⟩ */
```

---

## 7. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **One clock only** — R3F owns the loop; if Lenis is on the page, bridge it via `invalidate()` from the single `gsap.ticker` (§5 B), never a second `requestAnimationFrame`.
- [ ] **Reduced-motion path verified** — flip the OS flag live: `frameloop="never"` + one static frame (or `uTime`/`uMouse` frozen), no continuous drift; `matchMedia` `change` listener wired.
- [ ] **DPR clamped ≤ 2** via `dpr={[1, 2]}`; the hero **text** (not the canvas) is the LCP element.
- [ ] **On-demand rendering** — `frameloop="demand"`; every imperative mutation (damped pointer, controls) calls `invalidate()`; `<PerformanceMonitor>` + `<AdaptiveDpr>` down-tier on a live FPS decline, **not** off `UNMASKED_RENDERER` (`craft-and-performance.md` line 418).
- [ ] **Geometries/materials created outside the component** and reused; per-instance resources disposed on unmount (no per-render `new` — the #1 R3F leak).
- [ ] **Pointer follow is frame-rate-independent** (`THREE.MathUtils.damp`, not raw `+=`); writes hit a ref/uniform via `state.pointer`, never a React re-render per move.
- [ ] **StrictMode-clean** — no one-shot side effects in constructors/render; every bind/subscription lives in an effect with a cleanup.
- [ ] **Async `gl` handled** — if using `three/webgpu`, the `gl` factory returns a Promise (not destructured synchronously); raw-GLSL materials fall back to WebGL2 or are ported to TSL.
- [ ] **Context-lost guard** — `webglcontextlost`/`webglcontextrestored` wired; a lost context recovers instead of going black.
- [ ] **Real DOM headline** over the canvas (`aria-hidden` on the canvas wrapper); non-WebGL fallback (poster/`<video>`/CSS gradient) on `save-data` / low `deviceMemory` / no WebGL — then run the full `craft-and-performance.md` pre-ship checklist.
