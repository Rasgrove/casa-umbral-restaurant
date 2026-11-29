# Recipe — Filterable listing index (URL-synced facets, sort, live counts, empty state)

**What this builds:** one complete, dependency-free filtering engine for any collection page — products/parts, jobs, blog posts, projects, property listings, a dated public register — with real `<fieldset>` facets (AND/OR stated per group), a range facet, debounced free-text search over a precomputed index string, **per-facet result counts derived from the DOM that update as other facets change**, a real `<select>` sort, three pagination strategies, a designed empty state with one-click reset, a mobile bottom sheet with an explicit Apply, and the whole state serialized to the query string so any filtered view is a shareable URL. **When to use:** the moment a page shows more than ~20 comparable things and the visitor's real question is "show me only the ones that…". This is the pattern most often shipped as a jQuery plugin, a 90 KB headless-filter library, or four custom dropdowns that reload the page.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap the facet keys, labels, copy, and tokens for the brief. It ships **no colors of its own**: every visual token below falls back to the host page's palette (`--ink`, `--surface`, `--line`, `--accent`), so it inherits the committed aesthetic direction rather than importing a second one.

> **Cross-links (read alongside):** the results grid itself is layout only — sizing, ratio, and cell rhythm live in [`bento-grid-system.md`](./bento-grid-system.md); this file never dictates the card. Single-form input validation (the "is this email valid" problem) is [`accessible-form-validation.md`](./accessible-form-validation.md) — a facet form is *not* a validated form and must never block, error, or gate. Focus rings, 44px targets, and the reduced-motion gate defer to [`craft-and-performance.md`](../craft-and-performance.md) and [`responsive-mobile-craft.md`](../responsive-mobile-craft.md); the checklist at the bottom is a pointer to them, not a replacement. Consumed directly by the `manufacturer-spec-catalog` and `funeral-home-register` templates, and it replaces the hand-rolled variants inside `restaurant-bright-appetite`, `ecommerce-refined-minimal`, and `fintech-glass`.

---

## 1. The baseline, and it is load-bearing: the list ships complete, the filters do not

Read this before writing a line, because it inverts the order almost every implementation uses.

**The complete, unfiltered list renders in HTML.** Every item is a real element in the document at first paint. Nothing is fetched, templated, or hydrated into existence. With JavaScript disabled, blocked, broken, or still downloading, the visitor sees **all N items** and the page is fully usable — it degrades to exactly what it is underneath: an index.

**The facet bar is hidden by default and revealed only by the init script**, at the *end* of init, after the index has been built without throwing:

```css
/* Controls do not exist until the engine is proven to work. */
[data-listing] .controls            { display: none; }
[data-listing].is-ready .controls   { display: flex; }
/* The facet panel needs no rule here: it is a closed <dialog>, so the UA already
   hides it. Do NOT add `display:none` to it — an author display:none would also
   suppress it after showModal(). The desktop un-hide is gated on .is-ready (§3). */
```

```js
/* ...last line of init, after everything else succeeded: */
root.classList.add('is-ready');
```

This is the inverse of the usual `.reveal { opacity: 0 }`-restored-by-JS pattern, and it is the whole no-JS story. Nothing that carries *content* is ever hidden — only *controls*, and only until they are known to work. A JS error mid-init leaves a plain, complete, correct list instead of a filter bar wired to nothing. (The `.js`-class trick from [`scroll-count-up.md`](./scroll-count-up.md) §2 gates *cosmetic* hidden states; this gates *functional* ones, and the stricter `is-ready` flag is why: `.js` only proves scripting is on, not that your script survived.)

Corollary you must respect: **the search input and the sort `<select>` are also JS-only controls** and live inside the same gated bar. A visible search box that does nothing is worse than no search box.

---

## 2. Markup — real fieldsets, no custom dropdown widgets

Three structural decisions carry the whole pattern:

1. **Facets are `<fieldset>`/`<legend>` groups of native checkboxes and radios with visible labels.** Not a combobox, not a `<details>` popover masquerading as a select, not a div with `role="listbox"`. A checkbox announces its own name, state, and group; it is operable by touch, keyboard, switch, and voice control on day one; it shows *all* options at once so the visitor can see the shape of the collection. A dropdown hides the options, which is the point of a dropdown and the exact opposite of what a facet needs.
2. **The multi-select semantic is printed in the legend.** "Category (any)" vs. "Features (all)" is not decoration — it is the only way the visitor can predict what ticking a second box will do. Silent semantics are why counts feel broken.
3. **Sort and search live *outside* the sheet but *inside* the form**, via the `form="facet-form"` attribute. That's how one `FormData` read collects the entire state while the DOM puts each control where the layout needs it.

```html
<main class="listing" data-listing data-page="24">
  <h1>⟨Replacement parts index⟩</h1>

  <!-- ============ CONTROL BAR — JS-only, revealed by init (§1) ============ -->
  <div class="controls" data-controls>
    <button type="button" class="btn" data-open-sheet
            aria-expanded="false" aria-controls="facet-sheet">Filters</button>

    <!-- form="…" associates these with the facet form even though they sit outside it -->
    <label class="vh" for="q">Search ⟨parts⟩</label>
    <input id="q" name="q" type="search" form="facet-form" class="ctrl"
           placeholder="⟨Search by name or code⟩" autocomplete="off" spellcheck="false">

    <label for="sort">Sort</label>
    <select id="sort" name="sort" form="facet-form" class="ctrl">
      <option value="default">⟨Relevance⟩</option>
      <option value="price-asc">⟨Price⟩, low to high</option>
      <option value="price-desc">⟨Price⟩, high to low</option>
      <option value="name-asc">Name, A–Z</option>
    </select>

    <p class="chips" data-chips></p><!-- active-filter chips, built by JS -->
  </div>

  <!-- ============ FACETS — a <dialog>: bottom sheet on mobile, static panel on desktop ==== -->
  <dialog id="facet-sheet" class="facets" data-sheet aria-label="Filters">
    <form id="facet-form" data-facet-form>

      <!-- [data-label] wraps the VISIBLE option text. It is not decoration: the chip row
           reads it, and without it the chip would inherit the live count too ("Pumps 12"). -->
      <fieldset class="facet">
        <legend>⟨Category⟩ <span class="facet__mode">any</span></legend><!-- OR within group -->
        <label><input type="checkbox" name="category" value="pumps">
          <span data-label>⟨Pumps⟩</span> <span class="facet__count" data-count></span></label>
        <label><input type="checkbox" name="category" value="hydraulics">
          <span data-label>⟨Hydraulics⟩</span> <span class="facet__count" data-count></span></label>
        <label><input type="checkbox" name="category" value="filters">
          <span data-label>⟨Filters⟩</span> <span class="facet__count" data-count></span></label>
      </fieldset>

      <fieldset class="facet">
        <legend>⟨Features⟩ <span class="facet__mode">all</span></legend><!-- AND within group -->
        <label><input type="checkbox" name="feature" value="in-stock">
          <span data-label>⟨In stock⟩</span> <span class="facet__count" data-count></span></label>
        <label><input type="checkbox" name="feature" value="oem">
          <span data-label>⟨OEM equivalent⟩</span> <span class="facet__count" data-count></span></label>
      </fieldset>

      <fieldset class="facet">
        <legend>⟨Condition⟩</legend><!-- radios: exactly one, "Any" is a real option -->
        <label><input type="radio" name="condition" value="" checked> <span data-label>Any</span></label>
        <label><input type="radio" name="condition" value="new">
          <span data-label>⟨New⟩</span> <span class="facet__count" data-count></span></label>
        <label><input type="radio" name="condition" value="refurbished">
          <span data-label>⟨Refurbished⟩</span> <span class="facet__count" data-count></span></label>
      </fieldset>

      <!-- RANGE facet: two number inputs. A dual-thumb slider is a custom widget and a
           keyboard/screen-reader liability; if you want a slider, ship ONE <input type=range>
           for the max and keep the number inputs as the accessible source of truth. -->
      <fieldset class="facet facet--range">
        <legend>⟨Price⟩ (⟨EUR⟩)</legend>
        <label for="min">From</label>
        <input id="min" name="min" type="number" inputmode="numeric" step="1" class="ctrl">
        <label for="max">To</label>
        <input id="max" name="max" type="number" inputmode="numeric" step="1" class="ctrl">
      </fieldset>

      <!-- Mobile-only: nothing is applied until this is pressed (§8). -->
      <div class="sheet__foot">
        <button type="button" class="btn btn--ghost" data-cancel-sheet>Cancel</button>
        <button type="button" class="btn btn--solid" data-apply-sheet>Show results</button>
      </div>
    </form>
  </dialog>

  <!-- ============ RESULTS ============ -->
  <section aria-labelledby="results-h">
    <h2 id="results-h" tabindex="-1" data-anchor>⟨Parts⟩</h2>

    <!-- Visible count. NOT a live region (see §5) — JS rewrites this text. -->
    <p class="total" data-total>⟨48 parts⟩</p>
    <!-- The announcement channel. MUST be empty at load. -->
    <p class="vh" role="status" aria-live="polite" aria-atomic="true" data-status></p>

    <div class="results" data-results>
      <!-- Every item ships in HTML. data-* carries the facet values; data-index is a
           build-time lowercase search string (name + code + specs + synonyms). -->
      <article class="item" data-item
               data-category="pumps" data-feature="in-stock oem"
               data-condition="new" data-price="1240" data-name="⟨Gear pump 40cc⟩"
               data-index="⟨gear pump 40cc hydraulic gp-40 replacement oem in stock⟩">
        <h3>⟨Gear pump, 40 cc⟩</h3>
        <p>⟨Ref. GP-40 · new · 1 240 EUR⟩</p>
      </article>
      <!-- …N more, same shape… -->
    </div>

    <!-- Designed empty state. Ships in the HTML, hidden; JS only toggles it. -->
    <div class="empty" data-empty hidden>
      <p class="empty__title">⟨No parts match those filters.⟩</p>
      <p class="empty__hint">⟨Try widening the price range or removing a feature.⟩</p>
      <button type="button" class="btn btn--solid" data-reset>Clear all filters</button>
    </div>

    <button type="button" class="btn btn--more" data-more hidden>Show more</button>
  </section>
</main>
```

Note `data-feature="in-stock oem"` — a space-separated multi-value attribute. That single convention is what lets one generic engine handle every facet without per-facet code.

---

## 3. CSS — grid, `hidden` discipline, `content-visibility`, sheet

```css
/* ── 0. The single most important rule in this file. ────────────────────────────
   The engine filters by toggling the `hidden` ATTRIBUTE. `[hidden]` is only
   `display:none` in the UA sheet, so ANY author `display` rule on the item —
   `.item{display:flex}`, `.results > *{display:grid}` — silently outranks it and
   filtered-out items stay on screen. This must exist and must be !important. */
[hidden] { display: none !important; }

.listing { --gap: clamp(0.75rem, 2vw, 1.25rem); }

.results {
  display: grid;
  /* min(100%, …) is what keeps 375px free of horizontal overflow. */
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: var(--gap);
}

/* Skip rendering + layout for offscreen cards. contain-intrinsic-size is NOT optional:
   without it the browser guesses 0 and the scrollbar lurches as you scroll.
   The reserved size must match the real card height (and the skeleton, §7). */
.item {
  content-visibility: auto;
  contain-intrinsic-size: auto 22rem;   /* ⟨measured card height⟩ */
  border: 1px solid var(--line, oklch(0.86 0.01 250));
  border-radius: 0.75rem;
  padding: var(--gap);
  background: var(--surface, oklch(0.99 0 0));
  color: var(--ink, oklch(0.24 0.02 260));
}

/* Controls are invisible until init succeeds (§1). */
[data-listing] .controls { display: none; }
[data-listing].is-ready .controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap); }

/* 44px+ touch targets, no hover-only affordance anywhere. */
.facet label { display: flex; align-items: center; gap: 0.6rem; min-block-size: 2.75rem; cursor: pointer; }
.btn { min-block-size: 2.75rem; min-inline-size: 2.75rem; padding-inline: 1rem; border-radius: 0.6rem; }
.facet__count { margin-inline-start: auto; font-variant-numeric: tabular-nums; opacity: 0.65; }
.facet__mode { font-size: 0.75em; letter-spacing: 0.06em; text-transform: uppercase; opacity: 0.6; }
/* 0-result options. Kept as its OWN rule: an unsupported selector invalidates the
   whole comma-list it sits in, so never group :has() with a fallback selector. */
.facet label:has(input:disabled) { opacity: 0.4; }
.facet input:disabled { opacity: 0.4; }   /* the floor, if :has() is unavailable */

:where(a, button, input, select, summary):focus-visible {
  outline: 2px solid var(--accent, oklch(0.55 0.14 250));
  outline-offset: 2px;
}

/* Chips = the mobile "what is currently on" row; also useful on desktop. */
.chips { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0; }
.chip { display: inline-flex; align-items: center; gap: 0.4rem; min-block-size: 2.25rem;
        padding-inline: 0.7rem; border-radius: 999px; border: 1px solid var(--line, currentColor); }

/* ── The sheet. <dialog> gives Esc, the backdrop, the focus trap, and inert-ing the
   rest of the page for free — a hand-rolled focus trap is the #1 source of keyboard
   bugs in filter UIs. Mobile: modal bottom sheet. Desktop: static panel. ───────── */
.facets {                       /* mobile: UA `dialog:not([open]){display:none}` applies */
  inline-size: 100%; max-inline-size: none;
  margin: auto 0 0;             /* pin to the bottom edge */
  max-block-size: 82svh; overflow: auto;
  border: 0; border-radius: 1.1rem 1.1rem 0 0;
  padding: var(--gap) var(--gap) max(var(--gap), env(safe-area-inset-bottom));
  color: var(--ink, inherit); background: var(--surface, Canvas);
}
.facets::backdrop { background: oklch(0.15 0.02 260 / 0.55); }
.facets[open] { animation: sheet-up 220ms cubic-bezier(0.2, 0, 0, 1) both; }
@keyframes sheet-up { from { transform: translateY(12%); opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  /* Per-effect fallback, not a blanket kill: the sheet still OPENS, it just doesn't
     travel. There is deliberately no enter animation on results (see §4), so there
     is nothing else here to disable. */
  .facets[open] { animation: none; }
}

@media (min-width: 60rem) {
  /* Author styles always beat the UA sheet, so this un-hides the closed <dialog>
     and returns it to normal flow as a sidebar. */
  [data-listing].is-ready .facets,
  [data-listing].is-ready .facets:not([open]) {
    display: block; position: static; margin: 0; max-block-size: none;
    border: 1px solid var(--line, currentColor); border-radius: 0.75rem;
  }
  [data-open-sheet], .sheet__foot { display: none; }
}

.vh { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
      overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
```

---

## 4. The engine — one self-contained block, zero dependencies

Paste as an inline `<script>` at the end of `<body>`. It reads *everything* from the DOM: option lists, counts, range bounds, sort keys. Nothing about your data is hardcoded in it.

```html
<script>
(() => {
  const root = document.querySelector('[data-listing]');
  if (!root) return;                       // no listing on this page → do nothing

  const grid    = root.querySelector('[data-results]');
  const items   = [...grid.querySelectorAll('[data-item]')];
  if (!items.length) return;               // empty collection → leave the HTML alone
  const form    = root.querySelector('[data-facet-form]');
  const sheet   = root.querySelector('[data-sheet]');
  const chipsEl = root.querySelector('[data-chips]');
  const totalEl = root.querySelector('[data-total]');
  const statusEl= root.querySelector('[data-status]');   // aria-live, empty at load
  const emptyEl = root.querySelector('[data-empty]');
  const moreBtn = root.querySelector('[data-more]');
  const anchor  = root.querySelector('[data-anchor]');
  const PAGE    = Number(root.dataset.page) || 24;

  /* ── 1. Facet contract. `match` MUST equal what the legend says. ───────────── */
  const FACETS = [
    { key: 'category',  match: 'or',  label: '⟨Category⟩'  },  // any of the ticked
    { key: 'feature',   match: 'and', label: '⟨Feature⟩'   },  // all of the ticked
    { key: 'condition', match: 'or',  label: '⟨Condition⟩' },  // radios → 0 or 1 value
  ];
  const RANGE = { key: 'price', label: '⟨Price⟩' };

  /* ── 2. Index, built ONCE from the DOM. ───────────────────────────────────── */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const index = items.map((el, order) => {
    const f = {};
    for (const { key } of FACETS) f[key] = (el.dataset[key] || '').trim().split(/\s+/).filter(Boolean);
    return {
      el, f, order,
      num : Number(el.dataset[RANGE.key]),
      name: el.dataset.name || el.textContent.trim(),
      // Precomputed at build time; textContent is the honest fallback, not the plan.
      q   : norm(el.dataset.index || el.textContent),
    };
  });
  const nums  = index.map(i => i.num).filter(Number.isFinite);
  const BOUND = { min: Math.min(...nums), max: Math.max(...nums) };
  const optionsOf = key => [...form.querySelectorAll(`input[name="${key}"]`)].filter(i => i.value);

  /* ── 3. State: read from the form, never from a shadow object. ─────────────── */
  const numOr = (v, d) => (v !== '' && Number.isFinite(Number(v)) ? Number(v) : d);
  function readState() {
    const fd = new FormData(form);              // includes form="facet-form" controls
    const raw = (fd.get('q') || '').trim();
    const st = { qRaw: raw, q: norm(raw), sort: fd.get('sort') || 'default',
                 min: numOr(fd.get('min'), BOUND.min), max: numOr(fd.get('max'), BOUND.max) };
    for (const { key } of FACETS) st[key] = fd.getAll(key).filter(Boolean);
    return st;
  }

  /* `skip` excludes one group so counts don't cannibalise themselves (§5). */
  function passes(it, st, skip) {
    for (const f of FACETS) {
      if (f.key === skip) continue;
      const sel = st[f.key];
      if (!sel.length) continue;
      const has = v => it.f[f.key].includes(v);
      if (!(f.match === 'and' ? sel.every(has) : sel.some(has))) return false;
    }
    if (skip !== RANGE.key && Number.isFinite(it.num) && (it.num < st.min || it.num > st.max)) return false;
    if (st.q && !it.q.includes(st.q)) return false;
    return true;
  }

  /* ── 4. Counts, derived. Never a literal in the HTML. ─────────────────────── */
  function paintCounts(st) {
    for (const f of FACETS) {
      const pool = index.filter(it => passes(it, st, f.key));   // all OTHER facets applied
      for (const input of optionsOf(f.key)) {
        // "how many results if I ALSO tick this" — AND groups must satisfy the whole set
        const want = f.match === 'and' ? st[f.key].concat(input.value) : [input.value];
        const n = pool.filter(x => want.every(v => x.f[f.key].includes(v))).length;
        const out = input.closest('label')?.querySelector('[data-count]');
        if (out) out.textContent = n;
        input.disabled = n === 0 && !input.checked;    // never disable a ticked box
      }
    }
  }

  /* ── 5. Sort. Real <select>; DOM order is MOVED, never rebuilt. ───────────── */
  const SORTS = {
    'default'   : (a, b) => a.order - b.order,
    'price-asc' : (a, b) => a.num - b.num,
    'price-desc': (a, b) => b.num - a.num,
    'name-asc'  : (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }),
  };
  let lastSort = null;
  /* `ordered` is the SINGLE SOURCE OF TRUTH for both DOM order and paging. Sorting a
     throwaway copy and only moving nodes is the classic bug: `limit` would then cut the
     first N matches in DOCUMENT order and merely re-sort them among themselves, so
     "cheapest first" + "Load more" shows 24 arbitrary items sorted, not the 24 cheapest. */
  let ordered = index;
  function reorder(key) {
    const active = document.activeElement;
    ordered = [...index].sort(SORTS[key] || SORTS.default);
    for (const it of ordered) {
      // moveBefore() is an atomic move that preserves focus/animation/iframe state.
      // NOT Baseline — feature-detect; appendChild is the universal fallback.
      grid.moveBefore ? grid.moveBefore(it.el, null) : grid.appendChild(it.el);
    }
    if (active && root.contains(active) && document.activeElement !== active) {
      active.focus({ preventScroll: true });   // appendChild blurs; put it back
    }
  }

  /* ── 6. The pass: rAF-batched, attribute-toggled, focus-safe. ─────────────── */
  let limit = PAGE, frame = 0;
  const schedule = resetPage => { if (resetPage) limit = PAGE; if (!frame) frame = requestAnimationFrame(run); };

  function run() {
    frame = 0;
    const st = readState();
    if (st.sort !== lastSort) { lastSort = st.sort; reorder(st.sort); }

    const active = document.activeElement;
    let matched = 0;
    for (const it of ordered) {                  // SORT order, not build order (block 5)
      const ok = passes(it, st, null);
      if (ok) matched++;
      it.el.hidden = !(ok && matched <= limit);   // ATTRIBUTE, not a display class
    }
    // Focus must not evaporate into <body> when its host card is hidden.
    if (active && active.closest?.('[data-item]')?.hidden) anchor.focus({ preventScroll: true });

    const shown = Math.min(limit, matched);
    paintCounts(st);
    emptyEl.hidden = matched > 0;
    moreBtn.hidden = matched <= limit;
    moreBtn.textContent = `Show ${Math.min(PAGE, matched - limit)} more`;
    totalEl.textContent = `Showing ${shown} of ${index.length} ⟨parts⟩`;
    const msg = matched === 0 ? 'No ⟨parts⟩ match your filters.'
                              : `Showing ${shown} of ${index.length} ⟨parts⟩.`;
    if (statusEl.textContent !== msg) statusEl.textContent = msg;   // no repeat announcements
    paintChips(st);
    writeURL(st);
  }

  /* ── 7. Active-filter chips. Rebuilt wholesale — they are UI, not content. ── */
  /* Read [data-label], never the whole <label>: its textContent also carries the live
     count span, so a chip would read "⟨Category⟩: ⟨Pumps⟩ 12". The fallback keeps only
     the label's OWN text nodes, which the count span (an element) can't leak into.
     `label.firstChild` is not that fallback — firstChild here is the <input>. */
  const labelOf = input => {
    const l = input?.closest('label');
    if (!l) return '';
    return l.querySelector('[data-label]')?.textContent.trim()
        || [...l.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
  };
  function paintChips(st) {
    const hadFocus = chipsEl.contains(document.activeElement);
    chipsEl.replaceChildren();
    const add = (text, undo) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip';
      const x = document.createElement('span');
      x.textContent = '×'; x.setAttribute('aria-hidden', 'true');
      b.append(text, x);                      // text nodes only — never innerHTML of data
      b.setAttribute('aria-label', `Remove filter: ${text}`);
      b.addEventListener('click', () => { undo(); schedule(true); });
      chipsEl.append(b);
    };
    for (const f of FACETS) for (const v of st[f.key]) {
      const input = form.querySelector(`input[name="${f.key}"][value="${CSS.escape(v)}"]`);
      add(`${f.label}: ${labelOf(input) || v}`, () => {
        if (input?.type === 'radio') form.querySelector(`input[name="${f.key}"][value=""]`).checked = true;
        else if (input) input.checked = false;
      });
    }
    if (st.min !== BOUND.min || st.max !== BOUND.max)
      add(`${RANGE.label}: ${st.min}–${st.max}`, () => { form.elements.min.value = ''; form.elements.max.value = ''; });
    if (st.qRaw) add(`“${st.qRaw}”`, () => { form.elements.q.value = ''; });
    if (hadFocus && chipsEl.firstChild) chipsEl.firstChild.focus({ preventScroll: true });
  }

  /* ── 8. URL state. replaceState → shareable, no history pollution. ────────── */
  function serialize(st) {
    const p = new URLSearchParams();
    for (const { key } of FACETS) if (st[key].length) p.set(key, st[key].join(','));
    if (st.qRaw)              p.set('q', st.qRaw);      // the RAW text, not the normalised one
    if (st.min !== BOUND.min) p.set('min', st.min);
    if (st.max !== BOUND.max) p.set('max', st.max);
    if (st.sort !== 'default')p.set('sort', st.sort);
    if (limit !== PAGE)       p.set('n', limit);
    return p;
  }
  function writeURL(st) {
    const qs = serialize(st).toString();
    // Carry the fragment through both branches: dropping it when the last filter clears
    // breaks in-page deep links, and collides with the #-serialisation escape hatch (§6).
    history.replaceState(null, '', (qs ? `?${qs}` : location.pathname) + location.hash);
  }
  function hydrate(p) {
    for (const { key } of FACETS) {
      const want = new Set((p.get(key) || '').split(',').filter(Boolean));
      for (const input of form.querySelectorAll(`input[name="${key}"]`)) {
        input.checked = input.value ? want.has(input.value) : want.size === 0;  // "" = the Any radio
      }
    }
    form.elements.q.value    = p.get('q')   || '';
    form.elements.min.value  = p.get('min') || '';
    form.elements.max.value  = p.get('max') || '';
    if (p.get('sort') && SORTS[p.get('sort')]) form.elements.sort.value = p.get('sort');
    limit = Math.max(PAGE, Number(p.get('n')) || PAGE);
  }

  /* ── 9. Wiring. Listen on `root`, not on `form`: controls associated via the
         form="" attribute do NOT bubble their events to the <form>. ─────────── */
  const mqMobile = matchMedia('(max-width: 59.999rem)');
  let sheetDefers = false, committed = false, snapshot = null;

  const sheetOpen = () => sheet.hasAttribute('open');   // true for the no-<dialog> path too
  /* Deferral is a property of the OPEN SHEET, never of the viewport alone. Sort and search
     sit OUTSIDE the sheet and are visible at every width; gating them on `mqMobile` left
     both silently dead on a phone until someone opened the sheet and pressed Apply. */
  const defersFor = e => sheetDefers && sheetOpen() && sheet.contains(e.target);

  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const onText    = debounce(() => schedule(true), 160);
  const onPreview = debounce(() => previewSheet(), 160);

  root.addEventListener('change', e => {
    if (!e.target.name) return;
    if (defersFor(e)) { previewSheet(); return; }  // inside the open sheet: only Apply commits
    schedule(true);
  });
  /* Typed input — the search box AND the range bounds. `change` fires on blur, so binding
     min/max there alone froze the results, the counts and the chips mid-typing. */
  root.addEventListener('input', e => {
    if (!e.target.name || !/^(search|text|number)$/.test(e.target.type)) return;
    defersFor(e) ? onPreview() : onText();
  });
  form.addEventListener('submit', e => e.preventDefault());   // Enter must not reload
  moreBtn.addEventListener('click', () => { limit += PAGE; schedule(false); moreBtn.focus(); });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    hydrate(new URLSearchParams()); schedule(true); anchor.focus({ preventScroll: true });
  });
  addEventListener('popstate', () => { hydrate(new URLSearchParams(location.search)); schedule(true); });

  /* Sheet: open/apply/cancel. Esc and the backdrop mean CANCEL, so snapshot on open. */
  const openBtn  = root.querySelector('[data-open-sheet]');
  const applyBtn = root.querySelector('[data-apply-sheet]');
  function previewSheet() {
    const st = readState();
    paintCounts(st);
    applyBtn.textContent = `Show ${index.filter(it => passes(it, st, null)).length} results`;
  }
  /* Closing must work in BOTH directions of the fallback. `sheet.close` is undefined when
     <dialog> is unsupported (the element is an HTMLUnknownElement), so `close?.()` left the
     hand-set `open` attribute in place: no dismiss, no `close` event, no revert, and
     aria-expanded stuck at "true". */
  function closeSheet() {
    if (sheet.close) { sheet.close(); return; }
    if (!sheetOpen()) return;
    sheet.removeAttribute('open');
    sheet.dispatchEvent(new Event('close'));
  }
  openBtn.addEventListener('click', () => {
    snapshot = serialize(readState()); committed = false;
    openBtn.setAttribute('aria-expanded', 'true');
    sheet.showModal ? sheet.showModal() : sheet.setAttribute('open', '');
    previewSheet();
  });
  applyBtn.addEventListener('click', () => { committed = true; closeSheet(); schedule(true); });
  root.querySelector('[data-cancel-sheet]').addEventListener('click', closeSheet);
  sheet.addEventListener('close', () => {
    openBtn.setAttribute('aria-expanded', 'false');
    if (snapshot && !committed) { hydrate(snapshot); paintCounts(readState()); }  // Esc/backdrop = revert
    snapshot = null;
    openBtn.focus({ preventScroll: true });
  });

  /* No role swap: ARIA in HTML permits only the implicit `dialog` or `alertdialog` on a
     <dialog>, so `group`/`region` are non-conformant and a validator flags them. The
     desktop panel therefore keeps the dialog role, named by its aria-label. If a static
     sidebar genuinely must not announce as a dialog, the fix is structural — render the
     fieldsets in a plain <section> and have the mobile sheet borrow them — and then the
     focus trap <dialog> was giving you for free becomes yours to build. */
  const syncMode = () => {
    sheetDefers = mqMobile.matches;
    if (!sheetDefers && sheetOpen()) closeSheet();   // rotated to desktop mid-sheet
  };
  mqMobile.addEventListener('change', syncMode);
  syncMode();

  /* ── 10. Boot: hydrate from the URL, run once, THEN reveal the controls. ──── */
  hydrate(new URLSearchParams(location.search));
  run();
  root.classList.add('is-ready');
})();
</script>
```

---

## 5. Counts that don't lie, and the announcement that doesn't nag

**The count rule.** A facet option's count is *"how many results would I have if I also ticked this"*, which means it is computed with **every other facet applied and its own group excluded** — that's the `skip` parameter in `passes()`. Skip it and you get the classic broken bar: tick "Pumps" and every other category instantly reads `0`, because you filtered the pool by the very group you're counting. The counts are also derived from the live DOM index on **every** pass, so they move as the visitor works. A hardcoded `(12)` in the markup is a lie the moment anything changes — and a lie that survives into the SEO snapshot.

Two honest edge behaviours: an option at `0` that is **not** ticked gets `disabled` (it can only ever produce an empty page); an option at `0` that **is** ticked stays enabled, or the visitor is trapped in a state they can't leave.

**The announcement split.** The visible `Showing 12 of 48` line is *not* a live region — it's plain text that JS rewrites. A separate visually-hidden `role="status" aria-live="polite" aria-atomic="true"` element, **empty in the HTML at load**, carries the announcement. Why the split: a live region that already has content when the accessibility tree is built is unreliable, and marking the visible text live makes every keystroke of the search box re-announce the same sentence. Polite (never `assertive`) — filtering is not an emergency. The rAF batching in §4 also means one announcement per frame, not one per checkbox.

---

## 6. URL state, and the SEO/AEO rule that must go with it

`history.replaceState` on every pass gives you the two things people actually want: **copy the address bar and you've shared the exact filtered view**, and the **back button leaves the listing** instead of stepping backwards through forty checkbox toggles. Hydration on load closes the loop; the `popstate` listener covers bfcache restores and any `pushState` you add later. If you *do* want back-to-undo-a-filter, use `pushState` for **coarse** changes only (a category, never a keystroke) — and then the `popstate` handler above is mandatory, not optional.

**Then immediately reason about crawlers, because a query-string state machine is a duplicate-content generator.**

- Facet URLs created by `replaceState` are **not linked from anywhere**, so they are not discoverable and normally not crawled. The risk appears the moment you render facet links as real `<a href="?category=pumps">` (a common "make it work without JS" instinct — resist it here; §1 is the no-JS answer).
- **Every facet permutation carries a self-referencing `<link rel="canonical">` pointing at the clean listing URL**, unless the combination is deliberately curated.
- **A curated combination is a real page**, not a query string: its own path (`/parts/hydraulics/refurbished/`), server-rendered content, a unique `<h1>` and intro paragraph, a real internal link from the listing, and a self-canonical. That is also the only version an AI answer engine can cite — a JS-only facet state is invisible to it, so any combination you want to *be* the answer to a question must exist as a crawlable URL with the answer in the HTML.
- **Pick one mechanism per parameter.** `robots.txt` `Disallow` stops the crawl but also stops the crawler from ever seeing your `canonical` or `noindex` on that URL — never combine `Disallow` with `noindex` on the same URL. Google's own faceted-navigation guidance ranks `robots.txt` / URL-fragment approaches above `canonical` + `nofollow` for controlling crawl volume; verify the current recommendation in Search Central at write time rather than trusting this paragraph.
- **The fragment escape hatch:** serialising to `#category=pumps` instead of `?category=pumps` makes the crawl question disappear entirely (fragments are ignored), at the cost of some link-preview and analytics fidelity. Legitimate trade — decide it deliberately, don't drift into it.

---

## 7. Pagination — three strategies, and which one this page needs

Only one of these is right for a given page. The engine above ships **(b)**; the other two are small edits to the same pass.

**(a) Numbered pager — for SEO-indexed archives.** Blog indexes, product categories, public registers: anything where deep pages must be crawlable and linkable. Real `<a href="?page=3">` links inside a `<nav aria-label="Pagination">`, rendered server-side, `aria-current="page"` on the active one. Non-negotiable because a crawler will not click a button, and "page 7 of the register" needs to be a URL a person can cite.

**(b) Explicit "Load more" — for feeds and browse-y catalogues.** A real `<button>` that raises `limit` by `PAGE` and re-runs the pass. Keep focus on the button after the pass (`moreBtn.focus()` above) so a keyboard user isn't dumped at the top; put the new count in the button text so it's honest about what's left. This is the default because it never steals control and never breaks the footer.

**(c) Infinite scroll — only with a persistent footer escape hatch.** An `IntersectionObserver` on a sentinel that raises `limit`. Ship it only with: a **sticky, always-reachable footer bar** (or a "Back to top / Skip to footer" control) so the footer is not unreachable by construction; `limit` written to the URL (`n=` above) so a reload restores the depth; and a hard stop after a few auto-loads that converts into a "Load more" button. Without those three it is a keyboard trap wearing a design pattern.

```js
/* (c) sentinel, if you have earned it */
new IntersectionObserver((es) => {
  if (es.some(e => e.isIntersecting) && !moreBtn.hidden) { limit += PAGE; schedule(false); }
}, { rootMargin: '600px 0px' }).observe(sentinel);
```

**Skeletons, if you have any, must reserve the exact final height.** Give the placeholder the same `block-size` as `contain-intrinsic-size` on the real card (`22rem` in §3) and keep the grid template identical, so the swap moves nothing. A skeleton that is shorter than its content is a CLS generator with extra steps — and if the whole list is already in the HTML (§1) you very likely need no skeleton at all.

---

## 8. Mobile — bottom sheet, explicit Apply, chip row above the results

Below the breakpoint the facet panel becomes a modal bottom sheet and filtering becomes **deferred**: ticking boxes changes nothing until **Apply** is pressed. Applying live under a full-screen sheet is pointless (the results are covered) and expensive (a full pass per tap on a slow phone). Instead the Apply button *is* the preview — its label reads `Show 23 results` and updates on every tap, and the per-facet counts inside the sheet keep updating too.

**Deferral belongs to the open sheet, not to the viewport.** Sort and search sit outside the sheet and stay visible at every width, so on a phone with the sheet *closed* they must apply immediately — that is why the gate in §4 §9 is `sheetDefers && sheetOpen() && sheet.contains(target)` and not `mqMobile.matches`. Derive it from width alone and both controls become dead furniture on mobile, which is exactly the failure §1 forbids.

Escape and the backdrop mean **cancel**: the snapshot taken at open is re-hydrated on `close` unless Apply set `committed`. This is the behaviour every native app has and almost no website does.

Above the results, the **chip row** is the mobile answer to "what is currently on?" — one chip per active value, each removable in a single tap, no need to reopen the sheet. Chips are also where you put the range and the search term, so nothing is invisible.

`<dialog>` earns its place here: top layer, `::backdrop`, Esc, the focus trap, and inert-ing the rest of the page are all free and all correct. The tax is that the same element also serves as the static desktop sidebar and keeps announcing itself as a dialog — and you **cannot** re-role your way out of it: ARIA in HTML allows only the implicit `dialog` or `alertdialog` on a `<dialog>`, so `role="group"`/`role="region"` are non-conformant, not a fix. The `aria-label` is what names the panel; if that is not enough for the brief, take the structural exit in §4 §9 (fieldsets in a plain `<section>`, borrowed by the sheet) and accept that the focus trap becomes yours.

Targets are `min-block-size: 2.75rem` (≈44px) on every label, chip, and button; nothing is hover-only; the sheet is `max-block-size: 82svh` so it never fights mobile browser chrome.

---

## 9. Gotchas (read before you ship)

- **`[hidden]` loses to every `display` rule you wrote.** `[hidden]{display:none}` lives in the UA stylesheet; your `.item{display:flex}` is an author rule and wins, so "filtered" items stay visible while your count says they're gone. Ship `[hidden]{display:none !important}` (§3 rule 0) and verify with a filter that should empty the grid. Related: do **not** reach for `hidden="until-found"` here — it exists so find-in-page can reveal collapsed content, which is precisely wrong for filtered-out items, and it is not available everywhere (check webstatus.dev).
- **Counts that cannibalise their own group.** Computing a facet's counts with that facet's own selections applied makes every unticked sibling read `0` the instant anything is ticked. Exclude the group being counted (the `skip` argument), apply every other group plus the range plus the text query. This one bug is why users conclude filter bars are broken.
- **Focus evaporates in three different places.** (1) Hiding the card that contains `document.activeElement` moves focus to `<body>` and the next Tab restarts from the top — detect it and move focus to the results heading. (2) Re-sorting with `appendChild` blurs the moved element (an implicit remove + insert) and restarts its CSS transitions; `moveBefore()` is the atomic fix but is **not Baseline** — feature-detect and keep the fallback plus the manual `.focus()` restore. (3) Rebuilding the chip row destroys the chip the user just activated — re-focus the first remaining chip (or the reset control) after the rebuild.
- **`form=""` association does not reroute events.** Putting the search input and the sort select outside the `<form>` and binding them with `form="facet-form"` correctly includes them in `new FormData(form)` — but their `change`/`input` events bubble through their *DOM* ancestors, never the form. Bind listeners on the listing root (or on the elements themselves), or the sort select will silently do nothing.
- **Never re-render the list.** Rebuilding item HTML on every pass destroys focus, scroll anchoring, `content-visibility` state, playing media, and any expanded disclosure inside a card — and it makes the announced count and the accessibility tree disagree for a frame. The engine only ever flips one attribute per item and, at most, moves existing nodes. Also keep layout reads (`offsetHeight`, `getBoundingClientRect`) out of the pass loop; one per item forces a synchronous layout per item and is what makes 500-item grids stutter, not the filtering itself.
- **Debounce the typed inputs, not the checkboxes.** Checkbox/radio/select changes are deliberate and should feel instant (rAF only). Typed input — the search box *and* the range `min`/`max` — needs ~150–200 ms of debounce *plus* the rAF batch, or every keystroke pays for a full pass and a live-region announcement. Bind the number inputs to the same debounced `input` path: `change` fires on blur, so a range facet wired only to `change` leaves the results, the counts and the chips frozen while the visitor is still typing the bound.
- **Paginate the SORTED array, not the built one.** Sorting a copy and moving DOM nodes changes what the *page* looks like but not what `limit` cuts: the engine still walks build order, so "cheapest first" + "Load more" yields the first 24 matches in document order, merely re-sorted among themselves. Keep one array (`ordered` in §4) as the source of truth for both the node moves and the pass. Test it: sort by price, and the first card must be the cheapest *match*, not the cheapest of the first page.
- **A deferred mode derived from viewport width kills your visible controls.** The mobile Apply gate must be a property of the open sheet (`sheetDefers && sheetOpen() && sheet.contains(target)`), because the sort `<select>` and the search box live outside it and are on screen at every width. Gate on `matchMedia` alone and both silently do nothing on a phone until someone opens the sheet.

---

## 10. The six ways this pattern is usually broken

1. **Dropdown-only filters.** Every facet collapsed into a custom `<div role="listbox">`. The visitor can't see what's available, can't multi-select without learning your widget, and the whole thing dies under a screen reader. Fix: visible `<fieldset>` groups of native inputs (§2); a `<details>` wrapper to collapse a *long* group is fine — a fake select is not.
2. **Filters that reload the page.** A `<form>` GET round-trip per checkbox: scroll position gone, 400 ms of white, a server hit for something the browser already has in the DOM. Fix: the client-side pass in §4 over a list that was already fully rendered (§1).
3. **Lost focus on re-render.** Innerhtml-ing the results container on every change, so the keyboard user is thrown back to the top of the document each time and screen-reader users lose their place entirely. Fix: toggle `hidden`, move nodes at most, and explicitly re-home focus in the three cases in §9.
4. **No shareable URL.** State lives only in JS memory: the visitor can't send a colleague "the refurbished pumps under 1 500", can't bookmark it, and a reload wipes forty seconds of work. Fix: `replaceState` + hydrate-on-load (§6), plus the crawl rules that must accompany it.
5. **No empty state.** Zero matches renders a blank rectangle, or worse, the filter bar floating above nothing, with no clue what to do. Fix: a designed empty state that ships in the HTML, names the likely cause, and offers a one-click reset that also clears the URL (§2, §4).
6. **Counts that lie.** Hardcoded numbers in the markup, or counts computed against the wrong pool, so options that read `(7)` yield nothing. Fix: derive every count from the DOM index on every pass, exclude the counted group, disable only unticked zeros (§5).

---

## 11. Browser-support notes — verify, never guess

| Surface | What to say |
|---|---|
| `hidden` attribute, `URLSearchParams`, `history.replaceState`, `FormData.getAll`, `requestAnimationFrame`, `IntersectionObserver`, the `form=""` attribute | Long-universal; no caveat needed. |
| `content-visibility: auto` / `contain-intrinsic-size` | Reached Baseline **Newly available in September 2024**. Baseline promotes to *Widely available* 30 months after that date, so **check the current label on webstatus.dev at write time** instead of quoting this row. Purely a performance enhancement — remove it and nothing breaks. |
| `<dialog>` + `showModal()` / `::backdrop` | Baseline **Widely available** (available across browsers since March 2022) — confirm the current label on webstatus.dev at write time. The code feature-detects (`sheet.showModal ? … : sheet.setAttribute('open','')`) so an old engine still gets an openable — and, per §4, closable — panel, just without the trap. |
| `Node.moveBefore()` (atomic, state-preserving move) | **Not Baseline** — Safari is the holdout; Chromium since Chrome 133 (Feb 2025), Firefox since 144 (Oct 2025). Re-check webstatus.dev at write time. Always feature-detect; `appendChild` + manual focus restore is the universal path. |
| `svh` units, `:focus-visible`, `oklch()`, `\p{Diacritic}` regex property escapes, `CSS.escape` | Widely used and long-shipped, but **confirm on webstatus.dev at write time** — do not paste a version number you did not just verify. |

Nothing in this recipe requires a bundle, a CDN script, or a framework; the "bundle size" of the engine is whatever your minifier makes of the block in §4, which you can measure — do not quote a figure you have not measured.

---

## 12. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **JS off: the complete list renders and is usable.** Disable JavaScript, reload: all N items visible, no controls visible, no empty state, no dead search box, no layout hole. Nothing that carries content is behind a JS-added class.
- [ ] **Controls revealed only at the end of init** (`is-ready`), so a mid-init throw leaves a plain correct list rather than a wired-to-nothing filter bar.
- [ ] **`[hidden] { display: none !important }` present** and verified by filtering to zero results.
- [ ] **AND/OR is printed in every legend** and matches the `match` value in the `FACETS` config — the visitor can predict what a second tick does.
- [ ] **No custom dropdown for any facet** — native checkboxes/radios with visible labels; the range facet is number inputs (or one native `<input type=range>`), never a hand-rolled dual-thumb slider.
- [ ] **Counts derived from the DOM on every pass**, own group excluded, zero-count options disabled only when unticked. No literal count anywhere in the markup.
- [ ] **`aria-live="polite"` region is empty in the HTML at load** and separate from the visible "Showing X of N" text; one announcement per rAF batch, never `assertive`.
- [ ] **Focus survives** hiding the focused card, re-sorting, and rebuilding the chip row — Tab through a filter change with the mouse untouched.
- [ ] **URL round-trips.** Filter → copy address bar → open in a fresh tab → identical view. Back button leaves the listing rather than replaying every toggle. `popstate` re-hydrates.
- [ ] **Crawl guidance decided, not defaulted:** facet permutations self-canonical to the clean listing URL; curated combinations are real server-rendered paths with their own `<h1>`; one mechanism per parameter (never `Disallow` + `noindex` on the same URL); current Search Central guidance re-checked at write time.
- [ ] **Pagination strategy chosen deliberately** — numbered pager for indexed archives, load-more for feeds, infinite scroll only with a persistent footer escape hatch, depth in the URL, and a hard stop.
- [ ] **Sort drives pagination.** Pick a sort, then Load more: page 1 is the first N in *sort* order (the cheapest match is card 1), not the first N in document order re-sorted among themselves.
- [ ] **Mobile pass at 375px:** no horizontal overflow, sheet ≤ `82svh`, explicit Apply with a live result count, chip row above the results, every target ≥ 44px, nothing hover-only. **With the sheet closed**, the sort `<select>` and the search box still filter immediately; with it open, nothing applies until Apply — and Cancel/Esc dismisses it even when `<dialog>` is unsupported.
- [ ] **Chips read the option, not the count** — a chip says `⟨Category⟩: ⟨Pumps⟩`, never `⟨Category⟩: ⟨Pumps⟩ 12`; the range and the search term each get a chip too.
- [ ] **Reduced-motion verified per effect** — flip the OS flag: the sheet still opens, it just doesn't travel; results never animate in (no FLIP, by design).
- [ ] **500-item smoke test** — text input debounced, one rAF-batched pass, no layout reads inside the loop, no visible stutter while typing.
- [ ] **No fabricated support claims.** Every Baseline state in §11 is one of *Limited / Newly available / Widely available* and was re-checked on webstatus.dev / caniuse at write time; no invented browser versions, dates, or bundle sizes. Where unsure, the text says "check webstatus.dev at write time".
- [ ] **Demo data is demo data.** If this ships inside a template or a public demo: no real company names (web-verify any brand name against its industry before use, and prefer descriptive over coined), no real people, phone numbers, addresses, or client work, no invented certifications/awards/press, and the page carries its fictional-demo marker in the footer.
- [ ] **Then run the full `craft-and-performance.md` pre-ship checklist** — LCP, INP, focus states, and the reduced-motion gate apply to listing pages too.
