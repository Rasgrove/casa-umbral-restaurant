# Template — Payroll platform · Pricing ledger (multi-page)

**Files:** `pricing.html` (the real page — ~51 KB) **+** `index.html` (a deliberately thin sibling overview — ~21 KB; `wc -c` reports 52,235 and 21,115 bytes). Both are self-contained: all CSS/JS inline, vanilla JS, zero CDN JS, zero external images (one inline-SVG plate, one inline-SVG wordmark, a data-URI favicon), the only external request being the Google Fonts `<link>`, which has a real system fallback stack. **This is the library's first template that is more than one page** — the two files link to each other with plain relative hrefs, so the multi-page claim is genuine and still needs no build step. *Start from `pricing.html`; `index.html` exists so the inner page has a real parent.*
Verify: `ls references/templates/*/*.html | grep -v index.html` returns this folder's `pricing.html` and nothing else.

**Vertical:** payroll / HR bureau — a service sold on a rate card to employers of 1–250 people. The buyer is an owner or office manager who already runs payroll, is comparing three plans, and will not sign anything until the arithmetic is visible. Demo brand: **"Payroll &amp; Pensions Bureau"** — fictional, and deliberately a weak descriptive mark (see *Brand*).

**Aesthetic direction:** **"Numeric ledger restraint"** — a house direction, **not one of the 24 in `../../aesthetic-directions.md`**; do not force a number onto it. Warm off-white paper, warm near-black ink, hairline rules and **nothing else**: no cards, no shadows, no elevation, no radius, no gradient, no scroll choreography. The page is set like a printed rate card, and colour does semantic work rather than decoration — **one ledger green** carries the recommended tier and every positive figure, **one muted oxblood** is reserved strictly for fees and deductions. `tabular-nums` everywhere, so no figure shifts when the numbers change. Motion budget: **one 0.42 s tint on a figure that just recomputed**, and nothing else on either page.

**Explicitly NOT:**
- `../saas-light-mode` — the counterpart this exists for. That template is a *homepage* that hand-rolls a pricing section (bento, Fraunces serif, spruce accent) and then has nowhere to link to. This is the page that section was always supposed to open into, which is the whole argument for an inner-page axis in the library.
- `../funeral-home-register` — the other quiet template, and the palette line that keeps them apart: its quiet is *literary* (one large-set typeface, near-zero motion, **cool oyster-grey** stock). This one is **warm** paper, dense numerics, two working controls and a live recompute. If your build drifts cold and sparse, you are rebuilding that one.
- `../manufacturer-spec-catalog` — the nearest neighbour and the one to beat. That is industrial **part specs** with no arithmetic anywhere; this is **money**, with semantically positive and negative figures and a calculator that has to agree with a printed rate card.
- the vertical's own default: a purple gradient hero, three floating cards with drop shadows, a "Most popular" ribbon, a green tick matrix, and "Save 20%" on the annual toggle. Every one of those is refused here on purpose — the saving is shown as arithmetic, not a percentage.

**Mechanisms stolen:** the accumulating-table discipline of `manufacturer-spec-catalog` (sticky header, `<tbody>` row-groups, `data-label` card reflow) pointed at plans instead of parts; the *shown-arithmetic* honesty of `../stay-direct-booking`, whose row in `../README.md` promises a direct-vs-listing comparison "with the arithmetic shown rather than a claimed percentage", applied here to monthly-vs-yearly; the printed rate card of `../riso-print-studio`'s quote calculator, kept as the no-JS fallback rather than as decoration.

## Signature move
**A headcount slider that recomputes all three plans at once, and a comparison table sticky on two axes.**

1. One `<input type="range">` drives every tier simultaneously, so you compare the same month across the row instead of three headline prices quoted at three different sizes. A monthly/yearly segmented control re-bases the same figures.
2. The yearly saving is printed as **visible arithmetic** — `12 × this = £1,728.00 − £1,512.00 = £216.00 you keep` — never as "save 12.5%". The word *this* points at the headline figure, so **no price is written into the DOM twice**; the only duplicated thing is the rate card, and that is duplicated on purpose because it is the no-JS fallback.
3. All money is **integer pence** through the whole script (`monthly()`, `taper()`, `yearly()`), formatted once by `Intl.NumberFormat`. No floats, so no `£143.99999999` at any headcount.
4. The comparison table's plan headers are sticky **vertically** while the criterion column is sticky **horizontally**, and the corner cell is sticky in both with the highest `z-index` — the two axes cross correctly instead of the corner sliding out from under itself.
5. Under 720 px the **same DOM** collapses into one card per plan — no duplicated markup, no second table, no JS: `display:contents` on the rows, CSS `order` to group each plan's cells behind its header, and `td::before{content:attr(data-label)}` to reprint the criterion each time.

Boldness is spent here. Everything else on both pages is hairlines and figures.

## Brand (read before you reuse the name)
The brief for this build proposed **"Clear Payroll Services"**. It was **web-verified and rejected**: searches returned an active US company marketing a "CLEAR Payroll Solution" (CLEAR Employer Services, plus the domain `clearpayrollsolution.com`), and a USPTO record for the mark **CLEAR PAYROLL** is indexed on Justia under serial 90763353 — i.e. the exact string is in use *in this goods class*. (The register page itself refused an automated fetch, so the status of that record was not read; the live commercial use was enough to reject.)

The shipped name, **"Payroll &amp; Pensions Bureau"**, is three generic sector words — *payroll bureau* is the UK industry term for this service, and *pensions* names the second service. Searches for the exact string plus *company* returned only the generic service explanation and unrelated public bodies (a historical US Bureau of Pensions, a municipal payroll-and-pension office); no trading company of that name surfaced. It is chosen to be **unprotectable on purpose** — many possible concurrent users, no single owner — which is the opposite of a coined compound.

**Do the same check yourself before shipping any name**, demo or real: search the exact string with its industry words, check a trademark register, prefer descriptive over coined, and never a real company's name.

## Honesty gates (structural, do not remove)
1. **Fictional-demo marker in the footer of both pages** — states the brand is invented and that every price, rate, fee, timescale, plan feature, policy and *statement about which plan clients pick* is invented.
2. **`<span class="sample">demo figures</span>` markers** on the hero folio, the rate card, the fee schedule and the homepage price teaser.
3. **No company registration, professional-body membership, accreditation, award, certification, client count or press mention is asserted anywhere.** The footer says so explicitly and tells you not to add one until it can be evidenced.
4. **The one popularity claim is disclaimed in the same breath** — "that is what nearly every client on our books picks" is demo copy, and the footer names client-mix statements as invented. Cut it or evidence it before shipping.
5. **All e-mail is on the reserved `example.com` domain**; no phone number, no address, no company number.
6. **The fee section names what is *not* included** and what is *not ours to charge* (employer NI, the Apprenticeship Levy, the pension provider's own fees, penalties from before the takeover, bank charges, VAT). That band is the reason this page reads as a rate card instead of a pitch — keep it.

## What's in it
**`pricing.html`** — skip link · sticky hairline header with the ledger wordmark and `aria-current="page"` · **01 hero** (`52svh`, one `<h1>`, a billing-terms `<dl>`) with the **answer-first band directly under the H1** (51 words, before any preamble, naming which plan to pick at which size) · **02 the calculator** — headcount range input + monthly/yearly segmented radios + `<noscript>` note naming the exact fallback state, three tiers recomputing together, each printing `base + n × rate` and the yearly arithmetic, plus an over-250 note that JS hides below 250 and no-JS leaves visible · **03 rate card** — the four numbers every price is built from, plus a worked example at 80 people that reproduces by hand · **04 the full feature comparison** — 20 criteria × 3 plans in four `<tbody>` row-groups, two sticky axes, fees in oxblood and inclusions in green, "Not included" written in words rather than an empty cell · **05 fee &amp; tax honesty** — charged-on-top, included-at-£0.00, and not-ours-to-charge, as three lists · **06 migration** — a four-step, three-week switching path with the time cost of each step on the client's side · **07 FAQ** on `<details>` (six questions the price actually raises) · **08 contact-sales fallback** for over-250 / multi-scheme / CIS, with the list of what to put in the first message · footer with the demo marker.

**`index.html`** — the thin sibling: hero + a ruled-payslip inline-SVG plate, four things the bureau runs, a **price teaser that is deliberately incomplete** (three plans at one headcount) whose hand-off paragraph says in as many words what a homepage band cannot hold and links into `pricing.html`, an honest good-fit / poor-fit split, and a contact block. Zero animation on this page.

## Craft floor (already met)
Exactly one `<h1>` per page · semantic landmarks (`header` / `nav` / `main` / `footer`), `<section aria-labelledby>` throughout, heading order with no skips · every table has a `<caption>`, `scope` on every header cell and `scope="rowgroup"` on the four group rows · `:focus-visible` ring (2 px `--ink` outline at 2 px offset + a soft green halo) **recomputed against every ground it can land on**: paper 16.19:1, paper-2 14.70:1, pos-tint 13.53:1, pos-tint-2 12.36:1 — and the 2 px offset keeps it off the green button fill, where `--ink` would be only 3.44:1 · **no-JS safety: nothing on either page is hidden behind a JS-restored state.** The inline `<head>` script adds `.js` to `<html>` as the hook, and **no CSS rule uses it**, because nothing needs it: the three static prices in the markup are exactly what the script computes at 25 people billed monthly, and the rate card in §03 lets any headcount be worked out by hand · `prefers-reduced-motion` universal reset **plus a real per-effect fallback** — the recompute tick becomes an instant tint (`animation:none; background:var(--pos-soft)`), cleared by the same 460 ms timer that clears the class, so the feedback survives with no animation · `prefers-contrast: more` darkens both rule tokens and the mono label ink · `forced-colors: active` block: the recommended tier keeps a `CanvasText` outline (its tint is dropped by the OS), the recommended column keeps an inset outline, the checked segment switches to `Highlight`/`HighlightText`, and the recommendation is *also* stated in words, so it never depends on colour at all · `svh` hero on both pages · responsive at 860 / 800 / 760 / 720 / 640 px with **no horizontal overflow at 375 px** (wide tables sit in `overflow-x:auto` wrappers; the comparison table restacks) · 44 px minimum hit targets on the range input, the segment labels and every button · slider changes announced through a debounced `aria-live="polite"` region · `output` bound to the range with `for` · all figures `tabular-nums` with `font-feature-settings:"tnum"` · the plate carries `role="img"` + a description of the *drawing*, the wordmark and icons carry `aria-hidden="true"` · favicon is an inline data-URI SVG.

> **Baseline note, verify at write time.** `text-wrap: balance` (used on headings) is Baseline **Newly available** — Chrome/Edge 114, Firefox 121, Safari 17.5 — and `text-wrap: pretty` (used on paragraphs) is weaker still, with no Firefox support reported as of early 2026, i.e. **Limited**. Both degrade to ordinary wrapping and nothing depends on them. Re-check both, plus `overscroll-behavior` and `accent-color`, on **MDN BCD / webstatus.dev** before you launch. Separately: the two-axis sticky table needs `border-collapse:separate` with `border-spacing:0` and the sticky applied to `th`/`td` themselves (not to `thead`/`tr`) — that is a WebKit requirement, not a preference; do not "tidy" it back to `collapse`.

## Design tokens
- **Paper &amp; ink:** `--paper:#FAF7F2` (warm off-white — explicitly *not* `funeral-home-register`'s cool oyster-grey, and not the `#F4F1EA` cream) · `--paper-2:#F1ECE3` (sunken: rate card, fees, table head) · `--ink:#1E1A15` (**16.19:1** on paper, 14.70:1 on paper-2) · `--ink-2:#554E45` (7.67 / 6.97) · `--ink-3:#6A6257` mono labels **and every UI boundary** (5.62 / 5.10) · `--rule:#DCD4C8` decorative hairline · `--rule-2:#B4AB9C` structural hairline (**2.13:1 — decorative only; it is never used as a control's border**, which is why the segmented control and the quiet button are outlined in `--ink-3`).
- **Ledger green — recommended tier + positive figures:** `--pos:#2E7D52` (fill; white on it **5.03:1**, and **4.71:1** vs paper, clearing the 3:1 non-text floor) · `--pos-ink:#1A6440` (green **as text**: 6.68 on paper, 6.07 on paper-2, 5.59 on the tint) · `--pos-tint:#DDE6DC` and `--pos-tint-2:#D6DCCF` — **solid composites** of the green at 14% over each paper, computed once and pasted as hex rather than left as `rgba()`, so every ratio inside them is a real pair and not a guess.
- **Oxblood — fees and deductions ONLY:** `--fee-ink:#8A2E2E` (7.83 on paper, 7.11 on paper-2, 6.54 on the tint). If it appears on anything that is not a cost to the reader, the palette has stopped meaning anything.
- **Type:** Instrument Sans (headings, body, UI) + IBM Plex Mono (folios, calculations, table captions, every rate) — Google Fonts, with `"Helvetica Neue", Arial, system-ui` and `ui-monospace, "SF Mono", Consolas` fallbacks. No serif anywhere: this direction is a rate card, not an essay.
- **Signature CSS:**
  ```css
  /* two sticky axes. The wrapper must scroll in BOTH, or the header has
     nothing to stick against and the vertical stickiness silently does nothing. */
  .cmp-scroll{ overflow:auto; max-height:min(74svh,640px); }
  table.cmp{ border-collapse:separate; border-spacing:0; min-width:760px; }
  .cmp thead th{ position:sticky; top:0; z-index:3; background:var(--paper-2); }
  .cmp tbody th[scope="row"]{ position:sticky; left:0; z-index:2; background:var(--paper); }
  .cmp thead th:first-child{ left:0; z-index:4; }        /* the corner, above both */

  /* the same DOM as one card per PLAN — no second table, no JS */
  @media (max-width:719.98px){
    table.cmp{ display:grid; grid-template-columns:1fr; min-width:0; }
    .cmp thead,.cmp tbody,.cmp tr{ display:contents; }
    .cmp tbody th[scope="row"],.cmp th.grp{ display:none; }
    .cmp td::before{ content:attr(data-label); }          /* restores the criterion */
    .cmp .p1{ order:1 } .cmp .p2{ order:2 } .cmp .p3{ order:3 }
  }

  /* the page's only animation, with a fallback that still gives feedback */
  @keyframes ledger-tick{ from{ background:var(--pos-soft) } to{ background:transparent } }
  .fig.tick{ animation:ledger-tick .42s var(--ease) 1; }
  @media (prefers-reduced-motion: reduce){
    .fig.tick{ animation:none; background:var(--pos-soft); }  /* instant tint, same timer clears it */
  }
  ```
- **Data model:** each tier carries `data-base` and `data-rate` **in integer pence** plus `data-name`; the script never reads a price out of the DOM, it only writes one. The rate card table is the human-readable copy of the same four numbers — if you change a `data-*`, change the table in the same commit or the page starts lying.

## How to adapt (swap points)
1. **Brand.** Replace "Payroll &amp; Pensions Bureau" in both `<title>`s, both meta descriptions, the header mark (SVG + text), both footers and both demo paragraphs. **Web-verify the new name with its industry words and a register check first** (see *Brand*). Replace the `example.com` addresses; add a phone or an address only when they are real.
2. **The pricing model.** `monthly(base,rate,h) = base + rate×min(h,50) + round(rate×0.8)×max(0,h−50)` and `yearly(m) = round(m×21/2)`. Change the taper threshold, the taper factor, or the yearly multiplier in **three places that must agree**: the two functions, the rate-card table, and the worked example under it. Keep every amount in integer pence.
3. **The headcount range.** `min`/`max`/`value` on `#heads`, the four `.scale` ticks, and the `h <= 250` test that reveals the over-capacity note. If your ceiling is not 250, all four move together.
4. **The three tiers.** Each `<article class="tier">` is self-contained: `data-name`, `data-base`, `data-rate`, the flag line, the one-sentence "what it is", and the static figures **that must equal what the script computes at the default headcount** — they are the no-JS answer. Recompute them by hand (or open the page with JS off) after any change.
5. **The comparison table.** One `<tbody>` per criterion group with a `th.grp` row; every `<td>` needs its plan class (`p1`/`p2`/`p3`) **and** its `data-label="Group · Criterion"`, which is what the mobile cards print. Twenty criteria is about the practical ceiling before the sticky column stops helping. Never replace a cell with a bare tick: if something costs money, say the amount in `<span class="fee">`; if it is absent, write "Not included".
6. **Which tier is recommended.** Move `.tier--rec` and the `p2` classes together, and keep the recommendation **stated in words** in the flag line — the forced-colors path strips the tint, so a coloured band alone would silently stop recommending anything.
7. **The fee schedule.** Three lists, and the third one ("not ours to charge") is the point. Replace employer NI / Apprenticeship Levy / pension-provider fees with whatever the equivalent pass-through liabilities are in your market. Keep the `£0.00` lines — an explicit zero next to an exit-data export does more for trust than a paragraph about transparency.
8. **The sibling page.** `index.html` is intentionally thin: if it grows a feature comparison, you have rebuilt the inner page badly. Keep the teaser at one headcount and keep the hand-off paragraph, which is the argument for the two-page split. Swap the payslip plate for whatever your document is — an invoice, a statement, a timesheet — keeping geometry in the markup and paint in the `.plate` CSS block.
9. **Palette.** Keep the structure: warm paper + warm near-black + hairlines + **exactly two** semantic colours, one positive and one negative. If you retune either, re-measure it — ≥4.5:1 for the colour as text on every ground it lands on, ≥3:1 for fills and control borders, and recompute the tints as **solid** hex composites rather than leaving them as `rgba()` over an unknown backdrop.
10. **Keep it un-templated.** The memorable idea is *money recomputed in front of the reader, on paper, with the arithmetic left in*. If swapping the logo would make this any payroll company, change the signature: drive it from payroll *frequency* instead of headcount, put the comparison table in the landing position, or set the whole page as a genuine invoice with a folded remittance slip. Do not add shadows, cards, scroll reveals, or a "Save 20%" badge — the restraint and the shown working *are* the direction.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
