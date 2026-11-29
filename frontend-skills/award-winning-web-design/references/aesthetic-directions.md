# Aesthetic Directions Catalog

Pick ONE direction below as the spine of a build, then commit to its palette, type pairing, and signature element wholesale — half-applied directions read as generic. This file exists to give variety *beyond* the three looks the skill warns against (cream + high-contrast serif + terracotta; near-black + single acid accent; broadsheet hairline rules + zero radius). None of those three is repeated here. Every entry is concrete enough to build: named typefaces (with free swaps), 4–6 hex tokens, a layout concept, one signature move, a motion idea, and a "when to use." Mix at most two directions, and only if their palettes share a temperature.

---

## How to use this catalog

1. **Match the brief to a "when to use," not to taste.** Each direction names the product category it earns its keep on.
2. **Treat palettes as starting tokens, not law.** Keep 1 dominant hue + 2 accents; the *texture/material* build is the load-bearing part, not the exact hex.
3. **Pick exactly one signature element per page.** Award sites win on "one memorable idea executed flawlessly," not effect soup.
4. **Every motion idea ships with a reduced-motion fallback.** The pattern is always: full effect inside `(prefers-reduced-motion: no-preference)`, final/static state otherwise. In GSAP use `gsap.matchMedia()`; in CSS gate keyframes behind the media query.
5. **Free type swaps are listed** because most paid foundry faces (Dinamo, Klim, Pangram Pangram, Displaay) aren't licensable at generation time. Fontshare/Vercel faces are the credible stand-ins.
6. **GSAP is 100% free for commercial use** since April 2025 (post-Webflow acquisition) — SplitText, ScrollTrigger, MorphSVG, InertiaPlugin, and Flip are all free now, so reach for them without a licensing hedge.

Shared motion wiring used across many directions (Lenis + GSAP, wired correctly — one RAF loop, not two):

```js
import Lenis from 'lenis';
const lenis = new Lenis({ autoRaf: false }); // autoRaf:false — GSAP's ticker is the single RAF loop (default autoRaf:true would double it)
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000)); // GSAP seconds → Lenis ms
gsap.ticker.lagSmoothing(0);
// Disable smooth scroll entirely under reduced-motion:
if (matchMedia('(prefers-reduced-motion: reduce)').matches) lenis.destroy();
```

The universal reduced-motion safety net (place once, globally):

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .001ms !important;
    scroll-behavior: auto !important;
  }
}
```

Use `100svh` (not `100vh`) for full-height heroes so the mobile Safari toolbar doesn't clip them. Cap `devicePixelRatio` at 2 for any canvas. Never start content at `opacity:0` without a reduced-motion path that resets it to `1` — otherwise content vanishes for those users and for crawlers if JS fails.

For how to AUTHOR and INTERPOLATE the hex palettes below in modern CSS — OKLCH ramps, band-free `in oklch` gradients, `color-mix()` tint/shade tokens, `light-dark()` theming — see color-systems.md; color-texture-atmosphere.md covers the texture/grain/glass surface treatment.

---

## 1. Cosmic Aurora

- **Vibe:** organic, non-linear color fields drifting like northern lights behind frosted glass — premium SaaS "alive."
- **Palette:** `#0B0B1A` `#3B1E6E` `#6D28D9` `#2DD4BF` `#22D3EE` `#F0ABFC`
- **Type:** PP Neue Montreal (display + body) + Diatype Mono (labels). Free swap: **Satoshi** + **Geist Mono**.
- **Layout:** centered single-column hero, frosted content card floating over a full-bleed animated mesh; quiet bento below.
- **Signature element:** a turbulent (not looped) mesh gradient. **Default (CSS-only):** 3–5 stacked `radial-gradient`s on absolutely-positioned orbs, `filter:blur(60px)`, each scaled up rather than blurring 100vw — zero JS, zero dependency, degrades perfectly. Author the palette in OKLCH and interpolate the gradients `in oklch` to kill the 8-bit banding this direction is prone to (see color-systems.md for OKLCH authoring + `in oklch` interpolation). *Optional* WebGL upgrade with **whatamesh** (`npm i whatamesh`, ~10kb, Stripe MiniGl port — layered Simplex noise with in-shader blend modes) only if you need true turbulent motion: **vendor the file, it's unmaintained** (v0.2.0, ~2yr stale, no types).
- **Motion:** slow `background-position` drift, or one shader frame per `requestAnimationFrame`. Always layer **grain on top** (see Direction 3) to kill 8-bit banding.
- **AI/template tell:** evenly-spaced symmetric orbs with no grain reads as generated. Fix = asymmetric placement + grain + off-center focal weight.
- **Reduced-motion:** freeze on a hand-picked frame — `animation-play-state:paused`, or render exactly one shader frame and stop the RAF loop. A still mesh is still beautiful.
- **When to use:** developer tools, AI products, fintech dashboards — anywhere "modern infra" is the pitch.

```css
.orb { position:absolute; width:40vmax; aspect-ratio:1; border-radius:50%;
  filter:blur(60px); mix-blend-mode:screen; will-change:transform; }
.orb--a { background:#6D28D9; top:-10%; left:-5%; }
.orb--b { background:#2DD4BF; bottom:-15%; right:-10%; }
```

## 2. Liquid Glass

- **Vibe:** Apple-2025 "Liquid Glass" — translucent panes with specular edges floating over something vivid.
- **Palette:** bg `#0E1116`, glass `rgba(255,255,255,.08)`, border `rgba(255,255,255,.18)`, accents `#7C9CFF` `#B388FF` `#5EEAD4`.
- **Type:** ABC Diatype / **Geist** (UI) + a soft display like **Cabinet Grotesk**.
- **Layout:** layered z-stack — a mesh or photo backdrop, then glass nav/cards/modals; content reads through the blur.
- **Signature element:** the *specular edge* — a bright 1px gradient border catching "light," plus an inner highlight. Glass works ONLY when something interesting sits behind it.
- **Motion:** parallax the backdrop slowly under static glass; never animate the blur radius (re-rasterizes every frame, jank + battery).
- **Build:**

```css
.glass {
  background: rgba(255,255,255,.08);
  backdrop-filter: blur(16px) saturate(140%);
  border: 1px solid rgba(255,255,255,.18);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.30), 0 8px 40px rgba(0,0,0,.35);
  border-radius: 20px;
}
```

- **Pitfalls:** `backdrop-filter` is GPU-expensive — apply to *small, static* elements (nav, cards, modal), never many large moving panels. Text-on-glass routinely fails WCAG; add a semi-opaque scrim (`rgba(0,0,0,.35)`) behind the text and a faint grain so the surface isn't plasticky.
- **Reduced-motion:** glass itself is fine; just stop the backdrop parallax.
- **When to use:** OS-adjacent products, music/media apps, premium consumer dashboards.

## 3. Analog Film Grain

- **Vibe:** "we shot this on film" — tactile, physical, restrained editorial credibility (the Obys signature).
- **Palette:** `#111111` `#1C1B19` `#3A3733` `#8A8578` `#D8D2C4` + one acid accent `#D7FF3E`.
- **Type:** Reckless Neue or **PP Editorial New** (display) + Suisse Int'l / **Switzer** (body) + **DM Mono** (captions/indices).
- **Layout:** generous margins, a strict baseline grid, oversized quiet headlines; image-led with full-bleed plates.
- **Signature element:** a grain/noise overlay at 3–8% over every surface — the cheapest 80/20 win on almost any direction. It kills gradient banding and reads as "designed."
- **Motion:** mostly static; optional grain-on-scroll where a plane bows by scroll velocity in a vertex shader. Cap animated grain at ~24fps.

```css
.grain::after{
  content:""; position:absolute; inset:0; pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity:.06; mix-blend-mode:overlay;
}
```

`baseFrequency` controls grain size (0.6–0.9 = film grain, <0.2 = clouds); `numOctaves:3` is the sweet spot. For crisp speckle, layer the noise under a gradient and apply `filter:contrast(170%) brightness(1000%)` (the CSS-Tricks "grainy gradients" trick). Inline as a data-URI so there's no extra request.
- **Reduced-motion:** ship the static grain, drop any seed-swap flicker (it's a photosensitivity risk).
- **When to use:** studios, photographers, fashion, anything that wants "craft" over "tech."

## 4. Neo-Brutalist Pop

- **Vibe:** raw, confident, anti-corporate — thick borders, hard shadows, flat saturated color (the Gumroad lineage).
- **Palette:** `#000000` `#FFFFFF` `#FF5C00` `#3D5AFE` `#FFE600` `#00E5A0` (flat, no gradients).
- **Type:** **Space Grotesk** or **Archivo** display + system grotesk body; one high-contrast pairing only.
- **Layout:** tight underlying grid, oversized type bleeding off-screen, sticker elements with slight `rotate()`, zine energy.
- **Signature element:** hard offset shadows with zero blur + thick solid borders.

```css
.brutal { border:3px solid #000; box-shadow:6px 6px 0 #000;
  transition:transform .12s, box-shadow .12s; }
.brutal:hover { transform:translate(4px,4px); box-shadow:2px 2px 0 #000; }
```

- **Motion:** hover snaps the element *into* its shadow; keep translates short (≤6px). The style degrades gracefully because it's mostly static.
- **Reduced-motion:** drop the hover translate; the look survives intact.
- **Pitfalls:** A11y debt — bright-on-bright fails contrast. Keep body text black-on-white; reserve color for blocks, not paragraphs. "Ugly on purpose" still needs a tight grid under it.
- **Variant:** "Soft brutalism" (2026 evolution) = same hard shadows + rounded corners + pastel fills if pure brutalism is too aggressive.
- **When to use:** indie makers, creator tools, bold DTC brands, hackathon/launch energy.

## 5. Refined Maximalism

- **Vibe:** dense, layered, personality-forward — curated chaos held by a strict system (Liquid Death / Spotify-campaign energy).
- **Palette:** `#10002B` `#E0AAFF` `#FF6D00` `#00BBF9` `#F15BB5` `#FEE440`.
- **Type:** 2–3 contrasting faces — e.g. **Clash Display** (display) + **Satoshi** (body) + a mono for stickers/labels.
- **Layout:** z-stacked layers (texture + type + image + gradient), asymmetric broken grid, mixed `mix-blend-mode`, marquees, sticker collage.
- **Signature element:** a maximalist hero that drops to minimalist inner pages — the discipline is the trick.
- **Motion:** marquees, parallax, blend-mode reveals on scroll — but rasterize stacked blends where possible (filters tank perf).
- **Reduced-motion:** kill auto-marquees and parallax; the static composition carries it.
- **Discipline rule:** one tight color-token set + a strict baseline grid holds the chaos. Without a grid it's just noise.
- **When to use:** music, events, beverage/fashion campaigns, anything fighting template fatigue.

## 6. Duotone Editorial

- **Vibe:** bold two-color image treatment that unifies a messy photo library into one brand voice.
- **Palette:** red/navy `#0A1A3F` `#13265C` `#E63946` `#F1FAEE`; or money-lime `#1A1A1A` `#C6FF00`.
- **Type:** a tight grotesque everything (**Archivo** / Neue Haas), separated by size and weight.
- **Layout:** big duotoned plates, editorial captions in mono, generous negative space.
- **Signature element:** pure-CSS duotone via blend modes — grayscale the image, then a Multiply layer picks the dark hue and a Screen layer picks the light.

```css
.duo { position:relative; filter:grayscale(1) contrast(1.1); }
.duo::before { content:""; position:absolute; inset:0; background:#0A1A3F; mix-blend-mode:multiply; }
.duo::after  { content:""; position:absolute; inset:0; background:#E63946; mix-blend-mode:lighten; }
```

For precise control use SVG `feColorMatrix` / `feComponentTransfer` gradient-map instead.
- **Motion:** N/A by default; a low-cost flourish is animating the hue on scroll.
- **Reduced-motion:** static, nothing to gate.
- **Pitfall:** faces/skin tones can go ghoulish — preview real content before committing the hues.
- **When to use:** magazines, music labels, sports, political/campaign sites.

## 7. Organic Blob / Goo

- **Vibe:** human, friendly, soft — fluid shapes that break the rigid grid.
- **Palette:** `#FFF1E6` `#FFD6A5` `#FDB7B2` `#A0C4FF` `#BDB2FF`.
- **Type:** a rounded humanist sans like **Chillax** or **General Sans** + a soft serif for warmth.
- **Layout:** blobs as section dividers and image masks; copy nested inside organic shapes.
- **Signature element:** SVG metaballs that merge as they overlap, via a `goo` filter.

```html
<svg width="0" height="0"><filter id="goo">
  <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/>
  <feColorMatrix in="b" mode="matrix"
    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/>
</filter></svg>
```

Apply `filter:url(#goo)` to a container of circles. Cheap "breathing" blobs: animate an 8-value `border-radius` (`30% 70% 70% 30% / 30% 30% 70% 70%`). For morphing paths use **GSAP MorphSVG**.
- **Motion:** slow morph/breathe loops; keep displacement regions small (filter-heavy).
- **Reduced-motion:** pause the morph, show one nice blob frame.
- **When to use:** wellness, kids, creative/playful brands, health apps.

## 8. Frutiger Aero / Y2K Chrome

- **Vibe:** optimistic, glossy, nostalgic — water droplets, aurora skies, chrome type.
- **Palette:** `#00A3FF` `#7FE7FF` `#C8FACC` `#E8F9FF`, chrome ramp `#B8C0CC → #FFFFFF → #7A8699`.
- **Type:** a clean humanist sans (**Switzer**) so the decoration carries the era, not the letterforms.
- **Layout:** glossy buttons, bokeh/aurora backdrops, bubble and droplet motifs, bevels.
- **Signature element:** chrome text via stacked hard-stop gradient clipped to text + a rim shadow.

```css
.chrome { background:linear-gradient(#fff 0 40%, #7A8699 40% 50%, #cfd6df 50% 60%, #fff 60%);
  -webkit-background-clip:text; background-clip:text; color:transparent;
  text-shadow:0 1px 0 rgba(255,255,255,.6); }
```

- **Motion:** gentle floating bubbles; glossy highlight sweep on hover.
- **Reduced-motion:** freeze floating elements.
- **Pitfall:** tips into kitsch fast — pick ONE Y2K signature (chrome type *or* glossy glass), never all at once.
- **When to use:** nostalgia-driven consumer brands, music, Gen-Z/millennial products.

## 9. Dark Glow / Bloom

- **Vibe:** premium-SaaS "glow on dark" (Linear/Vercel) — emissive accents bleeding light onto a near-black tinted base.
- **Palette:** `#08080C` `#0F1117`, glow accents `#6E56CF` `#22D3EE`, text `#E5E7EB`.
- **Type:** **Geist** + Geist Mono, or Inter + a mono; tight tracking on headings.
- **Layout:** centered hero with a single glowing focal element, feature bento below, hairline dividers in `rgba(255,255,255,.08)`.
- **Signature element:** *bloom* — duplicate the bright element, blur it heavily, `mix-blend-mode:screen` behind the original; plus a blurred color orb behind CTAs.
- **Motion:** static glow reads premium; do **not** pulse it (looks like a notification).
- **Rule:** never pure `#000`/`#FFF`. Tint darks toward blue/violet, lights toward warm, and add grain to both.
- **Reduced-motion:** static glow is already the resting state — nothing to gate.
- **Pitfall:** verify text ≥4.5:1 against the *darkest* region of any glow, not the average.
- **When to use:** dev tools, infra, AI, crypto/fintech.

## 10. Warm Paper Luxury

- **Vibe:** editorial luxury on warm paper — soft shadows, fine serifs, museum calm. (Distinct from the banned cream/terracotta default: this is *warm-neutral with brass*, no terracotta, no high-contrast didone hero.)
- **Palette:** `#FAF8F3` `#EFE9DD` `#2B2A26` `#8C7B5A` (brass) `#3F5040` (deep moss).
- **Type:** **Signifier** or **Reckless** (body serif for long reads) + **Founders Grotesk** / **General Sans** (headings) — the *flipped* serif/sans roles that read as magazine.
- **Layout:** wide editorial measure, drop-cap openers, asymmetric image/text columns, footnote-style mono captions.
- **Signature element:** `text-box-trim` optical alignment + true small-caps and old-style numerals for mechanical polish.

```css
h1 { text-box: trim-both cap alphabetic; } /* removes half-leading; place-items:center lands first try */
p  { font-variant-numeric: oldstyle-nums; text-wrap: pretty; }
.deck { text-wrap: balance; }
```

- **Motion:** quiet line-mask reveals on scroll, nothing kinetic.
- **Reduced-motion:** reveal text immediately at final position.
- **When to use:** luxury goods, hospitality, long-form journalism, heritage brands.

## 11. Swiss Grid Systematic

- **Vibe:** International Typographic Style — relentless grid, flush-left rationality, color as data not decoration.
- **Palette:** `#FFFFFF` `#0A0A0A` `#D6D3CD` + one signal red `#E2231A` (or signal blue `#0033CC`).
- **Type:** **Neue Haas Grotesk** / **Helvetica Now**; free swap **Inter Tight** or **Söhne**-alike. One family, weight + size contrast only.
- **Layout:** a visible 12-column grid as a design feature; baseline-snapped type; everything flush-left.
- **Signature element:** the grid itself, exposed — column rules, index numbers (`01 / 02 / 03`), tabular figures.

```css
.grid { display:grid; grid-template-columns:repeat(12,1fr); gap:24px; }
.index { font-variant-numeric: tabular-nums; letter-spacing:.04em; }
```

- **Motion:** elements snap into grid cells with short staggered fades; no easing flourish.
- **Reduced-motion:** instant placement.
- **Expose grid params as tokens** (columns, ratio, density) so layouts regenerate systematically.
- **When to use:** design agencies, architecture, B2B where rigor is the brand, data-heavy sites.

## 12. Kinetic Type Lab

- **Vibe:** type *is* the interface — oversized variable-font headlines that react to scroll velocity and cursor (Obys/Exat).
- **Palette:** minimal so type carries identity: `#0B0B0B` `#FAFAFA` + one accent `#FF4D2E` (or black/white/gold).
- **Type:** a variable display face — **Clash Display** (variable) or **Fraunces** (variable, has `opsz`/`SOFT`) — + a neutral mono.
- **Layout:** full-bleed glyph compositions; each scroll detonates a fresh frame; horizontal sections optional.
- **Signature element:** scroll-velocity → `font-variation-settings`; the headline "leans" as you move.

```js
// map Lenis velocity to a weight axis
lenis.on('scroll', ({ velocity }) => {
  document.documentElement.style.setProperty('--wght', 200 + Math.min(Math.abs(velocity)*8, 600));
});
```
```css
h1 { font-variation-settings: 'wght' var(--wght, 300); letter-spacing:-.03em; line-height:.9; }
```

For per-char reveals use **GSAP SplitText** (`type:'chars,lines', mask:'lines'`, stagger `0.01–0.03`). SplitText preserves the source text for screen readers; still add an `aria-label` of the full string on the wrapper.
- **Reduced-motion:** inside `gsap.matchMedia('(prefers-reduced-motion: reduce)')` snap to final weight/position; never leave chars at `yPercent:120, opacity:0`.
- **Pitfall:** `font-variation-settings` does NOT inherit like `font-weight`; set it on the animated element. Animate headlines/short strings only — never paragraphs.
- **When to use:** type foundries, design studios, fashion lookbooks, agency homepages.

## 13. Bento Product Grid

- **Vibe:** Apple-keynote modular cards, each a self-contained interactive vignette (now table-stakes, so make it earn it).
- **Palette:** soft neutral base `#F5F5F7` `#FFFFFF` `#1D1D1F` + 2 product-accent hues per cell family.
- **Type:** **Inter** / **Geist** display + body; restrained.
- **Layout:** 4–8 cells, ONE dominant hero cell carrying the narrative, the rest equal-weight (the Linear ratio).
- **Signature element:** per-cell micro-state — hover-play muted video, magnetic button, a live chart — with *consistent radius and padding* so size variety reads as a system, not random boxes.

```css
.bento { display:grid; gap:16px; grid-template-columns:repeat(4,1fr); grid-auto-rows:200px; }
.bento .hero { grid-column:span 2; grid-row:span 2; }
.bento > * { border-radius:20px; padding:24px; }
```

- **Motion:** stagger cells in on scroll; pause cell videos via `IntersectionObserver` when off-screen.
- **Reduced-motion:** cells appear at rest; videos show poster frames, no autoplay.
- **Rule:** bento alone is generic — pair it with ONE bolder hero from another direction so the page has a memorable idea.
- **When to use:** product feature sections, SaaS landing pages, hardware specs.

## 14. Immersive WebGL Hero

- **Vibe:** the spectacle site — a full-screen real-time 3D scene navigated by scroll/cursor (Igloo, Montfort, Lusion).
- **Palette:** scene-driven; ground it in a tinted dark `#070A12` with one emissive hue so HTML overlays stay legible.
- **Type:** keep the DOM type layer strictly grid-aligned and minimal so heavy 3D reads as craft (the Lusion lockup rule).
- **Layout:** poster-image first paint → hydrate WebGL → scroll-scrub one hero scene by moving the *camera*, not swapping models.
- **Signature element:** chromatic aberration + a frost/grain dissolve on transitions makes any camera move feel expensive.
- **Stack:** Three.js (r171+ ships `WebGPURenderer` zero-config; **TSL** authors one shader → WGSL+GLSL). React → react-three-fiber + drei; Svelte → Threlte.
- **Motion:** scroll-scrubbed camera via ScrollTrigger `pin:true` + `scrub`; pointer drives shader uniforms (`uMouse`), written to refs, not React state.
- **Reduced-motion + capability gate:** ship the poster image and full HTML content; only init WebGL behind both `(prefers-reduced-motion: no-preference)` and a context check.

```js
const ok = matchMedia('(prefers-reduced-motion: no-preference)').matches
        && (window.WebGLRenderingContext || navigator.gpu);
if (ok) import('./scene.js').then(m => m.init()); // defer the 3D bundle
```

- **Perf floor:** KTX2/Basis textures, Draco/meshopt geometry, `renderer.compile` during the preloader, `frameloop="demand"` / paused RAF when off-screen, DPR capped at 2. Never a 30MB GLB on first paint; the hero text should be the LCP element.
- **When to use:** flagship brand sites, product launches, agency showcases — reserve for ONE signature moment, not the whole page.

## 15. Shader Image Distortion

- **Vibe:** liquid/RGB-split hover and displacement transitions on imagery (Aristide Benoist, Dorian Lods).
- **Palette:** neutral gallery base `#0D0D0D` `#F2F0EB` so the distortion is the event.
- **Type:** a clean grotesque + mono index; type stays still while images misbehave.
- **Layout:** an image grid or horizontal gallery; thumbnails as WebGL planes.
- **Signature element:** sample a noise/flow map by mouse UV in a fragment shader, scaling distortion by hover progress; `mix()` two textures by a GSAP-driven `progress` uniform for transitions.
- **Motion:** GSAP owns a single `uProgress`/`uHover` uniform per element. A persistent mouse-velocity flowmap in a ping-pong FBO (the OGL technique) gives trailing organic distortion.
- **Reduced-motion:** render the plain image; keep a real CSS `:hover`/`:focus` state as fallback. Hide on touch (`pointer:coarse`).
- **Perf:** clamp DPR, march/sample at half-res for fill-rate safety.
- **When to use:** photographer/portfolio galleries, fashion, product imagery.

## 16. Custom Cursor Cinema

- **Vibe:** a context-aware cursor that morphs (drag / view / arrow) and magnetic buttons that pull toward the pointer (Cuberto).
- **Palette:** any — this is a behavior layer over any visual direction; pair with Dark Glow or Analog Grain.
- **Type:** whatever the base direction uses; cursor labels in mono.
- **Layout:** unchanged; the cursor is the differentiator.
- **Signature element:** an inertial lerped cursor + magnetic targets.

```js
let cx=0, cy=0, tx=0, ty=0;
addEventListener('pointermove', e => { tx=e.clientX; ty=e.clientY; });
function raf(){ cx+=(tx-cx)*0.12; cy+=(ty-cy)*0.12;
  cursor.style.transform=`translate(${cx}px,${cy}px)`; requestAnimationFrame(raf); }
raf();
// magnetic: lerp element translate toward pointer on hover, reset on leave (gsap.quickTo is ideal)
```

Cuberto's open-source **Mouse Follower** (GSAP) gives `data-cursor-text` / `data-cursor-stick` states out of the box. Add velocity-based skew so fast flicks squash the cursor along travel.
- **Reduced-motion + touch:** hide the custom cursor entirely, restore the native one, keep all `:hover`/`:focus-visible` states working.
- **When to use:** agency sites, portfolios, interactive case studies. Never on transactional/checkout flows.

## 17. Brutalist Terminal / Engineering

- **Vibe:** "we didn't hire an agency to smooth this over" — mono type, dot grids, scramble text, faux-terminal. (Distinct from the banned acid-accent default: this is *grid-and-terminal texture*, multi-color status hues allowed, not a single vermilion pop on void.)
- **Palette:** `#0C0C0C` `#E8E8E8` dot-grid `#1A1A1A`, status hues `#3FB950` (ok) `#D29922` (warn) `#58A6FF` (info).
- **Type:** **Geist Mono** / **Departure Mono** / **JetBrains Mono** everything; tight tracking.
- **Layout:** 1px hairline borders, a dot-grid background, ASCII dividers, monospace tables, blinking-caret type-on.
- **Signature element:** text-scramble/decode on hover + a faux-terminal type-on with a blinking caret.

```css
.dotgrid { background-image:radial-gradient(#1A1A1A 1px, transparent 1px);
  background-size:24px 24px; }
.caret::after { content:'▋'; animation:blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity:0; } }
```

- **Motion:** scramble via GSAP **ScrambleText** (free since 2024); type-on with a stepped caret.
- **Reduced-motion:** show final decoded text immediately; stop the caret blink.
- **When to use:** dev tools, CLIs, AI/infra, security products, indie technical brands. Cheap to build, high perceived craft, excellent CWV.

## 18. Bayer Dither / 1-Bit Retro

- **Vibe:** ordered-dither, near-1-bit retro computing — crunchy, distinctive, near-free.
- **Palette:** monochrome pairs — `#0F0F0F`/`#E6E6E6`, or phosphor `#0A1A0A`/`#7CFFB2`, or amber `#1A0F00`/`#FFB000`.
- **Type:** **Departure Mono** or a pixel/bitmap display face + a clean mono body.
- **Layout:** stark two-tone blocks; dithered image plates and backgrounds.
- **Signature element:** a 4×4 Bayer threshold matrix compared against luminance, in a single GPU fragment pass (the Codrops technique), giving a 1-bit background or image treatment.
- **Motion:** animate the dither threshold or a scanline sweep on scroll.
- **Reduced-motion:** static dithered frame.
- **Pitfall:** keep type *off* the densest dither regions for legibility; dither the backdrop, not the text.
- **When to use:** retro-tech brands, music/labels, indie games, zines, anything anti-gloss.

## 19. Risograph / Print Texture

- **Vibe:** screen-printed zine — misregistered ink layers, limited spot colors, paper tooth.
- **Palette:** Riso spot inks `#FF48B0` (fluoro pink) `#0078BF` (blue) `#FFE800` (yellow) on `#F4F1E9` stock + `#1A1A1A`.
- **Type:** a chunky grotesque (**Clash Grotesk**) + a typewriter mono for captions.
- **Layout:** off-register overlapping color shapes, halftone fills, hand-placed collage.
- **Signature element:** intentional misregistration — duplicate a shape in two spot inks, offset 2–4px, `mix-blend-mode:multiply` so overlaps make a third color; add halftone via an SVG dot pattern.
- **Motion:** a subtle per-layer jitter on load (each ink settles into register); paper grain overlay.
- **Reduced-motion:** layers start in final register, no jitter.
- **When to use:** events, indie music, editorial, craft/maker brands, cultural institutions.

## 20. Claymorphism / Soft 3D

- **Vibe:** puffy, tactile, friendly 3D — inflated shapes with soft inner/outer shadows.
- **Palette:** pastel base `#EDE9FE` shapes `#C4B5FD` `#FBCFE8` `#A7F3D0` accents `#7C3AED`.
- **Type:** a rounded geometric (**Quicksand**, **General Sans**) + soft body.
- **Layout:** large rounded cards, floating clay icons, lots of breathing room.
- **Signature element:** the double-shadow clay surface (outer drop + two inset highlights).

```css
.clay { border-radius:32px; background:#C4B5FD;
  box-shadow: 16px 16px 32px rgba(124,58,237,.25),
              inset -6px -6px 12px rgba(91,33,182,.25),
              inset  6px  6px 12px rgba(255,255,255,.55); }
```

- **Motion:** gentle press-in on click (shadows invert); slow float bob on hero shapes.
- **Reduced-motion:** static; keep the press-in but instant.
- **Pitfall:** low contrast inherent — ensure text meets AA on the pastel fills.
- **When to use:** kids/education, wellness, casual apps, onboarding flows.

## 21. Aurora-on-Dark Banded Glow

- **Vibe:** the "Linear glow" — soft emerald/teal aurora ribbons banding across a dark hero (CSS-animation, not WebGL).
- **Palette:** `#06070A` `#0B1220`, aurora `#34D399` `#22D3EE` `#A78BFA`, text `#E5E7EB`.
- **Type:** **Geist** + mono; tight, technical.
- **Layout:** dark hero with banded light at the top edge; content scrolls up over it.
- **Signature element:** stacked `conic`/`linear` gradient bands with `filter:blur()` and `mask` fade, animated by slow `background-position`. Cheaper and more reliable than full WebGL aurora. Interpolate the bands `in oklch` so they don't band or skew hue in the first place (see color-systems.md for OKLCH authoring + `in oklch` interpolation); grain then only has to hide what's left.
- **Motion:** ~20s linear loop on `background-position`; grain on top to dither banding.
- **Reduced-motion:** `animation-play-state:paused` on a chosen frame.
- **When to use:** SaaS heroes where Cosmic Aurora's WebGL is overkill but you still want premium glow.

## 22. Scrollytelling Editorial

- **Vibe:** longform narrative choreographed to scroll — sticky media beside a scrolling text spine (The Goonies, Unseen "wrapped").
- **Palette:** editorial-neutral, story-driven; one accent for emphasis. E.g. `#111827` `#F9FAFB` `#9CA3AF` + `#F59E0B`.
- **Type:** a serif body for reading (**Source Serif**, **Newsreader**) + grotesque headings + mono datelines.
- **Layout:** two columns — a `position:sticky` media column pinned beside a scrolling text spine; chaptered sections.
- **Signature element:** pure-CSS sticky pinning + scroll-driven reveals via native `animation-timeline: view()` (Chrome/Edge stable; Safari needs the polyfill).

```css
.media { position: sticky; top: 12svh; }
.step  { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35%; }
@keyframes rise { from { opacity:0; transform:translateY(2rem); } to { opacity:1; transform:none; } }
```

Reach for GSAP ScrollTrigger only when you need scrubbed multi-step sequencing.
- **Reduced-motion:** the `@media reduce` reset above neutralizes the keyframes; sticky + content remain fully readable.
- **When to use:** annual reports, case studies, data journalism, product stories, "year in review."

## 23. Horizontal Scroll Track

- **Vibe:** the whole site moves sideways like a physical print manual (Patrick Heng, Five Years of -99).
- **Palette:** any; works well with Analog Grain or Swiss Grid.
- **Type:** oversized display + mono index that counts sections.
- **Layout:** a pinned track; vertical wheel maps to horizontal `x`; cards reveal as they cross the viewport.
- **Signature element:** GSAP `pin` + `containerAnimation` so inner animations fire as cards cross horizontally; sync any shader scroll-offset to the *same* Lenis/ScrollTrigger virtual position so DOM and GL never desync.

```js
const track = document.querySelector('.track');
gsap.to(track, {
  x: () => -(track.scrollWidth - innerWidth), ease:'none',
  scrollTrigger: { trigger:'.track-wrap', pin:true, scrub:1,
    end: () => '+=' + (track.scrollWidth - innerWidth) }
});
```

- **Reduced-motion:** fall back to native vertical stacking (don't scroll-jack); provide visible scroll affordance.
- **Pitfall:** horizontal scroll-jacking is hostile on trackpads if over-eased — keep `scrub` low and never trap focus.
- **When to use:** portfolios, lookbooks, timelines, product manuals.

## 24. Spatial WebGL World

- **Vibe:** the site is a navigable *space*, not pages — explore a 3D world; UI rendered inside the WebGL context (Bruno Simon, Messenger, Active Theory Hydra).
- **Palette:** art-directed *illustrated* 3D (warmer, more ownable, lighter than photoreal PBR) — e.g. low-poly sky `#BFE3FF` ground `#A8D08D` accents `#FF8A5B` `#5B5BFF`.
- **Type:** MSDF/SDF text rendered in-scene so it shares the camera, lighting, and post-processing (avoids the "floating HTML over canvas" tell). Mirror it in DOM for SEO/screen readers.
- **Layout:** spatial navigation (drive/walk/fly) replaces scroll; sections are places.
- **Signature element:** input rebuilt inside 3D — clicks/scroll/keyboard/gamepad drive a physics toy (Three.js + Cannon/Rapier). Compose many cheap instanced systems (grass, butterflies, embers) so the world feels alive without one expensive sim.
- **Motion:** physics-driven; `InstancedMesh` for repeated geometry; demand-render when idle.
- **Reduced-motion + low-power:** ship a flat HTML site map / content fallback; this tier must never block content behind a heavy canvas. Prove heavy can be light (sub-3MB, mobile-capable) via Blender low-poly + tight budgets.
- **When to use:** flagship portfolios, playful brand experiences, campaign microsites where charm beats convention.

---

## Cross-cutting finishers (apply to any direction)

- **Page transitions for premium continuity:** native cross-document **View Transitions** (`@view-transition { navigation: auto; }` + `view-transition-name` on shared elements) for MPA app-like routing with zero framework; Astro's `<ClientRouter />` adds it as pure progressive enhancement. For a persistent WebGL canvas across routes, use barba.js-style `sync:true` dual-container choreography so the scene never reloads. GSAP **Flip** does shared-element moves (a nav link physically *becomes* the next page's title).
- **Loading as choreography:** the preloader is part of the show (a real counter from `THREE.LoadingManager.onProgress`, never a fake fixed-duration bar). GPU-upload textures and `renderer.compile` shaders during preload so nothing hitches mid-experience.
- **Scroll-state without JS:** replace "is it stuck / snapped / scrollable" scroll listeners with `@container scroll-state()` queries (sticky-header shadow only when truly stuck; auto-hide nav on scroll-down) — removes main-thread work.
- **Sound (opt-in only):** subtle UI audio adds polish; gate behind a user gesture, never autoplay, always ship a mute control. For audio-reactive visuals, drive shader uniforms from an `AnalyserNode` FFT (`getByteFrequencyData`).
- **Velocity skew (universal "speed warp"):** `ScrollTrigger.onUpdate → self.getVelocity()` → clamp → `quickSetter('skewY')`, tween back to 0 when scrolling stops.

## Type mechanics every direction inherits

- Fluid scale via `clamp(MIN, rem + vw, MAX)` (Utopia method). **Never** bare `vw` for `font-size` — keep the `rem` term so browser zoom works (WCAG 1.4.4). Cap MAX so hero type doesn't overflow on 4K.

```css
:root {
  --step-0: clamp(1rem, 0.86rem + 0.71vw, 1.25rem);   /* body */
  --step-6: clamp(3.58rem, 1.1rem + 12.4vw, 9.5rem);  /* hero */
}
```

- `text-wrap: balance` on headings (≤6 lines), `text-wrap: pretty` on body. `font-optical-sizing: auto` for `opsz` faces. `font-variant-numeric: tabular-nums` for data, `oldstyle-nums` for prose.
- Self-host `woff2`, `font-display: swap` (or `optional` for body), preload only the one hero face, prefer one variable font over six static weights, set metric-matched fallbacks (`size-adjust`/`ascent-override`) to protect CLS. In Next.js use `next/font`.

## Performance + a11y floor (non-negotiable across all directions)

- Targets: **LCP < 2.5s, INP < 200ms, CLS < 0.1.** Lazy-init any canvas after first paint; defer 3D via dynamic `import()`; throttle pointer-driven uniform writes to refs (never re-render per `mousemove`).
- `loading="lazy"` + `decoding="async"` on below-fold images; `<video>` `preload="metadata" playsinline muted`, paused off-screen via `IntersectionObserver`; serve AVIF/WebP with sized `srcset`.
- Visible focus always: `:focus-visible` ring, never bare `outline:none`. Give every interactive WebGL hotspot a real focusable DOM proxy; provide skip-links past canvas heroes. Mark decorative duplicate/clone nodes `aria-hidden="true"`.
- Every kinetic effect has a `prefers-reduced-motion: reduce` branch delivering final content (no looping autoplay, no scroll-jacking, no stuck `opacity:0`). In GSAP, register scroll/cursor tweens only inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)', …)`.
