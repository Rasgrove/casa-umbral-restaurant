# Template — Utility-scale Renewable Generator / Grid Operator · Aurora-on-Dark Banded Glow

**File:** `index.html` (single self-contained file, ~60 KB — `wc -c index.html` → 61554; zero dependencies, all CSS/JS inline, all imagery inline SVG + CSS gradients, no CDN JS, works offline; one Google Fonts `<link>` with full system fallbacks).
**Vertical:** utility-scale renewable energy — a generator that also publishes grid data (demo: **Coastal Plain Renewable Power**, a *fictional* six-site operator running offshore and onshore wind, solar, hydro, biomass CHP and battery storage, and publishing its hourly generation mix). Energy, utilities and physical infrastructure were an unclaimed vertical in this library before this template.
**Aesthetic direction:** **#21 Aurora-on-Dark Banded Glow** — see `../../aesthetic-directions.md` §"21. Aurora-on-Dark Banded Glow", whose signature element is "stacked `conic`/`linear` gradient bands with `filter:blur()` and `mask` fade, animated by slow `background-position`", whose motion note is "~20s linear loop on `background-position`; grain on top to dither banding", and whose reduced-motion note is "`animation-play-state:paused` on a chosen frame". This is the library's first pure instance of that row. Before it, `grep -ilE 'conic-gradient' */index.html | grep -v energy-grid-aurora | wc -l` returned **0**, against `ls -d */ | wc -l` → **58** template directories including this one (re-derive both; the library grows); the direction's actual mechanism was unused across the whole library, and `product-launch-waitlist` covered row 21 only as blurred radial orbs (#9 × #21), not ribbons.
**Concept spine:** *the aurora is the meter.* The glow is not atmosphere — it is the chart. One data object sets five fractions on `:root`, and those five fractions set the angular width of every ribbon band, the widths of the stacked bar, the numbers in the table, and the plain-language answer line in the hero. Scrub the hour and the sky redraws because the sky is the data.

**Mechanisms stolen:**
- The direction's own stacked-conic ribbon field, built for real: five hues (one per generation source) laid out as angular bands whose widths are the metered shares.
- The #21 entry's own instruction to interpolate the bands `in oklch` so they do not band or skew hue in the first place (it cross-refers to `../../color-systems.md` for OKLCH authoring), with the plain-`sRGB` fallback declaration shipped first so an engine that cannot parse the interpolation method keeps the previous valid line.
- The house grain finisher (`feTurbulence` data-URI at `opacity:.055`, `mix-blend-mode:overlay`) to dither the residual 8-bit banding a large blur always leaves.
- The show-the-arithmetic discipline `stay-direct-booking` and `funeral-home-register` established — every derived number on the page states the sum it came from, and the register lists what is *missing* as well as what is published.

## What's in it

Sticky blurred header (brand mark + horizontally-scrollable nav that never hides on mobile + amber CTA) · **hero** at `88svh` (layout family: full-bleed) with the three-ribbon conic aurora, a masked veil that guarantees the composited text ground, one `<h1>`, a live-metering badge and a plain-language *"in the hour to 13:00, 84% of the electricity we metered onto the grid came from wind, sun, water and biomass"* answer line · **01 generation mix** (editorial split) — a stacked bar drawn from the same four cumulative fractions as the aurora, a live `<input type="range">` 24-hour scrubber with a per-hour `aria-valuetext`, a five-row source table with share + MW, and a `<details>` holding the **complete 24-hour table** plus the carbon arithmetic · **02 asset register** (table/register) — six sites with technology, nameplate, unit count, 2025 output, commissioning year and status · **03 how power reaches you** (numbered step rail) — five steps from metering to settlement, each with a mono spec line, closed by an honest caveat that electrons are not tagged and the page describes a metered mix and a contractual chain, not a physical path · **04 carbon intensity** (full-bleed stat band) — four count-up figures, each reproduced from a printed sum · **05 corporate supply** (editorial split) — PPA terms `<ul>` and a validated enquiry form · **06 transparency &amp; reporting** (list/register) — what is published and at what cadence, ending with two rows that say *Pending* and *Not measured*, plus an explicit placeholder block · footer with a full fictional-brand disclosure.

Section plan check (build-pipeline field D): full-bleed → split → table/register → step-rail → full-bleed band → split → list/register. **Five distinct layout families across seven sections; no two consecutive sections share a family.**

## Craft floor (already met)

- **One `<h1>`** (`grep -c "<h1" index.html` → 1) · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`, real `<table>`/`<caption>`/`<th scope>`, real `<form>`/`<label>`/`<button>`, `<ol>` for the step sequence) · skip link · `:focus-visible` ring · `role="status" aria-live="polite"` on the form result · decorative aurora and grain `aria-hidden` · the stacked bar is `aria-hidden` because the `<table>` beside it carries the same numbers.
- **`prefers-reduced-motion` is substitution, not deletion.** There is no blanket kill-switch anywhere in this file — `grep -n 'animation-duration:' index.html` returns nothing, and the only `animation:none` is on the one decorative pulsing dot in the live badge, which carries no content. The three ribbons keep their exact animations and are **paused on chosen frames** (`animation-delay:-6.2s / -15.4s / -9.8s` against 19s / 27s / 23s loops) so the field still reads as offset ribbons rather than one flat wash; the reveal transition is force-reset to `opacity:1; transform:none`; the step rail is force-drawn to `scaleY(1)`; the badge pulse stops; `scroll-behavior` drops to `auto`. **The 24-hour scrubber remains fully operable** — verified: with `--force-prefers-reduced-motion`, `animationPlayState` is `paused` on all three ribbons, every `.reveal` computes `opacity:1`, the rail computes `matrix(1,0,0,1,0,0)`, and the slider is present and not disabled.
- **Nothing is stuck hidden.** Full inventory in "The self-sweep" below; every hiding rule names its restorer, and the only JS-dependent hides sit behind `.js` set by an inline `<head>` script.
- **`svh` hero**, responsive to 375px: nav becomes a scrollable row rather than a hidden drawer (there is no hidden mobile menu in this template at all), the split collapses to one column at 920px, stats go 4→2→1, the form rows stack, and the wide register scrolls inside its own `overflow-x` container. Measured at 489px client width: `document.documentElement.scrollWidth === clientWidth` — the body never scrolls horizontally.
- `prefers-reduced-transparency` (drops the header blur, calms the aurora) and `prefers-contrast: more` (kills the grain, calms the aurora, lifts `--ink-2`/`--ink-3` and the hairlines) honoured alongside reduced motion · a print stylesheet that drops the aurora, grain and header.

## Design tokens

- **Palette — deep near-black BLUE-GREEN, deliberately not the violet/magenta cosmos of `ai-cosmic-aurora` or `crypto-web3-dark`:**
  `--base:#04100E` · `--base-2:#071815` · `--panel:#0A211D` · `--panel-2:#0D2A25` · ink `--ink:#E7F2EE` / `--ink-2:#ABC4BC` / `--ink-3:#7E9992`.
  **One hue per generation source, ordered as a hue ramp:** `--hydro:#2FB6D6` (teal-blue) → `--wind:#35D0A0` (green) → `--biomass:#B6D14A` (yellow-green) → `--solar:#F5B13C` (amber) → `--gas:#8FA3A0` (a desaturated slate, colourless on purpose — it is not renewable).
  **Exactly one warm amber is promoted out of the data into the UI:** `--accent` *is* `--solar`, used for the CTA fill, the hero's one emphasised phrase, the step indices and the answer-line rule. Nothing else on the page is warm.
  Ribbon paints are dimmed siblings (`--r-hydro:#1E7C93` … `--r-gas:#2A3A38`) so three screened layers stack without blowing out.
- **Contrast, recomputed from the composited colours (WCAG 2.x, sRGB relative luminance):**
  on `--base`: `--ink` **16.89:1**, `--ink-2` **10.46:1**, `--ink-3` **6.32:1**, `--accent` **10.35:1** ·
  on `--panel`: **14.69 / 9.10 / 5.49** · on `--panel-2`: **13.33 / 8.26 / 4.99** · on `--base-2`: **15.93 / — / 5.96**.
  Every body and label pair clears AA 4.5:1; the smallest margin in the file is `--ink-3` on `--panel-2` at 4.99:1.
  The amber CTA is `--base` **on** `--accent` = **10.35:1** — never `--ink` on `--accent`, which is 1.63:1.
  **Focus ring:** `outline:2px solid var(--ink); outline-offset:3px`. The offset places the ring on the *parent* surface, never on the amber button face. Grounds it can land on: `--base` 16.89 · `--base-2` 15.93 · `--panel` 14.69 · `--panel-2` 13.33. There is no light band anywhere on this page. Two grounds are *composited* rather than flat and were therefore measured off the render rather than asserted: the hero copy column above `.hero__veil` (brightest non-text pixel `#091410` at 1280×900, `#0B1510` at 1280×700 → `--ink-3` **6.13:1 / 6.08:1**, `--ink` 16.4/16.2) and the translucent sticky header over the aurora's top edge (`#302218` / `#31261F` → `--ink-3` **5.01:1 / 4.80:1**, `--ink` 13.40/12.84). Both clear AA, so the ring never approaches 1:1 anywhere it can land. The aurora's own bright band reaches `#B7AE7E` — which is exactly why **no text is placed on it**: the veil ramp is a contrast guarantee, and slackening it dropped the hero eyebrow to 2.72:1 in the first draft.
- **Type:** **Geist** 300–700 (display + body) + **Geist Mono** 400–500 (eyebrows, indices, every figure) — the direction's own recommended face, and unused elsewhere in this library (`grep -ho "family=[A-Za-z+]*" */index.html | sort | uniq -c` → Geist absent before this build). Fallbacks `ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto` and `ui-monospace, SFMono-Regular, Menlo, Consolas`. `font-variant-numeric:tabular-nums` on every number so the scrubber does not make columns jitter.
- **Signature CSS — the ribbon field. The stop list is authored ONCE and substituted into every layer:**
  ```css
  :root{
    /* the data: five fractions, written by JS, defaulting to the 13:00 row */
    --f-hydro:.08; --f-wind:.32; --f-biomass:.06; --f-solar:.38; --f-gas:.16;
    --k1: var(--f-hydro);
    --k2: calc(var(--k1) + var(--f-wind));
    --k3: calc(var(--k2) + var(--f-biomass));
    --k4: calc(var(--k3) + var(--f-solar));
    --fea: .018;                     /* symmetric feather, see below */
    --stops:
      var(--r-hydro) 0deg,
      var(--r-hydro) calc((var(--k1) - var(--fea)) * 360deg),
      var(--r-wind)  calc((var(--k1) + var(--fea)) * 360deg),
      var(--r-wind)  calc((var(--k2) - var(--fea)) * 360deg),
      /* … one pair per source, ending on --r-gas 360deg … */;
  }
  .rib--1{
    background-size:58vw 100%;
    /* FALLBACK FIRST — an engine that cannot parse the interpolation method
       keeps this line instead of dropping the declaration entirely */
    background-image:conic-gradient(from 196deg at 50% 205%, var(--stops));
    background-image:conic-gradient(from 196deg at 50% 205% in oklch, var(--stops));
    filter:blur(14px) saturate(126%); mix-blend-mode:screen;
  }
  @keyframes drift-1{ from{ background-position:0 50% } to{ background-position:-174vw 50% } }
  @media (prefers-reduced-motion: no-preference){ .rib--1{ animation:drift-1 19s linear infinite } }
  @media (prefers-reduced-motion: reduce){
    .rib--1{ animation:drift-1 19s linear infinite;
             animation-delay:-6.2s; animation-play-state:paused; }
  }
  ```
  **Why the feather is symmetric:** each boundary is a pair of stops at `--kN ± --fea`, so the 50% crossover of every boundary lands exactly on the cumulative share. Verified from the computed value at the default hour: with `--k1 = .08` and `--fea = .018`, Chrome resolves the pair to `22.32deg` and `35.28deg`, whose midpoint is `28.8deg = 0.08 × 360`. **Band width equals metered share**, to the resolution of the feather. The stacked bar in section 01 uses the same `--kN` with *hard* double stops and no feather at all — it is the readable chart, so it does not soften; the aurora is the same numbers at atmospheric scale, so it does.
  **The cascade trap this file deliberately avoids:** only `background-position` is animated. `background-image` is never animated, so the JS-written `--f-*` always win. Animating the `background` shorthand instead would make the animation outrank the author declaration and freeze the chart on whatever mix it started with — the running-animation rule from `../../build-pipeline.md` §"The self-sweep — run the gates on your OWN output, before you call it done", in its most expensive form.
- **Baseline states of what this template leans on** (only Limited / Newly available / Widely available; verify on MDN BCD or webstatus.dev at write time, because these move):
  - `conic-gradient()` — **Widely available**.
  - Gradient interpolation in a named colour space (`in oklch`) — **Newly available**: Chrome 111 and Safari 16.4 (both Mar 2023), Firefox 127 (Jun 2024), so the Baseline clock started mid-2024 and its promotion to Widely available falls around the end of 2026. This is exactly why the sRGB fallback line ships first.
  - `mask-image` (unprefixed) — Baseline **newly available** since Dec 2023, i.e. its 30-month promotion lands mid-2026; the template ships `-webkit-mask-image` alongside regardless.
  - `svh` units, `color-mix()`, `background-blend`-free layered backgrounds, `IntersectionObserver` — **Widely available**.
  - Not used at all, deliberately: `@property` (still **Newly available**, July 2024), `:has()`, WebGL, canvas.

## How to adapt (swap points)

1. **Swap the data object, and everything follows.** `MIX` in the inline script is 24 rows of `[hour, wind, solar, hydro, biomass, gas, gCO₂/kWh, demandMW]`. Replace it with the client's real series — or wire `draw()` to a `fetch()` of their half-hourly feed — and the ribbons, the bar, the table, the MW column, the answer line and the `aria-valuetext` all follow from the same numbers. **Keep the shares summing to 100**, keep the `:root` defaults in sync with the row you hard-code into the HTML (here 13:00), and keep the full table in the `<details>` so the page is complete with JS off.
2. **Change the number of sources.** Five is not structural. For each source you add or remove: one `--<source>` hue, one `--r-<source>` ribbon paint, one `--f-<source>` fraction, one `--kN` cumulative step, one pair of stops in `--stops` (and one in `--stops-l`), one pair of hard stops in `.mixbar`, one `KEY` entry, one table row. Keep the hues in a monotonic ramp — the ribbons crossfade between *adjacent* stops, so a hue that jumps out of order is the one place this design gets muddy.
3. **Retune the palette but keep the recipe.** A near-black tinted base (never `#000`), one hue per data series ordered as a ramp, and **exactly one** of those hues promoted to the CTA. If you move off blue-green, re-derive every ratio in the Design-tokens block above rather than trusting these; the amber CTA in particular only works because it is a light fill carrying dark text.
4. **Retune the ribbons.** Each `.rib--N` owns its `top`/`height`, `background-size` (smaller tile = more repeats = tighter striations), `blur`, `opacity`, `rotate`, conic `from` angle and centre, and drift duration. Rules that matter: the drift `to` value must be a **whole number of tiles** or the loop visibly jumps; the reduced-motion block must keep the same `animation` and only add `animation-delay` + `animation-play-state:paused`, choosing a frame where the layers are visibly offset; and the `.aurora` mask must keep its fade at the top edge or the field cuts off under the header.
5. **Swap the sections for the client's real obligations.** The asset register, the step rail, the carbon band and the transparency register are all just structured content — a water utility, a district-heating operator, a waste-to-energy plant, a datacentre publishing PUE, or a transport operator publishing punctuality can all use this skeleton unchanged. What must not be swapped out is the **honest caveat** in section 03 and the **two admitted gaps** in section 06: they are the reason the page reads as an instrument and not as marketing, and deleting them turns the whole concept spine into decoration.
6. **Never assert what you have not verified.** Every figure here is illustrative and the footer says so. Do not ship a licence number, regulator, certification, award or press mention on this page until the client has handed you the real one — the placeholders are written as `ILLUSTRATIVE` on purpose so they fail loudly rather than quietly.
7. **Keep it un-templated.** If the result could be any dark SaaS page with a logo swap, the signature has gone missing. What separates this build is that the glow is a chart with a scrubber attached, that it is blue-green rather than violet, and that the copy admits what it does not measure. Change the vertical, change the data, change the hues — but keep the aurora load-bearing.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
