# Template — SaaS · Refined Dark Bento

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts `<link>` with full system fallbacks).
**Vertical:** SaaS / B2B product-marketing homepage (demo: "Cadence", a release-orchestration / deploy control-plane tool for engineering teams).
**Aesthetic direction:** Restrained dark editorial + bento — the Linear / Vercel steal from `../../gallery-by-vertical.md` §3 ("restraint-as-competence"). Near-black canvas, off-white type, immaculate spacing, tight tracking, MONOSPACE eyebrow labels, and exactly ONE accent (signal lime) used sparingly. See also `aesthetic-directions.md` (dark editorial) and the ratio in `../../recipes/bento-grid-system.md`.
**Mechanisms stolen:** the canonical bento ratio (4–8 cells, ONE dominant hero cell + equal-weight rest) and "one oversized number per grid" from `../../recipes/bento-grid-system.md` §2/§5a/§7; monospace labels + tight tracking + "motion only on state change (hover, section-enter), never ambient" from the Linear/Vercel Ship entries in `gallery-by-vertical.md` §3. **Deliberately avoids the banned SaaS tell** that same section warns about: no purple-blue diagonal gradient hero, no floating fake browser-chrome dashboard mockup, no three perfectly-equal feature cards. The hero ships ONE real product surface (a live-looking deploy console) built in pure CSS/HTML.

## What's in it
Sticky header (wordmark + nav + one CTA, collapses to overlay menu) · hero (single `<h1>`, tight headline + subhead + a real CSS/HTML product surface: a deploy console with rollout progress tracks that fill on section-enter) · text-logo "trusted by" strip · BENTO feature grid (6 cells — ONE `span 2/2` hero cell, one `span 2` wide cell, one oversized-stat cell, three equal spec cells) · 4-up metrics/stat band · 3-tier pricing table (middle tier highlighted with accent border + "Most adopted" pill) · single pull-quote testimonial · CTA band with `aria-live` demo toast · footer with 5 columns + operational-status line.

## Craft floor (already met)
`prefers-reduced-motion` universal reset PLUS per-effect fallbacks (reveals forced to `opacity:1`, surface fills set with no transition) — no content stuck at `opacity:0` · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`/`footer`, real `button`/`a`) · `:focus-visible` accent outlines · `aria-live="polite"` toast · `aria-label` on the product-surface SVG-equivalent panel and on all icon-only controls · `100svh` (via `min-height:min(100svh,900px)`) hero · IntersectionObserver section-enter reveals + surface-fill trigger (motion on state-change only, zero ambient animation) · responsive mobile-first with 900px + 560px breakpoints (nav collapses to overlay, bento reflows 4→2→1, metrics 4→2→1, pricing 3→1) · no CDN JS (works offline).

## Design tokens
- **Palette:** `--bg:#0b0d10` (near-black) · `--bg-2:#0f1216` · `--panel:#12161b` · `--panel-2:#151a20` · `--line:#20262e` (hairline) · `--ink:#f4f6f8` (off-white) · `--ink-2:#aeb6c0` · `--ink-3:#6d7784` (mono labels) · `--accent:#c6f24e` (THE one accent — signal lime, NOT purple/blue) · `--good:#5fd08a` (status green, used once inside the product surface).
- **Type:** Space Grotesk (display + body, 400–700) + JetBrains Mono (eyebrows / labels / metrics) — Google Fonts, with `ui-sans-serif, system-ui` and `ui-monospace, Menlo, Consolas` fallbacks.
- **Signature CSS — the bento with one hero cell + mono labels:**
  ```css
  .bento{ display:grid; grid-template-columns:repeat(4,1fr);
          grid-auto-rows:minmax(180px,auto); grid-auto-flow:dense; gap:clamp(.75rem,.4rem+1.4vw,1.15rem); }
  .cell--hero{ grid-column:span 2; grid-row:span 2; }   /* the ONE dominant cell */
  .cell--wide{ grid-column:span 2; }
  .cell .k{ font-family:var(--mono); text-transform:uppercase; letter-spacing:.14em; color:var(--ink-3); } /* mono label */
  .cell--stat .num{ font-size:clamp(2.6rem,9cqi,4.4rem); color:var(--accent); } /* the one oversized number */
  ```
  The accent appears on: the wordmark glyph, one word in the `<h1>`, the primary CTA, the `//` eyebrows, the stat number, the featured pricing tier, and the surface's rollout fills — and nowhere else.

## How to adapt (swap points)
1. **Brand:** replace the "Cadence" wordmark/glyph SVG, hero `<h1>` + subhead, `hero-badge` label, and all body copy. Invent a product whose ONE real surface you can render in HTML (a console, a table, a chart row) — the surface must show *your* product, not generic chrome.
2. **Palette:** change the `:root` tokens — keep the recipe intact: near-black `--bg`, off-white `--ink`, and swap `--accent` for a single distinctive non-purple/non-blue hue (warm amber `#FFB020`, coral, etc.). Verify the accent clears WCAG-AA on `--panel`; keep everything else monochrome.
3. **Product surface:** the `.surface` block is self-contained. Reskin the `.pipe` rows (stage name, `data-target` percentage, `data-state="done"`) to model whatever your product actually does — a query result, a sync status, a build matrix. Keep it read as *live UI*, never a screenshot.
4. **Bento:** each `.cell` is independent — duplicate/remove to land on 4–8 cells, but keep EXACTLY ONE `.cell--hero` and ONE `.cell--stat` (the single oversized number). Do not let it collapse into `repeat(3,1fr)` equal boxes — the asymmetry *is* the hierarchy.
5. **Sections:** metrics band, 3-tier pricing (one `.tier--featured`), quote, and CTA are drop-in; edit numbers/copy. The whole shell (header → hero+surface → logos → bento → metrics → pricing → quote → CTA → footer) works for any B2B / infra / analytics / dev-tool product.
6. **Keep it un-templated:** if the result could be any SaaS with a logo swap, change the signature move or a type/color decision — the accent used *once per region*, the mono labels, and the one real product surface are what separate this from the banned generic-SaaS look (per §3's "AI/template tell").

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
