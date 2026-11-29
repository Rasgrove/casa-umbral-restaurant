# Recipe — Credibility strip without logos: clients, partners, sponsors and stockists as set type

**What this builds:** one complete, copy-paste-runnable credibility band — a real `<ul>` of client / partner / sponsor / stockist names **set as type**, distributed on a minimum-column grid whose hairline separators are drawn by a **collapsed-rule lattice** that needs no `:first-child`, no `:last-child` and no `:nth-child` exception at any wrap point or column count; plus a rule-separated inline run, a two-line stacked treatment for long institutional names, and a tiering pattern where the tier is carried by **type size, grid span and a heading with the tier's name in it** — never by colour or position alone. Zero JS, zero images, native CSS throughout. **When to use:** any "clients", "partners", "sponsors", "stockists", "as seen in", "backed by" band. **When *not* to use:** you have real permissioned logo files and a real image pipeline — then this is the wrong shape, and you want a proper `<img>` grid with per-mark alt text.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap copy, name count, colours and the column minimum for the brief.

> **Cross-links (read alongside):** the ledger row that ranked this is [`component-patterns.md` → *Duplication ledger — the recipe queue*](../component-patterns.md#duplication-ledger--the-recipe-queue) — its **Logo strip / "trusted by"** row read **2 → "none — do not build"** until this recipe re-measured it at **9 / 61** (§0). The looping variant is [`marquee-ticker.md`](./marquee-ticker.md) — **§2** is the canonical zero-JS track, **§4** is the reduced-motion end state ("a wrapped strip, not a frozen track"), **§5** is the clone `aria-hidden` + `inert` contract, **§8 gotcha 3** is `overflow: clip` vs `hidden`. Do not re-cut the loop here; §6 below decides *whether* to loop and hands off. The "a rail is only safe on a track that cannot wrap" law is [`process-step-sequence.md`](./process-step-sequence.md) **§3**, and §4 below is its generalisation to a track that *does* wrap; the `.js`-gated reveal contract, if you add one, is that file's **§5** — copy it, don't re-derive it. The `aria-label`-on-a-generic finding that §2 leans on was measured for star ratings in [`testimonial-quote-block.md`](./testimonial-quote-block.md) **§2**. Tracking, `text-wrap: balance` and `font-variant-numeric` come from [`typography-and-layout.md`](../typography-and-layout.md) → *Mechanical precision (what separates "good font" from "award")*. The full a11y / CWV gate is [`craft-and-performance.md`](../craft-and-performance.md) **"Pre-ship checklist"**; §10 points at it, it does not replace it.

---

## 0. Why this recipe exists — a ledger correction, measured

The ledger's **Logo strip / "trusted by"** row read **2** and filed it *"none — do not build"*. Its proxy demanded the word `logo` or `trusted-by`. But the template library ships **zero external images by rule**, so no author renders a logo — they set the client's name as type and name the container after the **relationship** (`clients`, `partners`, `sponsors`, `stockists`). The proxy was measuring a vocabulary nobody could use. This is the same failure the ledger's own preamble warns about and that was already corrected once for process/steps — the row `component-patterns.md` records as the one "the old ledger got most wrong (it read 4)", now **20 / 61**, of which 19 hand-inspected as real step sequences at the 58-file pass.

Re-measured **2026-07-28** against `references/templates/*/index.html` — **61 files, one per template**. The library grew from 58 to 61 during this write-up; the census below was re-run at 61 and is unchanged in every numerator, because none of the three new templates ships a credibility strip. Every figure reproduces from the block in §10 — **treat all of them as a dated snapshot, not a constant.**

| Finding | Measured |
|---|---|
| Templates shipping a credibility strip (clients / partners / sponsors / stockists) | **9 / 61** |
| …visible to the ledger's old `logo` / `trusted-by` proxy | **2 / 9** — `event-conference`, `photo-duotone`. A **7-template undercount**, the same magnitude as the process/steps correction |
| …reachable only by heading **text**, not by any class or id | **1** — `portfolio-analog-grain`: `<h2 id="roster-h" class="sr-only">Recognition and clients</h2>` |
| `<img>` elements **anywhere** in the 61 templates | **0** — which is why "logo strip" was never going to find anything |
| …whose name list is a real `<ul>` | **4 / 9** (`fashion-lookbook`, `photographer-portfolio`, `portfolio-analog-grain`, `swiss-poster`). The other 5 use `<div>`/`<span>` piles |
| …with `aria-label` on a **bare `<div>`** container → generic role, name discarded | **2 / 9** (`crypto-web3-dark` `.marquee`, `photo-duotone` `.clients-row`) |
| …whose strip is **injected by JS** into an empty container → blank with no JS | **1 / 9** (`gaming-esports-neon`: `<div class="sponsor-grid" id="sponsors"></div>`) |
| …whose section is a **heading-less landmark** named by `aria-label` | **1 / 9** (`gaming-esports-neon`: `<section class="sponsors" aria-label="Partners">`) |
| …that **loop** the strip as a marquee | **1 / 9** — `crypto-web3-dark`, and it is the *names* that are duplicated, not a second track: **one** `.marquee-track` holding **12** `<span class="partner">`, the six-name group written out twice, and the 6 copies carry `aria-hidden="true"` |
| …that **tier** the names | **2 / 9** (`event-conference` 2 tiers, `portfolio-analog-grain` 3 columns) |
| Distinct container vocabularies for one job | `.clients__grid` · `.clients-row` · `.clients` · `.roster` · `.stock-list` · `.sponsor-grid` · `.logo-grid` · `.marquee-track` — **8 names**, nothing greppable |

Two instances prove the strips are set type rather than logos. `swiss-poster` ships `<ul class="roster reveal"><li>Kunsthalle</li><li>Schauspielhaus</li>…</ul>` under `<h2 class="t" id="clients-title">Clients &amp; <span class="red">Press</span></h2>` — eight institution names, no image. (`reveal` is quoted because it is there and it is load-bearing: it is the template's reveal hook, and it is the *correct* kind — base `.reveal{opacity:1}`, hidden only by `.js .reveal{opacity:0}` inside `@media (prefers-reduced-motion: no-preference)`, restored by `.is-in`, with `js` set on `<html>` by the page's own script. Trim the class out of the quote and you lose the one detail that says the roster survives a JS failure.) `portfolio-analog-grain` ships a visually-hidden heading over three text lists. At **9 / 61** this row outranks FAQ content (8), the gallery shell (5 structural), lightbox (1) and masonry (0), and had no recipe.

Three rows are worth reading as bugs, not stats:

- **`gaming-esports-neon`'s sponsor band does not exist without JavaScript.** The container ships empty and a `forEach` fills it after paint. That is the failure mode this whole recipe is built to avoid: a credibility strip is *content*, it is what a crawler and an AI answer engine read to learn who vouches for the business, and there is nothing here that needs a script. **§8 ships zero JS**, so its no-JS end state is its only state.
- **`event-conference` reaches for the collapsed-rule lattice and writes it invalidly.** `.sponsor-row { display: grid; gap: -1px; }` — `gap` takes `<length-percentage [0,∞]>` per MDN's formal syntax, so a negative length is invalid, the declaration is dropped at parse time, and nothing anywhere reports it. The intent was right: collapse the double rule between cells. §4 is the version that parses and that survives wrapping.
- **Two of the nine name their strip with `aria-label` on a bare `<div>`.** Per ARIA the generic role is nameless — `aria-label` on it is prohibited and the label is simply excluded from the accessibility tree. `photo-duotone`'s `<div class="clients-row" aria-label="Selected clients">` announces as nothing. This is the same defect `testimonial-quote-block.md` §2 measured on 10 of 34 star ratings, in a different section. `agency-motion-reel` gets it right by adding `role="list"` — a role that *does* accept an author-supplied name.

---

## 1. This is not a logo wall — say what it is before you style it

Under a no-external-images rule, "logo strip" is a name for a thing that cannot exist. What you are actually building is a **roster**: a list of organisations that have a stated relationship to the subject of the page. That reframing decides three things at once.

- **The names are text, so they are content** — indexable, translatable, selectable, searchable, and readable by an answer engine. A real logo grid throws all five away in exchange for brand fidelity. Inside this library you do not get that trade, so take the win: set the names.
- **The relationship is the heading, not the visual.** "Clients", "Stockists", "Sponsors", "Backed by" — the word that names the relationship must appear as text somewhere, because *client* and *sponsor* and *stockist* are different claims. A grid of names with no label asserts nothing in particular and everything by implication.
- **Nothing here is decorative.** The names carry the whole message, so none of them may be `aria-hidden`, none may be injected by script, and the strip may not be a marquee whose second half a keyboard user cannot reach.

---

## 2. Markup floor

```html
<!-- ✓ RIGHT — a list of names is a list. The heading names the relationship. -->
<section class="credit" aria-labelledby="cred-h">
  <h2 class="credit__h" id="cred-h">⟨Clients⟩</h2>
  <ul class="credit__roster" role="list">
    <li class="credit__name">⟨Name⟩</li>
    …
  </ul>
</section>

<!-- ✗ WRONG — 5 of the 9 ship a <div>/<span> pile instead of a list, so the
     relationship lives only in a class name. 2 of those 5 go further and put
     `aria-label` on the bare <div>, where the accessibility tree discards it. -->
<div class="clients-row" aria-label="Selected clients">
  <span class="client-logo">⟨Name⟩</span> …
</div>
```

- **`role="list"` on the `<ul>` is not redundant.** `list-style: none` is known to strip list semantics in some engines (the WebKit/VoiceOver case); restating the role restores them, and it also documents that the strip *is* a list. **Verify in a real screen reader** — do not take this, or any AT claim, on trust.
- **When the design wants no visible label, keep a real `<h2>` and hide it.** `portfolio-analog-grain`'s `<h2 id="roster-h" class="sr-only">Recognition and clients</h2>` is the pattern. Never a heading-less `<div>`, and never a `<section aria-label="…">` with no heading inside it — that is the shape `gaming-esports-neon` ships, and it leaves the band invisible to a heading-jump list.
- **Don't skip a heading level to get a smaller label.** `portfolio-analog-grain` goes `<h2>` → `<h4>` with no `<h3>` between them, because `h4` was the size that looked right. Use `<h3>` and set its size in CSS; the tier headings in §5 do exactly that.
- **If a container needs a name, give it a role that can hold one.** `list` accepts `aria-label` / `aria-labelledby`; `generic` (a bare `<div>`/`<span>`) does not. §5 uses `aria-labelledby` on the `<ul role="list">` to bind each tier list to its own heading — legal precisely because the element is a list. Confirm it in the browser's accessibility pane rather than assuming.

---

## 3. Name-as-type — three treatments, and the alignment decision

**The alignment decision comes first, because it is the one that reads as amateur when it is wrong.** Client names have wildly unequal widths — a three-letter label sits beside a forty-character institution. Two things you must not do:

- **Do not justify the row.** `justify-content: space-between` on a flex run makes the gap between names a function of the names' lengths: the gaps become visibly unequal from line to line, and the eye reads the *rhythm* long before it reads the *names*. It is mechanical alignment producing an optically wrong result.
- **Do not centre each name in an equal cell and call it a grid.** Centring inside a fixed track re-introduces the same ragged left edge you were trying to fix, one column at a time.

**Distribute on a grid with a minimum column and align the names to the start of their cells.** `repeat(auto-fit, minmax(var(--cred-col), 1fr))` gives every name the same box, a shared left edge, and a column count that falls out of the available width instead of being typed. `auto-fit` (not `auto-fill`) so the last row's tracks collapse rather than leaving ghosts — same reasoning as [`testimonial-quote-block.md`](./testimonial-quote-block.md) §3.

The three treatments, all on the same markup:

| Treatment | Class | Use when |
|---|---|---|
| **Uppercase letterspaced roman on a lattice** (default) | `.credit` | 6–30 names, mixed lengths, the strip is a real section. Uppercase + `letter-spacing: .09em` is the `swiss-poster` register: caps need positive tracking, which is the inverse of the negative tracking display type wants |
| **Rule-separated inline run** | `.credit--run` | ≤ ~8 short names that read as one sentence-like line. Wraps safely (§4) but stops reading as a run once it wraps twice |
| **Two-line stacked** | `.credit--stacked` | Long institutional names, or a name that needs a qualifier ("⟨City⟩", "Flagship", "Concession") — `fashion-lookbook`'s stockist shape. Name on line 1, qualifier muted on line 2 |

Set uppercase with `text-transform`, never by typing capitals into the markup: a screen reader may spell out an all-caps text node letter by letter, and typed capitals cannot be undone for a different treatment later.

---

## 4. The lattice — the one signature move

**One hairline between every pair of neighbours, none on any outer edge, at every column count and every wrap point, with no positional selector at all.**

The idea `event-conference` was reaching for with `gap: -1px`: give every cell a start-edge and top-edge border, pull every cell back by exactly that border with a negative margin, and let the container clip what falls outside it. The first column's vertical rule and the first row's horizontal rule are pulled *outside* the container's box and cropped; every other border lands exactly on its neighbour's edge.

```css
.credit__roster{
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(var(--cred-col), 1fr));
  overflow: clip;                    /* crops the pulled-out edge rules — see §9 gotcha 2 */
}
.credit__name{
  margin-block-start: -1px;          /* row 1's top rule lands at y = -1 → cropped   */
  margin-inline-start: -1px;         /* column 1's start rule lands at x = -1 → cropped */
  border-block-start:  1px solid var(--cred-rule);
  border-inline-start: 1px solid var(--cred-rule);
}
```

**Why this beats every positional alternative:**

| Approach | Fails when |
|---|---|
| `border-inline-end` + `:last-child{ border: 0 }` | the grid **wraps** — every row-end still draws a rule into the gutter, and there is no selector for "last in its row" (the same law as [`process-step-sequence.md`](./process-step-sequence.md) §3) |
| Container `background: var(--cred-rule)` + `gap: 1px` + opaque cells | an incomplete last row leaves the container's rule colour showing through the empty tracks as a solid band |
| `gap: -1px` | invalid: `gap` is `<length-percentage [0,∞]>`, so the declaration is dropped and you get no rules at all — the live `event-conference` bug |

**Measured, not asserted.** The §8 block was rendered headless (Chrome `--headless=new`, `--force-device-scale-factor=1`) and the geometry read back from `getBoundingClientRect()`:

- §8's 9 names at a **1272px viewport** → **5 columns × 2 rows**; items pulled outside the container box: **2** on the inline axis (the column-1 item of each row) and **5** on the block axis (the row-1 item of each column). Exactly the edge count, and nothing else. **Read `innerWidth`, never the flag you typed:** headless Chrome's window is ~18px wider than its viewport, so `--window-size=1272` measures **1254** and `--window-size=1290` measures **1272**. Every "1272px" in this file is a verified `innerWidth`.
- The same 9 names at a **true 375px viewport** (measured inside a 375px iframe, because this machine's Chrome floors a real window at 500px — `--window-size=375` reports `innerWidth` **500**) → **1 column × 9 rows**: all 9 items pulled outside on the inline axis, so the vertical rule disappears entirely — correct, since a single column has no interior vertical edge — and the 8 horizontal rules remain (`N×M` = 9×1 → `N−1` = 8 horizontal, `M−1` = 0 vertical). 0 stray rules, and `document.documentElement.scrollWidth === clientWidth === 360`: **no horizontal overflow**.
- A **stress case** of the inline run — 11 names rather than §8's 6, forced to **3 lines at 500px** and **4 lines at a true 375px** — is what exposed the separator bug. With the lattice idiom the leading item of **every** line, line 1 included, is pulled outside and cropped, so the pulled-item count equals the line count exactly: **3 at 500px, 4 at 375px**. The naive `+ ::before` separator leaks one at the start of each *continuation* line — `lines − 1`, because the very first item has no `+` predecessor and every later line's leading item does: **2 leaks over 3 lines, 3 over 4 lines**. The lattice leaks none at either width. That is why `.credit--run` in §8 uses the **same** lattice, inline axis only, instead of a pseudo-element.

**What the clip hides is one pixel of decoration and never a character of content.** Cells carry padding of at least `.85rem`, so no glyph, no focus ring and no interactive target lives within 1px of the container's edge. That is the whole answer to "name what restores it": nothing needs to, because nothing hidden is content.

---

## 5. Sponsor tiering — the tier is a word, not a colour

When tiers exist (`event-conference`, `gaming-esports-neon`), the temptation is to encode them with a colour swatch and a size. Colour alone fails for anyone who cannot see it, and size alone is ambiguous — a bigger name might just be a longer name.

**Three rules, all satisfied by the same markup:**

1. **The tier name is present as text, in a real `<h3>`.** "Lead partners", "Supporting partners" — the words carry the hierarchy on their own.
2. **Each tier is its own `<ul>`**, bound to its own heading with `aria-labelledby`, so a screen-reader user hears "Lead partners, list, 3 items" and not one undifferentiated pile of eleven names.
3. **Visual weight comes from type size and column minimum together.** A lead tier gets a larger `--cred-col` (fewer, wider cells → each name commands more span) *and* a larger `font-size`. Both are per-tier token overrides; nothing about the lattice changes.

```html
<div class="credit__tier credit__tier--lead">
  <h3 class="credit__tier-h" id="cred-lead">⟨Lead partners⟩</h3>
  <ul class="credit__roster" role="list" aria-labelledby="cred-lead"> … </ul>
</div>
```

```css
.credit__tier--lead    .credit__roster{ --cred-col: 16rem; }   /* fewer, wider cells */
.credit__tier--lead    .credit__name  { font-size: clamp(1rem, .9rem + .5vw, 1.25rem);
                                        letter-spacing: .04em; min-block-size: 5.5rem; }
.credit__tier--support .credit__roster{ --cred-col: 10rem; }
.credit__tier--support .credit__name  { font-size: .8125rem; min-block-size: 3.25rem; }
```

`event-conference` gets rule 1 right (its tier label is text) and rules 2 and 3 wrong: the label is a `.st-label` `<div>`, not a heading, and the tier list is a `<div class="logo-grid">` of `<div class="logo-cell">`s, so nothing binds the names to the tier for AT. Encoding tier with a coloured `<span class="dot">` — as it also does — is decoration on top of a fact that is already in the text; keep it if you like the look, never let it be the only signal.

---

## 6. Motion — decide static vs marquee, then hand off

**A strip of fewer than about eight names should not loop.** A loop exists to imply "there are more of these than fit"; with six names that implication is false, and the reader pays the cost — a moving target, a WCAG 2.2.2 obligation, and content that is only readable at the moment it happens to be on screen — for nothing. **The default in §8 is static, and it wraps.** Of the nine measured strips, exactly one loops.

If the roster genuinely is long enough to warrant a loop, **do not re-cut it here.** [`marquee-ticker.md`](./marquee-ticker.md) is the canonical zero-JS track: **§2** for the block, **§5** for the `aria-hidden` + `inert` clone contract (`crypto-web3-dark` gets this right, though not by cloning a track: it writes its six names twice inside one `.marquee-track` and marks the second six `aria-hidden="true"` — 6 of 12 `<span class="partner">`), **§8 gotcha 3** for why the viewport must be `overflow: clip` and not `hidden`. Take the whole thing; do not mix half of it into the lattice.

**The reduced-motion end state is a wrapped, readable strip — never a frozen track.** That is marquee-ticker.md **§4**'s table, applied here: under `reduce`, the track stops being a track and becomes the ordinary wrapping lattice, every name visible at any width. Only if the strip genuinely cannot wrap (a fixed single-line design) does it get `overflow-x: auto` so the remainder stays reachable by scroll. A blanket kill deletes the effect instead of substituting for it and leaves half the names off-screen with no way to reach them — and **57 of 61** templates ship one.

**Grep for the right spelling or you will miss 47 of them.** The blanket kill in this library is almost never written `animation: none !important`; it is written as a pair of longhands, and the two greps disagree by a factor of five:

```bash
# run from references/templates/
grep -lE 'animation-duration[^;{}]*!important'        */index.html | wc -l   # 57  <- the real habit
grep -lE 'animation-iteration-count[^;{}]*!important' */index.html | wc -l   # 57  same 57 files
grep -lE 'animation[a-z-]*: *[^;{}]*!important'       */index.html | wc -l   # 57  the union — no others exist
grep -lE 'animation[^;{}]*:[^;{}]*none[^;{}]*!important' */index.html | wc -l # 10 <- finds 10, misses 47
```

The declarations behind the 57 are `animation-duration: .001ms !important` and `animation-iteration-count: 1 !important`. The tidier-looking `animation: none !important` appears in **10 of 61**, and all 10 are inside the 57 — so it is a second spelling of the same habit, never a separate population. Quote the form you actually grepped.

```css
/* Only relevant if you added the marquee. The static lattice needs nothing here. */
@media (prefers-reduced-motion: reduce){
  .credit--loop .credit__roster{
    display: grid;                   /* back to the wrapping lattice — the finished state */
    animation: none;
    overflow-x: auto;                /* ONLY for a strip that cannot wrap — see below */
  }
}
```

**The trap in that last line, measured.** `overflow-x: auto` beside the base rule's `overflow: clip` does **not** leave the block axis clipped: per the overflow computed-value rules, a `clip` paired with a scrolling value on the other axis computes to `hidden`. Read back from `getComputedStyle` under `--force-prefers-reduced-motion`, the container reports `overflow-x: auto; overflow-y: hidden` — and `hidden` still permits programmatic scrolling, so the box has quietly become a scroll container in both axes. That is exactly the keyboard trap `marquee-ticker.md` §8 gotcha 3 describes. Ship the `overflow-x: auto` line only when the strip truly cannot wrap, and when you do, re-check what the block axis computed to.

**There is no JS in this recipe, so there is no `.js` gate to get wrong.** If you later add a reveal, gate the hidden state behind a `.js` class set by an inline `<head>` script and copy the contract from [`process-step-sequence.md`](./process-step-sequence.md) §5 verbatim — do not invent a second one.

---

## 7. Inline-SVG marks — when a real mark is drawn

Sometimes a partner genuinely has a mark simple enough to redraw as a path, and the design wants it. Four rules:

1. **The mark is `aria-hidden="true"` and the name sits beside it as text.** The name is the content; the mark is a picture of the name. `crypto-web3-dark` and `event-conference` both get this right.
2. **Stroke and fill use `currentColor`, never a hard-coded hex.** Verified by render: with the mark inheriting `color` from `.credit__name`, the computed `stroke` reads `rgb(27, 26, 23)` under the light tokens and `rgb(236, 231, 220)` under the dark ones — the mark inverts with the band for free, and a dark-mode override for the SVG never has to exist. A hex baked into the path is a black mark on a black ground the first time somebody adds `prefers-color-scheme`.
3. **Size the mark in `em`, not `px`** (`inline-size: 1.15em`), so it tracks the tier's type size instead of needing a per-tier override.
4. **`fill="none"` plus `stroke-width` around `1.6` at a 24-unit `viewBox`** keeps a redrawn mark visually equal to the type weight beside it. A filled mark at the same box reads two shades heavier than the name and breaks the row's colour.

**Do not redraw a mark you do not have permission to reproduce**, and do not invent one for a real organisation. A hand-drawn approximation of somebody's trademark is still a use of their trademark.

---

## 8. The complete, copy-paste-runnable block

> **Demo honesty (read before you paste).** Every name below is a marked `⟨placeholder⟩` and **no brand, institution, award, certification or press mention is asserted**. That is deliberate and it is the finding, not laziness: candidate institution-style names were web-checked before being rejected — "Harbour Museum" resolves to at least six real museums (Port Dover, Hermanus, Gig Harbor, Buffalo, Portland, Kaohsiung) and "City Archive" collides with several working design studios, so any such name in a demo reads as a real client claim. The register to aim for when you *do* need demo names is the **descriptive / weak** one: `swiss-poster`'s roster uses `Kunsthalle` and `Schauspielhaus`, which are German common nouns for a *type* of institution (an art hall, a playhouse) rather than anybody's mark. Verify each name against its industry before you ship it. A credibility strip is the single easiest place on a page to assert something you cannot evidence — a client you never had, a sponsor tier nobody bought, an award nobody gave you. If it ships inside a demo template, the page carries its fictional-demo marker in the footer.
>
> **Fonts:** the house convention is a Google Fonts `<link>` plus a system fallback, in the page `<head>` — `<link rel="preconnect" href="https://fonts.googleapis.com">`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`, then the `css2?family=…&display=swap` stylesheet. The stack below names `Archivo` (used this way by `swiss-poster`) and falls back to system sans; confirm the family and its weights on Google Fonts at write time.

### 8a. Markup

```html
<!-- ⟨FICTIONAL DEMO CONTENT — replace every ⟨placeholder⟩ before shipping.⟩ -->
<section class="credit" aria-labelledby="cred-h">
  <h2 class="credit__h" id="cred-h">⟨Clients &amp; stockists⟩</h2>
  <p class="credit__note">⟨One sentence naming the relationship precisely — commissioned,
     stocked, sponsored, partnered. "Worked with" is not a claim; it is a shrug.⟩</p>

  <ul class="credit__roster" role="list">
    <li class="credit__name">⟨Short Name⟩</li>
    <li class="credit__name">⟨Two Word Name⟩</li>
    <li class="credit__name">⟨A Long Institutional Name That Wraps⟩</li>
    <li class="credit__name">⟨Name⟩</li>
    <li class="credit__name">⟨Another Name⟩</li>
    <li class="credit__name">⟨Name⟩</li>
    <li class="credit__name">⟨Longer Name Here⟩</li>
    <li class="credit__name">⟨Name⟩</li>
    <li class="credit__name">⟨Name⟩</li>
  </ul>
</section>

<!-- ── Stacked variant: long names + a qualifier line (the stockist shape) ── -->
<section class="credit credit--stacked" aria-labelledby="cred-s-h">
  <h2 class="credit__h" id="cred-s-h">⟨Stockists⟩</h2>
  <ul class="credit__roster" role="list">
    <li class="credit__name">
      <span>⟨A Long Institutional Name⟩</span>
      <span class="credit__label">⟨City · Flagship⟩</span>
    </li>
    <li class="credit__name">
      <span>⟨Short⟩</span>
      <span class="credit__label">⟨City · Concession⟩</span>
    </li>
    <li class="credit__name">
      <span>⟨Another Rather Long Name⟩</span>
      <span class="credit__label">⟨City · Trunk show⟩</span>
    </li>
  </ul>
</section>

<!-- ── Run variant: one line of short names, rule-separated ── -->
<section class="credit credit--run" aria-labelledby="cred-r-h">
  <h2 class="credit__h credit__h--small" id="cred-r-h">⟨As stocked by⟩</h2>
  <ul class="credit__roster" role="list">
    <li class="credit__name">⟨One⟩</li>
    <li class="credit__name">⟨Two⟩</li>
    <li class="credit__name">⟨Three⟩</li>
    <li class="credit__name">⟨Four⟩</li>
    <li class="credit__name">⟨Five⟩</li>
    <li class="credit__name">⟨Six⟩</li>
  </ul>
</section>

<!-- ── Tiered variant: tier carried by a heading, a size and a column minimum ── -->
<section class="credit credit--tiered" aria-labelledby="cred-t-h">
  <h2 class="credit__h" id="cred-t-h">⟨Made possible by⟩</h2>

  <div class="credit__tier credit__tier--lead">
    <h3 class="credit__tier-h" id="cred-lead">⟨Lead partners⟩</h3>
    <ul class="credit__roster" role="list" aria-labelledby="cred-lead">
      <li class="credit__name">
        <span class="credit__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9"
            stroke="currentColor" stroke-width="1.6"/></svg>
        </span>⟨Name One⟩
      </li>
      <li class="credit__name">
        <span class="credit__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18"
            stroke="currentColor" stroke-width="1.6"/></svg>
        </span>⟨Name Two⟩
      </li>
      <li class="credit__name">
        <span class="credit__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="M12 3l9 18H3z"
            stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
        </span>⟨Name Three⟩
      </li>
    </ul>
  </div>

  <div class="credit__tier credit__tier--support">
    <h3 class="credit__tier-h" id="cred-sup">⟨Supporting partners⟩</h3>
    <ul class="credit__roster" role="list" aria-labelledby="cred-sup">
      <li class="credit__name">⟨Name⟩</li>
      <li class="credit__name">⟨Name⟩</li>
      <li class="credit__name">⟨Name⟩</li>
      <li class="credit__name">⟨Name⟩</li>
      <li class="credit__name">⟨Name⟩</li>
      <li class="credit__name">⟨Name⟩</li>
      <li class="credit__name">⟨Name⟩</li>
    </ul>
  </div>
</section>
```

### 8b. CSS

```css
/* ── Tokens ─────────────────────────────────────────────────────────────────
   Contrast figures are computed WCAG ratios for these exact values, in BOTH
   schemes. Change a colour, recompute — do not carry a number over. */
.credit{
  --cred-paper: #f4f1ea;   /* section ground                                     */
  --cred-ink:   #1b1a17;   /* names, headings, focus ring — 15.43:1 on paper     */
  --cred-muted: #56534b;   /* qualifiers, tier headings   —  6.81:1 on paper     */
  --cred-rule:  #cfc9bb;   /* the hairline (non-text)     —  1.46:1, deliberate  */
  --cred-accent:#7a3b16;   /* link text                   —  7.55:1 on paper     */

  --cred-col:    13rem;                          /* the column MINIMUM, not a count */
  --cred-pad:    clamp(.85rem, 2.2vw, 1.25rem);
  --cred-cell:   4.25rem;                        /* min cell height — even rhythm   */
  --cred-gutter: clamp(1.25rem, 5vw, 3rem);

  padding-block:  clamp(3rem, 8vw, 6rem);
  padding-inline: var(--cred-gutter);
  background: var(--cred-paper);
  color: var(--cred-ink);
  font-family: "Archivo", "Helvetica Neue", Arial, system-ui, sans-serif;
}

/* MUST sit after the token block above. Both selectors are (0,1,0) and a
   conditional group rule adds no specificity, so the winner is source order
   alone — hoist this to the top of the sheet, as happens when you group all
   your media queries together, and dark mode silently stops working.
   This sheet has exactly TWO order-dependent pairs, audited by walking the
   CSSOM and comparing specificity per (element, property): this one — the
   five --cred-* tokens — and `.credit__h--small` over `.credit__h` on
   `font-size`, both (0,1,0) on the SAME element (§8a's run heading carries
   both classes). Every OTHER override in this file is a doubled class
   ((0,2,0) vs (0,1,0)) and is order-independent. Reorder either pair and
   nothing errors; see the note at .credit__h--small. */
@media (prefers-color-scheme: dark){
  .credit{
    --cred-paper: #141310;
    --cred-ink:   #ece7dc;   /* 15.07:1 on the dark paper */
    --cred-muted: #a8a294;   /*  7.31:1                    */
    --cred-rule:  #3a3730;   /*  1.57:1, deliberate        */
    --cred-accent:#d9a066;   /*  8.11:1                    */
  }
}

.credit__h{
  margin: 0 0 clamp(1.25rem, 3.5vw, 2rem);
  font-size: clamp(1.35rem, 1.05rem + 1.5vw, 2rem);
  line-height: 1.15;
  text-wrap: balance;                    /* Baseline "Newly available" — re-check */
}
/* The SECOND order-dependent pair (see the dark-mode note). This is a
   modifier at the same (0,1,0) as the base it overrides, on the same
   element — it wins only because it sits after .credit__h. Move it above
   and the run heading silently renders at the base size: measured, 15px
   after vs 32px before, at a 1272px viewport. */
.credit__h--small{ font-size: clamp(.8rem, .75rem + .25vw, .9375rem);
                   letter-spacing: .14em; text-transform: uppercase;
                   color: var(--cred-muted); }
.credit__note{
  margin: -.5rem 0 clamp(1.25rem, 3.5vw, 2rem);
  max-inline-size: 52ch;
  color: var(--cred-muted);
  font-size: .9375rem; line-height: 1.55;
}
.credit a{ color: var(--cred-accent); }
/* NEGATIVE offset on purpose: the roster is `overflow: clip`, so a ring drawn
   OUTSIDE a cell at the container edge would be cropped. Drawn 3px inside, the
   ring always lands on --cred-paper — 15.43:1 light, 15.07:1 dark. That is the
   only ground it can reach: cells have no background of their own, and the
   nearest hairline is ≥ .85rem of padding away. */
.credit a:focus-visible{ outline: 2px solid var(--cred-ink); outline-offset: -3px; }

/* ── The lattice (§4) ────────────────────────────────────────────────────── */
.credit__roster{
  margin: 0; padding: 0;                 /* <ul> UA default: padding-inline-start:40px */
  list-style: none;                      /* role="list" restores the semantics (§2)    */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(var(--cred-col), 1fr));
  overflow: clip;                        /* crops the pulled-out edge rules only       */
}
.credit__name{
  margin-block-start:  -1px;             /* row 1's rule → y = -1 → cropped   */
  margin-inline-start: -1px;             /* col 1's rule → x = -1 → cropped   */
  border-block-start:  1px solid var(--cred-rule);
  border-inline-start: 1px solid var(--cred-rule);
  min-block-size: var(--cred-cell);
  padding: var(--cred-pad);
  display: flex; align-items: center; gap: .6em;
  font-size: clamp(.8rem, .74rem + .25vw, .9375rem);
  font-weight: 600;
  letter-spacing: .09em;                 /* caps want POSITIVE tracking (§3)  */
  text-transform: uppercase;             /* never typed into the markup        */
  line-height: 1.25;
  text-align: start;                     /* shared left edge — never centre    */
}

/* ── Inline-SVG mark (§7) ────────────────────────────────────────────────── */
.credit__mark{ inline-size: 1.15em; block-size: 1.15em; flex: 0 0 auto; }
.credit__mark svg{ inline-size: 100%; block-size: 100%; display: block; }
/* No colour declared here on purpose — the paths use currentColor and inherit
   from .credit__name, so the mark inverts with the scheme for free. */

/* ── Stacked variant ─────────────────────────────────────────────────────── */
.credit--stacked .credit__name{           /* (0,2,0) beats the base (0,1,0) */
  display: grid; align-content: center;   /* centre the pair in the cell, don't stretch */
  gap: .3em; letter-spacing: .06em;
}
.credit__label{
  font-weight: 400; letter-spacing: .02em; text-transform: none;
  font-size: .8em; color: var(--cred-muted);
}

/* ── Run variant — SAME lattice, inline axis only (§4) ───────────────────── */
.credit--run .credit__roster{ display: flex; flex-wrap: wrap; row-gap: .3em; }
.credit--run .credit__name{
  margin-block-start: 0;                  /* release the block-axis pull… */
  border-block-start: 0;                  /* …and its rule               */
  min-block-size: 0;
  padding-block: .15em; padding-inline: 1.1em;
}

/* ── Tiered variant (§5) ─────────────────────────────────────────────────── */
.credit__tier{ margin-block-start: clamp(1.5rem, 4vw, 2.5rem); }
.credit__tier-h{
  margin: 0 0 .75rem;
  font-size: .75rem; font-weight: 600; letter-spacing: .14em;
  text-transform: uppercase; color: var(--cred-muted);
}
.credit__tier--lead    .credit__roster{ --cred-col: 16rem; }
.credit__tier--lead    .credit__name  { font-size: clamp(1rem, .9rem + .5vw, 1.25rem);
                                        letter-spacing: .04em; min-block-size: 5.5rem; }
.credit__tier--support .credit__roster{ --cred-col: 10rem; }
.credit__tier--support .credit__name  { font-size: .8125rem; min-block-size: 3.25rem; }

/* House visually-hidden, for a heading the design hides (§2). Deliberately and
   permanently hidden from sight, permanently present to AT — nothing restores
   it, and nothing needs to. */
.sr-only{
  position:absolute; width:1px; height:1px; padding:0; margin:-1px;
  overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0;
}
```

**This block was rendered before it was published**, not merely reasoned about. The exact markup and CSS above were assembled into one file and measured headless (Chrome `--headless=new`, `--force-device-scale-factor=1`) at an `innerWidth` of 1272px (`--window-size=1290`: the window runs ~18px wider than the viewport, so the flag and the measurement are not the same number), at 500px, at a **true 375px** viewport (inside a 375px iframe — this machine's Chrome floors a real window at 500px, so `--window-size=375` reports `innerWidth` 500 and silently turns a "375" run into a 500 run; that floor is exactly how a 500px figure gets published as a 375px one), and under `--force-prefers-reduced-motion`. What it confirmed and what it caught:

- **Every declaration parses, and the rule count is the parse test.** Two independent counts of the §8b sheet agree: a brace parser over the text, and `document.getElementById('sheet').sheet.cssRules.length` on the rendered page (the harness carries no other stylesheet) — both return **22 top-level rules**: 21 style rules plus the one `@media (prefers-color-scheme: dark)`. Of the **102** source declarations (16 of them custom properties), `CSS.supports(prop, value)` rejects **0**, and the CSSOM reports **0 empty rules**. That is the check that would have caught `gap: -1px` (§9 gotcha 1) in the template that ships it: a dropped declaration is simply absent from `cssRules`, so counting is the only way to see it. **Re-count after any edit** — comments are free, rules are not.
- **The lattice edge count is exact at every width.** All five rosters in the block above: 9 names → 5×2 at 1272px (2 pulled inline, 5 pulled block); 1×9 at a **true** 375px (9 pulled inline, 1 pulled block, 0 stray rules); the 7-name support tier → 1 line / 1 pulled at 1272px, and **7 lines / 7 pulled at a true 375px**. Do not quote its 500px figure (4 lines / 4 pulled) as a 375px one — that swap is the Chrome window floor above, doing its damage. **No positional selector anywhere in the file** — `:first-child`, `:last-child` and `:nth-child` return zero matches in §8b, as do `!important`, `animation` and `url(`.
- **No horizontal overflow at a true 375px:** `scrollWidth === clientWidth === 360` on the document, the body, and every section.
- **The composited colours are the ones the comments claim.** Read back: section ground `rgb(244, 241, 234)` = `#f4f1ea`, name `rgb(27, 26, 23)` = `#1b1a17`, hairline `rgb(207, 201, 187)` = `#cfc9bb`, note `rgb(86, 83, 75)` = `#56534b`. Nothing composites over anything else — no translucency, no overlay, no inverted band inside the section — so the stated ratios are the ratios that render.
- **The semantics hold on the rendered tree:** 5 of 5 `<ul>`s carry `role="list"`, 4 of 4 `<section>`s resolve `aria-labelledby` to a real heading element, 3 of 3 inline marks are `aria-hidden`, and the block introduces **no `<h1>`** — it is a section, and the page's single `<h1>` belongs to the page.
- **One real defect, caught and fixed above:** the first draft of `.credit--run` used `.credit__name + .credit__name::before` as the separator. Measured, that leaks a rule at the **start of every continuation line** — `lines − 1` of them, because the very first item has no `+` predecessor: 11 names produced **2** line-leading separators over 3 lines (500px) and **3** over 4 lines (a true 375px), all visible. Rewriting the run to use the same negative-margin border made the pulled-item count equal the line count at every width, i.e. every line-leading rule cropped. Same class of bug as `process-step-sequence.md` §3's wrapped rail, found the same way.
- **`currentColor` inversion holds:** the mark's computed `stroke` reads `rgb(27, 26, 23)` under the light tokens and `rgb(236, 231, 220)` under the dark ones, with no SVG-specific rule anywhere.
- **Reduced motion changes nothing, which is the point:** re-rendered under `--force-prefers-reduced-motion`, all five rosters report identical geometry to the default run. There is no motion to substitute for.
- **The reduced-motion `overflow-x: auto` trap is real:** applied on a container that is otherwise `overflow: clip`, the box computes `overflow-x: auto; overflow-y: hidden` — the `clip` silently became `hidden`. See §6.

---

## 9. Gotchas (read before you ship)

- **1 · `gap: -1px` does not collapse anything — it deletes your rule.** `gap` is `<length-percentage [0,∞]>` per MDN's formal syntax, so a negative value is invalid, the declaration is dropped at parse time, and there is no error, no warning and no rule. `event-conference` ships this live. Negative **margins** are the mechanism that works, because margins accept negative lengths and grid honours them by letting the item overflow its area.
- **2 · `overflow: clip` on the roster is load-bearing — and it is `clip`, not `hidden`.** Without it the pulled-out top and start rules simply paint outside the container and you get a full outer box instead of interior rules only. Use `clip`, because `hidden` still permits programmatic scrolling and therefore *is* a scroll container: focus something inside and the browser scrolls the box by a pixel or two and leaves the lattice offset for the rest of the session. Same distinction, different symptom, as [`marquee-ticker.md`](./marquee-ticker.md) §8 gotcha 3. Second-order consequence: a focus ring drawn *outside* a cell at the container edge is cropped, which is why §8's `:focus-visible` uses `outline-offset: -3px`.
- **3 · A `+ ::before` separator is only safe on a run that cannot wrap.** It is the natural way to write a rule-separated line, and it is wrong the moment the line wraps: every continuation line begins with a separator, because the pseudo belongs to the item and the item does not know it started a line. There is no "first in its row" selector to fix it with. Measured before the rewrite at `lines − 1` leaks — **2 over 3 lines** (500px) and **3 over 4 lines** (a true 375px) — because the first item has no `+` predecessor and every later line's leading item does. The lattice idiom in §4 fixes it because the crop happens at the *container's* edge, which every wrapped line starts at.
- **4 · `aria-label` on a bare `<div>` names nothing.** The generic role is nameless per ARIA; the label is excluded from the accessibility tree. 2 of the 9 strips do this — `crypto-web3-dark`'s `<div class="marquee reveal" aria-label="Integration partners">` and `photo-duotone`'s `<div class="clients-row" aria-label="Selected clients">`, both verified as bare `<div>`s with no `role`. What the pane then shows is the part to check yourself, not to take from this file. Add `role="list"` (or use a `<ul>`, which has it implicitly) before adding a name — and check the accessibility pane rather than trusting that the attribute "looks right" in the source.
- **5 · The strip must exist in the HTML.** `gaming-esports-neon` ships `<div class="sponsor-grid" id="sponsors"></div>` and fills it from an array after paint. With JS off, or a script error above it, the band is an empty box under a heading — and the names, which are exactly the content a crawler or an answer engine reads to learn who backs this business, were never in the document. There is nothing in a credibility strip that needs a script; if you add one later, gate the hidden state behind a `.js` head class as in [`process-step-sequence.md`](./process-step-sequence.md) §5.
- **6 · `align-content` defaults to stretch on a grid item that is itself a grid.** The stacked variant sets `align-content: center` deliberately; if you delete it, the name/qualifier pair distributes into the cell's leftover height and every stacked cell's baseline lands somewhere different. This is the same mechanism `process-step-sequence.md` §8 gotcha 7 measured at four different body-copy heights — it is invisible in code review and obvious on screen.

---

## 10. Before you ship this (checklist — full gate is [`craft-and-performance.md`](../craft-and-performance.md))

Section-specific only. Run the general a11y / Core Web Vitals gate after this one.

- [ ] **The relationship is named in text.** "Clients" / "Stockists" / "Sponsors" / "Backed by" appears as a real heading, visible or `.sr-only` — never only as a class name, never a heading-less landmark with `aria-label`, never a skipped heading level to get a smaller label.
- [ ] **The names are a `<ul>`** with `role="list"` and the `margin: 0; padding: 0; list-style: none` reset. Not a `<div>` pile.
- [ ] **The band introduces no second `<h1>`.** Section heading is `<h2>`, tier headings are `<h3>`, no level is skipped — the page keeps exactly one `<h1>`, and it is not this.
- [ ] **Every container that carries `aria-label` has a role that can hold a name.** Check the accessibility pane: an unlabelled generic means the attribute was discarded.
- [ ] **The strip is in the HTML.** View source (not DevTools) — every name is there. Disable JavaScript and reload: nothing changes, because there is no JavaScript.
- [ ] **Interior rules only.** Count them: an N×M lattice has (N−1) horizontal and (M−1) vertical rules and nothing on any outer edge. Then resize through two wrap points and count again — including a width where the last row is partly empty.
- [ ] **No positional selector is doing the rule work.** Grep for `:first-child`, `:last-child`, `:nth-child` in the roster's rules. There should be none.
- [ ] **The run variant doesn't leak a leading separator.** Narrow until it wraps twice, then look at the start of each continuation line.
- [ ] **Names are start-aligned on a shared edge**, not centred per cell and not justified with `space-between`.
- [ ] **Uppercase comes from `text-transform`, with positive tracking** — not typed capitals in the markup.
- [ ] **Tier is a word before it is a size or a colour.** Each tier has its own `<h3>` and its own `<ul aria-labelledby>`; remove all colour and the hierarchy must still read.
- [ ] **Under ~8 names, it does not loop.** If it does loop, the loop came whole from [`marquee-ticker.md`](./marquee-ticker.md) — clone `aria-hidden` + `inert`, a real pause control, `overflow: clip` on the viewport.
- [ ] **Reduced-motion end state is the wrapped, readable strip** — flip the OS flag live. Every name visible at any width, no frozen track, no blanket `animation: none !important`. If you added `overflow-x: auto`, re-read what the block axis computed to (§6).
- [ ] **Inline SVG marks are `aria-hidden`, sized in `em`, and use `currentColor`.** Toggle the colour scheme and confirm each mark inverts with the band; a hard-coded hex will not.
- [ ] **Zero external images, zero CDN JS, all CSS inline.** `&amp;` escaped in any name containing an ampersand; the block is valid HTML.
- [ ] **Responsive to 375px** — no horizontal overflow on the page body; the longest name still fits its cell without clipping. Test at a *true* 375px viewport, not a headless window that floors at 500.
- [ ] **Contrast obeys what you wrote.** If you changed a token, recompute the ratio and update the comment beside it — **in both schemes**, because a dark-mode block re-opens every pair inside it. Check `:focus-visible` against every ground it can land on; with `outline-offset: -3px` that is the cell's ground only, which is what makes the negative offset worth having.
- [ ] **No fabricated support claims.** Baseline stated only as *Limited* / *Newly available* / *Widely available*; `text-wrap: balance` and `overflow: clip` re-checked on MDN BCD / webstatus.dev at write time; the `list-style: none` / VoiceOver semantics claim and the generic-role naming claim verified in a real screen reader and a real accessibility pane, not recalled. No invented version numbers, dates or byte sizes.
- [ ] **No fabricated credibility claims — the whole point of the section.** Every name is a real, permissioned relationship you can evidence, or every name is a marked `⟨placeholder⟩` and the page carries its fictional-demo marker. No asserted award, certification, registration, press mention or sponsor tier that you cannot produce a source for. Web-verify each demo name against its industry before shipping it, and prefer descriptive / weak names over coined compounds. A redrawn trademark is still a use of that trademark.
- [ ] **Then run the full [`craft-and-performance.md`](../craft-and-performance.md) pre-ship checklist.**

**Re-measure §0** — run from `references/templates/`. Comments are the output **on 2026-07-28**; treat every one as a snapshot to be replaced, not a constant to be trusted.

```bash
ls */index.html | wc -l                                                     # 61  denominator

# The credibility strips. A proxy demanding the word `logo` or `trusted-by` finds 2 —
# it is looking for a vocabulary that cannot exist in a library with no images.
grep -ilE 'logo-?(strip|wall|cloud|bar|row|grid|list|marquee)|client-?logo|partner-?logo|brand-?(strip|row|logos)|trusted-by|as-seen' \
  */index.html | wc -l                                                      # 2   <- old proxy, UNDERCOUNTS by 7
grep -ohE '<img[ >]' */index.html | wc -l                                   # 0   <- why: no images anywhere

# Name the RELATIONSHIP instead. Structural (class/id), plus the one strip that is
# reachable only by heading text — the union is the honest count.
S=$(cat <(grep -ilE 'class="(clients?|partners?|sponsors?|stockists?)"|class="[^"]*(clients?|partners?|sponsors?|stockists?)-(grid|row|list|strip|wall|band|marquee)|id="(clients?|partners?|sponsors?|stockists?)(-h|-title)?"' */index.html) \
       <(grep -ilE '<h[1-6][^>]*>[^<]*[Cc]lients' */index.html) | sort -u)
echo "$S" | wc -l                                                           # 9   <- use this
echo "$S"                                                                   # agency-motion-reel, crypto-web3-dark,
                                                                            # event-conference, fashion-lookbook,
                                                                            # gaming-esports-neon, photo-duotone,
                                                                            # photographer-portfolio,
                                                                            # portfolio-analog-grain, swiss-poster

# --- sub-census over those 9 ---
grep -lE '<ul class="(roster|stock-list)|<div class="clients">|<div class="roster ' $S | wc -l   # 4  names in a <ul>
grep -lE '<div class="(marquee|clients-row)[^"]*" aria-label='                 $S | wc -l        # 2  aria-label on a generic
grep -lE '<div class="sponsor-grid" id="sponsors"></div>'                      $S | wc -l        # 1  JS-injected, blank with no JS
grep -lE '<section class="sponsors" aria-label='                               $S | wc -l        # 1  heading-less landmark
grep -lE 'marquee-track'                                                       $S | wc -l        # 1  crypto-web3-dark ONLY — see the trap below
grep -c 'marquee-track' agency-motion-reel/index.html                                            # 0  it spells its marquee differently
grep -ohE 'class="[^"]*marquee[^"]*"' agency-motion-reel/index.html            # class="marquees"
                                                                              # class="marquee marquee--a"
                                                                              # class="marquee marquee--b"
grep -rn 'gap: *-' */index.html                                             # 1  event-conference:420 — the invalid gap
```

Two traps when you re-derive. **The `marquee-track` grep is neither a census nor a marquee count** — it returns **1**, because `marquee-track` is one template's class name, not the library's word for the idea. `agency-motion-reel` does ship a marquee and this grep cannot see it — it spells the track `marquees` / `marquee marquee--a` / `marquee marquee--b`, and `grep -c marquee-track` on that file returns 0. That happens not to matter here, because its marquee is a different section: its clients band is a static `clients__grid` carrying `role="list"`, not a loop. Only `crypto-web3-dark` loops its partners, so **1** is both the grep's answer and the true answer — arrived at by two unrelated routes, which is luck, not method. Open the match before you count it, and never let a single class name stand in for a concept: that substitution is the exact defect §0 exists to correct. **And the tiering and vocabulary rows were produced by reading the nine files, not by a grep** — re-derive them the same way and update §0 in place.
