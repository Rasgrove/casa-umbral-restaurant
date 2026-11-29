# Color Systems

This file **owns color** for the library. Author in a perceptual space, ship one token layer for both themes, gate the vivid stuff behind capability queries. Other references (`color-texture-atmosphere.md`, `motion-and-scroll.md`, `craft-and-performance.md`) cross-link here instead of hand-rolling OKLCH.

Everything below is Baseline unless flagged. Snippets are copy-pasteable; re-tune values, keep the technique.

---

## Cross-cutting law: never author gradients or ramps in sRGB hex

8-bit sRGB is the root cause of three problems other files keep patching with grain:

1. **Banding** — 256 steps per channel isn't enough for a smooth large-area fade; you see stair-step contours.
2. **Hue skew** — interpolating hex→hex in sRGB drags saturated hues through a *muddy grey midpoint* (blue→yellow passes through dead grey, not through vivid green/cyan).
3. **Uneven lightness** — equal hex steps are not equal *perceived* steps, so ramps clump.

Grain hides banding; it does nothing for hue skew or uneven ramps. The fix is upstream: **author in a perceptual space (OKLCH/OKLab) and interpolate there.**

```css
/* Band-free, hue-correct: interpolation happens in OKLCH, not sRGB */
.hero{
  background: linear-gradient(in oklch, oklch(0.55 0.22 300), oklch(0.82 0.16 190));
}
```

`in oklch` / `in lab` gradient (and `color-mix`) interpolation is **Baseline** (Chrome 111, Safari 16.2, Firefox 113 — all shipped 2023). Use it everywhere you fade color. For a long-way-around hue path use `in oklch longer hue`; for the short arc it's the default.

---

## 1. OKLCH palette authoring

OKLCH is `oklch(L C H)`: **L** = perceptual lightness `0–1`, **C** = chroma (saturation, ~`0–0.37`, unbounded), **H** = hue angle `0–360`. Unlike HSL, equal L steps *look* equal and a fixed L holds its weight across hues — that's the whole point.

**Perceptually-even accent ramp** — step L, hold C and H constant:

```css
:root{
  --h: 264; --c: 0.14;                    /* one hue + chroma for the family */
  --accent-50:  oklch(0.97 var(--c) var(--h));
  --accent-100: oklch(0.92 var(--c) var(--h));
  --accent-300: oklch(0.78 var(--c) var(--h));
  --accent-500: oklch(0.62 var(--c) var(--h));   /* base */
  --accent-700: oklch(0.48 var(--c) var(--h));
  --accent-900: oklch(0.32 var(--c) var(--h));
}
```

Fixed-lightness palettes stay legible in **both** light and dark: a `L 0.62` accent carries the same contrast weight on white or near-black, so you don't re-pick colors per theme. (Chroma near the gamut edge clips at very high/low L — pull C in for the `50`/`900` ends if they look flat.)

**Tint/shade tokens from one base** — `color-mix` in OKLCH (Baseline 2023):

```css
--accent-tint:  color-mix(in oklch, var(--accent-500) 70%, white);
--accent-shade: color-mix(in oklch, var(--accent-500) 70%, black);
```

**Weak / alpha variants** — relative color syntax pulls `l c h` off an origin and overrides one channel (here alpha). Baseline **2024**:

```css
--accent-weak:  oklch(from var(--accent-500) l c h / 0.12);   /* 12% wash, same hue */
--accent-hover: oklch(from var(--accent-500) calc(l + 0.06) c h);  /* lighten via L */
```

Relative syntax means one brand token generates the whole system — no color picker, no drift.

---

## 2. Wide gamut (P3) accents, safely gated

Display-P3 covers ~50% more area than sRGB. P3 accents are the **vivid glow** award sites use — reds/greens/blues that sRGB physically can't show. Gate them so sRGB screens still get a valid color.

```css
:root{ --accent: oklch(0.62 0.14 264); }         /* sRGB-safe default */

@media (color-gamut: p3){
  :root{ --accent: oklch(0.70 0.28 320); }       /* higher chroma, only on P3 hardware */
}
```

`oklch()` already clamps out-of-gamut values per display, so the media query is often enough. When you want an explicit P3 color, feature-detect it:

```css
.badge{ background: #12b981; }                   /* sRGB fallback, first */
@supports (color: color(display-p3 1 1 1)){
  .badge{ background: color(display-p3 0.1 0.72 0.5); }
}
```

Ship the fallback declaration *before* the enhanced one so old engines that ignore the second keep the first.

---

## 3. Light + dark from one token set

Set `color-scheme` so form controls, scrollbars and the UA follow the theme, then let `light-dark()` pick per token. One layer ships both themes — no `.dark` class, no duplicated blocks. Baseline **2024**.

```css
:root{
  color-scheme: light dark;
  --surface: light-dark(#FAF8F3, #0F1117);
  --ink:     light-dark(#1A1714, #E5E7EB);
  --accent:  light-dark(oklch(0.55 0.16 264), oklch(0.72 0.16 264));
}
body{ background: var(--surface); color: var(--ink); }
```

`light-dark()` follows the used `color-scheme`, which respects the OS via `prefers-color-scheme`. To let users force one theme, override `color-scheme: light` (or `dark`) on `:root` — the same tokens re-resolve, no JS beyond flipping that one property.

---

## 4. Animatable color (zero JS)

Plain custom props are strings — they *snap* between values. Registering one with `@property` gives it a type, so the engine can **interpolate** it. This is how you animate gradient stops, angles and hues with no JavaScript. `@property`-registered props are Baseline (**2024**).

```css
@property --stop{ syntax:'<percentage>'; inherits:false; initial-value:0%; }
@property --angle{ syntax:'<angle>'; inherits:false; initial-value:0deg; }

.sheen{
  background: linear-gradient(var(--angle),
    oklch(0.55 0.22 300), oklch(0.82 0.16 190) var(--stop));
}

@media (prefers-reduced-motion: no-preference){
  .sheen{ animation: slide 6s linear infinite; }
}
@keyframes slide{ to{ --stop:100%; --angle:360deg; } }
```

For a hue spin, register `--h` as `syntax:'<number>'` and animate it inside `oklch(0.7 0.2 var(--h))`. **Always** wrap the animation in `prefers-reduced-motion: no-preference` (opt-in), and freeze on a good frame otherwise — a static gradient is still beautiful.

---

## 5. Accessibility close — perceptual space does NOT exempt you

OKLCH's `L` is *perceptual lightness*, not WCAG contrast. Equal-looking L values can still fail AA.

**Automated path — `contrast-color()`.** The browser picks a legible ink (black or white) for whatever surface you hand it, and re-resolves for free when `light-dark()` flips the surface — the automation that replaces the manual "eyeball AA in DevTools" chore below. Ship the fallback declaration *first* so pre-2026 engines still get a value:

```css
--btn-bg:  oklch(0.62 0.2 264);
--btn-ink: #fff;                              /* pre-2026 engines stop here */
--btn-ink: contrast-color(var(--btn-bg));     /* auto-picks black/white for AA */
```

Support: **Baseline Newly Available April 2026** (Chrome 147 / Firefox 146 / Safari 26.0). Because it's new, keep the manual check as the fallback for older engines.

**Manual fallback — verify AA.** Where `contrast-color()` isn't available, **verify computed contrast** (DevTools contrast checker, or the WCAG 2.x ratio) on every text/background pair — target **≥4.5:1** body, **≥3:1** large text and UI borders. This is the trap on gradient and glass surfaces: check against the *worst* region, not the average.

**Which algorithm.** Browsers currently compute both `contrast-color()` and DevTools ratios on **WCAG 2.x relative luminance**. APCA (the perceptual successor) was dropped from WCAG 3 in 2023 and WCAG 3's contrast algorithm remains undetermined as of 2026 — so target WCAG 2.x today. The math is swappable inside `contrast-color()` later without touching your code.

Honor user contrast and transparency preferences on any glass/gradient surface:

```css
@media (prefers-contrast: more){
  :root{ --ink: light-dark(#000, #fff); }        /* push text to the rail */
  .glass{ background: var(--surface); backdrop-filter: none; border-color: var(--ink); }
}

/* Progressive enhancement — Chromium/Safari only (Firefox behind a flag).
   Costs nothing where unsupported; the block just doesn't apply. */
@media (prefers-reduced-transparency: reduce){
  .glass{ background: var(--surface); backdrop-filter: none; }
  .gradient-scrim{ background: var(--surface); }  /* solid fill over see-through */
}
```

`prefers-contrast: more` is widely supported; `prefers-reduced-transparency` is **Chromium + Safari only — not Baseline** (Firefox still behind a flag as of 2026). Treat it strictly as enhancement, never as the only path to legibility. The progressive-enhancement fallback above is already correct: the block just doesn't apply where unsupported.

**Forced colors (Windows High Contrast) — stop painting, start mapping.** `forced-colors: active` is a *different mechanism* from `prefers-contrast`: the latter is only a contrast-bump *signal*, but forced-colors makes the OS **override your colors** with a small user-chosen *system palette* and flatten backgrounds and `box-shadow` to nothing. Don't fight it — map to the system color keywords so your UI inherits the user's theme: `Canvas`/`CanvasText` (surface + ink), `LinkText`, `ButtonFace`/`ButtonText`, `Highlight`/`HighlightText` (selection/active). Two things break silently: shadow- or background-defined **borders and icons vanish** (add a *real* `border`/`outline` so shape survives), and brand color drops out of chips/charts/swatches **where color itself is the data** — restore those, and only those, with `forced-color-adjust: none`, **never on body text** (that opts out of the user's legibility contract). `:focus-visible` rings drawn with `outline` survive forced-colors intact — keep them as-is.

```css
@media (forced-colors: active){
  .btn{ border: 1px solid ButtonText; }              /* shadow-only edge would vanish */
  .icon{ color: CanvasText; }                        /* currentColor icons stay visible */
  .card{ border: 1px solid CanvasText; box-shadow: none; }
  .swatch{ forced-color-adjust: none; }              /* legend chips: color IS the meaning */
}
```

---

## Browser-support tiering

Everything this file *leans on* is **Baseline** (works across current Chrome, Safari, Firefox); the one Newly-Available add-on, `contrast-color()`, ships behind a fallback so it never gates anything:

| Feature | Baseline since |
|---|---|
| `linear-gradient(in oklch/lab, …)`, `color-mix(in oklch, …)` | 2023 |
| `oklch()` / `oklab()` color values | 2023 |
| `light-dark()` + `color-scheme` | 2024 |
| relative color `oklch(from … l c h / …)` | 2024 |
| `@property` typed custom props | 2024 |
| `contrast-color()` | 2026 (Newly Available) |

So **feature-detect nothing critical.** The one concession to very old engines: ship a **hex fallback declaration before the `oklch()` one** — an engine that can't parse `oklch()` drops that line and keeps the hex.

```css
.cta{
  background: #6d28d9;                        /* pre-OKLCH engines stop here */
  background: oklch(0.55 0.22 300);           /* everyone current uses this */
}
```

Only wrap in `@supports` the genuinely edge features: explicit `color(display-p3 …)` (§2) and `prefers-reduced-transparency` (§5) — and both are enhancements over a valid fallback, so nothing breaks when they're absent.

---

## Quick selector

| Need | Reach for | Section |
|---|---|---|
| Smooth, hue-correct gradient | `linear-gradient(in oklch, …)` | Law |
| Even accent ramp | step L, hold C/H | §1 |
| Tint/shade tokens | `color-mix(in oklch, … white/black)` | §1 |
| Alpha / weak variant | `oklch(from … l c h / α)` | §1 |
| Vivid glow on good screens | `@media (color-gamut: p3)` + P3 | §2 |
| Both themes, one layer | `color-scheme` + `light-dark()` | §3 |
| Animate stops/hue, no JS | `@property` + `prefers-reduced-motion` | §4 |
| Legible ink over any surface | `contrast-color(var(--bg))` | §5 |
| Won't break legibility | verify AA, honor contrast/transparency prefs | §5 |

**Default move:** author accents in OKLCH, ship a hex fallback first, ship both themes via `light-dark()`, gate P3 and motion, verify ≥4.5:1.
