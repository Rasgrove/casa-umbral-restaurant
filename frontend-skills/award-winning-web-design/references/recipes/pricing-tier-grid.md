# Recipe — Pricing tier grid (plans, the recommended tier, an honest comparison)

**What this builds:** one complete, copy-paste-runnable pricing section — a `<ul>` of plan cards where the price is a **phrase a screen reader reads correctly** (currency + amount + period, in that order, in one paragraph), the recommended tier is emphasised **without colour alone and without breaking the grid rhythm**, every card is equal-height with the CTA on the same baseline no matter how uneven the feature lists are, and a monthly/yearly toggle that runs on **zero JavaScript**, is announced by a real radio group, and degrades to showing **both** prices rather than one wrong one. Plus the comparison-table variant with a sticky header row, and the honesty rules a clone-and-adapt library has to carry with a section that quotes money. **When to use:** any priced band — SaaS tiers, ticket levels, membership, care levels, a service menu with packages — inside a single self-contained `index.html`.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap plans, prices, currency, copy, and breakpoints for the brief.

> **Cross-links (read alongside):** the card *shell* (elevation, hover, corner language) is [`component-patterns.md`](../component-patterns.md) **§(e) Card / tile hover system** — a plan is a card; don't re-cut the shell here. That file's own scope note says it holds "no pricing table"; this is where that section lives, and its [Duplication ledger](../component-patterns.md#duplication-ledger--the-recipe-queue) is the row this recipe closes. The `<fieldset>`/`<legend>`/native-radio grammar of the billing control — and the argument for not rebuilding it as a custom widget — is [`filterable-listing-index.md`](./filterable-listing-index.md) **§2 *Markup — real fieldsets, no custom dropdown widgets***; the per-field error/announcement contract, if your CTA opens a form, is [`accessible-form-validation.md`](./accessible-form-validation.md) **§2**. Animated or JS-formatted figures (decimals, thousands separators, currency) are [`scroll-count-up.md`](./scroll-count-up.md) **§4** — and its **§3** law ("the final number, immediately") is the same law §6 below applies to a price. The hidden-controls-never-hidden-content inversion is [`filterable-listing-index.md`](./filterable-listing-index.md) **§1**, which states it exactly: *"Nothing that carries *content* is ever hidden — only *controls*, and only until they are known to work."* Fluid type, `tabular-nums`, and measure are [`typography-and-layout.md`](../typography-and-layout.md). Curve and duration tokens are [`motion-easing-and-timing.md`](../motion-easing-and-timing.md) **§1–§3**. Contrast authoring and `light-dark()` theming are [`color-systems.md`](../color-systems.md). If the owner must edit her own prices, the annotation contract is [`client-editable-sites.md`](../client-editable-sites.md) — read §10 gotcha 5 below **before** you put a `data-e` key on a price. The full a11y / CWV gate is [`craft-and-performance.md`](../craft-and-performance.md) **"Pre-ship checklist"**; §10 here points at it, it does not replace it.

---

## 0. Why this recipe exists (the measured numbers)

Measured **2026-07-28** against `references/templates/*/*.html` — **59 files across 58 templates**. That glob, not `*/index.html`, is deliberate: the ledger's own scope caveat warns that `payroll-pricing-ledger/` ships a second page, `pricing.html`, and *that* is where its real tier grid lives. Measuring index pages alone silently drops the single most complete pricing implementation in the library. Every figure reproduces from the command printed beside it in §11.

> **A dated snapshot, not a constant.** The library grows — the ledger read `11 / 52` when it queued this row. Re-run §11 and edit these numbers in place rather than trusting them.

| Finding | Measured | Signal (proxy caveats) |
|---|---|---|
| Files matching the structural pricing signal | **12 / 59**, in **12 templates** | `(class\|id)="… \b(pricing\|tier\|plan)s? …"`. This is the ledger's signal and it is the good one. The word-only `pricing\|price-(card\|table\|tier\|grid)` proxy returns **13** and is wrong in *both* directions — nav labels and prose on one side, 4 real grids that never spell the word on the other |
| **Templates that actually ship a band of ≥2 priced plans** | **11 / 58** | by inspection (list in §11). The twelfth match, `home-services-trust`, uses `.pricing` + `.price-grid` for a **guarantees** grid with no plans in it |
| Elements carrying a bare `tier` / `plan` class token | **36** on index pages | `\b(tier\|plan)\b`, excluding `sponsor*` / `plan-fig` / the container plurals — and **3 of the 36 are floor plans**, not price plans (§10, the collision) |
| Distinct spellings of "this one is featured" | **8** — `feat`, `feature`, `featured`, `plan--feat`, `rec`, `tier--feature`, `tier--featured`, `tier--rec` | one job, eight modifiers, nothing greppable |
| Distinct container names for the plan row | **6** — `pricing`, `plans`, `tiers`, `grid12 tiers`, `price-grid`, `teaser` | plus one band (`senior-living-largeprint`) with no container class at all |
| Plans given a **real heading** | **5 / 11** | the other 6 name the plan with `div.plan__name`, `span.tier-name`, `span.tname`, `div.pname`, `div.tier__name`, `span.name` — **6 more spellings**, none of them a heading, so no plan is in the document outline |
| The plan row marked up as a **list** | **0 / 11** | every one is a `<div>` of `<div>`s or `<article>`s, so nothing announces "3 items" |
| Monthly / yearly **billing toggle** | **1 / 59** | `payroll-pricing-ledger/pricing.html` only — a `<fieldset><legend>Billing cycle</legend>` + two radios, driven by JS. See the prior-art note below; every other pricing band in the library shows exactly one period |
| **Sticky comparison-table header** | **2 / 59** | `manufacturer-spec-catalog/index.html` and `payroll-pricing-ledger/pricing.html` — the only precedents |
| Excluded-feature rows whose marker is `aria-hidden` with **no text equivalent** | **2 / 2** in the only template that has them | `brutalist-soft`: `<li><span class="no" aria-hidden="true">–</span> Custom domain</li>`. A screen reader hears **"Custom domain"** on the free plan, identically to an included feature. The *only* thing separating "you get this" from "you don't" is a hidden glyph. Highest-severity defect in the set; §5 fixes it |

Two readings worth acting on. **First, the vocabulary is worse than the marquee's**: 8 featured-modifiers × 6 container names × 6 non-heading name spellings, with `plan` meaning "floor plan" in one template and "price plan" in four others, and `tier` meaning both "ticket tier" and "sponsorship tier" inside a *single* template (`event-conference`). **Second, the section that carries the money has the weakest semantics on the page**: 6 of 11 plans have no heading, 0 of 11 rows are lists, and the one template that tells the reader what is *excluded* tells only the sighted reader.

**Prior art — read it before you read the rest of this file.** `payroll-pricing-ledger/pricing.html` already does most of what §1–§3 argue for, and it did it first: `<article class="tier" aria-labelledby="t2-name">` with a real `<h3>`, the price as `<p class="amt"><span class="fig">£144.00</span> <span class="amt__per">a month</span></p>`, a printed working (`£39.00 base + 25 × £4.20 each`), an `sr-only` `aria-live="polite"` line for the recalculation, all money held as **integer pence** (`function money(p){ return GBP.format(p/100); }` — never floats), a `.sample` "demo figures" marker, and a hint under the billing control that says exactly this: *"The saving is printed as arithmetic on each plan, not as a percentage."* Adopt those decisions; this recipe's job is to make them the default rather than one template's good taste.

It also contains the **exact bug §10 gotcha 1 is about**, which is the most useful thing in it. Its render loop sets the period correctly but hard-codes the working's period:

```js
t.querySelector('[data-per]').textContent  = yr ? 'a year' : 'a month';   // correct
t.querySelector('[data-calc]').textContent = calc + ', a month';          // ALWAYS "a month"
```

Switch to yearly at 25 people and the Self-run card reads **"£829.50 a year"** above **"£19.00 base + 25 × £2.40 each, a month"** — a working that evaluates to £79.00, under a headline of £829.50. Both numbers are true; the card no longer lets you get from one to the other, which was the entire point of printing the working. The toggle desynced from the *label*, not the *figure*, which is why it survives a visual review.

---

## 1. The semantic spine (non-negotiable)

One canonical, greppable BEM vocabulary, replacing the 6 container names, 7 featured-modifiers, and 6 name spellings:

```
.pricing                 ← the <section>
  .pricing__h            ← the real <h2>
  .pricing__billing      ← the <fieldset> billing toggle (§4)
  .pricing__grid         ← the <ul>
    .plan                ← the <article> (one plan);  .plan--rec = recommended
      .plan__badge       ← real text, never colour alone (§3)
      .plan__name        ← the real <h3>
      .plan__prices      ← wrapper; holds BOTH period variants
        .plan__price     ←   the <p>;  --mo / --yr
          .plan__amount  ←     currency + figure
          .plan__per     ←     the period, spelled in words
          .plan__calc    ←     the worked total for per-seat plans (§2)
      .plan__desc
      .plan__feats       ← the <ul>;  .plan__feat, .plan__feat--no
      .plan__note
      .plan__cta         ← always the LAST row (§3)
```

**Element rules, each with its reason:**

- **The row is a `<ul>`, each plan an `<article>` with a real `<h3>`.** A screen reader then announces "list, 3 items" and the plan names land in the document outline, so a reader can jump between plans by heading. Ten of the eleven measured bands are `<div>`s inside a `<div>`: nothing announces how many plans there are and nothing is navigable. `<article>` because a plan is a self-contained, independently distributable unit of content — and `aria-labelledby` pointing at its own `<h3>` gives the region a name without inventing one.
- **`role="list"` on both `<ul>`s.** `list-style: none` strips list semantics in some engines; the explicit role restores them.
- **The badge is real text in the accessibility tree** — never `aria-hidden`, never a pure background colour. `festival-maximalism` ships `<span class="flag" aria-hidden="true">Best value` on its featured tier: the only remaining signal that the tier is special is its background colour, which is exactly the WCAG "colour alone" failure.
- **Never nest a `<p>` in a `<p>`.** The price is one `<p>` with `display: block` **spans** inside it — valid HTML (spans are phrasing content) that lays out as three stacked lines and reads as one paragraph. `.plan__calc` in particular *must* be a `<span>` inside the price paragraph, not a sibling `<p>` — see §10, gotcha 3, where making it a sibling silently dropped it below the CTA in a real render.
- **Label the section with `aria-labelledby` pointing at a real `<h2>`.** If the design hides the heading, keep the `<h2>` and apply `.sr-only`; never ship a heading-less landmark:

  ```css
  .sr-only{
    position:absolute; width:1px; height:1px; padding:0; margin:-1px;
    overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0;
  }
  ```

---

## 2. The price as a phrase (the part everyone gets wrong)

**The rule: the price must be readable as one sentence, in reading order, with the currency and the period in it.** The failing idiom — measured in 9 of the 11 bands, in six different spellings — is a big number in one element and an abbreviation in another:

```html
<!-- ✗ WRONG. Four separate problems, none of which show up visually. -->
<div class="tier__price">$0.90<span>/model/mo</span></div>
```

1. **`/mo` is not a word.** Screen readers do not agree on the solidus: it is variously read as "slash", as nothing, or as a pause. "Zero point nine zero slash model slash mo" is not a price, and "$0.90" alone is a *lie* — it omits the unit the customer is billed per.
2. **The unit is separated from the figure.** A user navigating by element, by table cell, or by touch-exploration on mobile can land on `$0.90` with nothing else in the announcement.
3. **It cannot carry two periods.** With the amount and the suffix fused into one text run there is nowhere to put the yearly price, so a toggle has to *rewrite* the node — and that is where the desync in §10 gotcha 1 lives.
4. **It cannot be translated or localised.** "mo" is English; the symbol position (`$39` vs `39 €`) is locale-specific and is baked into the DOM order here.

The fix is not ARIA. It is **writing the price out**:

```html
<p class="plan__price plan__price--mo">
  <span class="plan__amount">€39</span>
  <span class="plan__per">per seat, a month, billed monthly</span>
  <span class="plan__calc">5 seats × €39 = €195 a month</span>
</p>
```

Announced: *"€39 per seat, a month, billed monthly. 5 seats times €39 equals €195 a month."* Every fact the sighted reader gets, in the same order, with no ARIA, no visually-hidden duplicate, no translation trap, and full text selection.

- **Currency lives inside `.plan__amount`, as a character, in the order the locale writes it.** `€` and `£` and `$` are announced as "euro" / "pound" / "dollar" by mainstream screen readers; a CSS `::before { content: '€' }` is **not** — it is generated content, whose announcement MDN describes as inconsistent across AT/browser pairs, and it is untranslatable. Never put currency in CSS.
- **`font-variant-numeric: tabular-nums lining-nums`** on the amount and on every numeric table cell, so `€1,200` and `€39` share a decimal grid and the column reads as a column. This is the one place a proportional figure looks like a typographic mistake. (**37 of the 58** templates already set `tabular-nums` somewhere — `grep -rl 'tabular-nums' templates/*/index.html | wc -l` — so this is established house practice, not a novelty; the gap is the ones with a comparison table, which need it most and are the likeliest to miss it.)
- **`.plan__calc` is where the per-seat arithmetic gets printed.** `payroll-pricing-ledger` is the library's precedent and the right instinct — it prints `£19.00 base + 25 × £2.40 each` under `£79.00`, so the reader can check the number instead of trusting it. Do the same for anything that is not a flat fee.
- **Do not compute the yearly price in JavaScript from the monthly one.** Both figures are authored, side by side, in the DOM. See §10 gotcha 1.

---

## 3. The recommended tier — emphasis that does not break the grid

Three things, in this order of importance:

- **A text badge.** `<p class="plan__badge">Recommended</p>`, first child of the card so it is announced before the plan name, in the accessibility tree, never `aria-hidden`. Colour and tint are *reinforcement*; the word is the signal.
- **A ring, not a resize.** `.plan--rec { box-shadow: 0 0 0 2px var(--p-accent) }` paints outside the border box and changes **no** layout: the card stays exactly the same size as its neighbours and the grid rhythm is untouched. The idiom to refuse is `transform: scale(1.05)` on the featured card — it breaks the column rhythm, blurs the text at non-integer scales, and pushes its own shadow over the neighbour's focus ring. Thickening the border instead (`border-width: 1px → 3px`) shifts every child by 2px and is the same bug wearing a different hat.
- **A reserved badge lane in *every* card.** The first grid row is `minmax(var(--p-badge-lane), auto)` — present whether the card has a badge or not. Without it, the two unbadged cards' names sit ~30px higher than the badged one and the whole row looks broken. Verified: with the lane, `.plan__name` tops read **357, 357, 357** at 1280px in the render below; the price tops read **388, 388, 388**.

**The CTA is the last grid row, always.** Put an optional `.plan__note` *above* the CTA, not below it. It is tempting to write "Cancel any time" under the button — do that and the noted card's button floats 24px above its neighbours', because its note occupies a row beneath it. Measured in the diagnostic pass that found this (a taller test card, so the absolute values differ from §7b's published-block render): CTA bottoms `814, 790, 814` before the fix, `814, 814, 814` after moving the note to row 6. The load-bearing fact is that the three become **equal**, not the pixel value — §7b re-measures the published block and reports `792, 792, 792`.

---

## 4. The billing toggle — zero JS, announced, never a trap

The whole control is CSS. The invariant that makes it safe:

> **Either the toggle exists and exactly one period shows, or the toggle does not exist and BOTH periods show — never a toggle that does nothing, never a single price with no way to see the other.**

That invariant is enforced by putting the control's visibility *and* the price-hiding rules in **one** `@supports` block, so they live and die together:

```css
.pricing__billing{ display: none; }               /* default: no control */

@supports selector(:has(*)){
  .pricing__billing{ display: block; … }          /* …restored here, by CSS, not JS */
  .pricing:has(.pricing__radio--yr:checked) .plan__price--mo{ display: none; }
  .pricing:has(.pricing__radio--mo:checked) .plan__price--yr{ display: none; }
}
```

- **Announcement comes from a real radio group**, not a live region: `<fieldset>` + `<legend>Billing period</legend>` + two same-`name` radios. Choosing one announces *"Yearly, 2 months free, radio button, 2 of 2, selected"* — the state change is reported by the platform, reliably, in every screen reader, with no `aria-live` to fire twice or not at all. Put the saving **in the radio's own label** (`Yearly — 2 months free`) so it is part of that announcement. If you do add a `role="status"` line as well, treat it as supplementary: announcement on a `display` change is inconsistent across AT/browser pairs and must never be the only signal.
- **It cannot trap anyone.** Native radios: arrow keys move within the group, Tab leaves it, no focus management, no script to fail.
- **Degradation is the finished state.** With `:has()` (or `@supports selector()`) absent the whole block is dropped: the control is `display: none`, neither `display: none` price rule exists, and both prices render with their full period text — *"€39 per seat, a month, billed monthly"* above *"€390 per seat, a year, billed yearly"*. A reader with an old engine sees more, never less. Same with CSS off entirely.
- **Style the radios, don't rebuild them.** `accent-color: var(--p-accent)` recolours the native control and keeps every platform behaviour. (`accent-color` is Baseline widely available — re-check on MDN BCD at write time.) A custom `<div role="radio">` here buys nothing and costs the keyboard model.
- **`:has()` cost is bounded.** Two selectors, scoped to `.pricing`, matching on a `:checked` state that changes only on click. This is not the unbounded `:has()` people worry about.

**If you replace this with JS** (a real `<button aria-pressed>`, a price fetched from an API), the rule from `filterable-listing-index.md` §1 applies unchanged: hide *controls* until they are proven to work, never *content*. The price is content.

---

## 5. Feature lists — the tick must have a word

A tick beside "Custom domain" needs no text equivalent: the feature name is right there and inclusion is the default reading. **A cross does.** Without one, the excluded row is announced identically to an included row — which is what both of `brutalist-soft`'s exclusion rows do today.

```html
<!-- included: glyph is decoration, the row says what it says -->
<li class="plan__feat">
  <svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>Custom domain
</li>

<!-- EXCLUDED: the glyph is the only signal, so it needs a word -->
<li class="plan__feat plan__feat--no">
  <svg class="plan__ico" aria-hidden="true"><use href="#p-cross"/></svg>
  <span class="sr-only">Not included: </span>Custom domain
</li>
```

The prefix (`"Not included: "`, not a trailing suffix) puts the qualifier **before** the feature, so a reader skimming line-starts hears the negation first. Do not reach for `aria-label` on the `<li>` — it would replace the whole row's text and break selection and translation. And do not rely on the muted colour alone: `.plan__feat--no` is dimmed *and* crossed *and* prefixed.

Same contract in the comparison table (§7): `<span class="sr-only">Included</span>` / `Not included` beside every `aria-hidden` glyph cell. An empty cell means nothing to anyone.

---

## 6. Reveal, reduced motion, no-JS — and why the price never fades

Three states, and the default must be the finished one.

```css
/* DEFAULT = final, visible, in position. Nothing is hidden here. */

@media (prefers-reduced-motion: no-preference){
  .js .pricing__grid > li{ translate: 0 1rem; }                  /* (0,2,1) */
  .js .pricing__grid.is-revealed > li{                            /* (0,3,1) — wins */
    translate: none;
    transition: translate .5s var(--p-ease) var(--d, 0s);
  }
}
@media (prefers-reduced-motion: reduce){
  .js .pricing__grid > li{ translate: none; transition: none; }
}
```

**Note what is *not* in that block: `opacity`.** Every other reveal in this library fades. This one deliberately does not, and the reason was rendered, not reasoned: with an `opacity: 0` resting state, a headless render of this exact section — JS enabled, `IntersectionObserver` present and constructed, callback simply not yet fired — produced a page with a heading, a working billing toggle, and **three completely invisible plans**. The screenshot is the argument. `.js` proves scripting is on; it does not prove your observer fired, that an unrelated script didn't throw first, or that a scroll container you didn't expect isn't the observer's root.

So the rule for this section specifically:

> **The pricing block animates position, never presence.** If the reveal never completes, the worst case is three cards sitting 16px low — fully readable, fully clickable, fully crawlable. Verified: with the observer never firing, `li opacity = 1,1,1` and `translate = 0px 16px`.

This is the same law as `scroll-count-up.md` §3 — the number must be the final number immediately, never a stuck `0` — applied to the one number on the page a customer makes a decision with. A stuck `0` is embarrassing; a blank price is a lost sale, and an invisible price is not a price.

**The end state, written down, not a zeroed duration.** The `reduce` block restores `translate: none` explicitly rather than collapsing a duration to `.01ms`. The ledger in `component-patterns.md` measured that blanket reset across nearly the whole template set; it *deletes* an effect instead of *substituting* for it, and — the part that matters — it cannot restore a hidden resting state. Gate the offset behind `no-preference` in the first place and write the finished state down.

**Bootstrap order.** Two scripts, two positions:

```html
<!-- 1. INLINE IN <head>, before first paint. Without it a JS-disabled load
        never sees .js, the offset rule never matches, and the cards render
        exactly where they belong. With it, no flash of the offset state. -->
<script>document.documentElement.classList.add('js');</script>
```

```js
// 2. End of <body>, so .pricing__grid exists when queried.
(function () {
  var grids = document.querySelectorAll('.pricing__grid');
  var motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // No observer, or motion not wanted → settle immediately. Never leave it offset.
  if (!('IntersectionObserver' in window) || !motionOK) {
    for (var i = 0; i < grids.length; i++) grids[i].classList.add('is-revealed');
    return;
  }
  var io = new IntersectionObserver(function (entries, obs) {
    for (var j = 0; j < entries.length; j++) {
      if (!entries[j].isIntersecting) continue;
      entries[j].target.classList.add('is-revealed');
      obs.unobserve(entries[j].target);          // settle once
    }
  }, { threshold: 0.15 });                       // ⟨fire at 15% of the row⟩
  for (var k = 0; k < grids.length; k++) io.observe(grids[k]);
})();
```

Delete the whole script and the section is still correct — that is the test.

---

## 7. The complete, copy-paste-runnable block

> **Demo honesty (read before you paste).** Every plan name, price, feature, and note below is a `⟨placeholder⟩`. No real company, price, or customer count is asserted, and the section carries a visible `sample figures` marker — the house precedent is `payroll-pricing-ledger`, which prints `<span class="sample">demo figures</span>` in its pricing folio. Replace every placeholder with numbers you actually charge, and read §8 before you type the word "popular".

### 7a. Markup

```html
<!-- ⟨FICTIONAL DEMO CONTENT — replace every ⟨placeholder⟩ before shipping.⟩ -->
<section class="pricing" aria-labelledby="pr-h">
  <h2 class="pricing__h" id="pr-h">⟨What it costs⟩ <span class="pricing__sample">sample figures</span></h2>
  <p class="pricing__lede">⟨One line naming the unit you bill per and what is excluded — VAT, setup, overage.⟩</p>

  <!-- Both glyphs defined once, instanced by <use>. Inline SVG: zero external images.
       If you ship the comparison table (§8) on a SEPARATE page, this sprite must go
       with it — a <use href="#p-tick"> whose symbol is on another page renders nothing
       and reports nothing. (§10, gotcha 4.) -->
  <svg class="pricing__sprite" aria-hidden="true" focusable="false">
    <symbol id="p-tick" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M4 12.5l5.2 5.2L20 6.9"/></symbol>
    <symbol id="p-cross" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></symbol>
  </svg>

  <!-- name="⟨pr-billing⟩" must be UNIQUE per pricing section on the page (§10, gotcha 6). -->
  <fieldset class="pricing__billing">
    <legend>Billing period</legend>
    <label class="pricing__opt"><input class="pricing__radio pricing__radio--mo" type="radio" name="pr-billing" checked> Monthly</label>
    <label class="pricing__opt"><input class="pricing__radio pricing__radio--yr" type="radio" name="pr-billing"> Yearly <span class="pricing__save">⟨2 months free⟩</span></label>
  </fieldset>

  <ul class="pricing__grid" role="list">

    <!-- ── Plan 1 — no badge, flat price, one EXCLUDED feature ───────────── -->
    <li style="--d:0s">
      <article class="plan" aria-labelledby="pl-1">
        <h3 class="plan__name" id="pl-1">⟨Starter⟩</h3>
        <div class="plan__prices">
          <p class="plan__price plan__price--mo"><span class="plan__amount">€0</span><span class="plan__per">a month, free forever</span></p>
          <p class="plan__price plan__price--yr"><span class="plan__amount">€0</span><span class="plan__per">a year, free forever</span></p>
        </div>
        <p class="plan__desc">⟨One line. Who this is for, not what it does.⟩</p>
        <ul class="plan__feats" role="list">
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨One project⟩</li>
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Community support⟩</li>
          <li class="plan__feat plan__feat--no"><svg class="plan__ico" aria-hidden="true"><use href="#p-cross"/></svg><span class="sr-only">Not included: </span>⟨Custom domain⟩</li>
        </ul>
        <a class="plan__cta" href="⟨#signup⟩">⟨Start free⟩</a>
      </article>
    </li>

    <!-- ── Plan 2 — RECOMMENDED. Badge is real text; per-seat maths printed. ─ -->
    <li style="--d:.08s">
      <article class="plan plan--rec" aria-labelledby="pl-2">
        <p class="plan__badge">Recommended</p>
        <h3 class="plan__name" id="pl-2">⟨Studio⟩</h3>
        <div class="plan__prices">
          <p class="plan__price plan__price--mo"><span class="plan__amount">€39</span><span class="plan__per">per seat, a month, billed monthly</span><span class="plan__calc">5 seats × €39 = €195 a month</span></p>
          <p class="plan__price plan__price--yr"><span class="plan__amount">€390</span><span class="plan__per">per seat, a year, billed yearly</span><span class="plan__calc">5 seats × €390 = €1,950 a year</span></p>
        </div>
        <p class="plan__desc">⟨A longer line, on purpose — the cards stay equal-height and the buttons stay on one baseline.⟩</p>
        <ul class="plan__feats" role="list">
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Unlimited projects⟩</li>
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Custom domain⟩</li>
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Email support⟩</li>
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Five seats⟩</li>
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Audit log⟩</li>
        </ul>
        <!-- NOTE ABOVE THE CTA. Below it, this card's button floats (§3). -->
        <p class="plan__note">⟨Cancel any time. No card needed for the trial.⟩</p>
        <a class="plan__cta plan__cta--fill" href="⟨#trial⟩">⟨Start a trial⟩</a>
      </article>
    </li>

    <!-- ── Plan 3 — two features only. Explicit grid rows keep its CTA aligned. ─ -->
    <li style="--d:.16s">
      <article class="plan" aria-labelledby="pl-3">
        <h3 class="plan__name" id="pl-3">⟨Enterprise⟩</h3>
        <div class="plan__prices">
          <p class="plan__price plan__price--mo"><span class="plan__amount">€120</span><span class="plan__per">per seat, a month, billed monthly</span></p>
          <p class="plan__price plan__price--yr"><span class="plan__amount">€1,200</span><span class="plan__per">per seat, a year, billed yearly</span></p>
        </div>
        <p class="plan__desc">⟨Short.⟩</p>
        <ul class="plan__feats" role="list">
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨Everything in Studio⟩</li>
          <li class="plan__feat"><svg class="plan__ico" aria-hidden="true"><use href="#p-tick"/></svg>⟨SSO⟩</li>
        </ul>
        <a class="plan__cta" href="⟨#contact⟩">⟨Talk to us⟩</a>
      </article>
    </li>

  </ul>
</section>
```

### 7b. CSS

```css
/* ── Tokens ─────────────────────────────────────────────────────────────────
   Define once near :root (or map onto the template's existing scale). The
   component reads only these names. Ratios below are computed WCAG figures for
   these exact hexes — change a colour, recompute (§10). */
:root{
  --p-paper:      #f2f5f4;  /* page behind the section                          */
  --p-card:       #ffffff;  /* plan surface                                     */
  --p-ink:        #14201f;  /* headings, price   — 16.72:1 on --p-card          */
  --p-muted:      #4c5b59;  /* period, desc      —  7.12:1 on --p-card          */
  --p-rule:       #d5dedb;  /* hairlines (non-text, 1.37:1) AND the default badge
                               ground: --p-ink on it is 12.18:1                  */
  --p-accent:     #0f5c53;  /* CTA, ring, badge  —  7.85:1 on --p-card          */
  --p-accent-ink: #ffffff;  /* text on the filled CTA — 7.85:1 on --p-accent    */
  --p-rec-tint:   #edf4f2;  /* recommended-card ground                          */
  --p-cross:      #6b6560;  /* excluded feature  —  5.74:1 on --p-card          */
  --p-sample:     #7a4a12;  /* the demo marker   —  6.80:1 on --p-paper         */
  --p-gutter:     clamp(1.25rem, 5vw, 3rem);
  --p-badge-lane: 1.9rem;   /* reserved in EVERY card — see §3                  */
  --p-ease:       cubic-bezier(.22,.61,.36,1);   /* motion-easing-and-timing.md §1 */
}

/* ── Section shell ───────────────────────────────────────────────────────── */
.pricing{
  padding-block: clamp(3rem, 8vw, 6rem);
  padding-inline: var(--p-gutter);
  background: var(--p-paper);
  color: var(--p-ink);
}
.pricing__h{ margin:0 0 .5rem; font-size:clamp(1.5rem, 1.1rem + 2vw, 2.25rem); line-height:1.15; text-wrap:balance; }
.pricing__lede{ margin:0 0 1.5rem; max-inline-size:62ch; color:var(--p-muted); }
.pricing__sample{
  display:inline-block; margin-inline-start:.5rem; padding:.1rem .5rem;
  border:1px solid currentColor; border-radius:999px;
  color:var(--p-sample); font-size:.75rem; font-weight:600; letter-spacing:.02em; text-transform:uppercase;
}
/* The sprite must stay in the box tree for <use> to resolve reliably —
   size it to nothing rather than display:none. */
.pricing__sprite{ position:absolute; inline-size:0; block-size:0; overflow:hidden; }

/* ── Billing toggle (§4) ─────────────────────────────────────────────────────
   Control AND price-hiding in ONE @supports block, so they can never disagree.
   Without :has(), nothing here applies: no control, both prices visible.
   ORDER IS LOAD-BEARING: `.pricing__billing` is (0,1,0) in both places and a
   conditional group rule adds NO specificity, so the @supports block wins on
   source order alone. Hoist it above the default and the control stays hidden
   forever WHILE the price rules keep firing — one period shown, no toggle to
   reach the other, and no error anywhere. That is the worse half of §4's
   invariant, not a harmless "both prices visible" fallback. (Measured with the
   block hoisted: toggle display:none, 3 monthly prices visible, 0 annual.) */
.pricing__billing{ display:none; }
@supports selector(:has(*)){
  .pricing__billing{ display:block; margin:0 0 1.75rem; padding:0; border:0; }
  .pricing:has(.pricing__radio--yr:checked) .plan__price--mo{ display:none; }
  .pricing:has(.pricing__radio--mo:checked) .plan__price--yr{ display:none; }
}
.pricing__billing legend{ padding:0; margin-block-end:.5rem; font-weight:600; font-size:.9375rem; }
.pricing__opt{ display:inline-flex; align-items:center; gap:.45rem; margin-inline-end:1.25rem; cursor:pointer; }
.pricing__radio{ accent-color:var(--p-accent); inline-size:1.05rem; block-size:1.05rem; margin:0; }
.pricing__radio:focus-visible{ outline:2px solid var(--p-accent); outline-offset:2px; }
.pricing__save{ color:var(--p-accent); font-weight:600; }

/* ── Grid ────────────────────────────────────────────────────────────────────
   auto-FIT, not auto-fill: with 2 plans, auto-fill keeps a ghost third track
   and shoves both cards left; auto-fit collapses it and 1fr redistributes. */
.pricing__grid{
  margin:0; padding:0; list-style:none;          /* <ul> UA default: padding-inline-start:40px */
  display:grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: clamp(1rem, 2.5vw, 1.5rem);
}
.pricing__grid > li{ display:grid; }             /* lets the <article> fill the row height */

/* ── Plan card ───────────────────────────────────────────────────────────────
   SEVEN explicit rows. Row 1 is the reserved badge lane; row 5 (feats) is the
   only 1fr, so it absorbs all slack; the CTA is row 7 and therefore always on
   the card's bottom edge. Do NOT rely on auto-placement — see §10, gotcha 3. */
.plan{
  margin:0; display:grid;
  grid-template-rows: minmax(var(--p-badge-lane), auto) auto auto auto 1fr auto auto;
  padding: clamp(1.15rem, 3vw, 1.6rem);
  background: var(--p-card);
  border: 1px solid var(--p-rule);
  border-radius: 14px;
}
.plan__badge { grid-row: 1; }
.plan__name  { grid-row: 2; }
.plan__prices{ grid-row: 3; }
.plan__desc  { grid-row: 4; }
.plan__feats { grid-row: 5; }
.plan__note  { grid-row: 6; }
.plan__cta   { grid-row: 7; }
/* `grid-row` takes at most <start> / <end>. `grid-row: 1 / 2 / 3` is a PARSE
   ERROR and the whole declaration is dropped, silently. */

.plan__badge{
  justify-self:start; align-self:start; margin:0;
  padding:.15rem .6rem; border-radius:999px;
  background:var(--p-rule); color:var(--p-ink);
  font-size:.75rem; font-weight:700; letter-spacing:.04em; text-transform:uppercase;
}
.plan__name{ margin:.35rem 0 .6rem; font-size:1.125rem; line-height:1.2; }

/* ── Price ───────────────────────────────────────────────────────────────── */
.plan__prices{ margin:0; }
.plan__price { margin:0 0 .35rem; }
.plan__amount{
  display:block;
  font-size: clamp(1.9rem, 1.4rem + 1.6vw, 2.5rem); line-height:1.05; font-weight:650;
  letter-spacing:-.02em;
  font-variant-numeric: tabular-nums lining-nums;   /* the figures must form a column */
}
.plan__per { display:block; color:var(--p-muted); font-size:.875rem; line-height:1.35; }
.plan__calc{ display:block; margin:.3rem 0 0; color:var(--p-muted); font-size:.8125rem;
             font-variant-numeric: tabular-nums; }
.plan__desc{ margin:.9rem 0 0; color:var(--p-muted); font-size:.9375rem; }

/* ── Features ────────────────────────────────────────────────────────────── */
.plan__feats{ margin:1rem 0 1.25rem; padding:0; list-style:none; display:grid; gap:.5rem; align-content:start; }
.plan__feat { display:grid; grid-template-columns:1.1rem 1fr; gap:.55rem; align-items:start; font-size:.9375rem; }
.plan__ico  { inline-size:1.1rem; block-size:1.1rem; margin-block-start:.15rem; color:var(--p-accent); }
.plan__feat--no{ color:var(--p-cross); }
.plan__feat--no .plan__ico{ color:var(--p-cross); }

/* ── CTA ──── min-block-size 2.75rem = 44px, the touch-target floor. ──────── */
.plan__cta{
  align-self:end; justify-self:stretch;
  display:inline-flex; align-items:center; justify-content:center;
  min-block-size:2.75rem; padding:.5rem 1rem; border-radius:10px;
  border:1px solid var(--p-accent);
  color:var(--p-accent); background:transparent;
  font-weight:600; text-decoration:none;
}
.plan__cta--fill{ background:var(--p-accent); color:var(--p-accent-ink); }
.plan__note{ margin:0 0 .6rem; color:var(--p-muted); font-size:.8125rem; }
.pricing a:focus-visible,
.pricing [tabindex]:focus-visible{ outline:2px solid var(--p-accent); outline-offset:3px; }

/* ── Recommended: a RING, not a resize (§3). Zero layout change. ─────────── */
.plan--rec{ background:var(--p-rec-tint); box-shadow:0 0 0 2px var(--p-accent); }
.plan--rec .plan__badge{ background:var(--p-accent); color:var(--p-accent-ink); }

/* ── Reveal — position only, never presence (§6) ─────────────────────────── */
@media (prefers-reduced-motion: no-preference){
  .js .pricing__grid > li{ translate:0 1rem; }
  .js .pricing__grid.is-revealed > li{
    translate:none;
    transition: translate .5s var(--p-ease) var(--d, 0s);
  }
}
@media (prefers-reduced-motion: reduce){
  .js .pricing__grid > li{ translate:none; transition:none; }
}
```

**This block was rendered before it was published**, not merely reasoned about: the exact markup and CSS above were assembled into one file and driven in headless Chrome at 1280×900 and 390×844, with JS removed, with reduced motion forced, and with the observer deliberately never firing. Measured results — **64 style rules parsed, zero rules with a dropped declaration**; card heights `524, 524, 524`; CTA bottoms `792, 792, 792`; plan-name tops `357, 357, 357`; price tops `388, 388, 388`; the toggle flipping `3/0 → 0/3 → 3/0` with **no JavaScript on the page at all**; `body.scrollWidth === body.clientWidth` at both widths (no page-level horizontal overflow); and `li opacity = 1,1,1` in every state including the stuck reveal. Two defects that this render exposed — the invisible-plans blackout (§6) and the CTA floating 24px on the noted card (§3) — are fixed in the code above and written up as rules, not quietly patched.

The one deliberately-low ratio is a decision: `--p-rule` at **1.37:1** is a hairline that carries no information. Everything that carries meaning clears AA for normal text — the lowest text pair on the page is `--p-cross` on the recommended tint at **5.15:1**. The focus ring is drawn at `outline-offset: 3px`, so it is checked against the surface *outside* the element, on every ground it can land on: `--p-accent` is **7.85:1** on `--p-card`, **7.15:1** on `--p-paper`, **7.03:1** on `--p-rec-tint`, and **5.72:1** on `--p-rule` (the card border it grazes). Worst case **5.72:1**, against a 3:1 non-text minimum.

---

## 8. Honesty rules — the section that quotes money

A pricing block is where a clone-and-adapt library is most likely to invent a fact. Three hard rules and one legal flag.

- **No fabricated social proof.** A popularity badge is a **claim about real customers**, and **5 of the 11 measured bands ship one**: `Most popular`, `Most chosen`, `Most Chosen`, `Most booked`, `Most adopted`. None of those templates has a customer. If you do not have the number, the badge is `Recommended`, `Best fit for ⟨N⟩–⟨M⟩ people`, or `Our pick`: a recommendation is the studio's opinion and is honest; popularity is a statistic and needs data. Two templates already draw the line correctly and are worth copying — `payroll-pricing-ledger`'s `Recommended · 10–250 people` states the *criterion* rather than a crowd, and `event-conference`'s `Most seats` is a **capacity fact about the ticket**, not a claim about who bought it. The test: could a customer disprove the badge by asking for your numbers? Then you need the numbers.
- **No fake original-price strikethrough.** A `<s>€99</s> €49` where nobody ever paid €99 is a fabricated reference price. This is not only a design ethics question: in the EU, Directive (EU) 2019/2161 ("Omnibus") amended the Price Indication Directive 98/6/EC to require that an announced price reduction state the prior price applied over a defined preceding period. **Read the current text for your jurisdiction before shipping any strikethrough** — do not take this sentence as legal advice, and do not paraphrase it into a client deck.
- **Demo prices are marked as demo, visibly.** The `.pricing__sample` pill in §7a, plus the template's fictional-demo marker in the footer. The house precedent is `payroll-pricing-ledger`'s `<span class="sample">demo figures</span>`. A screenshot of an unmarked pricing table circulates as a real price list.
- **No invented tier names from real companies, no invented certifications, no invented uptime or "trusted by ⟨N⟩ teams".** Same gate as the marquee's logo-strip rule. If you cannot evidence it, it is a `⟨placeholder⟩`.

And two that are about the *price*, not the marketing:

- **State what is excluded.** VAT, setup, overage, minimum term, minimum seats. A price that becomes a different price at checkout is the pricing equivalent of a fake strikethrough. `payroll-pricing-ledger`'s lede — figures "in pounds sterling, excluding VAT" — is the model.
- **Do not print a number you have not been given.** Not the yearly price derived from the monthly one, not a per-seat total for a seat count nobody specified, not a "save 20%" you calculated. Every figure in a pricing section is authored by the person who gets paid.

---

## 9. The comparison-table variant (and its sticky-header trap)

```html
<section class="cmp" aria-labelledby="cmp-h">
  <h2 id="cmp-h">⟨Compare every plan⟩</h2>
  <div class="cmp__scroll" role="region" aria-labelledby="cmp-h" tabindex="0">
    <table class="cmp__t">
      <caption>⟨Sample figures for this demonstration.⟩</caption>
      <thead>
        <tr>
          <th scope="col">Feature</th>
          <th scope="col">⟨Starter⟩</th>
          <th scope="col" class="is-rec">⟨Studio⟩ <span class="cmp__rec">Recommended</span></th>
          <th scope="col">⟨Enterprise⟩</th>
        </tr>
      </thead>
      <tbody>
        <tr><th scope="row">⟨Projects⟩</th><td>1</td><td class="is-rec">Unlimited</td><td>Unlimited</td></tr>
        <tr><th scope="row">⟨Custom domain⟩</th>
          <td><svg class="cmp__ico cmp__ico--no" aria-hidden="true"><use href="#p-cross"/></svg><span class="sr-only">Not included</span></td>
          <td class="is-rec"><svg class="cmp__ico" aria-hidden="true"><use href="#p-tick"/></svg><span class="sr-only">Included</span></td>
          <td><svg class="cmp__ico" aria-hidden="true"><use href="#p-tick"/></svg><span class="sr-only">Included</span></td></tr>
        <tr><th scope="row">⟨Price a month⟩</th><td>€0</td><td class="is-rec">€39</td><td>€120</td></tr>
      </tbody>
    </table>
  </div>
</section>
```

```css
.cmp{ padding-inline: var(--p-gutter); padding-block: clamp(2rem, 6vw, 4rem);
      background: var(--p-card); color: var(--p-ink); }   /* same gutter as .pricing */
.cmp__scroll{ overflow-x:auto; overscroll-behavior-inline:contain; }
.cmp__scroll:focus-visible{ outline:2px solid var(--p-accent); outline-offset:3px; }

.cmp__t{ inline-size:100%; min-inline-size:38rem;
         border-collapse:separate; border-spacing:0;   /* REQUIRED — see below */
         text-align:start; }
.cmp__t caption{ text-align:start; margin-block-end:.75rem; color:var(--p-muted); font-size:.875rem; }
.cmp__t th, .cmp__t td{ padding:.6rem .75rem; border-block-end:1px solid var(--p-rule); vertical-align:top; font-size:.9375rem; }
.cmp__t thead th{
  position:sticky; inset-block-start:0; z-index:2;
  background:var(--p-paper);            /* OPAQUE — rows scroll under it */
  text-align:start; font-size:.875rem;
  border-block-end:1px solid var(--p-rule);
}
.cmp__t tbody th{ text-align:start; font-weight:500; }
.cmp__t td{ font-variant-numeric: tabular-nums lining-nums; }
/* (0,2,0) beats `.cmp__t thead th` at (0,1,2) — order-independent. */
.cmp__t .is-rec{ background:var(--p-rec-tint); }
.cmp__rec{ display:block; color:var(--p-accent); font-size:.75rem; font-weight:700; letter-spacing:.04em; text-transform:uppercase; }
.cmp__ico{ inline-size:1.1rem; block-size:1.1rem; color:var(--p-accent); }
.cmp__ico--no{ color:var(--p-cross); }

/* At the width where the table fits, drop the scroll container so the sticky
   header can resolve against the VIEWPORT. Read the note below before changing. */
@media (min-width: 62rem){ .cmp__scroll{ overflow:visible; } }
```

The `<th>` of the recommended column carries the word **inside the header cell**, so it is read out every time a screen reader announces that column for a row — the same move `payroll-pricing-ledger/pricing.html` makes (`<th scope="col" class="p2">Assisted <span class="rec-flag">Recommended</span></th>`). A tinted column with no word is colour alone in a table, where it is worse than in the card grid, because a cell has no other context.

Five things this depends on, all deliberate:

1. **`border-collapse: separate` is not a style choice.** With `collapse`, borders belong to the table grid rather than to the cell, so a sticky `<th>`'s bottom border stays behind while the cell travels — the header floats with a missing rule under it. `separate` + `border-spacing: 0` keeps the visual grid and gives each cell its own border.
2. **The sticky header must be opaque.** With no `background`, every row scrolls *through* the header text.
3. **`position: sticky` on the `<th>`, not the `<thead>`.** Sticky on `<thead>`/`<tr>` is supported unevenly across engines and versions; the cell always works. Check MDN BCD if you want the shorter form.
4. **The scroll wrapper is what breaks sticky — and the media query is the fix.** `overflow-x: auto` makes `overflow-y` compute to `auto` too, so the wrapper *is* a scroll container, and the sticky header's constraint rectangle becomes the wrapper's scrollport instead of the viewport. Since the wrapper's height equals the table's height, it never scrolls vertically and the header **never visibly sticks**. Measured at 390px: `overflowX=auto overflowY=auto`. At ≥62rem the media query restores `overflow: visible` and the same measurement reads `overflowX=visible overflowY=visible` — sticky then resolves against the viewport and works, which is exactly where a long table needs it. (`overflow-x: auto; overflow-y: clip` is the theoretically cleaner fix, because `clip` does not create a scroll container — **test it in every target engine before relying on it**; this recipe ships the media query because that is what was verified.)
5. **`role="region"` + `aria-labelledby` + `tabindex="0"`** makes the horizontally-scrolling table reachable and announced for keyboard users. The cost is one redundant tab stop at widths where the wrapper no longer scrolls; the failure it prevents (a comparison table no keyboard user can scroll) is much worse. If you want it exact, add the attribute from JS when `scrollWidth > clientWidth`.

---

## 10. Gotchas (read before you ship)

- **1 · The toggle desyncs from the price — and it breaks in the *words*, not the figure.** This is not hypothetical: it is live in the library's own best pricing page (`payroll-pricing-ledger/pricing.html`, quoted in §0), where the headline period flips to "a year" and the printed working keeps a hard-coded `', a month'`, so a £829.50 headline sits above arithmetic that evaluates to £79.00. Three ways in: **(a)** deriving the yearly figure in JS — `monthly * 12 * 0.8` rounds to a number you do not actually charge; **(b)** updating the amount and forgetting the unit, which looks fine and reads wrong; **(c)** updating both and forgetting a *third* string — the working, the saving line, the fine print — which is what actually happened above. All three are designed out here: **every period variant is authored in full, in the DOM, with its own amount, its own unit, and its own working**, and CSS chooses which paragraph is displayed. Nothing is concatenated at runtime, so there is no string left to forget. The residual risk is an editor updating one and not the other — keep them on adjacent lines, as §7a does, so the diff shows both. If you do go the JS route, hold money as **integer minor units** and format at the edge (`GBP.format(p/100)`, the same file's `money()`), never as floats.
- **2 · Per-seat arithmetic shown as a flat price.** `€39` in 48px type with `per seat` in 14px grey is read as "€39". A five-person team discovers €195 at checkout. The fix is not typographic: **print the worked total** (`.plan__calc`, and it toggles with the period), and name the seat count you computed it for. If there is a seat minimum, it belongs in `.plan__per`, not in a footnote. `payroll-pricing-ledger`'s `£19.00 base + 25 × £2.40 each` is the library's model.
- **3 · Auto-placement silently exiles anything you forgot to place.** With seven explicit `grid-row` assignments and a seven-row template, an eighth child with no `grid-row` is auto-placed into an **implicit eighth row — underneath the CTA.** This happened in the verification render: `.plan__calc` began life as a sibling `<p>` with no row, landed below the button, and pulled that card's CTA 24px out of alignment (`814, 790, 814`) while every card still measured the same height, so nothing looked "broken" enough to notice. Two rules: every direct child of `.plan` gets a `grid-row`, and anything that belongs *to the price* goes **inside** `.plan__price`, not beside it. Related, and just as quiet: `grid-row: 1 / 2 / 3` reads plausibly, is a parse error, and drops the whole declaration.
- **4 · The `<use>` sprite does not cross documents.** Every tick and cross in §7 and §9 is a `<use href="#p-tick">` pointing at a `<symbol>` that lives in the pricing section. Move the comparison table to `/pricing.html` and leave the sprite behind, and every glyph renders **nothing** — no console error, no layout shift, just empty cells where the answers were. Reproduced while building this file. Ship the sprite with whichever section uses it, or duplicate it.
- **5 · Currency is a property of the contract, not of the reader — and `textContent` eats your price markup.** Two failures that meet in the same element. First, formatting the price with `Intl.NumberFormat(navigator.language)` shows `$39` to a US visitor on a page that bills in EUR; a converted figure, if you show one at all, is labelled as indicative and the contract currency stays visible. Second, if the owner edits her own prices via [`client-editable-sites.md`](../client-editable-sites.md), note that the plaintext fields there are "stored/applied via `textContent`" — so a `data-e` key on `.plan__price` (the `<p>`) **destroys `.plan__amount`, `.plan__per`, and `.plan__calc` on the first save**, and the price collapses into one unstyled run. Put the key on `.plan__amount` alone, give `.plan__per` and `.plan__calc` their own keys, and tell the owner which box is the number and which is the sentence.
- **6 · Duplicate `name` and colliding class words.** Two pricing sections on one page sharing `name="pr-billing"` become **one** radio group: choosing "Yearly" in the second section un-checks the first, and `:has()` then hides the wrong prices in both. Give each section its own `name`. The same carelessness at the vocabulary level is already in the library: `plan` means *floor plan* in `senior-living-largeprint` and *price plan* in four others, and `event-conference` uses `tier` for ticket tiers **and** `sponsor-tier` for sponsorship levels in the same file. Grepping `.plan` to restyle pricing will restyle a floor plan.

---

## 11. Before you ship this (checklist — full gate is [`craft-and-performance.md`](../craft-and-performance.md))

Section-specific only. Run the general a11y / Core Web Vitals gate after this one.

- [ ] **One real `<h2>` per section wired with `aria-labelledby`, and a real `<h3>` per plan.** Not a `<div class="plan__name">`. Tab the heading list — every plan name is in it.
- [ ] **The plan row is a `<ul role="list">`**, so it announces its item count.
- [ ] **The price reads as a sentence.** Turn on a screen reader and listen to one card: currency, figure, unit, period, billing term — in that order, in one go. No `/mo`. No `aria-label` patching a broken text run.
- [ ] **Figures are `tabular-nums`** and the amounts form a visual column across cards and down every numeric table column.
- [ ] **Per-seat plans print the worked total**, and any seat minimum is in the price phrase, not a footnote.
- [ ] **The recommended tier is marked by a WORD**, in the accessibility tree, not by tint alone — and the badge is not `aria-hidden`.
- [ ] **The recommended card is the same size as its neighbours.** Ring via `box-shadow`, no `scale()`, no thicker border. Screenshot the row and check the top and bottom edges line up.
- [ ] **The badge lane is reserved in every card.** Plan names sit on one line whether the card has a badge or not.
- [ ] **CTAs sit on one baseline** with unequal feature lists, with one card carrying a note, and with one card carrying no badge. Measure the bottoms, don't eyeball them.
- [ ] **Every direct child of `.plan` has an explicit `grid-row`**, and nothing has been auto-placed into an implicit row below the CTA (§10, gotcha 3).
- [ ] **Excluded features have a text equivalent.** Read a plan's feature list with the screen reader: an excluded row must not be indistinguishable from an included one.
- [ ] **The toggle works with JavaScript disabled** — turn JS off, flip it, watch all three prices change.
- [ ] **The toggle degrades to BOTH prices**, not one. Delete the `@supports` block and confirm: no control, two full price paragraphs per card, no dead radio.
- [ ] **The toggle is announced.** It is a `<fieldset>`/`<legend>` radio group and the saving is in the radio's own label. Arrow through it with a screen reader on.
- [ ] **Unique `name` per pricing section** if the page has more than one.
- [ ] **Reveal is position-only.** Force the observer never to fire (comment out `io.observe`) and confirm every plan is visible, readable and clickable — 16px low is fine, invisible is not.
- [ ] **Reduced-motion end state is the FINAL state**, written down, not a zeroed duration. Flip the OS flag live: cards in position, toggle still working.
- [ ] **Responsive to 375–390px** — `body.scrollWidth === body.clientWidth`; the comparison table scrolls inside its own wrapper and does not push the page.
- [ ] **Comparison table:** `<caption>`, `scope="col"` / `scope="row"` on every header, opaque sticky `<th>`, `border-collapse: separate`, and the sticky header actually verified at the width where the wrapper's `overflow` is `visible` (§9, item 4).
- [ ] **The `<use>` sprite ships with every section that references it.**
- [ ] **Contrast obeys what you wrote.** Changed a token → recompute and update the comment beside it. Check `:focus-visible` against every ground it lands on, including the 1px card border at `outline-offset: 3px`.
- [ ] **No fabricated support claims.** Baseline stated only as *Limited* / *Newly available* / *Widely available*; `:has()`, `@supports selector()`, `accent-color`, and sticky-on-`<thead>` re-confirmed on MDN BCD / webstatus.dev at write time. No invented version number, flag, date, or byte size. The EU price-reduction rule in §8 re-read from the current directive text, not recalled.
- [ ] **No fabricated pricing claims.** No "most popular" without data; no strikethrough without a real prior price; demo figures visibly marked; VAT / setup / minimums stated; every number authored by whoever gets paid.
- [ ] **Then run the full [`craft-and-performance.md`](../craft-and-performance.md) pre-ship checklist.**

**Re-measure §0** — run from `references/templates/`. Comments are the output **on 2026-07-28**; the library grows, so replace these rather than trusting them:

```bash
ls */*.html    | wc -l                                                               # 59  (the real denominator)
ls */index.html | wc -l                                                              # 58  (index pages only — see the caveat)

# the structural signal (the ledger's, and the correct one)
grep -ilE '(class|id)="[^"]*\b(pricing|tier|plan)s?\b[^"]*"' */*.html | wc -l        # 12  files, in 12 templates
grep -ilE '(class|id)="[^"]*\b(pricing|tier|plan)s?\b[^"]*"' */index.html | wc -l    # 11  — the 12th is payroll-pricing-ledger/pricing.html

# the word-only proxy, kept here to show it disagrees in BOTH directions
grep -ilE 'pricing|price-(card|table|tier|grid)' */index.html | wc -l                # 13  (6 false hits; misses 4 real grids)

grep -ohE 'class="[^"]*\b(tier|plan)\b[^"]*"' */index.html \
  | grep -vE 'sponsor|plan-fig|plans|tiers' | wc -l                                  # 36  (3 of them are FLOOR plans)
grep -ohE 'class="[^"]*\b(tier|plan|rec)\b[^"]*"' */*.html \
  | grep -oE '\b(feat|feature|featured|plan--feat|tier--feature|tier--featured|tier--rec|rec)\b' \
  | sort -u                                                                          # 8 spellings of "featured"
grep -ilE '<legend>[^<]*[Bb]illing (cycle|period)|name="cycle"' */*.html             # 1: payroll-pricing-ledger/pricing.html
grep -lE '(th|thead)[^{}]*\{[^}]*position:\s*sticky' */*.html                        # 2: manufacturer-spec-catalog, payroll .../pricing.html
grep -ilE '>Most (popular|chosen|booked|adopted)' */*.html | wc -l                   # 5  (fabricated popularity claims)
grep -cE 'class="no" aria-hidden="true"' brutalist-soft/index.html                   # 2  (exclusions with no text equivalent)
```

The **11 templates that actually ship a band of ≥2 priced plans** were established by opening the files, because the structural signal returns 12 and one of them is not a pricing section: `brutalist-soft`, `education-elearning`, `event-conference`, `festival-maximalism`, `fintech-glass`, `fitness-bold`, `payroll-pricing-ledger`, `saas-light-mode`, `saas-refined-bento`, `senior-living-largeprint`, `wedding-modern-editorial`. Three traps when you re-derive. **(1)** `home-services-trust` matches on `.pricing` + `.price-grid` but ships a *guarantees* grid — no plans. **(2)** `payroll-pricing-ledger`'s index page carries only a three-card teaser built from classless `<div>`s plus one `.rec`; its real grid is on `pricing.html`, so **any `*/index.html` measurement understates this row** — use `*/*.html`, and re-check `ls */*.html | wc -l` against `ls */index.html | wc -l` before trusting any count here. **(3)** `senior-living-largeprint`'s `.plan` elements are *floor* plans; its priced band is a `.money` block with no container class. Re-derive the heading, list and container counts the same way — by opening the files — and update §0 in place.
