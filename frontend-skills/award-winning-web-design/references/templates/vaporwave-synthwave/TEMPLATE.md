# Template — Music Net-Label · Vaporwave / Synthwave

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** music net-label / retro digital artist (demo: "VHS·HORIZON", a synthwave net-label pressing neon to tape from "a sunset that never sets").
**Aesthetic direction:** Vaporwave / synthwave retro-futurism — see `../../aesthetic-directions.md` #8 (Frutiger Aero / Y2K Chrome) and `../../color-texture-atmosphere.md` §8. Sunset magenta·cyan·violet gradients, a CSS perspective-grid horizon, chrome/gloss display type, VHS scanline + film grain, 80s neon glow.
**Mechanisms stolen:** the CSS **perspective-grid horizon** (a `rotateX(76deg)` floor of cyan grid lines scrolling toward a vanishing point) is the single signature move; chrome text via stacked hard-stop `background-clip:text`; grain + scanline overlays from `color-texture-atmosphere.md`'s cross-cutting grain law plus a `repeating-linear-gradient` CRT scanline. Deliberately distinct from `streetwear-y2k` (that is black-base **chrome commerce** for a sneaker drop; this is magenta-sunset **net-art / music** energy — different palette, signature, and vertical).

## What's in it
Fixed blur-on-scroll nav + mobile overlay menu · neon hero (`100svh`) with sunset-gradient sky, banded sinking sun, glowing horizon bar, animated CSS perspective grid, chrome-clipped title with line-mask reveal, and a glossy "play latest" CTA with animated equalizer · mixtape marquee (pause-on-hover) · 6-up releases grid (per-release inline-SVG album art, artist, format, listen/stream/cassette links) · 8-artist roster grid (inline-SVG avatars, genre, count) · about/manifesto panel with gradient-numeral stat block · full-moon newsletter with local email validation + `aria-live` status · oversized-type footer · custom cursor (desktop) · IntersectionObserver reveals.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + per-effect fallbacks (reveals force-shown, hero lines un-translated, grid/marquee/equalizer/scanline-drift/pulse animations gated) · `prefers-reduced-transparency` fallback for the blurred nav + menu · `:focus-visible` rings · single `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`) · `role="dialog"`+`aria-modal` menu with Esc-to-close and focus return · `aria-live` newsletter status · decorative SVG marked `aria-hidden`, meaningful album/avatar SVG given `role="img"`+`aria-label` · `svh` hero · responsive (900/560 breakpoints) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and disabled under reduced-motion.

## Design tokens
- **Palette:** `--night:#10021f` · `--night-2:#1a0533` · `--night-3:#240a45` · `--ink:#f6ecff` · `--mute:#b39ad6` · sunset `--magenta:#ff2e97` · `--cyan:#22e6ff` · `--violet:#a855ff` · warm `--sun-warm:#ff7a3d` / `--sun-gold:#ffd166` · rare `--lime:#8bffcf` · grid `--grid-line:rgba(34,230,255,.55)`.
- **Type:** Orbitron (display / logo / headings) + Space Grotesk (body / UI) + Space Mono (indices, captions, catalog numbers) — Google Fonts, with Arial Narrow / system-ui / ui-monospace fallbacks.
- **Signature CSS:** `.hero-grid .floor{ transform:rotateX(76deg); background-image:linear-gradient(90deg,var(--grid-line) 1px,transparent 1px),linear-gradient(180deg,…); animation:scroll-grid 2.4s linear infinite; }` under a `mask` horizon fade + a sunset `linear-gradient` sky and banded `mask`ed sun disc; `.chrome{ background:linear-gradient(180deg,#fff,#ff2e97,#ff7a3d,#ffd166); -webkit-background-clip:text; color:transparent; }`; page-wide `.grain::after` (SVG `feTurbulence`) + `.scanlines::before` (`repeating-linear-gradient`).

## How to adapt (swap points)
1. **Brand:** replace "VHS·HORIZON" logo/name, hero headline + sub, manifesto copy, footer big-type, and the transmission/catalog numbering (`VHS·047`, `Transmission 047`).
2. **Palette:** retune the `:root` tokens — keep the sunset spine (1 dominant magenta + cyan + violet accents) and the deep-night ground; the whole look collapses if you lose the magenta↔cyan polarity. Verify `--ink` on `--night` stays ≥4.5:1.
3. **Releases:** each `.release` is self-contained — duplicate/remove, edit `h3`, `.by`, the `.cat` catalog number, the three `.listen` links, and the inline `<svg>` album art (each art SVG is an independent scene; keep the `role="img"`+`aria-label`).
4. **Roster:** each `.artist` card carries a small inline-SVG avatar, `h3`, `.genre`, and `.tracks` count — swap freely; the grid reflows 4→2→2 across breakpoints.
5. **Vertical shift:** the shell (nav/hero-with-grid/marquee/catalog-grid/roster/manifesto/newsletter/footer) fits any retro-digital music or net-art brand (record label, DJ, game-OST project, retro artist portfolio) — rename "Releases" → works, "Roster" → collaborators, "Cassette" → your format, and repoint the "listen" links to real players.
6. **Keep it un-templated:** the perspective grid + chrome title + scanline grain is the memorable idea — if a swap could read as any neon site, push one decision (grid angle/density, the banded-sun mask, or a genuinely different album-art motif per release) so it doesn't read as generated (see the direction's "tips into kitsch fast — pick ONE Y2K signature" warning; here the grid is the hero, chrome is the supporting act).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
