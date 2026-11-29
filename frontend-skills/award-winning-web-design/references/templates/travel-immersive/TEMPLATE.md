# Template — Travel · Immersive Plates

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** travel / boutique tour operator (demo: "Meridian & Wilde", a slow-travel studio designing unhurried journeys to the world's quiet edges).
**Aesthetic direction:** Analog Film Grain — see `../../aesthetic-directions.md` #3 — carrying the brief's "natural base + one vivid accent." Warm stone/clay/sand palette, a fixed film-grain overlay on every surface, oversized quiet serif headlines, full-bleed image-led plates. Accent is an electric jade used sparingly (CTAs, compass needle, price labels, italic emphasis).
**Mechanisms stolen:** immersive/editorial thesis from `../../gallery-by-vertical.md` §editorial/immersive (large destination plates carry the story; type stays calm so imagery is the event); the single signature move is **full-bleed destination plates with gentle scroll parallax** — hero ridge-line SVG, experience media, and enquire plate all translate on scroll at different speeds. All "imagery" is inline SVG + layered CSS gradients (no external assets), so plates degrade perfectly and cost zero requests.

## What's in it
Preloader (route-charting counter + mask reveal) · fixed header that turns to frosted paper on scroll · animated compass logo · immersive 100svh hero (layered SVG mountain plate + parallax sun, coordinates readout, headline, search/enquire bar, scroll hint) · pausing-on-hover marquee · featured-destinations grid (5 CSS-gradient plates, one 2×2 feature cell, price-from, tag badges, hover zoom + rotating go-arrow, keyboard-focusable) · "the experience" split (parallax media plate + numbered list + stat row) · day-by-day itinerary sample (hover-highlight rows, meal chips) · three testimonial cards (initial avatars, star ratings) · full-bleed enquire CTA over a parallax plate · four-column footer with oversized "Wander far." wordmark · custom cursor (desktop) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **plus** a real fallback for every effect (reveals force-visible, preloader removed, marquee/parallax/cursor/compass disabled, parallax layers reset to `transform:none`) · `:focus-visible` rings · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`footer[role=contentinfo]`) · skip link · `svh` hero · IntersectionObserver reveals with no-JS/no-IO fallback · parallax throttled through a single `requestAnimationFrame` · responsive (940 / 560 breakpoints, mobile-first fluid type) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · preloader has a `load`-event safety timeout so it can never trap the page · decorative SVG/plates marked `aria-hidden`, meaningful controls carry `aria-label`.

## Design tokens
- **Palette (natural + one vivid accent):** `--ink:#1b1a16` · `--soil:#2a2721` · `--stone:#8a8578` · `--sand:#d8d2c4` · `--paper:#f4f0e7` · `--paper-2:#eae4d6` · accent `--jade:#12b880` (+ `--jade-deep:#0c8a60`) · flourish `--clay:#c76b3f`.
- **Type:** Fraunces (display serif, optical-size + italic emphasis) + Space Grotesk (body/UI) + DM Mono (labels/coordinates/captions) — Google Fonts, with Iowan/Palatino, Segoe UI/system, and ui-monospace fallbacks.
- **Signature CSS:** full-bleed `.plate` / `.bg` layers driven by `[data-parallax]` (JS translates them on scroll); fixed `.grain` SVG-turbulence overlay at ~5.5% `mix-blend:overlay`; plate-card hover = `.bg { scale(1.06) }` + `.pc-go { rotate(-45deg) }` + darker scrim.

## How to adapt (swap points)
1. **Brand:** replace "Meridian & Wilde" logo/name, the compass SVG, hero headline + coordinates, sub-copy, marquee strip, footer wordmark and blurb.
2. **Palette:** change the `:root` tokens — keep one dominant natural hue + sand/stone neutrals + exactly one vivid accent; verify the accent still passes contrast on `#04140d` (solid buttons) and body text stays ≥4.5:1 on paper.
3. **Destination plates:** each `.plate-card` is self-contained — edit `data`/`aria-label`, region, name, `pc-price`, optional `.pc-tag`, and the inline gradient in `.bg { style }`. The `.feature` cell spans 2×2 and `.wide` spans 3 columns; duplicate/remove cells and the grid reflows.
4. **Itinerary:** each `.day` row is `day / title+copy / meta+meal-chips`; add or drop days freely.
5. **Vertical shift:** the shell (preloader → header → hero+search → marquee → plate grid → experience → itinerary → testimonials → enquire → footer) fits any place-led brand (hotels, retreats, real estate, sailing, adventure). Swap the "search a journey" bar for the relevant lookup (rooms + dates, listings, charter dates) and the itinerary for an agenda/floor-plan/route.
6. **Real photography (optional):** the CSS-gradient plates are art-directed stand-ins — drop real AVIF/WebP into the `.bg`/`.plate` layers behind the same scrims and the parallax keeps working; keep the grain overlay to unify a mixed photo library.
7. **Keep it un-templated:** if the result could be any operator with a logo swap, change the signature (parallax depth, plate composition) or a type/color decision — per the direction's "AI/template tell" (evenly-spaced, grain-less, symmetric reads as generated; asymmetry + grain + off-center weight fixes it).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
