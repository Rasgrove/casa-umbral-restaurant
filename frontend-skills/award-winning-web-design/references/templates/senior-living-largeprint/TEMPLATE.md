# Template — Senior living · Large-print composition

**File:** `index.html` (single self-contained file, 1,460 lines / 79 KB, zero build dependencies — vanilla ES5-safe JS + modern CSS. Every image is inline SVG; there is no `<img>`, no canvas, no CDN script and no external stylesheet other than the Google Fonts `<link>`, and the CSS declares `system-ui` / `ui-monospace` fallbacks so the page renders complete offline. **No content depends on JavaScript**: with scripts off the page keeps all 10 sections, all 8 nav links and 13,396 characters of copy, and stays at its designed type size — the *only* thing that disappears is the preference control itself.)

**Vertical:** senior living / retirement community — independent living, assisted living and memory care on one site, sold to two readers at once (the person who would move in, and the adult child doing the research). Demo brand: **Garden Court Senior Living**, an invented single-site community on an invented street.

> **Brand verification note (do this again for your own demo brand).** Web-verified before use, July 2026. "Garden Court" is a **descriptive, weakly-distinctive mark — a place noun plus a sector word, with no coined term in it** — and the search confirms the pass condition directly: it is in **concurrent use by several unrelated real operators**, including *Garden Court Retirement Community* (Everett, WA) and *Garden Court at Villa Santa Barbara* (a Sonida Senior Living community in Santa Barbara, CA), with *The Gardens Court* (Palm Beach Gardens, FL) nearby in the same class. Several unrelated small users of the same descriptive phrase is exactly what a safe placeholder looks like. **A single recognizable owner is the fail; many independent concurrent users is the pass.** No entity trading precisely as "Garden Court Senior Living" surfaced, and none is asserted. The rule this enforces: prefer descriptive/weak names over coined compounds — a coined compound (`Verdanta`, `Willowmere`, `Silverleaf`) is a *strong* mark with exactly one owner, which is how a real plumbing company's name once got shipped in this library. Re-run the search before you invent any demo name of your own, and replace this one regardless.

**Aesthetic direction:** **"Accessibility-as-aesthetic — large-print composition."** **This direction is NOT in the numbered catalog** (`../../aesthetic-directions.md` runs `## 1` … `## 24` and none of them is this); it is declared here as a house direction rather than forced onto a number that does not fit. The thesis: a user-controlled preference layer is a **design discipline**, not a compliance bolt-on — so the type scale and the palette pair are both tokens the *visitor* owns, and the page is **composed at the LARGEST comfortable setting first**. Large is the designed state; Compact is the compromise. That inversion is the whole move, and it is the opposite of the usual "zoom breaks the layout" failure: here the layout was drawn at the size everyone else treats as the accident.

Cross-refs: `../../svg-plates.md` §6 (meaningful plate → `role="img"` + accessible name, form A) · `../../craft-and-performance.md` · `../../anti-slop.md` · `../../responsive-mobile-craft.md`.

**Counterpart to `funeral-home-register` — the nearest neighbour, and the one this must actively beat.** That template already owns quiet, one large typeface, and near-zero motion, so the risk was collapsing into it. Three measured separations:

| | `funeral-home-register` | this template |
|---|---|---|
| **stock** | `#E2E4E3` — cold oyster-grey (blue channel *above* red) | `#FBF2E4` — sunlit cream with an apricot cast (R−B spread **23**) |
| **subject** | a dated register of the dead | ninety-one people living, in daylight, in a garden |
| **mechanism** | a client-side filter over an archive | a **persistent preference layer** that rebinds the root type token *and* the palette pair and survives reload |

It is also not `medical-clinic-calm`, whose paper is `#f6f3ec` — a warm off-white with an R−B spread of only **10**, less than half of this one's. Same family, different temperature: the apricot cast is what stops the page reading clinical, and losing it is the single failure mode that would collapse this build into one of its two neighbours.

**Mechanisms stolen (and two added to the library):**

- **The type token is a MULTIPLIER, never a px override** — `html{ font-size:calc(100% * var(--type-scale)) }`. A visitor who has already set 20px in their browser gets 27.5px here, not 22px. The near-universal bug in "accessibility widgets" is that they *replace* the user's own setting; this one compounds with it. Verified live: root resolves to 18 / 22 / 26px across the three states from a 16px browser default.
- **The palette is re-bound per contrast state, not merely dimmed** — `:root[data-contrast="high"]` swaps all seven values, so the switch produces a genuinely different (and still warm) palette rather than a filter.
- **The first localStorage-backed preference layer in the library.** Web Storage is touched by exactly one other template (`manufacturer-spec-catalog`, `sessionStorage` for its RFQ drawer). Verify with `grep -l localStorage templates/*/index.html`.
- **Physical tokens vs typographic tokens held apart.** `--gutter`, `--band` and `--hit` are px/vw and deliberately do **not** scale with `--type-scale`; otherwise the largest setting eats a 375px screen and a "56px target" stops being 56px.

## What's in it

Skip link · **sticky header carrying the preference layer on every screen** — the A/AA/AAA-style *Text size* group (Compact / Large / Largest) and the *Contrast* group (Daylight / High contrast), real `<button aria-pressed>` in two labelled `role="group"`s, with a `role="status"` announcement and a plain-English note that says which state is the designed one · a section nav that is **never collapsed into a burger** (a large-print page does not hide its own navigation) · **88svh daylit hero** with an inline-SVG walled-courtyard plate showing residents at a table, one walking with a wheeled frame and one at a raised bed, plus a slow 64s sun drift · **three ways of living** as three oversized paths (independent / assisted / memory care) each with apartment counts, building, waiting list, the full monthly price and what it includes · **floor plans** — three zigzagged, dimensioned SVG plans with real internal areas (41 / 58 / 79 m², 441 / 624 / 850 sq ft), ceiling heights, wet-room sizes and balcony areas · an inverted green **figure band** stating the lowest full monthly price as a headline · **the honest cost-of-care table** — 11 itemized lines across three `<tbody>` row-groups plus a totals group, priced for all three levels of care, with a companion list of **six things the figure does *not* cover** · **a day here**, nine timed entries with an explicit "nothing on this list is compulsory" · **dining**, a laid-table plate plus a real week's menu · **staffing ratios stated as numbers** on the inverted green band (1:6 day, 1:11 night, 1:4 memory care, 14h nurse cover, median tenure, agency-shift percentage) · **tour booking form**, validated in-browser with `aria-invalid` / `aria-describedby` / focus-to-first-error and an explicitly non-transmitting confirmation, beside a "or just turn up" card · **visiting and directions** with a sketch site map and three info `<dl>`s (getting here / parking and access / when you get here) · footer with the full **fictional-demo marker**.

## Craft floor (already met)

Every figure below was **measured in a live browser against the composited colours**, not estimated.

- Exactly **one `<h1>`** (`grep -c '<h1' index.html` → 1) · landmarks: `header` / `nav[aria-label]` / `main` / 9 × `section[aria-labelledby]` / `footer` · skip link.
- **Contrast: AAA everywhere, in BOTH contrast states.** A DOM walk over all **428** text-bearing elements, resolving each element's colour against its nearest opaque background ancestor and compositing every `opacity` in between, returns **zero** pairs below AAA in *either* state. Lowest pair on the page: **7.48:1** (Daylight) and **9.66:1** (High) — terracotta eyebrows and index numerals on cream. Body ink 15.39:1 · 18.88:1. The worst case under the hero's sun wash (composited ground `#FDE0B7`) is ink 13.44:1, `--ink-soft` 8.25:1, terracotta 6.53:1.
- **`:focus-visible` checked against every ground it can land on.** The ring is a token pair (`--focus` / `--focus-halo`) re-bound inside the two inverting bands: ink-on-paper 15.39:1 in the default page, paper-on-green 8.74:1 inside `.band--green`, paper-on-ink 15.39:1 inside the footer. No ground gets a same-colour outline.
- **56px minimum hit target, verified rather than claimed.** A live sweep of every `a`/`button`/`input`/`select`/`textarea` at all three type settings returns **0** under 56px. (It returned 2 before the sweep — the two inline links in the "or just turn up" card, at 33px — which is exactly why the check is a command and not a sentence.)
- **Responsive to 375px with zero horizontal overflow at all three type settings** (`scrollWidth === clientWidth === 375` at Compact, Large and Largest). Nothing is `display:none`-d at any breakpoint; the layouts only re-stack. The cost table scrolls inside its own `overflow-x:auto` region with `tabindex="0"` + `role="region"` + `aria-labelledby` rather than pushing the body sideways.
- **`prefers-reduced-motion` with a real per-effect fallback.** The blanket reset is present, and the page's one ambient loop (the 64s hero sun drift) additionally gets `animation:none; transform:none` so it stays where it was drawn instead of snapping to its end frame. `scroll-behavior:smooth` is opt-*in* under `no-preference`.
- **`prefers-contrast: more`** drops the paper-tooth grain, and — when the visitor has made no explicit choice — seeds the High palette from the OS in the inline head script, so the buttons and the palette can never disagree.
- **Plates** follow `svg-plates.md` §6 form A: 6 × `role="img"` with descriptive labels that say *drawing* / *floor plan drawing* / *sketch map*, none nested under an `aria-hidden` ancestor, and their `<text>` annotations are real `<text>` whose content is repeated in surrounding DOM copy.
- **Ampersands escaped** as `&amp;` in every text node; the only raw `&` left in the file are the two `&&` operators inside `<script>`, where entities are not parsed.

**No-JS safety (the hard gate):** there is no `opacity:0`, no `visibility:hidden`, and no content-hiding transform anywhere in the file — including inside media queries. `pointer-events:none` appears twice, on the two decorative overlays. The only `display:none` on a content-bearing area is `.prefs`, which is **`.js`-gated** by an inline `<head>` script and is a *control*, not content; a `<noscript>` block explains that nothing is missing and that the page is already at its designed size. Kill the whole `<script>` block and the page loses the switch and the form's confirmation message; it loses no copy, no navigation and no legibility.

## Design tokens

- **Palette — seven values, re-bound wholesale per contrast state.** Warm and daylit throughout: neither state ever goes cold.

  | token | Daylight (default) | on paper | High contrast | on paper |
  |---|---|---|---|---|
  | `--paper` | `#FBF2E4` sunlit cream, apricot cast | — | `#FFFCF6` | — |
  | `--paper-2` | `#F4E6D2` warmer panel ground | — | `#F7EEDF` | — |
  | `--ink` | `#241A0F` warm near-black | **15.39:1** | `#120D07` | **18.88:1** |
  | `--ink-soft` | `#4E3C29` | 9.45:1 (8.54 on paper-2) | `#332619` | 14.32:1 (12.74) |
  | `--green` | `#1E4D33` ONE deep garden green, CTAs | 8.74:1 | `#0F3A24` | 12.42:1 |
  | `--terra` | `#8A3113` ONE terracotta accent | 7.48:1 | `#78290F` | 9.66:1 |
  | `--line` | `#8A7458` the only hairline value | 4.01:1 | `#5A4A36` | 8.31:1 |

  Derived: `.band--green` re-binds `--line` to `color-mix(in srgb, var(--paper) 45%, var(--green))` → 3.09:1 · 3.77:1 against green, both clearing the 3:1 non-text minimum. **Excluded by construction:** oyster/cool greys, clinical white, navy, gold, purple gradients, and every family on the `anti-slop.md` blocklist.

- **Type: one superfamily, both members.** **Atkinson Hyperlegible** (400/700) for everything, **Atkinson Hyperlegible Mono** (400/600) for every number, label and eyebrow — a face drawn for low vision, which is the honest choice here rather than a decorative pairing. Fallbacks `system-ui` / `ui-monospace`. Body `line-height:1.62`, headings 1.14. All steps keep a `rem` term so browser zoom *and* the switch both work; `tabular-nums lining-nums` on every price, ratio and dimension.

- **Signature CSS — the inversion, in five declarations:**

  ```css
  :root{
    /* Large is the DEFAULT. Compact is the compromise. */
    --type-scale:1.375;
    /* Physical, and deliberately NOT scaled by the token above. */
    --hit:56px;
  }
  :root[data-type="largest"]{ --type-scale:1.625 }
  :root[data-type="compact"]{ --type-scale:1.125 }

  html{
    font-size:137.5%;                         /* static fallback = the Large default */
    font-size:calc(100% * var(--type-scale)); /* MULTIPLY the visitor's own default  */
  }

  /* the contrast switch rebinds the palette PAIR, it does not filter */
  :root[data-contrast="high"]{ --paper:#FFFCF6; --ink:#120D07; --green:#0F3A24; /* … */ }

  /* a control that cannot work is never shown */
  .prefs{ display:none }
  .js .prefs{ display:flex }

  /* the focus ring is a token pair, re-bound by every inverting band */
  .band--green{ --focus:var(--paper); --focus-halo:var(--green) }
  ```

  **The trap this build actually fell into, kept here as a warning.** An earlier pass carried a `:root[data-contrast="high"] .eyebrow{ color:var(--terra) }` rule. On paper it is a harmless no-op — `--terra` is already re-bound by the `:root` block — but it scores **0-3-0** and therefore beats the **0-2-0** `.band--green .eyebrow{ color:var(--paper) }` override, painting the eyebrow terracotta on deep green at **1.29:1** in the High state *only*. The default state passed; the other state was invisible. **Re-bind tokens on `:root`; never re-state a literal colour per contrast state on a selector that an inverting band has to beat** — and audit both states, because a palette that only passes in its default state is a failed build.

## How to adapt (swap points)

1. **Brand and every trace of the demo.** Replace the wordmark (header + footer), `<title>`, meta description, the favicon data-URI, `41 Wren Lane, Marlow Bend`, `tours@example.com`, and **every `(555) 0161` / `tel:+15550161`** — seven occurrences across four places (`grep -c 0161 index.html`): the header call button, the "or just turn up" card, the footer, and the hard-coded string inside the form's confirmation message in the script. Rename the three houses (Wren / Linden / Ash) and the three plans. Then rewrite the footer `.demo-marker` into your real legal footer — and do **not** add a regulator registration, inspection rating, licence number, certification, award or press mention unless it is genuine and you can produce the certificate.
2. **Wipe every number before anything else.** All prices, the 11-line cost table, the three totals, all floor areas and dimensions, the waiting-list figures, the six staffing ratios and the menu are **invented sample data**. In this vertical a wrong number is not a typo, it is a mis-sold care contract. Replace them from the operator's own finance and rota data, keep the totals arithmetically equal to the lines above them, and keep the `tfoot` note that says so.
3. **Keep the honesty mechanisms; they are the design.** The three that carry the page are (a) the **full monthly figure, not a starting-from**, (b) the **"what the figure does not cover"** list, and (c) the **staffing ratios printed as numbers**. Delete any of the three and this becomes an ordinary brochure with a big type control bolted on. If a real operator cannot publish a ratio, print the reason in place of the number — never quietly drop the row.
4. **Do not "fix" the inversion.** The temptation is to make Compact the default because it looks more like other sites in a screenshot. That is the entire idea, reversed. If you retune the scale, keep the *designed* state at the top of the range and re-run the 375px overflow sweep at your new largest value — `min(100%, 15rem)` inside the `auto-fit` tracks is load-bearing, not a flourish: with a bare `minmax(15rem,1fr)` the info columns floor at **416px** on a 375px screen at Largest (measured both ways).
5. **Re-verify the palette at BOTH contrast settings after any colour change**, with a DOM walk over composited colours — not by eye and not by checking the tokens in isolation. The switch re-opens every pair on the page, and the inverting bands (`.band--green`, `.sitefoot`) re-open them a second time. See the specificity trap above.
6. **The plates.** Six inline SVGs — a courtyard scene, three dimensioned floor plans, a laid table, a site map — all drawn from `--ink` / `--green` / `--terra` plus four literal fills (`.sky`, `.grass`, `.stone`, and the plan washes) that are themselves swapped at High contrast. Swap the motifs or drop real photography into the same `.plate` shell. **Constraints to keep:** residents shown *living* and out of doors, never a stock photo of hands being held; plans drawn with real dimension lines; and any `<text>` inside a plate must also exist in the surrounding DOM copy, because `role="img"` hides it from the accessibility tree.
7. **Wire the form.** It validates and confirms entirely in the browser and **sends nothing anywhere**. Point it at your handler, keep the `role="status"` region, the focus-to-first-error behaviour and the `aria-describedby` wiring, and keep the "anything we should know first" field — in this vertical it is the field that makes the tour work.
8. **Vertical shift.** The preference layer transfers to any audience where reading is the bottleneck rather than a nicety: a hospice or care-at-home service, a pension or benefits explainer, a hospital trust's patient information, a local council's services page, a low-vision charity, an adult-education provider, a will-writing or probate practice. The transferable asset is the **pair of tokens the visitor owns plus the composed-at-large layout** — keep both, and keep the note that tells the reader which state is the designed one.
9. **Keep it un-templated.** The ownable moves are the composed-at-large inversion, the multiplier-not-override type token, the paired palette re-bind, and the copy voice ("Ninety-one people live here.", "Nothing on this list is compulsory", "There are no visiting hours", "We will help carry it; we will not pay the van."). Neutralise the voice and the page becomes a generic warm theme with an accessibility widget — keep at least the inversion and one voiced line.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
