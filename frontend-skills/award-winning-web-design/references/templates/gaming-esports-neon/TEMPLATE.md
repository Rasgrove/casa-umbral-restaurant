# Template — Esports Team · Neon Tech

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts `<link>` only, all imagery inline SVG/CSS/gradients).
**Vertical:** esports team / gaming org (demo: "VOLTHEX", a fictional competitive collective).
**Aesthetic direction:** Neon / Dark Tech Maximalism — see `../../aesthetic-directions.md` #9 (Dark Glow / Bloom) crossed with #17 (Brutalist Terminal) HUD motifs. Emissive cyan + magenta bleeding onto near-black, angular clip-path frames, heavy display + mono, dot-grid + scanline atmosphere.
**Mechanisms stolen:** dark-glow bloom (accent color blurred behind focal elements) + dot-grid/scanline texture from `../../color-texture-atmosphere.md`; angular HUD `clip-path` frames are the single signature move; grain overlay kills gradient banding on the neon fields. Deliberately avoids the generic "purple gradient SaaS" gaming look — the load-bearing idea is the HUD-framed roster grid, not the glow alone.

## What's in it
Preloader (real % counter + gradient boot bar) · sticky header that shrinks on scroll and auto-hides on scroll-down · perspective floor-grid hero with dual bloom orbs, masked line-reveal `<h1>`, animated hex emblem (counter-rotating rings), live status pill + circuit stats · infinite marquee ticker · **HUD-framed roster grid** (6 procedural operator portraits, hover lifts + neon edge + K/D readout) · fixture board with LIVE / WON / upcoming status chips · trophy case (angular frames, stroked place numerals) · sponsor strip (grayscale→neon on hover) · shop teaser (feature jersey drop + two merch cards, all inline SVG) · enlistment CTA · oversized stroked-wordmark footer · custom cursor (desktop) with magnetic-target hot state · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + a real fallback for every effect (hero lines rest visible, ticker/grid-tilt/spin frozen, preloader skipped, cursor disabled) · `:focus-visible` rings (amber, high-contrast) · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`) · `100svh` hero · IntersectionObserver reveals with staggered card entrances · responsive mobile-first (1000/720/520 breakpoints) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and reduced-motion · aria-labels on all meaningful SVG graphics, `aria-hidden` on decorative clones · escaped user-facing strings in the JS render helpers.

## Design tokens
- **Palette:** `--void:#050609` · `--panel:#0b0e15` · `--panel-2:#10141f` · `--cyan:#00f0ff` (neon 1) · `--magenta:#ff1f8f` (neon 2) · `--amber:#ffd000` (status, sparing) · `--ok:#3dffab` · text `--ink:#e8eef7` / `--ink-dim:#8a94a8`. P3 vividness upgrade behind `@media (color-gamut: p3)`.
- **Type:** Chakra Petch (heavy display / headings / numerals) + Space Grotesk (body/UI) + JetBrains Mono (kickers, HUD labels, stats) — Google Fonts, with Impact/system-ui/Consolas fallbacks.
- **Signature CSS:** angular HUD frame `clip-path:polygon(var(--edge) 0,100% 0,…,0 var(--edge))` (`.clip` / `.clip-r` mirror) + bloom `filter:blur(90px)` accent orbs + `-webkit-text-stroke` neon outline headings + dot-grid `radial-gradient` background.

## How to adapt (swap points)
1. **Brand:** replace "VOLTHEX" logo/mark SVG, hero copy, tagline, footer wordmark, and the `EST. 2019` emblem text. One hex mark + one wordmark is the whole identity — keep it that tight.
2. **Palette:** change the `:root` tokens — keep `--void` near-black + exactly **two** electric neons (`--cyan` + `--magenta`); recolor as a complementary or split-complementary pair so bloom orbs and gradients stay vivid, not muddy. Verify body text ≥4.5:1 against the darkest bloom region, not the average.
3. **Roster:** edit the `players` array in the `<script>` (`no/role/name/handle/kd/hs/hue`). The `avatar()` helper draws a procedural HUD portrait per player — swap it for real headshots by replacing the `<div class="avatar">` inner SVG with an `<img>` (keep inline SVG if staying asset-free). `hue` alternates cyan/magenta per card for rhythm.
4. **Schedule / trophies / sponsors:** edit the `matches`, `trophies`, and `sponsors` arrays. Match status classes: `live` (magenta pulse), `win` (green), empty (upcoming). All rendered from data — add/remove rows freely.
5. **Vertical shift:** the shell (preloader / auto-hiding header / grid-floor hero / ticker / card grid / status board / trophy case / partner strip / product teaser / CTA / stroked-wordmark footer) generalizes to any competitive or tech-brand vertical — a streamer network, a hardware launch, a hackathon, a crypto/DAO team. Swap the "roster" for products/creators and the "fixture board" for a release timeline or leaderboard.
6. **Keep it un-templated:** the HUD `clip-path` frame + procedural-portrait grid is the memorable idea. If a swap leaves it reading as generic dark-glow SaaS, push the signature: sharpen the clip angles, add a scanline sweep, or drive one accent from live data (a real countdown, an animated K/D bar).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
