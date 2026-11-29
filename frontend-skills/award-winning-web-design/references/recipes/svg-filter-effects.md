# Recipe — SVG filter effects: gooey merge + turbulence displacement (native, no WebGL)

**What this builds:** two award-recurring liquid primitives that are pure inline SVG `<filter>` — no canvas, no WebGL, no JS library. (1) **Gooey / metaball merge** — sibling shapes bleed into each other and pinch off like mercury (gooey nav, morphing dot indicator, blob cursor trail). (2) **Liquid displacement** — `feTurbulence` fractal noise warps an image, text, or `foreignObject` into a rippling/heat-haze surface, optionally animated by nudging one attribute on a tiny rAF. **When to use:** you want a *liquid* texture on a handful of elements and reaching for a shader (WebGL/`ogl`) would be the heaviest tool that wins. SVG filters are Baseline Widely available, run on the browser's own compositor, and degrade to a clean static frame — so this is the *first* thing to try before `hero-lenis-gsap-webgl.md`. Reach for the shader route only when the effect needs per-pixel lighting, refraction, or full-viewport GPU load that a main-thread filter can't carry.

> **Cross-links:** the WebGL/shader path to liquid (displacement driven by a GLSL noise field, full-screen) is `hero-lenis-gsap-webgl.md` / `r3f-hero-scene.md` — use it only when this can't. Motion that animates `baseFrequency`/`scale` still obeys the easing + reduced-motion discipline in `motion-easing-and-timing.md` and the reduced-motion gate in `craft-and-performance.md`. Do not lift a real site's blob nav — mine the mechanism, invent your own shapes and palette (`anti-slop.md`). This recipe is the full treatment of the gooey/liquid filters — it supersedes the brief gooey snippet in `color-texture-atmosphere.md`; prefer this one.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap ids, colors, frequencies, and copy for the brief.

---

## 1. Gooey / metaball merge — `feGaussianBlur` → `feColorMatrix` alpha contrast

The whole trick is two stacked primitives: **blur** the group so neighbouring shapes' soft edges overlap, then run an **alpha-contrast `feColorMatrix`** that snaps the blurred alpha channel back to hard — anywhere the blurred alpha crosses a threshold becomes opaque, everything below vanishes. Two blobs whose blurs touch fuse into one; as they separate, the neck thins and pinches. The filter lives once in the DOM; you apply it with `filter: url(#goo)` on the **parent** whose children should merge.

```html
<!-- The filter definition. Drop once anywhere in the document (0×0 svg, visually hidden). -->
<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
  <defs>
    <!-- x/y/width/height MUST be widened or the blur clips at the element box (see Gotchas). -->
    <filter id="goo" x="-20%" y="-20%" width="140%" height="140%"
            color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="⟨8⟩" result="blur"/>
      <!-- The alpha-contrast matrix: keep RGB, then on alpha multiply by ⟨19⟩ and
           subtract ⟨9⟩ → steep step. Higher multiplier = tighter, glossier neck. -->
      <feColorMatrix in="blur" type="matrix"
        values="1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                0 0 0 19 -9" result="goo"/>
      <!-- Optional: composite the crisp originals back on top so text/icons stay sharp
           while only the blobby background fuses. Drop this line for a fully-liquid look. -->
      <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
    </filter>
  </defs>
</svg>

<!-- The merging group. filter on the PARENT; children just need to overlap when blurred. -->
<nav class="goo-nav" aria-label="⟨Primary⟩">
  <a href="⟨#⟩" class="goo-nav__item">⟨Work⟩</a>
  <a href="⟨#⟩" class="goo-nav__item">⟨Studio⟩</a>
  <a href="⟨#⟩" class="goo-nav__item">⟨Contact⟩</a>
</nav>
```

```css
.goo-nav {
  filter: url(#goo);            /* the merge happens here, on the container */
  display: flex;
  gap: ⟨-6px⟩;                  /* NEGATIVE/tight gap → items overlap enough to fuse */
  isolation: isolate;
}
.goo-nav__item {
  background: ⟨#3a2f6b⟩;        /* invent your own — avoid the anti-slop.md blocklist */
  color: #fff;
  padding: .75rem 1.5rem;
  border-radius: 999px;
}
/* Focus ring must sit ABOVE the filter, or the blur eats it. Ring an inner span,
   or re-assert outline on :focus-visible which the browser paints post-filter. */
.goo-nav__item:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
```

**The matrix, decoded.** `feColorMatrix type="matrix"` is a 4×5 grid; the **last row is the alpha output**. `0 0 0 19 -9` means `outAlpha = 19·inAlpha − 9`: pixels with alpha above ~0.47 saturate to 1, the rest clamp to 0 — a hard step out of the soft blur. Raise the multiplier (`19`→`24`) and the bias magnitude together for a tighter pinch; lower them for a softer, jellier merge. `stdDeviation` sets how far apart shapes can be and still fuse.

---

## 2. Liquid displacement — `feTurbulence` → `feDisplacementMap`

`feTurbulence` generates a procedural noise image; `feDisplacementMap` uses that noise's channels to shove each pixel of the source sideways/up by `scale`. Point it at an `<image>`, live text, or a `foreignObject` and the surface ripples like water or heat-haze. **Static** it already reads as intentional; add a *tiny* rAF that walks `baseFrequency` or `scale` and it flows.

```html
<figure class="ripple">
  <svg viewBox="0 0 ⟨1200⟩ ⟨800⟩" xmlns="http://www.w3.org/2000/svg"
       preserveAspectRatio="xMidYMid slice" role="img" aria-label="⟨describe the image⟩">
    <defs>
      <filter id="ripple-f" x="-20%" y="-20%" width="140%" height="140%"
              color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="⟨0.012 0.02⟩"
                      numOctaves="2" seed="⟨7⟩" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise"
                           scale="⟨26⟩" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>
    <!-- Inline the artwork as a data-URI so the template renders fully offline. -->
    <image href="data:image/⟨...⟩" width="⟨1200⟩" height="⟨800⟩"
           filter="url(#ripple-f)"/>
  </svg>
</figure>
```

```js
// ONE element only — feDisplacementMap is main-thread; scope it, never a whole gallery.
// Animate baseFrequency (a subtle "current") — cheaper visually than scrubbing scale.
const turb = document.querySelector('#ripple-f feTurbulence');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const baseX = 0.012;   // the static base freq — freeze here for reduced motion

let raf;
function flow(t) {
  const fx = baseX + Math.sin(t / 3200) * 0.004;   // gentle drift around the base freq
  turb.setAttribute('baseFrequency', `${fx.toFixed(4)} 0.02`);
  raf = requestAnimationFrame(flow);
}
// Only animate when motion is allowed AND the element is on screen (IntersectionObserver
// recommended for real pages). Reduced motion → never start the loop; static frame stays.
if (!reduce.matches) raf = requestAnimationFrame(flow);
reduce.addEventListener('change', e => {
  if (e.matches) { cancelAnimationFrame(raf); turb.setAttribute('baseFrequency', `${baseX} 0.02`); }
  else raf = requestAnimationFrame(flow);
});
```

**Hover-only variant (no rAF):** transition `scale` via a values swap on pointer-enter — set `scale="0"` at rest and bump it on hover by toggling a class that points the `<image>` at a stronger filter, or animate with `<animate attributeName="scale" .../>` gated the only ways SMIL can be gated (§3: author-time emit, or `pauseAnimations()`). A hover pulse costs nothing when idle and sidesteps the always-on main-thread cost.

---

## 3. Reduced-motion + no-JS fallback (non-negotiable)

The filters are **static by default** — that is the fallback, and it's a real design, not a broken state.

- **No JS at all:** both effects render fully from markup+CSS. The gooey nav merges; the displacement shows a frozen rippled frame. The rAF in §2 only *adds* drift on top of an already-correct static image. Ship the static frame first, layer motion second.
- **`prefers-reduced-motion: reduce`:** never start (or immediately cancel) the §2 rAF and hold `baseFrequency`/`scale` at their base value — the frozen warp still reads as intentional. The §1 gooey merge is *not* motion (it's a static shape fusion) so it may stay, but if you animate blob positions, gate that with `@media (prefers-reduced-motion: no-preference)`.
- **If you use SMIL `<animate>` instead of rAF**, SMIL does not consult `prefers-reduced-motion` on its own and there is no markup-only way to gate it — use one of the two mechanisms below (author-time emit, or `pauseAnimations()`). Do *not* reach for a CSS media query around the filter: that only drops the filter declaration, and it does nothing at all when the filter is applied as a presentation attribute (`filter="url(#…)"`), as §2 does.

CSS `animation-play-state: paused` does **NOT** stop SMIL (`<animate>`/`<animateTransform>`) — that property only governs CSS `@keyframes`, so applying it to SMIL is false coverage: the animation keeps running under reduced motion. And there is **no markup-only gate either**: SMIL animation elements have no `media` attribute in any shipping engine (SVG conditional processing is `requiredExtensions`/`systemLanguage`), so a `media="(prefers-reduced-motion: …)"` on `<animate>` is silently ignored and the animation runs anyway. Two things actually work — pick one:

```html
<!-- (a) Author gate: ship the element WITHOUT the <animate>, at its static value, and
     only inject the animation when motion is allowed. Reduced motion → static frame. -->
<feDisplacementMap id="⟨ripple-dm⟩" in="SourceGraphic" in2="noise" scale="0"
                   xChannelSelector="R" yChannelSelector="G"></feDisplacementMap>
```

```js
// (a) continued — emit the SMIL element only under no-preference.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const a = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
  a.setAttribute('attributeName', 'scale');
  a.setAttribute('values', '0;⟨26⟩;0');
  a.setAttribute('dur', '⟨6s⟩');
  a.setAttribute('repeatCount', 'indefinite');
  document.getElementById('⟨ripple-dm⟩').appendChild(a);
}
```

```js
// (b) Runtime kill-switch — SMIL responds to pauseAnimations(), CSS never does.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('svg').forEach(s => s.pauseAnimations());  // freezes at CURRENT time
}
```

Three caveats on (b), which is why (a) is the better default: it freezes at the SVG's *current* animation time, not at `t=0` — run it before paint or the effect lands mid-warp; it pauses **every** SMIL animation in that `<svg>`, decorative or not; and it fires once, so flipping the OS flag later won't re-evaluate it. Add a `change` listener (as the §2 rAF path does) if you want it live.

---

## 4. Gotchas (each one has bitten a real build)

- **Filter region clips by default.** A `<filter>` renders into a box `-10% -10% 120% 120%` around the element — a blur or a `scale=26` displacement spills past that and gets **hard-cropped** with a visible straight edge. Always set `x="-20%" y="-20%" width="140%" height="140%"` (wider for big blur/scale). This is the #1 "why is my goo/ripple cut off" bug.
- **`feDisplacementMap` is main-thread — scope it to ONE element.** It is not GPU-composited the way a plain blur can be; running it on a grid of images tanks INP on mid-tier hardware. One hero, one nav — never a gallery. If you need it everywhere, that's the signal to switch to the shader route (`hero-lenis-gsap-webgl.md`), which is what WebGL is *for*.
- **Safari seeds `feTurbulence` differently.** The exact noise pattern (and thus where the ripple crests land) differs between Chromium/Firefox and WebKit even with the same `seed` — historically WebKit has had `fractalNoise`/tiling quirks. Design so *any* plausible noise field looks right; never rely on a pixel-exact match or align other elements to specific crests. Verify in Safari, don't hardcode against one engine's output.
- **Filtered text loses subpixel antialiasing → display-size only.** Any text passing through an SVG filter is rasterized and drops the crisp subpixel AA, so body copy turns fuzzy and harder to read. Only filter **large display type / headings**, and keep real, unfiltered, accessible text in the DOM underneath (the filtered layer is decoration). Same caution for the gooey `feComposite atop` trick — composite the sharp original back if the label must stay legible.
- **Set `color-interpolation-filters="sRGB"` explicitly.** The spec default is `linearRGB`, which makes gooey edges and displaced colors look muddy/washed and differ across browsers. `sRGB` gives the punchy, predictable result you designed — put it on every `<filter>`.
- **Give the def-only `<svg>` `aria-hidden` and zero size.** A `<svg width="0" height="0">` holding just `<defs>` must be `aria-hidden="true"` and `focusable="false"` so AT and tab order ignore it; `position:absolute` keeps it out of layout. The visible element keeps its own accessible name (`<image role="img" aria-label>`, real `<a>` text in the nav).

---

## 5. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Static frame is the real design** — kill JS entirely: the gooey nav still merges and the displacement still reads as an intentional frozen warp; nothing depends on the rAF.
- [ ] **Reduced-motion verified by flipping the OS flag live** — the rAF never starts (or cancels) and `baseFrequency`/`scale` hold at base; any SMIL is gated at author time (§3a) or frozen with `pauseAnimations()` (§3b). `animation-play-state` is **not** coverage for SMIL.
- [ ] **Filter region widened** — `x="-20%" y="-20%" width="140%" height="140%"` (more for big `stdDeviation`/`scale`); no hard-cropped straight edge on the goo or the ripple.
- [ ] **`feDisplacementMap` scoped to ONE element** — one hero or one nav, ideally IntersectionObserver-gated; if you need it across a grid, switch to `hero-lenis-gsap-webgl.md`.
- [ ] **Accessibility survives the filter** — `color-interpolation-filters="sRGB"` on every `<filter>`; focus rings paint above the blur; only display type is filtered, with real unfiltered text in the DOM; def-only `<svg>` is `aria-hidden`/`focusable="false"`.
- [ ] **No fabricated support claims** — SVG filter and SMIL behavior confirmed on caniuse / MDN Baseline at write time (Baseline states are Limited / Newly available / Widely available — no invented ones); Safari's `feTurbulence` output verified by eye, not assumed. Then run the full `craft-and-performance.md` pre-ship checklist.
