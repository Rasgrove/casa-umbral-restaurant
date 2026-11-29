# Color, Texture & Atmosphere

Pick a direction below by the brief's mood, then copy its palette tokens and build the named texture — the texture recipe, not the palette, is what moves a page from "flat template" to "award site." Treat hex values as starting tokens you can re-tune; ship the build technique faithfully.

---

## Cross-cutting law: ship a grain/noise layer

The cheapest 80/20 win on every direction here is a **grain overlay at 3–8% opacity** over solid or gradient fills. It kills 8-bit gradient banding, adds film-like richness, and reads as "materially designed." If you do one thing beyond a flat color, do this.

### Static grain — SVG `feTurbulence` (cheapest, no extra request)

```css
.grain::after{
  content:""; position:absolute; inset:0; pointer-events:none; z-index:1;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity:.06; mix-blend-mode:overlay;
}
```

- `baseFrequency` = grain size. `0.6–0.9` reads as 35mm film grain; `<0.2` becomes soft clouds/plasma.
- `numOctaves:3` is the sweet spot. 4+ rarely justifies the render cost.
- `stitchTiles="stitch"` makes the noise tileable (no visible seams when scaled).
- Inline as a data-URI so there is zero network cost.

### Crisp speckle — the "grainy gradient" contrast trick

Put noise *under* a gradient and crush it with a CSS filter to convert soft fractal noise into hard speckle (the CSS-Tricks technique):

```css
.speckle{ filter:contrast(170%) brightness(1000%); }
```

Wrap the gradient + the filtered noise `<svg>` in a clipping container so the filter only hits the noise layer.

### Animated grain (true film flicker)

- **Static-cheap:** swap the `feTurbulence` `seed` attribute every few frames via JS.
- **WebGL/shader:** add per-frame hash noise into the fragment color at ~0.03 strength:

```glsl
float n = fract(sin(dot(uv, vec2(12.9898, 78.233)) * u_time) * 43758.5453);
color.rgb += (n - 0.5) * 0.03;
```

A full-screen `<canvas>` of animated noise is a battery/CPU sink and a photosensitivity/vestibular risk. **Always** gate it and cap frame rate to ~24fps:

```css
@media (prefers-reduced-motion: reduce){ .grain-anim{ animation:none; } }
```

```js
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) startGrain();
```

---

## Cross-cutting law: author in a perceptual color space

Grain hides banding; **perceptual-space authoring removes its root cause** — author gradients in OKLCH, then reach for grain as the *finishing* pass. Full authoring model (gradient interpolation, tint/shade tokens, the P3 gate) in color-systems.md.

---

## 1. Gradient Mesh / Aurora

**Palette — cosmic-aurora:** `#0B0B1A` `#3B1E6E` `#6D28D9` `#2DD4BF` `#22D3EE` `#F0ABFC`

**Why it wins:** organic, non-linear color fields read as "alive" and premium; the Stripe hero made this the default SaaS flex. Soft focal glows build depth without imagery.

**Build tiers (cheapest → apex):**

*CSS-only mesh* — stack 3–5 `radial-gradient`s at different positions, or float a few blurred color "orbs" behind frosted content. Cheap aurora:

```css
.aurora{ position:relative; background:#0B0B1A; overflow:hidden; }
.aurora .orb{ position:absolute; width:40vmax; height:40vmax; border-radius:50%;
  filter:blur(60px); opacity:.7; mix-blend-mode:screen; will-change:transform; }
.orb.a{ background:#6D28D9; top:-10%; left:-5%; }
.orb.b{ background:#2DD4BF; bottom:-15%; right:-5%; }
.orb.c{ background:#F0ABFC; top:30%; left:40%; }
@media (prefers-reduced-motion: no-preference){
  .orb.a{ animation:drift 18s ease-in-out infinite alternate; }
}
@keyframes drift{ to{ transform:translate(8%,6%) scale(1.15); } }
```

Animate color stops smoothly with `@property` (typed custom props tween where plain vars cannot):

```css
@property --c1{ syntax:'<color>'; inherits:false; initial-value:#6D28D9; }
```

*WebGL, vanilla JS (Stripe-grade)* — use **whatamesh** (~10kb open-source port of Stripe's `MiniGl`). It runs 3-layer Simplex noise in a fragment shader and applies blend modes (Multiply/Screen/Overlay) *in-shader* so colors interact rather than merely overlap. 60fps on mobile. Reach for it in a no-framework or vanilla build when you need turbulent, non-looping motion.

*WebGL, React-first (modern default)* — **`@paper-design/shaders-react`** (`npm i @paper-design/shaders-react`) is a zero-dependency canvas/WebGL shader set that ships drop-in components: `<MeshGradient>` for the aurora field, `<GrainGradient>` to bake the grain *into* the gradient in one shader pass (no separate overlay), and `<Dithering>` for ordered-dither banding kills or a retro 2-color look. Params are exportable from the Paper visual editor, so designers can tune it without touching GLSL. Prefer this in any React/Next stack.

*Zero-dependency baseline* — hand-stacked `radial-gradient`s (the CSS-only mesh above) remain the no-JS, no-build floor: no shader, no canvas, ships in the stylesheet. Reach for it first; escalate to a shader only when you need live turbulence.

**Pitfalls:** banding on 8-bit displays → author `in oklch` (see the color-space law above), then finish with a grain overlay or `<Dithering>`. Over-saturation = screensaver; keep **1 dominant hue + 2 accents**. Blurring 100vw is GPU-murder — blur a *small* element and `scale()` it up.

**Reduced-motion:** freeze on a hand-picked frame (`animation-play-state:paused`, or render one shader frame). A still mesh is still beautiful.

---

## 2. Grain & Noise as the whole aesthetic

**Palette — analog-mono:** `#111111` `#1C1B19` `#3A3733` `#8A8578` `#D8D2C4` + one acid accent `#D7FF3E`

**Why it wins:** the "we shot this on film" feeling. Obys Agency built a reputation on tactile, physical-world texture. Grain + restrained type = instant editorial credibility.

**Type pairing:** a neutral grotesk (Neue Haas Grotesk, Söhne, Inter) for body; an oversized serif or mono display for contrast. Let whitespace and grain do the work.

**Build:** the static SVG layer from the cross-cutting section is the spine. For a **grain-on-scroll reveal** (Codrops technique), distort a plane in the vertex shader by scroll velocity and inject noise into UVs near the cursor via a circular SDF mask:

```glsl
// vertex: bend by scroll velocity
position.y -= sin(uv.x * PI) * min(abs(uScrollVelocity), 5.0) * sign(uScrollVelocity) * -0.01;
```

**Pitfall:** a full-screen animated-noise canvas is a CPU/battery drain — prefer the static SVG plus occasional seed-swap.

**Reduced-motion:** ship the static grain, drop the flicker.

---

## 3. Glassmorphism 2.0 / "Liquid Glass"

**Palette (over a vivid backdrop):** bg `#0E1116` · glass `rgba(255,255,255,.08)` · border `rgba(255,255,255,.18)` · accents `#7C9CFF` `#B388FF` `#5EEAD4`

**Why it wins:** depth + hierarchy without heavy chrome; Apple's 2025 Liquid Glass made it mainstream-credible. Works **only** when something interesting (mesh/photo) sits behind the glass.

**Build:**

```css
.glass{
  background:rgba(255,255,255,.10);
  backdrop-filter:blur(16px) saturate(140%);
  -webkit-backdrop-filter:blur(16px) saturate(140%);
  border:1px solid rgba(255,255,255,.18);
  border-radius:18px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.30),  /* top-light specular edge */
             0 20px 40px rgba(0,0,0,.35);
}
```

**2.0 upgrades:** a **specular edge** (bright 1px gradient border that "catches light"), a refraction tint, and a faint grain so the glass is not plasticky.

**Pitfalls:** `backdrop-filter` is GPU-expensive — apply to *small static* elements (nav, cards, modals), never to many large moving panels. Text-on-glass routinely fails WCAG contrast → add a semi-opaque scrim behind the text and verify ≥4.5:1.

**Reduced-motion:** glass is fine; just don't animate the blur radius.

---

## 4. Neo-Brutalism

**Palette (flat, no gradients):** `#000000` `#FFFFFF` `#FF5C00` `#3D5AFE` `#FFE600` `#00E5A0`

**Why it wins:** raw, confident, anti-corporate; cuts through a sea of soft SaaS. Gumroad is the poster child. Cheap to build, high personality.

**Build:** thick solid borders, **hard offset shadows with no blur**, oversized type that bleeds off-screen, raw system/grotesk fonts, sticker-like elements with slight `rotate()`.

```css
.brutal{
  border:3px solid #000;
  box-shadow:6px 6px 0 #000;           /* hard, blur-free */
  transition:transform .12s, box-shadow .12s;
}
.brutal:hover{ transform:translate(6px,6px); box-shadow:0 0 0 #000; } /* snaps into its shadow */
```

**Type:** Space Grotesk, Archivo, or a raw monospace; sizes loud (10–20vw display).

**Pitfalls:** bright-on-bright fails contrast — keep **one** high-contrast text pairing. "Ugly on purpose" still needs a tight grid underneath or it just looks broken.

**Reduced-motion:** mostly static, degrades gracefully — keep hover translates short.

**2026 evolution:** "Soft brutalism" — rounded corners + pastels with the same hard shadows — when pure brutalism reads as too aggressive.

---

## 5. Refined Maximalism

**Palette — curated-chaos:** `#10002B` `#E0AAFF` `#FF6D00` `#00BBF9` `#F15BB5` `#FEE440`

**Why it wins:** density and personality signal craft and confidence; the antidote to template fatigue. Liquid Death / Spotify campaigns lean here.

**Build:** layered z-stacks (texture + type + image + gradient), asymmetric/broken grids, 2–3 contrasting typefaces, mixed `mix-blend-mode`, sticker collage, marquees. **Discipline is the trick:** one tight token system + a strict baseline grid holds the chaos together. Common pro pattern: maximalist hero → minimalist inner pages.

**Pitfalls:** without a grid it's noise; performance dies under stacked blends/filters → rasterize static collage layers to a single image where possible.

**Reduced-motion:** kill auto-marquees and parallax; the static composition carries it.

---

## 6. Duotone

**Palette — red/navy editorial:** `#0A1A3F` `#13265C` `#E63946` `#F1FAEE` — or money-lime `#1A1A1A` / `#C6FF00`

**Why it wins:** unifies a messy image library into one brand voice; bold and editorial.

**Build (pure CSS):** grayscale the image, then blend two solid color layers — shadows take the dark hue via Multiply, highlights take the light hue via Screen:

```css
.duo{ position:relative; }
.duo img{ filter:grayscale(1) contrast(1.1); display:block; }
.duo::before,.duo::after{ content:""; position:absolute; inset:0; }
.duo::before{ background:#0A1A3F; mix-blend-mode:screen; }   /* lifts darks */
.duo::after { background:#E63946; mix-blend-mode:multiply; } /* tints lights */
```

For precise control use SVG `feColorMatrix` / `feComponentTransfer` as a gradient map; for a quick approximation `filter:grayscale(1) sepia(1) hue-rotate(200deg) saturate(3)`.

**Pitfall:** faces/skin tones can go ghoulish — preview against real content.

**Reduced-motion:** N/A (static). Animating the hue on scroll is a cheap, safe flourish (gate it anyway).

---

## 7. Organic / Blobby

**Palette — soft-fluid:** `#FFF1E6` `#FFD6A5` `#FDB7B2` `#A0C4FF` `#BDB2FF`

**Why it wins:** human, friendly, breaks the rigid grid; great for wellness/creative brands.

**Build options, cheapest → richest:**

*CSS breathing blob* — an 8-value `border-radius` animated between two shapes:

```css
.blob{
  border-radius:30% 70% 70% 30% / 30% 30% 70% 70%;
  background:#BDB2FF;
}
@media (prefers-reduced-motion: no-preference){
  .blob{ animation:morph 8s ease-in-out infinite; }
}
@keyframes morph{ 50%{ border-radius:70% 30% 50% 50% / 40% 60% 40% 60%; } }
```

*SVG path morph* — **GSAP MorphSVG** or `anime.js` path interpolation between blob paths.

*Gooey metaballs* — `feGaussianBlur` + a high-contrast alpha `feColorMatrix` to merge overlapping circles into liquid metaballs:

```html
<svg><filter id="goo">
  <feGaussianBlur stdDeviation="10" result="b"/>
  <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/>
</filter></svg>
```
Apply with `filter:url(#goo)` on the parent of the circles. `feTurbulence` + `feDisplacementMap` adds a gooey wobble.

**Pitfall:** displacement maps are filter-heavy — keep filtered regions small.

**Reduced-motion:** pause the morph, show one nice blob frame.

---

## 8. Retro / Y2K & Frutiger Aero

**Palette — chrome-aero:** `#00A3FF` `#7FE7FF` `#C8FACC` `#E8F9FF` · chrome ramp `#B8C0CC` → `#FFFFFF` → `#7A8699`

**Why it wins:** nostalgia for millennials/Gen-Z; optimistic and tactile against minimalist fatigue.

**Build — chrome text:**

```css
.chrome{
  background:linear-gradient(#FFF 0 40%, #7A8699 40% 50%, #B8C0CC 50% 60%, #FFF 60%);
  -webkit-background-clip:text; background-clip:text; color:transparent;
  text-shadow:0 1px 0 rgba(255,255,255,.6);
}
```

**Glossy button:** a top-half white-to-transparent highlight overlay + an inner shadow. Add bokeh/aurora backdrops, water droplets, bubbles, bevels, and `inset` shadows.

**Pitfall:** tips into kitsch fast — pick **ONE** Y2K signature (chrome type *or* glossy glass), not all at once.

**Reduced-motion:** mostly static; gate any floating-bubble animation.

---

## 9. Dark Craft + Light Craft (glow & bloom)

**Dark glow palette:** `#08080C` `#0F1117` · accent-glow `#6E56CF` `#22D3EE` · text `#E5E7EB`
**Light craft palette:** off-white `#FAF8F3` · `#F1ECE3` · ink `#1A1714` · accent `#B5651D` · soft shadow `rgba(40,30,20,.12)`

**Why it wins:** "glow on dark" is the premium-SaaS signal (Linear, Vercel). Light craft (warm off-whites, soft shadows, paper grain) reads as editorial/luxury.

**Build — glow:** layered `box-shadow`/`drop-shadow` in the accent hue + a blurred color orb behind the element.

**Build — bloom on bright UI:** duplicate the element, blur it heavily, set `mix-blend-mode:screen`, place it behind the original.

```css
.glow{ box-shadow:0 0 24px 2px #6E56CF, 0 0 80px 8px rgba(110,86,207,.4); }
```

**Ship both crafts from one token set — `light-dark()`:** rather than duplicating every color in a `prefers-color-scheme` media query, declare both values inline. `color-scheme: light dark` on `:root` opts the element in, so the tokens flip automatically with the OS preference (or any explicit `color-scheme` override). Baseline as of 2026.

```css
:root{
  color-scheme: light dark;
  --surface: light-dark(#FAF8F3, #0F1117);  /* warm off-white  ↔ blue-black */
  --ink:     light-dark(#1A1714, #E5E7EB);  /* near-black ink  ↔ soft grey  */
  --accent:  light-dark(#B5651D, #6E56CF);
}
body{ background:var(--surface); color:var(--ink); }
```

**Never use pure `#000`/`#FFF`:** tint darks toward blue/violet, lights toward warm; add grain to both.

**Pitfalls:** dark-mode contrast traps — verify text ≥4.5:1 against the *darkest mesh region*, not the average.

**Reduced-motion:** static glow is fine; do not pulse it.

---

## Apex tier: full-WebGL atmosphere

**Igloo Inc** (Awwwards Site of the Year 2025, Abeto × Bureaux) renders the *entire UI in WebGL* — SDF text with scramble glitches, procedurally grown ice crystals, VDB volume data compressed smaller than a typical image, camera drifts with **chromatic aberration** and **frost dissolves**.

**Reusable lesson:** chromatic aberration on transitions + procedural texture = signature atmosphere. Reserve this tier for hero moments. Never block content behind a heavy canvas, and **always ship an HTML fallback** for reduced-motion and low-power devices.

---

## Quick selector

| Brief mood | Direction | Signature move |
|---|---|---|
| Premium SaaS, alive | Aurora mesh (1) | `in oklch` gradient + shader (whatamesh / paper-shaders) + grain |
| Editorial, tactile | Grain mono (2) | static SVG grain + restrained type |
| Depth over vivid bg | Glass 2.0 (3) | backdrop-filter + specular edge |
| Bold, anti-corporate | Neo-brutalism (4) | hard offset shadows, no blur |
| Dense, confident | Maximalism (5) | layered blends on a strict grid |
| Unify messy imagery | Duotone (6) | grayscale + Multiply/Screen |
| Friendly, human | Organic (7) | gooey metaballs / border-radius morph |
| Nostalgic, optimistic | Y2K (8) | chrome `background-clip:text` |
| Premium glow / luxe paper | Dark/Light craft (9) | accent glow / warm off-white + grain |

## Accessibility close — protect the texture directions

Grain, glass, and duotone lean on effects that some users have asked their OS to tone down. Honor those signals or the "premium" texture becomes an unreadable barrier.

**`prefers-reduced-transparency`** — swap `backdrop-filter` glass for a solid, contrast-safe fill (protects direction 3, and any frosted grain/aurora overlays):

```css
@media (prefers-reduced-transparency: reduce){
  .glass{ background:#101318; backdrop-filter:none; -webkit-backdrop-filter:none; }
}
```

**`prefers-contrast: more`** — users requesting higher contrast need the texture to step back: drop grain opacity toward 0, thicken glass/duotone borders, and push text/background pairs well past 4.5:1 (aim 7:1). Pair it with `light-dark()` tokens so one high-contrast override reflows every surface:

```css
@media (prefers-contrast: more){
  :root{ --surface: light-dark(#FFFFFF, #000000); --ink: light-dark(#000000, #FFFFFF); }
  .grain::after{ opacity:0; }
  .glass{ background:#0B0D11; border-color:#FFF; }
}
```

Both media features are Baseline; treat them as siblings of `prefers-reduced-motion`, not optional polish.

---

**Default move on any of them:** author gradients `in oklch`, add the grain layer, tint pure black/white (or ship both via `light-dark()`), verify contrast ≥4.5:1, and gate every animation behind `prefers-reduced-motion` — plus `prefers-reduced-transparency` and `prefers-contrast` on the glass/grain/duotone directions.
