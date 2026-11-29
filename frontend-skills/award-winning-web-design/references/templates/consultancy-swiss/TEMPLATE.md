# Template — Consultancy · Swiss International

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; one Google Fonts `<link>` with full system fallbacks).
**Vertical:** strategy / B2B professional services (demo: "Ostrander Reinhardt", a fictional strategy practice for regulated institutions — banks, insurers, public bodies).
**Aesthetic direction:** Swiss Grid Systematic — see `../../aesthetic-directions.md` #11. International Typographic Style: a strict 12-column grid *exposed* as a design feature, flush-left rationality, tabular index numbers (`01 / 02 / 03`), tight one-family type scale, warm off-white (not stark white) + ink + ONE cobalt accent used as data, not decoration. Deliberately NOT the broadsheet-hairline AI default — real grid, real hierarchy.
**Mechanisms stolen:** the grid *itself* is the signature (faint vertical column rules bleed through the hero; every section snaps to the same 12 tracks); `font-variant-numeric: tabular-nums` on every figure; mono kicker labels with a short accent rule; restraint-as-authority copy. Motion is deliberately minimal — a single section-enter reveal is the only movement, per the direction's "elements snap into grid cells with short staggered fades, no easing flourish."

## What's in it
Sticky hairline header (collapses to overlay nav < 900px) · 100svh hero with an exposed 12-col rule overlay, a positioning statement on the grid + ONE CTA + meta rail · sector rule strip · services list (6 index-numbered grid rows, accent-wash hover) · numbered process (4 grid steps with ink top-rules + week markers) · selected results/stats (4 tabular figures with accent units + confidential refs) · approach/values block (reasoned lead + 4 lettered values on a sub-grid) · dark contact footer with oversized closing statement, contact columns, and tabular base rule.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **plus** per-effect fallback (`.reveal` base state is `opacity:1` — content is never stuck hidden under reduced-motion or no-JS; the JS also force-adds `is-in` when IO is unavailable) · `:focus-visible` cobalt rings · single `<h1>` · semantic landmarks (`header`/`nav`/`main`/`footer`) · skip-link · `aria-label` on brand + decorative column rules `aria-hidden` · `100svh` hero · IntersectionObserver section-enter (the only motion) · responsive (900/560 breakpoints; nav collapses, every grid reflows). No custom cursor (Swiss restraint — none needed). Verified in preview: ink `#111110`, accent `#1f3fd6`, paper `#f4f2ec`, hairlines `#d9d5c9`, 12-track grid, mobile reflow, zero console errors.

## Design tokens
- **Palette:** `--paper:#f4f2ec` (warm off-white) · `--paper-2:#efece4` · `--ink:#111110` · `--ink-2:#55534c` · `--ink-3:#8b887e` · `--line:#d9d5c9` · `--line-2:#c7c2b4` · `--accent:#1f3fd6` (cobalt — the ONE signal color). Swap the accent for oxblood `#8a2018` for a heavier register.
- **Type:** Inter (400/500/600/700, Helvetica-lineage sans — one family, weight + size contrast only) + IBM Plex Mono (labels, index numbers, meta) — Google Fonts, with `Helvetica`/`Arial`/system fallbacks. Tight scale from `--step--2` (11px mono) to `--display` (clamp to 6.4rem).
- **Signature CSS:** the grid exposed as tokens + rules —
  ```css
  :root{ --cols:12; --gutter:clamp(16px,2.2vw,28px); --margin:clamp(20px,5vw,72px); }
  .grid{ display:grid; grid-template-columns:repeat(var(--cols),1fr); column-gap:var(--gutter); }
  .index{ font-variant-numeric:tabular-nums; letter-spacing:.02em; }   /* every figure */
  .hero .col-rules span{ border-left:1px solid var(--line); }         /* grid, visible */
  ```
  Plus the mono kicker with an accent tick: `.kicker::before{ width:1.6em;height:1px;background:var(--accent); }`

## How to adapt (swap points)
1. **Brand:** replace "Ostrander Reinhardt" / `OR/` mark, hero positioning statement, lede, sectors, footer address (Zürich → your city + coordinates). Keep the mark short and mono.
2. **Palette:** change the `:root` tokens — hold the discipline of **one dominant paper + ink + exactly ONE accent**. Swap cobalt `#1f3fd6` → oxblood `#8a2018` or signal red `#e2231a`; never add a second accent (color is data here, not decoration).
3. **Services:** each `.svc-row` is a self-contained grid row — duplicate/remove and adjust the `.idx` index number, `<h3>`, `.desc`, and `.tags`. Renumber sequentially so the tabular index stays continuous.
4. **Process / stats:** `.proc-step` (4-up) and `.stat` (4-up) are grid children spanning 3 columns each; change the count and the `span`/`:nth-child` reflow rules together. Keep figures inside `.tnum`/`.index` so tabular alignment holds.
5. **Vertical shift:** the shell (header / hero-on-grid / sector rule / index-numbered list / numbered process / tabular stats / values / dark footer) fits any rigor-as-brand B2B — architecture, law, engineering, research, design ops. Swap "sectors" for the relevant taxonomy and the stat units for the field's real metrics.
6. **Keep it un-templated:** the win is the *exposed grid + tabular numerals + one-accent-as-data* system. If a change makes color decorative, or breaks flush-left alignment, or adds a second accent, you've left the direction. Restraint is the signature — resist adding motion beyond the section-enter.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
