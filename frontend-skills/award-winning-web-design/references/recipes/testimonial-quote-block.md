# Recipe — Testimonial / quote block (semantic `figure` + `blockquote`, accessible rating, 3-up grid → scroll-snap carousel)

**What this builds:** one complete, copy-paste-runnable social-proof section — a 3-up grid of attributed testimonial cards (quote + optional star rating + optional avatar + name/role) that collapses to a **native scroll-snap carousel** below the grid breakpoint, with a scroll-reveal stagger, a real reduced-motion *end state*, a no-JS end state, and a correct accessibility contract for both the rating and the attribution. Plus a second, smaller variant: the single full-bleed **pull-quote**. **When to use:** the near-universal "what clients say" band on a landing page, service page, or case study — the section that today gets hand-rolled in 23 of the library's 55 templates, each with its own vocabulary and its own accessibility bug.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap copy, names, colours, and breakpoints for the brief.

> **Cross-links (read alongside):** the card *shell* (mask, hover, elevation) is [`component-patterns.md`](../component-patterns.md) **§(e) Card / tile hover system** — a testimonial **is** a card; don't re-cut the shell here. The pinned, scroll-hijacked horizontal variant is [`horizontal-scroll-section.md`](./horizontal-scroll-section.md) — §3 is the pinned track, §4 is its native `scroll-snap` mobile branch; the boundary is stated in §3 below and the two must not overlap. Stagger math and curve tokens are [`motion-easing-and-timing.md`](../motion-easing-and-timing.md) **§1 (named-easing table)**, **§2 (duration scale)**, **§3 (stagger choreography)**. The zero-JS reveal is [`native-scroll-driven-animations.md`](./native-scroll-driven-animations.md) **§4** — note its finding that `animation-delay` is *inert* on a `view()` timeline, which is why §6 below uses a `transition`-based `--d` stagger instead. The sibling credibility band is [`scroll-count-up.md`](./scroll-count-up.md) — pair a stat band with a testimonial row, don't duplicate its reveal logic. Measure and fluid scale are [`typography-and-layout.md`](../typography-and-layout.md) (its "Generation checklists" fixes body copy at 50–70ch — §3 below deliberately runs narrower). The full a11y / CWV gate is [`craft-and-performance.md`](../craft-and-performance.md) **"Pre-ship checklist"**; §10 here is a pointer to it, not a replacement.

---

## 0. Why this recipe exists (the measured numbers)

Re-measured 2026-07-28 against `references/templates/*/index.html` — **55 files, one per template**. Counts are files or element instances as labelled; every figure came from the commands in §10's reproduce block, and where a grep is a proxy rather than proof it says so.

> **This table is a dated snapshot, not a constant** — the template library grows, so every number here drifts (it read 52 / 22 / 64 when this recipe was first written). Re-run §10's reproduce block and update in place rather than trusting the figures below.

| Finding | Measured |
|---|---|
| Templates hand-rolling a quote block | **23 / 55** (literal `<blockquote>`) |
| `<blockquote>` instances across them | **68** |
| …that open with a **bare text node** instead of a `<p>` | **51 / 68** (only **7** use `<p>`; 9 use a `<div>`, 1 a `<span>`) |
| …wrapped in a `<figure>` with a `<figcaption>` | **35 / 68** — the other 33 attribute by 5 different means |
| Distinct attribution containers in use | `figcaption`, `p.sig`, `p.by`, `footer`, `div.stamp`, `div.sig`, `div.grid12`, **or nothing at all** — **8 conventions**, across ≥8 different class names (`who`, `q-person`, `sig`, `by`, `stamp`, `tcard__meta`, `g-name`, `g-meta`) |
| `blockquote cite="…"` (machine-readable source) | **0 / 68** |
| `<cite>` element instances | **6**, in 3 templates — **0** wrap the title of a work (5 wrap a person, 1 a source description) |
| Distinct enclosing-`<section>` class names for this one section | **9** (`section`, `band`, `section--soft`, `testimonials`, `culture`, `article`, `press`, `sec`, `testi`) + 3 more grid-container names (`quote-grid`, `voices-grid`, `reviews-grid`) — **12 names for one job** |
| Distinct avatar class names library-wide | **7** (`avatar`, `avatars`, `face`, `q-face`, `portrait`, `initials`, `tutor-face`) |
| Quote-glyph convention inside the 23 | **8** type a straight `"` into the text node, **4** type a curly mark/entity, **11** ship none — and **0 / 55** use `content: open-quote` or the `quotes` property |
| **Star ratings** (container-level widgets) | **34**, in 11 templates |
| …announced correctly | **9** (`role="img"` + `aria-label`). **0** use the visually-hidden-text form |
| …`aria-hidden="true"` on the whole widget, no text equivalent → **information dropped** | **11 / 34** |
| …`aria-label` on a nameless generic → **discarded by the accessibility tree** | **10 / 34** |
| …no accessibility treatment at all | **4 / 34** |
| Testimonial `<section>`s labelled by a real heading | **17 / 24** — 2 point `aria-labelledby` at a **non-heading** (`saas-light-mode` points it at the `<blockquote>` itself), 1 uses `aria-label`, 4 are unlabelled |

There is no shared vocabulary to grep, lint, or fix once. That is what §1 fixes; §2 is where the library is *measurably broken*, and is the highest-value part of this file.

---

## 1. The semantic spine (non-negotiable)

One canonical, greppable BEM vocabulary, replacing the 12 ad-hoc wrapper names and 7 avatar names:

```
.testimonials              ← the <section>
  .testimonials__h         ← the real <h2>
  .testimonials__grid      ← the <ul>; becomes the snap rail (§3)
    .testimonial           ← the <figure> (one item)
      .testimonial__rating
      .testimonial__quote  ← the <blockquote>
      .testimonial__attrib ← the <figcaption>
        .testimonial__avatar
        .testimonial__name
        .testimonial__role
```

**Element rules, each with its reason:**

- **Item is `<figure>`, quote is `<blockquote>`, attribution is `<figcaption>`.** This is the one HTML-spec-sanctioned pairing. The WHATWG HTML standard states plainly that *"Attribution for the quotation, if any, must be placed outside the `blockquote` element"*, and its own example wraps the quote in a `<figure>` with a `<figcaption>` "to clearly relate a quote to its attribution (which is not part of the quote and therefore doesn't belong inside the `blockquote` itself)." A `<figcaption>` in a `<figure>` is the only way to bind a name to a quote *without putting the name inside the quotation*.

  ```html
  <!-- ✗ WRONG — the attributor's name is now part of the quoted text.
       A screen reader reading the quotation reads the speaker's own name as
       something the speaker said. This is what 33 of the 68 instances do. -->
  <blockquote>
    <p>⟨Quote.⟩</p>
    <p>— ⟨Name⟩, ⟨Role⟩</p>
  </blockquote>

  <!-- ✗ ALSO WRONG — a bare <cite> sibling with no <figure>. Nothing associates
       the two elements; they are adjacent in the DOM and unrelated in semantics. -->
  <blockquote><p>⟨Quote.⟩</p></blockquote>
  <cite>⟨Name⟩</cite>

  <!-- ✓ RIGHT -->
  <figure class="testimonial">
    <blockquote class="testimonial__quote"><p>⟨Quote.⟩</p></blockquote>
    <figcaption class="testimonial__attrib">⟨Name⟩, ⟨Role⟩</figcaption>
  </figure>
  ```

- **`<cite>` wraps ONLY the title of a work — never a person's name.** The HTML standard is explicit: the `cite` element represents *"the title of a work"*, and *"A person's name is not the title of a work … and the element must therefore not be used to mark up people's names."* Not one of the **6** `<cite>` instances measured in this library wraps a work: 5 wrap a person's name and the sixth wraps a source description (`— from the field notebook`). Use it for the publication, the press outlet, the company review page — the *work* — and mark the person up as plain text (or `<b>` if the design needs the name emphasised; the spec names `<b>` as the appropriate element for that case).

- **Put the quote text in a `<p>` inside the blockquote.** `<blockquote>` takes flow content, so a bare text node is *permitted* — and **51 of 68** instances do it. It still breaks two things in this recipe, both silently. **First, the quote marks stop existing.** §4 emits them from `.testimonial__quote > p:first-of-type::before` and `> p:last-of-type::after`; with no `<p>` there is no element to carry either pseudo, so the card ships unquoted and nothing anywhere reports an error. **Second, multi-paragraph quotes lose their spacing** — `.testimonial__quote > p + p { margin-block-start: .75em }` is the only rule separating them, so a bare text node broken with `<br>` collapses into one slab. What is *not* a casualty: the measure. §7b sets `max-inline-size: 46ch` on `.testimonial__quote` — the `<blockquote>` itself — so it constrains the line length with or without the `<p>`. Hook the marks, not the measure. Always ship the `<p>`.

- **Use `blockquote cite="⟨url⟩"` when the quote has a public source** (a review on a real platform — G2 for B2B software, Trustpilot for consumer services, a Google Business profile, a press piece). Used **0 times** in the 23. Caveat that matters: the spec describes the `cite` attribute as *primarily for private use* and browsers do not surface it to readers — **so if the source matters visually it must ALSO appear as a real link in the figcaption.** `cite=` is metadata, not UI.

- **Label the section with `aria-labelledby` pointing at a real `<h2>`** — not `aria-label`, and not (as 2 templates do) at a non-heading element. If the design hides the heading, keep a real `<h2>` and apply `.sr-only`; never ship a heading-less landmark. The house `.sr-only` (from `coffee-roaster-craft`) is:

  ```css
  .sr-only{
    position:absolute; width:1px; height:1px; padding:0; margin:-1px;
    overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0;
  }
  ```

---

## 2. The star-rating accessibility contract (the highest-value part)

**The rule almost everyone gets wrong.** A `<div>` or `<span>` has an implicit **generic** role. Per ARIA, the generic role is *nameless*: `aria-label` and `aria-labelledby` are **prohibited** on it, which means the label is excluded from the accessibility tree and simply discarded. The element announces as nothing. That is not a lint nit — it is a widget that silently conveys zero information while looking correct in the source. **10 of the 34** ratings in this library do exactly this.

Two correct options. Ship one.

### Option A — image semantics (used by the 9 correct instances)

Give the container `role="img"` and an `aria-label`. The widget becomes one atomic, labelled image.

```html
<div class="testimonial__rating" role="img" aria-label="Rated 5 out of 5" style="--rating:5">
  <span class="testimonial__row testimonial__row--empty">⟨5 star glyphs⟩</span>
  <span class="testimonial__row testimonial__row--fill">⟨5 star glyphs⟩</span>
</div>
```

You do **not** need `aria-hidden="true"` on the glyphs here: ARIA requires user agents to treat the descendants of a `role="img"` element as presentational, so they are already absent from the accessibility tree. Adding it is harmless belt-and-braces; leaving it off is correct.

### Option B — visually-hidden real text + decorative glyphs

```html
<div class="testimonial__rating" style="--rating:5">
  <span class="sr-only">Rated 5 out of 5</span>
  <span class="testimonial__row testimonial__row--empty" aria-hidden="true">⟨5 star glyphs⟩</span>
  <span class="testimonial__row testimonial__row--fill"  aria-hidden="true">⟨5 star glyphs⟩</span>
</div>
```

Here `aria-hidden` on the glyph rows **is** required — there is no `role="img"` to make them presentational. Prefer Option B when the rating must survive with CSS disabled, be selectable, or be picked up by page translation. **0 of 34** ratings in this library use it.

### Explicitly rejected

| Anti-pattern | Why it fails | Count |
|---|---|---|
| `aria-label` on a bare `<div>` / `<span>` (Option A minus the role) | generic role prohibits an accessible name; label discarded, widget announces as nothing | **10 / 34** |
| `aria-hidden="true"` on the whole rating, no text equivalent | the rating is **content**, not decoration — hiding it drops information the sighted reader has | **11 / 34** |
| Literal `★★★★★` left unhidden | announced as "black star" five times; also untranslatable and un-restylable | 8 templates contain literal `★` |
| Nothing at all | same as row 3, minus the intent | **4 / 34** |

### Partial stars, one glyph set, name still correct

A `--rating` custom property drives the width of an overlay row clipped over the empty row. `4.5` renders as a half star with no second SVG set and no extra markup — and the accessible name still reads "Rated 4.5 out of 5" because the name is authored, not derived from the pixels.

```css
.testimonial__rating{
  --rating: 5;                      /* per card, inline: style="--rating:4.5" */
  --star: 1.05rem;
  position: relative;               /* the % width below resolves against THIS box */
  display: block;
  inline-size: calc(var(--star) * 5);
  block-size: var(--star);
  margin-block-end: .85rem;
}
.testimonial__row{
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  display: flex; block-size: 100%;
}
.testimonial__row svg{ inline-size: var(--star); block-size: var(--star); flex: 0 0 auto; display: block; }
.testimonial__row--empty{ color: var(--t-star-empty); }
.testimonial__row--fill {
  color: var(--t-star);
  inline-size: calc(var(--rating) / 5 * 100%);   /* 4.5 → 90% */
  overflow: hidden;                              /* clips the 5th star mid-glyph */
}
```

Three things this depends on, all deliberate:

1. **The fill row must come *after* the empty row in the DOM.** Both are absolutely positioned with no `z-index`, so paint order is source order. Swap them and the fill is painted underneath and never visible. (The two rules set no competing properties, so *CSS* source order is irrelevant here — it is the **markup** order that is load-bearing.)
2. **`gap: 0` between stars is required for the fraction to be exact.** The clip is a percentage of the whole row *including* any gap, so a gap makes `4.5` land slightly off the glyph's midpoint. Give each star its breathing room *inside* its own `viewBox` instead (the path below spans x≈3.4–20.6 of a 24-unit box), and keep the flex `gap` at its `0` default.
3. **`inset-inline-start` + `overflow: hidden` clips from the inline-end**, so the bar fills from the start edge in RTL as well as LTR. Do not swap in `left`.

---

## 3. Layout — grid → carousel on one axis, same markup

- **Default: `repeat(auto-fit, minmax(18rem, 1fr))`.** `auto-fit` vs `auto-fill` is the whole decision. `auto-fill` keeps the empty tracks it created, so a 2-item row on a wide viewport leaves a ghost third column and the two cards sit squeezed at the left. `auto-fit` **collapses** the empty tracks to zero and lets `1fr` redistribute, so 3 items fill the row and 2 items fill the row. For a testimonial band, where the count is whatever the client could get permission for, `auto-fit` is the only correct choice.

- **Equal-height cards with the attribution pinned to the bottom** — the single most common visual defect in the hand-rolled versions. The card is itself a grid: `grid-template-rows: auto 1fr auto`, so the quote absorbs the slack and rating/attribution align across cards of unequal quote length. **Assign the rows explicitly** — `grid-row: 1` on the rating, `2` on the quote, `3` on the attribution (see §7b) — rather than relying on auto-placement: the moment one card omits the rating, auto-placement shifts the quote into the `auto` row and the attribution into `1fr`, and that card's footer floats. See §9.

- **Carousel variant — same markup, one media query.** `display: flex; overflow-x: auto; scroll-snap-type: x mandatory`, `scroll-snap-align: start` on the item, `scroll-padding-inline` matching the gutter so a snapped card doesn't sit flush against the edge, and `overscroll-behavior-inline: contain` so a horizontal swipe that runs off the end of the rail doesn't trigger the browser's back-navigation gesture. It stays a **native scroller**: no JS, no dots, no autoplay, no library. `scroll-snap-type` is Baseline widely available; `overscroll-behavior-inline` is a pure enhancement (without it the rail still scrolls, you just risk the swipe-back) and its Baseline status has been reported inconsistently across sources — **check it on webstatus.dev / MDN BCD at write time.**

  **Boundary with `horizontal-scroll-section.md` — do not let these overlap.** *This* recipe is a **free-scrolling snap rail**: the reader drags, it snaps, the page keeps scrolling vertically as normal, and it costs zero script. *That* recipe is a **pinned, scroll-hijacked track**: vertical scroll is captured and mapped to `x` with GSAP ScrollTrigger, which is a different interaction with different risks (its own §9 lists when not to use it). If the brief is "show more testimonials than fit," you want this file. If the brief is "the section becomes a horizontal journey," you want that one.

- **Quote measure: `max-inline-size: 46ch`.** Testimonial copy is short and sits inside a card with its own padding; the 50–70ch body measure that `typography-and-layout.md` fixes for running prose is too wide here — it produces two-line quotes that read as a strip rather than a block.

---

## 4. The quote-mark decision (pick one, library-wide)

**Rule: decorative quote glyphs live in CSS. Never typed into the text node.**

The reason is arithmetic. Inside the 23 templates, **8** bake a straight `"` into the markup, **4** bake a curly mark or entity, **11** bake none, and **0** generate one from CSS. So any global CSS quote glyph added later double-punctuates 12 of them — and the straight-quote 8 are a typographic defect on their own (a straight double-prime is not a quotation mark).

**The one decision, applied consistently in this file:** *card* quotes get the **inline `open-quote` / `close-quote` pair`;* the *pull-quote* (§7) gets the **outsized display mark** and switches the inline pair off with `quotes: none`. Never both on the same element.

```css
.testimonial__quote{ quotes: '\201C' '\201D' '\2018' '\2019'; }   /* “ ” ‘ ’ */

/* Language overrides. Specificity (0,2,0) beats the base rule (0,1,0),
   so these win wherever they sit in the file. */
.testimonial__quote:lang(fr){ quotes: '\AB' '\BB' '\2039' '\203A'; }      /* « » ‹ › */
.testimonial__quote:lang(de){ quotes: '\201E' '\201C' '\201A' '\2018'; }  /* „ “ ‚ ‘ */
.testimonial__quote:lang(ro){ quotes: '\201E' '\201D' '\AB' '\BB'; }      /* „ ” « » */

/* Opt-out. Doubling the class lifts it to (0,2,0), which TIES the :lang()
   rules above — it does not outrank them. `.testimonial__quote:lang(fr)` is
   one class + one pseudo-class, also (0,2,0). A tie is broken by source
   order, so this rule wins ONLY because it sits after the :lang() block.
   That position is load-bearing: move it above them and `--bare` stops
   working in every language that has an override. Doubling still earns its
   keep — written singly, .testimonial__quote--bare would be (0,1,0), which
   merely ties the base rule and loses to every :lang() override no matter
   where you put it. Doubled + last = wins everywhere. */
.testimonial__quote.testimonial__quote--bare{ quotes: none; }

/* Emit the marks. Two rules per pseudo, deliberately (see the note below). */
.testimonial__quote > p:first-of-type::before{ content: open-quote; }
.testimonial__quote > p:first-of-type::before{ content: open-quote / ''; }
.testimonial__quote > p:last-of-type::after  { content: close-quote; }
.testimonial__quote > p:last-of-type::after  { content: close-quote / ''; }
```

**Why each mark is declared twice.** Do **not** repeat the common claim that generated content is invisible to screen readers — it is not reliably true. MDN's own note is that CSS-generated content is not in the DOM and therefore *"certain assistive technology/browser combinations will not announce it"*: inconsistent, not silent, and generated text does participate in accessible-name computation. The standardised fix is the alternative-text syntax `content: <value> / <alt-text>`, where an empty string marks the glyph as decorative. Its support is narrower than `content` itself, and an unsupported parser drops the **whole declaration** — which would remove the mark entirely. So: declare the plain form first (universally parsed), then the `/ ''` form second (wins where supported). Identical specificity, later rule wins; the fallback survives where it doesn't. Verify the alt-text syntax on MDN BCD at write time.

**Two facts worth knowing before you override anything.** `quotes` is Baseline widely available (per MDN, across browsers since September 2015). Its `auto` value — the modern default — already produces typographically correct marks for the inherited content language via `lang`. **If your `<html lang>` is correct, you may need none of the `:lang()` blocks above**; ship them only when you want deterministic control independent of the UA's language table. `quotes: none` makes `open-quote`/`close-quote` produce nothing, which is exactly what the opt-out needs.

---

## 5. Avatar / identity block

One name — `.testimonial__avatar` — replacing the 7 in the wild. Both fills use the same class and the same box.

```html
<!-- Fill A — a real photo. alt="" ON PURPOSE. -->
<img class="testimonial__avatar" src="⟨data:image/webp;base64,…⟩" alt=""
     width="96" height="96" loading="lazy" decoding="async">

<!-- Fill B — initials chip. Decorative: the name is right beside it in text. -->
<span class="testimonial__avatar testimonial__avatar--initials" aria-hidden="true" style="--seed:214">⟨DM⟩</span>
```

- **`alt=""`, not `alt="Photo of ⟨Name⟩"`.** The avatar is decorative *because the name sits beside it as text*. A descriptive alt makes the screen reader announce the person twice — "Photo of Dana M., Dana M., Head of ⟨…⟩". Empty alt is the correct, deliberate choice; an `<img>` with no `alt` attribute at all is not (some AT falls back to reading the filename).
- **`width` / `height` attributes are mandatory** even though CSS sizes the box — they give the intrinsic ratio that prevents layout shift while the image loads. `loading="lazy"` + `decoding="async"` keep it off the critical path. Inside a single-file template the `src` must be a data URI (zero external images). **Then size both axes in CSS**, because those same attributes become presentational hints and will otherwise leave you with an oval — §9, gotcha 1.2.
- **Initials chip:** `aria-hidden="true"`, uppercase, with a deterministic hue from `--seed` so the same person keeps the same colour on every page.

```css
.testimonial__avatar{
  grid-area: avatar;
  inline-size: 2.75rem; block-size: 2.75rem;   /* BOTH axes — see the oval trap in §9 */
  aspect-ratio: 1;
  border-radius: 50%; object-fit: cover;
  background: var(--t-rule);
  margin-inline-end: .75rem;      /* NOT column-gap — see the note below */
}
.testimonial__avatar--initials{
  --seed: 214;
  display: grid; place-items: center;
  background: hsl(var(--seed) 42% 88%);
  color:      hsl(var(--seed) 55% 24%);
  font-size: .8rem; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
}
```

**Contrast of the hue-driven chip — computed, not asserted.** Sweeping all 360 hues of the pair `hsl(h 42% 88%)` on `hsl(h 55% 24%)`, the ratio ranges **5.65:1 (worst, h≈60) to 10.46:1 (best, h≈240)** — the whole hue wheel clears WCAG AA for normal text with margin, because the lightness pair is fixed and only hue varies. If you change either lightness, recompute; hue alone is safe, lightness is not.

**The gap trap.** The attribution grid uses `grid-template-areas: 'avatar name' 'avatar role'`. If you space the columns with `column-gap`, a card that *omits* the avatar still gets the gap — the empty `auto` track collapses to `0` but the gap between tracks does not — and its name sits indented by a phantom half-avatar. Space it with `margin-inline-end` on the avatar itself, which simply disappears with the element.

---

## 6. Reveal + reduced motion + no-JS (substitute, don't delete)

Three states must all be correct, and the *default* must be the finished one.

```css
/* DEFAULT = final, visible, in position. Nothing is hidden here. */

@media (prefers-reduced-motion: no-preference){
  /* The hidden state exists ONLY when JS is proven present AND motion is allowed. */
  .js .testimonials__grid > li{ opacity: 0; translate: 0 1.25rem; }

  .js .testimonials__grid.is-revealed > li{      /* (0,3,1) beats (0,2,1) above */
    opacity: 1; translate: none;
    transition: opacity   .55s var(--t-ease) var(--d, 0s),
                translate .55s var(--t-ease) var(--d, 0s);
  }
}

/* Belt-and-braces. The two media queries are mutually exclusive, so this cannot
   fight the block above — it exists so the END STATE is written down explicitly. */
@media (prefers-reduced-motion: reduce){
  .js .testimonials__grid > li{ opacity: 1; translate: none; transition: none; }
  .testimonials__grid{ scroll-behavior: auto; }   /* kill smooth scrolling, KEEP snap */
}
```

**Why the end state and not a zeroed duration.** The ledger in `component-patterns.md` measured **51 / 52** templates reaching reduced-motion via a blanket `animation-duration: .01ms !important` / `animation: none !important` reset (51 also zero `transition-duration`). A blanket duration reset *collapses* an effect instead of *substituting* for it — which the Component pre-ship checklist in that same file explicitly forbids — and, critically, **it cannot restore a hidden default**: if a card's resting state is `opacity: 0`, zeroing the duration leaves it at `opacity: 0` forever whenever the trigger doesn't fire. Survivable for a fade-up, wrong as a habit. Gate the hidden state behind `no-preference` in the first place, and write the visible end state down.

For the carousel specifically, snap is **not** motion — it is positioning, and it must survive reduced motion. Only the *smooth* scroll animation goes. (Credit where measured: **44 of the 44** templates that set `scroll-behavior: smooth` already reset it to `auto` inside a `prefers-reduced-motion: reduce` block — this rule is the per-component version of a habit the library now has universally. Dated snapshot; re-derive with the brace-balanced check, not a flat grep, since `scroll-behavior: auto` elsewhere in the sheet does not count.)

**Stagger via `--d`, not `animation-delay` on a scroll timeline.** The `style="--d:.12s"` idiom is already house convention (8 templates, including `beauty-salon-soft`). It works here because the reveal is a **transition**, which has a real clock. If you switch to the zero-JS `animation-timeline: view()` path, `--d` becomes inert — that timeline has no time — and you must express the stagger as `animation-range` offsets instead; that is `native-scroll-driven-animations.md` §4, and it is the better choice when you want no script at all. Step size and cap: `motion-easing-and-timing.md` §3.

**Bootstrap order — get this wrong and the section is blank.** Two scripts, two positions:

```html
<!-- 1. INLINE IN <head>, before first paint. Without this, a JS-disabled load
        would never see the .js class and the cards are never hidden — which is
        exactly the point. With it, there is no flash of the hidden state. -->
<script>document.documentElement.classList.add('js');</script>
```

```js
// 2. End of <body> (or deferred), so .testimonials__grid exists when queried.
(function () {
  var grids = document.querySelectorAll('.testimonials__grid');
  var motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // No observer, or motion not wanted → reveal immediately. Never leave it hidden.
  if (!('IntersectionObserver' in window) || !motionOK) {
    for (var i = 0; i < grids.length; i++) grids[i].classList.add('is-revealed');
    return;
  }
  var io = new IntersectionObserver(function (entries, obs) {
    for (var j = 0; j < entries.length; j++) {
      if (!entries[j].isIntersecting) continue;
      entries[j].target.classList.add('is-revealed');
      obs.unobserve(entries[j].target);     // reveal once; don't replay on re-entry
    }
  }, { threshold: 0.15 });                  // ⟨fire when 15% of the row is visible⟩
  for (var k = 0; k < grids.length; k++) io.observe(grids[k]);
})();
```

**No-JS end state:** with the `.js` class absent, the hidden rule never matches — cards render visible, in position, fully readable, and fully crawlable. That is the law: the hidden state may only exist where the thing that restores it is *proven* to exist. Keep this IIFE self-contained and early among your scripts, so an unrelated error elsewhere on the page cannot strand the cards mid-reveal.

---

## 7. The complete, copy-paste-runnable block

> **Demo honesty (read before you paste).** Every name, role, organisation, and quote below is a `⟨placeholder⟩` — there is no real person or company in this file, and no brand name is asserted. `example.com` is used for the `cite=` URL because it is permanently reserved for documentation by RFC 2606 / IANA and can never resolve to somebody's real site. Replace placeholders with quotes you have **written permission** to publish, and never invent a testimonial, a company registration, an award, a certification, or a press mention and present it as genuine. If this ships inside a demo template, the page carries its fictional-demo marker in the footer.

### 7a. Markup

```html
<!-- ⟨FICTIONAL DEMO CONTENT — replace every ⟨placeholder⟩ before shipping.⟩ -->
<section class="testimonials" aria-labelledby="tq-h">
  <h2 class="testimonials__h" id="tq-h">⟨What the people who hired us said afterwards⟩</h2>

  <!-- One star, defined once, instanced by <use>. Inline SVG: zero external images. -->
  <svg class="testimonials__sprite" aria-hidden="true" focusable="false">
    <symbol id="tq-star" viewBox="0 0 24 24">
      <path fill="currentColor" d="M12 3.1l2.47 5.6 6.09.55-4.6 4.03 1.35 5.96L12 16.1l-5.31 3.14 1.35-5.96-4.6-4.03 6.09-.55z"/>
    </symbol>
  </svg>

  <!-- tabindex="0" guarantees the rail is keyboard-scrollable everywhere (§9). -->
  <ul class="testimonials__grid" role="list" tabindex="0">

    <!-- ── Card 1 — full rating, photo avatar, sourced quote ─────────────── -->
    <li style="--d:0s">
      <figure class="testimonial">
        <div class="testimonial__rating" role="img" aria-label="Rated 5 out of 5" style="--rating:5">
          <span class="testimonial__row testimonial__row--empty">
            <svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg>
          </span>
          <span class="testimonial__row testimonial__row--fill">
            <svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg>
          </span>
        </div>
        <blockquote class="testimonial__quote" cite="https://example.com/reviews/⟨id⟩">
          <p>⟨Two sentences at most. One concrete, checkable detail — a number, a
             deadline, a thing that went wrong and got fixed — is what separates a
             quote that reads as real from one that reads as filler.⟩</p>
        </blockquote>
        <figcaption class="testimonial__attrib">
          <img class="testimonial__avatar" src="⟨data:image/webp;base64,…⟩" alt=""
               width="96" height="96" loading="lazy" decoding="async">
          <span class="testimonial__name">⟨Given Family⟩</span>
          <span class="testimonial__role">⟨Role⟩, ⟨Organisation⟩</span>
        </figcaption>
      </figure>
    </li>

    <!-- ── Card 2 — half star, initials chip ─────────────────────────────── -->
    <li style="--d:.08s">
      <figure class="testimonial">
        <div class="testimonial__rating" role="img" aria-label="Rated 4.5 out of 5" style="--rating:4.5">
          <span class="testimonial__row testimonial__row--empty">
            <svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg>
          </span>
          <span class="testimonial__row testimonial__row--fill">
            <svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg><svg><use href="#tq-star"/></svg>
          </span>
        </div>
        <blockquote class="testimonial__quote">
          <p>⟨A shorter quote. Cards are equal-height by construction, so this one
             does not need padding out to match its neighbours.⟩</p>
        </blockquote>
        <figcaption class="testimonial__attrib">
          <span class="testimonial__avatar testimonial__avatar--initials" aria-hidden="true" style="--seed:214">⟨IR⟩</span>
          <span class="testimonial__name">⟨Given Family⟩</span>
          <span class="testimonial__role">⟨Role⟩, ⟨Organisation⟩</span>
        </figcaption>
      </figure>
    </li>

    <!-- ── Card 3 — NO rating at all. The explicit grid-row assignment in the
             CSS is what keeps this card's footer aligned with the other two. ── -->
    <li style="--d:.16s">
      <figure class="testimonial">
        <blockquote class="testimonial__quote">
          <p>⟨Not every quote comes with a star rating, and a fabricated one is
             worse than none. Omit the widget; the layout absorbs it.⟩</p>
        </blockquote>
        <figcaption class="testimonial__attrib">
          <span class="testimonial__avatar testimonial__avatar--initials" aria-hidden="true" style="--seed:28">⟨MB⟩</span>
          <span class="testimonial__name">⟨Given Family⟩</span>
          <span class="testimonial__role">⟨Role⟩, ⟨Organisation⟩</span>
        </figcaption>
      </figure>
    </li>

  </ul>
</section>
```

### 7b. CSS

```css
/* ── Tokens ─────────────────────────────────────────────────────────────────
   Define these once near :root (or map them onto the template's existing
   scale). The component reads only these names. Contrast figures below are
   computed WCAG ratios for these exact values — change a colour, recompute. */
:root{
  --t-paper:      #f7f3ec;   /* page behind the section                        */
  --t-card:       #fffdf9;   /* card surface                                   */
  --t-ink:        #23201c;   /* quote text        — 15.96:1 on --t-card        */
  --t-muted:      #5c554c;   /* role / secondary  —  7.23:1 on --t-card        */
  --t-rule:       #e2d9cc;   /* hairlines (non-text, decorative)               */
  --t-accent:     #7a4a12;   /* links + focus ring —  7.34:1 on --t-card       */
  --t-star:       #a8631f;   /* earned star       —  4.62:1 on --t-card        */
  --t-star-empty: #ded3c4;   /* unearned star     —  1.45:1, deliberately low  */
  --t-mark:       #eadfce;   /* the display quote —  1.30:1, deliberately low  */
  --t-gutter:     clamp(1.25rem, 5vw, 3rem);
  --t-ease:       cubic-bezier(.22,.61,.36,1);   /* see motion-easing-and-timing.md §1 */
}
```

**This block was rendered before it was published**, not merely reasoned about: the exact markup and CSS above were assembled into a single file and screenshotted headless at desktop and mobile widths, with JS removed and with reduced-motion forced. Both defects that render exposed — the oval avatar (§9) and the invisible pull-quote mark (§8) — are fixed in the code above and written up as gotchas rather than quietly patched. The measured results: no document-level horizontal overflow, the rail scrollable (`scrollWidth` 1065 vs `clientWidth` 470), equal-height cards including the rating-less card 3, and the no-JS and reduced-motion states both fully visible.

The two deliberately-low ratios are a decision, not an oversight: the unearned star and the display mark carry **no information** — the rating's value lives in its `aria-label` (§2) and the quote's text lives in the `<blockquote>`. They are texture. Everything that carries meaning clears AA for normal text (7.23:1 is the lowest text pair), and the focus ring clears the 3:1 non-text minimum against **every** ground it can land on — the ring is drawn at `outline-offset: 3px`, so check the surface *outside* the element, not only the one under it: `--t-accent` is **7.34:1** on `--t-card`, **6.74:1** on `--t-paper` (where the rail's own ring sits), and **5.34:1** on `--t-rule` (the card border it grazes). Worst case 5.34:1.

```css
/* ── Section shell ───────────────────────────────────────────────────────── */
.testimonials{
  padding-block: clamp(3rem, 8vw, 6rem);
  padding-inline: var(--t-gutter);
  background: var(--t-paper);
  color: var(--t-ink);
}
.testimonials__h{
  margin: 0 0 clamp(1.5rem, 4vw, 2.5rem);
  font-size: clamp(1.5rem, 1.1rem + 2vw, 2.25rem);
  line-height: 1.15;
  text-wrap: balance;
}
/* The sprite must stay in the box tree for <use> to resolve reliably —
   size it to nothing rather than display:none. */
.testimonials__sprite{ position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }

/* ── Grid (default) ──────────────────────────────────────────────────────── */
.testimonials__grid{
  margin: 0; padding: 0; list-style: none;   /* <ul> UA default is padding-inline-start:40px */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: clamp(1rem, 2.5vw, 1.75rem);
}
.testimonials__grid > li{ display: grid; }   /* lets the <figure> stretch to full row height */
.testimonials__grid:focus-visible{ outline: 2px solid var(--t-accent); outline-offset: 3px; }
.testimonials a:focus-visible    { outline: 2px solid var(--t-accent); outline-offset: 3px; }

/* ── Card ────────────────────────────────────────────────────────────────── */
.testimonial{
  margin: 0;                                 /* <figure> UA default is margin: 1em 40px */
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(1.25rem, 3vw, 1.75rem);
  background: var(--t-card);
  border: 1px solid var(--t-rule);
  border-radius: 14px;
}
/* Explicit rows, NOT auto-placement — card 3 has no rating (§9, gotcha 2). */
.testimonial__rating{ grid-row: 1; }
.testimonial__quote { grid-row: 2; }
.testimonial__attrib{ grid-row: 3; }

/* ── Quote ───────────────────────────────────────────────────────────────── */
.testimonial__quote{
  margin: 0;                                 /* <blockquote> UA default is margin: 1em 40px */
  max-inline-size: 46ch;
  font-size: clamp(1rem, .95rem + .25vw, 1.125rem);
  line-height: 1.55;
  quotes: '\201C' '\201D' '\2018' '\2019';
  hanging-punctuation: first;                /* progressive enhancement only — see §8 */
}
.testimonial__quote p         { margin: 0; }              /* (0,1,1) */
.testimonial__quote > p + p   { margin-block-start: .75em; }  /* (0,1,2) — wins, order-independent */
.testimonial__quote > p:first-of-type::before{ content: open-quote; }
.testimonial__quote > p:first-of-type::before{ content: open-quote / ''; }
.testimonial__quote > p:last-of-type::after  { content: close-quote; }
.testimonial__quote > p:last-of-type::after  { content: close-quote / ''; }

.testimonial__quote:lang(fr){ quotes: '\AB' '\BB' '\2039' '\203A'; }
.testimonial__quote:lang(de){ quotes: '\201E' '\201C' '\201A' '\2018'; }
.testimonial__quote:lang(ro){ quotes: '\201E' '\201D' '\AB' '\BB'; }
/* Doubled class = (0,2,0), a TIE with the :lang() rules — so it must stay
   AFTER them; source order is what decides it. See §4. */
.testimonial__quote.testimonial__quote--bare{ quotes: none; }

/* ── Rating (see §2 for the three dependencies) ──────────────────────────── */
.testimonial__rating{
  --rating: 5;
  --star: 1.05rem;
  position: relative;
  display: block;
  inline-size: calc(var(--star) * 5);
  block-size: var(--star);
  margin-block-end: .85rem;
}
.testimonial__row{
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  display: flex; block-size: 100%;
}
.testimonial__row svg{ inline-size: var(--star); block-size: var(--star); flex: 0 0 auto; display: block; }
.testimonial__row--empty{ color: var(--t-star-empty); }
.testimonial__row--fill { color: var(--t-star); inline-size: calc(var(--rating) / 5 * 100%); overflow: hidden; }

/* ── Attribution ─────────────────────────────────────────────────────────── */
.testimonial__attrib{
  margin-block-start: 1.1rem;
  padding-block-start: 1.1rem;
  border-block-start: 1px solid var(--t-rule);
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-areas: 'avatar name' 'avatar role';
  align-items: center;
  row-gap: .1rem;                            /* row-gap only — NO column-gap (§5) */
}
.testimonial__avatar{
  grid-area: avatar;
  inline-size: 2.75rem; block-size: 2.75rem;   /* BOTH axes — §9, the oval trap */
  aspect-ratio: 1;
  border-radius: 50%; object-fit: cover;
  background: var(--t-rule);
  margin-inline-end: .75rem;
}
.testimonial__avatar--initials{
  --seed: 214;
  display: grid; place-items: center;
  background: hsl(var(--seed) 42% 88%);
  color:      hsl(var(--seed) 55% 24%);
  font-size: .8rem; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
}
.testimonial__name{ grid-area: name; font-weight: 600; }
.testimonial__role{ grid-area: role; color: var(--t-muted); font-size: .875rem; }

/* ── Carousel — MUST come after the base .testimonials__grid rule ────────────
   Both selectors are (0,1,0); a media query adds no specificity, so this block
   wins on source order alone. Move it above and the grid silently stays a grid. */
@media (max-width: 48rem){
  .testimonials__grid{
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    overscroll-behavior-inline: contain;     /* no accidental swipe-back */
    margin-inline: calc(var(--t-gutter) * -1);  /* bleed past the section padding… */
    padding-inline: var(--t-gutter);            /* …and restore it inside the scroller */
    scroll-padding-inline: var(--t-gutter);     /* so a snapped card isn't flush to the edge */
    padding-block: 4px;                      /* overflow-y is clipped here — room for the ring */
  }
  .testimonials__grid > li{
    flex: 0 0 min(78%, 22rem);
    scroll-snap-align: start;
  }
}

/* ── Reveal (§6) ─────────────────────────────────────────────────────────── */
@media (prefers-reduced-motion: no-preference){
  .js .testimonials__grid > li{ opacity: 0; translate: 0 1.25rem; }
  .js .testimonials__grid.is-revealed > li{
    opacity: 1; translate: none;
    transition: opacity   .55s var(--t-ease) var(--d, 0s),
                translate .55s var(--t-ease) var(--d, 0s);
  }
}
@media (prefers-reduced-motion: reduce){
  .js .testimonials__grid > li{ opacity: 1; translate: none; transition: none; }
  .testimonials__grid{ scroll-behavior: auto; }
}
```

---

## 8. Pull-quote variant (the single editorial quote)

The `saas-light-mode` / `editorial-longform` shape. Same figure/blockquote/figcaption spine, different type scale, and the **one signature move** of this recipe: the outsized display mark set behind the text.

```html
<figure class="pullquote">
  <blockquote class="pullquote__quote" cite="https://example.com/⟨press-item⟩">
    <p>⟨One sentence. Under twenty words. If it needs two sentences it is a card, not a pull-quote.⟩</p>
  </blockquote>
  <figcaption class="pullquote__attrib">
    ⟨Given Family⟩ &mdash; ⟨Role⟩, <cite>⟨Title of the publication⟩</cite>
  </figcaption>
</figure>
```

```css
.pullquote{
  margin: 0 auto;
  max-inline-size: 44rem;
  padding-inline: var(--t-gutter);
}
.pullquote__quote{
  position: relative;
  isolation: isolate;                        /* REQUIRED — see the z-index note below */
  margin: 0;
  max-inline-size: 24ch;                     /* display sizes need a much shorter measure */
  font-size: clamp(1.5rem, 1.1rem + 2.2vw, 2.6rem);
  line-height: 1.18;
  letter-spacing: -.015em;
  text-wrap: balance;                        /* MDN: text-wrap is Baseline "Newly available" (2024) */
  quotes: none;                              /* the display mark REPLACES the inline pair (§4) */
}
.pullquote__quote p{ margin: 0; }
.pullquote__quote::before{
  content: '\201C';
  position: absolute;
  inset-block-start: -.42em; inset-inline-start: -.36em;
  z-index: -1;                               /* behind the text — see the caveat below */
  font-size: 3.2em; line-height: 1;
  color: var(--t-mark);
  pointer-events: none;
}
.pullquote__quote::before{ content: '\201C' / ''; }   /* enhancement; plain form above survives */
.pullquote__attrib{
  margin-block-start: 1.25rem;
  color: var(--t-muted);
  font-size: .9375rem;
}
.pullquote__attrib cite{ font-style: normal; color: var(--t-ink); }
```

- **`text-wrap: balance`** is the right tool here specifically because a pull-quote is a handful of lines — browsers cap how many lines they will balance, so the cost is negligible at this size and it prevents the one-word last line. MDN lists `text-wrap` as Baseline **Newly available** (March 2024); re-check at write time.
- **`hanging-punctuation: first`** (used on the *card* quote in §7b, where the mark is inline) is **Safari-only** and MDN states it is **not Baseline**. Treat it as pure progressive enhancement: it must never be the reason a layout lines up, and it needs inline padding to hang into — inside a scroller or an `overflow: hidden` box the hung glyph is simply clipped.
- **`isolation: isolate` is load-bearing, not decoration — the mark is invisible without it.** `position: relative` with `z-index: auto` does **not** create a stacking context, so a `z-index: -1` pseudo-element escapes upward to the nearest ancestor that does (usually the root) and paints *behind that ancestor's background*. Give any section behind it a `background` — as the pull-quote band in §7 does — and the mark simply vanishes, with nothing in the pseudo's own rules to blame. This was reproduced in a browser, not reasoned about. `isolation: isolate` makes `.pullquote__quote` its own stacking context, so `z-index: -1` now means "behind this element's own text" rather than "behind the page." The remaining limit is unchanged: if you give `.pullquote__quote` *itself* a background, the mark goes behind that.

---

## 9. Gotchas (read before you ship)

- **The browser's own defaults will fight you twice, and both look like bugs in your CSS.**
  1. **UA margins.** The HTML rendering spec sets `blockquote, figure { margin-block: 1em; margin-inline: 40px }` and `ol, ul { padding-inline-start: 40px }`. Skip the resets and every card is inset 80px horizontally — at a 375px viewport that is more than a fifth of the screen gone, and the card looks "mysteriously narrow" with nothing in your own CSS to blame. All three resets are in §7b; none is optional.
  2. **The oval avatar** — the trap the `width`/`height` attributes set for you. Those attributes (added in §5 to prevent CLS) become **presentational hints**, i.e. real `width` and `height` declarations at the bottom of the cascade. If your CSS sizes only one axis — `inline-size: 2.75rem` plus `aspect-ratio: 1`, which is the obvious way to write it — the *other* axis is not `auto`, so `aspect-ratio` never applies: the image keeps `height: 96px` from the attribute and renders as a 44×96 **oval** with a `border-radius: 50%` ellipse, while the initials-chip variant beside it (a `<span>`, which gets no presentational hint) is a perfect circle. Set **both** `inline-size` and `block-size` explicitly. Reproduced in a headless render of §7's exact markup — this is not a hypothetical.
- **Auto-placement breaks the equal-height card the moment one testimonial has no rating.** With `grid-template-rows: auto 1fr auto` and no explicit rows, a rating-less card puts the quote in the `auto` row and the attribution in `1fr` — its footer floats to the middle while its neighbours' footers sit on the baseline. Assign `grid-row: 1`, `grid-row: 2` and `grid-row: 3` explicitly on the three parts (§7b) — note `grid-row` takes at most `<start> / <end>`, so `1 / 2 / 3` is a parse error and the declaration is dropped. Card 3 of the demo markup exists to make this visible.
- **The carousel `@media` block must sit *after* the base grid rule.** `.testimonials__grid` is `(0,1,0)` in both places and a conditional group rule adds no specificity, so the winner is decided purely by source order. Paste the media query above the base rule — as happens naturally when you group all your media queries at the top of a stylesheet — and the section silently stays a grid on mobile with no error anywhere.
- **`scroll-snap-type: x mandatory` + variable-width items can trap the reader.** `mandatory` forces a landing point; if an item is wider than the scrollport (a long quote at 375px with a card set to a fixed `rem` width), the scroller can refuse to settle anywhere useful. Keep the item basis relative (`min(78%, 22rem)` in §7b) and drop to `proximity` if the card widths vary. Related: `overflow-x: auto` makes the block axis clip too, so a focus ring on a card is cut off unless the scroller carries a little `padding-block` — the 4px in §7b is doing that job.
- **A native scroller is only keyboard-scrollable if something can focus it.** `tabindex="0"` on the `<ul>` guarantees it in every browser, at the cost of one extra tab stop that is also present in grid mode where there is nothing to scroll. That is the trade this recipe takes, because the failure it prevents (a rail of testimonials no keyboard user can reach past the first card) is much worse than a redundant stop. Browsers have been moving toward making scroll containers focusable automatically — check the current state on MDN BCD before deciding to drop the attribute, and if you drop it, test with the keyboard in each engine rather than assuming.

---

## 10. Before you ship this (checklist — full gate is `craft-and-performance.md`)

Section-specific only. The general a11y / Core Web Vitals gate is the **"Pre-ship checklist"** in [`craft-and-performance.md`](../craft-and-performance.md); run it after this one.

- [ ] **One real `<h2>` per section, wired with `aria-labelledby`** — not `aria-label`, not pointed at a non-heading, not a heading-less landmark. Hidden by design → real `<h2>` + `.sr-only`.
- [ ] **Attribution is outside the `<blockquote>`**, in a `<figcaption>` inside the `<figure>`. No name inside the quotation; no orphan `<cite>` sibling.
- [ ] **`<cite>` wraps a work, never a person.** If there is no publication, there is no `<cite>`.
- [ ] **Quote text is in a `<p>`** — not a bare text node — so the `::before`/`::after` quote marks have an element to hang on and `p + p` spacing works. (The `46ch` measure is on the blockquote and applies either way; the marks are the thing that silently disappears.)
- [ ] **The rating has an accessible name.** `role="img"` + `aria-label`, or visually-hidden real text + `aria-hidden` glyphs. Verify in the browser's accessibility pane that it announces "Rated N out of 5" — an `aria-label` on a bare `<div>` is discarded and inspects as nameless.
- [ ] **No rating is invented.** If you don't have a real, permissioned number, omit the widget (demo card 3).
- [ ] **Avatar `alt=""`**, not a redundant "Photo of ⟨Name⟩", and `width`/`height` attributes present. Data URI or initials chip inside a single-file template — zero external images.
- [ ] **Avatar is actually round.** Both `inline-size` and `block-size` set in CSS; compare the `<img>` fill against the initials fill side by side — if one is an oval, the presentational hint won (§9).
- [ ] **Quote glyphs are not in the text node.** No straight `"` typed into the markup; the CSS pair (cards) or the display mark (pull-quote), never both on one element.
- [ ] **Cards are equal-height with the attribution on the baseline** — including a card with no rating.
- [ ] **Carousel is keyboard-scrollable**, snaps, and doesn't swipe-navigate away. Tab to it, arrow through it, check the focus ring isn't clipped.
- [ ] **Reduced-motion end state is the FINAL VISIBLE state** — flip the OS flag live: cards visible and in position, snap still working, smooth scrolling off. Not a zeroed duration.
- [ ] **No-JS end state is visible** — remove the `.js` class (or disable JS) and confirm every card renders, in position, readable, crawlable.
- [ ] **Responsive to 375px** — no horizontal overflow on the page body; the rail scrolls inside itself.
- [ ] **Contrast obeys what you wrote.** If you changed a token, recompute the ratio and update the comment beside it; do not carry over a number from this file that no longer describes your colours.
- [ ] **`&amp;` escaped** in any quote text containing an ampersand; the block is valid HTML.
- [ ] **No fabricated support claims.** Baseline stated only as *Limited* / *Newly available* / *Widely available*; `hanging-punctuation` shipped as an enhancement, never a dependency; `overscroll-behavior-inline` and the `content: … / ''` alt-text syntax re-checked on webstatus.dev / MDN BCD at write time. No invented version numbers, dates, or byte sizes.
- [ ] **No fabricated social proof.** Every quote is real and permissioned, or every quote is a marked `⟨placeholder⟩` and the page carries its fictional-demo marker. No asserted company registration, award, certification, or press mention that you cannot evidence.
- [ ] **Then run the full `craft-and-performance.md` pre-ship checklist.**

**Re-measure the numbers in §0** — run from `references/templates/`. The comments are the output **on 2026-07-28**; the library grows, so treat every one as a snapshot to be replaced, not a constant to be trusted:

```bash
ls */index.html | wc -l                                        # denominator: 55
grep -ilE '<blockquote' */index.html | wc -l                   # 23 templates
grep -ohE '<blockquote' */index.html | wc -l                   # 68 instances
grep -ohE '<blockquote[^>]*cite=' */index.html | wc -l         # 0 with a machine-readable source
grep -ohE '<cite[ >]' */index.html | wc -l                     # 6 <cite> elements (0 wrapping a work)
grep -ilE 'prefers-reduced-motion' */index.html | wc -l        # 55
```

The blockquote-first-child breakdown (51 bare text nodes / 9 `<div>` / 7 `<p>` / 1 `<span>` = 68), the attribution-convention census, and the 34-rating audit were produced by short scripts over the same file set rather than by single greps — re-derive them the same way, and update §0 in place rather than trusting the counts printed here. Two traps when you re-derive: count rating **containers** by class token (`stars`, `rating`, …) and exclude the per-glyph `--fill` / `--empty` / `row` parts, or a loose "three star glyphs nearby" heuristic double-counts ancestor wrappers and roughly doubles the total; and read `prefers-reduced-motion` bodies with a brace-balanced scan, not a lazy regex.
