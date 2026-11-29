# Recipe — Spec / facts definition list, the `<dl>` done once

**What this builds:** one complete, copy-paste-runnable term→value list — the at-a-glance rail, the opening-hours block, the parameter sheet — built on a `<dl>` whose rows are `<div>`-wrapped so they can be styled at all, whose **term column is a single shared grid track** every row reads off (so the values line up down one register, and the column widens for one long term without any row disagreeing), whose figures are set in `tabular-nums` so a list of numbers reads as data rather than prose, and which **reflows from two columns to stacked out of one DOM** with the row rules intact and the term/value distinction carried by type rather than by an indent. Zero JavaScript, zero build step. **When to use:** any block where every row is *term → value about one subject* — a spec sheet, opening hours, commercial terms, a project's metadata rail, an API parameter list. The library's **top uncovered content section: 19 of 64 templates ship one**, and until this file not one page in `references/` told any of them how — `grep -rln '<dl\|definition list' --include=*.md references/` outside the templates returns three files: this recipe, the `README.md` entry that indexes it, and [`date-range-availability-picker.md`](./date-range-availability-picker.md) — which *uses* a `<dl class="quote__list">` in its markup and says nothing about the element.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap copy, row count, colours, track width, and the breakpoint for the brief.

> **Cross-links (read alongside):** the queue that ranks content sections is [`component-patterns.md` → *Duplication ledger — the recipe queue*](../component-patterns.md#duplication-ledger--the-recipe-queue) — **it has no `<dl>` row at all** (`grep -nE '<dl|definition list' component-patterns.md` returns nothing), which is why this section sat at the top of the list unmeasured. When the data has **two or more axes** and rows are comparable *to each other*, this is the wrong element — go to [`pricing-tier-grid.md`](./pricing-tier-grid.md) **§9 *The comparison-table variant (and its sticky-header trap)*** for the `<table>` + `<caption>` + `<th scope>` build and its scroll-wrapper fix. The "name a container with `aria-label` and watch the accessibility tree discard it" failure is already written up in [`credibility-strip-without-logos.md`](./credibility-strip-without-logos.md) **§9 gotcha 4 — *`aria-label` on a bare `<div>` names nothing*** — §3 below applies it to `<dl>`, it does not re-derive it. Nothing here animates except one row tint; if you add a reveal, take the `.js`-gated hidden state whole from [`process-step-sequence.md`](./process-step-sequence.md) **§5 *Reveal + reduced motion + no-JS (the finished state is the default)*** rather than inventing one. The full a11y / CWV gate is [`craft-and-performance.md`](../craft-and-performance.md) **"Pre-ship checklist"**; §10 here points at it, it does not replace it.

---

## 0. Why this recipe exists (measured, with the command beside each number)

Re-measured **2026-07-28** against `references/templates/*/index.html`. **The denominator moved while this file was being written** — 61 at the first measurement, **64** at the last, as three templates (`api-reference-spec-panel`, `careers-instrument-panel`, `devplatform-docs-shell`) landed mid-session and took the `<dl>` count from 17 to 19. That is the whole argument for re-running the block in §11 instead of quoting this table: **every number below is a dated snapshot of a growing tree**, and this one went stale inside an hour.

| Finding | Measured |
|---|---|
| Templates shipping a `<dl>` | **19 / 64** |
| `<dl>` **elements** across those 19 (nesting-aware, comments and `<style>` excluded) | **76** |
| …in the **`<div>`-wrapped group** form — the only form that can be styled per row | **38 / 76** |
| …in the **flat `<dt>`/`<dd>`** form | **38 / 76** |
| …**mixing** the two forms inside one `<dl>` (a content-model violation) | **0 / 76** — the library is clean here |
| `<dl>`s with an illegal **direct** child (anything but `dt`/`dd`/`div`/script-supporting) | **0 / 76** — clean, and it is the wrong place to look |
| `<div>` **groups** holding something other than `<dt>`/`<dd>` — one level down, where nobody checks | **3 groups in 1 template** (`hospitality-liquid-glass`) — down from **17 across 2** at the first measurement, because `api-reference-spec-panel`'s 14 have since been re-indented (below) |
| `<dl>`s carrying an accessible name of their own | **3 / 76**, all three in `api-reference-spec-panel` (`aria-labelledby` → a real heading, which is the correct answer) |
| Templates using **more than one `<dd>` per `<dt>`** (two phone numbers, a split service) | **0 / 19** |
| Templates using **more than one `<dt>` per `<dd>`** (synonyms, a symbol beside a name) | **0 / 19** |
| Templates putting `<time datetime>` inside a `<dl>` | **4 / 19** |
| Of the 19, those applying `tabular-nums` **in a rule whose selector names `dd`** | **5 / 19** (`tabular-nums` appears *somewhere* in 18 of the 19, and in 43 / 64 files overall — it is in the house vocabulary, just not aimed at the values) |
| Templates using `subgrid` anywhere | **0 / 64** |

**The tabular half of this problem is already solved; the `<dl>` half is the one nobody standardised.** Of the **13 / 64** templates that ship a `<table>`, **13 / 13** use `<th scope=>` and **12 / 13** ship a `<caption>` (the exception is `fitness-bold`). Authors clearly know how to build a table properly. They then reach for `<dl>` for the one-subject case — correctly — and get no guidance at all.

Three rows are worth reading as bugs, not stats:

- **`hospitality-liquid-glass` ships a `<dl>` with no `<dt>` and no `<dd>` in it.** Its hero metadata rail is `<dl class="hero-meta reveal">` containing three `<div><strong>⟨Term⟩</strong>⟨value⟩</div>` groups and nothing else. That is invalid twice: a `<div>` inside a `<dl>` may only wrap `<dt>`/`<dd>` groups, and a `<dl>` whose groups contain neither exposes no term/value pairing to anything. Visually it is fine. Structurally it is a `<div>` wearing a `<dl>`'s name — which is exactly what happens when a section has a look but no rule.
- **The library's most careful `<dl>` broke the content model one level below where anyone looks — and has since been fixed, which is the interesting part.** `api-reference-spec-panel` — the template that gets accessible naming right (§3) and nests sub-lists on purpose — used to put a `<ul class="cons">` of value constraints and a `<details class="child">` panel **inside the `<div class="param">` group, as siblings of `<dt>` and `<dd>`.** Fourteen groups did it. Every top-level check passed: the `<dl>`'s direct children were all `<div>`, and each `<div>` did contain a `<dt>` and a `<dd>`. The rule it missed is that **a group may contain *nothing else***. Re-read today (`api-reference-spec-panel/index.html`, the `<dl class="params">` blocks from line 1017): the `<ul>` and the `<details>` now sit **inside the `<dd>`**, and the §11 script's `groups holding anything ELSE` line reads **3** — all three in `hospitality-liquid-glass`, none in `api-reference-spec-panel`. The fix was one indent, not a rewrite, exactly as §2 says. Keep the check anyway: it is the one that passes every top-level inspection, and the count moved once already.
- **A bare `grep` over-counts this element, in a way that is easy to miss.** `grep -oE '<dl[ >]' */index.html | wc -l` returns **79**; there are **76** real elements. The three extra matches are `<dl>` written *inside* comments — a CSS comment in `api-reference-spec-panel` (line 327), an HTML comment in `dataplatform-trust-centre-audit` (line 576), and a CSS comment in `manufacturer-spec-catalog` (line 199). All three files do also ship real `<dl>`s, so the **file** count of 19 is unaffected; the **element** count is not. (It was **78** / two extras when this file was first written — the drift is the point.) The file-level census is the robust one; the element-level census needs the script in §11.

The two zero rows are the interesting ones. **No template in the library has ever written a group with two values or two terms** — so nobody has hit the placement bug §5 and §8 gotcha 3 are about, and every hand-rolled `<dl>` in the library is one editorial edit (a second phone number, a lunch service, a symbol beside a parameter name) away from breaking its own alignment.

---

## 1. The decision, before any CSS — `<dl>` vs `<table>` vs `<ul>`

Nineteen templates each re-made this call silently. Make it out loud:

| Shape of the data | Element | The tell |
|---|---|---|
| Every row is **term → value about ONE subject** | **`<dl>`** | you could put the subject's name in a heading above the list and every row would still make sense |
| **Two or more axes**, and rows are comparable **to each other** | **`<table>`** — with a `<caption>` and `<th scope="col"\|"row">` | a row only means something *relative to the other rows*; you would want to sort it |
| The "term" is only a **label for reading rhythm**, and nothing pairs | **`<ul>`** | you can delete the label and lose formatting, not meaning |

The one-line test: **can you read a single row aloud as "⟨term⟩: ⟨value⟩" and have it be true?** Yes → `<dl>`. If reading a row aloud needs you to first say a *column* heading and a *row* heading, it is a table, and it belongs in [`pricing-tier-grid.md`](./pricing-tier-grid.md) §9, not here.

```html
<!-- ✓ RIGHT — one subject (this product), every row a fact about it. -->
<dl class="spec__list"> <div class="spec__row"><dt>⟨Bore⟩</dt><dd>⟨63.0 mm⟩</dd></div> … </dl>

<!-- ✗ WRONG — three plans compared on the same features is two axes. A <dl> here
     throws away the comparison, which is the only reason the section exists. -->
<dl> <dt>⟨Starter⟩</dt><dd>⟨5 seats⟩</dd> <dt>⟨Studio⟩</dt><dd>⟨25 seats⟩</dd> … </dl>
```

**And a `<dl>` is not a layout device.** If you are reaching for it because the two-column look is convenient but the rows are not term/value pairs, you want a plain grid of `<p>`s. The element is cheap to type and expensive to be wrong about, because it is the one structure here that *promises* something to a screen reader.

---

## 2. The markup — the `<div>` group is the only legal way to style a row

Per the [HTML Living Standard's content model for `dl`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-dl-element), a `<dl>` holds **either** groups of one-or-more `<dt>` followed by one-or-more `<dd>` (optionally intermixed with script-supporting elements), **or** one-or-more `<div>` elements. Five consequences, all load-bearing:

1. **`<div>` is the only wrapper.** Not `<li>`, not `<p>`, not `<span>`, not a `<section>`. If you need a box per row — a border, a hover tint, `padding`, a nested grid — it is a `<div>` or it is nothing.
2. **And the group holds nothing but `<dt>` and `<dd>`.** This is the half that gets missed, because every obvious check passes without it: the `<dl>`'s direct children are `<div>`s, and each `<div>` does contain a term and a value. Put a `<ul>` of constraints or a `<details>` of child fields *beside* them and the group is no longer a group. **3 groups in 1 template still do this today, and 14 more did until `api-reference-spec-panel` re-indented them** (§0). **Everything extra belongs inside a `<dd>`**, which takes flow content — a list, a `<details>`, a nested `<dl>`, all fine in there, none of them fine next to it.
3. **You pick one form per `<dl>` and stay in it.** The spec's content model is *either / or*; a `<dl>` with some bare `<dt>`/`<dd>` and some `<div>`-wrapped groups is not conforming. The library is clean on this today (**0 / 76**) — and it is one hurried edit from not being, because both forms look identical in a browser.
4. **Multiple `<dd>` per `<dt>` is legal and means "alternative values"** — two phone numbers, a lunch and a dinner service, two closing dates. Multiple paragraphs of *one* value go inside a single `<dd>`, not in a second one.
5. **Multiple `<dt>` per `<dd>` is legal and means "synonyms"** — a name and its symbol, two weekdays that share one value. Both need a style rule (§5), and **0 / 19 templates have ever written either**, which is why every hand-rolled version in the library breaks the first time someone does.

```html
<!-- ✓ the div-group form: one styleable box per row -->
<dl class="spec__list">
  <div class="spec__row"><dt>⟨Term⟩</dt><dd>⟨Value⟩</dd></div>

  <!-- two values for one term -->
  <div class="spec__row"><dt>⟨Term⟩</dt><dd>⟨Value A⟩</dd><dd>⟨Value B⟩</dd></div>

  <!-- two terms for one value -->
  <div class="spec__row"><dt>⟨Term⟩</dt><dt>⟨Synonym⟩</dt><dd>⟨Value⟩</dd></div>
</dl>

<!-- ✗ what hospitality-liquid-glass ships: a <dl> whose groups hold no dt and no dd.
     It renders. It pairs nothing. -->
<dl class="hero-meta"><div><strong>⟨Term⟩</strong>⟨value⟩</div></dl>

<!-- ✗ the subtler one — 14 groups in api-reference-spec-panel shipped this until it
     was re-indented: extra content as a SIBLING of dt/dd inside the group.
     Passes every top-level check; still invalid. -->
<div class="spec__row">
  <dt>⟨Term⟩</dt><dd>⟨Value⟩</dd>
  <ul class="cons">…</ul>          <!-- ✗ not allowed here -->
  <details class="child">…</details><!-- ✗ nor here -->
</div>

<!-- ✓ the fix is one indent: everything extra lives INSIDE the <dd>. -->
<div class="spec__row">
  <dt>⟨Term⟩</dt>
  <dd>
    ⟨Value⟩
    <ul class="cons">…</ul>
    <details class="child"><summary>⟨2 child fields⟩</summary>
      <dl class="spec__list spec__list--sub">…</dl>
    </details>
  </dd>
</div>
```

**Nesting is legal and useful — inside a `<dd>`.** `<dd>` takes flow content, so a `<details>`, a `<ul>` or a whole second `<dl>` is at home in there. Just know that a nested `<dl>` starts its own grid: it does **not** inherit the outer list's track (§5), and it should not try to — a sub-spec that lines up with its parent's column reads as one flat list, which is the opposite of what nesting is for. Give it its own `--spec-track`.

---

## 3. The AT contract — a list of pairs, announced as pairs

A `<dl>` announces term/definition pairs, and a reader moves through it expecting short term, short value, next pair. Three rules follow.

- **Terms are terms.** A `<dt>` that is a sentence, or a `<dd>` holding three paragraphs, is an article wearing a list's markup — the structure now promises a scannable pairing and delivers prose, which is worse than a plain `<p>` would have been. If a value genuinely needs paragraphs, the section is not a spec list; it is a set of headings and body copy.
- **A standalone `<dl>` needs a name, and the name must have somewhere to live.** §6 puts `aria-labelledby` on the wrapping **`<section>`**, pointing at the real `<h2>` — a named `<section>` is a region, and that is not in doubt. The only three named `<dl>`s in the library (`api-reference-spec-panel`, `aria-labelledby="path-h"` and two siblings) put the attribute on the **`<dl>` itself**, which is a different bet: it depends on `dl` mapping to a role that accepts an author-supplied name, and that is precisely the mapping the next bullet says not to assume. Both point at a real heading, which is the part that matters. What definitely does **not** survive is `aria-label` on a bare `<div>`: the generic role is nameless per ARIA and the label is excluded from the accessibility tree. That failure is measured and written up in [`credibility-strip-without-logos.md`](./credibility-strip-without-logos.md) **§9 gotcha 4** — do not re-learn it here.
- **Do not add a role to the `<dl>` on the strength of anything you have read, including this line.** The mapping of `dl`/`dt`/`dd` to ARIA has moved across HTML-AAM revisions and engines do not all agree. The safe build is: real heading, `aria-labelledby` on the wrapping `<section>`, no invented role — then **open the browser's accessibility pane and listen to it in a real screen reader.** If you cannot verify a mapping, do not assert one.

Sanity check: the block should read as *⟨section name⟩* → *⟨term⟩* → *⟨value⟩* → *⟨term⟩* → *⟨value⟩*. If you hear the section's name repeated per row, or hear nothing at all before the first term, the naming is wrong.

---

## 4. The type — why a spec list reads as data and not as prose

**`font-variant-numeric: tabular-nums` on the `<dd>`.** In a proportional face, `1` is narrower than `8`, so `23`, `41` and `188` start at the same x and end nowhere near each other — the eye reads a ragged paragraph instead of a column. Tabular figures give every digit the same advance width, and the values line up down the register without a single extra rule. Add `lining-nums` where the face defaults to oldstyle (text figures with descenders), or your "spec sheet" is set in a face that drops the 3 and the 9 below the baseline. **5 of the 19** templates aim this at the values; the rest either skip it or spend it on a headline.

```css
.spec__d { font-variant-numeric: tabular-nums lining-nums; }
```

**Units live inside the `<dd>`, bound to the figure.** Never as a separate row (`⟨Bore⟩ / 63.0` then `⟨Unit⟩ / mm` is two facts pretending to be one), and never as a bare space that can break across a line:

```html
<dd class="spec__d">⟨63.0⟩&nbsp;<span class="spec__unit">⟨mm⟩</span></dd>
```

The `&nbsp;` is the load-bearing part — `<span>` alone does not stop a line break. The span is only there so the unit can be set quieter than the figure; delete it and the markup is still correct.

**The term is set as a label, the value as content.** In §6 that is: mono face, uppercase, `letter-spacing: .08em`, semibold, muted; against sans, sentence case, normal weight, ink, one step larger. Five axes of difference — which is what lets §5 drop the two-column layout entirely and still keep the pairing legible.

---

## 5. The reflow — two columns and stacked, from one DOM

**One markup, two states, no duplicate rows anywhere.** The default is *stacked* (narrow-first), and the two-column state is added by a **container query**, not a media query — this component turns up full-bleed *and* in a 300px sidebar rail on the same page, and only the container knows which.

The shared track is the whole trick:

```css
.spec__list { grid-template-columns: minmax(min-content, var(--spec-track)) 1fr; }  /* the parent owns the tracks */
.spec__row  { grid-column: 1 / -1; grid-template-columns: var(--spec-track) 1fr; }  /* every row SPANS them — ungated */
@supports (grid-template-columns: subgrid){
  .spec__row{ grid-template-columns: subgrid; }                                     /* …and READS them, where it can */
}
```

**Exactly one declaration is gated, and it is the enhancement.** `grid-column: 1 / -1` is what makes a row occupy the parent's whole width; put it inside the `@supports` block with the subgrid value and a browser without subgrid skips both, the rows stop spanning, and auto-placement packs two of them per line. That is measured, and it is §8 gotcha 7 — it is also invisible on the subgrid path, which is why it survived four review passes.

`minmax(min-content, 14ch)` means: **the track is 14ch, and refuses to squeeze a term below its own min-content width.** Measured on the §6 block at a 1262px viewport (`--window-size=1280`) — the hours list resolved its term track to **106.641px**, exactly 14ch of the list's font, and the parameter list to **108px**; the metadata rail, which contains the long term `⟨Registration number⟩`, resolved to **126.938px** — and *every row in that list* moved with it, its `<dd>` left edges reducing to the single value **166.938px**. That is subgrid earning its place: one long term widens one column, not one row.

**Without subgrid**, each row sizes its own tracks, so the column only agrees if the track is a fixed measure. The fallback pins it at `var(--spec-track)` and lets a long term wrap. **Measured by deleting the `@supports` block outright** — not by overriding `grid-template-columns` back, which leaves the rest of the block applying and measures a path no browser takes — same page, same window (Chrome `--headless=new`, `--window-size=1280,1600` → `innerWidth` 1262, each list 1182px wide):

| | subgrid path (as shipped) | `@supports` block deleted |
|---|---|---|
| `grid-template-columns`, all three lists | `126.938px` / `106.641px` / `108px` + `1fr` | **`106.641px 1075.36px` on all three** |
| distinct `<dt>` left edges per list | **1** (40) | **1** (40) |
| distinct `<dd>` left edges per list | **1** each (166.938 / 146.641 / 148) | **1** each — **146.641 on all three** |
| register-rule gaps | `[1,1,0,1]` `[0,1,1]` `[1,1]` | **identical** — every gap ≤ 1px, i.e. continuous |
| list heights | 203.172 / 181.875 / 142.766 | 218.172 / 181.875 / **158.766** |

So the fallback keeps the value column straight and pays for it in height: the metadata rail grows one line (203.172 → 218.172px) because `⟨Registration number⟩` wraps inside the pinned track, and the parameter list grows one line (142.766 → 158.766px) because its min-content term wanted 108px and gets 106.641px. The hours list, whose terms already fit, is byte-identical at 181.875px. Both paths keep the value column straight; the difference is *which* gives — the column (subgrid) or the term (fallback).

**Stacked, the pairing must survive without the columns.** Measured two ways, because **the track width is a property of the harness, not of the component**: `.spec` pads with `clamp(1.25rem, 4vw, 2.5rem)`, and `vw` resolves against the **viewport**, never the container. In a 375px column inside a 1262px window the padding clamps to its 40px ceiling and the list is one **295px** track; in a **real 375px viewport** (the same block inside a 375px-wide `<iframe>`, measured) 4vw is 15px, the clamp floors at its 20px minimum, and the list is one **335px** track. Quote neither number as "the 375px width". What holds on both, and is the actual claim: **one** track, `<dt>` and `<dd>` on the same left edge (40px in the column, 20px in the real viewport — flush either way, no indent), the register rule computed to `border-inline-start: 0px`, and `scrollWidth === clientWidth` on the list in both harnesses (295 = 295 and 335 = 335) and on the document of the real 375px viewport (375 = 375). The distinction is carried entirely by type: mono/sans, uppercase/sentence, 600/400, muted/ink, .8125rem/.9375rem. **Indentation is not on that list, on purpose** — it is the one differentiator that dies at 375px, because there is no room to spend on it.

**The signature move — the register rule.** One hairline runs the full height of the list at the column boundary, made of the `<dd>`s' own `border-inline-start`. It is continuous only because every row reads the same track, and it disappears in the stacked state because there is no column boundary to draw. Two lines keep it unbroken, and both were found by rendering rather than by reasoning (§8 gotchas 3 and 4).

---

## 6. The complete, copy-paste-runnable block

> **Demo honesty (read before you paste).** Every term, figure, unit, time and chip below is a `⟨placeholder⟩` — **with one exception you have to handle yourself.** The `datetime` attributes in section B (`"12:00"`, `"14:30"`, `"18:00"`, `"23:00"`) are **not** `⟨⟩`-marked, because they cannot be: a `⟨⟩` inside `datetime` is a non-conforming value, and §7b is the section telling you never to ship one. They are real, conforming time strings — which means the demo carries a **machine-readable opening-hours claim** that the visible `⟨⟩` marks do not cover. Replace them with yours, or delete the `<time>` elements. **No brand, company, place, certificate or standard is named anywhere in this recipe** — a spec sheet is the single easiest place on a page to state a capability nobody measured, and a tolerance or an opening time typed into a demo has a way of shipping. Do not paste a real-looking part number, certification, registration, or "open until" into a template. If it ships inside a demo template, the page carries its fictional-demo marker in the footer.

Paste both blocks into one file and open it from the filesystem — no build, no CDN, no JavaScript. The house convention for real type is a Google Fonts `<link>` plus a system fallback; the stacks below are the fallback half, and everything measured in this recipe was measured on them.

### 6a. Markup

```html
<!-- ⟨FICTIONAL DEMO CONTENT — replace every ⟨placeholder⟩ before shipping.⟩ -->

<!-- A · at-a-glance metadata rail -->
<section class="spec" aria-labelledby="spec-a-h">
  <h2 class="spec__h" id="spec-a-h">⟨At a glance⟩</h2>
  <dl class="spec__list">
    <div class="spec__row"><dt class="spec__t">⟨Founded⟩</dt><dd class="spec__d">⟨0000⟩</dd></div>
    <div class="spec__row"><dt class="spec__t">⟨Partners⟩</dt><dd class="spec__d">⟨0⟩</dd></div>

    <!-- TWO VALUES, ONE TERM — legal, and unexercised in all 19 templates -->
    <div class="spec__row">
      <dt class="spec__t">⟨Studios⟩</dt>
      <dd class="spec__d">⟨First⟩</dd>
      <dd class="spec__d">⟨Second⟩</dd>
    </div>

    <!-- a term whose min-content exceeds the track: the column widens, the rows agree -->
    <div class="spec__row">
      <dt class="spec__t">⟨Registration number⟩</dt>
      <dd class="spec__d">⟨000-000-000⟩ <a href="⟨#notes⟩">⟨see the note⟩</a></dd>
    </div>
  </dl>
</section>

<!-- B · opening hours -->
<section class="spec" aria-labelledby="spec-b-h">
  <h2 class="spec__h" id="spec-b-h">⟨Opening hours⟩</h2>
  <dl class="spec__list">
    <!-- ⟨The datetime="…" values below are placeholders too. They are spelled as real
         conforming time strings BECAUSE a ⟨⟩ in datetime is non-conforming (§7b) — so
         they are the one thing the ⟨⟩ marks cannot flag. Replace or delete them.⟩ -->

    <!-- a split service is TWO <dd>, not one <dd> with a slash in it -->
    <div class="spec__row">
      <dt class="spec__t">⟨Tuesday to Friday⟩</dt>
      <dd class="spec__d"><time datetime="12:00">⟨12:00⟩</time>&ndash;<time datetime="14:30">⟨14:30⟩</time></dd>
      <dd class="spec__d"><time datetime="18:00">⟨18:00⟩</time>&ndash;<time datetime="23:00">⟨23:00⟩</time></dd>
    </div>
    <div class="spec__row">
      <dt class="spec__t">⟨Saturday⟩</dt>
      <dd class="spec__d"><time datetime="18:00">⟨18:00⟩</time>&ndash;<time datetime="23:00">⟨23:00⟩</time></dd>
    </div>

    <!-- TWO TERMS, ONE VALUE — and a closed day carries no <time> at all -->
    <div class="spec__row">
      <dt class="spec__t">⟨Sunday⟩</dt>
      <dt class="spec__t">⟨Monday⟩</dt>
      <dd class="spec__d">⟨Closed⟩</dd>
    </div>
  </dl>
</section>

<!-- C · parameter / spec list with a type chip -->
<section class="spec" aria-labelledby="spec-c-h">
  <h2 class="spec__h" id="spec-c-h">⟨Parameters⟩</h2>
  <dl class="spec__list">
    <div class="spec__row">
      <dt class="spec__t">⟨Bore⟩</dt>
      <dd class="spec__d"><span class="spec__chip">⟨length⟩</span>⟨00.0⟩&nbsp;<span class="spec__unit">⟨mm⟩</span></dd>
    </div>
    <div class="spec__row">
      <dt class="spec__t">⟨Tolerance⟩</dt>
      <dt class="spec__t">⟨Symbol⟩</dt>
      <dd class="spec__d"><span class="spec__chip">⟨range⟩</span>⟨0.00⟩&nbsp;<span class="spec__unit">⟨mm⟩</span></dd>
    </div>
    <div class="spec__row">
      <dt class="spec__t">⟨Mode⟩</dt>
      <dd class="spec__d"><span class="spec__chip">⟨enum⟩</span>⟨first / second⟩</dd>
    </div>
  </dl>
</section>
```

### 6b. CSS

```css
/* ── Tokens ─────────────────────────────────────────────────────────────────
   Direction: a drafting sheet's title block — cool paper, mono labels,
   hairlines, one continuous register rule. Contrast figures are computed
   WCAG ratios for these exact values. Change a colour, recompute.          */
.spec{
  --spec-paper:    #e9ecef;  /* section ground                                        */
  --spec-ink:      #16191d;  /* values + focus ring — 14.87:1 on paper, 13.52:1 on tint */
  --spec-term:     #4e565f;  /* terms + units      —  6.28:1 on paper,  5.71:1 on tint  */
  --spec-link:     #0d4f57;  /* link text          —  7.79:1 on paper,  7.08:1 on tint  */
  --spec-rule:     #75818b;  /* hairlines (non-text) — 3.36:1 on paper, 3.05:1 on tint  */
  --spec-tint:     #dde2e6;  /* hover / focus-within row ground — 1.10:1 vs paper       */
  --spec-chip-bg:  #ccd2d8;
  --spec-chip-ink: #2b3138;  /* on the chip        —  8.62:1                            */

  --spec-mono: ui-monospace,"Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;
  --spec-sans: system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;

  --spec-track:  14ch;       /* ONE token: the parent's track AND the fallback's (§5) */
  --spec-gutter: 1.25rem;
  --spec-pad:    .55rem;

  container: specbox / inline-size;   /* the component decides by ITS width, not the page's */
  padding: clamp(1.25rem, 4vw, 2.5rem);
  background: var(--spec-paper);
  color: var(--spec-ink);
  font-family: var(--spec-sans);
}
.spec__h{ margin: 0 0 .9rem; font-size: 1.0625rem; line-height: 1.2; }
.spec a{ color: var(--spec-link); }
/* The ring lands on --spec-paper (14.87:1), on --spec-tint when the row is
   hovered or focused (13.52:1), and — where the 3px offset grazes them — on
   --spec-rule (4.42:1) and --spec-chip-bg (11.57:1). All four clear 3:1.   */
.spec a:focus-visible{ outline: 2px solid var(--spec-ink); outline-offset: 3px; }

/* ── The list ────────────────────────────────────────────────────────────────
   The mono face is set HERE, on the grid container, because `14ch` in
   grid-template-columns resolves against THIS element's font — not the
   <dt>'s. See §8 gotcha 1; it is the non-obvious one.                       */
.spec__list{
  margin: 0;                                  /* <dl> UA default: margin-block 1em */
  font-family: var(--spec-mono);
  font-size: .8125rem;
  display: grid;
  grid-template-columns: 1fr;                 /* STACKED = the default state */
  border-block-start: 1px solid var(--spec-rule);
}

/* ── The row — a <div>, because nothing else may wrap a group (§2) ───────── */
.spec__row{
  display: grid;
  grid-template-columns: 1fr;                 /* stacked; @container upgrades it, @supports swaps in subgrid */
  grid-auto-flow: row dense;                  /* NOT decorative — see §8 gotcha 3 */
  border-block-end: 1px solid var(--spec-rule);
}

.spec__t{
  margin: 0;
  padding-block: var(--spec-pad) 0;
  font: inherit;                              /* the mono face from the list … */
  font-weight: 600;                           /* … then override, order matters */
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--spec-term);
  overflow-wrap: break-word;                  /* the no-subgrid path's safety valve (§5) */
}
.spec__d{
  margin: 0;                                  /* <dd> UA default: margin-inline-start 40px */
  padding-block: 0 var(--spec-pad);
  font-family: var(--spec-sans);
  font-size: .9375rem;
  line-height: 1.45;
  color: var(--spec-ink);
  font-variant-numeric: tabular-nums lining-nums;   /* §4 */
}
/* stacked, a second term or a second value sits tight under the first */
.spec__t + .spec__t,
.spec__d + .spec__d{ padding-block-start: 0; }

.spec__unit{ color: var(--spec-term); font-size: .85em; }
.spec__chip{
  display: inline-block; margin-inline-end: .5em;
  padding: .1em .5em; border-radius: 2px;
  background: var(--spec-chip-bg); color: var(--spec-chip-ink);
  font: 600 .6875rem/1.5 var(--spec-mono);
  letter-spacing: .06em; text-transform: uppercase;
}

/* ── Two columns, decided by the COMPONENT's width ──────────────────────── */
@container specbox (min-width: 30rem){
  .spec__list{ grid-template-columns: minmax(min-content, var(--spec-track)) 1fr; }
  /* grid-column is NOT gated on @supports. A row must span both of the parent's
     tracks on BOTH paths — gate it and a no-subgrid browser auto-places two
     rows per line and the whole list shears (§5, §8 gotcha 7).              */
  .spec__row { grid-column: 1 / -1; grid-template-columns: var(--spec-track) 1fr; }  /* the no-subgrid value */

  .spec__t{ grid-column: 1; padding-block: var(--spec-pad); padding-inline-end: 1rem; }
  .spec__d{
    grid-column: 2; padding-block: var(--spec-pad);
    padding-inline-start: var(--spec-gutter);
    border-inline-start: 1px solid var(--spec-rule);   /* THE REGISTER RULE */
  }
  /* The last value fills the rest of its group's rows, so the register rule
     has no gap beside a group with two terms and one value. §8 gotcha 4.   */
  .spec__d:last-of-type{ grid-row-end: span 100; }

  .spec__t + .spec__t,
  .spec__d + .spec__d{ padding-block-start: 0; }
}

/* ── The shared track. ONE declaration is gated, and it is the enhancement:
      the row's own tracks become the parent's. LAST on purpose: @supports and
      @container add no specificity, so this (0,1,0) rule beats the identical
      (0,1,0) rules above on source order alone. Do not move it up — and do
      not move anything else down into it (§8 gotcha 7).                    */
@supports (grid-template-columns: subgrid){
  .spec__row{ grid-template-columns: subgrid; }
}

/* ── The one effect, and its real fallback ───────────────────────────────
   The BEHAVIOUR (the ground changes) is unconditional. Only the MOTION is
   gated — so under `reduce` the tint still appears, instantly. That is a
   substitution, not a deletion, and it needs no `reduce` block to undo.   */
.spec__row:focus-within{ background: var(--spec-tint); }
@media (hover: hover){ .spec__row:hover{ background: var(--spec-tint); } }
@media (prefers-reduced-motion: no-preference){
  .spec__row{ transition: background-color .18s cubic-bezier(.22,.61,.36,1); }
}
```

**This block was rendered and measured before it was published**, not merely reasoned about — and the figures below come from the **verbatim §6a + §6b text extracted straight out of this file**, not from a tidied development copy. The harness extracts the two fenced blocks by string index, asserts the fix lines are present, writes one page per variant, and runs Chrome `--headless=new --window-size=1280,1600 --force-prefers-reduced-motion --dump-dom` with an inline measurement script — on the system fallback faces, no webfont. `innerWidth` is **1262** and each list is **1182px** wide; the stacked readings come from the same markup inside a fixed 375px column, and the real-viewport readings from a 375px-wide `<iframe>`. Absolute page offsets are therefore *not* quoted below — they move with the harness. Deltas, track widths and left edges are. What that caught, and what it confirmed:

- **Three real defects in my own design, every one of them invisible in review**, each isolated by re-running the published page with exactly one line changed: without `grid-row-end: span 100` the register rule breaks by **25.797px** beside the two-term group; without `grid-auto-flow: row dense` it breaks by **34.594px** at the same place; and gating `grid-column: 1 / -1` behind `@supports` alongside the subgrid value **shears the whole no-subgrid layout** while measuring perfect on the subgrid path (§8 gotcha 7 — the one that survived four review passes). A fourth attempt that never shipped: a `::after` spanner at `grid-row: 1 / span 100` **measured 0px tall and drew nothing.** All four are written up as §8 gotchas 3, 4 and 7 with their numbers.
- **The shared track holds:** across the three lists, `<dt>` left edges reduce to **one** distinct value each (40) and `<dd>` left edges to **one** each (166.938 / 146.641 / 148px), including the list whose track widened to **126.938px** for a long term while the others sat at 106.641px and 108px.
- **Two terms, one value:** the value box measures **58.391px** = the first term's row (33.594) + the second's (24.797), exactly — so the register rule runs unbroken past it. The shipped block's gap readings on the three two-column lists are `[1,1,0,1]`, `[0,1,1]` and `[1,1]`; **1px is the row rule itself, so every gap ≤ 1 means continuous.**
- **Over-spanning costs nothing:** list height minus the sum of its rows minus the 1px top rule read **0.0px** on all six lists (the three two-column lists at 1262px and the same three stacked in a 375px column). Empty implicit rows are zero-height.
- **It needs no CSS reset.** `box-sizing` on the `<dd>` computes to `content-box` — the block ships no `* { box-sizing: border-box }` and does not want one — and `scrollWidth === clientWidth` on all six lists and on the page. Grid stretches an item's *margin* box to its track, so the value's padding and its register-rule border cannot push it out.
- **Stacked:** one track, `<dt>` and `<dd>` flush on the same left edge, `border-inline-start` computed to `0px`, no overflow on the list or the page — in a 375px column inside the 1262px window (295px track, edges at 40px) *and* in a real 375px viewport measured inside a 375px `<iframe>` (335px track, edges at 20px). The two differ only because `4vw` in the section's padding resolves against the viewport (§5).
- **Reduced motion:** `transition-property` reads `all` and `transition-duration` reads `0s` — the transition rule does not apply, and the hover ground still changes.
- One trap for whoever repeats this: **Chrome headless on this Windows box clamps the viewport to 504px** — re-verified today, `--window-size=375,900` still reports `innerWidth` **504**. The stacked branch *does* still fire — the container query threshold is 30rem = 480px against `.spec`'s **content box**, which at 504 works out to 448.688px — but it fires at the wrong width, so every `vw`- and viewport-derived number you then print is measured at 504 rather than 375. The qualitative narrow-state checks are valid; the figures are not. Two ways out, and they measure different things: a **fixed-width column** inside a wider window gives you the container query's narrow branch but keeps the *outer* viewport for every `vw` in the file, while a **375px-wide `<iframe>`** gives you a genuine 375px viewport (`innerWidth` reads 375 inside it) and resolves `vw` honestly. Use the iframe whenever a `vw`, `svh` or media query is in play.

---

## 7. The three shapes (all keep §6's CSS unchanged)

### 7a. At-a-glance metadata rail
Section A above. The default. Short terms, short values, mostly numbers — which is exactly the case `tabular-nums` exists for. Drop it in a sidebar and the container query stacks it with no extra rule; drop it full-bleed and it is two columns.

### 7b. Opening hours, with a real `<time>` per row
Section B above. Three things it gets right that a hand-rolled version usually does not:

- **A split service is two `<dd>`, not one `<dd>` with a slash in it.** They are alternative values for one day; the markup can say so.
- **Two days that share a value are two `<dt>`.** Not one `<dt>` reading `⟨Sunday⟩ & ⟨Monday⟩`.
- **A closed day carries no `<time>` at all.** `<time datetime="">` on the word "Closed" is a machine-readable claim about a time that does not exist.

**`datetime` values, precisely.** A time-of-day is a valid time string — `datetime="18:00"`. A **duration** is *not* free-form. Read at the [WHATWG durations](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#durations) definition on 2026-07-28: the `P` form is "a U+0050 LATIN CAPITAL LETTER P character followed by" subcomponents of **days** (`D`), then optionally "a U+0054 LATIN CAPITAL LETTER T character followed by" **hours**, **minutes** and **seconds** — that is the whole list. The *other* form, the human-readable "duration time component", is the one that has weeks: "U+0057 LATIN CAPITAL LETTER W character or a U+0077 LATIN SMALL LETTER W character. Weeks. The scale is 604800." **So weeks exist in HTML durations — just not in the `P` form** — which makes `datetime="P2W"` non-conforming and `datetime="2w"` the conforming way to say two weeks. (Those are different claims from "unparseable": a given engine may or may not salvage a non-conforming value, and you should not depend on either behaviour. Check the value against the spec, not against whether it looks fine in DevTools.)

**It is worth grepping for, because the library is not clean.** Run from the skill root:

```bash
grep -rnoE 'datetime="P[0-9]+W"' references/          # 12 hits on 2026-07-28
grep -rnoE 'datetime="P[0-9]+W"' references/templates/*/index.html | wc -l   # 0
```

**Expect the total to drift — it counts the warnings as well as the bugs, including this page.** Today's 12 decompose as **8 warnings + 4 live**. The eight are files *warning* about the form: `build-pipeline.md` (1), `recipes/person-roster-grid.md` (1), three `TEMPLATE.md`s — `careers-instrument-panel`, `dataplatform-trust-centre-audit`, `logistics-case-study-evidence` (1 each) — and **this recipe** (3: one in the `P`-form paragraph above, two in the live-hits paragraph below). Edit a warning and the total moves without a single bug being fixed or introduced; the number that matters is the second command, and it is **0** — no shipped page carries one.

The remaining **four are live**, all in [`process-step-sequence.md`](./process-step-sequence.md): `datetime="P2W"`, `"P4W"` and `"P1W"` in its §6a demo markup (lines 237, 252, 260) and its §7b sentence teaching `datetime="P2W"` as the way to write two weeks (line 436). Copy that block and you inherit the bug. Write `2w` / `4w` / `1w`, or drop the `<time>`.

**And a closing time after midnight is a trap the element cannot solve.** `<time datetime="00:30">` says half past midnight with no day attached, so a machine reading it will place the close *before* the open. Either give the pair real datetimes with dates, or write the value as text and drop the `<time>` — a wrong machine-readable value is worse than none.

### 7c. Parameter / spec list with a type chip
Section C above. The chip carries the value's **type** (`⟨length⟩`, `⟨range⟩`, `⟨enum⟩`) and sits inside the `<dd>` as ordinary text, so it is announced as part of the value — which is correct, because the type *is* part of the value. Do not `aria-hidden` it and do not make it a `<dt>`; it is not the term.

If a parameter needs child fields, nest a second `<dl>` inside the `<dd>` (legal — see §2) rather than flattening them into dotted paths. Give the nested list its own `--spec-track` override; it must **not** line up with its parent's column, or the nesting stops reading as nesting.

---

## 8. Gotchas (read before you ship)

- **1 · `14ch` in `grid-template-columns` resolves in the *grid container's* font, not the `<dt>`'s — so a mono-labelled list sized in `ch` is usually sized in the wrong font.** `ch` is the advance of the `0` glyph **in the font of the element the property is used on**, and a custom property does not freeze that: `--spec-track: 14ch` is declared on `.spec` (which is set in the sans face) and resolves wherever it is *substituted*. Measured directly on the published page — the same `var(--spec-track)` gives **106.6px in a mono context and 98.1px in a sans context**: the mono track is 8.5px, or **8.7%, wider**, a difference that reads as "the designer picked an odd number", not as a bug. (The size of the swing depends entirely on the two faces; re-measure with yours.) The fix in §6b is one line and easy to undo by accident: **the mono face is declared on `.spec__list`, the grid container**, and `.spec__d` re-declares the sans face for the values — which is why the shipped term tracks resolve to 106.641px, the mono figure, and not 98.1px. If you ever move the mono declaration down onto `.spec__t`, change `--spec-track` to a fixed `rem`/`px` in the same edit.

- **2 · The `<dl>` and `<dd>` UA defaults will quietly wreck the grid.** `<dl>` ships `margin-block: 1em` and `<dd>` ships `margin-inline-start: 40px`. In a stacked layout that 40px reads as a deliberate indent, so nobody deletes it — and then at the two-column breakpoint every value is 40px off its own track and the register rule cuts through the text. Both resets are in §6b (`.spec__list{margin:0}`, `.spec__d{margin:0}`); if you rebuild from scratch, write them first.

- **3 · `grid-auto-flow: row dense` is load-bearing for a two-term group, and it is the least obvious line in the file.** With plain `row` (sparse) placement, the auto-placement cursor has already advanced past row 1 by the time the `<dd>` is placed, so the value lands beside the **second** term. Measured by re-running the published page with `dense` removed and nothing else changed: the hours list's two-term value dropped **33.594px** — exactly one term-row — onto the second term's row, its height fell from **58.391px to 39.344px**, and the parameter list's register-rule gaps went from `[1,1]` to `[34.594,1]`. (Deltas, not page offsets: the absolute `top` of that box is a fact about the test page, not about the component, and it will not reproduce in your harness.) `dense` restarts the placement search from the top of the group for each item, so the value returns to the first term's row. It changes nothing for a one-term row and nothing for a two-value row (both measured identical either way), and it cannot reorder the DOM, so the reading order a screen reader gets is unaffected.

- **4 · The obvious way to draw a continuous column rule draws nothing, and it measures 0px so you will not see it in the styles panel.** The natural instinct is one grid item spanning every row: `.spec__list::after{ grid-column:2; grid-row:1 / span 100; border-inline-start:1px … }`. It fails for a reason worth internalising — **a definitely-placed grid item is placed first, and auto-placement then refuses to overlap it**, so all the rows (which span `1 / -1`) get pushed past row 100, the pseudo is left spanning 100 empty tracks, and its used height is **0**. Measured with a real element in that exact position: box height **0px**, while the rows sat at their normal offsets as though it were not there. The version that works puts the rule on the `<dd>`s and makes the last value in each group fill the group: `.spec__d:last-of-type{ grid-row-end: span 100 }` — remove just that line from the published page and the parameter list's gaps go from `[1,1]` to `[1,25.797]`. Two things about it. **`grid-row-end: -1` is not a tidier spelling of the same thing — it is actively worse.** A negative line number counts back from the end of the *explicit* grid, and these rows are implicit, so it resolves somewhere you did not mean: swapping it in on the published page turned the metadata rail's gap readings from `[1,1,0,1]` into `[1, 34.594, -72.938, 40.344]` — **negative gaps**, i.e. values overlapping each other. And **over-spanning is free**: measured cost across all six lists on the test page, **0.0px** of extra height (list height − Σ row heights − the 1px top rule), because empty implicit rows are zero-height.

- **5 · The two-column rules must be gated on the container query — and the bug that follows if they are not is hidden by subgrid until the day subgrid is missing.** Everything that names column 2 (`grid-column`, the register-rule border, the inline padding) lives inside `@container specbox (min-width: 30rem)` in §6b. Leak `grid-column: 2` out of it and here is what actually happens, measured both ways: **on the subgrid path, nothing** — a subgridded axis clamps an out-of-range placement into the tracks it inherited, so the stacked list still reads one 295px track with `<dt>` and `<dd>` flush at 40px, and you will never see it. **On the `@supports` fallback path the same leak shreds the layout**: the row is an ordinary grid, `grid-column: 2` in a one-track grid creates an *implicit* second column, and the stacked row's tracks resolve to `252.656px 42.3438px` — the values crushed into a 42px gutter at the far edge, their left offsets scattered across **four different values** (292.656 / 316.906 / 276.141 / 150.938) instead of one. **And there is no horizontal overflow to warn you** — the implicit track absorbs the width, so `scrollWidth === clientWidth` stays true on the list (295 = 295) *and* on the document (1262 = 1262). A leak like this is therefore invisible in the engine you are testing in and catastrophic in the one you are not. **Check inside your container and media queries when you sweep**, not just at the top level — and test the fallback path the only way that works, by deleting the `@supports` block (gotcha 7), not by overriding one property back.

- **6 · `@supports` and `@container` add no specificity, so the subgrid block wins on source order and nothing else.** `.spec__row` inside `@supports` is `(0,1,0)`, identical to the `.spec__row` rules above it and to the one inside the container query. Move the `@supports` block above the `@container` block and the container query's `var(--spec-track) 1fr` overrides subgrid everywhere. Measured by actually reordering the two blocks on the published page: every row's computed `grid-template-columns` flips from `subgrid` to `106.641px 1075.36px` — the first number is the one to read, the second is just whatever width is left and moves with your window — and the metadata rail's shared track collapses from **126.938px back to 106.641px**, its `<dd>` left edges from 166.938 to 146.641, and its height grows 203.172 → 218.172px. The long-term case, the one reason to use subgrid at all, is silently gone: the reordered page measures **identically to the no-subgrid fallback** (§5). **The layout still looks right at a glance**, which is the danger. If that ordering makes you nervous in a large sheet, double the class (`.spec__row.spec__row`, `(0,2,0)`) and stop depending on position.

- **7 · Only the *enhancement* goes inside `@supports` — put `grid-column: 1 / -1` in there with the subgrid value and the fallback you are advertising does not exist.** This is not hypothetical: **it is what this recipe shipped for four revisions.** `@supports (grid-template-columns: subgrid){ .spec__row{ grid-column: 1 / -1; grid-template-columns: subgrid; } }` reads like one coherent upgrade, and it is two declarations doing unrelated jobs — *spanning* the parent's tracks, and *inheriting* them. A browser without subgrid skips both, so the rows never span, and auto-placement puts **two rows on every line**. Measured by rebuilding that exact version and deleting the `@supports` block: the metadata rail collapses **203.172px → 112.234px**, its rows resolve to `106.641px 79.8594px` inside a parent that now reads `186.5px 995.5px`, `<dt>` left edges take **two** values (40 and 226.5) instead of one, `<dd>` left edges **two** (146.641 and 333.141), and the register-rule gaps go **negative** — `[-39.344, 1, 0, -69.891]` on the rail, `[0, -113.391, 1]` on the hours list, `[-74.391, 1]` on the parameters. And, as in gotcha 5, **`scrollWidth === clientWidth` throughout** (1182 = 1182): nothing overflows, nothing warns. On the subgrid path the same defective CSS measures **byte-identical to the correct version** — every track, every left edge, every gap — which is precisely why it survived: the only engine in the room was the one that hides it. **The general rule:** before you gate a declaration, ask what the *ungated* state renders, and verify it by deleting the `@supports` block outright. Overriding one property back "to simulate the fallback" leaves the other declarations of the block applying, and measures a path no browser takes.

---

## 9. Support — stated honestly, and re-checkable

Verified **2026-07-28** on MDN. **Re-confirm on MDN BCD / webstatus.dev at write time — do not paste this table as gospel.** The only valid Baseline states are **Limited availability**, **Newly available**, and **Widely available**; there is no fourth.

| Feature | Baseline (as read on MDN, 2026-07-28) |
|---|---|
| `subgrid` (§5) | **Widely available** — "available across browsers since September 2023" |
| `container-type` / container queries (§5, §6b) | **Widely available** — "available across browsers since February 2023", with MDN's own rider that some parts may have varying support |
| `font-variant-numeric` (§4) | **Widely available** — "available across browsers since January 2020" |
| `<dl>` `<div>`-wrapped groups (§2) | not a Baseline-tracked CSS feature — it is the HTML content model; read it at the [WHATWG `dl` definition](https://html.spec.whatwg.org/multipage/grouping-content.html#the-dl-element) |
| `<time>` valid duration strings (§7b) | likewise a spec question, not a support question — [WHATWG durations](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#durations) |

The `@supports` fallback in §6b means subgrid is an enhancement, not a requirement — **measured with the block deleted, not inferred**: every row still spans both parent tracks (`grid-column: 1 / -1` is ungated, §8 gotcha 7), pins its own track at `--spec-track`, and long terms wrap, so all three lists land one `<dd>` left edge apiece at 146.641px and every register-rule gap stays ≤ 1px (§5). The container query has **no** fallback here, and does not need one at this Baseline — but if your floor is older than February 2023, swap `@container specbox (min-width: 30rem)` for `@media (min-width: 48rem)` and accept that a narrow sidebar instance will be wrong.

**No fabricated support claims.** Do not print a version number, a flag name, a date, or a byte size you have not just confirmed. If you cannot confirm it, write "check on webstatus.dev / MDN BCD" and move on.

---

## 10. Before you ship this (checklist — full gate is [`craft-and-performance.md`](../craft-and-performance.md))

Section-specific only. Run the general a11y / Core Web Vitals gate after this one.

- [ ] **The element is the right one.** Read one row aloud as "⟨term⟩: ⟨value⟩". If it needs a column heading *and* a row heading to make sense, it is a `<table>` — go to [`pricing-tier-grid.md`](./pricing-tier-grid.md) §9 and build it with a `<caption>` and `<th scope>`.
- [ ] **One form per `<dl>`.** Either every group is `<div>`-wrapped or none is — never both in one list. Nothing but `<div>` wraps a group.
- [ ] **Every `<div>` inside a `<dl>` contains at least one `<dt>` and at least one `<dd>`.** This is the check `hospitality-liquid-glass` fails three times; the script in §11 finds it.
- [ ] **…and contains *nothing else*.** No `<ul>`, no `<details>`, no `<p>`, no `<span>` beside the `<dt>`/`<dd>` — this is the check `api-reference-spec-panel` failed **14 times** before it re-indented them into the `<dd>` (§0), and it passes every top-level inspection either way. Move the extra content inside a `<dd>`. Run the §11 script and read the `groups holding anything ELSE` line; **0** is the only passing value.
- [ ] **Terms are terms.** No `<dt>` that is a sentence, no `<dd>` holding multiple paragraphs. If a value needs paragraphs, this is not a spec list.
- [ ] **The list is named by a real heading** via `aria-labelledby` on the wrapping `<section>` — not by `aria-label` on a bare `<div>`, which the accessibility tree discards. Confirm in the accessibility pane, and listen to it in a real screen reader before you claim it works.
- [ ] **UA defaults reset:** `margin: 0` on the `<dl>`, `margin: 0` on the `<dd>` (its default `margin-inline-start: 40px` is the one that breaks the grid at the breakpoint).
- [ ] **`tabular-nums` is on the `<dd>`**, plus `lining-nums` if the face defaults to oldstyle. Put four values of different digit widths in a row and check they align down the column.
- [ ] **Units are inside the `<dd>`, bound with `&nbsp;`** — never a separate row, never a bare space that can break.
- [ ] **The `ch` track resolves in the terms' own font.** Grep for where the mono face is declared: if it is on `.spec__t` and `--spec-track` is in `ch` on `.spec__list`, the track is measured in the wrong font (§8 gotcha 1). Fix one or the other in the same edit.
- [ ] **One shared track, proven.** In DevTools, list every `<dd>`'s left offset: there must be exactly **one** distinct value. Then lengthen one term past the track and re-check — still one value, on a wider column.
- [ ] **Add a second `<dd>` and a second `<dt>` to a live row and reload.** Both must stay in their own columns, the value must sit beside the *first* term, and the register rule must have no gap. This is the case **0 of 19** templates have ever exercised.
- [ ] **Everything that names column 2 sits inside the container query** — `grid-column`, the register-rule border, the inline padding. Check inside the query, not only above it.
- [ ] **Test the `@supports` fallback by DELETING the `@supports` block, not by overriding one property back.** Overriding `grid-template-columns` leaves every other declaration in the block applying, so it measures a path no browser takes — that is how this recipe certified a broken fallback for four revisions (§8 gotcha 7). Comment the whole block out, reload, and read: every `<dt>` left offset must reduce to **one** value and every `<dd>` left offset to **one** value per list, and every register-rule gap must stay ≤ 1px. Two distinct `<dt>` left edges, or any negative gap, means a declaration the fallback needed is trapped inside the block.
- [ ] **Nothing inside `@supports` except the enhancement itself.** Here that is exactly one declaration, `grid-template-columns: subgrid`. `grid-column: 1 / -1` lives in the `@container` block, because the row must span the parent's tracks on **both** paths. Read the block and count: more than one declaration in there is a question to answer, not a style.
- [ ] **Subgrid hides a leaked column rule and the fallback does not.** A `grid-column: 2` that escaped the container query clamps harmlessly on the subgrid path and shreds the stacked fallback into a 42px gutter — with `scrollWidth === clientWidth` throughout, so there is no overflow to warn you (§8 gotcha 5). Sweep for column-naming declarations *inside* your queries, then check both paths.
- [ ] **The `@supports (subgrid)` block is the last of the three `.spec__row` rules.** They are all `(0,1,0)` and neither at-rule adds specificity — order is the only thing deciding this. Reorder it above the container query and the page measures identically to the no-subgrid fallback, while still looking right.
- [ ] **Responsive to 375px** — stacked, one track, `<dt>` and `<dd>` on the same left edge, no horizontal overflow on the list *or* the page body. Verify the viewport you think you set: some headless setups clamp it (504px here), which still crosses the container-query threshold but makes every figure you print a 504px figure. And if any `vw`, `svh` or media query is in play, a narrow *column* is not a narrow *viewport* — measure in a real one (a 375px `<iframe>` works) before you print a track width (§5).
- [ ] **The stacked state still distinguishes term from value** by weight, colour, case, face or size — **not by indentation alone**, which is the differentiator that dies first at narrow widths.
- [ ] **Reduced motion keeps the behaviour and drops the motion.** Flip the OS flag: the row ground must still change on hover/focus, instantly. A zeroed duration that deletes the state change instead is the failure this row exists to catch.
- [ ] **No-JS end state is the only state.** There is no JavaScript in this recipe; if you added some, gate every hidden state behind a `.js` class set by an inline `<head>` script ([`process-step-sequence.md`](./process-step-sequence.md) §5) — do not invent a second mechanism.
- [ ] **Contrast obeys what you wrote.** If you changed a token, recompute the ratio and update the comment beside it. Check `:focus-visible` against **every** ground it can land on — here `--spec-paper`, `--spec-tint`, `--spec-rule` and `--spec-chip-bg`, because `outline-offset: 3px` puts the ring outside the element.
- [ ] **Every `<time datetime>` is a conforming value for what it claims.** Times of day are time strings; durations use `P…T…` with days/hours/minutes/seconds or the `w`/`d`/`h`/`m`/`s` form — **`P2W` is not a valid duration string.** A closing time after midnight has no day in a bare time string: give it a full datetime or drop the `<time>`.
- [ ] **…and every `datetime` is a placeholder you actually replaced.** A `⟨⟩` mark cannot go inside `datetime` without making the value non-conforming, so the machine-readable half of every `<time>` in §6a is spelled as a real value and is the one thing the placeholder marks do not flag. Grep your page for `datetime=` and read each one against the real hours. A demo's opening time is still a claim.
- [ ] **No fabricated support claims.** Baseline stated only as *Limited* / *Newly available* / *Widely available*, re-confirmed on MDN BCD / webstatus.dev at write time. No invented version numbers, dates, or byte sizes; no ARIA role asserted for `dl`/`dt`/`dd` on memory rather than on a spec read plus a screen-reader check.
- [ ] **No fabricated spec claims.** A spec sheet is a list of assertions. Every tolerance, dimension, capacity, opening time, registration number, certificate and standard is something you can evidence, or it stays a marked `⟨placeholder⟩` and the page carries its fictional-demo marker. Wrapping an invented figure in `tabular-nums` and a hairline makes it *look* measured — that is worse than plain text, not better. Web-verify any brand or organisation name against its real industry before it goes near a demo; this recipe ships **zero** names for exactly that reason.
- [ ] **Then run the full [`craft-and-performance.md`](../craft-and-performance.md) pre-ship checklist** — one `<h1>` + landmarks (`validation-gates.md` **G42**), the focus ring (**G41**), contrast against the worst ground behind it (**G18**), CLS (**G49**) and the 375px reflow (**G28**) all apply to lists too.

---

## 11. Re-measure §0

Run from `references/templates/`. Comments are the output **on 2026-07-28 at 64 templates**; the denominator moved 61 → 64 *during* the writing of this file, so treat every figure as a snapshot to be replaced, not a constant to be trusted.

```bash
ls */index.html | wc -l                                        # 64  denominator

# The headline count. File-level, and robust: a <dl> written inside a comment
# still means the file ships one somewhere, so this number does not drift.
grep -ilE '<dl[ >]' */index.html | wc -l                       # 19  <- the row this recipe answers

# The ELEMENT count is NOT robust to a bare grep: 79 raw matches, 76 real.
grep -oE '<dl[ >]' */index.html | wc -l                        # 79  (was 78 — a comment was added)
grep -oE '</dl>'   */index.html | wc -l                        # 76
# the three extras are <dl> inside comments — find them, don't assume them.
# This is the line that finds them, rather than trusting the list below:
for f in */index.html; do o=$(grep -coE '<dl[ >]' $f); c=$(grep -coE '</dl>' $f);
  [ "$o" != "$c" ] && echo "$f open=$o close=$c"; done
#   api-reference-spec-panel/index.html:327         (CSS comment)
#   dataplatform-trust-centre-audit/index.html:576  (HTML comment)
#   manufacturer-spec-catalog/index.html:199        (CSS comment)

# Why the tabular half of this problem is already solved and the <dl> half is not
grep -ilE '<table[ >]' */index.html | wc -l                                    # 13
grep -ilE '<table[ >]' */index.html | xargs grep -lE '<th[^>]*scope=' | wc -l  # 13
grep -ilE '<table[ >]' */index.html | xargs grep -lE '<caption[ >]'  | wc -l   # 12  (fitness-bold: none)

# Type + layout vocabulary
grep -l 'tabular-nums' */index.html | wc -l                                    # 43 / 64
grep -ilE '<dl[ >]' */index.html | xargs grep -l 'tabular-nums' | wc -l        # 18 / 19
grep -l 'subgrid' */index.html | wc -l                                         # 0  / 64

# Still uncovered in the ledger, for comparison — this row beats all of them.
# NOTE the asymmetry: the <dl> and <details> rows count ELEMENTS, so they are real.
# The gallery/lightbox/masonry rows are CLASS-NAME proxies and undercount by
# construction — a gallery built without the word "gallery" in a class is invisible
# to them (34 files ship a <figure>). Treat them as a floor, not a census.
grep -ilE '<details' */index.html | wc -l                                      # 10  FAQ content
grep -ilE 'class="[^"]*gallery|id="[^"]*gallery' */index.html | wc -l          # 5   gallery shell (floor)
grep -ilE 'lightbox' */index.html | wc -l                                      # 1   do-not-build
grep -ilE 'masonry'  */index.html | wc -l                                      # 0   do-not-build
```

The element-level sub-census — the div-vs-flat split, the mixed-form check, the malformed-group check, the accessible-name count, and the multi-`<dt>` / multi-`<dd>` rows — **cannot be done with grep**, because it needs nesting and comment awareness (`api-reference-spec-panel` nests four `<dl class="subdl">` inside an outer one, which a naive non-greedy regex miscounts). Save this as `dl-census.py` beside the templates and run it:

```python
"""Definition-list census over references/templates/*/index.html.
Run from references/templates/.  Nesting-aware; ignores <dl> written inside
HTML comments or inside <style>, both of which a bare grep counts."""
import re, glob, os

files = sorted(f.replace(os.sep, '/') for f in glob.glob('*/index.html'))
dl_files, blocks = [], []
for f in files:
    s = open(f, encoding='utf-8', errors='replace').read()
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<style[ >].*?</style>', '', s, flags=re.S | re.I)
    if not re.search(r'<dl[ >]', s, re.I):
        continue
    dl_files.append(f)
    stack = []
    for m in re.finditer(r'</?dl[ >]', s, re.I):
        if m.group(0).startswith('</'):
            if stack: blocks.append((f, s[stack.pop():m.end()]))
        else:
            stack.append(m.start())

def kids(block):                      # direct child element names of the <dl>
    inner = block[block.index('>') + 1:block.rindex('</dl>')]
    depth, out = 0, []
    for m in re.finditer(r'</?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(/?)>', inner):
        name, closing, selfc = m.group(1).lower(), m.group(0)[1] == '/', m.group(2)
        if closing: depth -= 1; continue
        if depth == 0: out.append(name)
        if not selfc and name not in ('br','hr','img','input','meta','link','source'):
            depth += 1
    return out

ALLOWED = {'dt', 'dd', 'script', 'template'}    # everything a group may hold
divform = flat = mixed = 0
missing, extra, named = [], [], []
for f, b in blocks:
    k = kids(b)
    has_div, has_pair = 'div' in k, ('dt' in k or 'dd' in k)
    if has_div and has_pair: mixed += 1
    elif has_div:
        divform += 1
        for g in re.findall(r'<div[ >][^>]*>.*?</div>', b, re.S | re.I):
            if not re.search(r'<dt[ >]', g, re.I) or not re.search(r'<dd[ >]', g, re.I):
                missing.append((f, ' '.join(g.split())[:80]))
            illegal = sorted({x for x in kids('<dl>' + g[g.index('>') + 1:] + '</dl>')
                              if x not in ALLOWED})
            if illegal: extra.append((f, illegal))
    elif has_pair: flat += 1
    m = re.match(r'<dl\b[^>]*>', b)
    if m and ('aria-label' in m.group(0) or 'aria-labelledby' in m.group(0)):
        named.append((f, m.group(0)))

def adjacent(b, tag):                 # a group with two <dd> (or two <dt>) in a row
    seq = [t.lower() for t in re.findall(r'<(dt|dd)[ >]', b, re.I)]
    return any(a == tag and c == tag for a, c in zip(seq, seq[1:]))

print('templates                      ', len(files))                        # 64
print('templates shipping a <dl>      ', len(dl_files))                     # 19
print('<dl> elements (nesting-aware)  ', len(blocks))                       # 76
print('  div-group form               ', divform)                           # 38
print('  flat dt/dd form              ', flat)                              # 38
print('  MIXED (content-model bug)    ', mixed)                             # 0
print('groups with no dt or no dd     ', len(missing))                      # 3  (hospitality-liquid-glass)
print('groups holding anything ELSE   ', len(extra),
      sorted({f.split("/")[0] for f, _ in extra}))                          # 3  ['hospitality-liquid-glass']  (was 17 across 2)
print('<dl>s with an accessible name  ', len(named), 'of', len(blocks))     # 3 of 76 (all api-reference-spec-panel)
print('files with two <dd> in a group ', len({f for f, b in blocks if adjacent(b, 'dd')}))  # 0
print('files with two <dt> in a group ', len({f for f, b in blocks if adjacent(b, 'dt')}))  # 0
print('files with <time> in a <dl>    ', len({f for f, b in blocks if re.search(r'<time[ >]', b, re.I)}))  # 4
```

Three traps when you re-run it. **The `<dl>`-in-a-comment matches** are why the script strips comments and `<style>` before counting anything. **Nesting** is why it uses a stack rather than a non-greedy regex — the regex reports 75 where the truth is 76. And **the two zero rows are the ones to re-check by hand**: they say nobody has written a multi-value or synonym group *yet*, and the moment one lands, the placement rules in §5 and §8 gotchas 3 and 4 stop being theory for this library and start being the fix.
