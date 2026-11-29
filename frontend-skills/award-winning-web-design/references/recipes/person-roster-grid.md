# Recipe — Person / roster grid (the semantic person card and the photo-free portrait ladder)

**What this builds:** one complete, copy-paste-runnable team / staff / speakers / hosts / trainers band — a grid of person cards where the **name is a real heading and the role is not**, where each person is **one tab stop or none** (never three), and where the portrait problem the library's own no-external-images rule creates is solved by a three-rung **photo-free portrait ladder** (monogram plate → seeded geometric plate → procedural SVG) whose plate is always `aria-hidden` because the name carries the meaning. Native CSS for the grid, the plate and the baseline alignment; JS only arms the reveal. **When to use:** any "meet the team" / "our staff" / "speakers" / "hosts" / "coaches" / "partners" band — the section **10 of the library's 61 templates** hand-roll, with **six different spellings of the same portrait plate** between them.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap copy, count, colours and the breakpoint for the brief.

> **Cross-links (read alongside):** the duplication ledger that carries this row is [`component-patterns.md` → *Duplication ledger — the recipe queue*](../component-patterns.md#duplication-ledger--the-recipe-queue). The row now reads **"covered — adopt, don't re-cut"** — it was the top uncovered row until this recipe shipped, and the ledger's ranking paragraph now says of the whole queue that "**Nothing is**" uncovered, so a template that re-cuts a roster by hand is a review finding, not a gap. Read its instruction to "measure on section markup, not on class names" before you re-run anything here. The card *shell* (elevation, mask, hover depth) is [`component-patterns.md`](../component-patterns.md) **§(e) Card / tile hover system** — a person card **is** a card; don't re-cut the shell here. The `<details>` mechanism behind the bio-on-expand variant (§7a) is **§(h) Accordion / disclosure** of that same file. Stagger step, delay cap and the easing token are [`motion-easing-and-timing.md`](../motion-easing-and-timing.md) **§1 (the named-easing table)**, **§2 (the duration scale)**, **§3 (stagger choreography)**. **If you lift the easing token from a sibling recipe instead, check the value first:** `pricing-tier-grid.md:358`, `process-step-sequence.md:286` and `testimonial-quote-block.md:444` all ship `cubic-bezier(.22,.61,.36,1)` annotated *motion-easing §1*, and that curve is **not in §1's table** — the string `.22,.61,.36,1` appears nowhere in that file. The row they were reaching for is `power4.out` = `cubic-bezier(0.22, 1, 0.36, 1)`, which is what §6b below now carries. Three files still need the same correction. The reveal contract — hidden state gated behind `.js`, finished state as the default — is the same law as [`process-step-sequence.md`](./process-step-sequence.md) **§5** and [`testimonial-quote-block.md`](./testimonial-quote-block.md) **§6**; do not re-derive it, copy it. If the roster needs facets ("filter by team, by office"), the controls are [`filterable-listing-index.md`](./filterable-listing-index.md) and this file is only the card inside it. The full a11y / CWV gate is [`craft-and-performance.md`](../craft-and-performance.md) **"Pre-ship checklist"**; §9 here points at it, it does not replace it.

---

## 0. Why this recipe exists (measured, with the command beside each number)

Measured **2026-07-28** against `references/templates/*/index.html` — **61 files, one per template**. Every number in the table carries the command that produces it; the long proxies live in §9. **This is a dated snapshot, not a constant**; the library grows *fast* — the denominator moved 58 → 61 while this recipe was being written, so re-run the commands and edit these numbers in place rather than trusting them.

Run everything below from `references/templates/`, after this setup:

```bash
T="arcade-dither-1bit beauty-salon-soft event-conference fitness-bold funeral-home-register
   gaming-esports-neon law-firm-authority medical-clinic-calm podcast-audio vaporwave-synthwave"
F=$(for t in $T; do echo $t/index.html; done)
```

| Finding | Measured | Reproduces from |
|---|---|---|
| Templates shipping a person / roster band | **10 / 61** (11 by grep, 2 false positives, 1 miss — see below) | `ls */index.html \| wc -l` → **61**; the structural proxy in §9 → **11**; then hand-read the 11: **11 − 2 + 1 = 10** |
| …whose person container is a **list** (`<ul>`/`<ol>`) | **2 / 10** (`event-conference`, `funeral-home-register`). The other 8 use a `<div>` or a bare `<article>` pile | `grep -lE '<(ul\|ol)[^>]*class="[^"]*(team\|staff\|people\|crew\|roster\|host\|speaker\|coach\|member\|partner)' $F \| wc -l` → **2** |
| …that make the **name** a real heading | **9 / 10** — `arcade-dither-1bit` uses `<figcaption><strong>`, so its **two** studio members contribute nothing to the document outline | `awk '/<div class="crew">/,/<\/section>/' arcade-dither-1bit/index.html \| grep -cE '<h[1-6]'` → **0**, and the same range piped to `grep -c '<figcaption><strong>'` → **2**. The other nine put the name in an `<h3>` |
| …that make the **role** a heading (the classic outline-poisoning bug) | **0 / 10** — the library gets this right. Of the 8 that class the role line at all: `<p class="role">` ×5, `<span class="role">` ×2, `<div class="role">` ×1. (The other two don't call it a role: `vaporwave-synthwave` uses `.genre`, `arcade-dither-1bit` an unclassed `<span>`.) **Preserve this; do not "promote" the role to an `<h4>`** | `for t in $T; do echo "$t $(grep -ohE '<(p\|span\|div\|h[1-6]) class="(role\|genre)"' $t/index.html \| sort -u \| tr '\n' ' ')"; done` → five `<p class="role"`, two `<span class="role"`, one `<div class="role"`, one `<p class="genre"`, `arcade-dither-1bit` blank, **and no `<h*>` on any line** |
| …whose portrait plate is announced (`role="img"` + `aria-label`) rather than hidden | **9 / 10** (the tenth, `funeral-home-register`, ships no plate) — and **8 of those 9 put the person's own name inside the label**, so the name is announced twice per card | `grep -lE 'role="img"[^>]*aria-label="[^"]*(ortrait\|vatar\|onogram)' $F \| wc -l` → **9**; print the labels with `-o` instead of `-l` and only `arcade-dither-1bit`'s omit the person's name |
| Distinct spellings of "the portrait plate" | **6** across those 9: bare `.plate` ×3 (`arcade-dither-1bit`, `event-conference`, and `law-firm-authority`, where it wraps a `.initials` monogram) · `.member-plate` · `.photo` · `.portrait` · `.avatar` ×2 · `.por` | `for t in $T; do printf '%-24s' "$t"; grep -m1 -B3 'aria-label="[^"]*\(ortrait\|vatar\|onogram\)' $t/index.html \| grep -oE 'class="[a-z][a-z0-9 _-]*"' \| tail -1; echo; done` → the right container for **7 of the 10** outright, plus a correct blank for `funeral-home-register` (no plate). **Two need hand-reading:** it prints `class="kw mono"` for `event-conference` (an inner badge — the container two lines up is `<div class="plate">`) and nothing for `gaming-esports-neon`, whose `<div class="avatar">` is a JS template string |
| …that apply a **hover** state to the person card or plate | **5 / 10** (`beauty-salon-soft`, `event-conference`, `fitness-bold`, `gaming-esports-neon`, `podcast-audio`) | the hover/focus grep in §9 — five templates print a line, five print nothing |
| …of those, that mirror it on `:focus-visible` | **1 / 5** (`gaming-esports-neon`, which prints `.player:hover,.player:focus-visible`). Four animate on hover only | same grep |
| …that reach reduced motion via the universal `animation-duration: .01ms !important` blanket | **10 / 10** | `grep -ilE 'animation-duration:[[:space:]]*\.?0*1?ms[[:space:]]*!important\|animation:[[:space:]]*none[[:space:]]*!important' $F \| wc -l` → **10** |
| …whose roster is built entirely by JS into an empty container | **1 / 10** (`gaming-esports-neon`: `<div class="roster" id="rosterGrid"><!-- Players injected --></div>`) — with JS off, the section has a heading and no people | `grep -cE "^    \{no:'[0-9]+'," gaming-esports-neon/index.html` → **6** players in the JS array; `awk '/id="rosterGrid"/,/<\/div>/' gaming-esports-neon/index.html` prints three lines — the opening `<div>`, `<!-- Players injected -->`, the closing `</div>` |

Three of those rows are worth reading as bugs, not stats:

- **The grep that finds this section lies in both directions, and the ledger's own rule says why.** The structural proxy returns **11** files; two are false positives and one real roster is missed. `portfolio-analog-grain`'s `id="roster-h"` labels a *client* roster (`<h2 id="roster-h" class="sr-only">Recognition and clients</h2>` over `<h4>Awards</h4>` and a list of award bodies) — no people. `senior-living-largeprint`'s `id="h-staff"` labels a staffing-**ratio** table (`<h2 id="h-staff">The ratios, as numbers</h2>` over `1 : 6`, `1 : 11`) — no bios. And `fitness-bold` ships a real trainers grid that names nothing `team`: its container is `.coach-grid`, its card `.coach`, its plate `.por`. **Count = 11 − 2 + 1 = 10.** This is the ledger's "measure on section markup, not on class names" warning happening live.
- **`arcade-dither-1bit` demotes the person to a caption.** `<figcaption><strong>R. Ashworth</strong><span>Systems, tools, the renderer</span></figcaption>`, and one more like it for M. Okonjo. `<strong>` is importance, not structure: **both** people — the whole studio, which its own boilerplate calls "a two-person independent studio" — are unreachable by heading navigation and invisible to any outline. Two is a small number and that is exactly the trap: the same markup at nine people is a nine-person hole in the outline. It is the mirror image of the role-as-heading bug — same cause (styling chosen before semantics), opposite symptom.
- **Eight of nine plates announce the person twice.** `aria-label="Portrait plate for Amara Voss"` sits immediately before `<h3>Amara Voss</h3>`; `aria-label="Monogram plate for Eleanor Ostrand"` before `<h3>Eleanor Ostrand</h3>`; `aria-label="Operator portrait for '+esc(seed)+'"` — called as `avatar(p.name, p.hue)`, so the seed *is* the name — on the line immediately before `'<h3>'+esc(p.name)+'</h3>'` in the same template string. The plate is a decorative stand-in for a photograph that does not exist — it carries no information the heading beside it does not already carry. §2 hides it.

---

## 1. The semantic spine, before any CSS

```
.roster                     ← the <section>
  .roster__h                ← the real <h2>
  .roster__list             ← the <ul>
    .person                 ← the <li>
      .person__plate        ← aria-hidden decorative portrait (§2)
      .person__name         ← the <h3>. The NAME. Nothing else.
      .person__role         ← a <p>. NOT a heading.
      .person__bio          ← a <p>
```

**Rule 1 — the name is the heading, the role is a line beside it.** A person is not a section of the document; a person's *name* is what a reader scans for and what a screen-reader user jumps between. Put the job title in an `<h4>` and the heading-jump list fills with "Managing Partner", "Partner", "Partner", "Counsel" — four identical-sounding stops that identify nobody. The library is clean on this today (**0 / 10**); the failure is one well-meaning edit away, because a role *looks* like a subheading.

```html
<!-- ✓ RIGHT -->
<h3 class="person__name">⟨Given Family⟩</h3>
<p class="person__role">⟨Role⟩</p>

<!-- ✗ WRONG — the outline is now a list of job titles -->
<h3>⟨Given Family⟩</h3><h4>⟨Role⟩</h4>

<!-- ✗ ALSO WRONG — arcade-dither-1bit's shape. <strong> is emphasis, not
     structure: the person is unreachable by heading navigation. -->
<figcaption><strong>⟨Given Family⟩</strong><span>⟨Role⟩</span></figcaption>
```

**Rule 2 — each person is one item in a list.** `<ul>` + `role="list"` (the role is restated because `list-style: none` is known to strip list semantics in some engines — the WebKit/VoiceOver case; **verify in a real screen reader**, do not take this or any AT claim on trust). The payoff is "item 3 of 9", which is the one fact a roster page owes a non-visual reader and which a `<div>` pile cannot give. **8 of the 10** templates ship the pile.

**Rule 3 — one tab stop per person, or none.** Three separate links per card (name, "read bio", email) means a keyboard user traverses 27 stops to pass a nine-person team. Two shapes are correct and they are mutually exclusive:

| Shape | Tab stops per person | Use when |
|---|---|---|
| **Not interactive** (§6 default) | 0 | the card *is* the content — name, role, one-line bio, nothing behind it |
| **Whole card is one link** (§4) | 1 | there is a real per-person page to go to |

Do **not** nest a heading inside the anchor to get the second shape. `<a><h3>⟨Name⟩</h3><p>⟨Role⟩</p><p>⟨Bio⟩</p></a>` parses (the `<a>` content model is transparent) and gives the link an accessible name of *name + role + entire bio* — announced in full, every card, forever. §4 uses the stretched-link overlay instead: the anchor wraps **only the name**, and a pseudo-element supplies the card-sized hit area.

**Rule 4 — one real `<h2>`, wired with `aria-labelledby`.** Not `aria-label`, not pointed at a non-heading, never a heading-less landmark. Hidden by design → real `<h2>` + `.sr-only`.

---

## 2. The photo-free portrait ladder

The library forbids external images, and most small-business rosters have no usable headshots anyway. That constraint is what produced six competing plate implementations. Here is the ladder, cheapest first — **pick one rung and use it for the whole roster.** Mixing rungs inside one grid is the tell that nobody decided.

**The rule that holds on all three rungs:**

1. **The plate is `aria-hidden="true"`.** It is a decorative stand-in for a photograph that does not exist. It is *not* an `<img>` of the person and must not claim to be one. This is the fix for the 8-of-9 double-announcement in §0.
2. **The name carries the meaning**, in a real heading, in text, beside the plate.
3. **The plate is never the only place the initials appear.** A grid of monograms with no names is a grid of anagrams.
4. **Never assert that the plate depicts the person.** `aria-label="Portrait of ⟨Name⟩"` on a procedurally generated shape is a claim about a likeness that does not exist. Hide it.

### Rung 1 — monogram plate

Initials, set in the display face, letter-spaced. Zero bytes, zero dependencies, ages well.

```html
<span class="person__plate" style="--seed:214" aria-hidden="true"><span class="person__initials">⟨EO⟩</span></span>
```

**The initials are a second source of truth for a fact the name already contains** — exactly the liability [`process-step-sequence.md`](./process-step-sequence.md) §2 removes from step numerals by generating them with a CSS counter. There is no CSS equivalent here: no property derives "EO" from "Eleanor Ostrand". So the digits-desync problem stays, silently: rename the person, forget the plate, and the card shows somebody else's monogram with no error anywhere. It is a **review step, not a mechanism** — §9 has the checkbox.

### Rung 2 — seeded geometric plate (shipped in §6)

The same box, given a per-person matte from **one** custom property. A `conic-gradient` wedge over a flat ground reads as an abstract shoulder line inside the arch; the hue is the only thing that changes per person, so nine people are nine plates from one rule.

```css
background:
  conic-gradient(from 202deg at 50% 84%,
    hsl(var(--seed) 26% 82%) 0deg 136deg, transparent 136deg 360deg),
  hsl(var(--seed) 26% 88%);
```

**Seed it with `style="--seed:214"`, not `data-seed="214"`.** CSS cannot read a data attribute into a numeric context: the typed `attr()` that would allow `hsl(attr(data-seed type(<number>)) …)` is not something to rely on — **check MDN BCD at write time**, and until it is boring, an inline custom property is the house idiom (it is also what [`testimonial-quote-block.md`](./testimonial-quote-block.md) §5 uses for its initials chip). Keep the same seed per person across every page so a face-shaped memory forms.

### Rung 3 — procedural inline SVG

An arch matte, a blob, a halftone dither — whatever the template's direction already speaks. Seven of the nine plate-shipping templates are on this rung and all do it well *visually*: `medical-clinic-calm`, `podcast-audio`, `event-conference`, `beauty-salon-soft`, `fitness-bold` and `vaporwave-synthwave` inline an SVG, `gaming-esports-neon` builds the same SVG from a JS string. (`arcade-dither-1bit` reaches the same place with **no SVG at all** — a `<div class="dth">` carrying four layered gradients in a `--tone` custom property — which is rung 2 taken to its limit rather than rung 3. `law-firm-authority` is the library's one rung-1 monogram.) The only change this recipe asks for is `aria-hidden="true"` on the wrapper instead of `role="img" aria-label="Portrait of ⟨Name⟩"`. Keep the SVG inline (zero external images), keep it under a few hundred bytes, and give it `focusable="false"` so old engines don't hand it a tab stop.

---

## 3. Grid mechanics — and the honest limit of `auto-fit`

```css
grid-template-columns: repeat(auto-fit, minmax(min(var(--r-col), 100%), 1fr));
```

**What `auto-fit` buys you, precisely:** it collapses empty tracks, so a three-person roster on a wide viewport fills the row instead of hugging a phantom fourth column. `auto-fill` would keep that ghost track. For a roster — where the count is whatever the client's team happens to be — `auto-fit` is the only correct choice. Same reasoning as [`testimonial-quote-block.md`](./testimonial-quote-block.md) §3.

**What it does not buy you, measured:** it does **not** prevent a short last row. At an 867px viewport the §6 block resolves to three **242.77px** columns, and seven people land **3 / 3 / 1** — a lone card at a third of the row width. (Derive it rather than trusting the readout: `5vw` gutter = 43.35px a side and `3vw` gap = 26.01px, so `(867 − 2×43.35 − 2×26.01) / 3 = 242.76`.) Nothing in CSS knows both the item count and the resolved column count, so there is no width-aware quantity query to write, and inventing one (`:last-child:nth-child(3n+1)`) hard-codes a column count that the very next breakpoint changes. **The orphan row is a content decision, not a CSS bug**: ship a count that divides at your common widths, or accept it. Do not paper over it with a rule that is wrong at two breakpoints out of three.

**`min(var(--r-col), 100%)` is insurance, not a fix for a bug you have.** At the shipped `--r-col: 15rem` (240px) there is no overflow even at a 320px viewport, and the §6 block measured `scrollWidth === clientWidth` at 360px. The `min()` earns its place the moment somebody raises `--r-col` past the narrowest content box — at which point the bare `minmax(20rem, 1fr)` overflows the page and `min()` silently does not.

**The role baseline — this is the part every hand-rolled roster gets wrong.** Cards in a row are equal height (grid stretch), but *inside* the card the role sits directly under the name, so a **two-line name pushes that card's role one line lower than its neighbours'.** It reads as a typo in the content, not as a layout rule. Two declarations fix it:

```css
.person{ display: grid; grid-template-rows: auto auto auto 1fr; }   /* plate · name · role · bio */
.person__name{ min-block-size: calc(2 * var(--r-name-size) * var(--r-name-lh)); }  /* reserve 2 lines */
```

Measured on the §6 block at 1280px with a deliberately long name (`⟨Marcus Weir Fitzgerald-Osei⟩` wraps to two lines — line-box count on the four names (`var r=document.createRange(); r.selectNodeContents(nameEl); r.getClientRects().length` — a Range, **not** `nameEl.getClientRects()`, which returns 1 for any block element however many lines it wraps to) reads `1, 2, 1, 1` — the other three don't): **all four `.person__role` tops read the same value**, and all four `.person__name` heights read **42.5px**, which is `calc(2 × 1.0625rem × 1.25)` exactly, so the calc parses and the reservation holds. The *equality* is the claim; the absolute top depends on the `<h2>`'s font metrics, so it is a property of your type stack, not of this recipe — a re-run in a bare `system-ui` harness put all four at `521.67px`.

Two limits, stated rather than hidden: a name that wraps to **three** lines breaks it again — the answer is a shorter column or a smaller name size, not a third reserved line, which would leave a hole under every one-line name at wide widths. And assign the rows **explicitly** — a card that omits the bio otherwise lets auto-placement pull the next element into the freed cell.

> **A cross-recipe correction, so nobody cargo-cults it.** [`process-step-sequence.md`](./process-step-sequence.md) §8 gotcha 7 requires `align-content: start` on its grid items, because its rows are all `auto` and `align-content`'s `normal` behaves as *stretch*, dumping the leftover height into row 1. **That does not apply here and you should not copy the declaration.** This card's last row is `1fr`, so the bio absorbs the slack and there is never any leftover for `align-content` to distribute — it is a no-op. Delete the `1fr` (say, to drop the bio) and the gotcha goes live again.

---

## 4. Interaction — the whole-card link, and the focus mirror

Skip this section entirely for the non-interactive default. When there *is* a per-person page, **two** edits to §6a — the anchor, and the modifier class on the `<section>`:

```html
<!-- 1. The modifier. The overlay + ring CSS below needs no modifier, but every
        rule of the plate morph (the block further down, and the same block in
        §6b) is scoped to .roster--linked — and §6a's section is bare
        `class="roster"`. Omit this and you get the focus ring while the
        signature move silently does not exist. Verified by render: with the
        class the plate reports `transition-property: border-radius` at `0.45s`;
        with the class removed, `all / 0s` — no transition at all. -->
<section class="roster roster--linked" aria-labelledby="roster-h">

<!-- 2. The anchor, wrapping ONLY the name. -->
<h3 class="person__name"><a class="person__link" href="⟨/team/name⟩">⟨Given Family⟩</a></h3>
```

```css
.person{ position: relative; }                       /* containing block for the overlay */
.person__link{ color: inherit; text-decoration: none; }
.person__link::after{ content: ""; position: absolute; inset: 0; border-radius: var(--r-radius); }

/* The ring is drawn on the OVERLAY, which is the card's box — so the indicator
   outlines the whole card instead of just the name text. */
.person__link:focus-visible{ outline: none; }
.person__link:focus-visible::after{ outline: 2px solid var(--r-accent); outline-offset: 3px; }
```

Verified by rendering, not by reading: with the link focused, `getComputedStyle(a, '::after').outline` reports `rgb(15, 79, 69) solid 2px` at `outline-offset: 3px` and the anchor's own `outlineStyle` is `none`. The ring sits 3px **outside** the card border, so its ground is `--r-paper` — **8.37:1**, well past the 3:1 non-text floor.

**Two costs, both real, both measured.** `document.elementFromPoint()` over the bio text returns `A.person__link` — the overlay is on top of everything in the card. So (1) **the card's text is no longer selectable**, and (2) **any second link inside the card is unreachable** until you lift it with `position: relative; z-index: 1`. If the roster needs selectable bios, do not stretch the link; make the name the only click target and accept it.

**`:focus-visible` must mirror every hover state.** Four of the five templates that animate a person card on hover ship no focus equivalent, so the affordance simply does not exist for a keyboard user. The signature move here is the plate's arch squaring off; it is mirrored with `:focus-within` on the card:

```css
@media (prefers-reduced-motion: no-preference){
  .roster--linked .person__plate{ transition: border-radius .45s var(--r-ease); }
  .roster--linked .person:hover        .person__plate,
  .roster--linked .person:focus-within .person__plate{ border-radius: var(--r-arch-open); }
}
```

`:focus-within` — not `:has(… :focus-visible)` — on purpose. The morph is **decoration**, so a mouse-click focus triggering it is harmless, and `:focus-within` needs no support caveat. The **indicator** is a different job and stays on `:focus-visible`, where a mouse ring would be noise.

---

## 5. Reveal + reduced motion + no-JS (the finished state is the default)

Three states, and the *default* is the completed one. Nothing here is hidden by a rule that only JS can undo.

```css
/* DEFAULT = final, visible, in position. There is no hidden state at this level. */

@media (prefers-reduced-motion: no-preference){
  /* The hidden state exists ONLY where JS is proven present AND motion is welcome. */
  .js .roster__list > .person{ opacity: 0; translate: 0 .75rem; }

  .js .roster__list.is-revealed > .person{     /* (0,4,0) beats (0,3,0) above */
    opacity: 1; translate: none;
    transition: opacity   .5s var(--r-ease) var(--d, 0s),
                translate .5s var(--r-ease) var(--d, 0s);
  }

  /* Stagger from DOM position, not from a number typed per card. .08s is the
     bottom of the band motion-easing §3's stagger table gives for "Cards / grid
     items / images" (0.08–0.12 s); the n+5 rule caps the group at .32s, so the
     reveal finishes inside a fixed window however many people the client turns
     out to have — §3's `amount`, spelled in CSS. Ranges do not overlap, so these
     four rules are order-independent. */
  .person:nth-child(2)   { --d: .08s; }
  .person:nth-child(3)   { --d: .16s; }
  .person:nth-child(4)   { --d: .24s; }
  .person:nth-child(n+5) { --d: .32s; }
}

/* Belt-and-braces. The two queries are mutually exclusive so this cannot fight
   the block above; it exists so the END STATE is written down, not inferred. */
@media (prefers-reduced-motion: reduce){
  .js .roster__list > .person{ opacity: 1; translate: none; transition: none; }
}
```

**Substitute, don't delete — and note what the plate morph does under `reduce`.** The `component-patterns.md` [Component pre-ship checklist](../component-patterns.md#component-pre-ship-checklist) asks for a block that "removes the *motion* while keeping the *behavior* (substitute, don't delete)". **10 / 10** of the measured templates instead reach reduced motion through the universal `animation-duration: .01ms !important` blanket, which *collapses* an effect rather than substituting for it — and, decisively, **cannot restore a hidden default**: a card resting at `opacity: 0` stays there forever when the trigger never fires. Here the §4 morph lives entirely inside `no-preference`, so under `reduce` the plate simply **stays at its resting arch** — the shape the card has when nobody is touching it. Never a squared-off plate frozen mid-transition, and never a collapsed or invisible card.

**Bootstrap order — get this wrong and the band is blank.**

```html
<!-- 1. INLINE IN <head>, before first paint. Without it a JS-disabled load never
        sees `.js`, so the cards are never hidden — which is exactly the point.
        With it, there is no flash of the hidden state on a JS-enabled load. -->
<script>document.documentElement.classList.add('js');</script>
```

```js
// 2. End of <body> (or deferred), so .roster__list exists when queried.
(function () {
  var lists = document.querySelectorAll('.roster__list');
  if (!lists.length) return;
  var motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // No observer, or motion not wanted → reveal immediately. Never leave it hidden.
  if (!('IntersectionObserver' in window) || !motionOK) {
    for (var i = 0; i < lists.length; i++) lists[i].classList.add('is-revealed');
    return;
  }
  var io = new IntersectionObserver(function (entries, obs) {
    for (var j = 0; j < entries.length; j++) {
      if (!entries[j].isIntersecting) continue;
      entries[j].target.classList.add('is-revealed');
      obs.unobserve(entries[j].target);        // reveal once; don't replay on re-entry
    }
  }, { threshold: 0.15 });                     // ⟨fire when 15% of the list is visible⟩
  for (var k = 0; k < lists.length; k++) io.observe(lists[k]);
})();
```

**This IIFE was executed, not just read** — pasted verbatim from this file into the §6 block and run headless in both motion modes on 2026-07-28. Under `no-preference`: cards start at `opacity 0/0/0/0`, the observer callback fires, `is-revealed` count goes to **1**, and with transitions suppressed the cards read `1/1/1/1`. Under `--force-prefers-reduced-motion`: `motionOK` is `false`, so the cards were **never hidden** (`opacity 1/1/1/1` before the script runs at all) and the immediate branch adds `is-revealed` **synchronously** — `is-revealed` is already 1 on the line after the IIFE. Both paths end visible. Do not take that on the description alone if you edit the script: run it.

**The people themselves are always in the HTML.** JS arms an *animation*; it never supplies a person. `gaming-esports-neon` builds its whole roster from a JS array into `<div class="roster" id="rosterGrid"><!-- Players injected --></div>` — with JS off that section is a heading over nothing, and there is no crawlable text for any of the **six** players in that array (`grep -cE "^    \{no:'[0-9]+'," gaming-esports-neon/index.html` → 6). If a roster must come from data, render it server-side and let this IIFE animate what is already there.

---

## 6. The complete, copy-paste-runnable block

> **Demo honesty (read before you paste).** Every name, role, initial pair and sentence below is a `⟨placeholder⟩`. **There is no real person and no organisation named anywhere in this file** — a roster is the single easiest place on a website to invent a credential, so: no fabricated qualification, licence number, registration, award, certification, years-of-experience figure or press mention, ever. If a bio states a credential you cannot evidence, delete the sentence. If it ships inside a demo template, the page carries its fictional-demo marker in the footer, and the credential lines stay visibly marked as placeholders — the way `funeral-home-register` does it in the roster it already ships (`<span class="sample">Licence details are placeholders — insert your real licence number and issuing state.</span>`).

### 6a. Markup

```html
<!-- ⟨FICTIONAL DEMO CONTENT — replace every ⟨placeholder⟩ before shipping.⟩ -->
<section class="roster" aria-labelledby="roster-h">
  <h2 class="roster__h" id="roster-h">⟨The people who will actually be in the room⟩</h2>

  <ul class="roster__list" role="list">

    <!-- ── One-line name. The reserved second line is what keeps this card's
             role on the same baseline as the two-line name beside it. ────── -->
    <li class="person">
      <span class="person__plate" style="--seed:214" aria-hidden="true">
        <span class="person__initials">⟨EO⟩</span>
      </span>
      <h3 class="person__name">⟨Given Family⟩</h3>
      <p class="person__role">⟨Role⟩</p>
      <p class="person__bio">⟨One or two sentences. Say what this person actually
         does for the reader, not what they are qualified in.⟩</p>
    </li>

    <!-- ── A name that WILL wrap. Keep one in the demo so the alignment bug
             is visible if somebody removes the reservation. ─────────────── -->
    <li class="person">
      <span class="person__plate" style="--seed:28" aria-hidden="true">
        <span class="person__initials">⟨MW⟩</span>
      </span>
      <h3 class="person__name">⟨Given Family Hyphenated-Surname⟩</h3>
      <p class="person__role">⟨Role⟩</p>
      <p class="person__bio">⟨A longer bio. Cards are equal height by
         construction, so this one does not need padding out to match.⟩</p>
    </li>

    <li class="person">
      <span class="person__plate" style="--seed:96" aria-hidden="true">
        <span class="person__initials">⟨PR⟩</span>
      </span>
      <h3 class="person__name">⟨Given Family⟩</h3>
      <p class="person__role">⟨Role⟩</p>
      <p class="person__bio">⟨Change one seed and only that plate changes. Keep
         a person's seed stable across pages.⟩</p>
    </li>

    <li class="person">
      <span class="person__plate" style="--seed:320" aria-hidden="true">
        <span class="person__initials">⟨TK⟩</span>
      </span>
      <h3 class="person__name">⟨Given Family⟩</h3>
      <p class="person__role">⟨Role⟩</p>
      <p class="person__bio">⟨Short.⟩</p>
    </li>

  </ul>
</section>
```

### 6b. CSS

```css
/* ── Tokens ─────────────────────────────────────────────────────────────────
   Contrast figures are computed WCAG ratios for these exact values.
   Change a colour, recompute — do not carry a number over. */
.roster{
  --r-paper:  #f4f1ea;   /* section ground                                     */
  --r-card:   #fbf9f5;   /* card surface       —  1.07:1 on --r-paper, a hair  */
  --r-ink:    #191d1b;   /* names + the <h2>   — 16.20:1 on --r-card,
                                                 15.10:1 on --r-paper          */
  --r-muted:  #4e5754;   /* role + bio         —  7.09:1 on --r-card           */
  --r-accent: #0f4f45;   /* links + focus ring —  8.98:1 on --r-card,
                                                  8.37:1 on --r-paper,
                                                  6.53:1 on --r-rule           */
  --r-rule:   #ddd6c9;   /* hairlines (non-text, decorative) — 1.37:1 on card  */

  --r-gutter:    clamp(1.25rem, 5vw, 3rem);
  --r-gap:       clamp(1.25rem, 3vw, 2rem);
  --r-col:       15rem;        /* the auto-fit track minimum (§3)              */
  --r-plate-max: 13rem;        /* the mobile cap — see §8 gotcha 3             */
  --r-radius:    14px;
  --r-arch:      52% 52% 14% 14% / 36% 36% 8% 8%;   /* the resting plate       */
  --r-arch-open: 14%;                               /* the hover/focus end     */
  --r-name-size: 1.0625rem;
  --r-name-lh:   1.25;
  --r-ease:      cubic-bezier(0.22, 1, 0.36, 1);    /* power4.out, motion-easing
                                                       §1 named-easing table    */

  padding-block: clamp(3rem, 8vw, 6rem);
  padding-inline: var(--r-gutter);
  background: var(--r-paper);
  color: var(--r-ink);
}
.roster__h{
  margin: 0 0 clamp(1.5rem, 4vw, 2.5rem);
  font-size: clamp(1.5rem, 1.1rem + 2vw, 2.25rem);
  line-height: 1.15;
  text-wrap: balance;      /* text-wrap-style: Baseline "Newly available", Oct 2024
                              per MDN, checked 2026-07-28. Re-check at write time. */
}

/* ── List ────────────────────────────────────────────────────────────────── */
.roster__list{
  margin: 0; padding: 0;      /* <ul> UA default: padding-inline-start: 40px   */
  list-style: none;           /* role="list" restores the semantics (§1)       */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(var(--r-col), 100%), 1fr));
  gap: var(--r-gap);
}

/* ── Person card ─────────────────────────────────────────────────────────── */
.person{
  position: relative;                    /* containing block for the §4 overlay */
  display: grid;
  grid-template-rows: auto auto auto 1fr;   /* plate · name · role · bio        */
  padding: clamp(1rem, 2.5vw, 1.4rem);
  background: var(--r-card);
  border: 1px solid var(--r-rule);
  border-radius: var(--r-radius);
}
/* Explicit rows, NOT auto-placement — a card that omits the bio otherwise
   pulls the next element into the freed cell (§3). */
.person__plate{ grid-row: 1; }
.person__name { grid-row: 2; }
.person__role { grid-row: 3; }
.person__bio  { grid-row: 4; }

/* ── The plate — rung 2 of the ladder (§2). aria-hidden in the markup. ────── */
.person__plate{
  --seed: 214;
  display: grid; place-items: center;
  inline-size: min(100%, var(--r-plate-max));   /* the cap: §8 gotcha 3 */
  justify-self: start;
  aspect-ratio: 4 / 5;
  margin-block-end: 1rem;
  border: 1px solid var(--r-rule);
  border-radius: var(--r-arch);
  overflow: hidden;
  background:
    conic-gradient(from 202deg at 50% 84%,
      hsl(var(--seed) 26% 82%) 0deg 136deg, transparent 136deg 360deg),
    hsl(var(--seed) 26% 88%);
}
.person__initials{
  font-size: clamp(1.5rem, 4vw, 2.1rem);
  font-weight: 500;
  letter-spacing: .14em;
  text-indent: .14em;      /* cancels the trailing letter-space so the pair is
                              optically centred. Logical, so RTL is free. */
  color: hsl(var(--seed) 48% 26%);
}

/* ── Text ────────────────────────────────────────────────────────────────── */
.person__name{
  margin: 0;
  font-size: var(--r-name-size);
  line-height: var(--r-name-lh);
  min-block-size: calc(2 * var(--r-name-size) * var(--r-name-lh));  /* 2 lines */
}
.person__role{
  margin: .15rem 0 0;
  color: var(--r-muted);
  font-size: .8125rem;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.person__bio{
  margin: .7rem 0 0;
  color: var(--r-muted);
  font-size: .9375rem;
  line-height: 1.55;
  max-inline-size: 42ch;
}

/* ── Linked variant (§4) — omit all of this for a non-interactive roster.
      If you keep it, the <section> also needs `class="roster roster--linked"`;
      without the modifier the morph rules below match nothing. ─────────────── */
.person__link{ color: inherit; text-decoration: none; }
.person__link::after{
  content: ""; position: absolute; inset: 0;
  border-radius: var(--r-radius);
}
.person__link:focus-visible{ outline: none; }
.person__link:focus-visible::after{
  outline: 2px solid var(--r-accent);      /* offset puts it OUTSIDE the card, so its
                                              ground is --r-paper (8.37:1); if the gap
                                              ever narrows it grazes --r-rule (6.53:1).
                                              Both clear the 3:1 non-text minimum. */
  outline-offset: 3px;
}
@media (prefers-reduced-motion: no-preference){
  .roster--linked .person__plate{ transition: border-radius .45s var(--r-ease); }
  .roster--linked .person:hover        .person__plate,
  .roster--linked .person:focus-within .person__plate{ border-radius: var(--r-arch-open); }
}

/* ── Reveal (§5) ─────────────────────────────────────────────────────────── */
@media (prefers-reduced-motion: no-preference){
  .js .roster__list > .person{ opacity: 0; translate: 0 .75rem; }
  .js .roster__list.is-revealed > .person{
    opacity: 1; translate: none;
    transition: opacity   .5s var(--r-ease) var(--d, 0s),
                translate .5s var(--r-ease) var(--d, 0s);
  }
  .person:nth-child(2)   { --d: .08s; }   /* motion-easing §3: 0.08–0.12s per card */
  .person:nth-child(3)   { --d: .16s; }
  .person:nth-child(4)   { --d: .24s; }
  .person:nth-child(n+5) { --d: .32s; }   /* cap: the group finishes in one window */
}
@media (prefers-reduced-motion: reduce){
  .js .roster__list > .person{ opacity: 1; translate: none; transition: none; }
}

/* House visually-hidden, for a heading the design hides (§1 rule 4). */
.sr-only{
  position:absolute; width:1px; height:1px; padding:0; margin:-1px;
  overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0;
}
```

**This block was rendered before it was published**, not merely reasoned about, and **re-rendered on 2026-07-28** when three of the printed figures turned out to be harness artifacts rather than facts about the CSS. The exact markup and CSS above were assembled into one file and measured headless (Chrome `--headless=new`) at 1280px, 867px and a true 360px viewport (an iframe, because Windows will not give headless Chrome a 375px window), with the `.js` head script deleted, and with `--force-prefers-reduced-motion`. What that produced:

- **One real defect, fixed above and written up as §8 gotcha 3:** at one column the plate rendered **286 × 357.5 px** — over a third of a phone screen, per person. `inline-size: min(100%, var(--r-plate-max))` brings it to **208 × 260 px** at both 360px and 1280px. (Reproduce the *before* state by dropping both `inline-size` and `justify-self: start`: 286px is the card's content box at a 320px column — `320 − 2×16 padding − 2×1 border` — and 286 × 5/4 = 357.5.)
- **Role baseline:** with a two-line name in card 2 (line-box count on the four names (`var r=document.createRange(); r.selectNodeContents(nameEl); r.getClientRects().length` — a Range, **not** `nameEl.getClientRects()`, which returns 1 for any block element however many lines it wraps to): `1, 2, 1, 1`), **the four `.person__role` tops all read the same value** and the four `.person__name` heights all read **42.5px** = `calc(2 × 1.0625rem × 1.25)`. The equality is the claim; the absolute top is a function of your `<h2>` font metrics — a bare `system-ui` re-run put all four at `521.67px`.
- **No-JS** (head script deleted): `opacity` all `1`, `is-revealed` count **0**, `documentElement.className` empty. **Reduced motion:** `opacity` all `1`, `translate` all `none`, the plate's computed `transition-duration` back to `0s` so it rests at `--r-arch`, and the script's immediate branch taken. **Revealed end state**, forced deterministically with transitions suppressed: `opacity` all `1`, `translate` all `none`.
- **Overflow:** `scrollWidth === clientWidth` at 360px (360/360) and at 1280px (1280/1280 with scrollbars hidden). **The equality is the claim, not the absolute** — the number tracks whatever the harness reserves for a scrollbar, so a run that reports `1247/1247` and one that reports `1280/1280` are the same pass.
- **The orphan row is real:** seven people at an 867px viewport resolve to three **242.766px** columns and land **3 / 3 / 1** — `row-tops` group as `×3, ×3, ×1` (measured `144.2 / 621.14 / 1098.08` in this harness; **the grouping is the claim, not the absolutes** — those move with your heading font metrics, as they do for the role tops above) (§3).
- **The §4 modifier is load-bearing:** with `roster--linked` on the section the plate reports `transition-property: border-radius` at `0.45s`; with the class removed it reports `all / 0s` — no transition at all, and the morph silently does not exist. That is why §4 now shows the `<section>` line, not just the anchor.
- **`--window-size` is not the viewport.** On Windows `--headless=new --window-size=867,900` yields `innerWidth` **849** — the frame eats 18px, and every column figure you then print is 18px of viewport off. Read `innerWidth` back in the page and correct the flag (`--window-size=885,900` → `innerWidth 867`) before believing any measurement, and cross-check the result against the arithmetic in §3. An earlier pass here printed `241.97px` for a column that both the re-render and the arithmetic put at `242.76`; the cause was never pinned down, which is the point — a pixel readout you cannot derive is a number you cannot defend.
- Two traps for whoever repeats this. Under `--headless=new` a running CSS **transition does not advance** — a revealed card reports `opacity: 0` for as long as you wait, which reads exactly like a broken selector. Force the class and set `style.transition = 'none'` to read the true end state. And `IntersectionObserver` fires **nondeterministically** under `--virtual-time-budget`: two identical runs gave `is-revealed` counts of 1 and 0. Neither is a bug in this recipe; both will waste an hour if you don't know.

---

## 7. Variants (all three keep §6's spine)

### 7a. Bio-on-expand — `<details>` per person

Keeps a nine-person grid scannable: name + role visible, the paragraph behind a disclosure. One tab stop per person, on the `<summary>`.

```html
<li class="person">
  <span class="person__plate" style="--seed:214" aria-hidden="true">
    <span class="person__initials">⟨EO⟩</span>
  </span>
  <h3 class="person__name">⟨Given Family⟩</h3>
  <p class="person__role">⟨Role⟩</p>
  <details class="person__more">
    <summary>⟨Read ⟨Given⟩'s background⟩</summary>
    <p class="person__bio">⟨…⟩</p>
  </details>
</li>
```

```css
.person__more{ grid-row: 4; margin-block-start: .7rem; }
.person__more > summary{
  cursor: pointer; color: var(--r-accent);      /* 8.98:1 on --r-card */
  font-size: .875rem;
}
/* Unlike §4's card ring, this one sits INSIDE the card, so its ground is
   --r-card (8.98:1), not --r-paper. Different ground, so recompute, don't copy.
   And in a §7b register roster the card is transparent, so BOTH the text and the
   ring land on --r-paper and this figure becomes 8.37:1 — table in §7b. */
.person__more > summary:focus-visible{ outline: 2px solid var(--r-accent); outline-offset: 3px; }
```

- **Give every `<summary>` a name that identifies the person.** Nine summaries reading "Read more" is nine identical link texts in a links list. `⟨Read ⟨Given⟩'s background⟩` costs nothing.
- **Do not animate the open.** `interpolate-size: allow-keywords` — the property that would let `height` transition to `auto` — is **Baseline "Limited availability"** on MDN (checked 2026-07-28), and MDN also flags it Experimental. `::details-content` is **Baseline "Newly available", since September 2025** (checked the same day; note this supersedes the older "Chrome/Edge 129+, not Baseline" line in `component-patterns.md`'s currency note — **re-check both at write time**). Ship the closed and open end states and let the disclosure be instant.
- **This variant and §4's stretched link are mutually exclusive.** The overlay covers the whole card, including the `<summary>`, so the disclosure becomes unclickable and the card silently has two focusable things behind one hit area. Pick one, or lift the `<details>` with `position: relative; z-index: 1`.

### 7b. Roster as a register (no plates)

`funeral-home-register`'s shape — `<ul class="people">` of name / role / paragraph, ruled, no portraits at all. Correct whenever a plate would be decoration on a page that should not be decorated, and correct for a roster too long to grid (twenty-plus names).

```css
.roster--register .roster__list{                 /* (0,2,0) beats (0,1,0) */
  display: block;
}
.roster--register .person{
  background: none; border: 0; border-radius: 0;
  border-block-end: 1px solid var(--r-rule);
  padding-inline: 0;
  padding-block: 1.35rem;
}
.roster--register .person__plate{ display: none; }
.roster--register .person__bio { max-inline-size: 64ch; }
```

`display: none` on the plate is safe *here specifically* because the plate is already `aria-hidden` and carries nothing — it is the one case where deleting rather than substituting is correct.

**This variant inverts the ground, so every §6b ratio inside the card is void.** `background: none` makes the card transparent — verified by render, computed `background-color: rgba(0, 0, 0, 0)` — so role and bio no longer sit on `--r-card`, they sit on `--r-paper`. Recomputed for **this** variant:

| Pair | On `--r-card` (§6b) | **On `--r-paper` (here)** |
|---|---|---|
| `--r-muted` role + bio | 7.09:1 | **6.61:1** |
| `--r-accent` links, and a §7a `<summary>` ring | 8.98:1 | **8.37:1** |
| `--r-ink` names | 16.20:1 | **15.10:1** |

All three still clear AA for normal text, so nothing here is broken — but **do not carry the §6b numbers into a register roster**, and if you darken `--r-paper` for a register band, 6.61 is the figure with the least headroom and the one to recheck first. This is [`build-pipeline.md`](../build-pipeline.md)'s self-sweep rule — "A band that inverts its ground re-opens every pair inside it" — happening on the recipe's own variant, and §9's focus-ring checkbox now names it.

### 7c. Speaker card with session metadata

Adds the two facts a conference roster owes the reader: what the talk is, and when.

```html
<p class="person__session">
  <span class="person__talk">⟨Title of the session⟩</span>
  <time datetime="⟨2026-09-17T14:30⟩">⟨Thu 17 Sept, 14:30⟩</time>
  <span class="person__room">⟨Room⟩</span>
</p>
```

```css
.person__session{
  grid-row: 5; margin: .8rem 0 0;
  padding-block-start: .8rem;
  border-block-start: 1px solid var(--r-rule);
  color: var(--r-muted); font-size: .8125rem;
}
.person__talk{ display: block; color: var(--r-ink); font-weight: 600; }  /* 16.20:1 */
```

Add the fifth row to the card when you use this: `grid-template-rows: auto auto auto 1fr auto`. Give `<time>` a real machine-readable `datetime`, and **do not invent one** — a fabricated slot with a valid `datetime` attribute is a fabrication a calendar can import, which is worse than prose.

**Two checks on that attribute, both of which fail silently.** *(1) The human text and the machine value must agree.* `2026-09-17` **is** a Thursday, so `⟨Thu 17 Sept, 14:30⟩` is safe — recompute the weekday from the date rather than typing the one that sounds right, because nothing validates the pair. *(2) A duration is not a date, and HTML's two duration syntaxes are not interchangeable.* For a 45-minute session both `<time datetime="45m">` (the component form) and `<time datetime="PT45M">` (the `P` form, where minutes must sit **after** the `T`) are valid; `P45M` is neither. And the `P` form carries **no week component at all**, so `datetime="P12W"` — the obvious way to write "a twelve-week course" — is invalid: use the component form `12w`, or convert to `P84D`.

---

## 8. Gotchas (read before you ship)

- **1 · The plate that announces the person announces them twice — and claims a likeness that does not exist.** `<div role="img" aria-label="Portrait plate for ⟨Name⟩">` sitting immediately before `<h3>⟨Name⟩</h3>` is the shape **8 of the 9** plate-shipping templates use. The plate is a generated shape, not a photograph: it depicts nobody, so labelling it as a portrait *of* somebody is a small untruth wired into the accessibility tree, on top of the duplicate announcement. `aria-hidden="true"`, always. (Contrast the honest exception: `arcade-dither-1bit` labels its plates "A portrait plate of a studio member" — generic, no name, no claim. It is the only one of the nine that does not double-announce.)
- **2 · The initials are a second source of truth that nothing can lint.** Rename the person, forget the plate, and the card shows the wrong monogram — no error, no warning, no visual tell if the two names start with the same letter. `process-step-sequence.md` §2 removes exactly this liability from step numerals with a CSS counter; **there is no counter for initials.** So it stays a review step: §9 has the checkbox, and the fix when a roster gets big is to generate the markup, not to hand-type nine monograms.
- **3 · A `4 / 5` plate at one column eats a third of a phone screen.** Measured: `286 × 357.5 px` inside a 360px viewport before the fix. Nothing errors — it just reads as a wall of abstract shapes with the people's names hidden between them, and the failure is invisible at desktop where you are looking. Cap it (`inline-size: min(100%, var(--r-plate-max))`) or, if the design wants more, switch the card to a two-column plate-beside-text layout at narrow widths. Do **not** solve it by shrinking `aspect-ratio` — that changes the plate's shape at every width, not just the one that is broken.
- **4 · The stretched-link overlay swallows text selection and every nested link.** Verified by hit-test: `elementFromPoint()` over the bio returns the `<a>`, not the `<p>`. So a reader cannot select a name to search it, cannot copy an email, and any second anchor in the card is dead until you give it `position: relative; z-index: 1`. It also collides with §7a's `<details>`. The stretched link is a real pattern and worth using — just know that you are trading the card's text away for it, and don't discover that in QA.
- **5 · Four of the five hover states in the library have no keyboard equivalent, and one of them is not decorative.** `fitness-bold`'s coach card reveals the trainer's name band only on `:hover` (`.coach .por .band-name{ transform: translateY(101%) }` → `.coach:hover .por .band-name{ transform: none }`); `beauty-salon-soft` and `event-conference` and `podcast-audio` also style on hover with no focus mirror. When a hover state carries **content** rather than polish, hover-only means the content does not exist for a keyboard or touch user at all. Mirror every hover on `:focus-visible` (indicator) or `:focus-within` (decoration) — and if the hover reveals text, put the text in the DOM unconditionally and let the hover restyle it.

---

## 9. Before you ship this (checklist — full gate is [`craft-and-performance.md`](../craft-and-performance.md))

Section-specific only. Run the general a11y / Core Web Vitals gate after this one.

- [ ] **The name is a heading; the role is not.** Check the browser's accessibility pane: the heading list must read as people, never as job titles. And the name is a *heading*, not a `<strong>` in a caption.
- [ ] **Container is a `<ul>`** with `role="list"`, the `margin: 0; padding: 0; list-style: none` reset, and one real `<h2>` wired by `aria-labelledby`. Confirm the card announces as "item 3 of 9".
- [ ] **One tab stop per person, or none.** Tab through the whole band and count. Three stops per card means the card has three links and needs the §4 shape instead.
- [ ] **Every plate is `aria-hidden="true"`.** No `role="img"`, no `aria-label` naming the person, no alt text asserting a likeness. The person's name is announced exactly once per card.
- [ ] **The initials match the names.** Read them side by side, every card, after every copy change. Nothing else will catch this.
- [ ] **One rung of the ladder, for the whole roster.** Not a photo plate beside a monogram beside an SVG.
- [ ] **Role baselines line up across each row** — including a card whose name wraps to two lines. Temporarily lengthen one name and reload; if that card's role drops a line, the `min-block-size` reservation is missing or the rows aren't explicit.
- [ ] **Plate size checked at one column.** Open at 360–375px: if the plate is taller than a thumb, cap it (§8 gotcha 3).
- [ ] **Every hover state has a keyboard equivalent.** Tab to each card and confirm you see what a mouse user sees. If the hover reveals *content*, that content is in the DOM unconditionally.
- [ ] **The focus ring is visible on every ground it lands on** — and the two rings in this file land on *different* grounds. The §4 card ring is drawn outside the card by `outline-offset: 3px`, so its ground is `--r-paper` (**8.37:1**), grazing `--r-rule` (**6.53:1**) if the gap narrows. The §7a `<summary>` ring sits inside the card, on `--r-card` (**8.98:1**). **And §7b makes the card transparent, which collapses the two:** in a register roster both rings land on `--r-paper` (**8.37:1**) and the role/bio text drops from 7.09:1 to **6.61:1**. Change a token, a gap or a section ground and recompute all of them; never carry one figure to another ring.
- [ ] **No-JS end state is the finished one.** Disable JavaScript (or delete the `.js` head script) and reload: every person visible, in position, readable, crawlable. And the people are in the HTML — not injected from a JS array into an empty container.
- [ ] **Reduced-motion end state is the finished one.** Flip the OS flag live: cards visible and in position, plate at its **resting** arch, no stagger. Not a zeroed duration, not a frozen mid-transition.
- [ ] **Responsive to 375px** — no horizontal overflow on the page body; the 42ch bio measure and the plate both still fit.
- [ ] **Contrast obeys what you wrote.** If you changed a token, recompute and update the comment beside it. For the seeded plate, the whole hue wheel was swept: the initials pair `hsl(h 48% 26%)` on `hsl(h 26% 88%)` ranges **5.16:1 (worst, h≈60) to 10.11:1 (best, h≈240)**, and on the darker `82%` wedge **4.62:1 to 8.39:1** — so the worst case anywhere on the plate is **4.62:1**, which clears AA for normal text with little margin. Hue alone is safe; **lightness is not** — drop either lightness and you break it. *State the method with the number*: those four figures come from sweeping `h` in 0.1° steps and applying the WCAG relative-luminance formula to **un-quantised** sRGB. Round each channel to 8 bits first and the extremes move by ≤0.03 (4.62 → 4.63, 8.39 → 8.42) — same conclusion, different digits, so two people can "recompute" and disagree if neither says which they did.
- [ ] **No fabricated support claims.** Baseline stated only as *Limited* / *Newly available* / *Widely available*. What was checked on MDN on 2026-07-28: `:focus-visible` **Widely available** (since March 2022); `text-wrap-style` **Newly available** (October 2024); `::details-content` **Newly available** (since September 2025); `interpolate-size` **Limited availability**, also flagged Experimental. Sources disagree on the `lh` unit's tier — this file therefore does not use it and does not state one. Typed `attr()` for reading `data-seed` into a colour: **check MDN BCD at write time.** Re-check all of it; do not copy a tier out of this file.
- [ ] **No fabricated credentials.** Every qualification, licence, registration, award, certification, tenure figure and "20 years of" in a bio is something you can evidence, or it is a marked `⟨placeholder⟩` and the page carries its fictional-demo marker. A roster is the easiest place on a site to invent a person's authority — and inventing one is a claim about a human being, not about a product.
- [ ] **Then run the full [`craft-and-performance.md`](../craft-and-performance.md) pre-ship checklist.**

**Re-measure §0** — run from `references/templates/`. Comments are the output **on 2026-07-28**; treat every one as a snapshot to be replaced, not a constant to be trusted.

```bash
ls */index.html | wc -l                                                     # 61  denominator

# The structural proxy. Returns 11 — it is a starting point, NOT the answer.
grep -ilE 'class="(team|staff|people|crew|roster|hosts?|speakers?)"|class="[^"]*(team|staff|people|crew|roster|hosts?|speakers?|members?)-(grid|list|row|wrap)|id="(team|staff|people|crew|roster|hosts|speakers|instructors|trainers)(-h|-title)?"' \
  */index.html | wc -l                                                      # 11
# Hand-inspect all 11. TWO are false positives:
#   portfolio-analog-grain   #roster-h  -> "Recognition and clients" (awards, no people)
#   senior-living-largeprint #h-staff   -> "The ratios, as numbers"  (staffing table, no bios)
# and ONE real roster is missed because it names nothing `team`:
#   fitness-bold  -> .coach-grid / .coach / .por
# 11 - 2 + 1 = 10.

# Cross-check from the other side: a person card almost always carries a role
# line. Two or more `role`-classed elements in a file => probably a roster.
# Returns 8: seven of the ten, plus ONE false positive —
# logistics-case-study-evidence, where `<span class="role">4 weeks</span>` is a
# project DURATION on a service link, not a person's job title. So it is neither
# a subset nor a superset: it invents one and misses three. The three it misses
# are the three that don't spell it `role`:
# arcade-dither-1bit (an unclassed <span> in a <figcaption>), gaming-esports-neon
# (roster built in JS, so `role` appears once, in a template string) and
# vaporwave-synthwave (calls it `.genre`). Use it to catch what the structural
# proxy missed, then READ the files. Neither proxy is the answer on its own.
for f in */index.html; do
  n=$(grep -oE 'class="[^"]*\brole[s]?\b[^"]*"' "$f" | wc -l)
  [ "$n" -ge 2 ] && echo "$f"
done | wc -l                                                                # 8

T="arcade-dither-1bit beauty-salon-soft event-conference fitness-bold funeral-home-register
   gaming-esports-neon law-firm-authority medical-clinic-calm podcast-audio vaporwave-synthwave"
F=$(for t in $T; do echo $t/index.html; done)

# list container / labelled plate / universal reduced-motion blanket
grep -lE '<(ul|ol)[^>]*class="[^"]*(team|staff|people|crew|roster|host|speaker|coach|member|partner)' $F | wc -l   # 2
grep -lE 'role="img"[^>]*aria-label="[^"]*(ortrait|vatar|onogram)' $F | wc -l                                      # 9
grep -ilE 'animation-duration:[[:space:]]*\.?0*1?ms[[:space:]]*!important|animation:[[:space:]]*none[[:space:]]*!important' $F | wc -l  # 10

# hover on a person card, and whether it is mirrored on focus
for f in $F; do grep -oE '\.(member|speaker|partner|coach|host|person|crew|player|staff|people|team)[a-z0-9_-]*:(hover|focus-within|focus-visible)[^{]*' "$f" | sort -u; done
#   -> 5 templates print a line (beauty-salon-soft, event-conference, fitness-bold,
#      gaming-esports-neon, podcast-audio); 5 print nothing. Only gaming-esports-neon
#      pairs :hover with :focus-visible (`.player:hover,.player:focus-visible`).

# role ELEMENT per template — the 5 <p> / 2 <span> / 1 <div> breakdown, and the
# proof that NO template promotes the role to a heading (no <h*> on any line).
for t in $T; do
  echo "$t $(grep -ohE '<(p|span|div|h[1-6]) class="(role|genre)"' $t/index.html | sort -u | tr '\n' ' ')"
done

# arcade-dither-1bit: the name-as-<strong> exception. TWO people, not more.
awk '/<div class="crew">/,/<\/section>/' arcade-dither-1bit/index.html | grep -cE '<h[1-6]'          # 0
awk '/<div class="crew">/,/<\/section>/' arcade-dither-1bit/index.html | grep -c '<figcaption><strong>' # 2

# gaming-esports-neon: how many people vanish with JS off.
grep -cE "^    \{no:'[0-9]+'," gaming-esports-neon/index.html                # 6
awk '/id="rosterGrid"/,/<\/div>/' gaming-esports-neon/index.html             # 3 lines, one a comment

# The plate-spelling census (6). Gets the container right for 7 of the 10 and
# correctly blanks funeral-home-register (no plate). It prints an inner badge for
# event-conference (`class="kw mono"` — the container two lines up is
# <div class="plate">) and nothing for gaming-esports-neon, whose
# <div class="avatar"> is a JS template string. HAND-READ those two, then count.
for t in $T; do
  printf '%-24s' "$t"
  grep -m1 -B3 'aria-label="[^"]*\(ortrait\|vatar\|onogram\)' $t/index.html \
    | grep -oE 'class="[a-z][a-z0-9 _-]*"' | tail -1
  echo
done
#   -> .plate x3 (arcade-dither-1bit, event-conference, law-firm-authority)
#      .member-plate · .photo · .portrait · .avatar x2 · .por            = 6 spellings
```

The commands above are a scaffold, not an oracle: the plate census and the name-as-heading count (**9 / 10**) still need the ten files read, because two plates are only reachable by eye. Re-derive them the same way and update §0 in place. Three traps when you do:

- `grep -oE 'class="[^"]*(plate|avatar|portrait)[^"]*"'` over these files returns plenty of **non-person** plates — `beauty-salon-soft` alone has `hero-plate`, `space-plate`, `ritual-plate` and `map-plate` beside its `member-plate`; `arcade-dither-1bit`'s `plate--hero` is a hero image; `funeral-home-register`'s **six** `.m-plate` figures (`grep -c '<figure class="m-plate">'`) are **broadside scene illustrations** — a window, a stem in a jar, a chair, rain on glass, an open register, a lamp — sitting in the editorial body, not portraits. Its actual roster ships no plate at all: `awk '/<ul class="people">/,/<\/ul>/' funeral-home-register/index.html | grep -cE 'role="img"|plate'` → **0**, which is what makes it the tenth. Filter to the roster section before counting, or you will invent spellings that no roster uses.
- **The same class name is not the same component.** `medical-clinic-calm` has a `.avatar` and it is **not** its roster plate — it is the initials chip in its *testimonial* block (`<span class="avatar" aria-hidden="true">HD</span>`). Its person plate is `.photo`. Counting `.avatar` at three implementations instead of two is exactly the error the previous trap warns about, one level down.
- `vaporwave-synthwave`'s `.roster` is a roster of **acts**, not people (`<h3>Neon Palms</h3><p class="genre">Outrun</p>`). It is counted here because it is structurally the same card with the same portrait problem — but if your question is specifically "how many templates present *humans*", it is 9, not 10. Say which question you asked.
