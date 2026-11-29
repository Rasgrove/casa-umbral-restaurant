# Award-Winning Gallery

_Last verified: 2026-07._

A catalog of real, citable award sites (Awwwards SOTD/SOTM/SOTY, FWA, CSS Design Awards, plus canonical technique references) grouped by vibe. **Use it to mine signature moves, not to clone sites:** pick ONE signature idea per build, reproduce the *mechanism* behind it, then enforce the quality floor at the bottom of this file so the result scores on craft, not spectacle.

> **Citation caveat.** Studios, URLs, and techniques here are stable, but the densely-dated 2026 award citations (exact award tier, month, and score) move fast — spot-check the specific award/date/score against Awwwards/FWA/CSSDA before quoting an exact figure to a client.

## How to use this gallery

1. The user's brief implies a *vibe* (immersive, editorial, kinetic-type, brutalist, product/SaaS, portfolio). Jump to that section.
2. Read each entry's **signature move** (what makes it memorable) and **steal** (the concrete technique to reproduce). Lift the mechanism — the shader pattern, the GSAP recipe, the grid rule — never the literal layout, copy, or color story.
3. Combine at most one *hero* signature with relentless polish on the basics. Award sites win on **coordination** (one memorable idea, immaculate easing, choreographed load, honest reduced-motion path), not on effect count. The failure mode of imitators is "effect soup": many uncoordinated animations, no easing discipline, broken on keyboard/reduced-motion, 6s LCP.
4. Every motion entry must inherit the global reduced-motion gate (final section). Treat WebGL/WebGPU as progressive enhancement with a static fallback, never a hard dependency.

**The winning default stack** (the spine under most developer-award SOTDs): `Lenis` smooth scroll wired to **GSAP**'s ticker (one RAF loop, never two) + **ScrollTrigger** (`pin` + `scrub`) for choreography; **Three.js** (or react-three-fiber + drei, or Threlte for Svelte) reserved for one or two signature moments, not the whole page. Most wins are ~90% well-choreographed DOM + ~10% WebGL spectacle. Reach for native CSS (View Transitions, scroll-driven animations, `scroll-state()`) before JS when it covers the need.

> **Tooling note — GSAP is fully free (Apr 2025).** After Webflow acquired GreenSock, every formerly Club-only plugin — **SplitText, MorphSVG, DrawSVG, ScrollSmoother, ScrollTrigger, InertiaPlugin, Flip, CustomEase** (and the rest) — is now free for commercial use and hosted via Webflow's CDN. So the kinetic-type (§3), custom-cursor (§9), and gradient/transition recipes below carry **no licensing hedge**: reach for SplitText, Flip, InertiaPlugin, DrawSVG et al. freely. (The 2025 SplitText rewrite also halved its file size and added native screen-reader support — see §3's accessibility note.)

Format per entry: **Name** — URL — studio / year / award — *signature move* — **steal:** what to reproduce.

---

## 1. Immersive WebGL / WebGPU heroes (the spectacle site)

A full-screen real-time 3D scene navigated by scroll or cursor. Maxes the two heaviest-weighted judging axes (creativity + technical execution). Ship a static poster on first paint, hydrate WebGL after, compile shaders in the background, and gate the whole effect behind a capability check + reduced-motion.

- **Igloo Inc** — https://www.igloo.inc/ — Abeto × Bureaux / 2024 / **Awwwards Site of the Year + Developer Site of the Year + FWA** — *the entire UI rendered in WebGL: projects encased in procedurally grown ice crystals, a fluid sim, camera drift between scenes, chromatic aberration + frost dissolves on transitions.* **steal:** render UI text in WebGL via **SDF textures** and scramble it by offsetting the texture (not the DOM) to avoid CSS style recalcs; add RGB-channel-offset chromatic aberration + a frost/grain dissolve mask on every scene transition so camera moves feel atmospheric; ship a custom compressed VDB→browser volume exporter for volumetric assets. Stack: Three.js, three-mesh-bvh, Svelte, GSAP, Vite; assets from Houdini/Blender.
- **Montfort** — https://www.awwwards.com/sites/montfort — Immersive Garden / 2025 / **Awwwards SOTD + SOTM + FWA + CSSDA** — *a photoreal WebGL brand world for a commodity-trading firm carried by smooth scene transitions and micro-interactions.* **steal:** the asset budget is the lesson — server-side **KTX2 (GPU-compressed) textures + channel packing** to hold realism while cutting GPU memory, on a Nuxt/Vue + Three.js + GSAP + Lenis spine.
- **EverSwap / Oryzo AI** — https://www.awwwards.com/sites/everswap — Lusion / 2026 / **Awwwards SOTD + Developer Award (EverSwap, Jun 2026); SOTD + SOTM (Oryzo, Apr 2026)** — *glossy, physically-believable WebGL product reveals with immaculate motion polish.* **steal:** invest in custom shaders + post-processing (bloom, DOF) and Lusion-grade easing/material believability for product hero moments — material realism and easing discipline carry the reveal, not model count.
- **Lusion (studio site)** — https://lusion.co/ — Lusion / 2023 / **Awwwards Site of the Year 2023 + Site of the Month** — *Houdini-baked vertex-animation 3D with generative cloth and particle systems running real-time in Three.js.* **steal:** bake expensive Houdini sims into a **vertex-animation data texture** (e.g. ~11 keyframes for 66 frames stored as 16-bit ints, interpolated in-shader) to slash payload and CPU cost.
- **Lusion v3** — https://www.awwwards.com/sites/lusion-v3 — Lusion / 2024 / **Awwwards SOTD + Developer Site of the Year + CSSDA Website of the Year** — *GPU-driven particle/WebGL portfolio with editorial-clean type lockups over the 3D.* **steal:** keep the typographic layer strictly grid-aligned and minimal so heavy WebGL reads as craft, not noise.
- **Immersive Garden (studio site)** — https://immersive-g.com/ — Immersive Garden / 2024 / **Awwwards Studio of the Year 2024 + Developer Site of the Year** — *cinematic Three.js scenes on Blender/Houdini-authored geometry with baked lighting.* **steal:** bake lighting + AO into textures so the runtime shader stays cheap; scroll-scrub ONE hero scene by moving the camera rather than swapping many models.
- **Active Theory (studio + Google I/O / Paper Planes / Spotify Wrapped)** — https://activetheory.net/ — Active Theory / 2023–2025 / **Multiple Awwwards SOTD/SOTM + FWA + Webby** — *real-time 3D environments you "live" in; scroll + pointer drive a continuous WebGL world built on their in-house Hydra engine (visual GUI so designers build scenes without code).* **steal:** treat the site as a navigable *space*, not pages; render UI/text *inside* the WebGL context (MSDF text) so it shares the scene's camera, lighting, and post-processing — unifying DOM + WebGL avoids the "floating HTML over a canvas" tell. Drive pointer interactions as shader uniforms (`uMouse`, `uHover`) animated by GSAP, not CSS.
- **Phantom.land** — https://www.awwwards.com/sites/phantom-land — Phantom (London/Auckland) / 2025 / **Awwwards Developer Award + SOTD (Jun 2025)** — *shape-shifting WebGL with pointer-reactive particle fields and infinite scroll.* **steal:** drive an FBO/GPGPU particle simulation from a pointer force field; switch to demand-rendering when idle to protect battery.
- **Resn (studio site)** — https://resn.co.nz/ — Resn (NZ/NL) / 2023–2025 / **Awwwards Agency of the Year; multiple Site of the Year (KPR; "Pioneer — Corn Revolutionized")** — *audio-reactive, "gooey" interactive worlds where the motion/transition concept is designed before the layout.* **steal:** decide the signature move first (a liquid wipe, a 3D camera push) then build layout to serve it; drive shader uniforms from an `AnalyserNode` FFT (`getByteFrequencyData`) so visuals pulse with sound — gate audio behind a user gesture and always ship a mute control.

**Pitfalls for the whole category:** never a 30MB GLB on first paint; lazy-`import()` the 3D bundle so hero text is the LCP element; cap `DPR` at 2; pause RAF when offscreen/`document.hidden`; mirror any WebGL/SDF text in real DOM (positioned + synced) so it's reachable by SEO + screen readers.

---

## 2. The WebGPU + TSL frontier (current cutting edge)

Since Three.js r171 (Sept 2025) `WebGPURenderer` imports with zero config, and Safari 26 (Sept 2025) shipped WebGPU — so it now reaches all major browsers. **TSL (Three Shading Language)** is a node-based system compiling to **WGSL (WebGPU) or GLSL (WebGL)** from one source, enabling GPU-compute effects (particles, fluid, procedural geometry) with 2–10× draw-call wins. Author shaders in TSL, keep a WebGL fallback, treat WebGPU as progressive enhancement.

- **Codrops — Interactive Text Destruction (TSL/WebGPU)** — https://tympanus.net/codrops/2025/07/22/interactive-text-destruction-with-three-js-webgpu-and-tsl/ — Codrops/Tympanus (Lolo Armdz) / 2025 / **technique reference** — *3D text that explodes into particles via TSL, with GPU compute + spring physics, bloom/AO.* **steal:** author the shader once in TSL, deploy to both backends; use GPU compute functions for particle/text-destruction effects.
- **Codrops — Droplet Metaballs (Three.js + GLSL)** — https://tympanus.net/codrops/2025/06/09/how-to-create-interactive-droplet-like-metaballs-with-three-js-and-glsl/ — Codrops (Yuki Kojima) / 2025 / **technique reference** — *mouse-reactive raymarched SDF metaballs blended with `smoothMin`.* **steal:** render droplet metaballs via SDF raymarching + `smoothMin(k)` (tune `k` for gloopiness); march at clamped DPR / half-res to stay fill-rate-safe.
- **Codrops — Bayer Dithering WebGL Backgrounds** — https://tympanus.net/codrops/2025/07/30/interactive-webgl-backgrounds-a-quick-guide-to-bayer-dithering/ — Codrops / 2025 / **technique reference** — *ordered Bayer-matrix dithering as a near-free 1-bit/retro background.* **steal:** 4×4 Bayer threshold + luminance compare for a distinctive 1-bit background in a single GPU pass.
- **Codrops — GSAP-driven Shader Ripples & Blur** — https://tympanus.net/codrops/2025/10/08/how-to-animate-webgl-shaders-with-gsap-ripples-reveals-and-dynamic-blur-effects/ — Codrops (biazo + Adoratorio) / 2025 / **technique reference** — *noise distortion, circular mask, dynamic blur all driven by GSAP-animated shader uniforms.* **steal:** let GSAP own a single `uProgress`/`uTime` uniform so reveals and ripples stay choreographed from JS timelines — and trivially reduced-motion-gateable.
- **Mouse Flowmap Deformation (OGL)** — https://tympanus.net/codrops/2019/09/25/mouse-flowmap-deformation-with-ogl/ — Codrops (Robin Delaporte) / 2019 / **foundational technique** — *persistent liquid distortion from a decaying mouse-velocity flowmap in a ping-pong FBO.* **steal:** render mouse velocity into a flowmap FBO that decays each frame, then sample it to offset UVs for trailing organic distortion.

---

## 3. Kinetic typography + variable fonts

Type as the primary motion element: oversized headlines that stretch/rotate/recolor on scroll, scroll-velocity-reactive marquees, variable-font weight/width animated to scroll position. Cheap (often no WebGL), high design score.

Core technique — split, stagger, and feed scroll velocity into a variable axis:

```js
// GSAP SplitText → per-char stagger; map Lenis velocity to a CSS var driving font-variation-settings
const split = new SplitText(el, { type: 'chars,words,lines' });
gsap.from(split.chars, { yPercent: 100, stagger: 0.02, ease: 'expo.out' });
lenis.on('scroll', ({ velocity }) => {
  el.style.setProperty('--wght', String(100 + Math.min(Math.abs(velocity) * 8, 800)));
});
// CSS: h1 { font-variation-settings: 'wght' var(--wght, 400); }
```

- **Obys Agency** — https://obys.agency/ — Obys (Kharkiv, UA) / 2023 / **Awwwards Studio of the Year 2023** — *a typography-driven design laboratory where each scroll detonates a fresh oversized-glyph composition with color floods and skewed cursor-following media.* **steal:** treat scroll as a sequence of distinct kinetic-type frames mapping SplitText staggers to scroll progress; on hover, lerp a thumbnail behind the cursor at a slower factor and apply `skewX` proportional to pointer velocity for the signature liquid drift.
- **Obys — Typography Principles** — https://www.awwwards.com/sites/typography-principles — Obys / 2020–2021 / **Awwwards SOTD + Webby 2021 nominee** — *black/white/gold microsite teaching type principles with GSAP + WebGL scroll choreography and grain.* **steal:** constrain the palette to 2–3 colors so typography + motion become the entire identity; pair scroll-velocity-driven type distortion (a clamped vertex-shader sine bow) with grain for tactile editorial motion.
- **Obys — DES (Design Education Series)** — https://des.obys.agency/ — Obys / 2024 / **Awwwards recognized** — *editorial maximalism held together by a disciplined grid that keeps dense type + texture legible.* **steal:** anchor maximalist density on a strict baseline grid + a small color-token set so curated chaos never tips into noise.
- **Mouthwash Studio** — https://www.awwwards.com/sites/mouthwash-studio — MOUTHWASH (LA) / 2023 / **Awwwards SOTD + Honorable Mention** — *modernist grid with clean, oversized plain-grotesque typography as the primary visual.* **steal:** type-as-hero on a strict grid — one clean grotesque, dramatic size jumps, generous whitespace, no decoration.
- **Fontsmith Variable Fonts** — https://www.awwwards.com/sites/fontsmith-variable-fonts — Fontsmith / 2023 / **Awwwards SOTD** — *a microsite demoing variable-font axes (weight/width) interactively as the core content.* **steal:** expose variable-font axes as sliders/hover so the typeface demonstrates itself — make the font the hero content.
- **Sakazuki** — https://www.awwwards.com/sites/sakazuki — Shun Kudo / 2026 / **Awwwards SOTD + Typography Honors (Jun 2026)** — *CJK + Latin type composition treated as graphic art.* **steal:** set mixed-script CJK + Latin as composition — align baselines and let scale contrast carry hierarchy across scripts.
- **Speakeasy (Typewolf SOTD)** — https://www.typewolf.com/ — featured on Typewolf / 2025 / **Typewolf Site of the Day (Dec 8, 2025)** — *high-contrast Tobias display serif paired with ABC Diatype + Diatype Mono.* **steal:** an award-grade trio — display serif (Tobias) for heroes, Diatype for body, Diatype Mono for labels/indices.

**Accessibility (mandatory):** SplitText breaks screen-reader flow and copy/paste — add an `aria-label` with the full string and keep visually-hidden source text. Under reduced-motion, snap to the final state (no looping autoplay, no scroll-jacking).

---

## 4. Editorial maximalism / refined broken grid

Dense, magazine-style layouts: overlapping layers, high-contrast display serifs, color floods, asymmetric/broken grids — engineered, not messy. Build overlap with CSS Grid placement + `z-index` (NOT absolute positioning) so layered elements stay responsive and keep document flow.

```css
/* Controlled collage overlap via grid placement, not absolute positioning */
.collage { display: grid; grid-template-columns: repeat(12, 1fr); }
.collage > .a { grid-column: 1 / 7;  grid-row: 1; z-index: 2; }
.collage > .b { grid-column: 5 / 11; grid-row: 1; z-index: 1; margin-block-start: 4rem; }
/* color floods between layers */
.flood { mix-blend-mode: multiply; }
```

- **Dropbox Brand** — https://www.cssdesignawards.com/sites/dropbox-brand/46960/ — Daybreak Studio / 2025 / **CSSDA Website of the Year 2025 (9.03) + Best UX** — *an editorial brand system that won overall on craft, typography and UX rather than WebGL spectacle.* **steal:** coherent editorial art direction + flawless typographic hierarchy beats raw 3D — invest in brand voice and a disciplined grid.
- **Campo alle Comete** — https://www.awwwards.com/sites/campo-alle-comete — MONOGRID / 2023 / **Awwwards SOTD + CSSDA** — *overlapping collage "anti-design" world you zoom and click to reveal wine products via hotspots.* **steal:** build controlled collage overlap via grid placement + `z-index` so layered elements stay responsive.
- **Hotel Jägerhof (off-grid editorial)** — https://www.awwwards.com/inspiration/offgrid-layout-hotel-jagerhof — upgreight / 2024 / **Awwwards inspiration (broken-grid editorial)** — *magazine-style broken grid using deliberate asymmetry and misalignment.* **steal:** start on a 12-column grid, then push two elements off their tracks into the gutters for editorial tension while keeping one stable spine.
- **The Goonies (scrollytelling)** — https://www.awwwards.com/sites/the-goonies — Joseph Berry / 2023 / **Awwwards SOTD + Mobile Excellence** — *longform story choreographed to scroll, media + text revealed progressively.* **steal:** pin a sticky media column (`position: sticky`) against a scrolling text spine for a pure-CSS two-column editorial narrative.
- **Norform (generative grid tool)** — https://www.awwwards.com/inspiration/norform-the-generative-grid-based-design-tool — Normform / 2024 / **Awwwards inspiration** — *generative modernist/Swiss vector patterns from a live grid system.* **steal:** expose grid parameters (columns, ratio, density) as tokens so layouts can be regenerated systematically — grid-as-tokens for AI-driven variation.

Use container queries for component-level responsiveness so dense components reflow without media-query forks.

---

## 5. Refined brutalist / engineering aesthetic (AI & dev-tool genre)

Counter-trend to glossy bento. Mono type (**Berkeley Mono, Departure Mono, Geist Mono**), dot-grid backgrounds, terminal animations, scramble-text, stark black-on-white, 1px hairline borders. Reads as authenticity signaling for indie/AI products. Cheap to build, high perceived craft, excellent performance.

- **Gumroad** — https://gumroad.com/ — Gumroad (Sahil Lavingia) / 2021 redesign — / **canonical neo-brutalism** — *vibrant pinks, thick black outlines, hard-edged offset shadows, zine-like layout.* **steal:** hard offset shadows + thick solid borders + flat saturated accents for instant anti-corporate confidence:

```css
.brutal {
  border: 2px solid #000;
  box-shadow: 6px 6px 0 #000;  /* no blur — the genre tell */
  background: #ff90e8;          /* flat saturated accent */
}
```

- **Linear** — https://linear.app — Linear / 2023 / **widely-cited SaaS benchmark** (see also §6 bento) — *crisp, restrained engineering aesthetic with precise feature sections.* **steal:** monospace labels, tight tracking, subtle gradients, immaculate spacing — restraint reads as competence.

Technique for the genre: monospace + tight tracking; `text-scramble` on hover; faux-terminal type-on with a blinking caret; respect reduced-motion by rendering final text immediately (no scramble loop).

---

## 6. Bento grids (mature / table-stakes)

Apple-keynote-style modular cards, each a self-contained interactive vignette. Now baseline, not differentiating — use it for *product feature sections*, layer micro-interaction into each cell, and pair with one bolder hero to avoid genericness.

- **Linear** — https://linear.app — Linear / 2023 / **SaaS bento benchmark** — *feature sections as a precise bento of parallel capabilities anchored by one hero cell.* **steal:** the canonical ratio — 4–8 cells, one dominant hero carrying the narrative, the rest equal-weight.
- **Givingli (interactive bento)** — https://www.awwwards.com/inspiration/givingli-interactive-bento-grid-givingli — Givingli / Diego Toda de Oliveira / 2024 / **Awwwards inspiration** — *colorful animated bento where individual cells react on interaction.* **steal:** give each cell a hover/scroll micro-state with a consistent radius + padding so size variety reads as a designed system, not random boxes (hover-play video, magnetic buttons inside cells).

---

## 7. Playful 3D worlds & gamified portfolios

Charm + coherent art direction can beat technical spectacle. Budget for a distinct voice, not just effects.

- **Bruno Simon — Portfolio** — https://bruno-simon.com/ — Bruno Simon / 2019–2020 / **Awwwards Site of the Month (Nov 2019) + Site of the Year 2020 + FWA** — *drive a toy car through a low-poly 3D world (Three.js + Cannon.js physics) to navigate the portfolio.* **steal:** replace navigation with a playful physics toy — tune gravity/collisions until it "feels great"; prove heavy WebGL stays light (sub-3MB, mobile-capable) with Blender low-poly + careful budgets. A newer version was in development through 2025.
- **Messenger (tiny WebGL planet)** — https://www.awwwards.com/messenger.html — Vicente Lucendo & Michael Sungaila (publ. Abeto) / 2025 / **Awwwards Developer Site of the Year 2025** — *a browser WebGL micro-planet you navigate to deliver mail, UI rendered in WebGL itself — spatial play replaces scroll.* **steal:** when the concept is strong, replace the scroll page with a self-contained interactive world; spatial navigation out-memorializes a long-scroll narrative.
- **Samsy — Gen-02 Portfolio** — https://samsy.ninja/ — Samsy (Samuel Honigstein) / 2025 / **Awwwards SOTD + Developer Award (Oct 2025)** — *a portfolio as a navigable 3D world of interactive rooms (Vue.js, GSAP, custom WebGL/WebGPU).* **steal:** turn a flat portfolio into spatial "rooms" you move between, each a self-contained WebGL scene loaded on demand.
- **Robin Payot — Portfolio** — https://robinpayot.com/ — Robin Payot (3D by Robin Poitevin) / 2018 / **Awwwards SOTD + Developer Award** — *a sound-designed interactive 3D gallery navigated through smooth WebGL scene transitions with GSAP-driven shader animation.* **steal:** pair every WebGL transition with deliberate sound design + GSAP-driven shader uniforms so transitions feel tactile (opt-in audio only).
- **Jordan Breton — Floating Island Portfolio** — https://jordan-breton.com/ — Jordan Breton / 2025 / **FWA Site of the Day (Oct 2, 2025)** — *a sky island assembled from many small animated systems — grass, waterfall, fire, wind, trees, butterflies — in Three.js.* **steal:** compose a scene from many cheap, independent particle/instanced systems so the world feels alive without one expensive sim.
- **KidSuper World** — https://www.awwwards.com/sites/kidsuper-world — Basement Studio / 2024 / **Awwwards SOTD + Webby People's Voice** — *a 3D immersive R3F journey through the KidSuper shop, paintings and portals brought to life.* **steal:** add a lightweight real-time presence/interaction layer for shared liveness — cheap, memorable, a differentiator most portfolios lack. Use `InstancedMesh` for repeated geometry to keep draw calls low and ship a Lighthouse-clean R3F build (premium ≠ slow).
- **de Bijenkorf — "Admire & Amaze"** — https://dogstudio.co/cases/de-bijenkorf/ — Dogstudio / DEPT® / 2021–2023 / **Awwwards SOTD + Developer Award; FWA SOTD** — *a hand-crafted illustrated 3D world: 12 unique scenes, hundreds of hand-assembled elements.* **steal:** choose art-directed *illustrated* 3D over photoreal PBR — more ownable, warmer, far lighter to render.
- **Don't Board Me** — https://www.awwwards.com/sites/dont-board-me — / 2024 / **Awwwards Site of the Year 2024 (Users' Choice)** — *a charm-first pet-care site on hand-drawn illustration, sharp copy and subtle micro-motion, no WebGL.* **steal:** art direction + copywriting + tasteful micro-motion can win Site of the Year — not every award site needs 3D.

---

## 8. Studio / agency portfolios (restraint & taste)

Proof that the craft floor alone can win: one signature transition, immaculate type scale, generous whitespace.

- **Robin Noguier — Portfolio** — https://www.awwwards.com/sites/robin-noguier-portfolio — Robin Noguier + Lorenzo Cadamuro / 2020–2023 / **Awwwards SOTD + Developer Award + CSSDA** — *restrained, taste-led case-study navigation with impeccable micro-timing.* **steal:** "less but flawless" — one signature project-to-project transition + perfect type scale + whitespace can clear the craft bar alone.
- **Dennis Snellenberg — Portfolio** — https://www.awwwards.com/sites/dennis-snellenberg-portfolio — Dennis Snellenberg / 2024 / **Awwwards SOTD + Honourable Mention** — *parallax-rich, micro-animated portfolio with buttery page transitions.* **steal:** the classic award-portfolio stack — GSAP + Barba.js + Lenis/Locomotive — where smooth route transitions + restrained parallax read as "crafted."
- **Patrick Heng — Portfolio** — https://patrickheng.com/ — Patrick Heng (ex-Active Theory) / 2024 / **Awwwards SOTD** — *full horizontal-scroll navigation as the primary structure, laid out like a print manual, with Three.js imagery.* **steal:** pin a track, map vertical wheel to `x`, then reveal items via ScrollTrigger `containerAnimation` so inner animations fire as cards cross the viewport horizontally.
- **Five Years of -99** — https://www.awwwards.com/sites/five-years-of-99 — -99 / 2024 / **Awwwards SOTD** — *WebGL fullscreen horizontal-scroll navigation with experimental typography.* **steal:** sync the shader scroll-offset to the same Lenis/ScrollTrigger virtual position driving the GSAP horizontal scroll so DOM and GL never desync.
- **Cyd Stumpel — Portfolio 2025** — https://www.awwwards.com/sites/cyd-stumpel-portfolio-2025 — Cyd Stumpel / 2025 / **Awwwards SOTD** — *asymmetric, overlapping editorial portfolio built on native CSS View Transitions + Scroll-Driven Animations.* **steal:** use `view-transition-name` + `animation-timeline: view()` for award-grade motion with near-zero JS — keep the layout the star and the bundle tiny.
- **Joffrey Spitzer — Portfolio** — https://tympanus.net/codrops/2026/02/18/joffrey-spitzer-portfolio-a-minimalist-astro-gsap-build-with-reveals-flip-transitions-and-subtle-motion/ — Joffrey Spitzer (Codrops case study) / 2026 / **Codrops featured case study** — *Swup page transitions + a GSAP Flip move where the "About" nav link physically becomes the next page's title.* **steal:** shared-element nav — capture the link with `Flip.getState()`, reparent it into the title slot, then animate the offset away for a zero-jump transition. Stack: Astro + GSAP (SplitText, Flip), Lenis, Three.js, Swup, Prismic.
- **Active Theory v6** — https://www.awwwards.com/sites/active-theory-v6 — Active Theory / 2024 / **Awwwards Site of the Month (Feb 2024) + Developer Award** — *portfolio with an AI chat that navigates the work, WebGL rendering, near-editorial clean layout under dynamic video previews.* **steal:** use a calm editorial card grid as the stable substrate so AI-driven content + video previews drop into predictable, aligned slots.
- **Aristide Benoist — Portfolio 2021** — https://www.awwwards.com/sites/aristide-portfolio-2021 — Aristide Benoist (dev) + Jon Way (design) / 2021 / **Awwwards Site of the Month (Jun 2021)** — *shader displacement transitions between project images with RGB-split/liquid hover.* **steal:** render images as WebGL planes and `mix()` two textures by a GSAP-driven `progress` uniform that samples a noise/flow map for the transition. Hand-coded WebGL, no framework.
- **Everest.agency (deconstruction)** — https://velasquezdaniel.com/blog/everest-agency-deconstruction/ — Aristide Benoist + Built by Everest / 2019 / **Awwwards SOTD + FWA** — *WebGL infinite-scroller gallery with shader-driven motion.* **steal:** build an infinite-scroll plane carousel where scroll velocity feeds a curvature/displacement uniform, producing an organic "whip" on fast scroll.
- **Wolverine Worldwide** — https://www.awwwards.com/sites/wolverine-worldwide — Locomotive / 2026 / **Awwwards SOTD (Jun 2026)** — *brand storytelling with cinematic scroll choreography (Craft CMS + GSAP + Locomotive Scroll).* **steal:** use scroll-scrub pinning for chaptered, cinematic narrative sections.
- **Floema** — https://www.awwwards.com/sites/floema — Bürocratik / 2026 / **Awwwards SOTD + Developer Award (May 2026)** — *polished editorial-immersive site with seamless persistent-canvas page transitions.* **steal:** keep a persistent WebGL/canvas layer across route changes (barba.js-style) so transitions never reload the scene.
- **Made With GSAP** — https://madewithgsap.com/ — Michaël Garcia & Florent Roux-Durraffourt / 2023–2025 / **eCommerce SOTY 2023; Developer SOTY nominee 2025 (27 combined SOTD)** — *a GSAP-driven motion showcase with scrubbed timelines + orchestrated page transitions, no Canvas/WebGL.* **steal:** treat the whole page as one master GSAP timeline scrubbed by scroll — consistency of motion language, not raw effects, wins juries.
- **Unseen Studio — 2025 Wrapped** — https://www.awwwards.com/sites/unseen-studio-2025-wrapped — Unseen Studio / 2026 / **Awwwards SOTD (Mar 2026) + Developer Award** — *motion-led brand visuals (black/gold), the self-contained annual "wrapped" format.* **steal:** lead with one dense, high-energy atmospheric hero, then drop to restrained inner pages — maximalist entry, minimalist depth.
- **Antinomy Studio** — https://www.awwwards.com/sites/antinomy-studio — Antinomy Studio / 2024 / **Awwwards SOTD; Cannes Lions / Lovie for motion** — *motion-graphics-grade choreographed brand site with overlapping animation timing.* **steal:** treat the site like a motion-design reel — overlapping (not sequential) timing and one shared easing system across every sequence.

---

## 9. Custom cursors & WebGL hover effects (universal garnish)

Magnetic/sticky cursors, cursor-following image trails, refraction/displacement hover on thumbnails. Always keep a real `:hover`/focus fallback; hide custom cursors for `pointer: coarse` (touch) and reduced-motion.

```js
// Inertia cursor: lerp toward target every frame
current.x += (target.x - current.x) * 0.1;
current.y += (target.y - current.y) * 0.1;
// Magnetic button: pull element toward pointer, reset on leave (use gsap.quickTo)
const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
```

- **Cuberto** — https://cuberto.com/ — Cuberto / 2016+ / **Awwwards SOTD + Developer Award; Agency of the Year** — *contextual magnetic cursor that morphs into text/media states and skews with pointer velocity.* **steal:** use their open-source **Mouse Follower** (GSAP) library — drive states from `data-cursor-text`/`data-cursor-stick` attributes and add velocity-based skew so fast flicks squash the cursor along travel direction. Always keep native-cursor logic for touch.
- **Dorian Lods — Portfolio** — https://www.awwwards.com/sites/dorian-lods-portfolio-2025 — Dorian Lods / 2025 / **Awwwards Honorable Mention** — *a WebGL refraction hover effect on imagery (GLSL + GPGPU, Vue.js).* **steal:** sample a displacement/refraction map by mouse UV in a fragment shader, scaling distortion by hover progress for a premium thumbnail hover.
- **Olivier Larose tutorials (Magnetic Button / Sticky Cursor)** — https://blog.olivierlarose.com/tutorials/magnetic-button — Olivier Larose / 2023 / **reference (used on awarded React/Next sites)** — *production-ready React/GSAP + Framer Motion recipes for magnetic pull and lerp/sticky cursors.* **steal:** `gsap.quickTo` for the magnetic element's elastic return + a lerp toward mouse in a RAF loop for the blend-mode follower.
- **GreenSock — Skew-on-Velocity Demo** — https://codepen.io/GreenSock/pen/eYpGLYL — GreenSock (official) / reference / **canonical GSAP demo** — *page elements skew proportional to scroll velocity, easing back to 0 when scrolling stops.* **steal:** `ScrollTrigger.onUpdate → self.getVelocity() → clamp → quickSetter('skewY')`, then tween back to 0 — the "speed warp" behind dozens of award sites.
- **GSAP Draggable + InertiaPlugin (Codrops carousel)** — https://tympanus.net/codrops/2025/04/21/mastering-carousels-with-gsap-from-basics-to-advanced-animation/ — GreenSock / Codrops / 2025 / **reference** — *flick-and-glide carousel with momentum deceleration and seamless infinite loop.* **steal:** `Draggable` + `InertiaPlugin` for rubber-banding; bind a proxy playhead to scroll + drag deltas; use `xPercent` with `gsap.utils.wrap` for responsive infinite looping.

---

## 10. Background gradients & texture (the SaaS hero garnish)

- **Stripe (homepage hero gradient)** — https://stripe.com/ — Stripe / 2020–ongoing / **industry benchmark; basis of countless Awwwards mesh-gradient sites** — *a skewed animated WebGL mesh gradient (purple/pink/cyan/orange), the most recognizable hero in SaaS.* **steal:** use the open-source whatamesh/MiniGL port (layered Simplex/fBm noise + in-shader blend modes) for a turbulent ~10kb *non-looping* gradient that holds 60fps.
- **Whatamesh / MiniGL (Stripe gradient port)** — https://whatamesh.vercel.app/ — Jordi Enric (open source) / 2023 / **de-facto reference behind many SOTD mesh sites** — *~10kb recreation of Stripe's mesh gradient with a generator UI.* **steal:** drop in the mesh gradient, export from the generator, then add a grain overlay + a reduced-motion static-frame fallback. (`github.com/jordienr/whatamesh`, npm `whatamesh`.)
- **Grainy Gradients (CSS-Tricks)** — https://css-tricks.com/grainy-gradients/ — Jimmy Chion / 2021 / **canonical texture technique** — *SVG `feTurbulence` noise layered under a CSS gradient, contrast/brightness-boosted into crisp band-free grain.* **steal:**

```css
.grainy {
  background: linear-gradient(45deg, #f0f, #0ff), url('data:image/svg+xml,...feTurbulence...');
  filter: contrast(170%) brightness(1000%);  /* crushes noise to crisp grain */
}
```

---

## 11. Native-CSS motion (zero/low-JS award craft)

Reach for these before JS. They remove main-thread work, drop bundle size, and degrade gracefully — and they increasingly win SOTDs on their own (see Cyd Stumpel, §8).

### Cross-document View Transitions (MPA, no SPA framework)

- **Chrome for Developers — View Transitions (cross-document)** — https://developer.chrome.com/docs/web-platform/view-transitions/cross-document — Google / 2024–2025 / **authoritative reference** — *zero-JS MPA shared-element transitions.* Shipped Chrome 126, Safari 18.2. **steal:** opt both same-origin pages in with the at-rule, name shared elements, reach for `pageswap`/`pagereveal` only for directional types or carrying click coordinates.
- **MDN cross-document View Transitions demo** — https://mdn.github.io/dom-examples/view-transitions/mpa/ — MDN / Chrome team / 2024 / **reference demo** — *a "swipe up" transition between two separately-loaded HTML documents via `@view-transition { navigation: auto }` + keyframes on `::view-transition-old/new(root)`.* **steal:** add directional variants via `pagereveal`/`pageswap`.
- **Astro ClientRouter view transitions** — https://developer.chrome.com/blog/astro-view-transitions — Astro / Chrome DevRel / 2025 / **documented production pattern** — *adding `<ClientRouter />` gives an MPA Astro site cross-document transitions with automatic fallback.* **steal:** ship MPA transitions as pure progressive enhancement — drop in `ClientRouter`, set `view-transition-name` on persistent nav/hero, let unsupported browsers fall back to instant navigation with no code branches.

```css
@view-transition { navigation: auto; }
.hero-img { view-transition-name: hero; }   /* shared element morphs across the navigation */

@keyframes slide-up { from { transform: translateY(30px); opacity: 0; } }
::view-transition-new(root) { animation: slide-up 0.4s ease; }
```

### Scroll-driven animations & scroll-state queries

- **Josh W. Comeau — Scroll-Driven Animations** — https://www.joshwcomeau.com/animation/scroll-driven-animations/ — Josh W. Comeau / 2024 / **reference** — *dependency-free demos of `view()`/`scroll()` timelines, named timelines via `timeline-scope`, and the backwards-`fill-mode` gotcha.* **steal:** the named-timeline pattern — `timeline-scope` on an ancestor, `view-timeline` on a tracker, `animation-timeline` on a distant element — to drive a sidebar or progress indicator from a section's scroll with zero JS.
- **Chrome — scroll-state() sticky/snapped demos** — https://developer.chrome.com/blog/css-scroll-state-queries — Chrome DevRel (Una Kravets / Bramus) / 2025 / **reference** — *a sticky header that gains a shadow only when truly stuck, carousel captions that animate in only on the snapped card, via `@container scroll-state()`.* **steal:** replace every "is it stuck/snapped/scrollable" JS scroll listener with `container-type` scroll-state queries; pair `scroll-state(scrollable: bottom)` with a fade gradient that shows only when more content exists. (Directional `scroll-state(scrolled)` shipped Chrome 144.)
- **Una Kravets — scroll-state(scrolled) directional demo** — https://una.im/scroll-state-scrolled — Una Kravets (Google) / 2025 / **reference** — *CSS-only directional reactions to scroll state (e.g. hide-on-scroll-down nav) with no scroll handler.* **steal:** drive auto-hiding headers + scroll-direction UI from scroll-state container queries instead of throttled scroll listeners.
- **Codrops — Sticky Grid Scroll** — https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/ — Codrops (Theo Plawinski) / 2026 / **reference** — *a pinned image grid whose cells reflow and animate across distinct scroll-progress phases.* **steal:** use `position: sticky` as the "stage" and scroll-driven phases on the grid children for scrubbed motion (this build uses GSAP + ScrollTrigger + Lenis; reach for them when you need precise multi-step sequencing).
- **Opal Tadpole** — https://www.awwwards.com/sites/opal-tadpole — Studio Idee Materia (for Opal) / 2024 / **Awwwards Site of the Year 2024 (eCommerce)** — *product-first storytelling — the device "does the talking" via scroll-sequenced reveals instead of spec sheets.* **steal:** drive a product hero with scroll-driven keyframes (`view()`-timeline scrubbing) so the object reveals/rotates as the user reads — native and jank-free vs a JS scroll listener.

### Page transitions with a JS spine (when native isn't enough)

- **Codrops — Custom Page Transitions in Astro with Barba.js + GSAP** — https://tympanus.net/codrops/2026/04/08/creating-custom-page-transitions-in-astro-with-barba-js-and-gsap/ — Codrops / 2026 / **reference** — *six production-ready Barba flavors (clip-path overlay, WebGL noise dissolve, SVG morph, DrawSVG, pseudo-element curtain) with `sync:true` dual-container choreography.* **steal:** use `sync:true` to animate current + next containers in one timeline; register a `CustomEase`; always return the Promise so Barba awaits before cleanup.

---

## 12. Preloaders as choreography

The preloader is part of the show — a counter + reveal that masks shader compile + asset fetch. Use *real* progress (`THREE.LoadingManager.onProgress` / `decode()`), never a fixed fake duration.

- **Klim Type Foundry** — https://klim.co.nz/ — Klim (Kris Sowersby; Springload-built) / 2023–2024 / **Awwwards-featured** — *a typographic preloader where the wordmark/letters reveal as the intro.* **steal:** for type-forward brands let the loader BE the typography — animate a wordmark with a per-character `overflow:hidden` mask so its final state lands exactly where the header logo sits, relocating rather than dissolving.

---

## The quality floor (non-negotiable — this is what separates award sites from clones)

The award comes from coordinating these, not from any single effect. Apply all of them to every generated build.

### Smooth scroll wired correctly (Lenis + GSAP)

- **Lenis** — https://lenis.darkroom.engineering/ — darkroom.engineering (ex-Studio Freight) / 2023–2026 / **industry standard, <4kb, native scrollbar** — drive it from GSAP's ticker (ONE RAF loop), not its own:

```js
const lenis = new Lenis({ autoRaf: false }); // MUST be false: default autoRaf:true starts Lenis's own RAF loop, so driving lenis.raf() from GSAP's ticker below would double the loop
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000)); // seconds → ms — the single RAF loop
gsap.ticker.lagSmoothing(0);
```

Use `100svh` not `100vh` (mobile Safari toolbar). Disable smooth scroll under reduced-motion. For infinite loops, duplicate the first section, set `infinite: true`, and `aria-hidden="true"` the clone so screen readers don't read it twice.

### prefers-reduced-motion (a hard gate, not optional)

Vestibular-disorder users can be made physically ill by parallax/large motion. Branch from day one with `gsap.matchMedia()`; the reduced branch still delivers the content (final states, no looping autoplay, no scroll-jacking), with static fallbacks for shader transitions.

```js
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => { /* full timelines, Lenis on */ });
mm.add('(prefers-reduced-motion: reduce)',        () => { /* fades / instant final states */ });
```

### Preloader + asset strategy (kills the worst jank)

Texture upload via `gl.texImage2D` is synchronous and stalls the main thread — upload textures to the GPU *during* preload. Pre-compile shaders (`renderer.compile`) and warm FBOs before reveal. Use real progress; reveal only when `decode()`/textures resolve (no flash of unstyled canvas). Re-use the same preloader path after `webglcontextrestored`.

### Render only when needed (battery/perf)

Static scenes must not burn the GPU at 60fps. R3F: `frameloop="demand"` + `invalidate()` on change. Vanilla: pause the RAF loop when `IntersectionObserver` reports the canvas off-screen or `document.hidden`. Cap DPR: `Math.min(devicePixelRatio, 2)`. Biggest fan-noise/battery fix there is.

### Performance budgets (Core Web Vitals)

Targets: **LCP < 2.5s, INP < 200ms, CLS < 0.1.** Heavy + fast is achievable. Lazy-init the canvas after first paint so the hero text is the LCP element; defer the 3D bundle (dynamic `import()`); compress textures with **KTX2/Basis**, meshes with **Draco/meshopt**; keep INP low by writing pointer-driven uniforms to a ref directly (never trigger a React re-render per `mousemove`).

### Font loading without layout shift

Self-host (no third-party DNS), `font-display: swap` (or `optional` for body), **preload** the one critical display font, prefer a **variable font** (one file, all weights). Set a metric-matched fallback (`size-adjust`, `ascent-override`) so the swap doesn't move layout (protects CLS). Next.js: `next/font` self-hosts + auto-generates fallback metrics.

### Visible focus & keyboard

Never `outline: none` without a replacement — use `:focus-visible` for a strong custom ring. Every interactive WebGL hotspot needs a real focusable DOM proxy. Don't trap focus inside scroll-jacked sections. Provide skip-links past the canvas hero.

### Lazy media & decoding

`loading="lazy"` + `decoding="async"` on below-the-fold images; `<video>` with `preload="metadata"`, `playsinline muted`, paused via `IntersectionObserver`. Serve AVIF/WebP with sized `srcset` to keep the LCP image small.

### Accessibility realism for WebGL/SDF text

Canvas/SDF text is invisible to SEO + screen readers unless mirrored in DOM. Use the "SEO-friendly WebGL text" pattern: real semantic HTML positioned and synced to the WebGL layer.

---

## Build recipe (putting it together)

1. Choose ONE signature move (e.g. Aristide-style shader image transitions OR Obys-style kinetic type).
2. Lenis + GSAP wired as above, with ONE shared easing system (e.g. `expo.out` or a custom cubic-bezier) across the whole site.
3. Choreographed preloader that GPU-uploads assets and pre-compiles shaders, with real progress.
4. `gsap.matchMedia` reduced-motion branch from day one; static fallbacks for every shader transition.
5. Budget gate: lazy-init canvas, capped DPR, demand rendering, KTX2/Draco, self-hosted variable font with preload.
6. `:focus-visible`, skip-links, `aria-hidden` on decorative clones, DOM-mirrored WebGL text.

Reach for native CSS (View Transitions, scroll-driven animations, `scroll-state()`) first; add GSAP/Three.js only where the effect genuinely needs them.
