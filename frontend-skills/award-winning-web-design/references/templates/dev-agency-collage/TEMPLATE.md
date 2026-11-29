# Template — Dev Agency · Refined Collage

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts link with full system fallbacks).
**Vertical:** web/dev + product design studio (demo: "PAPERKUT", a small independent web + product studio — "we ship the internet on paper").
**Aesthetic direction:** Refined Maximalism — see `../../aesthetic-directions.md` #5, the *collage* variant. Z-stacked mixed-media plates on a strict 12-column grid, mono tech tags + sticker/label bits, one tight token set holding tasteful chaos. Grotesque (Archivo) shouts; mono (Space Mono) does labels/indices/tags.
**Mechanisms stolen:** the "maximalist hero that drops to minimalist inner pages" discipline from direction #5; the *strict-grid-holds-the-chaos* rule (a faint blueprint column ghost is drawn behind everything so the grid is literally exposed); paper-grain overlay from `../../color-texture-atmosphere.md` cross-cutting law; hard offset plate shadows as the single signature "snap." Deliberately mono+grotesque and work-forward so it does NOT overlap the serif `magazine-broken-grid` or the neon `festival-maximalism` treatments.

## What's in it
Sticky shrinking header with mono nav indices · collage hero (studio name + capability line + start-a-project CTA) with a z-stacked plate stack — a rotated code snippet, a dark UI-preview plate, a small metric card, plus two rotated stickers · at-a-glance stat row · black tech marquee ticker (JS-duplicated for a seamless loop) · 6-card services grid with accent edge-bars + inline SVG corner glyphs · selected-work collage of 4 case plates (asymmetric big/tall/half spans, inline-SVG "screenshots", tape labels, mono tech tags, hover peek overlay) · 4-step process on dark ink with stroked outline numbers · horizontally-scrollable team/culture strip with SVG portraits + a manifesto quote and a rubber-stamp badge · contact footer with giant SVG wordmark, link columns, and animated underline CTA · custom cursor (desktop) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + a real fallback for every effect (reveals snap visible, ticker/idle-float/cursor all gate off) · `:focus-visible` rings · exactly one `<h1>` · semantic landmarks (`header`/`main`/`section`/`footer` + `aria-labelledby`) · skip-link · `aria-label`/`role="img"` on every meaningful SVG, `aria-hidden` on decorative collage nodes · `100svh` hero · IntersectionObserver reveals · responsive mobile-first (860 / 820 / 760 / 640 / 560 breakpoints) · custom cursor gated behind `(hover:hover) and (pointer:fine)` + reduced-motion, native cursor restored otherwise.

## Design tokens
- **Palette:** `--paper:#ece6da` · `--paper-deep:#e0d8c6` · `--card:#f6f2e9` · `--ink:#14120f` · `--ink-soft:#45403a` · `--ink-faint:#8b8371` · `--red:#ef3b23` (`--red-ink:#c62d17` for AA text) · `--blue:#2340e6` (`--blue-ink:#1c34bd` for AA text). Paper/ink + exactly two accents.
- **Type:** Archivo (900/800 display, logo, wordmark) + Space Grotesk-free workhorse **Space Mono** (body, labels, tech tags, indices) — Google Fonts, with Arial Narrow/Impact + Consolas system fallbacks in the `--font-*` tokens so the page stands alone offline.
- **Signature CSS:** `--hard: 6px 6px 0 var(--ink)` plate shadow + `border:2px solid var(--ink)` + slight `rotate()` on stacked plates; hover snaps `transform:translate(4px,4px); box-shadow:2px 2px 0`. The `.tag` mono chip and rotated `.sticker` pill are the recurring collage bits; `body::after` paints the exposed grid ghost.

## How to adapt (swap points)
1. **Brand:** replace "PAPERKUT" logo/mark SVG, hero capability line, lede, stat row, footer wordmark, and the `mailto:` addresses. Keep the single `<h1>` in the hero.
2. **Palette:** change the token set — keep paper/ink + **exactly two** accents, and keep the `-ink` darkened variants for any accent used as text on paper (they carry the AA contrast; the raw `--red`/`--blue` are for fills/borders only).
3. **Hero plates:** each `.plate--*` is absolutely positioned with its own rotation + `--hard` shadow; retheme the code snippet, the UI-preview mock, and the metric card, or add a fourth plate — but keep them on the grid and keep the idle float gated behind `(prefers-reduced-motion: no-preference) and (min-width:900px)`.
4. **Services:** each `.svc` is self-contained (number, title, copy, mono tags, inline-SVG corner glyph, accent edge-bar via `--edge`). Duplicate/remove; the grid reflows 4→6→12 columns.
5. **Selected work:** each `.case` carries an inline-SVG "screenshot" (no external images), a tape label, tech `.tag`s, and a hover `.peek`. Swap the SVG art, project names, years, and tags; adjust `big`/`tall`/`half` spans to re-balance the collage. Point the `href` at real case-study pages.
6. **Vertical shift:** the shell (header/hero-collage/ticker/services/work/process/culture/footer) fits any work-forward creative or technical studio — branding, motion, product, or a freelancer's portfolio. Swap the "tech tags" for the relevant craft vocabulary (media, materials, services) and the code/UI plates for that discipline's artifacts.
7. **Keep it un-templated:** the discipline IS the trick — if you loosen the grid it becomes noise, and if it could be any studio with a logo swap, change the signature move or a type/color decision (per the direction's "AI/template tell": asymmetric plate placement + grain + off-center weight, never evenly-spaced symmetric boxes).

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
