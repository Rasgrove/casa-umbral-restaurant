# Template — Developer-platform documentation shell (multi-page)

**Files — three `.html` pages, and `index.html` is the ENTRY POINT:**

| file | bytes | role | pager position | canonical |
|---|---|---|---|---|
| `index.html` | 61,323 | **ENTRY POINT.** Docs home + quickstart. Owns the search surface and the version switcher. | first in the reading order &mdash; **no previous link** | itself (no `<link rel="canonical">`) |
| `guide-delivery-and-retries.html` | 56,079 | The long guide. The page the on-this-page rail and the scrollspy exist for. | mid-sequence &mdash; **prev `index.html` + next** | `https://docs.example.com/v3/guides/delivery-and-retries` (a superseded page canonicalises to its v3 equivalent) |
| `changelog.html` | 58,832 | Release notes grouped by who must act. | last in the reading order &mdash; **no next link** | itself |

Sizes reproduce with `wc -c references/templates/devplatform-docs-shell/*.html`.

**Self-contained is a per-FILE rule here, and each file was opened on its own to check it.** Every
one of the three is independently self-contained and opens straight from the filesystem:
all CSS and JS inline, all imagery inline SVG, zero build step, no CDN JS, **no asset shared between
the files**, and the only external request per file is one Google Fonts `<link>` that has a real
system fallback stack behind it. Verified: `grep -c "script src" *.html` returns 0, 0, 0; the only
`src`/`stylesheet`/`preconnect` attributes in the whole folder are the three font lines per file. The
chrome (header, sidebar, rail, pager, footer, the whole token block, the nav-tree object and the
consistency script) is **deliberately duplicated byte-for-byte across the three files** &mdash; that
is the convention, not an oversight. Do not factor it into a shared stylesheet.

**Parent page:** none is assumed &mdash; `index.html` *is* the parent of the other two, and every
inner page self-locates with a breadcrumb into it (`Delivery Queue v2 / Guides / Delivery and
retries`), a working back-link in the wordmark, and a prev/next pager carrying the real sibling
title. The four non-HTML files (`llms.txt`, `index.md`, `guide-delivery-and-retries.md`,
`changelog.md`) are **twins, not assets** &mdash; see *The companions* below.

**Vertical:** developer-platform documentation for a hosted webhook delivery and retry service. The
reader is an engineer with a half-written handler and a deadline, or an on-call engineer at 03:00.
Demo brand: **"Delivery Queue"**, fictional, and deliberately a plain description of the service
rather than a coined mark (see *Brand* &mdash; the brief's first candidate was rejected on a search).

**Aesthetic direction:** **"Reading-first technical manual"** &mdash; a **house direction, and it is
NOT one of the 24 in `../../aesthetic-directions.md`**; do not force a number onto it. The single
primary constraint is the **prose measure of 62&ndash;72ch** (`--measure:68ch`), and every other
decision is subordinate to it: the sidebar and the on-this-page rail are sized from what is left, the
code plates and tables inherit the same `max-width`, and the one accent is spent on navigation state
rather than on emphasis. From **#11 Swiss Grid Systematic** it borrows exactly three things and
nothing else: the **exposed rail** (every list of links is a hairline with a 2px left bar that
thickens into the accent when it is current), **mono metadata** (folios, dates, versions, captions),
and **index numerals** (`01`&hellip;`07` hanging in the left margin, drawn by a CSS counter). Motion
budget: **one 0.16s transition in the entire template** (the disclosure caret) and **zero
`@keyframes`** &mdash; `grep -c "@keyframes" *.html` returns 0, 0, 0.

**Explicitly NOT:**

- `../devtool-terminal` &mdash; the counterpart this template exists to invert. That is a **dark,
  mono, single-page MARKETING pitch** for a CLI whose hero is a faux terminal with a typing caret and
  a phosphor-green accent. This is a **light, three-page READING surface** where the product never
  appears, the only hero is the sentence you are trying to finish, and the accent is a desaturated
  stamp-teal spent on `aria-current`. **If your docs shell grows a scanline plate, a blinking caret,
  a fake terminal or an acid accent, it has collapsed into its counterpart** &mdash; delete the move,
  not the restraint.
- `../dataplatform-trust-centre-audit` &mdash; the other dense, quiet, table-bearing inner page. That
  one's colour carries *state* (open / conditional / not applicable) and its subject is evidence for
  a buyer. Here colour carries *navigation position*, the reader is an engineer mid-integration, and
  the tables are a retry schedule rather than a control register.
- `../payroll-pricing-ledger` &mdash; **one of the library's two other multi-page templates**
  (measured: `for d in templates/*/; do ls $d*.html | wc -l; done` &rarr; exactly three folders ship
  more than one `.html` &mdash; `careers-instrument-panel` 2, `payroll-pricing-ledger` 2, and this
  one at 3, which makes it the largest, not the first). It is the one whose `TEMPLATE.md` file table
  this one follows. That is a rate card with arithmetic; this has one arithmetic claim (the retry
  window) and is otherwise prose. `careers-instrument-panel` is the other: an index plus its detail.
- the vertical's own defaults: a purple gradient hero over the docs, a dark-by-default theme with a
  neon accent, a "Get started in 30 seconds" band, a JS-only search that renders nothing without
  JavaScript, and a sidebar built as `role="tree"`. Every one is refused here on purpose.

**Mechanisms stolen:** the *rendered HTML first, script only diffs it* discipline of
`../martech-comparison-dossier` (whose provenance ledger is real markup with a JS checker over it),
pointed at navigation instead of footnotes; the hairline-and-figures restraint of
`../payroll-pricing-ledger`; the index numerals and exposed rules of `../consultancy-swiss`.

---

## Signature move

**One inline nav tree is the single source of truth, and everything cross-page is derived from it.**

Each file carries one `<script type="application/json" id="nav-tree">` object listing **15 pages: two
at top level (`index.html`, `changelog.html`) and three collapsible groups &mdash; Guides 4,
Reference 6, Operations 3** &mdash; in reading order. (2 + 4 + 6 + 3 = 15; there are **three**
`<li class="grp">` per sidebar, not four.) The **sidebar, the breadcrumb and the prev/next pager are written as
real HTML** from that object &mdash; a no-JS reader loses nothing &mdash; and a shipped script
**diffs the markup against the object** and warns in the console when they drift.

**What that script actually does, read line by line and executed (see *What was measured* below).**
It performs exactly four checks and nothing more:

1. the sidebar's `<a>` list, compared to the tree **flattened in reading order** &mdash; count first,
   then `href` and text content, index by index;
2. that `#docs-nav` contains **exactly one** `aria-current="page"` and that its `href` equals the
   `data-page` attribute on `<html>`;
3. that the pager's `rel="prev"` / `rel="next"` links match the tree's neighbours of the current page
   by `href` *and* by title &mdash; **and that they are absent at the ends of the sequence** (it
   reports "pager has a next link but this page is at the end of the reading order" if the pager is
   ever looped);
4. that every non-fragment breadcrumb `href` is a page the tree lists.

It does **not** build any of that markup, it does **not** read `llms.txt` or the Markdown twins
(that would be a network request, and deleting them must change nothing), and it does **not** check
anchors *within* a page. When you add a page: edit the tree, then the sidebar, then the pager, then
`llms.txt` by hand &mdash; the script will catch the first three drifting apart, and **nothing checks
`llms.txt` for you.**

Two supporting mechanisms nothing else in the library has:

- **The sidebar's scroll position survives navigation.** A parser-blocking inline `<script>` sits
  immediately after `</nav>`, so it runs while the document is still being parsed, before the browser
  has painted that region: it reads `sessionStorage['dq-nav-scroll']` and assigns `scrollTop`, then
  attaches a 120 ms-debounced `scroll` listener that writes it back. Both are wrapped in `try/catch`,
  so a privacy mode that throws on `sessionStorage` costs nothing. (What was verified: the script
  runs and applies the value &mdash; paint timing itself was not instrumented.)
- **Collapsible groups are the Disclosure pattern, explicitly NOT `role="tree"`.** A
  `<button aria-expanded aria-controls>` owns its sibling `<ul id>`. A tree would hijack the arrow
  keys for a roving tabindex and forbids `aria-expanded` on leaves, which is wrong for a link list
  people navigate with Tab. The **same pre-paint script** collapses every group that does not contain
  the current page, so there is no flash of a fully-open tree. Measured tab stops inside
  `<nav aria-label="Docs">` after that pass: **5 on `index.html`, 9 on the guide, 5 on the
  changelog** &mdash; against **18** with every group open (15 links + 3 group buttons). With
  JavaScript off, every group renders open and every link is reachable; nothing is hidden behind a
  state only JS can restore.

**The on-page scrollspy sets `aria-current="location"`, never `"page"`.** `"page"` belongs to the one
sidebar link for the document you are on; using it for the current *section* is the well-known
Bootstrap-Scrollspy mistake and would leave two elements claiming to be the current page. The CSS-only
route (`scroll-target-group` / `:target-current`) is **not** used here, and both halves of that
decision are traceable to sources fetched on **2026-07-28**:

- `api.webstatus.dev/v1/features/scroll-target-group` returns `"baseline": {"status": "limited"}`,
  with `browser_implementations` listing only `chrome` 140, `chrome_android` 140 and `edge` 140 (all
  2025-09) &mdash; no Firefox, no Safari.
- The state it paints carries **no defined ARIA mapping**. CSS Overflow 5 says only *"Exactly one
  scroll marker within each scroll marker group is determined to be active at a time. Such 'active'
  scroll markers match the :target-current pseudo-class"*, and neither that spec section nor MDN's
  `:target-current` page says anything about ARIA, `aria-current`, or the accessibility tree. So
  nothing sets `aria-current` for you: adopted alone, the current-section state would be **visual
  only**, which is the 1.3.1 exposure. (What was *not* tested: how any shipping browser actually
  exposes it &mdash; this is an argument from the absence of a specified mapping, not a screen-reader
  measurement.) If you adopt it for the visual state, keep a tiny JS pass whose only job is syncing
  `aria-current`.

---

## Brand (read this before you reuse the name)

The brief proposed **"Relay Queue"**. It was **web-verified and swapped**. What the searches
returned:

- No live company or product surfaced under the exact string "Relay Queue" (searched with
  *webhooks*, *queue*, *message delivery*, *SaaS*, and against trademark indexes).
- But the **"relay" + webhook name space is crowded and live** in exactly this vertical:
  `webhookrelay.com` ("Webhook Relay"), `hookrelay.dev` ("Hook Relay"), `hookrelay.pro`,
  `relaehook.com` ("Relae"), plus `relay.link`'s own webhook docs; and the register carries several
  live RELAY marks in software classes (Relay.APP Inc., Relay Network LLC, Relayr Inc.).
- A demo brand whose distinguishing word is the same word four live competitors trade under is a
  confusion risk even without an exact-string collision, so it was dropped.

**Which of those were re-fetched, and when.** On **2026-07-28** two of the five were re-opened and
still read as claimed: `webhookrelay.com` ships under the name **Webhook Relay** with the headline
*"Forward webhooks anywhere. Never miss one."*, and `hookrelay.dev` ships as **Hook Relay** with the
headline *"Webhooks as a service"* &mdash; both webhook delivery-and-retry services, i.e. this exact
vertical. `hookrelay.pro`, `relaehook.com` and the trademark-register lines are from the original
search and were **not** re-run; treat them as a dated finding, not a current fact, and re-run the
whole check yourself before you ship any name.

The shipped name, **"Delivery Queue"**, is two generic nouns describing the thing itself &mdash; a
queue of pending deliveries. Searches for it as a company or product (including `deliveryqueue.com`)
surfaced nothing in this space. It is chosen to be **unprotectable on purpose**: many possible
concurrent users, no single owner, no coined compound.

**Do the same check yourself before shipping any name, demo or real:** search the exact string with
its industry words, look at who already trades under the distinguishing word, check a trademark
register, prefer descriptive over coined, and never a real company's name.

---

## Honesty gates (structural, do not remove)

1. **Fictional-demo marker in the footer of all three pages**, naming what is invented: every
   endpoint, header name, key, secret, id, version number, date, deadline, retry figure and release
   note.
2. **No company, certification, audit, award, uptime figure, customer count or press mention is
   asserted anywhere**, and the footer says not to add one until it can be evidenced.
3. **Every host is on the reserved `example.com` domain** (`api.`, `app.`, `docs.`, `status.`,
   `code.`), and every secret in a code block is literally
   `whsec_demo_do_not_use_this_value`.
4. **The retry schedule prints its own arithmetic.** The elapsed column is the running sum of the
   printed waits, not a separate claim &mdash; see *Derived arithmetic* below.
5. **The stale-version banner tells the truth about itself**: v2 is superseded, v3 is current, the
   schedule changed there, and the page canonicalises to its v3 equivalent rather than competing
   with it.
6. **The changelog's `Fixed` section exists so a reader can tell "we fixed it" from "you are still
   hitting it"** &mdash; and says so. No entry claims an improvement it cannot describe.

---

## The companions (`llms.txt` + three `.md` twins)

`llms.txt`, `index.md`, `guide-delivery-and-retries.md` and `changelog.md` are the
*agent-readable-markdown-twin* idea made visible: the same three pages in Markdown, plus a
machine-readable index of the whole tree in the same reading order.

**HARD RULE, and it is verified, not asserted: the HTML renders and behaves identically if all four
are deleted.** The only reference to them from any `.html` is one
`<link rel="alternate" type="text/markdown">` in `<head>`, which is never fetched during rendering
and degrades to nothing. There is no visible link to a `.md` file, no `llms.txt` link in a footer,
and no `fetch()`. Verified by moving all four out of the folder and re-running the link audit and the
three consistency checks: the only "missing" reference found per file was that one `<link>` element,
and all three pages still passed. **They are twins, not assets.**

`llms.txt` is derived from the same nav tree **by hand**, and says so in its own body. Nothing checks
it for you.

---

## What's in it

**`index.html`** &mdash; skip cluster (`#main` / `#search-dialog` / `#onthispage`) &middot; sticky
header: wordmark + back-link, `<details>` version switcher (v3 current / v2 here / v1 archived),
search control carrying a visible `<kbd>/</kbd>`, theme toggle &middot;
`<nav aria-label="Docs">` sidebar &middot; breadcrumb &middot; one `<h1>` &middot; two-sentence lede
&middot; **01 quickstart** in three steps, each with a copy-able code plate (register the endpoint,
store the signing secret, send one test event) and a *note* callout &middot; **02 pick your path**,
four routed cards &middot; **03 getting help** &middot; the **search surface**: a `<dialog>`
containing a filter input over a **20-entry page index**, which `html:not(.js)` and `html.no-dialog`
render as an ordinary in-flow block, so the header control and the skip link always land on visible
content. **Without JS the filter row itself is removed and the index is not** &mdash;
`html:not(.js) .qfilter` hides the label + `<input id="q">` + the `role="status"` count, the
`<kbd>/</kbd>` hint in the header control goes with it, and a `.q-nojs` sentence (hidden by
`html.js`) says the index below is the whole of it. All 20 entries render either way &middot;
pager (next only) &middot; *Edit this page* + *Last updated* &middot; footer.

**`guide-delivery-and-retries.html`** &mdash; same chrome, skip cluster (`#main` / `#docs-nav` /
`#onthispage`) &middot; breadcrumb &middot; **stale-version banner** with a rotated rubber-stamp
revision mark and a deep link to the same path under v3 &middot; **01** how one delivery moves
&middot; **02 the retry schedule** &mdash; a `<caption>`ed table with `scope` on all 10 header cells,
seven attempts, a running elapsed column, and a `<time datetime="PT31H12M30S">` total &middot;
**03** what counts as success (redirects, timeout, respond-first) with a *warning* callout &middot;
**04 verifying the signature** &mdash; working HMAC-SHA-256 verification in Node and Python, constant
-time compare, 300 s timestamp tolerance, plus a *breaking change* callout linking to the changelog
entry that removed the v1 scheme &middot; **05** endpoint parameters as a `<dl>` &middot; **06** the
dead-letter store &middot; full pager (prev **and** next) &middot; the on-this-page rail the
scrollspy drives.

**`changelog.html`** &mdash; same chrome &middot; **01 how this page is organised** &middot;
**02 release in focus** (`#highlight`) &mdash; deliberately **not** headed *Latest release*: the
highlighted entry is 2.8.0 (2026-05-19) while the newest release on the page is 2.8.3 (2026-07-21,
which is also the page's own *Last updated*), so the section says so in its own second paragraph and
links across to it. The focus follows **who must act**, never the date; relabelling it by date is the
one edit that would make the page contradict itself again. It is the one highlighted entry, and
**the only one with a drawing**: a
32-primitive inline-SVG attempt timeline captioned *not drawn to scale*, with the whole retry window
in the figure's `aria-label` &middot; then the four groups, **by who must act**: **03 Breaking**
(migration note on every entry, plus a cross-reference up to 2.8.0 rather than a duplicated id),
**04 Action required** (each with a date), **05 Behind a flag**, **06 Fixed** &middot; **07 older
releases** &middot; 9 `<article id>` entries, each with a real `<time datetime>`, an Added/Changed/
Removed chip that **spells its own word**, and a **permalink that is a real `<a href="#id">` first**
&mdash; the clipboard write is a JS upgrade that does not `preventDefault`, so the link works
identically when the clipboard call is refused, with the outcome announced in a
`role="status"` region. **No per-entry JSON-LD:** the page is one document. Pager has prev and
**no next**.

---

## Craft floor (already met)

Exactly one `<h1>` per file &middot; landmarks (`header` / `nav` / `main` / `footer`), `<section
aria-labelledby>` throughout &middot; **every `<nav>` carries a unique `aria-label`** &mdash; five per
page: *Documentation versions*, *Docs*, *Breadcrumb*, *Docs pages*, *On this page* (measured; no
duplicates) &middot; **no heading-level skips on any page, measured document-wide** &mdash; but the
sequences printed here are **scoped to `<main>`** (`main h1, main h2, …`), which is the reading
spine: `1,2,3,3,3,2,2,2` / `1,2,2,2,2,3,3,2,2` / `1,2,2,3,2,3,2,3,3,2,3,3,2,3,3,3,2` (8 / 9 / 17
headings). **Run the same query unscoped and you get 13 / 14 / 22, each starting `2,1,…`**, because
the sidebar's *Documentation* `<h2>` precedes the `<h1>` in source order. That is not a skip
(2&rarr;1 is a step *up*), and the unscoped sequences were checked for skips as well: **none on any
of the three** &middot; the one table has a `<caption>`
and `scope` on 10 of 10 header cells &middot; skip-link cluster is first in the DOM, one link per
distinct target, never two to one &middot; `:focus-visible` is a 2px accent outline at 2px offset,
recomputed against **every ground it can land on in both themes** (below), **and checked against
every rule that could out-specify it**: only two can, and both live inside `forced-colors: active`
&mdash; `.side a[aria-current="page"]` and `.rail a[aria-current="location"]` are (0,2,1) against
`:focus-visible`'s (0,1,0), so focusing the current link would have changed nothing on screen in
High Contrast. A (0,3,1) `…[aria-current]:focus-visible{outline:3px solid Highlight;
outline-offset:2px}` pair is declared **after** them in all three files, so focus wins there too.
(The only other `outline` declaration in the folder is `.stamp`, on a `<p>` with no `tabindex` and
no interactive role &mdash; it can never take focus) &middot;
`prefers-reduced-motion` with a real per-effect fallback rather than a blanket reset: smooth
scrolling is only ever declared inside `(prefers-reduced-motion: no-preference)`, and the disclosure
caret keeps its *rotation* under `reduce` and merely stops tweening, so state is never carried by
motion &middot; `forced-colors: active` block: `aria-current` in the sidebar and the rail keep a
`CanvasText` outline when the OS drops their tint, and both are also marked by weight, a solid left
bar, a drawn caret and (for the page link) visually-hidden words &mdash; **plus the `Highlight`
focus pair described above, because those two `CanvasText` rules otherwise swallowed the focus ring**
&middot; `prefers-color-scheme` plus
an attribute override that wins in **both** directions (`:root[data-theme="light"]` beats the
media-query `:root` on specificity, which a media query cannot add to) &middot; theme choice restored
before first paint by an inline `<head>` script &middot; hit targets &ge;2.2rem on every header
control &middot; `tabular-nums` on table cells and release metadata &middot; the SVG figure carries
`role="img"` with a description of the *drawing*; the wordmark and the search glyph are
`aria-hidden="true"` &middot; favicon is an inline data-URI SVG &middot; `noindex` on all three demo
pages.

**No-JS safety, per file &mdash; the whole list, at every breakpoint.** With JavaScript off: the
sidebar is a plain visible block with every group open, the search surface renders as an in-flow
block with all 20 index entries, the code plates are selectable text, and the pager, breadcrumb,
version switcher (`<details>`) and every link work.

**The rule: a control JS alone can operate is REMOVED, never left dead.** There are two safe
spellings and both are used; nothing anywhere is hidden by default and restored only by JS.

*Removed when JS is absent* (`html:not(.js) … {display:none}`):

| file | selectors |
|---|---|
| `index.html` | `.themebtn` &middot; `.copy` &middot; `.dlg-close` &middot; `.qfilter` (label + `#q` + its `role="status"` count) &middot; `.searchbtn kbd` (a `/` shortcut only JS binds) &middot; `.q-js` (the sentence describing the filter) |
| `guide-delivery-and-retries.html` | `.themebtn` &middot; `.copy` |
| `changelog.html` | `.themebtn` &mdash; and **that is the whole list**: this page ships no copy button (`grep -c 'class="copy"' changelog.html` = 1, and that hit is the comment saying so), so the three `.copy` rules that used to sit here, including their `html:not(.js)` gate, were **deleted** rather than carried as dead chrome |

*Hidden by JS once it is running* (`html.js … {display:none}`): `.q-nojs`, the sentence that tells a
no-JS reader the printed index is the whole of it.

**`.navtoggle` was the one JS-only control the two tables above did not cover, and it is now gated
too &mdash; this is the round-5 fix.** It is spelled the other way round because it also has a
breakpoint: its base rule is `display:none` at **every** width, and the only thing that brings it
back is **`html.js .navtoggle{display:inline-flex…}`** inside `@media (max-width:900px)`, sitting a
few lines above the `html.js .side` panel rule it exists to operate. Previously the restore was ungated, so a no-JS
reader below 900px got a *Docs menu* button that did nothing and reported `aria-expanded="false"`
next to a fully visible `#docs-nav` &mdash; a dead control **and** a false ARIA state. Resolved from
the parsed stylesheet at four combinations (selector matching by `Element.matches`, ordering by
specificity then source order): at 375px with JS off, `.navtoggle` &rarr; `.navtoggle{display:none}`
and `#docs-nav` &rarr; `.side{position:static}` (plain in-flow list); at 375px with JS on,
`html.js .navtoggle{display:inline-flex}` and `html.js .side{position:fixed}`. Same result on all
three files.

> **Baseline note &mdash; every row below was fetched from `api.webstatus.dev/v1/features/<id>` on
> 2026-07-28, and the `status` string quoted is the one the API returned.** These are dated readings,
> not a support matrix: re-fetch before you launch.
>
> | feature (used at) | `baseline.status` | notes from the same response |
> |---|---|---|
> | `text-wrap-balance` (`h1,h2,h3,h4`) | `"newly"` | `low_date` 2024-05-13 (Safari 17.5 closed it) |
> | `text-wrap-pretty` (`p,li`) | `"limited"` | Chrome 117 (2023-09), Safari 26 (2025-09); **no Firefox entry** |
> | `dialog` (the search surface) | `"widely"` | `low_date` 2022-03-14, `high_date` 2024-09-14 |
> | `inert` (the off-canvas panel) | `"widely"` | `low_date` 2023-04-11 |
> | `viewport-unit-variants` (`100dvh`) | `"widely"` | `low_date` 2022-12-05, `high_date` 2025-06-05 |
> | `overscroll-behavior` (sidebar + dialog body) | `"limited"` | **corrected this round** &mdash; the entry now tracks the css-overscroll-1 definition: Chrome/Edge 144 (2026-01), Firefox 150 (2026-04), **no Safari entry**. It was previously asserted here as "widely available", which the response does not support |
> | `scroll-target-group` / `:target-current` | `"limited"` | Chrome/Edge 140 only &mdash; deliberately **not** used; see *Signature move* |
>
> Nothing load-bearing rides on the two `"limited"` rows that are used: `text-wrap: pretty` degrades
> to ordinary wrapping, and `overscroll-behavior: contain` only stops scroll chaining out of the
> sidebar and the dialog body &mdash; without it both still scroll, the page behind just scrolls on
> too. The dialog is *additionally* guarded at runtime rather than on the Baseline reading alone
> (`if (dlg && !dlg.showModal)` adds `html.no-dialog`, which re-renders the search surface in flow);
> that branch was exercised, not assumed &mdash; jsdom 29.1.1 has no `showModal`, and the harness
> observed `html` end up as `class="js no-dialog"` on `index.html` and as plain `class="js"` on the
> two pages that carry no dialog.

---

## Contrast, measured

Computed with the WCAG relative-luminance formula from **composited** colours (the accent tint is
pasted as a solid hex, never left as `rgba()`), for **both** token sets. Grounds a focus ring or body
text can land on: `--paper`, `--paper-2`, `--plate` (code), `--accent-soft` (the current sidebar
link).

| pair | on paper | on paper-2 | on plate | on accent-soft |
|---|---|---|---|---|
| **light** `--ink` #15181A | 16.59 | 15.25 | 15.09 | 14.62 |
| light `--ink-2` #454B4E | 8.24 | 7.58 | 7.50 | 7.26 |
| light `--ink-3` #5F686B (mono metadata) | 5.31 | 4.88 | 4.83 | 4.68 |
| light `--accent` #1C5566 (links, `aria-current`, **the focus ring**) | 7.69 | 7.07 | 6.99 | 6.78 |
| light `--add` / `--chg` / `--rem` | 5.98 / 6.23 / 7.62 | 5.50 / 5.73 / 7.01 | 5.44 / 5.67 / 6.93 | &mdash; |
| **dark** `--ink` #E7EAE6 | 14.87 | 13.70 | 12.95 | 11.59 |
| dark `--ink-2` #B2BAB9 | 9.12 | 8.41 | 7.94 | 7.11 |
| dark `--ink-3` #8E9799 | 6.04 | 5.57 | 5.26 | 4.71 |
| dark `--accent` #82C6D6 | 9.45 | 8.71 | 8.23 | 7.36 |
| dark `--add` / `--chg` / `--rem` | 9.04 / 9.26 / 8.44 | 8.33 / 8.54 / 7.78 | 7.87 / 8.07 / 7.35 | &mdash; |

Every text pair clears AA for normal text in both themes; the focus ring clears the 3:1 non-text
floor on every ground by a wide margin.

**`--fill` / `--fill-ink` are declared in all three token sets and CONSUMED BY NOTHING** &mdash;
`grep -c "var(--fill)" *.html` returns **1, 1, 1** — and the single hit in each file is the comment that documents the absence. (Worth internalising: *documenting an absence with a grep creates the match.* If you print a command to prove something is missing, the printing makes it present.) There is no filled button in this template, and
the shipped comment that used to describe one ("the one filled button") was a claim about markup that
does not exist; it now says *reserved and unconsumed* in all three files. The pair is kept for one
reason: so an adapter who adds a filled button starts from a measured couple &mdash; `--fill-ink` on
`--fill` is **16.59:1** light / **14.87:1** dark &mdash; and from the warning in the next paragraph.
Delete both lines from all three files if you are never adding one.

**The one place the ring would fail, and why it cannot land there.** `--accent` against the ink-filled
`--fill` surface is **2.16:1** in light and **1.57:1** in dark. Today the ring cannot land there at
all, because nothing paints `--fill`; the moment you add that button, `outline-offset:2px` is what
keeps the whole 2px ring outside the element, on `--paper`, where it measures 7.69 (light) / 9.45
(dark). Keep the offset.

`--rule` and `--rule-2` are **decorative hairlines only** &mdash; **1.22:1 / 1.56:1 in light,
1.37:1 / 1.79:1 in dark** (the earlier text printed the light pair without saying so) &mdash; and are
never a control's sole boundary: every interactive border (version switcher, copy button, theme
button, skip links) uses `--ink-3`, which is 5.31:1 on paper in light and 6.04:1 in dark, so it
clears the 3:1 UI floor in both.

---

## Derived arithmetic (recomputed from the endpoints printed on the page)

- **The retry window.** The six printed waits are 30 s, 2 min, 10 min, 1 h, 6 h, 24 h. In seconds:
  30 + 120 + 600 + 3600 + 21600 + 86400 = **112,350 s = 31 h 12 min 30 s**, which is exactly the last
  cell of the elapsed column and exactly the `<time datetime="PT31H12M30S">` in the prose. Every
  intermediate cell is the running sum (150 s = 2 min 30 s; 750 s = 12 min 30 s; 4,350 s = 1 h 12 min
  30 s; 25,950 s = 7 h 12 min 30 s). **Seven attempts, six retries** &mdash; the row count and the
  wait count agree.
- **"Twenty-one days after 2.7.2."** Both endpoints are printed in the same paragraph: 2026-04-28 and
  2026-05-19. April has 30 days, so 28 April + 2 = 30 April, + 19 = 19 May: **21 days**. Encoded as
  `datetime="P21D"`, in days &mdash; **not** as a week form, which the HTML duration syntax does not
  provide.
- **"Twelve months."** Both endpoints are printed in the same sentence: v3 became current
  2026-06-02, v2 security fixes end 2027-06-02. Same day and month, one year apart.
- No countdown, no "N days left", and no interval anywhere is measured from the day the template was
  built &mdash; that is what makes a docs page rot.

---

## Design tokens

- **Material spine:** a duplicated engineering handbook on cool stock, with rubber-stamp revision
  marks. Greys that came from toner; one ink that came from a stamp pad. Re-derive the ramp in OKLCH
  from that image rather than copying these hexes.
- **Light (the designed state):** `--paper:#F6F7F4` cool bone (explicitly **not** the banned
  `#F4F1EA` cream) &middot; `--paper-2:#ECEEE8` sunken &middot; `--plate:#EAEDE7` code ground &middot;
  `--ink:#15181A` &middot; `--ink-2:#454B4E` &middot; `--ink-3:#5F686B` mono metadata and every UI
  boundary &middot; `--rule:#DFE2DD` / `--rule-2:#C4C9C2` decorative hairlines &middot;
  **ONE accent `--accent:#1C5566`** (stamp/blueprint teal-blue) with `--accent-2:#16414F` for hover
  and `--accent-soft:#E2EAEC` as a solid composite.
- **Dark: a REAL second token set**, re-derived, not a filter and not an invert:
  `--paper:#131719` &middot; `--paper-2:#1A1F22` &middot; `--plate:#1E2427` &middot; `--ink:#E7EAE6`
  &middot; `--ink-2:#B2BAB9` &middot; `--ink-3:#8E9799` &middot; `--rule:#2B3134` /
  `--rule-2:#3C4347` &middot; `--accent:#82C6D6` / `--accent-2:#A5DAE6` / `--accent-soft:#1E2E33`.
- **Three status hues, used strictly AS DATA** and never as the sole carrier &mdash; every chip
  spells its own word: added `#256B45` / `#74C994`, changed `#7A550C` / `#DDB463`, removed
  `#8C2F2F` / `#EE9C95`. If one of them appears on something that is not a change to the reader's
  system, the palette has stopped meaning anything.
- **Forbidden in this direction** (grep before you ship): `#F4F1EA` + high-contrast serif +
  terracotta; graphite `#1a1a1a` + amber `#f59e0b`; near-black + a single acid accent (that is
  `../devtool-terminal`'s, and it is the counterpart); AI-purple, violet-to-cyan, `slate-900` +
  `indigo-500`. `grep -in "F4F1EA\|#1a1a1a\|f59e0b\|#0f172a\|#6366f1" *.html` returns nothing.
- **Type &mdash; one superfamily in three voices, which is the material spine made typographic.**
  **IBM Plex Serif** carries the *prose* (a serif ships only with a written justification: this one is
  a long-read manual, the family was drawn as a technical-documentation type system, and using its
  serif for argument / its sans for chrome / its mono for data keeps one voice instead of three
  unrelated families); **IBM Plex Sans** carries all chrome, headings, tables and UI; **IBM Plex
  Mono** carries folios, index numerals, dates, versions, captions and code. Fallbacks:
  `Georgia, "Times New Roman", serif` &middot; `system-ui, "Segoe UI", Arial` &middot;
  `ui-monospace, "SF Mono", Consolas`.
- **Signature CSS &mdash; the measure is the layout, and the numerals hang off it:**

  ```css
  :root{ --measure:68ch; --side:19rem; --rail:15rem; --headerh:3.5rem; }
  .shell{ display:grid; grid-template-columns:var(--side) minmax(0,1fr) var(--rail);
          max-width:96rem; margin:0 auto; }
  .prose{ counter-reset:sec }
  .prose>section{ max-width:var(--measure) }
  .prose>section>h2{ counter-increment:sec; border-top:1px solid var(--rule); position:relative }
  .prose>section>h2::before{
    content:counter(sec,decimal-leading-zero);
    font-family:var(--mono); font-size:.72rem; color:var(--ink-3);
    position:absolute; left:-3.2rem; top:1.75rem;      /* hangs in the margin */
  }
  @media (max-width:640px){                              /* no margin left to hang in */
    .prose>section>h2::before{ position:static; display:block; margin-bottom:.3rem }
  }
  ```

---

## Responsive

`1180px` retunes the two rail widths &middot; `1024px` drops the on-this-page rail out of its track
and renders it **in flow, in DOM order, two columns, fully tabbable** (it is never hidden, and it is
never moved above `<main>` by `order:` &mdash; that would break focus order) &middot; `900px`
collapses to a single column and turns the sidebar into an off-canvas panel &middot; `640px` drops to
16px body text, single-column pager, and unhangs the index numerals &middot; `420px` drops the
wordmark's mono suffix.

**The off-canvas sidebar (&le;900px).** The toggle carries `aria-expanded` + `aria-controls`; opening
moves focus to the panel's first link, `Escape` and the scrim close it, focus returns to the toggle,
and Tab is trapped inside while it is open. When closed, the script sets **both `hidden` and
`inert`** on the panel, so its links are not tabbable behind the page. **The CSS that turns it into a
panel is gated on `html.js`, and as of round 5 so is the toggle that operates it**
(`html.js .navtoggle{display:inline-flex…}`, sitting three lines above `html.js .side`) &mdash; with
JavaScript off, the same breakpoint leaves a plain, visible, in-flow list and **no button beside
it**. The `Skip to docs navigation` link is intercepted below 900px so it opens the panel instead of
landing on a collapsed one.

Structural check on 375px (this was **not** measured in a layout engine, so treat it as a structural
argument, not a measurement): the grid is single-column below 900px; the one table sits in an
`overflow-x:auto` wrapper; every `<pre>` scrolls inside itself; the figure is `width:100%; height:auto`
under a global `svg{max-width:100%}`; inline `<code>` carries `word-break:break-word`; and the header
is a wrapping flex row whose two long labels become visually-hidden rather than removed, so their
accessible names survive.

---

## What was measured, and how (the self-sweep record)

Everything below was **run**, not asserted. Commands assume the template folder as cwd. Re-run on
2026-07-28 after the round-5 edits, so the counts below are the counts of the files as shipped.

**What the harness supplies, stated first so no row can be read as "a browser did it".** jsdom
29.1.1 ships **no `window.matchMedia`** and **no `IntersectionObserver`**, so both are stubbed in
`beforeParse` (the `matchMedia` stub answers `max-width` queries from a width the harness sets; the
`IntersectionObserver` stub is inert, so the **scrollspy paint was not exercised** — only that it
constructs and does not throw). `sessionStorage` needs a real `url:` or jsdom throws on an opaque
origin. Everything else — `<dialog>`, `classList`, `inert` attributes, the selector engine — is
jsdom's own. jsdom has **no layout**: nothing below is a rendered measurement, and the two
resolution rows say how they were computed instead.

| check | command | result |
|---|---|---|
| the shipped nav checker actually runs and passes | executed all three files in jsdom 29.1.1 with `runScripts:'dangerously'`, console captured (stubs as above) | `[nav-tree] OK — sidebar, aria-current, pager and breadcrumb agree with the tree` on **each of the three pages**; no uncaught errors. `html` ends as `class="js no-dialog"` on `index.html` (jsdom has no `showModal`, so the runtime guard fires) and `class="js"` on the other two |
| the sessionStorage scroll restore actually restores | seeded `sessionStorage['dq-nav-scroll']='742'` from a script injected **before** `<nav>` is parsed, then read `#docs-nav.scrollTop` | **742** on all three files. Separately, `sessionStorage` was redefined to **throw** on access: the page still logged `[nav-tree] OK`, so the `try/catch` is exercised, not assumed. Paint timing is still **not** instrumented (see the note below) |
| the checker's four claims are the four it makes | read line by line **and exercised on five deliberately broken copies** mutated in memory (never written to the shipped files): (a) a `next` link added to the changelog, i.e. a looped pager; (b) the guide's `prev` link deleted; (c) one sidebar link retitled; (d) the pager pointed at a page the tree does not list; (e) a second `aria-current="page"` added. **Each mutation asserts that it actually changed the source before the page is run** — the first attempt at (a) targeted a `<div class="pager">` that does not exist, applied nothing, and would have "passed" by testing the unmodified file | each mutation produced exactly one warning, and the right one &mdash; *"pager has a next link but this page is at the end of the reading order"*, *"pager is missing its prev link ("Introduction and quickstart")"*, *"sidebar link 4 text "Idempotency" != tree "Idempotency and replays""*, *"pager next href "guide-signing.html" != tree "guide-delivery-and-retries.html""*, *"expected 1 aria-current="page" in the sidebar, found 2"*. The unmodified control still logged OK. It reads no other file |
| pager is nulled, never looped | `grep -o 'rel="prev"\|rel="next"' index.html guide-delivery-and-retries.html changelog.html` | index: `next` only &middot; guide: `prev` **and** `next` &middot; changelog: `prev` only |
| sidebar tab stops after the collapse pass | counted `a`/`button` in `#docs-nav` with no `[hidden]` ancestor, post-script | **5 / 9 / 5**; 18 with all groups open |
| one `<h1>`, unique nav labels, heading skips, duplicate ids, dead in-page anchors | jsdom audit over all three files, headings queried **both** document-wide and `<main>`-scoped | **0 failures**; exactly **1** `<h1>` per file; 5 uniquely-labelled navs per page; 0 duplicate ids; 0 dead `#` anchors. Headings: `<main>` 8 / 9 / 17, document-wide 13 / 14 / 22, **no skips in either scope** |
| **sibling links resolve, per FILE** | every `href` matching `^[a-z0-9-]+\.html(#…)?$` opened against the real file on disk, and each fragment looked up in **that** file's DOM | **0 broken**. `index.html` &rarr; 14 distinct sibling targets (5 into `changelog.html`, 5 into the guide, 4 self); guide &rarr; 5; changelog &rarr; 7. Every fragment exists in the file it names |
| CSS parses | `css-tree` parse of each inline `<style>` with `onParseError` | **0 parse errors** (**192 / 173 / 170** rules, **753 / 686 / 664** declarations — index gained the JS-gate rules, changelog lost the three dead `.copy` rules). Lexer-level declaration matching was also run: **0** rejected of 464 / 425 / 407 matchable declarations (289 / 261 / 257 containing `var()` or defining a custom property are unmatchable by that lexer and were **excluded, not ignored**) |
| hidden content | grepped every `display:none`, `opacity:0`, `visibility:hidden`, `pointer-events:none`, off-screen `top`, **inside media queries too**, then named the restorer for each | every hidden thing and its restorer: the six `html:not(.js)` controls on `index.html` / two on the guide / one on the changelog (full table under *No-JS safety*), all restored by the **absence** of a class JS adds; `html.js .q-nojs`, restored by JS being off; `.navtoggle`, `display:none` at every width and restored **only** by `html.js .navtoggle` inside the 900px block — **this was the round-5 bug: the restore used to be ungated**; skip links restored by `:focus-visible`; `::-webkit-details-marker` replaced by a drawn caret; `.mark .m-sub` at 420px is decorative type, not a name; `.vh` is deliberate SR-only text. **Two `display:none` rules in media queries were rewritten to visually-hidden** in an earlier sweep, because they were removing the words *Version* and *Search* from two controls' accessible names |
| cascade, resolved rather than eyeballed | all rules parsed with `css-tree`, filtered by media condition, matched with jsdom's `Element.matches`, ordered by specificity then source order, winning declaration printed — at **1400px and 375px × JS on and off** (12 combinations per file). **This is a computed cascade, not a rendered one:** jsdom's `getComputedStyle` evaluates media queries against a fixed 1024px viewport that `innerWidth` does not move, so it cannot answer at 375px | 375px **JS off** &rarr; `.navtoggle{display:none}` and `.side{position:static}`; 375px **JS on** &rarr; `html.js .navtoggle{display:inline-flex}` and `html.js .side{position:fixed}`; identical on all three files. Also: `.side a[aria-current="page"]` (0,2,1) is declared **after** `.side a:hover` (0,2,1), so current beats hover; the twisty's open state (0,3,1) beats its base (0,2,1) |
| `:focus-visible` against everything that could out-specify it | enumerated **every** `outline` declaration in the folder and compared specificity + source order | three exist. `:focus-visible` (0,1,0) global; `.stamp` (0,1,0) on a non-focusable `<p>`; and, inside `forced-colors: active`, `.side a[aria-current="page"]` / `.rail a[aria-current="location"]` at (0,2,1) — **which out-specified the focus ring and silently removed the focus indicator from those two links in High Contrast.** Fixed this round: a (0,3,1) `…:focus-visible{outline:3px solid Highlight;outline-offset:2px}` pair declared after them, in all three files |
| animations | `grep -c "@keyframes" *.html` &middot; `grep -n "transition:" *.html` | **0 keyframes**; exactly **one** transition declared (the caret) plus its `reduce` counterpart. Nothing can be defeated by a running animation. A `.copy{transition:none}` line that pretended to be a reduced-motion fallback for a transition that was never declared **was deleted** during this sweep |
| tokens declared but never consumed | `grep -c "var(--fill)" *.html` &middot; `grep -c "var(--fill-ink)" *.html` | **1, 1, 1** and **0, 0, 0** — the `--fill` hits are the comments documenting the absence (see above: printing a grep to prove something is missing makes it present). `--fill` / `--fill-ink` are reserved and unconsumed |
| contrast | recomputed **every** pair in both themes from composited hexes with the WCAG relative-luminance formula | every figure in the table above reproduces to 2 dp. Also recomputed: `--fill-ink` on `--fill` **16.59 / 14.87**; `--accent` on `--fill` **2.16 / 1.57** (unreachable — nothing paints `--fill`, and `outline-offset` would keep the ring off it anyway); `--rule` **1.22 light / 1.37 dark**, `--rule-2` **1.56 / 1.79** — the prose used to print the light pair without saying which theme |
| derived arithmetic | recomputed from the two endpoints printed on the page in each case, by addition | the six printed waits (30 s, 2 min, 10 min, 1 h, 6 h, 24 h) sum to **112,350 s = 31 h 12 min 30 s**; the running sums are `0 s, 30 s, 2 min 30 s, 12 min 30 s, 1 h 12 min 30 s, 7 h 12 min 30 s, 31 h 12 min 30 s`, **cell for cell the elapsed column**; `PT31H12M30S` = 112,350 s exactly &middot; 2026-04-28 &rarr; 2026-05-19 = **21 days** &middot; 2026-06-02 &rarr; 2027-06-02 = 365 days, same day and month one year apart = **twelve months** |
| `<time datetime>` conformance | validated every value against the HTML *valid duration string* production, **fetched** from `html.spec.whatwg.org/multipage/common-microsyntaxes.html` on 2026-07-28 | **21** values (one more than before — the changelog's new "this is not the newest release" sentence carries a `<time datetime="2026-07-21">`); all conform. Durations are `PT31H12M30S` and `P21D`. **Correction:** this row used to say the HTML duration syntax "does not provide" a week form. The spec does — its *duration time component* list includes *"U+0057 LATIN CAPITAL LETTER W character / U+0077 LATIN SMALL LETTER W character — Weeks. The scale is 604800."* What is true is narrower: the **`P…` production** has only D, H, M, S subcomponents, so `P3W` is not available *there*, and days were chosen because both endpoints are dates. Months and years are excluded outright — *"a duration as defined in this specification cannot include months (or years, which are equivalent to twelve months)"* |
| twins are deletable | copied the three `.html` alone into an empty directory, ran all three checkers there, and enumerated every non-`http` `.md`/`.txt` reference in each DOM | the only local companion reference per file is the one `<link rel="alternate">` (pointing at a file that is now absent); **all three still logged `[nav-tree] OK`**. No `fetch(` or `XMLHttpRequest` appears in any of the three |
| self-contained, **per FILE** | each `.html` opened and parsed **on its own**, with the other two and the four companions absent from the directory: `grep -c "script src" *.html`, every absolute `src`/`href` enumerated, `<img>` counted | **0, 0, 0** external scripts &middot; **0, 0, 0** `<img>` elements &middot; the only absolute URLs in any of the three are `fonts.googleapis.com` + `fonts.gstatic.com` (the preconnect pair and the one stylesheet), and no other host appears &middot; every page still logged `[nav-tree] OK` with nothing else in the folder &mdash; **no asset is shared between the three files** |
| banned palettes | `grep -in "F4F1EA\|#1a1a1a\|f59e0b\|#0f172a\|#6366f1" *.html` | no hits |
| Baseline / third-party claims | every feature fetched from `api.webstatus.dev/v1/features/<id>`; the duration production from `html.spec.whatwg.org`; `:target-current` from `drafts.csswg.org/css-overflow-5` and MDN; two brand-namespace domains re-opened | see the Baseline table, the `<time>` row and *Brand*. **One claim was withdrawn:** `overscroll-behavior` was asserted here as "widely available"; the response says `"limited"`, so the note now quotes the status and explains why nothing load-bearing rides on it |
| structural counts | `grep -c '"h":"' *.html` &middot; `grep -c '<section id=' *.html` &middot; `grep -c '<article class="rel"' changelog.html` &middot; jsdom counts for the rest | **15** tree pages per file, identical trees, walked as **2 top-level + 3 groups (4 / 6 / 3)** &mdash; the prose used to say "four groups" &middot; **3 / 6 / 7** `<section id=` &middot; **9** release entries &middot; **20** `#qlist>li`, and the printed count reads "20 of 20 entries" &middot; **10 of 10** table `<th>` carry `scope`, with a `<caption>` &middot; the changelog figure is `role="img"` over **32** SVG primitives |

Not verified, and deliberately reported as such:

- **Paint timing** for the sessionStorage restore. The script was confirmed to run and to assign
  `scrollTop` (**742** from a seeded value, all three files); the *frame* it lands in was not
  instrumented, because jsdom does not paint.
- **Layout at any width.** jsdom has no layout engine and no browser was reachable from this
  environment, so the 375px section below is a structural argument and the cascade rows above are
  computed resolutions, not renderings. Nobody has *looked* at these three pages this round.
- **The scrollspy's painting.** `IntersectionObserver` is a no-op stub in the harness, so the
  `aria-current="location"` pass was never triggered; only its construction path ran.
- **Screen-reader behaviour** anywhere, including the `role="status"` regions and the `forced-colors`
  block, which was reasoned about from specificity, not observed in High Contrast.

---

## How to adapt (swap points)

1. **Rewrite the nav tree first.** It is the one object the sidebar, the breadcrumb, the pager and
   `llms.txt` all follow. Change it in **every** `.html` file &mdash; they are independent copies by
   design &mdash; then update the sidebar markup, the pager, and `llms.txt`. Load a page and read the
   console: `[nav-tree] OK` means the first three agree.
2. **Decide the reading order before the sidebar.** The pager is linear across the *whole* tree, so
   the first page must have no prev and the last no next. Never loop it.
3. **Swap the brand.** Search the exact string with its industry words, prefer descriptive over
   coined, and re-read *Brand* above &mdash; "Delivery Queue" is a placeholder that must not ship.
4. **Rewrite every line of copy.** The retry schedule, the parameters, the signature scheme and all
   nine releases are invented and must be replaced with your real behaviour. If your schedule is
   different, recompute the elapsed column and the `PT…` duration from your own waits, by addition.
5. **Retune the palette in OKLCH from your own material spine** &mdash; keep the shape (cool ground,
   near-black ink, two hairlines, ONE accent for navigation state, three data hues), replace the
   hues, and recompute the table under *Contrast, measured* against **both** themes, including the
   code plate and every ground the focus ring can land on.
6. **Keep the measure the constraint.** If you widen `--measure` past ~72ch you have left this
   direction; the sidebar and rail widths exist to protect it, not the other way round.
7. **Add pages as files, not as sections.** A fourth page means: a new tree entry, a new sidebar
   `<li>`, its own full copy of the chrome, the two neighbouring pagers updated, and a new
   `llms.txt` line.
8. **Keep the twins or delete them cleanly.** If you drop the Markdown twins, delete the four files
   *and* the three `<link rel="alternate">` lines. Nothing else references them.
9. **Do not add a second signature.** One accent, one transition, one drawing on the changelog, no
   keyframes. If the docs shell grows a terminal, a caret or a glow, it has become
   `../devtool-terminal` with a sidebar bolted on.
10. **Every control you add must pick a side of the JS line, and the CSS must say which.** A control
    JS alone can operate is `html:not(.js) …{display:none}` (removed when JS is off); a message that
    is only true when JS is off is `html.js …{display:none}` (hidden once JS runs). Never leave the
    third case: a control painted for everyone that only works for some. That is the bug this
    template shipped with `.navtoggle` &mdash; and note it was hiding **inside a media query**, so
    check the breakpoint blocks, not just the top of the stylesheet. Re-derive the whole set with
    `grep -n "html:not(\.js)\|html\.js " *.html` and reconcile it against the table under
    *No-JS safety* before you ship.
11. **Re-run the sweep on your copy**, not on this one: the checker in the console, the contrast
    recompute, the arithmetic recompute from your own printed endpoints, the twin-deletion test, and
    the cascade resolution at 375px with JS off &mdash; that last one is what catches a restore rule
    hiding inside a breakpoint.

Do not ship the demo brand — clone-and-adapt, never paste as-is.
