# Template — Music Festival · Refined Maximalism

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts `<link>` only, with real system fallbacks).
**Vertical:** music festival / live-event lineup page (demo: "HELLETON '26", an invented three-day desert festival on the Mirador Salt Flats).
**Aesthetic direction:** Refined Maximalism — see `../../aesthetic-directions.md` #5. Dense, layered, personality-forward curated chaos held by a strict baseline grid: z-stacked gradient orbs with mixed `mix-blend-mode`, sticker collage with `rotate()`, dual counter-scrolling marquees, one tight 6-token palette. The signature is discipline — a **maximalist hero that drops to minimalist inner sections**.
**Mechanisms stolen:** the #5 discipline rule (one tight color-token set + a strict 8px baseline grid holds the chaos — without a grid it's just noise); loud-hero-to-disciplined-inner-pages as the single signature move; grain-over-everything (direction #3's 80/20 win) to kill gradient banding on the blurred orbs.

## What's in it
Preloader (real random-increment counter + mask-slide reveal) · sticky shrinking header with blur-on-scroll · maximalist hero (100svh, three screen-blend gradient orbs, line-mask title reveal, rotated sticker collage, animated scroll cue) · scrolling lineup marquee (pauses on hover) · bento/collage lineup grid (2 spanning headliners + 8 support acts, inline-SVG glyphs) · second counter-scrolling info marquee · schedule with ARIA day-tabs (roving tabindex + arrow-key nav) · info + accessible `<details>` FAQ + essentials card · three ticket tiers (featured "Best value" flag) · oversized stroke-type footer with client-side newsletter (aria-live status) · custom cursor (desktop only) · mobile overlay menu.

## Craft floor (met)
`prefers-reduced-motion` universal reset **plus** a real per-effect fallback (reveals forced to `opacity:1`, marquees stop, hero lines snap to place, preloader skipped, cursor hidden) · `<noscript>` net so no-JS users/crawlers never see stuck `opacity:0` content · `:focus-visible` rings · exactly one `<h1>` · semantic landmarks (header/nav/main/section/footer) · skip link · ARIA tablist (roving tabindex, Arrow/Home/End keys, `hidden` panels) · aria-live newsletter + marquee text mirrored in an `.sr-only` list · `100svh` hero · IntersectionObserver reveals (fallback adds `.in` if unsupported) · responsive 900/560 breakpoints (nav collapses to burger overlay, bento reflows 6→2→1, tiers 3→1) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and disabled under reduced-motion · all imagery inline SVG/CSS/gradients — no external image URLs, no CDN JS.

## Design tokens
- **Palette (one tight 6-token set):** `--void:#10002B` · `--lilac:#E0AAFF` · `--flare:#FF6D00` · `--cyan:#00BBF9` · `--rose:#F15BB5` · `--sun:#FEE440` (base `--ink:#0a0018`, panels `--paper:#f4ecff`).
- **Type (2–3 contrasting faces + sticker mono):** Clash Display (display/headlines, via Fontshare) + Space Grotesk (body/UI) + Space Mono (stickers/labels/indices) — Google Fonts/Fontshare `<link>`, with Arial Black / system-grotesk / monospace fallbacks.
- **Signature CSS:** the strict baseline grid (`--bl:8px`; leading + all spacing are multiples of it) holding a maximalist hero — z-stacked blurred orbs blended into the base, then sticker collage on top:
  ```css
  .hero .orb{ position:absolute; border-radius:50%; filter:blur(70px); mix-blend-mode:screen; }
  .sticker{ position:absolute; box-shadow:4px 4px 0 var(--ink); transform:rotate(-8deg); }
  body::after{ /* grain over everything, opacity:.05, mix-blend-mode:overlay */ }
  ```
  Hard offset shadows (`5px 5px 0`) + hover `translate(3px,3px)` give the stickers/CTAs their zine snap; inner sections drop the orbs and lean on the grid.

## How to adapt (swap points)
1. **Brand:** replace "HELLETON" logo/name, the hero lockup (`HELLE·TON / TWENTY / TWENTY-SIX`), dates, location, stickers, and all copy — invent your own festival, never a real one.
2. **Palette:** change the 6 `:root` tokens — keep 1 base + 1 dominant CTA hue + 3–4 accents; the load-bearing part is the *layering and blend modes*, not the exact hex. Verify body text ≥4.5:1 against the darkest orb region.
3. **Lineup:** each `.act` in `.bento` is self-contained — set the span class (`--head` / `--sub` / `--small`), a color class (`--sun/--cyan/--rose/--lilac/--flare/--ghost`), the `.name`/`.tag`/`.num`, and the inline `<svg class="glyph">`. Headliners are the two `--head` cells; keep the size hierarchy so variety reads as a system.
4. **Schedule:** duplicate `.slot` rows inside each `.tabpanel`; add a day by cloning a `.tab` (wire `id`/`aria-controls`) and its panel — the JS auto-binds any `.tab`. Restyle the three `.stage--*` chips per your stage names.
5. **Tickets/FAQ:** each `.tier` and each FAQ `<details>` is a standalone block — duplicate/remove freely; move the featured `.flag` to whichever tier you're pushing.
6. **Vertical shift:** the shell (preloader/header/hero/marquee/collage-grid/day-tabs/info-FAQ/tiers/footer) fits any dated-event or campaign page (club night, conference, tour, product drop) — swap "schedule day tabs" for agenda/rooms and "ticket tiers" for the relevant plan set.
7. **Keep it un-templated:** if the result could be any event with a logo swap, change the signature move or a type/color decision (per the direction's "AI/template tell" — evenly-spaced symmetric orbs with no grain read as generated; keep the asymmetric placement + grain).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
