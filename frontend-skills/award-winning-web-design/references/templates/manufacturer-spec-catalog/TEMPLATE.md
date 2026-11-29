# Template — Manufacturer · Spec Catalogue

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; only external request is the Google Fonts `<link>`, which has a real system fallback stack).
**Vertical:** mid-size industrial manufacturer / distributor that sells **by quotation, not by cart** — bearings, bushings, seals, fittings, linear components. Two buyers on one page: the engineer specifying a part, and the purchasing agent asking for lead time. Demo brand: **"Wrenfield Bearing &amp; Bushing Co."** — a fictional demo brand (deliberately weak, descriptive mark: goods words + a neutral locality; web-verified before use, see *Brand* below).
**Aesthetic direction:** **"Engineering catalog, well set"** — the printed parts-catalogue tradition, not the SaaS brochure. Data density treated as the beauty. Cool grey-blue paper (**not** cream), graphite ink, hairline rules, **zero shadows anywhere**, near-zero radius on data surfaces only, a neutral grotesk for headings and a monospace for every part number, dimension, tolerance and table header, `tabular-nums` wherever a figure appears. All imagery is stroked-SVG technical drawing with dimension leaders, centrelines, hatched sections and numbered callouts — never photography. Motion budget: **table and drawer interactions only, no scroll choreography.**
Cross-refs: `../../aesthetic-directions.md` #17 (Brutalist Terminal / Engineering — mono-forward, hairlines, spec tables) drained of its darkness and re-set on paper; the exposed-rationality discipline of `../consultancy-swiss` without its editorial voice.
**Explicitly NOT:** `consultancy-swiss` (Swiss-grid B2B advisory — editorial, not tabular); and not the vertical's own default (navy→cyan gradient, spinning gear icon, stock robot arm, "INNOVATIVE SOLUTIONS"). Deliberate counterpart to `../construction-industrial`: same industrial domain, opposite buyer and opposite mechanism — that one is a black/safety-yellow **services** contractor selling a site visit, this is a **catalogue** with specs, drawings and an RFQ.
**Mechanisms stolen:** the drawing-plate credibility of `construction-industrial` (title block, dimension callouts, hatched section) re-drawn on paper at 1:1 catalogue scale; the mono spec `<dl>` from the same, promoted from garnish to the page's primary structure; the drawer + stepper + running-count pattern of `../ecommerce-refined-minimal`, repurposed from a cart (price, checkout) to an **RFQ accumulator** (quantity, lead time, drawing attachment, no prices anywhere).

## Signature move
**The spec table IS the hero, and it accumulates.** No template in the library has product data. Here:

- any catalogue row can be **added to a quote list** (persistent drawer, quantity steppers, `sessionStorage`, count announced through `aria-live`);
- up to **three rows can be pinned into a side-by-side compare column set**, assembled from the same semantic `<table>` (so compare can never drift out of step with the index), with differing values called out in the accent;
- sticky header row **+ sticky unit row**, zebra hairlines, `<tbody>` row-groups per family, and a **card-stack reflow under 800px** driven by `data-label` on every cell.

Boldness is spent here and nowhere else. Everything around the table stays quiet.

## Brand (read before you reuse the name)
The demo brand was chosen to be **weakly distinctive on purpose**: descriptive goods ("Bearing &amp; Bushing") + a neutral locality token, i.e. a mark with many possible concurrent users rather than a coined compound with one owner. It was web-verified before the build: searches for the exact string plus *bearing / bushing / manufacturer / distributor*, plus a trademark-register check, returned **no company in this or an adjacent goods class** — only a handful of small, unrelated concurrent users of the locality token (an electrical installer, a holdings company, a golf-events group, a dissolved non-trading company) and one cancelled 1989 US mark in an unrelated class.
An earlier candidate was **rejected** at this gate: its locality token belonged to a notable engineering-sector firm, i.e. an adjacent class. Two more were rejected in planning ("Standard Bearing &amp; Bushing Co." and "Precision Bushing Works" both collide with real firms).
**Do the same check yourself before shipping any brand name**, demo or real: search the exact string with its industry words, check the register, and prefer descriptive over coined. Never a real company's name.

## Honesty gates (structural, do not remove)
This template treats truthfulness as part of the craft floor:

1. **Fictional-demo marker in the footer** — states the brand is invented and that no part number, rating, lead time, capability, certification, case-study figure, person or address is real.
2. **`<span class="sample">` markers** on every block of made-up data — hero capabilities, catalogue, part record, equipment list, applications, contacts, careers.
3. **Certifications section is rendered as a placeholder table** — `[standard]`, `[cert. no.]`, `[body]`, status *"Placeholder — not held"*, under a header that says nothing is claimed. **No certification, approval, award or press mention is asserted anywhere on the page.** Fill it with certificates you can actually produce on request, or delete the section.
4. **Every number in the case study carries a visible `.src` source line, or it gets cut** — and the source lines themselves say "illustrative demo dataset".
5. **Stubs announce that they are stubs** — the datasheet button, the catalogue PDF button, the RFQ file input and the quote form all say in the page that nothing downloads, uploads or sends.
6. **No company-registration string** ("Ltd.", "Registered in …", company numbers), no phone numbers, no real addresses; all e-mail is on the reserved `example.com` domain.

## What's in it
Skip link · sticky hairline header with an SVG bearing-section mark and a live quote-list count · **capabilities hero** (`svh`, one `<h1>`, tolerance/finish/batch `<dl>` set like a title block, marked sample data) + **Plate 01**, a half-section flanged-bushing drawing with centreline, hatching, four dimension leaders, four numbered callouts and a title block · **catalogue index** — four facet groups (family / material / dynamic-load band / lead time) + JS search + live "X of N shown", over a 14-row, 9-column dense spec table with a unit row, four `<tbody>` family groups, per-row **Pin** and **Add** · **part detail** — a four-group specification table (Dimensions · Load &amp; speed · Materials &amp; finish · Fit &amp; tolerance), a real quantity stepper, add-to-quote, and **Plate 02**, an exploded shaft/bushing/housing assembly · **compare** — up to three pinned parts as columns, row-grouped, differences flagged, each column with its own add-to-quote · **persistent RFQ drawer** (steppers, remove, target lead time, notes, file-upload stub, hand-off to the form) · **capacity &amp; equipment** with machine envelopes as `kv` tables · **industries served** written as four application stories (constraint first, part second) · **case study** as problem → constraint → part → measured result with source lines · **certifications placeholder gate** · **distributor/rep locator** filtered by region (CSS-only) · **named-engineer support contacts** · **quote request form** — the site's only conversion, pre-filled from the quote list · **catalogue-PDF stub + careers** · footer with the fictional-demo marker.

## Craft floor (already met)
Exactly one `<h1>` · semantic landmarks (`header` / `nav` / `main` / `aside` / `footer`) + `<address>` · every table has a `<caption>`, `scope` on every header cell, `scope="rowgroup"` on spec-category headers · `:focus-visible` ring (graphite outline + accent halo) on everything interactive · **no-JS safety: nothing on the page is hidden behind a JS-restored state** — an inline head script adds `.js` to `<html>`, and only that class turns the RFQ panel into an off-canvas drawer (without JS it is an ordinary in-flow panel), only that class hides the buttons that would be dead; the whole catalogue, both drawings, every spec value and the form work with JS off · **facet filtering is written in CSS (`:has()` + radio state), so it keeps working with JS off**; JS only adds search, the live count and empty-group collapsing · `<noscript>` notes in the catalogue and the drawer say exactly what is unavailable · `prefers-reduced-motion` universal reset **plus a real per-effect fallback** — the drawer's transition is switched off so it appears instantly instead of sliding, and hover states are colour-only (there is no transform anywhere to fall back from) · `prefers-contrast: more` darkens the rules and secondary inks · `svh` hero · responsive at 1080 / 900 / 820 / 800 / 560 px with **no horizontal overflow at 375px** (the wide tables live in `overflow-x:auto` wrappers; the catalogue reflows to cards) · form is `novalidate` + JS `checkValidity()` with per-field error slots, focus moved to the first bad field, `role="status"` success panel · quote-list changes announced through an `aria-live="polite"` region · `aria-pressed` on pin toggles, `aria-expanded` + Escape + focus-return on the drawer · all figures `tabular-nums` · SVG plates carry `role="img"` with `<title>` + `<desc>`; `vector-effect:non-scaling-stroke` on the sectioned geometry · favicon is an inline data-URI SVG; zero external images, zero CDN JS.

> On `:has()`: it carries the CSS-only filtering, which is the no-JS path. **Check current support on caniuse / webstatus.dev at write time** before relying on it for a launch, and keep the JS layer as the belt-and-braces.

## Design tokens
- **Paper &amp; ink:** `--paper:#E9EDF1` (cool grey-blue, L*≈93, deliberately not the `#F4F1EA` cream family) · `--paper-2:#F2F5F8` (raised: table head, cards) · `--paper-3:#DDE3E9` (sunken: facet rail, zebra) · `--ink:#1E242A` graphite (12.4:1 on paper) · `--ink-2:#4A545E` (6.6:1) · `--ink-3:#58626C` mono labels (5.3:1) · `--rule:#B7C0C9` · `--rule-2:#98A4AE`.
- **The one accent — action only:** `--act:#C24A0A` (button fill; white on it **4.9:1**, and **4.2:1** against paper, clearing the 3:1 non-text-UI floor) · `--act-ink:#8F3208` (the accent **as text**, 6.8:1 on paper) · `--act-soft:rgba(194,74,10,.10)` (active facet, row hover, focus halo). Orange appears **only** on add-to-quote, the active facet, pinned/stock signals and the focus companion — never decoratively, never as a gradient. Note that the sample-data markers are grey on purpose: if the marker were orange, orange would stop meaning "you can act here".
- **Type:** Public Sans (headings, UI, body) + Roboto Mono (part numbers, dimensions, tolerances, table headers, folios) — Google Fonts, with `"Helvetica Neue", Arial, system-ui` and `ui-monospace, "SF Mono", Consolas` fallbacks. Fluid `clamp()` scale, `--step-hero` tops out at `4.1rem` — this direction does not shout.
- **Signature CSS:**
  ```css
  /* two sticky rows: headers, then units */
  table.spec thead th{ position:sticky; top:var(--hdr-h); }
  table.spec thead tr.units td{ position:sticky; top:calc(var(--hdr-h) + 34px); }

  /* facet filtering with zero JS — one rule per facet option, they compose */
  #catalogue:has(#f-mat-bronze:checked) tr.row:not([data-material="bronze"]){ display:none; }
  #catalogue:has(#f-mat-bronze:checked) tbody:not(:has(tr[data-material="bronze"])){ display:none; }

  /* the same <table>, restacked as cards */
  @media (max-width:800px){
    table.spec, table.spec tbody, table.spec tr.grp{ display:block; width:100%; }
    table.spec tr.row{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
    table.spec tr.row td::before{ content:attr(data-label) " "; }
  }

  /* no-JS safety: only .js turns the panel into a drawer */
  html.js .rfq{ position:fixed; transform:translateX(101%); visibility:hidden; }
  html.js.rfq-open .rfq{ transform:translateX(0); visibility:visible; }
  @media (prefers-reduced-motion: reduce){ html.js .rfq{ transition:none; } }
  ```
- **Data model:** every extended spec lives in `data-*` on the row (`data-d`, `data-od`, `data-c0`, `data-fith`, `data-temp`, …). The compare table reads those attributes, so the `<table>` stays the single source of truth.

## How to adapt (swap points)
1. **Brand.** Replace "Wrenfield Bearing &amp; Bushing Co." in the `<title>`, meta description, header mark (SVG + text, including the `.mark__long` span), footer and the demo paragraph. **Web-verify the new name with its industry words and a trademark-register check before you commit it** (see *Brand* above). Replace the `example.com` addresses; add a real address and phone only when they are real.
2. **The catalogue rows.** Each `<tr class="row">` is self-contained: the filter keys (`data-family`, `data-material`, `data-band`, `data-lead`), the nine visible cells (each with its `data-label` for the card reflow), and the extended specs in `data-*`. Duplicate or delete rows freely; the count, the compare table and the quote list all read from the DOM. Add a `<tbody data-fam="…">` per new family with its `tr.grp` header.
3. **The facets.** Each option needs a radio `id`, a chip `<label>`, **and one pair of CSS rules** (the row rule and the `tbody` rule) in the filter block. Keep the "All" radio `checked`. Changing a facet dimension (say, load band → seal type) means renaming `data-band` consistently in the rows, the chips and the two CSS rules.
4. **The columns.** Nine columns is the practical ceiling before horizontal scroll dominates on a laptop. If your parts need more, move the extras into the part-detail table and the compare groups — that is what the compare view is for. Change the unit row to your units, and keep `tabular-nums`.
5. **The compare groups.** `GROUPS` in the script maps `[label, data-key, unit]` per spec category. Re-label, re-order, add a category — as long as the key exists as a `data-*` on the rows, it appears.
6. **The RFQ.** It is deliberately price-free (this vertical quotes, it does not cart). If you need prices, add a `data-price` and a subtotal — but then re-check whether you actually want `ecommerce-refined-minimal` instead. `#rfq-send` currently hands the list to the quote form; wire it to your CRM/quotation inbox, and wire the file input to real storage or remove it.
7. **The drawings.** Plate 01 (half section) and Plate 02 (exploded assembly) are hand-drawn inline SVG: hatch pattern, arrow markers, dash-dot centreline, dimension leaders, numbered callouts, title block. Redraw the geometry for your product — a valve section, a fitting thread profile, a linear rail — and keep the vocabulary (leaders, callouts, title block). **Do not replace them with photography**; the drawing is the direction.
8. **Palette.** Keep the structure: cool paper + graphite + hairline grey + **exactly one** action colour. If you retune the accent, re-measure it — ≥3:1 against paper for non-text UI, ≥4.5:1 for white-on-accent button labels, and a darker sibling for accent-as-text. Do not let the accent leak onto anything the user cannot click.
9. **The honesty gates.** Replace the sample markers with real data, or keep the markers. The certifications table stays a placeholder until you have certificates in hand; every case-study number keeps a source line or gets cut. Delete the footer demo paragraph **only** when everything above it is true.
10. **Keep it un-templated.** The memorable idea is *an accumulating spec table on paper*. If swapping the logo would make this any bearing distributor, change the signature: make the compare view the landing state, or drive the whole catalogue from one dimension slider, or set the part record as a real drawing sheet with a folded title block. Do not add scroll choreography — the motion budget being spent entirely on the table is part of the direction.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
