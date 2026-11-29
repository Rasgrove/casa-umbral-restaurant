# Case Studies — Deep Teardowns

_Last verified: 2026-07._

The **deep-dive companion** to `award-winning-gallery.md`. That file gives you a one-line _"steal"_ per site so you can browse fast; this file takes six legendary, jury-topping sites and pulls each one apart down to the signature move, the stack that funds it, and the honest line between "you can lift this in a day" and "this needs Houdini and a team." Every teardown cross-links back to its gallery line so you can jump between the summary and the full autopsy.

> **Attribution discipline.** Awards, studios, years, and stacks below are **re-stated from the galleries** (`award-winning-gallery.md` §1, §3, §7) — nothing new is invented here. The densely-dated 2024–2026 award citations (exact tier, month, annual-cycle vs. announcement date) move fast: each teardown carries a **`⚠ re-verify`** note on any recency-sensitive award. Spot-check the specific tier/date/score against Awwwards / FWA / CSSDA before quoting a figure to a client.

---

## How to READ a teardown (do this before copying anything)

An award site is **not** a pile of effects. It's **one signature move** plus the **budget discipline that funds it**. When you study any of the six below, look for exactly those two things and ignore the rest:

1. **Find the ONE signature move.** Igloo puts the _entire UI in WebGL_. Obys makes _scroll a sequence of kinetic-type frames_. Lusion _bakes Houdini sims into textures_. There is always a single memorable idea the whole build is arranged to serve. Everything else is craft floor. If you try to lift three signature moves at once, you get "effect soup" (see gallery §How-to, point 3) — the exact failure mode of imitators.
2. **Find the budget that pays for it.** The signature move is expensive; the site stays fast because something else was made _cheap_ on purpose. Lusion affords real-time cloth because the sim is **baked to a 983KB texture**, not computed live. Immersive Garden affords photoreal because **lighting is baked into textures** and everything ships as **KTX2**. The discipline is the hidden half of the win — and it's the half most clones skip.
3. **Then split it honestly.** For each move, ask: _can I reproduce the mechanism, or only the output?_ A GSAP velocity-skew is a day of work. A VDB→browser volumetric pipeline is a studio quarter. The closing "reproduce vs. needs-a-studio" split in each teardown makes that call so you steal realistically.

**Template used for all six:** Site/studio/year/award → The full stack → The signature technique (step-by-step) → Why it won → Performance & accessibility → Reproduce vs. needs-a-studio.

Cross-references throughout point to the three technique files:
- **`webgl-3d-shaders.md`** — GLSL/TSL patterns, stack selection, the WebGL performance budget.
- **`motion-and-scroll.md`** — Lenis + GSAP wiring, ScrollTrigger, SplitText, velocity skew, view transitions.
- **`craft-and-performance.md`** — the quality floor: preloaders, reduced-motion, CWV budgets, font loading, focus.

---

## 1. Igloo Inc — the entire UI rendered in WebGL

**Gallery line:** `award-winning-gallery.md` §1 (Immersive WebGL heroes) → _Igloo Inc_.
**Site:** https://www.igloo.inc/ · **Studio:** Abeto × Bureaux · **Year:** 2024 · **Award:** Awwwards **Site of the Year + Developer Site of the Year + FWA**.
**⚠ re-verify:** Igloo Inc was a **"Best of the Web 2024"** annual nominee and took the Site-of-the-Year / Developer-SOTY crowns for that cycle; because Awwwards announces annuals _early the following year_, several sources label it "2025." Re-verify the cycle label (2024 cycle, announced 2025) before quoting.

### The full stack
From the gallery notes: **Three.js** + **three-mesh-bvh** (fast raycasting against the ice geometry), **Svelte** for the thin DOM shell, **GSAP** for timeline choreography, **Vite** for the build. Volumetric and hero assets authored in **Houdini / Blender**, exported through a **custom compressed VDB→browser volume pipeline**. Almost nothing you see is DOM — the DOM is a routing/SEO skeleton; the pixels are the canvas.

### The signature technique, step by step — text and UI live _inside_ the canvas
The move that made juries lean in: Igloo doesn't float HTML over a 3D scene, it **renders the interface itself in WebGL**, so type, transitions, and 3D all share one camera, one lighting model, one post pipeline. That kills the "floating HTML over a canvas" tell (see gallery §1 and `webgl-3d-shaders.md` §5).

1. **Render text as SDF/MSDF glyphs in-canvas.** A signed-distance-field atlas encodes each glyph's distance-to-edge; the fragment shader reconstructs a crisp edge at any scale with `smoothstep` around the 0.5 iso-line. Because the text is a texture, you animate it on the **GPU** — no CSS style recalc, no layout thrash. (SDF/MSDF text is the same primitive Active Theory uses — §3 below; and see `webgl-3d-shaders.md` §5 on keeping real DOM twins.)

   ```glsl
   // MSDF glyph fragment — median of 3 channels → one sharp distance field
   float median(vec3 m){ return max(min(m.r,m.g), min(max(m.r,m.g), m.b)); }
   void main(){
     vec3 s = texture2D(uAtlas, vUv).rgb;
     float d = median(s) - 0.5;                 // signed distance to glyph edge
     float aa = fwidth(d);                       // screen-space antialias width
     float alpha = smoothstep(-aa, aa, d);
     gl_FragColor = vec4(uColor, alpha);
   }
   ```

2. **Scramble/glitch text by offsetting the _texture_, not the DOM.** Because glyphs are UV samples, a "glitch" is a per-char UV offset or channel jitter driven by a uniform — free, and impossible to jank the layout. This is the concrete gallery steal: _"scramble it by offsetting the texture (not the DOM) to avoid CSS style recalcs."_

3. **Encase projects in procedurally grown ice.** Portfolio items sit inside SDF-shaped ice crystals; `three-mesh-bvh` makes raycasting into that dense geometry cheap enough for hover/click hit-testing.

4. **Move the camera between scenes; dissolve with frost + chromatic aberration.** Scene changes are **camera drifts**, not page loads. Each transition layers an **RGB-channel-offset chromatic aberration** (sample R/G/B at slightly different UVs) under a **frost/grain dissolve mask**, so the cut reads as atmospheric optics rather than a hard swap.

   ```glsl
   // Chromatic-aberration dissolve — one uProgress uniform drives the whole cut
   vec2 dir = (vUv - 0.5) * uProgress * 0.03;     // radial offset grows with transition
   float r = texture2D(uScene, vUv + dir).r;
   float g = texture2D(uScene, vUv).g;
   float b = texture2D(uScene, vUv - dir).b;
   float frost = texture2D(uNoise, vUv * 3.0).r;  // grain/frost mask
   float reveal = smoothstep(uProgress - 0.1, uProgress, frost);
   gl_FragColor = mix(vec4(r,g,b,1.0), uNext, reveal);
   ```

5. **Ship a custom VDB→browser volume exporter.** Volumetric fog/ice is authored as OpenVDB in Houdini, then compressed through a bespoke exporter into a browser-loadable volume — the "how did they get _that_ on the web" moment.

### Why it won
The jury-legible decision is **coherence**: by rendering UI, type, and 3D in a single WebGL context, every element obeys the same light, depth, and post-processing. There's no seam where "the website" ends and "the 3D" begins — the whole thing reads as one authored world. That unified-context craft is what separates a Site-of-the-Year from a nice hero with menus bolted on top.

### Performance & accessibility approach
- **Text-as-texture avoids CSS recalc**, which is _why_ they could animate the whole UI at 60fps — the Abeto rationale was explicitly that WebGL glitch/text effects are cheaper than resource-heavy HTML/CSS equivalents.
- **`three-mesh-bvh`** keeps raycasting/hit-testing off the "test every triangle" path.
- **DPR clamp + on-demand render** (the category rule from gallery §1 and `webgl-3d-shaders.md` §3): cap DPR at 2, pause RAF when `document.hidden`.
- **The a11y hole this pattern creates:** SDF text is invisible to SEO and screen readers. The mandatory fix (`craft-and-performance.md` + `webgl-3d-shaders.md` §5) is a **DOM twin** — real semantic HTML with the copy, positioned/synced under the canvas, canvas marked `aria-hidden` where decorative. Assume Igloo ships one; _you_ must, or you've cloned the tell without the safety net.
- **Reduced-motion:** camera drift + chromatic dissolves are exactly the vestibular triggers `prefers-reduced-motion` exists for — snap to final scenes, freeze `uTime`, drop the aberration.

### What to reproduce vs. what needs a studio
- **Lift in a day:** MSDF text rendering (use `troika-three-text` or a `msdf-bmfont` atlas), the chromatic-aberration + frost dissolve shader (one `uProgress` uniform, GSAP-driven), texture-offset text scramble.
- **Needs a team / Houdini:** the **VDB→browser volume pipeline**, procedurally-grown ice geometry, and the discipline to render an _entire_ production UI in-canvas without breaking routing, SEO, or accessibility. Rendering one hero in WebGL is a weekend; rendering the whole site in WebGL and keeping it shippable is the studio-quarter part.

---

## 2. Lusion — Houdini sims baked into data textures

**Gallery line:** `award-winning-gallery.md` §1 → _Lusion (studio site)_ and _Lusion v3_.
**Site:** https://lusion.co/ · **Studio:** Lusion · **Year:** 2023 (studio site) / 2024 (v3) · **Award:** Awwwards **Site of the Year 2023 + Site of the Month** (studio site); **SOTD + Developer Site of the Year + CSSDA Website of the Year** (v3).
**⚠ re-verify:** two overlapping citations (2023 SOTY for the studio site; 2024 v3 SOTD/Dev-SOTY/CSSDA-WOTY). Confirm which URL you're crediting before quoting a tier/year.

### The full stack
**Three.js** for all WebGL. Sims, cloth, and vertex animation authored in **Houdini FX**; art in Photoshop; code in VS Code. The defining stack choice isn't a library — it's the **offline→runtime asset pipeline**: expensive Houdini simulations are pre-baked into **data textures** the browser samples per-frame, so the runtime cost is a texture fetch, not a physics solve.

### The signature technique, step by step — vertex-animation textures (VAT)
The move: **bake the expensive thing offline, sample it at runtime.** Lusion's real-time cloth/particles aren't simulated in the browser — they're a Houdini sim frozen into pixels.

1. **Simulate in Houdini, in a few directions.** For the contact-scene cloth, Lusion pre-calculated the cloth reacting in **3 drag directions**; for other scenes they simulated **4 directions** and stored the results in one `ArrayBuffer`.
2. **Bake per-vertex position + normal into textures.** Each animation frame becomes a row of pixels; each vertex a column. Positions go in one texture, normals in another (Lusion's contact scene = **2 PNG textures**, one positions, one normals). 16-bit-ish encoding + a divider keeps precision without bloating payload.
3. **Interpolate in the vertex shader.** At runtime you read the vertex's baked position for the current frame (and blend toward the next frame for smoothness), then blend _across directions_ by a user-interaction weight — that's how the cloth "reacts" to the pointer without any solver.

   ```glsl
   // Vertex-animation texture read: row = frame, column = vertexId
   attribute float aVertexId;
   uniform sampler2D uPosTex;      // baked positions
   uniform float uFrame;           // 0..(frames-1), animate/scrub this
   uniform float uFrames;
   void main(){
     float row = (uFrame + 0.5) / uFrames;
     vec2 uvA = vec2((aVertexId + 0.5) / uVertexCount, row);
     vec3 bakedPos = texture2D(uPosTex, uvA).xyz * uScale + uOffset;
     gl_Position = projectionMatrix * modelViewMatrix * vec4(bakedPos, 1.0);
   }
   ```

4. **The payoff is the budget.** Full cloth animation — positions _and_ normals, all 3 directions — came in at **983KB for desktop (4096 vertices)** and **246KB for mobile (1024 vertices)**. That's the whole point: a live cloth sim is unshippable; a sub-1MB texture lookup is trivial. (This exact technique is the "pro move" in `webgl-3d-shaders.md` §2 → Vertex displacement.)

5. **Keep the type layer disciplined (v3 lesson).** Over all that heavy GPU work, Lusion v3 keeps the typographic layer **strictly grid-aligned and minimal** — so the 3D reads as _craft_, not noise. Editorial restraint is what makes the spectacle legible.

### Why it won
Two jury-legible decisions stacked: (a) **material believability + easing discipline** — the motion feels physical because it _was_ physical (a real Houdini sim), just frozen; and (b) **editorial restraint over the 3D** — minimal, grid-locked type refuses to compete with the visuals. Heavy where it counts, quiet everywhere else.

### Performance & accessibility approach
- **The bake IS the performance strategy.** No solver on the main thread, no per-frame CPU physics — just texture samples. This is the cleanest example in the library of "bake expensive work offline" (a closing common thread below).
- **Mobile budget baked in from the start:** a separate 246KB / 1024-vertex asset, not the desktop texture downscaled at runtime.
- **DPR clamp, on-demand render, capability gate** per gallery §1's category pitfalls.
- **Reduced-motion:** freeze `uFrame` at a resting pose; kill the interaction-driven direction blend. The content (the work, the words) lives in DOM, so the reduced path still delivers everything.

### What to reproduce vs. what needs a studio
- **Lift in a day:** the _runtime_ half — a VAT sampler shader (SideFX Labs exports VAT textures; there are Three.js loaders). If you already have baked textures, wiring the interpolation is an afternoon.
- **Needs Houdini + a team:** the _authoring_ half — simulating believable cloth/particles in Houdini, choosing which directions to bake, and encoding them cleanly. The mechanism is copyable; the raw material (a great sim) is where the studio time goes.

---

## 3. Active Theory — the site as a navigable space (Hydra engine)

**Gallery line:** `award-winning-gallery.md` §1 → _Active Theory (studio + Hydra engine)_; see also §8 → _Active Theory v6_.
**Site:** https://activetheory.net/ · **Studio:** Active Theory (Venice Beach) · **Years:** 2023–2025 · **Award:** multiple Awwwards **SOTD/SOTM + FWA + Webby**.
**⚠ re-verify:** "multiple" spans several projects/years — cite the specific project's specific tier, not a blanket claim.

### The full stack
Built on Active Theory's **in-house Hydra engine** — a WebGL framework with a visual **Hydra GUI** that lets designers assemble entire 3D scenes _without writing code_, while developers manipulate the same nodes in JS. Hydra abstracts input (desktop mouse vs. touch), URL routing, and the render loop, so a whole team writes to one structure. Post-processing (chromatic aberration, depth of field) runs through their real-time compositor. MSDF text tooling generates distance-field atlases from SVG.

### The signature technique, step by step — unify DOM + WebGL under one camera
The move: treat the site as a **navigable space, not a stack of pages**, and render UI/text _inside_ the WebGL context so it shares the scene's camera, lighting, and post.

1. **Render text with MSDF _in the scene_.** Type is a distance-field mesh in the same 3D world as everything else — so it receives the same camera transform, the same DOF, the same chromatic aberration on the way out. No CSS layer floating on top. (Same primitive as Igloo §1; see `webgl-3d-shaders.md` §5.) This is _the_ fix for the "floating HTML over a canvas" tell: there is no separate HTML layer to betray the seam.
2. **One camera, one post pipeline for the whole site.** Because UI and 3D are the same context, a single post-processing pass (bloom / CA / DOF) unifies the look. Navigation is a **camera move through a continuous world**, not a route swap — the "space" reads as one place.
3. **Drive interaction as shader uniforms, not CSS.** Pointer position/hover feed `uMouse` / `uHover` uniforms, **animated by GSAP** (not CSS transitions), so hover states, parallax, and reveals all live in the shader and stay in lockstep with the 3D.

   ```js
   // Pointer → shader uniform, GSAP-eased (never a React re-render per mousemove)
   const uMouse = { value: new THREE.Vector2() };
   window.addEventListener('pointermove', (e) => {
     gsap.to(uMouse.value, {
       x: (e.clientX / innerWidth) * 2 - 1,
       y: -(e.clientY / innerHeight) * 2 + 1,
       duration: 0.6, ease: 'power3.out', overwrite: true,
     });
   });
   // material.uniforms.uMouse = uMouse;  → sample in-shader for hover/parallax
   ```

4. **Let designers build scenes without code (Hydra GUI).** The force-multiplier: the visual node editor means iteration speed isn't gated on a developer, so the team ships more polish per week. The engine is the moat.

### Why it won
The jury-legible craft is **the absence of a seam**. Most "3D sites" are HTML chrome parked over a canvas — you can feel the two layers. Active Theory renders both in one context under one camera, so the whole experience feels like a single coherent space you _move through_. That, plus post-processing applied uniformly, is what reads as "living in the site."

### Performance & accessibility approach
- **Engine handles input abstraction + the single render loop** — one RAF, not competing loops (the same "one RAF" discipline as Lenis+GSAP in `motion-and-scroll.md` §1 and `craft-and-performance.md`).
- **On-demand / offscreen pausing** per the WebGL budget (`webgl-3d-shaders.md` §3).
- **The a11y risk is the same as Igloo's** and _sharper_ here because navigation itself is in-canvas: without DOM-mirrored text and real focusable proxies for hotspots, keyboard and screen-reader users get nothing. The mitigation is the "SEO-friendly WebGL text" pattern — real semantic HTML synced to the WebGL layer — plus skip-links past the canvas hero (`craft-and-performance.md`).
- **Reduced-motion:** kill camera auto-drift and pointer-parallax uniforms; present scenes as static frames with DOM navigation.

### What to reproduce vs. what needs a studio
- **Lift in a day:** MSDF text in a Three scene (`troika-three-text`); pointer→`uMouse` uniform GSAP-eased; one shared post pass (pmndrs `postprocessing`, merged — `webgl-3d-shaders.md` §2).
- **Needs a team:** **Hydra itself** — a production engine with a visual scene editor, input abstraction, and routing is years of internal tooling. You can copy the _principle_ (one context, one camera, uniforms-not-CSS) on any single project; you cannot copy the org-scale velocity the engine buys them.

---

## 4. Obys Agency — scroll as a sequence of kinetic-type frames

**Gallery line:** `award-winning-gallery.md` §3 (Kinetic typography) → _Obys Agency_ and _Obys — Typography Principles_.
**Site:** https://obys.agency/ · **Studio:** Obys (Kharkiv, UA) · **Year:** 2023 · **Award:** Awwwards **Studio of the Year 2023** (plus, per gallery, 4× CSSDA Studio of the Year and 80+ international awards over five years).
**⚠ re-verify:** the exact SOTY year and the Typography-Principles sub-citations (SOTD 2020–2021, Webby 2021 nominee) — confirm before quoting.

### The full stack
The kinetic-type spine from gallery §3: **GSAP** (with **SplitText** for per-char/word/line splitting) driving type; **Lenis** smooth scroll feeding scroll progress + velocity; **WebGL + grain** on the type-forward microsites (Typography Principles) for tactile texture. No heavy scene graph required — this is the "cheap, high design-score" category: mostly DOM + GSAP, a little shader.

### The signature technique, step by step — scroll-progress → type frames + velocity skew
The move: **each scroll detonates a fresh oversized-glyph composition.** Scroll isn't a scrollbar, it's a _timeline of distinct type frames_, with the cursor dragging media behind it in a liquid drift.

1. **Split the headline, map staggers to scroll progress.** `SplitText` breaks the line into chars; a `ScrollTrigger` with `scrub` maps scroll position to the stagger so glyphs assemble/disassemble _as you scroll_, not on a fixed timer. (Full recipe in `motion-and-scroll.md` §8 — Scrub-linked text reveals.)

   ```js
   const split = new SplitText('.h', { type: 'chars', mask: 'chars' });
   gsap.from(split.chars, {
     yPercent: 120, stagger: 0.02, ease: 'expo.out',
     scrollTrigger: { trigger: '.h', start: 'top 80%', scrub: true },
   });
   ```

2. **Velocity-skew everything for the "liquid" feel.** Read Lenis/ScrollTrigger velocity each frame, clamp it, and write it to a `skewY` (or a variable-font axis) — fast scroll warps type, then eases back to 0 when scrolling stops. This is the "speed warp" behind dozens of award sites (GreenSock's canonical demo; `motion-and-scroll.md` §7 — Parallax & velocity skew).

   ```js
   let skew = gsap.quickSetter('.skewable', 'skewY', 'deg');
   ScrollTrigger.create({ onUpdate: (self) => {
     const v = gsap.utils.clamp(-12, 12, self.getVelocity() / -180);
     skew(v);
   }});
   gsap.ticker.add(() => skew(0)); // continuously ease back toward rest
   ```

3. **Cursor-follow media at a slower lerp + pointer-velocity skew.** On hover, a thumbnail lerps toward the cursor at a _slower_ factor (it trails), and gets `skewX` proportional to pointer velocity — the signature Obys liquid drift. (Custom-cursor mechanics in gallery §9.)

4. **Constrain the palette to 2–3 colors.** Typography Principles is black/white/gold. With almost no color, **type + motion + grain become the entire identity** — nowhere for weak type to hide.

### Why it won
Jury-legible craft: **discipline as a design system.** Anyone can animate text; Obys makes the _whole page_ a single kinetic-type language — consistent easing (`expo.out`), a 2–3 color lock, velocity-reactive skew applied everywhere — so it reads as a coherent typographic film, not scattered effects. The restraint (palette, one motion vocabulary) is what elevates it above "text that moves."

### Performance & accessibility approach
- **Cheap by construction** — mostly DOM + GSAP; WebGL only for grain/distortion on specific microsites. Excellent CWV headroom vs. a full 3D build.
- **The SplitText a11y hole (mandatory fix, gallery §3):** splitting text into per-char spans **breaks screen-reader flow and copy/paste**. Add an `aria-label` with the full string on the split element and keep visually-hidden source text. The 2025 SplitText rewrite added native screen-reader support + a `mask` option — use it.
- **Reduced-motion:** snap type to its final composition (no stagger, no scrub), zero the velocity skew, disable cursor-follow media. Under `prefers-reduced-motion` the page must still _read_ perfectly with zero motion.
- **Touch:** hide the cursor-follow layer for `pointer: coarse`; keep a normal tap target.

### What to reproduce vs. what needs a studio
- **Lift in a day:** _all of the mechanics_ — SplitText scrub reveals, velocity skew, cursor-follow lerp, 2–3 color lock. This is the most reproducible teardown in the file; the recipes are in `motion-and-scroll.md` §§7–8 verbatim.
- **Needs taste, not a studio:** the hard part is **art direction** — the type choices, the compositions, the timing feel. There's no shader you're missing; there's judgment. Steal the mechanism, then spend your time on the type itself.

---

## 5. Immersive Garden — Montfort: the asset budget IS the lesson

**Gallery line:** `award-winning-gallery.md` §1 → _Montfort_ and _Immersive Garden (studio site)_.
**Site:** https://immersive-g.com/ (studio) · https://www.awwwards.com/sites/montfort (project) · **Studio:** Immersive Garden (Paris) · **Year:** 2024 (studio) / project recognized 2025 · **Award:** Awwwards **Studio of the Year 2024 + Developer Site of the Year** (studio); Montfort won **Awwwards SOTD + SOTM + FWA + CSSDA**.
**⚠ re-verify:** Studio-of-the-Year is the **2024** annual; Montfort's SOTD/SOTM/FWA/CSSDA dates land in **2025**. Keep the studio award and the project awards separate when quoting.

### The full stack
Photoreal WebGL brand world on a **Nuxt / Vue + Three.js + GSAP + Lenis** spine (gallery §1). Geometry authored in Blender/Houdini. The stack story here is not the framework — it's the **asset pipeline**: server-side **KTX2 (GPU-compressed, Basis-encoded) textures + channel packing**, and **baked lighting / ambient occlusion** so the runtime shader stays cheap.

### The signature technique, step by step — bake the light, pack the channels, move ONE camera
The move most people miss: Montfort's win is **not** a flashy shader — it's the **budget discipline that lets photoreal ship at 60fps**. The visible signature (smooth cinematic scene) is funded by three invisible decisions.

1. **Bake lighting + AO into textures.** Instead of computing global illumination at runtime, the lighting and ambient occlusion are **baked into texture maps in Blender/Houdini**. The runtime shader just samples a lightmap — no real-time GI, no expensive lights. This is the exact gallery steal for the studio site: _"bake lighting + AO into textures so the runtime shader stays cheap."_
2. **Ship everything as KTX2 + channel-packed.** Textures are **GPU-compressed KTX2/Basis** (they stay compressed _in GPU memory_, not just on the wire — the key difference from JPEG/PNG, which decompress to raw RGBA on the GPU). Then **channel-pack**: roughness in R, metalness in G, AO in B of a single texture, so one fetch feeds three material inputs. This is where the realism/memory tradeoff is actually won.

   ```js
   // KTX2 pipeline — textures stay GPU-compressed in VRAM (huge memory win vs PNG/JPG)
   import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
   const ktx2 = new KTX2Loader()
     .setTranscoderPath('/basis/')
     .detectSupport(renderer);
   ktx2.load('/tex/wall.ktx2', (t) => { t.colorSpace = THREE.SRGBColorSpace; /* ... */ });
   // Channel-packed ORM map: one texture → three material inputs, one fetch
   // material.aoMap = material.roughnessMap = material.metalnessMap = ormTex;
   ```

3. **Scrub ONE hero scene by moving the camera.** Rather than swapping many models per scroll section (expensive: loads, GC, draw-call churn), Immersive Garden **scrub the camera through a single authored scene** as you scroll — one scene in memory, GSAP/Lenis driving the camera along a path. Smooth transitions + micro-interactions carry it. (Gallery steal, studio site: _"scroll-scrub ONE hero scene by moving the camera rather than swapping many models."_)

### Why it won
Jury-legible craft: **photoreal that doesn't stutter.** The believable materials read as production polish, but the reason it _scores_ is that a commodity-trading brand world runs smooth on normal hardware — which only happens because the light is baked, the textures are GPU-compressed and packed, and the camera (not the geometry) does the moving. The restraint is invisible and that's the point.

### Performance & accessibility approach
- **The asset budget is the whole performance story** — KTX2 cuts GPU memory (compressed in VRAM), channel packing cuts fetches, baked lighting cuts shader cost, one-scene-camera-scrub cuts loads/draw-calls. Model this against the WebGL budget in `webgl-3d-shaders.md` §3 and CWV budgets in `craft-and-performance.md`.
- **Draco/meshopt** for geometry alongside KTX2 for textures (the standard pairing).
- **Reduced-motion:** a camera scrub along a path is a parallax-class trigger — offer a static hero frame + jump-nav under `prefers-reduced-motion`.
- **A11y:** brand copy/CTAs must live in real DOM, not only in the scene (same rule as every WebGL hero); DOM-mirror any in-canvas text.

### What to reproduce vs. what needs a studio
- **Lift in a day:** the **pipeline** — convert textures to KTX2 (`gltf-transform`, `toktx`/Basis), channel-pack an ORM map, wire `KTX2Loader`, and scrub one camera along a path with GSAP. These are copy-paste wins that make _any_ 3D site lighter.
- **Needs Blender/Houdini + a team:** authoring a **photoreal, cleanly-baked** scene (good lightmaps, believable materials, no seams) is the studio craft. The optimization is teachable; the art-directed asset is the labor.

---

## 6. Basement Studio — KidSuper World: premium ≠ slow

**Gallery line:** `award-winning-gallery.md` §7 (Playful 3D worlds) → _KidSuper World_.
**Site:** https://www.awwwards.com/sites/kidsuper-world (live: kidsuper.world) · **Studio:** Basement Studio · **Year:** 2024 · **Award:** Awwwards **Site of the Day + Webby People's Voice**.
**⚠ re-verify:** SOTD dated **Jan 9, 2024** (score ~7.4); Webby dated **Apr 2024**. Confirm the People's-Voice vs. jury distinction before quoting.

### The full stack
An immersive R3F journey: **React + Next.js**, **react-three-fiber** (+ **drei**) managing Three.js, **GSAP** as the animation engine. Art in **Blender / Figma / Photoshop**, deployed on **Vercel**. A lightweight presence/sharing layer uses **Vercel Blob** (image captures) + **Vercel KV** (serverless Redis, drawing state). Custom `RenderTexture` (extended from drei), a `pmndrs/meshline` drawing tool, and a GLSL edge-detection reveal shader.

### The signature technique, step by step — a real-time layer + ruthless draw-call economy
The move: an immersive 3D world that stays **Lighthouse-clean**, plus a **lightweight real-time presence layer** most portfolios lack — proving premium doesn't mean slow.

1. **InstancedMesh for repeated geometry.** Repeated objects (a shop full of duplicated props) render as a single `InstancedMesh` — **one draw call for N copies**, per-instance transform in an instance matrix. This is the gallery steal (_"Use InstancedMesh for repeated geometry to keep draw calls low"_) and the #1 lever for a heavy scene that still scores on performance.

   ```jsx
   // drei <Instances> — N copies, one draw call
   import { Instances, Instance } from '@react-three/drei';
   <Instances limit={200} geometry={geo} material={mat}>
     {items.map((it) => (
       <Instance key={it.id} position={it.pos} rotation={it.rot} scale={it.scale} />
     ))}
   </Instances>
   ```

2. **Portals as render-target textures.** Navigation between rooms uses render targets: each scene renders to its own `WebGLRenderTarget`, mapped onto portal geometry; a global composer decides which texture reaches the screen and applies post. Their custom `RenderTexture` (extended from drei's) can **pause** expensive off-screen renders — you don't pay for a scene you're not looking at.
3. **A reveal shader that turns itself off.** A GLSL edge-detection pass draws "pencil" contours over the render; a boolean uniform (`renderReveal`) lets them **skip the whole reveal calculation** once the effect finishes. Cheap-when-idle, by design.
4. **A lightweight real-time presence/sharing layer.** Users' sketches are captured (a still frame from an isolated render), stored in **Vercel Blob**, with state in **Vercel KV** — a cheap "shared liveness" differentiator that costs almost nothing and most portfolios never bother with.
5. **Lighthouse-clean R3F build.** The through-line: instancing + paused off-screen renders + a self-disabling shader = a premium immersive site that still passes performance audits. _Premium ≠ slow_ is a deliberate engineering result, not luck.

### Why it won
Jury-legible craft: **charm + coherent art direction, delivered without the performance tax**. The KidSuper world is warm and hand-illustrated (art direction beats spectacle — gallery §7), and the build economy (instancing, paused renders, on-demand shaders) means it feels rich _and_ loads clean. The presence layer adds a memorable social spark cheaply. It wins on taste and discipline together.

### Performance & accessibility approach
- **Draw-call economy is the perf spine:** `InstancedMesh` for repeats, render-targets paused when off-screen, the reveal shader short-circuited after use. This is `webgl-3d-shaders.md` §3 (Draw calls / on-demand rendering) applied end to end.
- **On-demand rendering** (`frameloop="demand"` + `invalidate()`), DPR clamp — the R3F budget defaults.
- **Reduced-motion:** offer a static entry to each room instead of the animated portal journey; disable the reveal animation (render final state).
- **A11y realism:** an in-canvas journey needs a **DOM navigation fallback** and focusable proxies for interactive hotspots; keep the brand/nav copy indexable (same rule as §§1, 3, 5).

### What to reproduce vs. what needs a studio
- **Lift in a day:** `<Instances>`/`InstancedMesh` for repeats; `frameloop="demand"`; drei `RenderTexture` with paused off-screen renders; a `renderReveal`-style boolean to short-circuit a finished shader; a Vercel Blob + KV "share your creation" capture. These are concrete, copyable wins.
- **Needs a team:** the **hand-illustrated 3D art direction**, the portal-world scene design, and the taste to make it charming. As with de Bijenkorf (gallery §7), art-directed illustrated 3D is more ownable than photoreal PBR — but the illustration labor is the studio part.

---

## Common threads across all six (the synthesis)

Strip the six down and the same five decisions recur. These _are_ the transferable playbook — the signature moves differ, the discipline doesn't:

1. **Bake expensive work offline.** Lusion bakes Houdini sims into a <1MB texture; Immersive Garden bakes lighting + AO into maps; Igloo pre-exports VDB volumes. The runtime does a texture fetch, not a solve. If a signature effect is expensive live, the win is almost always in _precomputing_ it and sampling at runtime. (See `webgl-3d-shaders.md` §2 — VAT and baked-lighting notes.)
2. **Decide the signature move before layout.** Igloo committed to "entire UI in WebGL," Obys to "scroll = kinetic-type frames," Active Theory to "site as navigable space." The concept is chosen first and the whole build is arranged to serve it — the opposite of laying out a page and sprinkling effects on top (the Resn principle from gallery §1, and the build-recipe rule: choose ONE signature move first).
3. **Unify DOM + WebGL under one camera/context.** Igloo and Active Theory render text/UI _inside_ the canvas via SDF/MSDF so it shares camera, lighting, and post — killing the "floating HTML over a canvas" tell. Coherence is a jury-legible craft signal. (Pattern + the a11y obligation it creates: `webgl-3d-shaders.md` §5.)
4. **Ruthless asset budget funds the spectacle.** KTX2 in VRAM, channel-packed maps, Draco/meshopt geometry, sub-1MB baked textures, one-scene camera scrubs, InstancedMesh draw-call collapse. Every one of these sites is _lighter than it looks_, on purpose. The budget is the invisible half of the win. (`craft-and-performance.md` — CWV budgets; `webgl-3d-shaders.md` §3.)
5. **Premium ≠ slow — and it's engineered, not lucky.** KidSuper is Lighthouse-clean _because_ of instancing + paused renders + self-disabling shaders. Lusion holds 60fps _because_ the sim is a texture. Fast is a design constraint these studios treat as non-negotiable — and so should you. Pair every signature move with on-demand rendering, DPR clamps, and a real `prefers-reduced-motion` path (the hard gate in `craft-and-performance.md` and `motion-and-scroll.md` §22c).

**The one-sentence takeaway:** pick a single signature move, fund it with offline baking and a ruthless asset budget, render it in a unified context, and keep it fast and reduced-motion-safe — that's the entire distance between an award site and a clone.

---

### Cross-reference index
- **Shader/GLSL/TSL patterns, stack selection, WebGL perf budget, WebGL a11y →** `webgl-3d-shaders.md`
- **Lenis + GSAP wiring, ScrollTrigger, SplitText, velocity skew, view transitions, reduced-motion gate →** `motion-and-scroll.md`
- **Preloaders, Core Web Vitals budgets, reduced-motion, font-loading/CLS, focus & keyboard →** `craft-and-performance.md`
- **One-line "steal" per site + 79-site gallery + the quality floor →** `award-winning-gallery.md`
