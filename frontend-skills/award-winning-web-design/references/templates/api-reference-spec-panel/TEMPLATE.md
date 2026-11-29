# Template — API reference · Spec panel

**Files:** exactly one — **`index.html`**, the folder's **entry point** and the real page. It is
independently self-contained: all CSS and JS inline, all imagery inline SVG (a 3-primitive header
mark — two `<rect>` and one `<path>` — plus a data-URI favicon), zero build step, no CDN JS, no asset
shared with any other file. The only external request is the Google Fonts `<link>`, which has a real
system fallback stack (`"Helvetica Neue", Arial, system-ui` / `ui-monospace, "SF Mono", Consolas`).
A **one-file inner-page template** — it adds nothing to the library's multi-page count.

**Parent this inner page assumes:** **`../devplatform-docs-shell/index.html`**, and unlike
`../dataplatform-trust-centre-audit`, `../logistics-case-study-evidence` and
`../martech-comparison-dossier` — whose breadcrumbs point at `../` and `../../` paths that exist only
notionally — **every ancestor link here resolves on disk.** Re-verified 2026-07-28 by walking each
relative `href` to the file and each fragment to an `id=` in that file; four distinct targets, all
present (assertion 27 of the suite below). (Re-derive the comparison with
`grep -o 'href="\.\./[^"]*"' templates/*/*.html` — those three are the only other templates with
cross-folder hrefs. Between them they carry **26** distinct cross-folder hrefs: **20** have no file
on disk at all and the other **6** are bare `../` / `../../` that land on a *directory*, so **0 of
the 26 reach a document**.)

| link | target | resolves to |
|---|---|---|
| header mark, breadcrumb "Docs" | `../devplatform-docs-shell/index.html` | the shell's entry point |
| breadcrumb "API reference", back-link | `…/index.html#grp-reference` | the shell's reference nav group |
| "Changelog" | `../devplatform-docs-shell/changelog.html` | a real sibling file of the shell |
| "Report an error on this page" | `…/index.html#support` | the shell's support section |

Two deliberate consequences. **"Tracking" is not a link** — it is a nav *group*, not a page, and a
breadcrumb should not invent a URL for one. **"Edit this page" is a visible stub, not a link** —
there is no repository to edit, and the house rule is that a stub announces itself rather than
shipping a dead href. That shell documents a **different** fictional product ("Delivery Queue v2")
and is its own self-contained folder: it stands in for *your* docs index, and nothing here implies a
shared build. `grep -o 'devplatform-docs-shell' index.html | wc -l` → 7 occurrences. Re-run the link
walk if that sibling template changes; ids move.

**Vertical:** a **single-endpoint API reference page** for a shipment-tracking API — the dense, typed
half of documentation, deliberately separated from the docs shell's chrome. Demo brand: **"Transit
Events API"** — a fictional demo brand, chosen as a fully descriptive (therefore weak) mark;
web-verified before use, see *Brand* below.

**Aesthetic direction:** **"Spec panel"** — a **house direction, not one of the 24** in
`../../aesthetic-directions.md`. Prose and the machine contract sit side by side and stay in sync;
the layout problem is **density, not navigation**. It borrows exactly one rule from each of two
numbered directions and declares the rest as its own:

- from **§11 Swiss Grid Systematic** — *"color as data not decoration"*, plus tabular metadata and
  index numerals (`01 … 06` on the section headings, `tabular-nums` on every figure);
- from **§17 Brutalist Terminal / Engineering** — monospace spec tables and 1px hairlines, and
  **only** that: §17's palette (`#0C0C0C` + phosphor `#3FB950`) and its scramble/type-on caret are
  explicitly refused. The code plate here is a **quiet slate working surface**, not a hero.

Material spine: a **carbon-copy shipping manifest and a thermal label** — warm manifest white,
barcode black, one manifest red, and a slate the colour of a wet loading dock.
Motion budget: **five transitions, zero `@keyframes`** (`grep -c '@keyframes' index.html` → 0).

**Explicitly NOT:** `../devtool-terminal` (there mono *is* the identity and the terminal is the hero;
here the plate is a working surface you copy out of); not a dark-SaaS gradient; not near-black + one
acid accent.

**Counterpart to `../manufacturer-spec-catalog`:** the same instinct — spec density as the whole
design — with the opposite reader. That one is a print-catalogue spec sheet for a human buyer, where
the numbers are *read and compared*; this is a machine contract for a human implementer, where the
numbers are *copied and executed*. So this page owes things a catalogue never does: copy affordances
with a clean clipboard payload, runnable samples in three languages, typed nullability ("null **when**"),
and a recovery action for every error.

**Mechanisms stolen:** the `<dl>`-as-primary-structure of `manufacturer-spec-catalog`, re-cut as
parameter groups; the `.js`-gated no-JS discipline of `../dataplatform-trust-centre-audit` (nothing on
the page is hidden behind a state only JS can restore); the "print the arithmetic instead of claiming
a percentage" habit of `../payroll-pricing-ledger` (600 ÷ 60, 1,200 ÷ 200, 600 ÷ 1 all appear on the
page beside their result).

## Signature move
**Parameter ↔ sample sync, keyboard-first, and written in CSS so it survives JS being off.**
One `data-field` key ties each parameter `<dt>` to the exact line in the sticky request/response
panel. Hovering *or keyboard-focusing* either side lights the other:

```css
/* parameter -> its line in the sample */
.sync:has(a.pname[data-field="page_size"]:is(:hover,:focus-visible)) a.ln[data-field="page_size"]{
  background:var(--plate-hi); --band:.5rem;
}
/* the line -> its parameter */
.sync:has(a.ln[data-field="page_size"]:is(:hover,:focus-visible)) .param:has(a.pname[data-field="page_size"]){
  background:var(--paper-3); border-left-color:var(--ink);
}
```

**12 fields are bound in both directions across 27 sample lines**
(`grep -oE 'a\.pname\[data-field="[a-z_]+"\]:is' index.html | sort -u | wc -l` → 12;
`grep -o 'class="ln"' index.html | wc -l` → 27). It is driven by **focus**, not hover alone, and
wired with `aria-describedby` so the relationship is *announced* rather than merely painted: each
parameter name points at a visually-hidden span naming where the field appears, and each sample line
points at one shared span, "Jumps to the parameter definition for this field."

With JS off it degrades to a plain two-column read: all three language samples render stacked with
their own labels, every line stays visible and selectable, every anchor still resolves, and the
highlight still works — because it is `:has()`, not script. Where `:has()` is unsupported the
highlight simply never paints and nothing else changes.

**Three supporting mechanisms worth stealing:**

1. **Copy buttons that announce properly.** Real `<button>`s with `aria-label="Copy curl request"`,
   writing `Copied the curl request` into a **separate** visually-hidden
   `<span role="status" aria-live="polite" aria-atomic="true">` that is cleared after 2 s. The
   button's own label **never changes** (a label swap as the *sole* feedback is the common bug), and
   the region is polite, never assertive. The nine in-plate buttons sit at `opacity:0` and are
   restored by `:hover`, **`:focus-within`**, `:focus-visible` and `@media (hover:none)` — never
   `display:none`, so they stay in the tab order at every width. (The tenth, the endpoint plate's
   `.copy--solid`, sits on paper and is always visible; its `:hover` rule is declared **after**
   `.copy:hover` because the two are equal-specificity and the later one wins.)
2. **`data-copy-text` holds the clean runnable command.** The `$` prompt, the CSS-counter line
   numbers and the `−`/`+` diff markers exist on screen and never reach the clipboard. (The gutter and
   prompt also carry `user-select:none`, so a manual drag-select stays clean too.)
3. **Measured focusability.** A horizontally overflowing scroll container gets `tabindex="0"`
   **only when it actually overflows** (`scrollWidth > clientWidth`, re-measured on load, on resize,
   on tab change and after `document.fonts.ready`), together with `role="region"` and
   `aria-label="curl code sample"` so the new stop has a name. **13** elements opt in
   (`grep -ocE 'data-scroll-label="[A-Za-z]' index.html` → 13): the 9 code samples, the two
   `.tablewrap`s, the endpoint plate, and the sticky panel — the last measured on Y, the rest on X.
   The reason to measure rather than assume is that a container with nothing to scroll is a tab stop
   with nothing to do; **no claim is made here about what any particular browser does with an
   overflow container on its own** — check that yourself in the browsers you support. What *is*
   measured, in headless Chrome on 2026-07-28: at 1440 px the curl `<pre>` overflows and carries
   `tabindex="0"` / `role="region"` / `aria-label="curl code sample"`; forcing it to wrap
   (`white-space:pre-wrap`) and firing `resize` removes all three; undoing the wrap restores all
   three. At 375 px, 8 of the 13 carry a stop and 5 do not, so unconditional `tabindex` would have
   shipped five dead stops on a phone.

## Brand (read before you reuse the name)
"Transit Events API" was chosen to be **weakly distinctive on purpose**: a fully descriptive phrase
(an API that emits shipment transit events), not a coined compound with one owner. Verified by web
search before the build, on **2026-07-28**:

- `"Transit Events API" shipment tracking logistics company` — **no company or product** uses the
  exact string. Results were unrelated vendors describing the same generic capability (Shipium,
  Ship24, ShipStation, project44, Vizion), which is the evidence that *transit events* is ordinary
  industry vocabulary rather than anyone's mark.
- `"Transit Events" API logistics trademark` and `"Transit Events" trademark USPTO software class 42`
  — no register hit on the phrase. The nearest hits were an unrelated `ETS` mark
  (transportation management services) and an abandoned 2002 `TRANSIT` application.
- **The adjacency you must know about:** the single word **Transit** belongs to a real company
  (Transit App, `transitapp.com`) that publishes a public-transport data **API**, and *Transitland*
  is a real transit-data project. Different goods — consumer public-transport schedules, not freight
  shipment tracking — and this demo mark is the three-word descriptive phrase, not the bare word.
  It is named here so a reuser weighs it rather than inherits it.

**Do the same check yourself before shipping any brand name**, demo or real: search the exact string
with its industry words, check the register, and prefer descriptive over coined. Never a real
company's name.

## Honesty gates (structural, do not remove)
1. **Fictional-demo marker in the footer** — states the brand is invented and that every endpoint,
   key, tracking number, carrier, SCAC code, rate limit, retention period, error code, date and
   version string is invented. **No registration, award, certification, uptime figure or press
   mention is asserted anywhere on the page.**
2. **No live host.** Every URL sits under `api.transit-events.example.com`, inside the reserved
   `example.com` domain, and the footer says so. The sample carrier is literally
   `"Example Freight Co."` with SCAC `EXFC` — a placeholder that reads as one.
3. **The parent relationship is disclosed on the page**, not only in this file: the footer names the
   sibling shell, says it documents a different fictional product, and says "Edit this page" is a stub.
4. **Arithmetic is printed, not claimed — and the demo payload obeys it.** `600 ÷ 60 = 10/s`,
   `1,200 ÷ 200 = 6 requests`, `600 ÷ 1 = 600 shipments`, `42 < 50` (the shipment's event count
   against the `page_size` the sample sends, which is why the response is a last page:
   `"has_more": false`, `"next_cursor": null`), and the deprecation notice as
   `2026-02-02 → 2027-02-02 = 365 days` — recomputed from the two dates printed beside it, not from
   the build date. The machine-readable form is `<time datetime="P365D">`: HTML's duration format has
   day/hour/minute/second components only, so `P12M` and `P12W` would both be **non-conforming**
   there even though ISO 8601 accepts them.
5. **No support claim is invented.** This file makes exactly **one** browser-support claim — `:has()`
   — and it is sourced. `api.webstatus.dev/v1/features/has`, fetched 2026-07-28, returns
   `"baseline": { "status": "widely", "low_date": "2023-12-19", "high_date": "2026-06-19" }`, i.e.
   Baseline **newly** available 2023-12-19 and **widely** available 2026-06-19 (the 30-month
   promotion: 2023-12-19 + 30 months = 2026-06-19, which recomputes from the two dates the API
   itself returns). Re-check at write time. Earlier revisions of this file also asserted which
   browsers give a scroll container an implicit tab stop; that claim was unsourced and has been
   removed from both this file and the script comment in `index.html`, so the sentence above is now
   true as written. (Naming headless Chrome elsewhere in this file reports *where a measurement was
   taken*; it asserts nothing about what any browser supports.)

## What's in it
Skip link · sticky hairline masthead (inline-SVG manifest mark, version chip, changelog link) ·
**real breadcrumb** `Docs → API reference → Tracking → Retrieve a shipment` with `aria-current="page"`
and a separate visible back-link · `<h1>` = the endpoint's human name, not a path · one-sentence
summary · **method + path plate** with a hue-barred `GET`, the path in mono, and a copy control ·
**"at a glance" `<dl>`** — auth scope, rate limit (with its own arithmetic), idempotency, pagination
style, version added as `<time>`, deprecation state · **in-page index** of the six sections ·
**Parameters** as three `<dl>` groups — *path* (1), *query* (5), *request headers* (3), each entry
carrying name · type · required/optional · default · constraints · description ·
**200 response fields** (5 entries) with typed nullability written as "null **when**", and **12 child
fields behind 4 `<details>` disclosures** so the default tab order stays short · **two inline
"Changed in v3" diff callouts** (the estimated-delivery window; one timestamp becoming two) ·
**Errors** as a real `<table>` with `<caption>`, `<th scope>`, **10 status rows** and a
**recovery-action column** plus a retry/backoff column · a second three-language sample block for
handling 429/503 · **Pagination** — including the comparison that makes the panel's own response a
*last* page (42 events, `page_size=50`) · **Webhooks instead of polling** · **Related endpoints** table
carrying all four method hues · a page-foot strip — **"Edit this page" as a declared stub, a working
"Report an error" link into the parent, Last updated as `<time datetime>`, the API version, back to
top** · footer with the fictional-demo marker.

The sticky panel holds the **request** (curl / JavaScript / Python as an APG tab widget) and the
**200 response** sample. **Tab selection persists in `localStorage` and applies to every block on the
page** — choosing Python in the request panel switches the error-handling block too.

Reproduce the counts (all re-run against the shipped file on 2026-07-28):
`grep -o '<div class="param"' index.html | wc -l` → 14 ·
`grep -oE '<div><dt>[a-z_]+ <span class="type">' index.html | wc -l` → 12 ·
`grep -oE '<th scope="row">[0-9]{3}</th>' index.html | wc -l` → 10 ·
`grep -c '<pre class="code"' index.html` → 9 ·
`grep -o 'class="copy' index.html | wc -l` → 10 ·
`grep -c '<span class="h2num">' index.html` → 6 ·
`grep -c '<div class="tabs" role="tablist"' index.html` → 2 ·
`grep -o 'class="ln"' index.html | wc -l` → 27 ·
`grep -ocE 'data-scroll-label="[A-Za-z]' index.html` → 13 ·
`grep -c '@keyframes' index.html` → 0 ·
`grep -o 'devplatform-docs-shell' index.html | wc -l` → 7 ·
`grep -oE 'transition:[a-z]' index.html | grep -vc 'transition:n'` → 5.

## Craft floor (already met)
Exactly one `<h1>` · landmarks `header` / `nav[aria-label="Breadcrumb"]` / `main` / `footer`, plus a
labelled in-page-index `nav` · both tables have a `<caption>` and `scope` on every header cell ·
`:focus-visible` everywhere, **computed against every ground it can land on, and checked against
every rule that could out-specify it** — the manifest red is 6.52 : 1 on `--paper`, 5.98 on
`--paper-2`, 5.62 on `--paper-3`, but only 2.32 / 1.99 / 1.68 on the three slate grounds, so
`.codeblock :focus-visible` adds a paper-coloured companion band (paper on plate 15.12 : 1, paper on
a line that is also carrying the sync highlight 10.96 : 1, red on paper 6.52 : 1); the selector is
the code *plate*, so it covers
the two diff blocks out in the prose column and not merely the panel. **`box-shadow` is reserved for
that band and nothing else declares it** — this was the round-5 blocker: the sync highlight used to
paint its left-hand band with `box-shadow` from selectors of (0,3,1) and (0,6,2) against the ring's
(0,2,0), so on all 27 `a.ln` sample lines the band the file documented never rendered and the
keyboard indicator fell back to red-on-slate at 1.68 : 1. WCAG 2.2 SC 1.4.11 Non-text Contrast (AA)
reads, fetched from `w3.org/TR/WCAG22/#non-text-contrast` on 2026-07-28: "The visual presentation of
the following have a contrast ratio of at least 3:1 against adjacent color(s): **User Interface
Components** — Visual information required to identify user interface components and states…" — a
focus state is such a state, and 1.68 is below 3. The
band is now `padding-inline-start` + a cancelling negative `margin-inline-start`, which is
layout-neutral (measured at 1440 px: the sample line's text starts at x = 960.81 px and the line is
415 px wide, identical focused and unfocused). **Verified by computed style, not by reading the
rule:** headless Chrome, real `Tab` keypresses, 2026-07-28 — a full Tab walk put focus on **68**
distinct elements, every one of them matching `:focus-visible` with
`outline: 2px solid rgb(179, 18, 42)`, all **20** stops inside a `.codeblock` reporting
`box-shadow: rgb(250, 248, 245) 0 0 0 4px`, and the worst ring-vs-ground contrast off the plate
**5.62 : 1** · **no-JS safety: nothing is hidden
behind a state only JS restores** — the tab strip is `.js`-gated (`html.js .tabs{display:flex}`), the
per-panel labels are shown *without* JS, and no `hidden` attribute exists in the source markup (JS
sets it) · `prefers-reduced-motion: reduce` with **per-effect fallbacks, all five transitions named**
(skip-link slide → instant; copy button and "Copied" fade → instant; both halves of the sync
highlight → instant; `scroll-behavior` → `auto`) and nothing deleted · `prefers-contrast` is not
faked — instead `@media (forced-colors: active)` re-binds borders to `CanvasText`/`ButtonText` and
zeroes the highlight band with `--band: 0px !important` (it has to be `!important`: the `:has()` pair
is (0,6,2), which no plain selector written in that block can beat — measured under emulated
forced-colors, the band resolves to `0px` and the margin to `0px`) · HTTP method colour is **never
the sole carrier**: every method is spelled in text in the same cell · `tabular-nums` on the whole
document · responsive at 1080 / 760 / 560 / 420 px — at 1080 the two panes become one column and the
panel un-sticks, and it is ordered so a phone reads *heading → plate → at a glance → index → samples
→ parameters* · every wide surface has its own scroll container (`.tablewrap`, `pre.code`,
`.endpoint__p`) **and each one carries a `data-scroll-label`**, so the measured-focusability routine
can name it — the endpoint plate was the one gap and now has one · every grid child carries
`min-width:0`; measured at 375 px, `document.documentElement.scrollWidth === clientWidth === 360`, so
nothing pushes the page sideways · favicon is an inline data-URI SVG; zero external images, zero CDN JS.

**What was executed, and what was not** (all of it re-run against the shipped file on 2026-07-28).

*Behaviour, in jsdom with scripts enabled — the page's JavaScript was **run**, not read.* **40 / 40**
assertions pass: `.js` set · 6 tabs / 6 panels / 4 hidden at init · clicking Python in the request
panel selecting Python in **both** groups · persistence written to `localStorage` · `Home`,
`ArrowRight` and `End` moving selection *and* focus · the clipboard receiving exactly
`data-copy-text`, with the `$ ` prompt present on screen and absent from the clipboard · the button
label unchanged · the live region announcing `Copied the endpoint URL` and clearing after 2 s · the
parameter → sample jump retargeting into the *selected* language panel · no duplicate ids and every
`aria-describedby` / `aria-labelledby` / `aria-controls` / in-page `href` resolving · every relative
href walking to a real file and every fragment to a real `id` in it (4 distinct targets) · the `<dl>`
content model clean at DOM level, with all **13** `ul.cons` and all **4** `details.child` inside a
`<dd>` · the response payload agreeing with its own arithmetic.
**The storage fallback is exercised, not certified from a distance:** the suite loads the page a
second time at a `file://` origin, where `localStorage` genuinely throws `SecurityError`, and asserts
the tabs still wire up, still switch both groups together, that no error escapes, and that copy still
works. That branch — `get: function(k){ try { return window.localStorage.getItem(k); } catch(e){
return mem; } }` — is the one a reader cannot check by reading, so it is the one that had to be run.

*Rendering, in headless Chrome over CDP with real input events.* The Tab walk, the focus-ring
computed styles, the layout-neutrality numbers and the 375 px overflow figures quoted above all come
from that run, not from reasoning about the CSS. Also measured there: hovering **Copy URL** resolves
to `background: rgb(242, 238, 231)` with `color: rgb(20, 18, 16)` → **16.16 : 1** text and
**5.12 : 1** border (before the round-5 fix the later, equal-specificity `.copy:hover` won and painted
`#2E3A45` under `--ink`: 1.61 : 1 and 1.96 : 1) · focusing a parameter name lights its sample line
(`background: rgb(46, 58, 69)`, band `8px` / `-8px`) and focusing a sample line lights its parameter
(`background: rgb(237, 231, 220)`, `border-left-color: rgb(20, 18, 16)`), so the `:has()` sync fires
in both directions from the keyboard · under emulated `prefers-reduced-motion: reduce` all five
`transition` values compute to `none` and `scroll-behavior` to `auto` · with script execution
disabled the tab strip computes to `display: none`, all six per-panel labels and all six panels to
`display: block`, and the document carries **0** `[hidden]` elements.

*CSS.* Parsed with `css-tree`: **0 parse errors, 0 selector errors, across 177 rules / 614
declarations**. Every contrast figure stated in `index.html` was recomputed **pair by pair** — a
figure counts as reproduced only if it matches the exact (colour, ground) pair its own sentence names
— **48 figures across 42 distinct pairs and 40 distinct values, 0 mismatches**.
(`grep -oE '[0-9]+\.[0-9]+:1' index.html | wc -l` → 50; the extra two are the `4.5:1` threshold, not
measurements. The old "39 contrast figures" line in this file reproduced from nothing — 39 was the
count of distinct *values* at the time, not of figures, and neither number was re-derived.)

*Rendering, looked at.* Three headless screenshots were captured and read back: 1440 px at the top
of the page, 1440 px over the restructured `<dd>`-nested parameter groups with all four `<details>`
forced open, and 390 px at the masthead. They confirm what the numbers imply — the constraint rows
and child-field disclosures sit where they did before the `<dl>` fix, child field names stay
`--ink`, the version chip and the "REFERENCE" sub-mark are gone at 390 px while the breadcrumb
"API reference" is not, and the response bar reads *sample truncated: 1 of the 42 events returned*
above a `page` object of `null` / `false`.
**Still not verified:** no human has looked at this in a real browser, and no screen reader has read
it. Screenshots at three widths are not a design review. Open it and look before you ship it.

Five defects this process caught and fixed in round 5, recorded because every one of them would have
read as documentation: the **focus ring defeated by specificity** on all 27 sample lines while both
the CSS comment and this file asserted the opposite; the **Copy URL hover** defeated the same way; a
`<dl>` content-model violation in **14** groups; a `thead th{position:static}` and a
`.sync .subdl > div:has(…)` selector that could never match, both dead; and a demo payload that
contradicted the page's own documented meaning of `has_more`. Two earlier rounds caught an unguarded
`window.matchMedia` call that aborted the whole IIFE, and four `--paper-3` ratios that did not
reproduce.

## Design tokens
- **Manifest paper & barcode ink:** `--paper:#FAF8F5` warm manifest white (not the banned cream
  family; note it sits close to `payroll-pricing-ledger`'s `#FAF7F2` — the differentiation here is
  the slate plate and the method hues, not the paper) · `--paper-2:#F2EEE7` sunken · `--paper-3:#EDE7DC`
  the parameter-side highlight · `--ink:#141210` (17.63 : 1 on paper) · `--ink-2:#4A443C` (9.07) ·
  `--ink-3:#6B6357` (5.58 on paper, 4.81 on the highlight — still text-legal) ·
  `--rule:#E2DED6` · `--rule-2:#C9C3B8` (hairlines only, never a control border).
- **The ONE accent:** `--red:#B3122A` manifest red. It appears on **"required" and the focus ring and
  nothing else** — never a link, a heading, a rule or a CTA fill.
- **HTTP method hues are data:** `--m-get:#0A5570` blue carbon (7.13 : 1 on `--paper-2`) ·
  `--m-post:#155F38` ledger green (6.66) · `--m-patch:#7E4E0C` ochre stamp (6.09) ·
  `--m-delete:#6F2743` plum (8.87). **DELETE is deliberately not the manifest red** — if it were, red
  would stop meaning "required". Each hue only ever composites over `--paper-2`.
- **The code plate:** `--plate:#1C2229` (15.12 : 1 against paper) · `--plate-2:#262E36` chrome ·
  `--plate-hi:#2E3A45` the sync highlight · syntax hues each measured on **both** the plate and the
  highlight: `--code-txt:#DCE3EA` 12.38 / 8.97 · `--code-dim:#98A4B0` 6.31 / 4.58 ·
  `--code-key:#7FC4E4` 8.33 / 6.04 · `--code-str:#9FD3A8` 9.43 / 6.84 · `--code-num:#E6B980` 8.87 /
  6.43 · `--code-kw:#D9A8C8` 7.93 / 5.75.
- **Type:** IBM Plex Sans + IBM Plex Mono — one superfamily, two registers, which *is* the page's
  thesis: prose and machine contract in the same voice. (Both faces also appear in
  `../martech-comparison-dossier` and `../stay-direct-booking`; the superfamily pairing as the whole
  type system is what is particular here.) Fluid `clamp()` scale topping out at `2.7rem` — this
  direction does not shout.
- **Signature CSS:**
  ```css
  /* the sync, both directions, no JS. The left-hand band is padding +
     a cancelling negative margin — NOT box-shadow, which belongs to the
     focus ring and would otherwise be replaced by this rule. */
  .sync a.ln{ --band:0px; display:inline-block;
    padding-inline-start:var(--band); margin-inline-start:calc(-1 * var(--band)); }
  .sync:has(a.pname[data-field="include"]:is(:hover,:focus-visible)) a.ln[data-field="include"]{
    background:var(--plate-hi); --band:.5rem;
  }
  .sync:has(a.ln[data-field="include"]:is(:hover,:focus-visible)) .param:has(a.pname[data-field="include"]){
    background:var(--paper-3); border-left-color:var(--ink);
  }

  /* the gutter is generated content and must never reach the clipboard */
  .line::before{ counter-increment:ln; content:counter(ln); user-select:none; }

  /* no-JS safety: the tab strip only exists when JS does */
  .tabs{ display:none; }
  html.js .tabs{ display:flex; }
  html.js .panel-label{ display:none; }   /* the per-panel heading is the no-JS affordance */

  /* the focus ring gets a companion band on the plate, where red alone is 2.32:1.
     This is (0,2,0) — the weakest selector in the sync system — so NOTHING else
     on the page may declare box-shadow on a focusable descendant of .codeblock.
     Check that with a computed style after a real Tab, not by reading. */
  .codeblock :focus-visible{ outline:2px solid var(--red); box-shadow:0 0 0 4px var(--paper); }
  ```
- **Data model:** the binding is one attribute, `data-field`, on a parameter's `<a class="pname">` and
  on every `<a class="ln">` in the samples. Add a parameter and its line, give both the same key, add
  the two `:has()` selectors, and the sync works — there is no registry to update.

## How to adapt (swap points)
1. **Repoint the parent.** Seven `devplatform-docs-shell` references (header mark, breadcrumb ×2,
   back-link, Changelog, Report an error, plus the footer sentence naming it) must become your real
   docs index; `grep -n 'devplatform-docs-shell' index.html` finds them all. Turn the "Edit this page"
   stub into a real repo link at the same time, and keep the breadcrumb honest: link the levels that
   are pages, leave the ones that are only nav groups as plain text.
2. **Brand.** Replace "Transit Events API" in `<title>`, the meta description, the header mark and
   the footer. **Web-verify the new name with its industry words and a register check before you
   commit it** (see *Brand*). Keep hosts inside `example.com` until they are real.
3. **The endpoint.** Method, path and the four hue tokens are independent: change
   `<span class="endpoint__m m-get">GET</span>` and the path, and if the endpoint takes a body,
   **relabel the third group "Body parameters"** — the page already says in prose why a `GET` has
   headers there instead, and the markup is identical. The related-endpoints table is where the other
   three method hues earn their place; keep the method spelled in text.
4. **The parameters.** Each entry is one `<div class="param" id="p-NAME">` holding a `<dt>` (name
   link, type, required/optional, and the visually-hidden `d-NAME` description) and a `<dd>`. The
   optional `<ul class="cons">` of default/constraints and the optional `<details class="child">` for
   child objects go **inside that `<dd>`, never beside it** — a `<div>` inside a `<dl>` may contain
   `<dt>` and `<dd>` and nothing else, and putting them alongside is a violation that passes every
   top-level inspection (this template shipped it 14 times before round 5; see
   `../../recipes/spec-facts-definition-list.md`). Consequence worth knowing: `.param dd` carries
   `max-width:58ch`, so the constraint list and the child disclosure now share the prose measure —
   raise it there if your constraint rows are long. Duplicate one entry and rename the key everywhere
   it appears — `id`, `data-field`, `aria-describedby`, the sample line `id`s, and the two `:has()`
   selectors.
5. **The samples.** Three languages, three `<pre>` per group. Every line is a `<span class="line">`;
   a line that binds to a parameter becomes `<a class="ln" data-field="…" href="#p-…">`. The
   **`data-copy-text` on the button is authored separately and is the only thing the clipboard sees** —
   when you edit a sample, edit both, and keep the prompt and markers out of the attribute. Adding a
   fourth language means adding a tab + panel to **both** groups and extending `LANGS` in the script.
   **Keep the payload internally consistent with the parameters you documented.** The demo sends
   `page_size=50` against a shipment of 42 events, so the response has to be a *last* page —
   `"has_more": false`, `"next_cursor": null` — and section 04 prints that comparison. A sample that
   returns `has_more: true` from a request that cannot have a next page is a bug in the docs, and on a
   page whose thesis is printed arithmetic it is the worst kind.
6. **The errors.** One row per status code, and the **recovery column is not optional** — a row whose
   recovery reads "try again later" is a row that has not been written yet. The retry column exists
   so "retryable" is never inferred from the message.
7. **The panel.** It is sticky above 1080px with `max-height:calc(100dvh - …)`. If your samples are
   long, prefer trimming them to letting the panel scroll internally: a second scroll region inside a
   sticky one is the thing readers most often lose. Below 1080px it un-sticks and falls into source
   order, which is why the source order is lede → panel → parameters.
8. **Palette.** Keep the structure: warm paper + barcode ink + hairline + **exactly one** accent, plus
   a *data* ramp for methods and a *measured* ramp for syntax. If you retune anything, re-measure it:
   ≥4.5 : 1 for every syntax hue on **both** the plate and the highlight, ≥4.5 : 1 for each method hue
   on the one ground it composites over, and re-check the focus ring on every ground — the companion
   band exists precisely because the red fails on slate. **Re-check it against the cascade too, not
   just against the grounds:** `.codeblock :focus-visible` is (0,2,0) and every selector in the sync
   system out-specifies it, so any new rule that declares `box-shadow` on a focusable element inside
   the plate silently deletes the ring. Verify by focusing an `a.ln` with a real `Tab` and reading
   `getComputedStyle(el).boxShadow` — if it is not `rgb(250, 248, 245) 0px 0px 0px 4px`, you have
   re-broken it.
9. **The honesty gates.** The footer marker stays until every value above it is real. Do not add an
   uptime figure, a "trusted by" strip or a support-tier claim to a reference page; if you print a
   rate limit or a retention period, print the arithmetic that follows from it.
10. **Keep it un-templated.** The memorable idea is *a parameter and its line in the sample lighting
    each other up, by focus, without script*. If swapping the brand would make this any API's docs,
    change the signature: bind the sync to a live "try it" panel, or make the response sample the
    primary and the parameters the annotation, or let the reader pin two languages side by side. Do
    not add scroll choreography — spending the entire motion budget on the sync is part of the
    direction.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
