# Template — AI Platform · Cosmic Aurora

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; one Google Fonts `<link>` with full system fallbacks, no CDN JS so it works offline).
**Vertical:** AI / developer-infrastructure product landing (demo: "Nebulark", a self-tuning inference-mesh that routes model calls across providers/regions with cost governance and observability).
**Aesthetic direction:** Cosmic Aurora — see `../../aesthetic-directions.md` #1 (and the "Gradient Mesh / Aurora" build in `../../color-texture-atmosphere.md` §1). Organic drifting color fields behind frosted glass; OKLCH palette; grain to kill banding.
**Mechanisms stolen:** the CSS-only turbulent mesh — 3–5 stacked blurred `radial-gradient` orbs, each *scaled up* rather than blurring 100vw (GPU-safe), authored + interpolated `in oklch` to kill 8-bit banding, finished with a grain overlay — is the single signature move (aesthetic-directions #1 "Default (CSS-only)"; color-texture §1 "CSS-only mesh"). Asymmetric orb placement + off-center focal weight + grain deliberately dodge the "evenly-spaced symmetric orbs read as generated" AI/template tell that entry warns about. No WebGL, no `whatamesh` — the zero-dependency baseline, so it degrades perfectly and ships in the stylesheet.

## What's in it
Fixed animated aurora field (5 asymmetric drifting orbs, distinct arcs) + grain overlay · sticky frosted-glass header that tightens on scroll (collapses to overlay menu) · hero at `100svh` with a frosted-glass card floating over the mesh (single `<h1>` with a gradient-clipped phrase, subhead, live-status badge, email-capture form with `aria-live` confirm) · logo strip (6 inline-SVG wordmarks) · quiet bento of capabilities (5 cells — ONE dominant `span 2/2` hero cell holding an animated SVG routing-mesh diagram, one wide cell, one oversized gradient stat, plus glyph cells) · how-it-works 3-step with gradient underline that draws on section-enter · metrics band (4 frosted cells, count-up on view with static fallback) · CTA card · 4-column footer with operational-status line · custom cursor (desktop only) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset PLUS per-effect fallbacks (`.reveal` is `opacity:1` by default and only hidden under `no-preference` + JS; reduce-block force-resets reveals to `1` and step-lines to full width; aurora drift + badge pulse freeze on a frame) — no content ever stuck at `opacity:0`, plus a JS safety-net timer that force-reveals if the IntersectionObserver never fires · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`, real `button`/`a`/`form`) · `:focus-visible` cyan rings · `aria-live="polite"` capture confirm · decorative aurora/grain/cursor marked `aria-hidden` · `role="img"` + `aria-label` on the routing-mesh diagram, `aria-label` on icon-only controls and SVG wordmarks · `100svh` hero · IntersectionObserver reveals + count-up (both with static fallbacks) · `prefers-reduced-transparency` (drops `backdrop-filter` to a solid fill) and `prefers-contrast: more` (kills grain, brightens ink, opaques glass) honored alongside reduced-motion · responsive mobile-first with 960px + 640px breakpoints (nav collapses to overlay, bento reflows 4→2→1, metrics 4→2, capture stacks) · custom cursor gated behind `(hover:hover) and (pointer:fine)` AND `no-preference` · every `in oklch` gradient ships a plain-angle fallback line first (last-valid-declaration wins) so older engines don't drop the whole rule · no CDN JS (works offline).

## Design tokens
- **Palette:** `--void:#0B0B1A` (deep-indigo canvas) · `--indigo:#3B1E6E` · `--violet:#6D28D9` · `--teal:#2DD4BF` · `--cyan:#22D3EE` · `--orchid:#F0ABFC` (aurora ramp) · `--paper:#F4F1FB` (off-white ink) · `--ink-2:#c3bdd8` · `--ink-3:#8b86a6` (mono labels). Glass surfaces: `--glass:rgba(20,16,42,.44)` fill, `--glass-line:rgba(200,180,255,.16)` specular hairline. Orb fills are authored in OKLCH (`oklch(0.52 0.24 300)` etc.) and a `@media (color-gamut: p3)` block bumps chroma for wide-gamut displays.
- **Type:** Space Grotesk (display + body, 400–700) + Space Mono (eyebrows / labels / metrics) — Google Fonts, with `ui-sans-serif, system-ui` and `ui-monospace, Menlo, Consolas` fallbacks.
- **Signature CSS — the CSS-only aurora (stacked blurred OKLCH orbs, scaled not 100vw-blurred, asymmetric, slow drift) + grain:**
  ```css
  .orb{ position:absolute; border-radius:50%; filter:blur(64px);
        mix-blend-mode:screen; will-change:transform; }
  .orb--a{ width:52vmax; aspect-ratio:1; top:-16%; left:-10%;   /* asymmetric placement */
    background:radial-gradient(circle at 50% 50%, oklch(0.52 0.24 300) 0%, transparent 68%); }
  @media (prefers-reduced-motion: no-preference){
    .orb--a{ animation:drift-a 26s var(--ease) infinite alternate; } /* each orb a different arc */
  }
  @keyframes drift-a{ from{transform:translate(0,0) scale(1);} to{transform:translate(9%,7%) scale(1.16);} }
  .grain{ position:fixed; inset:0; z-index:-1; pointer-events:none; opacity:.05; mix-blend-mode:overlay;
    background:url("data:image/svg+xml,…feTurbulence baseFrequency='0.82' numOctaves='3'…"); }
  ```
  Text/stat gradients use the `linear-gradient(<angle> in oklch, …)` band-free interpolation, always preceded by a plain-angle fallback line.

## How to adapt (swap points)
1. **Brand:** replace the "Nebulark" wordmark SVG + name, hero `<h1>` (keep exactly one, keep the `.grad` span on one phrase), badge, subhead, capture copy, bento/step/metric/CTA/footer text, and the 6 logo-strip wordmarks. Invent a product whose ONE real surface you can render in HTML — here it's the animated SVG routing mesh in the hero bento cell; make it show *your* product, not generic chrome.
2. **Palette:** retune the `:root` tokens but keep the recipe — 1 dominant hue + 2 accents over a near-black tinted `--void` (never pure `#000`). Author large fills `in oklch`, keep the grain layer, and verify body/label text clears WCAG-AA against the *darkest* mesh region, not the average. If you shift hue family, update the OKLCH orb fills and the `@media (color-gamut: p3)` overrides together.
3. **The aurora:** each `.orb` is independent — move/resize/recolor, but keep placement **asymmetric** and off-center, keep 3–5 orbs (not a symmetric ring), and keep the grain. Symmetric evenly-spaced orbs without grain is the exact "generated" tell to avoid. Tune drift `%`/`scale` and 22–36s durations for more or less turbulence; the reduced-motion branch freezes them automatically.
4. **Bento:** each `.cell` is self-contained — duplicate/remove to land on 4–8 cells, but keep EXACTLY ONE `.cell--hero` (`span 2/2`) and ONE `.cell__num` (the single oversized gradient stat). Reskin the SVG `.mesh` diagram (nodes/edges/`animateMotion` packets) to model whatever your product actually does, or swap it for a different real surface.
5. **Sections:** logo strip, how-it-works 3-step, metrics band (edit `data-count`/`data-suffix`/`data-decimals`), CTA, and footer are drop-in. The whole shell (header → hero+card → logos → bento → steps → metrics → CTA → footer) works for any AI / dev-tool / fintech-infra product where "modern infra, alive" is the pitch.
6. **Keep it un-templated:** if the result could be any SaaS with a logo swap, change the signature — the asymmetric OKLCH aurora + grain, the frosted-glass card over live motion, and the one real product surface are what separate this from a generic mesh-gradient hero (per aesthetic-directions #1's "AI/template tell").

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
