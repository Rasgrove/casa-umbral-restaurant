# Template — Indie game studio · Arcade dither / 1-bit

**File:** `index.html` (single self-contained file, zero build dependencies — vanilla JS + modern CSS. Every image on the page is CSS gradients or an inline-SVG data URI put through a dither filter; there is not one raster file, one canvas, or one line of WebGL. The only network asset is the Google Fonts stylesheet, and the CSS declares `Courier New` / `ui-monospace` / `Consolas` fallbacks, so the page renders fully offline. **No content depends on JavaScript**: the devlog is a complete, readable list with scripts disabled, and the dither calibration control is written in CSS.)

**Vertical:** indie game studio with a retro identity — also fits a dev tool, a type foundry, a net-label, a zine, or an experimental portfolio. (Demo brand: **Tanyard Lane Games**, a fictional two-person studio.)

> **Brand verification note (do this again for your own demo brand).** The name was web-searched against the games and software industry before a line of code was written, and three earlier candidates were **killed** by that search:
> - *Halftone Game Works* — rejected. "Halftone" is already occupied in the exact industry: **Halftone Gaming** (a Steam/Patreon indie studio), **Studio Halftone Dot** (a listed developer on GameFAQs/SteamSpy/gg.deals) and **Halftone Studios** on itch.io all trade under it.
> - *Slate Yard Games* — rejected. **Slate Games Ltd** is a real indie studio in Leeds with a site, a Facebook page, a Google Play developer listing and an itch.io profile.
> - *any name ending "Game Works"* — rejected as a **suffix**, not as a prefix problem. **GameWorks** is a registered trademark in the amusement/arcade class (filed 1997, owned by GameWorks Entertainment, LLC per Justia; a second GameWorks trademark is held by GameWorks Enterprises, LLC), plus a separate 2024 accelerator trading as Gameworks. Adjacent class, recognizable single brand — do not build on it.
> - *Ferry Road Games* — rejected on the second pass. The locality token was clean but the **Ferry** root is already used in the exact industry (`ferry.games`, `ferry-games.itch.io`, and *Lost Ferry Interactive*).
>
> **Tanyard Lane Games passed.** Searches for "Tanyard Lane Games", "Tanyard Lane Studio" and "Tanyard" + video-game/software trademark returned **no** studio, developer, publisher or mark in class 9/41. The only real users of the token are a bar-and-kitchen in Bexley and residential streets called Tanyard Lane in several UK and US towns — i.e. a **descriptive locality term with many small unrelated concurrent users, and no single recognizable brand**. That is the pass condition. *A single recognizable brand is the fail; many small independent users is the pass.* The invented product names (`Cathode Harbour`, `Tin Chapel`, `Mirepath`, `Saltmoor`, `Ordered Dither Toolkit`, `Tanyard 6×8`) were searched too; a fifth candidate, *The Long Ledger*, was dropped because **Ledgerbound** (Steam) and **The Daily Ledger** (itch.io) already exist. Re-run all of this before you invent any demo name of your own.

**Aesthetic direction:** **Bayer Dither / 1-Bit Retro** — `../../aesthetic-directions.md` **#18** (verified: that file's `## 18` heading is "Bayer Dither / 1-Bit Retro"). Until this template, #18 was an open direction slot; the record of it being filled is in `../README.md`, which says: "#19 was on that list until `riso-print-studio` filled it, and #18 until `arcade-dither-1bit` did". This is that build. It takes the direction's amber-CRT palette pair (`#1A0F00` / `#FFB000`), its bitmap-display-plus-mono type pairing, and its stated signature — *a 4×4 Bayer threshold matrix compared against luminance* — and implements it with **no GPU pass at all**, which is the one place it departs from the direction as written: #18's own **Signature element** line specifies that matrix "in a single GPU fragment pass (the Codrops technique)", and a template may not ship a WebGL runtime. The maths is the same comparison; the compositor does it instead of a shader. (Nothing in `aesthetic-directions.md` #18 comments on the template-ability of the direction — that judgement is `../README.md`'s, not that file's.)

Cross-refs (all opened and checked): `../../color-texture-atmosphere.md` — its **"Cross-cutting law: ship a grain/noise layer"** (the page's answer is below) and **§6 Duotone** (the two-value `feComponentTransfer` map); `../../svg-plates.md` **§6 Labelling: meaningful vs decorative** and **§7 Motion and `prefers-reduced-motion`**; `../../craft-and-performance.md` **"prefers-reduced-motion (a hard gate, not a nicety)"** and **"Accessible & focus states"**; `../../anti-slop.md` **"The tells"**.

**Deliberate counterpart to `gaming-esports-neon`** — the same broad world (games, competitive/retro culture, dark canvas) with every material decision inverted. That template is emissive maximalism: two neons, bloom orbs at `blur(90px)`, a P3 vividness upgrade, angular HUD `clip-path` frames, glow as the product. This one is its austere opposite: **two colours total**, zero glow, zero blur, no second accent, and a texture that is *ordered* rather than atmospheric. If a brief wants "gaming but loud", use that one; if it wants "gaming but honest", use this. The nearest technical neighbour is `devtool-terminal` (#17, mono-forward, near-black + one signal accent) — but that page is a *terminal*: off-white body text, a green accent used sparingly, multi-hue status colours. Here amber is not an accent, it is the entire foreground, and the identity is the dither, not the mono.

**How it escapes the three AI-default looks.** It is not the purple-gradient SaaS look (there is no gradient anywhere in the finished pixels — every gradient in the source is destroyed by the threshold). It is not "one acid accent on a void": an accent implies a neutral to accent *against*, and this page has no neutral — amber is the body text, the headings, the rules, the borders and the buttons, and the only other value in the document is the background. It is not hairline-minimalism: the page's material is a visible 2-pixel Bayer pattern that the reader can change the size of, and its display face is a bitmap.

**Mechanisms stolen (and one added to the library):**
- **A real ordered dither with no GPU pass — new to the library.** Codrops-style Bayer dithering is normally a fragment shader. This does it in the compositor: a tone field, a Bayer tile at exactly 50% over it, and a filter chain that hard-steps the mix and maps the result to two colours. The maths is the textbook comparison `luminance > threshold`, not an approximation of it — see "Why it is really a dither" below.
- **Duotone via `feComponentTransfer type="table"`** rather than blend modes, because a two-value table is the only way to land on *exactly* `#1A0F00` and `#FFB000` instead of "near enough". (`../../color-texture-atmosphere.md` §6 does duotone with blend modes; that route cannot hit exact endpoints.)
- **The threshold as an animatable quantity — split across two registered properties.** `@property --bias` and `@property --sweep`, both `<number>`, make the dither threshold a transitionable value, so hover *sweeps* the plate instead of cutting it. They are two variables rather than one for a cascade reason worth stealing: **declarations produced by a running CSS animation outrank normal author declarations**, so if the hero's ambient `@keyframes` and the hover rule both wrote `--bias`, hover would be dead on the hero — the one plate a visitor is most likely to reach first. The filter reads `brightness(calc(var(--bias) + var(--sweep)))`: the animation owns one term, the interaction owns the other, and neither can defeat the other.
- **The grain law, answered rather than obeyed.** `color-texture-atmosphere.md` opens with a cross-cutting law: ship a 3–8% grain overlay to kill banding. This page ships **no `feTurbulence` layer**, on purpose — the reason grain exists is to dither 8-bit banding, and this page already dithers, harder and deterministically, as its whole identity. Stochastic noise on top of an ordered dither reads as a mistake. The one texture layer it does ship is a CRT scanline built from `--dark` at 35% (a blend of the two palette colours, not a third value) over the hero plate only.

## Why it is really a dither (the trace, not the claim)

The composited pixel under `.dth` is `0.5 × tone + 0.5 × bayer`, because the `::before` sits at `opacity:.5`. The tile's cell for Bayer index *m* is authored as `1 − (m + 0.5)/16`. `contrast()` steps at 0.5. So the pixel lights up when

```
0.5·L + 0.5·(1 − t) > 0.5     ⟺     L > t
```

which is the definition of ordered dithering. `brightness(b)` inserted before the step turns that into `L > (1/b − 1) + t` — a uniform threshold offset, which is exactly what "animate the dither threshold" means. In the file `b` is `calc(var(--bias) + var(--sweep))`: `--bias` is the ambient term (1, or the hero's 0.94↔1.09 breathe) and `--sweep` is the interaction term (0, or 0.17 on hover/focus).

That was checked numerically against the values actually in the file, modelling the 8-bit composite the browser performs: the 16 authored greys match `1 − (m+0.5)/16` for the canonical Bayer matrix; across all 256 tone levels × 16 cells, **0 pixels survive as non-binary** and **8 of 4096 (0.2%) disagree** with `L > t`, those eight being the half-step rounding boundary of the 8-bit composite rather than a logic error. Hover at an effective brightness of **1.17** (`--bias:1` + `--sweep:.17`) lights **2606** of those 4096 pairs where rest lights 2056 — it flips **13.4%** of cells, a sweep you can see rather than a shimmer you have to look for. (Re-run the model rather than trusting the figure; every variant of it — 8-bit composite or continuous, clamped after `brightness()` or not — lands on 13.4%, and a continuous-tone integration on 13.5%.) `contrast(100000%)` is not decoration: at `contrast(4000%)` roughly 5% of pixels survive as intermediate greys and the page silently stops being two colours.

## What's in it

Skip link · sticky hairline header with a 1-bit inline-SVG mark · **`100svh` hero** — bitmap `<h1>`, a full-colour night-harbour plate (blues, oranges, a white lamp) that resolves to two colours in the browser, a **CSS-only dither calibration control** (1/2/4-pixel cells, driven by `:has()`, works with JS off), and a tabular stats row · a **full-bleed calibration ramp**: a pure black-to-white gradient run through the same engine, which is the most legible possible proof that the dither is real and ordered · **games and tools grid** (6 cards — 4 games incl. one openly *shelved*, a CLI, a bitmap typeface; every cover a different full-colour source, the toolkit's cover being its own 8-step test wedge) with hover/focus threshold sweep · **devlog** — 7 dated entries with version chips, fully rendered in HTML and progressively upgraded with a game/tool/studio filter and an `aria-live` count · **studio** — prose, a facts `<dl>`, and two **pixel-grid portrait plates** (a dithered bust behind a literal amber pixel grid tied to the same `--cell` variable) · **press kit** — copyable boilerplate (button ships `hidden`, un-hidden by JS), a usage-permission block, a fact sheet whose *Coverage* row says "None listed. We will not invent any", and four explicitly-labelled sample asset rows · **newsletter** with native validation and a non-transmitting notice · footer with the full **fictional-demo marker**.

## Craft floor (already met)

Exactly one `<h1>` · semantic landmarks (`header` / `nav` ×2 / `main` / `section[aria-labelledby]` ×6 / `article` ×6 / `footer`) + skip link · a single `:focus-visible` ring on every control, offset 3px *outside* the element so it never sits on the control's own fill even when that fill is amber — it lands on exactly two grounds, `--dark` (**10.31:1**) and, for `#copy-boiler`, the `--wash` panel it sits inside (**9.00:1**), both clear of 1.4.11's 3:1 · `100svh` hero with a `100vh` fallback · responsive at 960 / 640 / 380px, verified down to 375px · fluid `clamp()` scale that keeps a rem term so browser zoom still works · `[hidden]{display:none!important}` so no layout rule can out-specify the filter · print stylesheet drops the plates and keeps the words.

**Contrast — computed, and the CSS obeys it.** Ratios below are sRGB relative luminance under the WCAG 2.x formula, recomputed from the exact tokens in the file:

| pair | ratio | used for |
|---|---|---|
| `#FFB000` on `#1A0F00` | **10.31:1** | all body copy, headings, links (AAA) |
| `rgba(255,176,0,.72)` on `#1A0F00` | **5.80:1** | secondary / meta text (AA) |
| `rgba(255,176,0,.50)` on `#1A0F00` | **3.40:1** | every input, button, chip and tag edge (clears 1.4.11's 3:1) |
| `rgba(255,176,0,.35)` on `#1A0F00` | **2.27:1** | **decorative row separators only** — never a control edge |
| `#FFB000` on the `--wash` panel (`#2C1C00`) | **9.00:1** | press-kit panels — and the focus ring's second ground |
| `rgba(255,176,0,.72)` on `--wash` | **5.33:1** | panel meta text |
| `#1A0F00` on `#FFB000` | **10.31:1** | inverted buttons, active chips |

The 2.27:1 token is the one that has to be policed: it appears only on `.stats`, `.log .entry`, `.facts div`, `.assets li` separators and the decorative pixel grid. Tag borders were moved off it to the 3.40:1 token so the table above stays true.

A translucent foreground composites against **the backdrop it is actually painted on**. `rgba(255,176,0,.72)` over the `--wash` panel is `196,135,0`; over `--dark` it is `191,131,0`. Comparing the second one to the panel is the easy mistake and gives 5.07:1 — a number this table used to carry. The `--wash` panel itself is `rgba(255,176,0,.08)` over `--dark` = `44,28,0` (`#2C1C00`), and both rows in the table above are computed against that.

**Print.** `@media print` does not just set `body{color:#000}` — it **rebinds the tokens** (`--amber:#000`, `--amber-dim:#333`, `--line-strong:#666`, `--line:#999`, `--dark:#fff`, `--wash:transparent`). Roughly a third of the page's copy carries an *explicit* `color:var(--amber-dim)` — `.meta`, `.lead`, `.card p`, `.head p`, `.log p`, `.crew span`, `.facts dt`, `.assets .s`, `.ftr-nav a`, and the `.demo-marker` itself — and `body{color}` never reaches any of it. Left unbound, that copy prints as `rgba(255,176,0,.72)` composited on white = `255,198,71` = **1.56:1**, i.e. gone, including the fictional-demo disclosure that most has to survive a printout. `#333` on white is **12.63:1**. The block also flattens `.btn` / `.btn--fill` / `.tag--on` to outlines, because a UA that drops background colours (the default) would otherwise print their white text on white paper. The hide list names **`.shot` as well as `.plate`** — the six card covers are dither surfaces that do *not* carry `.plate`, and their `feComponentTransfer` maps to the brand hexes rather than the rebound print tokens, so left in they print amber-on-brown (background graphics on) or as six empty 5:4 boxes eating half the grid (the UA default). `.hero{min-height:auto}` is set here too: `100svh` on landscape paper reserves a whole page whose plate, CTA and calibration control are all hidden.

**The direction's own pitfall is enforced structurally.** #18's **Pitfall** line reads, verbatim: *keep type off the densest dither regions for legibility; dither the backdrop, not the text.* No text on this page sits on a plate. Card captions live in `.body`, which is opaque `--dark`; the hero copy is a separate grid column; the plates' only text is a visually-hidden `<figcaption>` / `aria-label`. If you add an overlay caption, put an opaque slab behind it or you break the one rule this direction has.

**No-JS safety (the hard gate):** there is no bare `.rv{opacity:0}` anywhere. An inline head script adds `.js` to `<html>`, and only `.js .rv` hides anything. Three things are gated on JS and all three are *controls*: the devlog filter bar (`.filters{display:none}` → `.js .filters{display:flex}`), the copy button (ships with the `hidden` attribute), and the form's confirmation line. Kill the `<script>` block and the page loses filtering, clipboard copy and one status message; it loses no content, no navigation, no imagery — and the dither and its calibration control still work, because both are CSS.

**Motion:** four effects, each with a real fallback. The universal `prefers-reduced-motion` reset zeroes durations; on top of that the hover threshold sweep is explicitly pinned to `--sweep:0`, the hero's 15s ambient breathe is set to `animation:none` (which returns `--bias` to its declared `1`), and reveals are forced visible with `!important`. The result under reduced motion is exactly what #18 prescribes: **a static dithered frame**.

## Design tokens

- **Palette — two colours, and that is the entire palette.**
  - `--dark:#1A0F00` — amber-CRT black
  - `--amber:#FFB000` — the only other colour in the document
  - **the dither blend** — not a third value but a 4×4 Bayer pattern of those two, which is where every mid-tone on the page comes from
  - derived, alpha only, no new hue: `--amber-dim:rgba(255,176,0,.72)` · `--line-strong:rgba(255,176,0,.50)` · `--line:rgba(255,176,0,.35)` · `--wash:rgba(255,176,0,.08)` · `--scan:rgba(26,15,0,.35)`
  - **Excluded by construction:** any second accent, any status hue, any neutral grey, and every family on the `anti-slop.md` blocklist.
- **Type:** **Silkscreen** 400/700 (bitmap-lineage display: wordmark, `h1`–`h3`, buttons, chips, index numerals) + **JetBrains Mono** 300–700 (everything else), Google Fonts, falling back to `Courier New` and `ui-monospace`/`Consolas`. Silkscreen is wide with a small x-height and goes illegible faster than a grotesque, so the display steps are capped lower than a normal scale would allow (`--t-4` maxes at 3.5rem) and led at 1.16 rather than 1.06.
- **Signature CSS:**
  ```css
  /* the whole engine */
  @property --bias  { syntax:'<number>'; inherits:false; initial-value:1 }
  @property --sweep { syntax:'<number>'; inherits:false; initial-value:0 }

  .dth{
    --bias:1;                                     /* ambient (animated) term */
    --sweep:0;                                    /* interaction term        */
    background-image:var(--tone);                 /* full-colour source */
    background-size:100% 100%;                    /* one value -> every layer */
    filter:grayscale(1) brightness(calc(var(--bias) + var(--sweep)))
           contrast(100000%) url(#bit);
    transition:--sweep .55s var(--ease);
  }
  .dth::before{                                   /* the 50% mix IS the compare */
    content:""; position:absolute; inset:0;
    background-image:var(--bayer);
    background-size:var(--cell) var(--cell);
    image-rendering:pixelated;
    opacity:.5;
  }
  /* threshold sweep — writes --sweep, never --bias, so it survives the
     hero's running animation instead of being outranked by it */
  .plate:hover .dth,.plate:focus-within .dth,
  .card:hover  .dth,.card:focus-within  .dth{ --sweep:.17 }

  /* the ambient breathe owns the OTHER term, on the hero plate only */
  @keyframes tide{ 0%,100%{ --bias:.94 } 50%{ --bias:1.09 } }

  /* the calibration control, in CSS, so it survives JS being off */
  body:has(#cal-1:checked){ --cell:4px }
  body:has(#cal-2:checked){ --cell:8px }
  body:has(#cal-3:checked){ --cell:16px }
  ```
  plus the exact-endpoint duotone map:
  ```html
  <filter id="bit" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.102 1"/>     <!-- 26/255  -> 255/255 -->
      <feFuncG type="table" tableValues="0.059 0.690"/>  <!-- 15/255  -> 176/255 -->
      <feFuncB type="table" tableValues="0 0"/>
    </feComponentTransfer>
  </filter>
  ```
  `color-interpolation-filters="sRGB"` is load-bearing: the SVG default is linearRGB, and the table values are sRGB channel values. Drop it and the two colours come out wrong.

**Feature support — states, not versions.** `@property` is what makes the threshold *transition* rather than snap; web.dev's own `@property` Baseline announcement records it as Baseline **newly available** since mid-2024, so it should read **widely available** by now. `:has()` (the calibration control) reached Baseline at the end of 2023 and should likewise read **widely available**. CSS filter functions, `filter:url(#id)` and `feComponentTransfer` are long-standing. `image-rendering:pixelated` on a background image is broadly supported but the least certain of the set. **Re-check every one of these on webstatus.dev / MDN BCD at write time rather than trusting this paragraph** — and note that each degrades rather than breaks: without `@property` the plate jumps between two dithered states, without `:has()` the cell size stays at 8px, without `pixelated` the tile smooths and the dither softens.

## How to adapt (swap points)

1. **Brand and every trace of the demo.** Replace the wordmark (header + footer), the inline-SVG "T" mark, `<title>`, the meta description, the favicon data URI, both instances of `press@example.com` (press fact sheet and footer) plus the `you@example.com` placeholder on the form, and the whole `.demo-marker` block. Do **not** replace the marker with a company registration, an award, a certification, a storefront badge, a "featured on" strip or a press quote unless it is genuine and you can produce the evidence. The fact sheet's *Coverage* row is written the way it is on purpose — leave it honest until you have real coverage.
2. **Wipe the invented catalogue before anything else.** All six `<article class="card rv">` blocks, all seven `<li class="entry">` devlog rows, the two `.crew` figures and their names, and every `<span class="sample">`. These games, tools, patch notes, version numbers and people are fictional; shipping any of them attached to a real studio is this page's worst failure mode. The devlog contract is `data-tag` on each `<li class="entry">`, whose value must match a `data-filter` on one of the chips (`game` / `tool` / `studio`); add a category by adding both.
3. **Retune the two colours — and keep the count at two.** The direction offers three canonical pairs: monochrome `#0F0F0F`/`#E6E6E6`, phosphor `#0A1A0A`/`#7CFFB2`, amber `#1A0F00`/`#FFB000` (shipped). To swap: change `--dark` and `--amber`, then **you must also rewrite `feFuncR/G/B tableValues`** — they are the same two colours expressed as 0–1 sRGB channel values, and the plates will keep rendering the old palette if you forget. Then recompute the alpha derivations against the table above; `--line-strong` in particular must stay ≥3:1 or every control edge fails 1.4.11. The moment a third hue appears — a red "new" badge, a green "available" chip — the direction is gone, because the discipline *is* the direction.
4. **The plates.** `grep -o -- "--tone:" index.html | wc -l` returns **10**. Nine of them are the artwork — hero, six cards, two crew portraits — each a stack of CSS gradients and/or an inline-SVG data URI, all in **full colour**; that is the point, they are meant to be colourful sources destroyed by the threshold. Swap the art by editing those nine `--tone` values only; touch nothing else. **The tenth is not artwork and must not be re-skinned:** `.ramp .dth{--tone:linear-gradient(90deg,#000 0%,#fff 100%)}` is the calibration wedge, and it has to stay a pure black-to-white ramp or the section stops proving anything about the dither. To use real photography instead, put an `<img>` inside `.plate` and move `--tone`'s job to it, keeping the `::before` tile and the filter chain on a wrapper. Tune `--cell` (4/8/16px) for how coarse the pattern reads; the hero calibration control is a demo of that variable, and you can delete the control and keep the variable.
5. **The signature is the sweep, not the texture.** A static dithered image is a filter; a threshold that *moves* is a signature. Keep at least one of the two motions — the hover sweep (`--sweep:.17`) or the hero's 15s ambient breathe (`--bias`, `@keyframes tide`) — and keep both pinned under `prefers-reduced-motion`. If you add a second animated plate, animate `--bias` on it and leave `--sweep` to hover; the moment both are written by the same variable, the animation wins and the hover state silently stops existing. If you want a third, animate `--cell` on scroll rather than adding a new effect type.
6. **Vertical shift.** The shell (hero plate → calibration ramp → work grid → dated devlog → studio + portraits → press kit → newsletter) transfers to anything that publishes work and changes over time and wants an anti-gloss identity: a dev-tool project site, a type foundry, a net-label or cassette label, a zine or risograph press, a demoscene group, a hardware/handheld maker, an experimental portfolio. The **dither engine plus the calibration ramp** is the transferable asset — the ramp doubles as the honest "here is what our one visual trick does" section that most portfolios fake with a video.
7. **Keep it un-templated.** The ownable moves are the real ordered dither, the two-colour absolutism, the calibration control that hands the reader the constraint, the ramp that proves it, and the copy voice — *"Shelved. Not coming back."*, *"no date, and we will not invent one"*, *"Coverage: None listed. We will not invent any."* Neutralise that voice, add a second accent, and you are left with an amber theme. Keep the honesty and at least one visible instrument.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
