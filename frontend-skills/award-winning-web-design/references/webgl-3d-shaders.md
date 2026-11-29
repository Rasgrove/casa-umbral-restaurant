# WebGL, 3D & Shaders

Build-decision reference for generating distinctive, Awwwards/FWA-caliber WebGL. Use it to pick the lightest stack that wins, drop in proven GLSL/TSL patterns, and apply the performance + accessibility guardrails that separate a shippable winner from a janky demo. The recurring lesson from SOTY/SOTD studios (Lusion, Active Theory, Bruno Simon, Igloo Inc): the *visual system* is bespoke per project, but the *engineering discipline* — DPR clamping, on-demand rendering, fallbacks, reduced-motion — is universal. Reach for WebGL only when it earns its weight; a CSS/SVG/Canvas2D solution that ships at 60fps on a mid phone beats a heavy scene that stutters.

---

## 1. Stack selection — pick the lightest tool that wins

> **Version pin:** snippets assume **Three r171+**, **R3F v9 + React 19**, **drei latest**. R3F v9 copy-paste gotchas: the `gl` prop can be a factory that returns a **Promise** for the WebGPU renderer (`gl={async (props) => { const r = new WebGPURenderer(props); await r.init(); return r }}`) — don't destructure `gl` synchronously; and **StrictMode double-invokes** constructors/`attach` in dev, so never do one-shot side effects (buffer allocs, event binds) in a raw constructor body — guard them or move them to effects with cleanup.

| Need | Use | Why |
|---|---|---|
| Multi-object scene, GLTF, lighting, scroll-linked storytelling | **Three.js + R3F + drei + @react-three/postprocessing** | Full scene graph, ecosystem, helpers |
| One single-purpose effect (gallery, hover, fullscreen bg) | **OGL** (`ogl` / `react-ogl`) | ~10x smaller than Three, no scene-graph tax |
| Animate existing DOM `<img>`/`<video>` with shaders | **curtains.js** | Keeps DOM as source of truth → SEO + a11y |
| Millions of particles / one shader for both APIs | **Three WebGPU + TSL** (`three/webgpu`) | Real compute shaders, auto WebGL2 fallback |
| Photoreal captured/scanned scene (radiance field) | **Gaussian Splatting viewer** (Spark / GaussianSplats3D) | Photoreal, no PBR/lighting setup, GPU-sorted |

**Three.js + React Three Fiber (R3F) + `@react-three/drei` + `@react-three/postprocessing`** — the default for anything with a scene. drei gives you the building blocks: `<ScrollControls>` (scroll-driven scenes), `<Float>`, `<MeshTransmissionMaterial>` (glass/refraction), `<Environment>` (IBL/HDRI lighting), `<Detailed>` (LOD), `<Instances>`/`<Merged>`, `<Bvh>` (fast raycasting), `<PerformanceMonitor>`, `<AdaptiveDpr>`.

**OGL** — Three's minimalist cousin. For *single-purpose* effects: image gallery, flowmap hover, fullscreen background shader. Ship it when you don't need a scene graph, materials system, or loaders. Codrops' infinite circular gallery and mouse-flowmap deformation demos use OGL precisely because the payload matters more than the abstraction.

**curtains.js** (Martin Laxenaire) — converts existing `<img>`/`<video>`/`<canvas>` DOM into WebGL textured planes you drive via shaders, keeping the HTML as the source of truth. Best for "the page is normal, accessible HTML but the images ripple/distort on scroll/hover." Strong default when SEO and screen-reader access are non-negotiable.

**Three.js WebGPU + TSL** — the **new default for fresh work**, not a niche bet. `WebGPURenderer` matured across r171→present and WebGPU went **Baseline in ~late 2025/early 2026**: Chrome/Edge (since 113), Firefox (Windows + Apple-Silicon macOS), and Safari 26 on iOS/iPadOS/macOS all ship it stable and on by default. Import from `three/webgpu` (`import * as THREE from 'three/webgpu'`); `WebGPURenderer` **auto-falls-back to WebGL2** where WebGPU is missing, so you get the modern path for free with no regression risk. Keep the `navigator.gpu` feature-detect, but treat it as **belt-and-suspenders** (and to branch on *compute* availability) — not because "most users lack it." Reach for it especially when you need **compute shaders** (1M+ particles without FBO juggling) or want one node-based shader source (TSL) that compiles to both WGSL and GLSL. Mobile is the one soft edge (Android WebGPU still gated on recent hardware/OS), which the WebGL2 fallback covers.

---

## 2. Core GLSL patterns (the moves that win)

### 3D Gaussian Splatting — photoreal radiance fields (2025-26 frontier)
The fastest way to put a *photoreal captured scene* on the web. Instead of a mesh + PBR materials, a 3DGS scene is a cloud of **anisotropic 3D gaussians** — each a position, covariance (orientation/scale), color, and opacity — **rasterized as splats and depth-sorted back-to-front** every frame. You get photoreal reflections, foliage, and volumetric haze straight from a phone/drone capture with **no mesh, no UVs, no lighting rig**. The cost moves from authoring to runtime: the per-frame **depth sort** is the bottleneck, so large scenes sort on the **GPU via a WebGPU compute pass** (CPU/worker sort for smaller ones).

**Tooling, by name (all real, all shipping):**
- **Spark** (`sparkjsdev/spark`, [sparkjs.dev](https://sparkjs.dev)) — World Labs' renderer and the current web leader; MIT, WebGL2-based (runs desktop/iOS/Android/VR), multi-splat scenes, real-time edit/relight, LoD + progressive streaming for 100M+ splats. GitHub named it an influential project at Universe/Octoverse 2025.
- **`mkkellogg/GaussianSplats3D`** (`@mkkellogg/gaussian-splats-3d`) — the mature Three.js integration; drop-in `Viewer`/`DropInViewer`, loads `.ply`/`.splat`/`.ksplat`.
- **`@lumaai/luma-web`** — Luma AI's `LumaSplatsThree` for scenes captured in their app.
- **PlayCanvas SuperSplat** — browser authoring/cleanup (crop, denoise, recolor, export) before you ship.

**Formats:** capture/train emits `.ply` (large, uncompressed) → convert to a runtime format: `.splat`, `.ksplat` (GaussianSplats3D's trimmed/compressed variant), or `.spz`/`.sog` (compressed). The **Khronos `KHR_gaussian_splatting` glTF 2.0 extension** (backed by Nvidia, Google, Adobe, Cesium) reached **release-candidate in early 2026 with ratification expected Q2 2026** — treat it as the emerging interchange standard, not yet final; today most web viewers still consume `.ksplat`/`.spz`.

**Mandatory a11y/SEO caveat — same discipline this file preaches for WebGL text:** a splat canvas is **completely opaque to crawlers and screen readers** (it's a point cloud, not DOM). **ALWAYS ship a DOM twin**: a real `<img>` poster of the scene + a genuine heading and paragraph describing it, in indexable/selectable HTML, and mount the canvas on top with `aria-hidden="true"`. No poster = blank page for Google and zero context for a screen reader.

```js
// Illustrative — GaussianSplats3D. Pin the version; sort/format APIs move fast.
import * as GaussianSplats3D from '@mkkellogg/gaussian-splats-3d';
const viewer = new GaussianSplats3D.Viewer({ cameraUp: [0, -1, 0], initialCameraPosition: [0, 1, 4] });
viewer.addSplatScene('scene.ksplat', { showLoadingUI: true })   // .ply/.splat/.ksplat
      .then(() => viewer.start());                              // begins sort+render loop
```
Splat scenes are **heavy** (tens of MB is normal). Budget and measure them like any hero asset: cap the splat count, stream/LoD if the tool supports it, gate on `save-data`/`deviceMemory`, and always offer a **reduced or poster-image fallback** on low-power devices.

### Vertex displacement — the scroll/hover staple
Displace a `PlaneGeometry`/`SphereGeometry` along its normal by noise or `sin`, then pass the displacement into the fragment stage to offset UVs so the **texture follows the geometry** — that coupling sells the "liquid paper" feel. Drive `uProgress` with GSAP ScrollTrigger or `lenis` scroll velocity (never raw scroll — it jitters).

```glsl
// vertex
varying float vDisp;
varying vec2 vUv;
void main() {
  vUv = uv;
  float n = snoise(vec3(uv * uFreq, uTime * 0.3));
  vDisp = n;
  vec3 pos = position + normal * n * uAmplitude * uProgress; // uProgress 0→1 from scroll/GSAP
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
// fragment
varying float vDisp;
varying vec2 vUv;
void main() {
  vec2 uvD = vUv + vDisp * 0.05;       // texture rides the wave
  gl_FragColor = texture2D(uMap, uvD);
}
```
*Pro move (Lusion):* bake expensive Houdini vertex sims to a data texture (e.g. 11 keyframes → 66 frames, interpolated in-shader, stored as 16-bit ints with a divider to shrink payload) and read them per-frame. Steal the principle: precompute heavy sims offline, sample a texture at runtime.

### Image hover — RGB-shift / chromatic distortion
Sample each channel at a UV offset along the mouse→pixel vector, with **different magnitudes per channel** so fringing reads as glass/optics, not a cheap glitch.

```glsl
vec2 dir = (vUv - uMouse) * uStrength;
float r = texture2D(tex, vUv + dir * 1.5).r;
float g = texture2D(tex, vUv + dir * 0.5).g;
float b = texture2D(tex, vUv + dir * 1.8).b;
gl_FragColor = vec4(r, g, b, 1.0);
```

### Fluid / flowmap deformation
Render mouse velocity into a ping-pong framebuffer (a "flowmap"), decay it each frame, then sample it to push UVs → persistent, trailing liquid distortion (Codrops "Mouse Flowmap Deformation with OGL"). The same ping-pong FBO pattern underlies full WebGL fluid sims (advect → divergence → Jacobi pressure → gradient subtract). For a hero, the cheap flowmap is almost always enough; a full Navier–Stokes sim rarely justifies its cost.

### GPGPU particle fields — curl noise
Encode particle XYZ into the RGB of a float texture; update positions in a fragment shader that reads the previous frame, ping-ponging two `WebGLRenderTarget`s (use Three's `GPUComputationRenderer` to manage it). **Curl noise** gives divergence-free, smoky motion; scales to 1M+ particles because the GPU never round-trips to CPU.

```glsl
// simulation fragment: positions texture in → new positions out
vec3 pos = texture2D(uPositions, uv).xyz;
pos += curlNoise(pos * uScale + uTime * 0.1) * uSpeed;
gl_FragColor = vec4(pos, 1.0);
```
Guard the float-texture path: check `EXT_color_buffer_float` (WebGL2) before assuming render-to-float works; otherwise fall back to half-float or a reduced particle count.

On **WebGPU/TSL** this becomes a real compute kernel — no ping-pong FBOs, no float-texture packing. Positions live in a GPU storage buffer you read/write in place:
```js
import { Fn, instancedArray, instanceIndex, vec3, uniform } from 'three/tsl';
// import curlNoise from your TSL noise helper (curl noise isn't in TSL core)

const positions = instancedArray(COUNT, 'vec3');   // GPU storage buffer, xyz per particle
const time  = uniform(0);
const scale = uniform(0.4), speed = uniform(0.02);

const update = Fn(() => {
  const p = positions.element(instanceIndex);      // this thread's particle
  p.addAssign(curlNoise(p.mul(scale).add(time)).mul(speed)); // divergence-free drift
}).compute(COUNT);

// each frame: advance time, then dispatch
time.value = clock.elapsedTime;
await renderer.computeAsync(update);               // WebGPURenderer
```
TSL isn't compute-only — the same node graph drives materials, so one source feeds both the sim and the look. Bind the buffer as the particle **position** and shade per-node:
```js
material = new THREE.MeshStandardNodeMaterial();
material.positionNode = positions.element(instanceIndex);          // read sim output as vertex position
material.colorNode    = vec3(0.9, 0.4, 0.2).mul(uniform(1.0));     // any node expression
```
Node materials expose `uniform()`, `attribute()`, and `varying()` as first-class TSL primitives, so a full displacement/RGB-shift/gradient pipeline can be written once in JS and compiled to both WGSL (WebGPU) and GLSL (WebGL2 fallback).

### Raymarched blobs / metaballs
March a ray through a fullscreen quad, take `min` of per-object SDFs, blend with `smoothMin(a,b,k)` for liquid-mercury merges (smaller `k` = gloopier).
```glsl
float smoothMin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
```
Raymarching is **fill-rate bound**: keep `MAX_STEPS` ~64–96, early-exit on a distance epsilon, render at clamped DPR, and consider a half-res target upscaled. Don't ship it as a full-viewport background on mobile without a fallback.

### Dithering / retro 1-bit shading (2024–26 trend)
Postprocessing pass: luminance `dot(color, vec3(0.2126,0.7152,0.0722))`, compared against an ordered **Bayer 4×4** threshold; optionally quantize `floor(c*(n-1)+0.5)/(n-1)`. Pixelate first (sample on a coarse grid) for the true 1-bit look. Cheap, distinctive, pairs with monochrome brand palettes (#000/#fff, or two-tone like #0A0A0A / #E8E4D9).
```glsl
const mat4 bayer = mat4(0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.) / 16.;
int x = int(mod(gl_FragCoord.x, 4.)); int y = int(mod(gl_FragCoord.y, 4.)); // 0..3
float t = bayer[x][y];               // NOTE: mat4 is column-major → bayer[col][row]
float v = step(t, luma);
```
Two correctness snags: **clamp the index** — `int(mod(gl_FragCoord.x, 4.))` can evaluate to `4` at exact multiples of 4 due to float rounding, reading out of the 0–3 range; use `x % 4` on an int or `min(int(mod(...)), 3)`. And GLSL `mat4` is **column-major**, so `bayer[i][j]` is column `i`, row `j` — if your threshold table looks transposed, that's why; transpose the literal or swap `x`/`y` to match your intended layout.

### Gradient mesh / aurora background
Cheapest high-impact hero: a fullscreen fragment shader mixing 3–4 brand colors by layered `snoise`/`fbm` over `uTime`. No geometry, no loaders, runs everywhere.
```glsl
float n = fbm(vUv * 2.0 + uTime * 0.05);
vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.8, n));
col = mix(col, uColorC, smoothstep(0.4, 0.9, fbm(vUv * 3.0 - uTime * 0.03)));
gl_FragColor = vec4(col, 1.0);
```
Pin animation speed low (`uTime * 0.05`) — fast gradient drift looks cheap and triggers motion sensitivity.

### Postprocessing
Prefer pmndrs **`postprocessing`** (and `@react-three/postprocessing`) over Three's legacy `EffectComposer` — it **merges effects into a single fullscreen pass** (one draw) instead of stacking passes. Core kit: mip-based `Bloom` (selective via emissive > 1, requires HDR-isolated sources — otherwise it blows out the whole frame), subtle `ChromaticAberration` (keep offset ≤ 0.002), `Noise`, `Vignette`, `SMAA`. Bloom + tiny CA is the cyberpunk default. Set `antialias: false` on the canvas when post-processing and let SMAA/FXAA do AA — saves a full MSAA resolve.

---

## 3. Performance budget (non-negotiable for winning *and* shipping)

- **Clamp DPR**: `<Canvas dpr={[1, 2]}>`. Never render at raw `devicePixelRatio` on 3x phones — it quadruples fragment work for no visible gain.
- **On-demand rendering**: `<Canvas frameloop="demand">` + call `invalidate()` on interaction. Saves battery on mostly-static scenes. Caveat: prop mutations outside React (OrbitControls, raw `useFrame` tweens) won't auto-invalidate — call `invalidate()` manually.
- **Adaptive quality** (drei):
  ```jsx
  <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)}>
    <AdaptiveDpr pixelated />
    <AdaptiveEvents />
    {/* scene */}
  </PerformanceMonitor>
  ```
  Drops resolution *during* camera movement and restores when idle. `regress()` only flags the regression — you must subscribe to `performance.current` to react.
- **Draw calls**: `<Instances>`/`InstancedMesh` for repeated geometry; merge static geometry (`BufferGeometryUtils.mergeGeometries`); reuse materials/geometries created **outside** the component (recreating them per render is the #1 R3F leak). `<Bvh>` for fast raycasting on dense meshes.
- **`antialias: false` when post-processing** — the pass handles AA.
- **LOD + progressive load**: `<Detailed distances={[0, 10, 20]}>`; low-poly GLB in `<Suspense fallback>` swapped for high-poly; **Draco/Meshopt** geometry compression; **KTX2** (Basis) textures. Budget hero GLBs < ~3MB compressed; never ship a 30MB raw GLB.
- **Texture hygiene**: power-of-two where mipmaps matter, `colorSpace` set correctly, dispose on unmount.

---

## 4. Mobile / low-power fallbacks

Detect tiers with `navigator.gpu` (WebGPU), `WEBGL_debug_renderer_info` (GPU string), `navigator.deviceMemory`, `navigator.hardwareConcurrency`, and a coarse-pointer / UA check.

**Tier ladder (degrade in this order):**
1. Full shader scene + postprocessing
2. Reduced particle count, no post FX, lower DPR
3. Static poster image / `<video>` / animated CSS gradient

Always ship a **non-WebGL hero in the DOM** that is SEO-indexable and renders before hydration; mount the canvas *on top* of it. WebGPU's auto-fallback to WebGL2 covers ~95% of users, but feature-detect compute before assuming any GPGPU path. On `save-data` (`navigator.connection?.saveData`) or `deviceMemory < 4`, skip straight to the poster.

---

## 5. Accessibility — the part most demos fail

- **`prefers-reduced-motion`** — gate all continuous motion. Freeze `uTime`, kill scroll-velocity distortion, stop autoplay particle drift, swap parallax for a static frame. In R3F, either set `frameloop="never"` and render one frame, or zero out animation uniforms:
  ```js
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFrame((s) => { if (!reduce) mat.uniforms.uTime.value = s.clock.elapsedTime; });
  ```
  Listen for changes (`mql.addEventListener('change', ...)`) — users toggle it live. A reduced-motion path is mandatory, not optional, for an award submission.
- **Keep real DOM for text/nav** (curtains.js model, or an HTML overlay) so screen readers and keyboard nav work. Mark the canvas `aria-hidden="true"` when it's decorative. Never trap focus in a 3D scene with no keyboard escape path.
- **`prefers-contrast`** — raise contrast / drop subtle gradients when requested.
- Offer an explicit **"reduce effects" toggle** for vestibular safety on heavy chromatic-aberration / zoom / fluid transitions — some users need it even without the OS flag set.
- Don't make critical content (price, CTA, copy) exist *only* inside the canvas; it must live in indexable, selectable DOM.

---

## 6. Common pitfalls (audit against these)

- Unclamped DPR on high-density phones.
- Postprocessing stacked as separate passes instead of one merged pass.
- Recreating geometries/materials/textures every React render.
- Raycasting against full meshes (use `<Bvh>`).
- Float-texture GPGPU without checking `EXT_color_buffer_float`.
- Shipping no `prefers-reduced-motion` path.
- Loading a 30MB uncompressed GLB; no Draco/KTX2.
- Assuming `navigator.gpu` exists; no WebGL2 fallback.
- Tying scene updates to raw scroll without `lenis`/RAF smoothing → jitter.
- `Bloom` blowing out the whole scene because nothing is HDR-isolated (emissive > 1).
- No non-WebGL, indexable hero → blank page for crawlers and slow connections.
- Shipping a Gaussian-splat scene with no DOM poster + heading/text twin → invisible to crawlers and screen readers, and a multi-MB payload with no fallback.
- Reading a Bayer/ordered-dither matrix with an unclamped `mod()` index (can hit `4`) or forgetting `mat4` is column-major.
- Forgetting to dispose render targets / geometries on route change → GPU memory leak in SPAs.
