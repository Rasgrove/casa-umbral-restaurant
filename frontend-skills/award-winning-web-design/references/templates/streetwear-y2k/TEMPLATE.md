# Template — Streetwear Drop · Y2K Chrome

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** streetwear / sneaker-drop e-commerce landing (demo: "CHROMEHVN", a fictional limited-run chrome-footwear label dropping "HYPERGLOSS 01").
**Aesthetic direction:** Frutiger Aero / Y2K Chrome — see `../../aesthetic-directions.md` #8 and `../../color-texture-atmosphere.md` §8. Chrome/gloss type via stacked hard-stop gradients clipped to text, glossy pill buttons with a highlight sweep, bevelled countdown cells, one electric-lime accent on near-black. Deliberately picks ONE Y2K signature (chrome type) rather than piling chrome + glass + bubbles (the direction's kitsch trap).
**Mechanisms stolen:** e-commerce thesis from `../../gallery-by-vertical.md` §1 (product-first, one coherent motion language, every animation serves the buy-flow); the live countdown + chrome headline is the single signature move; grain overlay (`../../color-texture-atmosphere.md` cross-cutting law) kills gradient banding on every dark surface.

## What's in it
Preloader (counter + bar, gated on `document.fonts.ready`) · sticky blurring header · cart with live count + bump + aria-live toast · **countdown hero** (masked chrome line-reveal `<h1>`, floating product-hero SVG on a volt pedestal, `role="timer"` countdown to next Friday 20:00 local, notify CTA) · hero-anchored marquee · asymmetric 12-col lookbook grid (5 SVG cards, scale + sheen-sweep on hover/focus, stretched link) · "the drop" details block (spec dotted-leader list) · size/availability strip (sold-out states, single-select, aria-pressed) · reversed lookbook marquee · cart-style CTA (chrome headline, notify form + reserve-pair button that requires a size) · four-column footer with newsletter + oversized chrome wordmark · custom cursor (dot + inertial ring, desktop only) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **plus** per-effect fallbacks (line-reveal snaps to final, `.reveal` forced to `opacity:1`, marquees stopped, cursor hidden) · `prefers-reduced-transparency` (solid header/menu) · `prefers-contrast: more` (grain off, lines/mute lifted) · `:focus-visible` volt rings, `outline:none` only for mouse users · exactly one `<h1>` · semantic landmarks (`header`/`main`/`footer`/labelled `nav`s) · aria-live cart/size toast · `100svh` hero · IntersectionObserver reveals with static fallback · responsive (960 / 560 breakpoints: nav collapses to overlay, grid reflows, countdown cells flex) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and disabled under reduced-motion · all imagery inline SVG/CSS/gradients (no external image URLs) · countdown always resolves to a future window and rolls over.

## Design tokens
- **Palette:** `--void:#05060a` · `--void-2:#0b0d14` · `--void-3:#12141d` (black base) · `--ink:#eef1f7` · `--mute:#8a90a6` · chrome ramp `--chr-hi:#ffffff` → `--chr-mid:#b8c0cc` → `--chr-lo:#7a8699` → `--chr-deep:#4a5266` · one electric accent `--volt:#c6ff2e` (+ `--volt-deep:#8fce00`).
- **Type:** Anton (heavy display/logo/numerals) + Space Grotesk (body/UI) + Space Mono (prices, indices, countdown) — Google Fonts, with Impact / Arial Narrow / system-mono fallbacks.
- **Signature CSS:** chrome text = a stacked hard-stop vertical gradient clipped to the glyphs plus a rim highlight —
  ```css
  .chrome{
    background:linear-gradient(180deg,#e9eef6 0%,#fff 22%,#c3ccdb 40%,#9aa4b6 50%,
      #6c7688 58%,#aab3c4 72%,#fff 88%,#d6dde8 100%);
    -webkit-background-clip:text; background-clip:text; color:transparent;
    -webkit-text-stroke:1px rgba(255,255,255,.16);
    filter:drop-shadow(0 1px 0 rgba(255,255,255,.5)) drop-shadow(0 6px 20px rgba(0,0,0,.55));
  }
  ```
  `.chrome--volt` swaps the ramp to lime for one accent word; glossy pill = a `::before` white-to-transparent top-half highlight on a `999px` radius.

## How to adapt (swap points)
1. **Brand:** replace "CHROMEHVN" / "HYPERGLOSS 01" logo, hero lines, drop copy, spec values, prices ($240), lookbook card names, footer wordmark, and the `mono` chip text (`HVN·01`) with your own invented name and voice.
2. **Palette:** retune the `:root` tokens — keep the recipe (chrome silver + **one** electric accent + near-black). Swap `--volt` to any single saturated hue; the chrome ramp and grain carry the era, so don't add a second accent or it stops reading as chrome.
3. **Countdown target:** `nextTarget()` computes the next Friday 20:00 in the visitor's local time. Point it at a fixed `new Date('YYYY-MM-DDT20:00:00Z')` for a real launch, or change the weekday/hour. It rolls to the next window when it hits zero — keep that guard so the timer never sits at `00:00:00`.
4. **Products:** each `.look__card` is self-contained (tag, inline SVG art, name, price, stretched link) — duplicate/remove and re-balance the `grid-column` spans; the sneaker hero SVG (`#chromeBody` / `#sole` gradients) is one block you can restyle or replace with your product silhouette.
5. **Sizes:** the size strip is generic buttons — edit the labels, mark stock with `aria-disabled="true"`, and the "Reserve pair" button already refuses to add to cart until a size is `aria-pressed`.
6. **Vertical shift:** the shell (preloader / header / countdown hero / marquee / lookbook grid / details / size strip / CTA / footer) fits any hyped limited-drop launch (apparel capsule, vinyl/record press, watch, collectible) — swap the size strip for the relevant variant axis and keep the countdown as the anchor.
7. **Keep it un-templated:** if a logo swap would make it "any dark Y2K page," change a load-bearing decision (the chrome ramp stops, the accent hue, or the hero line-reveal) per the direction's kitsch/AI-tell warning — one Y2K signature, executed cleanly, not effect soup.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
