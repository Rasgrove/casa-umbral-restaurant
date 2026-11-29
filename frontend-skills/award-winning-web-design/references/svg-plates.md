# SVG Plates — procedural imagery that stands in for photography

A **plate** is a figure-scale drawing, built from inline SVG (plus CSS gradients and blend layers), that occupies the slot a photograph would occupy. It is the single most-used technique in `templates/` and until now it was taught nowhere.

Plates exist because the template contract forbids external images: one self-contained `index.html`, all CSS/JS inline, zero CDN JS, **zero external images** — imagery must be inline SVG, CSS, canvas, or a data-URI. A plate is what you build when that rule meets a brief that needs a hero, a portfolio grid, or a product shot.

**How much of the library this is** (derived 2026-07-27 by counting `templates/*/index.html`; re-derive, don't trust the number):

| measure | value | how derived |
|---|---|---|
| templates in the library | 52 | `ls -d templates/*/` |
| templates containing any inline SVG | 50 | only `consultancy-swiss` and `law-firm-authority` carry none — they stand entirely on CSS blocks and type |
| templates with ≥1 plate-scale drawing | 37 | largest `viewBox` width ≥ 300 units (i.e. beyond icon scale) |
| distinct plates of ≥10 drawing primitives | 85, across 30 templates | count of `rect\|circle\|ellipse\|line\|polyline\|polygon\|path\|text` inside one `<svg>` |

So the honest claim is: **roughly three quarters of the library draws its own imagery, and the plate is the house answer to "we have no photography."**

> This doc teaches mechanisms lifted from real template files, with file + line citations. Where the library does *not* do something, it says so rather than inventing an idealized system.

---

## 1. The contract a plate has to satisfy

Before any of the families below, every plate in the library holds to the same five rules. They are the reason plates read as designed rather than as clip-art.

1. **It fills a designed slot, not an arbitrary box.** The plate's `viewBox` aspect is chosen from the grid slot it sits in (§2), never left to whatever the drawing happened to need.
2. **It is painted from the page's own tokens**, not from hardcoded hexes that drift from the palette (§3). Recolouring is what lets one drawing serve a whole configurator or a whole product line.
3. **It is drawn at drafting-plausible scale.** Sizes inside the drawing are consistent with each other, so a viewer who knows the subject isn't jarred. `architecture-minimal` goes as far as shipping a scale bar and a sheet annotation in the drawing (`index.html:454-463` — `01 · SOUTH ELEVATION — 1:200`, with a 300-unit bar labelled `0 … 20 M`); the second plate uses a 240-unit bar labelled `0 … 15 M` at `1:250`. Whether or not you ship a scale bar, keep the internal proportions honest.
4. **It carries the right accessible role** — meaningful or decorative, never both, never neither (§5).
5. **It costs almost nothing.** Median plate in this library: **14 primitives, ~1.7 KB of markup** (§7).

---

## 2. The four families in real use

### 2.1 Architectural elevation / section line drawings

Flat orthographic drawings — elevation, section, plan — with hairline strokes, one filled ground plane, tonal blocks, scale figures, and drafting annotation. The aesthetic borrows credibility from the drawing convention itself.

Canonical: **`templates/architecture-minimal/index.html`** (6 plates), **`construction-industrial`**, **`manufacturer-spec-catalog`**, **`stay-direct-booking`**.

The mechanism that makes it work is that **the SVG carries almost no styling of its own** — geometry lives in the markup, appearance lives in one CSS block that styles the SVG's children by class:

```css
/* templates/architecture-minimal/index.html:194-203 */
.plate .ln{ stroke:var(--ink); stroke-width:1.5; fill:none; stroke-opacity:.55 }
.plate .ln--soft{ stroke-opacity:.22 }
.plate .fig{ stroke:var(--ink); stroke-width:4; stroke-linecap:round; stroke-opacity:.85 }
.plate .head{ fill:var(--ink); fill-opacity:.85 }
.plate .shadow{ fill:var(--ink); fill-opacity:.055 }
.plate text{ font-family:var(--mono); font-size:17px; letter-spacing:.14em;
             fill:var(--ink); fill-opacity:.5 }
```

Every one of the 6 plates is then just geometry plus those five class names, so retuning `--ink` or the stroke weight restyles all six at once.

**Fill and outline are separate nodes.** Because `.plate .ln` sets `fill:none`, a filled-*and*-outlined shape is drawn twice:

```html
<!-- architecture-minimal/index.html:427-428 — roof slab: filled body, then its outline -->
<rect x="260" y="380" width="1080" height="26" fill="var(--g5)"/>
<rect class="ln" x="260" y="380" width="1080" height="26"/>
```

**Tonal blocks come from ONE grey.** The five plate tints are `color-mix()` derivations of a single warm grey, so the drawing can never fall out of palette:

```css
/* architecture-minimal/index.html:23-30 */
--grey:#8B8271;                                    /* THE warm grey */
--g1:color-mix(in oklch, var(--grey) 20%, var(--paper));
--g2:color-mix(in oklch, var(--grey) 45%, var(--paper));
--g3:color-mix(in oklch, var(--grey) 75%, var(--paper));
--g4:var(--grey);
--g5:color-mix(in oklch, var(--grey) 55%, var(--ink));
```

**Drafting notation is where `stroke-dasharray` actually gets used** in this library — as *meaning*, not motion: a dashed outline marks a new insertion into an existing building (`architecture-minimal:671`, `stroke-dasharray="7 7"` around a new door), and dashed leaders carry dimension lines (`construction-industrial:652,659,664`, with `H = 46.5 m` / `R = 58.0 m` text). See §4 for what the library does *not* do with dasharray.

### 2.2 Duotone photographic stand-ins

A grayscale drawing of a *photographic* subject — a portrait, a figure under a spotlight, a landscape — pushed to full tonal range and then mapped onto two brand hues. This is how the library gets "photography" without photographs.

Canonical: **`templates/photo-duotone/index.html`** (the whole template is built on it), **`real-estate-editorial`**, **`photographer-portfolio`**.

**Correction to a common assumption: the library's duotone is done with CSS blend layers, not `feColorMatrix`.** Across all 52 templates, `feColorMatrix` appears in exactly four files (`jewelry-dark-luxe`, `photographer-portfolio`, `portfolio-analog-grain`, `wellness-organic`) and `feComponentTransfer` in exactly one — and in `photographer-portfolio` they are used for a **grain filter**, not for a duotone map:

```html
<!-- templates/photographer-portfolio/index.html:373-377 — zero-size shared defs library -->
<svg width="0" height="0" aria-hidden="true" style="position:absolute" focusable="false">
  <defs>
    <filter id="grain-soft">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.08"/></feComponentTransfer>
      <feComposite operator="over" in2="SourceGraphic"/>
    </filter>
  </defs>
</svg>
```

That zero-size `<svg>` at the top of `<body>` is itself a reusable pattern: **one filter defined once, referenced by every plate on the page** (`filter="url(#grain-soft)"` at lines 453, 480, 509, 535, 565, 588, 615, 646 …). If you need a filter in more than one plate, hoist it here instead of repeating `<defs>`.

The actual duotone map is CSS:

```css
/* templates/photo-duotone/index.html:112-134 */
.duo{
  position:relative; overflow:hidden; isolation:isolate;
  background:var(--duo-dark);
  transition:--duo-dark .55s var(--ease), --duo-light .55s var(--ease);
}
.duo > svg{
  width:100%; height:100%; display:block;
  /* push real blacks + whites so the two-tone map has full tonal range */
  filter:grayscale(1) contrast(1.6) brightness(1.06);
  transition:transform .8s var(--ease), filter .55s var(--ease);
}
.duo::before,.duo::after{ content:""; position:absolute; inset:0; pointer-events:none; z-index:2 }
.duo::before{ background:var(--duo-dark);  mix-blend-mode:screen }
.duo::after { background:var(--duo-light); mix-blend-mode:multiply }
```

Three details carry the whole effect:

- **`isolation:isolate` on the wrapper.** Without it the blend layers composite against whatever is behind the plate on the page, and the duotone changes meaning per section. This is the single most common way a hand-rolled duotone goes wrong.
- **`grayscale(1) contrast(1.6)` first.** A two-colour map only looks like a duotone if the source uses the full 0-255 range. Drawings default to mid-greys; you have to push them.
- **The grayscale source is itself a drawing**, hand-built from a few gradients and ~8 shapes — `photo-duotone`'s hero portrait is a background gradient, a shoulders path, a neck rect, a head ellipse on a radial "skin" gradient, a hair path, a rim-light path, two eye ellipses and a lip path (`index.html:450-479`). That is the entire "photograph."

A cheaper third variant, used by `real-estate-editorial`, skips the wrapper entirely and puts a **single blend rect inside the SVG**:

```html
<!-- real-estate-editorial/index.html:502 — last node in the plate -->
<rect class="duo duo-warm" width="800" height="1000" fill="#a8482b" opacity="0"
      style="mix-blend-mode:color"/>
```

`mix-blend-mode:color` keeps the drawing's luminance and replaces its hue — so fading that rect from `opacity:0` to `1` re-tints the whole plate without touching any other node (§4).

Cross-reference: [`color-texture-atmosphere.md`](./color-texture-atmosphere.md) **§6. Duotone** gives the palette pairs and the `feColorMatrix`/`feComponentTransfer` gradient-map alternative for when you need precise control over the mapping curve.

### 2.3 Product / object illustration painted from custom properties

A single manufactured object drawn once, then repainted per variant. This is the family with the highest reuse-to-effort ratio in the library.

Canonical: **`templates/automotive-sleek/index.html`** (car silhouette + live configurator), **`coffee-roaster-craft`** (one bag drawing, four products).

`coffee-roaster-craft` is the purest demonstration: the `.bag` markup at `index.html:811-824` and at `854-867` is **byte-identical** — same 12 primitives in 1.6 KB, same path data, same `EMBERLINE` label — and differs only in the `aria-label` and one inline custom property (verified by diffing the two blocks with those two strings masked):

```html
<!-- coffee-roaster-craft/index.html:811 and :854 — same drawing, two products -->
<svg class="bag" viewBox="0 0 200 250" role="img"
     aria-label="Kraft coffee bag with a slate-blue label band for Kite Line"
     style="--acc:#56707F">
  …
  <rect x="54" y="94" width="92" height="16" fill="var(--acc)"/>
  …
</svg>
```

Four products, four `--acc` values (`#56707F`, `#A8402A`, `#5F6F44`, `#33261A`), one drawing. Adding a fifth roast is one more `style="--acc:…"`.

`automotive-sleek` scales the same idea to a **gradient**: custom properties are referenced from inside `<stop>`, so the paint has highlight, mid and shadow:

```html
<!-- automotive-sleek/index.html:579-583 -->
<linearGradient id="bodyGrad" x1="0" y1="60" x2="0" y2="230" gradientUnits="userSpaceOnUse">
  <stop offset="0"   stop-color="var(--paint-hi)"/>
  <stop offset="0.5" stop-color="var(--paint)"/>
  <stop offset="1"   stop-color="#0b0d11"/>
</linearGradient>
```

**How many templates do this:** 16 of 52 set `fill=` or `stroke=` to a `var(--…)` directly on SVG nodes (`architecture-minimal`, `automotive-sleek`, `coffee-roaster-craft`, `crypto-web3-dark`, `ecommerce-neo-brutalist`, `event-conference`, `festival-maximalism`, `finedining-dark`, `fitness-bold`, `gaming-esports-neon`, `product-launch-waitlist`, `restaurant-bright-appetite`, `saas-refined-bento`, `stay-direct-booking`, `travel-immersive`, `wedding-modern-editorial`); more do it via CSS class rules as in §2.1.

⚠ **The specificity trap (this is the one that bites).** `fill="var(--acc)"` is a **presentation attribute**, and presentation attributes lose to *any* author CSS rule that targets the same property — including a one-class rule like `.bag rect{fill:#fff}` and including a broad reset. If a plate refuses to take its colour, look for a CSS rule setting `fill`/`stroke` on that element before you debug the custom property. `architecture-minimal` works with this rather than against it: nodes that must be outlined get `class="ln"` (CSS wins, `fill:none`), nodes that must be filled get a `fill=` attribute and no class.

### 2.4 Abstract room / landscape blocks

A scene assembled from large flat masses — sky gradient, ground plane, building block, window grid, water — with two or three focal details doing all the work. No perspective, no rendering, no texture beyond a grain overlay.

Canonical: **`templates/wedding-modern-editorial/index.html`** (dusk water mill), **`finedining-dark`** (candlelit plate), **`real-estate-editorial`** (5 property plates + a portrait study), **`editorial-longform`**, **`fashion-lookbook`**.

`wedding-modern-editorial:529-605` is the reference build order, and it is worth copying verbatim as a *procedure*:

1. `<defs>` — 4 gradients only: `sky`, `moon` (radial), `stone`, `river`.
2. Sky rect at full `viewBox` size.
3. Light source + its halo (`<circle r="96" fill="url(#moon)" opacity=".55">` under `<circle r="42" fill="#ffe3d6">`), plus a slightly offset dark circle to carve the crescent.
4. Five 1.2-1.6px star circles.
5. The mass: one rect + one roof polygon + four horizontal "stone course" lines carried by a single `<g stroke="#3c2a4b" stroke-width="1" opacity=".7">` (`:564-565`).
6. **The detail that sells it** — lit windows, in a warmer hue than anything else on the plate (`#ffcdb8` / `#ffb59c` against a `#2a1c38 → #150e1b` sky), with mullions drawn over them in the sky colour.
7. Ground/water plane, three wavy `<path>` strokes at 0.6 opacity, and a flattened ellipse for the reflection.

Total: **30 drawing primitives in ~4.2 KB** for a full dusk landscape. The grouped-stroke idiom in step 5 is the weight saver — one `<g>` carrying `stroke`/`stroke-width`/`opacity` wrapping a single multi-subpath `d` (`:564-565`, `d="M150 232h176M150 268h176M150 304h176M150 340h176"`) instead of four styled `<line>` elements.

`finedining-dark:468-515` follows the same order for an object rather than a landscape, and adds the one thing the wedding plate doesn't: a **halo radial behind the subject** (`<circle r="180" fill="url(#halo)" opacity=".6">`) that fakes candlelight falloff without a filter.

---

## 3. Deriving the plate's geometry from the page grid

This is the difference between "designed" and "clip-art." **The drawing's aspect ratio is a function of the grid slot, decided before the drawing exists.**

`architecture-minimal` is the clean proof. Its project grid is 12 columns (`index.html:186`), each project gets a named span, and each span has its own plate aspect:

| project class | grid-column | columns | plate `viewBox` | aspect |
|---|---|---|---|---|
| `.project--full` | `1 / -1` | 12 | `0 0 1600 900` | 1.78 (landscape) |
| `.project--right` | `5 / -1` | 8 | `0 0 1200 850` | 1.41 |
| `.project--left` | `1 / 9` | 8 | `0 0 1200 850` | 1.41 |
| `.project--half-a` | `1 / 7` | 6 | `0 0 1000 1050` | 0.95 (portrait) |
| `.project--half-b` | `7 / -1` | 6 | `0 0 1000 1050` | 0.95 |

(Verified against `index.html:185-191` for the grid and `:414, :478, :529, :586, :640, :704` for the plates.) As the span narrows 12 → 8 → 6, the plate rotates from landscape through near-square to portrait — so the drawings shape the page rhythm instead of fighting it. The *subject* was then chosen to fit: the 12-column slots hold a long low pavilion and a lake elevation; the 6-column slots hold a tall factory and a hillside section.

**Two strategies for making the plate meet the slot** — pick one deliberately:

- **Aspect from the drawing** (`architecture-minimal`): `.plate svg{ width:100% }` (`:180`) with the default `preserveAspectRatio` (`xMidYMid meet`). The container's height is whatever the `viewBox` dictates. Nothing is ever cropped, so annotation and scale bars stay visible. Use when the drawing is the content.
- **Aspect from the slot** (`real-estate-editorial`, `photo-duotone`, `automotive-sleek`, `wedding-modern-editorial`): the container sets `aspect-ratio` (`.hero-plate .plate{ aspect-ratio:4/5 }`, `real-estate-editorial:188`; `.card--tall .plate{ aspect-ratio:3/4 }`, `:232`) and the SVG uses `preserveAspectRatio="xMidYMid slice"` — the SVG equivalent of `object-fit:cover`. Use when the plate is a photographic stand-in and must behave like one. **Draw with margin**: anything within ~10% of the `viewBox` edge can be cropped at some container ratio.

Two more grid-derived habits worth stealing:

- **Round-number coordinate grids.** `architecture-minimal`'s nine columns sit at x = 300, 425, 550, 675, 800, 925, 1050, 1175, 1300 — a strict 125-unit rhythm inside a 1600-unit box (`:429-437`). Regular spacing inside the drawing is what makes hand-placed geometry read as drafted.
- **Ground line as a shared datum.** Every one of the six plates puts its ground plane at a single y and runs a full-width `.ln` along it (`<line class="ln" x1="0" y1="620" x2="1600" y2="620"/>`, `:441`), so consecutive plates align optically down the page.

---

## 4. Recolouring: one plate, the whole palette

Three levels, cheapest first. All three are already in the library.

**Level 1 — per-instance token.** Set the custom property inline on the SVG element; every `var(--acc)` inside inherits it. Adding a variant costs one attribute. See `coffee-roaster-craft` in §2.3.

**Level 2 — page-level repaint from one write.** Custom properties inherit into the SVG subtree from `:root`, so a single `setProperty` on `documentElement` repaints *every* plate that references the token. `automotive-sleek`'s configurator is exactly this:

```js
/* automotive-sleek/index.html:1124-1136 (abridged) */
swatches.addEventListener("click", function(e){
  var btn = e.target.closest(".swatch"); if(!btn) return;
  root.style.setProperty("--paint",    btn.getAttribute("data-paint"));
  root.style.setProperty("--paint-hi", btn.getAttribute("data-hi"));
  paintName.textContent    = btn.getAttribute("data-name");
  heroTrimName.textContent = btn.getAttribute("data-name");
  setPressed(swatches, btn);
  updatePrice();
});
```

Two writes on `:root` repaint **both** car SVGs — the hero silhouette (`:577-657`, gradient `#bodyGrad`) and the compact configurator preview (`:853-868`, gradient `#cfgBody`) — because both gradients' `<stop stop-color>` values point at `--paint` / `--paint-hi`. Note the deliberate **different gradient ids for the two SVGs**: `bodyGrad` vs `cfgBody`, `g1` vs `g1b`. Verified: across all 52 template files there is **not one duplicated SVG `id`**. Duplicate `<defs>` ids are document-wide and the first one wins silently, which is a miserable bug to chase — the house rule is suffix every cloned plate's ids.

The accessibility half of the same commit is worth copying: the swatches are real `<button>`s in a `role="group"` with `aria-label="Select paint colour"` and `aria-pressed` maintained by `setPressed` (`:880-895`, `:1117-1121`), not divs with click handlers.

**Level 3 — animatable colour via `@property`.** A bare custom property is an untyped token, so `transition:--duo-dark …` does nothing. Registering it as `<color>` makes it interpolable:

```css
/* photo-duotone/index.html:30-31 */
@property --duo-dark  { syntax:'<color>'; inherits:true; initial-value:#0b1020; }
@property --duo-light { syntax:'<color>'; inherits:true; initial-value:#2effc2; }
```

**Support (checked against MDN 2026-07-27 — re-check on webstatus.dev / MDN BCD at write time):** `@property` is **Baseline Newly available** (MDN: "Since July 2024"). `mix-blend-mode` is **Baseline Widely available** (MDN: available across browsers since January 2020). `color-mix()` is **Baseline Widely available** (MDN: since May 2023). Because `@property` is only Newly available, treat the *tween* as enhancement: in a browser that ignores the `@property` rule the hover still swaps both hues, it just snaps instead of easing — which is exactly the correct degradation and needs no extra code.

---

## 5. Hover mechanics

### 5.1 Duotone hue flip — the library's signature plate hover

```css
/* photo-duotone/index.html:131-134 */
@media (hover:hover) and (pointer:fine){
  .duo.flip:hover{ --duo-dark:var(--electric); --duo-light:var(--ink) }
  .duo.flip:hover > svg{ transform:scale(1.04);
                         filter:grayscale(1) contrast(1.75) brightness(1.08) }
}
```

The two hues trade places, so the plate inverts its tonal identity rather than just brightening. Three things to copy: it is **opt-in per plate** (`.flip`, so the hero plate doesn't flip while the grid does), it is gated behind `(hover:hover) and (pointer:fine)` so touch never sticks in a hover state, and the template *tells the user it exists* — `Hover a plate to flip its duotone` (`:513`).

`real-estate-editorial` gets a similar result with the in-SVG blend rect from §2.2, driven from the wrapping link so keyboard users get it too:

```css
/* real-estate-editorial/index.html:236-240 */
.plate .duo{ transition:opacity .6s ease }
.plate .duo-warm{ opacity:0 }
.card-link:hover .plate .duo-warm,
.card-link:focus-visible .plate .duo-warm{ opacity:1 }
```

**`:focus-visible` alongside `:hover` on every plate hover is the house rule** — a plate hover that only exists for the mouse fails the craft floor.

### 5.2 Slow push-in

```css
/* architecture-minimal/index.html:181-184 */
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference){
  .plate svg{ transition:transform 1.6s var(--ease) }
  .project:hover .plate svg,
  .project:focus-within .plate svg{ transform:scale(1.025) }
}
```

1.6s and **2.5%** — the restraint is the point. The `overflow:hidden` on `.plate` (`:178`) is what turns the scale into a crop rather than an overflow. Note the media query carries all three conditions, so the transition property is never even declared for a reduced-motion user.

### 5.3 `stroke-dasharray` line-draw — **not currently used anywhere in this library**

Be honest about this: across 52 templates, `stroke-dasharray` appears only as **drafting notation** (§2.1) and as a **static progress ring** (`fintech-glass:572`, `stroke-dasharray="201" stroke-dashoffset="56"` = 72%). **No template animates `stroke-dashoffset`.** If you add a line-draw you are extending the library, not following it — so build it to the same floor.

The correct shape is reveal-once-on-scroll, not on-hover, because a hover-gated draw leaves the drawing invisible until the pointer arrives — and invisible on touch, forever:

```html
<!-- in <head>, before the stylesheet: the no-JS gate (NEVER hide content without it) -->
<script>document.documentElement.classList.add('js')</script>
```

```css
/* base (0,2,0) — everyone gets the complete drawing: no JS, no hover, no motion required */
.plate .ln{ stroke:var(--ink); stroke-width:1.5; fill:none }

/* enhancement — every selector below is strictly MORE specific than the base, so it
   wins on specificity, not on source order. (A media query adds nothing to specificity;
   if you ever write an override at EQUAL specificity, it must come later in the file.) */
@media (prefers-reduced-motion: no-preference){
  .js .plate[data-draw] .ln{ stroke-dasharray:1; stroke-dashoffset:1 }
  .js .plate[data-draw].drawn .ln{ stroke-dashoffset:0;
                                   transition:stroke-dashoffset .9s var(--ease) }
}
```

```html
<!-- every stroked element opts in, so 1 unit == its full length regardless of geometry -->
<line class="ln" pathLength="1" x1="240" y1="620" x2="1360" y2="620"/>
```

Trace it: no JS → no `.js` class → the dash rules never match → full drawing. Reduced motion → media query never matches → full drawing. JS + motion allowed → hidden only until an `IntersectionObserver` adds `.drawn`, then drawn permanently. Specificity check: base `.plate .ln` = (0,2,0); hiding rule `.js .plate[data-draw] .ln` = (0,4,0) — beats the base; reveal rule `.js .plate[data-draw].drawn .ln` = (0,5,0) — beats the hiding rule. Every step wins on specificity, so no ordering trap.

**`pathLength` caveat:** it is long-standing and reliable on `<path>`; support on `<line>`/`<polyline>`/`<circle>`/`<rect>` has historically lagged. Confirm on webstatus.dev / MDN BCD before shipping it on non-`<path>` shapes, or convert those shapes to `<path>`.

---

## 6. Labelling: meaningful vs decorative

Inline SVG is **not** covered by the usual alt-text check. `validation-gates.md` **§F · Accessibility & semantics** gate **G45 ("Images speak")** greps `document.querySelectorAll('img:not([alt])')` — a plate has no `<img>`, so it passes that gate while being completely unlabelled. Plates need their own discipline.

**Meaningful plate → `role="img"` + an accessible name.** Two equivalent forms, both in the library:

```html
<!-- form A — aria-label on the svg (architecture-minimal:414; most common in the library) -->
<svg viewBox="0 0 1600 900" role="img"
     aria-label="South elevation drawing of a long, low pavilion: a thin dark roof slab
                 carried by nine slender columns over a recessed glass hall, drawn in
                 warm greys and ink hairlines">

<!-- form B — <title> referenced by aria-labelledby (finedining-dark:468; wedding-modern-editorial:529) -->
<svg viewBox="0 0 420 460" role="img" aria-labelledby="art-t">
  <title id="art-t">A candlelit dinner plate with a single flame rising above it</title>
```

Prefer **form A** unless the title also needs to show as a native tooltip. Form B's `id` is document-wide: clone that plate twice into one page and you have a duplicate id, and the second plate silently borrows the first one's name. Both `finedining-dark` and `wedding-modern-editorial` use the id `art-t`; that is safe only because each has exactly one such plate.

**Decorative plate → `aria-hidden="true"`, and no name at all.** `wedding-modern-editorial:634` is the correct pattern: `<div class="art" aria-hidden="true"><svg viewBox="0 0 700 520" …>` — the venue-card drawings are pure atmosphere, so they leave the accessibility tree entirely and the card's real heading and text carry the meaning.

**Wrapper-labelled variant** (`finedining-dark:683-684`): `<div class="portrait" role="img" aria-label="Portrait sketch of chef … at the pass, lit by the hearth"><svg aria-hidden="true">`. Use this when the visual is a composition of an SVG plus CSS layers, so the name belongs to the composite rather than to one child.

⚠ **The mistake to avoid, present in the library.** `photo-duotone:447-450` nests a labelled plate inside a hidden ancestor:

```html
<div class="hero-plate" aria-hidden="true">
  <div class="duo">
    <svg … role="img" aria-label="A studio portrait under strong side light">
```

`aria-hidden` on an ancestor removes the whole subtree, so that `aria-label` reaches nobody. Decide once per plate: **either** it carries meaning (label it, and no `aria-hidden` anywhere above it) **or** it is decoration (`aria-hidden="true"`, drop the label). Never both.

Three more rules the library follows:

- **Describe the drawing, not the fiction.** Good: "Illustration of a modernist hillside villa at dusk with tall glazing and terraces" (`real-estate-editorial:467`). The word *illustration* / *drawing* / *sketch* is doing real work — it stops a screen-reader user believing they are missing a photograph. Note also that `role="img"` on a plate is not an assertion that the depicted building, product, or award exists; keep the label descriptive and never let a plate imply a certification, registration, or press mention that isn't real.
- **Icons are always `aria-hidden="true"`.** Every small `viewBox="0 0 24 24"` glyph in the library carries it (e.g. `automotive-sleek:742`, `real-estate-editorial:457`), because the adjacent text already names the thing.
- **Text inside a plate is real `<text>`.** `architecture-minimal`'s sheet annotations and `coffee-roaster-craft`'s bag labels are selectable, zoomable, and translate-able — never paths. But `<text>` inside a `role="img"` subtree is *not* separately exposed, so anything it says must also be in the label or in surrounding DOM copy.

---

## 7. Motion and `prefers-reduced-motion`

Plates animate in three ways in the library: a slow infinite ambient loop (`wheel-turn` 26s, `plate-turn` 40s), a small looped flicker/twinkle, and hover transitions (§5).

The critical rule: **a blanket reduced-motion reset is not enough for infinite loops.** The global `animation-duration:.001ms !important; animation-iteration-count:1 !important` reset makes a 26-second rotation *complete instantly and snap*, which can be worse than the loop. Both animated-plate templates therefore add a **real per-effect fallback** on the line after the reset:

```css
/* wedding-modern-editorial/index.html:434-446 (abridged — 4 unrelated resets omitted) */
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{ animation-duration:.001ms!important; animation-iteration-count:1!important;
                        transition-duration:.001ms!important }
  .reveal{ opacity:1!important; transform:none!important }
  .bloom,.wheel-turn,.twinkle{ animation:none }          /* ← the plate's own effects, killed outright */
  .space:hover .art,.space:focus-within .art{ transform:none }
  .scrollcue{ display:none }
}
```

```css
/* finedining-dark/index.html:379-391 — same shape */
.bloom,.flame-flicker,.plate-turn{ animation:none }
```

`animation:none` leaves the element in its authored position: the wheel stays put, the flame stays lit, the plate stays plated. That is the standard — **every animated plate group must be named explicitly in the reduce block**, and `.reveal{opacity:1!important}` must guarantee the plate is visible without its entrance animation.

Budget guidance for ambient plate motion: the library's two examples run at **26s and 40s per revolution** with `linear` timing, and the flicker/twinkle loops run 3.6-6.1s at low amplitude (`transform:scale(.94,1.05)` peaks; opacity `.35 → 1`). Anything faster reads as a loading spinner. Prefer transforms and opacity only — animating SVG geometry attributes or filter primitives forces re-rasterisation every frame.

See [`craft-and-performance.md`](./craft-and-performance.md) § *prefers-reduced-motion (a hard gate, not a nicety)* for the general contract, and [`responsive-mobile-craft.md`](./responsive-mobile-craft.md) **§5. Reworking signature moves for small screens** for degrading plate hovers on touch.

---

## 8. Hard limits — nodes, weight, motion

Derived from the library rather than invented (measurements 2026-07-27; the counting method is stated so you can re-derive):

| budget | library reality | ship rule |
|---|---|---|
| primitives per plate | median **14**; 85 plates exceed 10; densest is **60** (`architecture-minimal` south elevation, `:414-464`) | **soft cap 40, hard cap 60.** Past that you are rendering, not drawing — and the drawing stops reading as deliberate |
| markup bytes per plate | median **~1.7 KB**; densest plate ~4.0 KB; largest in the library ~6.7 KB (`stay-direct-booking`) | **≤ 4 KB.** If you need more, you have too much detail, not too little budget |
| inline SVG per page | median **~6.8 KB (~13% of the file)**; heaviest are `stay-direct-booking` ~24 KB (24%) and `architecture-minimal` ~19 KB (44%) | **≤ 25 KB total.** A 44% share is fine when the drawings *are* the product |
| whole template | median **~54 KB** for `index.html` including all CSS, JS and plates | keep the page under ~110 KB uncompressed — the library's own maximum |
| `<defs>` ids | **zero duplicates across all 52 files** | suffix every cloned plate's ids (`bodyGrad` → `cfgBody`); a duplicate id resolves to the first match, silently |
| gradient stops | 2-3 stops per gradient throughout | more stops rarely survive the grain overlay; spend the complexity on geometry instead |
| ambient motion | 26-40s loops, low-amplitude flicker | name every animated group in the `prefers-reduced-motion:reduce` block (§7) |

**Weight-saving idioms already in the library**, in order of payoff:

1. **Group shared paint.** One `<g stroke="#3c2a4b" stroke-width="1" opacity=".7">` around four subpaths instead of four styled elements (`wedding-modern-editorial:565-567`).
2. **Merge subpaths into one `d`.** `d="M150 232h176M150 268h176M150 304h176M150 340h176"` is one node where four `<line>`s would be four.
3. **Style by class from CSS, not by attribute.** §2.1 — geometry in markup, appearance in one rule block.
4. **Hoist shared filters into a zero-size `<svg><defs>`** at the top of `<body>` (§2.2) instead of repeating `<defs>` per plate.
5. **Round your coordinates.** Integers or one decimal. Hand-drawn `viewBox` values full of six-decimal floats are the surest tell that a plate was pasted out of a vector editor rather than composed for the grid.

---

## 9. Failure modes

- **Plate looks like clip-art.** Its aspect wasn't derived from the grid (§3), or its subject is generic. Fix the slot first, then choose a subject that fits it.
- **Duotone bleeds into the page.** Missing `isolation:isolate` on the blend wrapper (§2.2).
- **Duotone looks muddy.** No `grayscale(1) contrast(…)` on the source; the drawing's mid-greys never reach black or white, so the two-hue map has nothing to map.
- **A variant refuses its colour.** A CSS rule is beating the `fill=` presentation attribute (§2.3).
- **The second copy of a plate renders wrong.** Duplicate `<defs>` id — the first definition wins document-wide (§4).
- **Plate crops badly at some widths.** `slice` plus content drawn too near the `viewBox` edge (§3).
- **Screen reader announces nothing, or announces a ghost.** `aria-hidden` ancestor over a labelled plate, or a labelled plate that is pure decoration (§6).
- **Ambient loop snaps under reduced motion.** The blanket `.001ms` reset without a per-effect `animation:none` (§7).
- **Hover state sticks on touch.** Hover rules not gated behind `(hover:hover) and (pointer:fine)` (§5).
- **Plate hidden until JS runs.** Any dash/reveal state applied outside a `.js`-gated block (§5.3).

---

## 10. Pre-ship checklist for a plate

- [ ] `viewBox` aspect derived from the grid slot; `slice` vs `meet` chosen deliberately, and nothing load-bearing within 10% of the edge
- [ ] Every colour is a token (`var(--…)`, `color-mix()`), or a deliberate in-drawing neutral; no stray palette hexes
- [ ] Variants differ by custom property only — the drawing markup is identical
- [ ] All `<defs>` ids unique document-wide
- [ ] Exactly one of: `role="img"` + accessible name, **or** `aria-hidden="true"` — and no `aria-hidden` ancestor over a labelled plate
- [ ] Label describes the *drawing* ("Illustration of…"), asserts nothing about real awards, certifications or registrations
- [ ] Hover effects paired with `:focus-visible`, gated behind `(hover:hover) and (pointer:fine)`
- [ ] Every animated group named explicitly in the `prefers-reduced-motion:reduce` block; entrance reveals forced visible
- [ ] Nothing is hidden except behind a `.js` class set by an inline head script
- [ ] Under 40 primitives / 4 KB; page total inline SVG under 25 KB
- [ ] Renders at 375px wide without the detail collapsing into mud

---

## Cross-links

- [`color-texture-atmosphere.md`](./color-texture-atmosphere.md) **§6. Duotone** — palette pairs, the pure-CSS blend recipe this library's plates use, and the `feColorMatrix`/`feComponentTransfer` gradient-map alternative. Also **§ Cross-cutting law: ship a grain/noise layer** — every plate here sits under one.
- [`recipes/svg-filter-effects.md`](./recipes/svg-filter-effects.md) — **§1** gooey/metaball merge and **§2** turbulence displacement for when a plate needs a filter, **§3** the reduced-motion + no-JS fallback (CSS cannot pause SMIL), **§4** the filter-region and colour-interpolation gotchas.
- [`color-systems.md`](./color-systems.md) — OKLCH authoring, `color-mix()` tint/shade ladders (the `--g1…--g5` idiom in §2.1), and `@property`-registered animatable colour (§4, level 3).
- [`craft-and-performance.md`](./craft-and-performance.md) — § *prefers-reduced-motion (a hard gate, not a nicety)*, § *Accessible & focus states*, § *Performance budgets (Core Web Vitals)*.
- [`responsive-mobile-craft.md`](./responsive-mobile-craft.md) — **§2. Pointer & input adaptation** (why every plate hover is `(hover:hover)`-gated), **§5. Reworking signature moves for small screens**.
- [`validation-gates.md`](./validation-gates.md) — **§F · Accessibility & semantics (G41-G47)**: G43 *Decoration steps aside* and G45 *Images speak* (note G45's `img[alt]` grep does **not** see inline SVG — §6 exists to cover that hole); **§E · Motion & reduced motion (G32-G40, G63)**.
- [`anti-slop.md`](./anti-slop.md) — § *The tells* → **6. Imagery / graphics**: *corporate-flat mascots* and *AI-sheen photography*. The plate is the library's answer to both — a drawing with an owner and an obvious drawing convention, rather than a synthetic photograph.
- [`templates/README.md`](./templates/README.md) — the template contract these plates satisfy (self-contained, zero external images) and the "never ship the demo brand" rule.

**Freshness — the claims here that rot.** (1) The **Baseline statuses in §4** (`@property` Newly available, `mix-blend-mode` and `color-mix()` Widely available, per MDN as of 2026-07-27) and the **`pathLength` caveat in §5.3** — re-confirm on webstatus.dev / MDN BCD. (2) Every **count and budget in this file** is derived from `templates/` at 2026-07-27, not authoritative: re-derive by counting the files. (3) Every **line number cited** is a pointer into a living file — if a citation doesn't land where this doc says, the file is right and this doc is stale.
