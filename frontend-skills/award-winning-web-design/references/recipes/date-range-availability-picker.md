# Recipe — Date-range & appointment picker (accessible availability + live totals, zero dependencies)

**What this builds:** one complete, copy-paste-runnable date selector with **no library** — a real `<table>` month grid with the full ARIA-grid keyboard model (arrows by day, PageUp/PageDown by month, Home/End to week bounds, roving tabindex, `aria-selected`, `aria-disabled`, and a live announcement of the focused date's availability *and* price); a **range mode** with hover/focus preview, changeover days, minimum/maximum stay and blackout dates declared as an inspectable data structure; a **slot mode** (single date + time slots) for tours, appointments, tastings and classes; an explicit **venue timezone** contract; a **live total** that recalculates as the range changes without shifting layout; a **no-JS fallback** of three native inputs that completes the enquiry on its own; and pending / success / failure submit states that are real focused regions — including the race where a slot is taken while the user was choosing. **When to use:** the conversion step of almost every small-business brief — stays, salons, clinics, trades, restaurants, venues. It is the single screen where "looks award-winning" and "actually books" have to be the same screen.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap the rules, rates, copy, and colors for the brief.

> **Cross-links (read alongside):** `accessible-form-validation.md` owns **text-input** validation timing, the error-summary pattern, and the announcement contract — this recipe assumes that contract and does **not** restate it; nothing in that file (or any other recipe in this folder) touches dates, times, availability, or recalculated totals, which is why this exists separately. The tactile field styling and the *wording* of errors are `interaction-and-microcopy.md` § Tactile form feedback. Touch-target sizing and the 375px floor are `responsive-mobile-craft.md`. The reduced-motion, `:focus-visible` and INP gates defer to `craft-and-performance.md` — the checklist at the bottom points at it, it does not replace it. **Consumed by** the `stay-direct-booking` template; retrofittable to `beauty-salon-soft`, `medical-clinic-calm`, `home-services-trust`, `restaurant-bright-appetite`, `wedding-modern-editorial`.

---

## 0. Read this before you write a line: the client is never the source of truth

This recipe is **the UI**. Availability needs **exactly one server-side source of truth**, and everything below is a fast, honest *mirror* of it:

- The rules object in §1 is shipped to the browser so the calendar can grey out the obviously-impossible **instantly**. It is a **hint**, not an authority. Every rule in it must be re-checked server-side on submit, in the same code path that writes the booking, inside a transaction or a unique constraint on the resource+interval.
- **Never trust a price the client computed.** The total in §8 exists so the user isn't surprised; the charged amount is recomputed from the server's rate table. If they disagree, the server wins and the UI says so (§9).
- **Never trust the visitor's clock** for "is this slot still bookable". Ship a server-issued `now` and `today` (in the venue's timezone) with the availability payload. A device clock can be days off, and "too soon to book" is a business rule.
- Two people *will* click the same slot in the same second. That is not an edge case, it is Saturday morning. §9 handles it as a first-class outcome, not an exception.

Everything else here is craft. This part is correctness.

---

## 1. The rules, declared — inspectable data, not buried conditionals

The reason availability logic rots is that "no Tuesdays in August, minimum 3 nights except bank holidays" ends up as nested `if`s in a render function. Declare it. One object, one shape, diffable against what the client actually told you, and directly comparable to the server's copy.

```js
/* ⟨VENUE RULES⟩ — server-issued. Money in integer MINOR units (cents) — never floats.
   Dates are civil date strings 'YYYY-MM-DD'. Ranges are HALF-OPEN: a stay from
   `from` to `to` occupies the NIGHTS from..to-1, so `to` is free for the next arrival. */
const DATA = {
  timeZone:   'Europe/Lisbon',   // ⟨the VENUE's zone⟩ — never the visitor's
  locale:     'en-GB',           // ⟨display locale⟩
  currency:   'EUR',
  today:      '2026-08-01',      // server-issued, in DATA.timeZone
  now:        '2026-08-01T09:12',// server-issued wall time, in DATA.timeZone

  minStay:    6,                 // nights
  maxStay:    14,
  /* 0=Sun … 6=Sat; [] = any day. Changeover and minStay interact — with BOTH lists set to
     [5,6] only 1/6/7/8/13/14-night stays satisfy the pair, so a minStay of 2, 3, 4 or 5 is
     dead config that can never fire its own error. Whenever you edit either, re-check that
     minStay is still reachable, or the calendar reads as broken. */
  changeover: { arrive: [5, 6], depart: [5, 6] },

  blackout:  [{ from: '2026-08-18', to: '2026-08-21', reason: 'Closed for maintenance' }],
  booked:    [{ from: '2026-08-08', to: '2026-08-15' }],   // half-open

  rates:     [{ from: '2026-06-01', to: '2026-09-15', nightly: 18000 },   // €180.00
              { from: '2026-09-16', to: '2026-10-31', nightly: 12000 }],
  fallbackNightly: 12000,
  discounts: [{ minNights: 7,  percent: 10, label: 'Weekly rate' },
              { minNights: 21, percent: 18, label: 'Monthly rate' }],
  fees:      [{ label: 'Cleaning', amount: 6000 }],
  tax:       { label: 'City tax', rate: 0.06, mode: 'added' },  // 'added' | 'included'
};
```

Civil-date arithmetic with **zero** library and zero DST traps — build every date at UTC midnight and only ever read UTC getters, so no local-timezone offset can shift a day:

```js
const D = {
  parse: (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); },
  iso:   (dt) => dt.toISOString().slice(0, 10),
  add:   (s, n) => { const dt = D.parse(s); dt.setUTCDate(dt.getUTCDate() + n); return D.iso(dt); },
  dow:   (s) => D.parse(s).getUTCDay(),                       // 0 Sun … 6 Sat
  diff:  (a, b) => Math.round((D.parse(b) - D.parse(a)) / 864e5),   // whole days, UTC-safe
};
const within = (s, r) => s >= r.from && s <= r.to;             // ISO strings sort chronologically
const nightsIn = (a, b) => { const out = []; for (let s = a; s < b; s = D.add(s, 1)) out.push(s); return out; };
```

Per-night state and the rate that applies to it:

```js
function nightlyRate(s) {
  const tier = DATA.rates.find((r) => within(s, r));
  return tier ? tier.nightly : DATA.fallbackNightly;
}

/** The state of the NIGHT beginning on `s`. */
function nightState(s) {
  if (s < DATA.today) return { state: 'past',     label: 'in the past' };
  const bl = DATA.blackout.find((r) => within(s, r));
  if (bl)               return { state: 'blackout', label: bl.reason };
  if (DATA.booked.some((r) => s >= r.from && s < r.to))
                        return { state: 'booked',   label: 'already booked' };
  return { state: 'open', label: 'available', nightly: nightlyRate(s) };
}
```

The range rules, **in order** — first failure wins, and because they are a list you can print them, unit-test them, and hand them to the client as the actual policy:

```js
const RANGE_RULES = [
  { code: 'END_BEFORE_START', msg: () => 'Departure must be after arrival.',
    fails: (a, b) => D.diff(a, b) < 1 },
  { code: 'PAST', msg: () => 'That date has already passed.',
    fails: (a) => a < DATA.today },
  { code: 'BELOW_MIN', msg: () => `Minimum stay is ${DATA.minStay} nights.`,
    fails: (a, b) => D.diff(a, b) < DATA.minStay },
  { code: 'ABOVE_MAX', msg: () => `Maximum stay is ${DATA.maxStay} nights. Ask us about longer stays.`,
    fails: (a, b) => D.diff(a, b) > DATA.maxStay },
  { code: 'CHANGEOVER_ARRIVE', msg: () => `Arrivals are ${dayNames(DATA.changeover.arrive)} only.`,
    fails: (a) => DATA.changeover.arrive.length > 0 && !DATA.changeover.arrive.includes(D.dow(a)) },
  { code: 'CHANGEOVER_DEPART', msg: () => `Departures are ${dayNames(DATA.changeover.depart)} only.`,
    fails: (a, b) => DATA.changeover.depart.length > 0 && !DATA.changeover.depart.includes(D.dow(b)) },
  { code: 'BLOCKED', msg: (a, b) => {
      const bad = nightsIn(a, b).find((n) => nightState(n).state !== 'open');
      return `Those dates cross ${fmtDay(bad)} — ${nightState(bad).label}.`; },
    fails: (a, b) => nightsIn(a, b).some((n) => nightState(n).state !== 'open') },
];

/** @returns {null | {code:string, message:string}} */
function validateRange(a, b) {
  for (const r of RANGE_RULES) if (r.fails(a, b)) return { code: r.code, message: r.msg(a, b) };
  return null;
}
```

---

## 2. The no-JS floor — build this first, and never hide it

Three native inputs and a submit that produces a **real enquiry**. This is the whole flow, working, before the calendar exists. Per the library's no-JS law, the calendar is *added* by the `.js` class; nothing correct is ever *hidden* by the absence of script.

```html
<!-- Inline in <head>, parser-blocking, before first paint. Without it NOTHING is hidden. -->
<script>document.documentElement.classList.add('js');</script>
```

```html
<section class="booking" aria-labelledby="booking-h">
  <h2 id="booking-h">Check dates &amp; book</h2>

  <!-- NO `novalidate` here, deliberately: with JS off, `required` / `type=email` / `min=`
       must still produce native bubbles and a hard block. §9 sets form.noValidate = true
       from the script itself, once JS is confirmed running (accessible-form-validation.md §1). -->
  <form class="booking__form" id="booking-form" action="/enquiries" method="post">
    <!-- The native inputs are the SUBMITTED values and stay visible even with JS on.
         The calendar writes into them; they write back into the calendar. Two ways in. -->
    <div class="fields">
      <!-- ⟨min⟩ placeholder — both `min` attributes below are the SAME server-issued date as
           `DATA.today` (§1), written out a second time because the no-JS floor cannot read the
           JS object. Template all three from one server variable and keep them in sync: move
           `DATA.today` alone and these inputs go on accepting past dates with JS off, which is
           precisely the floor this section is about. Left as a literal date rather than a ⟨…⟩
           marker on purpose — an unparseable `min` is dropped and constrains nothing. -->
      <p class="field">
        <label for="f-start">Arrive</label>
        <input type="date" id="f-start" name="start" required
               min="2026-08-01" autocomplete="off" />
      </p>
      <p class="field">
        <label for="f-end">Depart</label>
        <input type="date" id="f-end" name="end" required min="2026-08-01" autocomplete="off"
               aria-describedby="f-end-error" />
        <!-- Persistent, initially empty, so aria-describedby never dangles. Deliberately NOT
             role="alert": the grid's polite #cal-live region (§3) is the single announcement
             channel for range errors — this node is the on-screen copy of that same sentence. -->
        <span class="field__error" id="f-end-error" hidden></span>
      </p>
      <p class="field">
        <label for="f-guests">Guests</label>
        <input type="number" id="f-guests" name="guests" min="1" max="6" value="2" inputmode="numeric" />
      </p>
      <p class="field">
        <label for="f-email">Email</label>
        <input type="email" id="f-email" name="email" required autocomplete="email"
               inputmode="email" enterkeyhint="send" />
      </p>
    </div>

    <!-- JS builds the grid in here. `hidden` until render() has actually filled it. -->
    <div class="cal" id="cal" hidden></div>

    <!-- Quote panel: server-independent estimate, always labelled as such. -->
    <div class="quote" id="quote" hidden></div>

    <p class="fallback-note">
      Prefer to type the dates? The fields above are all we need — we reply with confirmed
      availability and the exact total.
    </p>

    <button class="btn" type="submit" id="submit">Request these dates</button>

    <!-- Three real regions. Exactly one rendered at a time. Focus moves to it. §9 -->
    <div class="state" id="state-pending" role="status" tabindex="-1" hidden></div>
    <div class="state" id="state-success" role="status" tabindex="-1" hidden></div>
    <div class="state" id="state-failure" role="alert"  tabindex="-1" hidden></div>
  </form>
</section>
```

```css
/* #cal and #quote hide themselves with the `hidden` ATTRIBUTE and are un-hidden by
   `el.hidden = false` in JS (§3, §8). Never re-hide them in CSS and never override `hidden`
   with a `display` rule: any later `.cal { display: grid }` would silently beat `[hidden]`
   and leak an empty grid to a no-JS visitor. If you must, write `.cal:not([hidden])`. */
.js .fallback-note { font-size: 0.875rem; opacity: 0.75; }   /* demoted, never removed */
.field__error[hidden] { display: none; }
.field__error      { display: block; color: var(--error); font-size: 0.875rem; }
```

> **Slot mode** swaps the two date inputs for one `type="date"` plus a `<select name="time">` populated server-side with the day's slots. Same law: the `<select>` is a working control on its own, and the pretty slot grid is layered on top of it.

---

## 3. The month grid — a real table, real header semantics

`<table role="grid">` per the ARIA authoring practices: table markup gives structure and column headers for free, `role="grid"` gives the composite-widget keyboard contract. Do **not** build this from `<div>`s and do not put an interactive `<button>` in every cell — 42 tab stops per month is a keyboard trap by any other name.

```js
const WEEK_START = 1;                              // ⟨1 = Monday⟩
const money = new Intl.NumberFormat(DATA.locale, { style: 'currency', currency: DATA.currency });
const fmtDay   = (s) => new Intl.DateTimeFormat(DATA.locale,
  { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(D.parse(s));
const fmtMonth = (s) => new Intl.DateTimeFormat(DATA.locale,
  { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(D.parse(s + '-01'));
const dayNames = (list) => list.map((n) => new Intl.DateTimeFormat(DATA.locale,
  { weekday: 'long', timeZone: 'UTC' }).format(D.parse(D.add('2026-01-04', n)))).join(' or ');

function monthTable(ym) {                          // ym = 'YYYY-MM'
  const [y, m] = ym.split('-').map(Number);
  const pad  = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() - WEEK_START + 7) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const head = Array.from({ length: 7 }, (_, i) => {
    const s = D.add('2026-01-04', (WEEK_START + i) % 7);     // 2026-01-04 is a Sunday
    const long  = new Intl.DateTimeFormat(DATA.locale, { weekday: 'long',  timeZone: 'UTC' }).format(D.parse(s));
    const short = new Intl.DateTimeFormat(DATA.locale, { weekday: 'short', timeZone: 'UTC' }).format(D.parse(s));
    /* visually-hidden long name + aria-hidden short name: more reliably announced than <abbr>. */
    return `<th scope="col"><span class="vh">${long}</span><span aria-hidden="true">${short}</span></th>`;
  }).join('');

  let cells = '<tr>' + '<td class="cal__pad"></td>'.repeat(pad);
  for (let d = 1; d <= days; d++) {
    const s  = `${ym}-${String(d).padStart(2, '0')}`;
    const st = nightState(s);
    const open = st.state === 'open';
    cells +=
      `<td class="cal__day" role="gridcell" data-date="${s}" data-state="${st.state}"` +
      ` tabindex="-1" aria-selected="false"${open ? '' : ' aria-disabled="true"'}>` +
      `<span class="cal__n">${d}</span>` +
      (open ? `<span class="cal__price" aria-hidden="true">${money.format(st.nightly / 100)}</span>` : '') +
      `</td>`;
    if ((pad + d) % 7 === 0 && d !== days) cells += '</tr><tr>';
  }
  cells += '</tr>';

  return `<table class="cal__grid" role="grid" aria-labelledby="cap-${ym}">
    <caption class="cal__cap" id="cap-${ym}">${fmtMonth(ym)}</caption>
    <thead><tr>${head}</tr></thead><tbody>${cells}</tbody></table>`;
}
```

The shell, rendered once per month change — **two months always**, side by side on desktop, stacked on mobile:

```js
const cal = document.getElementById('cal');
const state = { view: DATA.today.slice(0, 7), focus: DATA.today, start: null, end: null, hover: null };

/* The live region lives OUTSIDE .cal — re-rendering the grid must never destroy it, or the
   announcement is lost exactly when the user needs it. Created HERE, above render(), not
   below it: bootstrap (§9) runs render() → paint() → repaintQuote(), and every interaction
   path after it (moveFocus, choose, showInlineRangeError) reaches `announce` — and a `const`
   declared after a function that reaches it is a temporal-dead-zone ReferenceError, not a
   hoist. Keep the declaration order; do not "tidy" this block down below render(). */
const live = Object.assign(document.createElement('p'), { className: 'vh', id: 'cal-live' });
live.setAttribute('aria-live', 'polite');
cal.after(live);
const announce = (t) => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = t; }); };

function render() {
  const next = D.add(state.view + '-01', 32).slice(0, 7);
  cal.innerHTML = `
    <div class="cal__bar">
      <button type="button" class="cal__nav" data-nav="-1">
        <span aria-hidden="true">&#8592;</span> Previous month
      </button>
      <button type="button" class="cal__nav" data-nav="1">
        Next month <span aria-hidden="true">&#8594;</span>
      </button>
    </div>
    <div class="cal__months">${monthTable(state.view)}${monthTable(next)}</div>
    <p class="cal__tzline">All times shown in ${DATA.timeZone.replace('_', ' ')} (the property's local time).</p>`;
  cal.hidden = false;                        // un-hide the ATTRIBUTE, never override it in CSS
  paint();                                   // selection / preview classes + roving tabindex
}
```

---

## 4. The keyboard model + the announcement

One tab stop for the whole grid (roving tabindex), arrows to move, and an announcement that says what a sighted user reads off the cell: the date, whether it is available, and what it costs.

```js
function cellFor(s) { return cal.querySelector(`[data-date="${s}"]`); }

/* Roving tabindex means EXACTLY ONE cell carries tabindex 0 — including after the user pages
   to a month that does not contain state.focus. Without this, `s === state.focus` matches
   nothing, no cell is tabbable, and Tab skips the entire calendar. Re-home the focus into the
   rendered months: same day number in the first visible month, else its first available day. */
function clampFocus() {
  if (cellFor(state.focus)) return;
  state.focus = cellFor(`${state.view}-${state.focus.slice(8)}`)?.dataset.date
    ?? cal.querySelector('.cal__day:not([aria-disabled])')?.dataset.date
    ?? cal.querySelector('.cal__day')?.dataset.date
    ?? state.focus;
}

/* quote() rebuilds a whole subtree; paint() runs on every pointer move (the hover preview).
   Rebuilding identical markup 60×/second is an INP hazard, so the totals only recompute when
   the COMMITTED range changed — hover repaints classes and nothing else. */
let quoteKey = null, lastQuote = null;
function repaintQuote() {                              // §8 — totals follow the committed range
  const key = `${state.start}→${state.end}`;
  if (key !== quoteKey) { quoteKey = key; lastQuote = quote(); }
  return lastQuote;
}

function paint() {
  clampFocus();
  const [a, b] = pendingRange();                       // committed or hovered/previewed range
  for (const td of cal.querySelectorAll('.cal__day')) {
    const s = td.dataset.date;
    td.tabIndex = (s === state.focus) ? 0 : -1;        // roving: exactly one 0
    td.classList.toggle('is-start', s === state.start);
    td.classList.toggle('is-end',   s === state.end);
    td.classList.toggle('is-in',    !!(a && b && s > a && s < b));
    td.classList.toggle('is-preview', !!(a && b && !state.end));
    td.setAttribute('aria-selected', String(s === state.start || s === state.end));
  }
  repaintQuote();
}

function moveFocus(s) {
  if (s.slice(0, 7) < state.view || s.slice(0, 7) > D.add(state.view + '-01', 32).slice(0, 7)) {
    state.view = s.slice(0, 7); state.focus = s; render();   // scroll the view to follow
  } else { state.focus = s; paint(); }
  const td = cellFor(s);
  if (td) td.focus();                                  // re-render loses focus — put it back
  const st = nightState(s);
  announce(`${fmtDay(s)}, ${st.label}` + (st.state === 'open'
    ? `, ${money.format(st.nightly / 100)} per night.` : '.'));
}

cal.addEventListener('keydown', (e) => {
  const td = e.target.closest('.cal__day'); if (!td) return;
  const s = td.dataset.date;
  const weekStartOffset = (D.dow(s) - WEEK_START + 7) % 7;
  const map = {
    ArrowLeft:  () => D.add(s, -1),  ArrowRight: () => D.add(s, 1),
    ArrowUp:    () => D.add(s, -7),  ArrowDown:  () => D.add(s, 7),
    Home:       () => D.add(s, -weekStartOffset),
    End:        () => D.add(s, 6 - weekStartOffset),
    PageUp:     () => shiftMonth(s, e.shiftKey ? -12 : -1),
    PageDown:   () => shiftMonth(s, e.shiftKey ?  12 :  1),
  };
  if (map[e.key]) { e.preventDefault(); moveFocus(map[e.key]()); return; }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(s); return; }
  if (e.key === 'Escape' && state.start && !state.end) {
    e.preventDefault(); state.start = null;
    syncNative();                            // the natives are the submitted values — never let
    clearInlineRangeError();                 // #f-start keep a date the grid no longer shows
    paint(); announce('Selection cleared.');
  }
});

/** Clamp so 31 Jan + 1 month is 28/29 Feb, not 2 or 3 March. */
function shiftMonth(s, n) {
  const [y, m, d] = s.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  const dt = new Date(Date.UTC(y, m - 1 + n, Math.min(d, last)));
  return D.iso(dt);
}
```

Unavailable days keep `tabindex` participation and carry **`aria-disabled`, not `disabled`** — a user must be able to land on 18 August and hear *"Tuesday 18 August 2026, closed for maintenance"*. A `disabled` cell is silence, and silence reads as a broken page.

---

## 5. Range mode — preview, changeover, min/max, blackouts

```js
function pendingRange() {
  if (state.start && state.end) return [state.start, state.end];
  const other = state.hover ?? (document.activeElement?.dataset?.date ?? null);
  if (state.start && other && other > state.start) return [state.start, other];
  return [null, null];
}

function choose(s) {
  if (nightState(s).state !== 'open' && !(state.start && !state.end)) {
    announce(`${fmtDay(s)} is ${nightState(s).label}.`); return;
  }
  if (!state.start || state.end || s <= state.start) {      // (re)start the range
    state.start = s; state.end = null; syncNative(); paint();
    announce(`Arrival ${fmtDay(s)} selected. Now choose a departure date.`); return;
  }
  const err = validateRange(state.start, s);
  if (err) { showInlineRangeError(err); return; }          // announces, once (below)
  state.end = s; syncNative(); clearInlineRangeError(); paint();
  const q = repaintQuote();                                // paint() already recomputed it
  announce(`${D.diff(state.start, state.end)} nights, ${fmtDay(state.start)} to ${fmtDay(state.end)}. ` +
           `Estimated total ${money.format(q.total / 100)}.`);
}

/* Pointer: click to choose, hover only PREVIEWS (never commits). */
cal.addEventListener('click', (e) => { const td = e.target.closest('.cal__day'); if (td) choose(td.dataset.date); });
cal.addEventListener('pointerover', (e) => {
  if (!matchMedia('(hover: hover)').matches) return;        // no hover-only logic on touch
  const td = e.target.closest('.cal__day'); if (!td) return;
  state.hover = td.dataset.date; paint();
});
cal.addEventListener('pointerleave', () => { state.hover = null; paint(); });
cal.addEventListener('focusin', (e) => { if (e.target.closest('.cal__day')) paint(); });  // keyboard preview
cal.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]'); if (!nav) return;
  state.view = shiftMonth(state.view + '-01', Number(nav.dataset.nav)).slice(0, 7);
  render(); cal.querySelector(`[data-nav="${nav.dataset.nav}"]`).focus();   // keep focus on the button
});

/* Two-way sync with the native inputs from §2 — they are the submitted values. */
const $start = document.getElementById('f-start'), $end = document.getElementById('f-end');
function syncNative() { $start.value = state.start ?? ''; $end.value = state.end ?? ''; }

/* The message-node + aria-invalid contract from accessible-form-validation.md §2 (the
   persistent node) and §3 (showError/clearError), pointed at #f-end's node. The sentence is
   written to the screen AND spoken through the calendar's existing polite live region — one
   error, one announcement, no second channel. */
const $endErr = document.getElementById('f-end-error');
function showInlineRangeError(err) {
  $endErr.textContent = err.message;
  $endErr.hidden = false;
  $end.setAttribute('aria-invalid', 'true');
  announce(err.message);
}
function clearInlineRangeError() {
  $endErr.textContent = '';
  $endErr.hidden = true;
  $end.removeAttribute('aria-invalid');
}
for (const input of [$start, $end]) input.addEventListener('change', () => {
  state.start = $start.value || null; state.end = $end.value || null;
  if (state.start) { state.view = state.start.slice(0, 7); state.focus = state.start; }
  render();
  if (state.start && state.end) {
    const err = validateRange(state.start, state.end);
    if (err) showInlineRangeError(err); else clearInlineRangeError();
  }
});
```

`showInlineRangeError()` / `clearInlineRangeError()` above are the **existing** message-node + `aria-invalid` contract from `accessible-form-validation.md` §2 (the persistent node) and §3 (`showError`/`clearError`), pointed at `#f-end`'s message node — the one deliberate difference is that the node carries no `role="alert"`, because this recipe already owns a polite live region and two live nodes for one error is the second announcement channel you must not invent. The five error cases the copy must actually name: *range crosses a blackout*, *below minimum stay*, *wrong changeover day*, *end before start*, *date in the past*. Each one is a `RANGE_RULES` entry with its own sentence — never a generic "invalid dates".

---

## 6. Slot mode — one date, then times

Slots are **generated**, not stored: opening hours for that weekday, minus what is booked, minus a duration + buffer step, minus anything inside the lead time. Unavailable slots stay on screen, visibly struck out — a grid that silently shrinks reads as a bug, and "why is there nothing at 3pm" is a phone call.

```js
const SLOTS = {
  duration: 45, buffer: 15, leadTimeMinutes: 120,       // ⟨minutes⟩
  hours: { 1: [['09:00','13:00'], ['14:00','18:00']], 2: [['09:00','18:00']],
           3: [['09:00','18:00']], 4: [['09:00','20:00']], 5: [['09:00','18:00']],
           6: [['10:00','15:00']], 0: [] },              // 0 = Sunday, closed
  booked: { '2026-08-04': ['10:00', '11:00', '15:00'] },
};
const mins  = (hhmm) => (+hhmm.slice(0, 2)) * 60 + (+hhmm.slice(3, 5));
const hhmm  = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;

function slotsFor(date) {
  const step  = SLOTS.duration + SLOTS.buffer;
  const taken = new Set(SLOTS.booked[date] ?? []);
  const cutoff = (date === DATA.now.slice(0, 10)) ? mins(DATA.now.slice(11)) + SLOTS.leadTimeMinutes : -1;
  const out = [];
  for (const [open, close] of (SLOTS.hours[D.dow(date)] ?? [])) {
    for (let t = mins(open); t + SLOTS.duration <= mins(close); t += step) {
      const why = taken.has(hhmm(t)) ? 'Booked' : (t < cutoff ? 'Too soon' : null);
      out.push({ time: hhmm(t), ends: hhmm(t + SLOTS.duration), available: !why, why });
    }
  }
  return out;
}

function renderSlots(date, host) {
  const list = slotsFor(date);
  host.innerHTML = list.length === 0
    ? `<p class="slots__none">Closed on ${fmtDay(date)}. Try another day.</p>`
    : `<fieldset class="slots"><legend>Times on ${fmtDay(date)} (${DATA.timeZone.replace('_', ' ')})</legend>` +
      list.map(({ time, ends, available, why }, i) => `
        <p class="slot${available ? '' : ' slot--out'}">
          <input type="radio" name="time" id="t${i}" value="${time}" ${available ? '' : 'disabled'} required />
          <label for="t${i}"><span class="slot__t">${time}</span>
            <span class="slot__meta">${available ? `to ${ends}` : why}</span></label>
        </p>`).join('') + `</fieldset>`;
}
```

A native radio group is the right control here: **one** tab stop, arrow keys between options, and native `disabled` — which, unlike the grid, is correct for radios because browse-mode screen-reader users still read the option and hear "unavailable", while arrow keys skip it. Keep the `.slot--out` styling *visible* (strikethrough + the reason), never `display: none`.

---

## 7. Timezone — say it out loud

- **Store UTC instants.** Every persisted booking is a UTC timestamp plus the venue's IANA zone id.
- **Render in the VENUE's timezone, never the visitor's.** A 10:00 appointment in Lisbon is 10:00 in Lisbon for everyone. A visitor in Chicago who sees 04:00 because you called `toLocaleString()` with no options will either not book or not turn up.
- **Label the zone on screen**, next to the times, in words the client would use: *"All times shown in Europe/Lisbon (the property's local time)."*
- **Resolve wall time → instant on the server.** The client sends `{ date: '2026-08-04', time: '10:00', tz: 'Europe/Lisbon' }`. The server applies that zone's offset *for that date* (DST included) and stores the instant. Doing that conversion in the browser without a library means hand-rolling offset lookup, and the one day a year it is wrong is the day a spring-forward slot does not exist.

```js
/* Display-only helper: format a stored UTC instant in the venue's zone. Every Intl call in
   this recipe passes `timeZone` explicitly — an omitted timeZone silently means "the
   visitor's", which is the bug. Confirm any newer date/time API you reach for (e.g. Temporal,
   `timeZoneName: 'longOffset'`) on webstatus.dev / caniuse at write time — do not assume. */
const atVenue = (utcISO) => new Intl.DateTimeFormat(DATA.locale, {
  dateStyle: 'full', timeStyle: 'short', timeZone: DATA.timeZone,
}).format(new Date(utcISO));
```

---

## 8. Live total — recalculated, tabular, and never shifting the layout

Every row is always rendered, even at zero, and the numeric column has a reserved width. A panel that grows a "Discount" row when you hit 7 nights pushes the submit button down the page mid-click.

```js
function quote() {
  const host = document.getElementById('quote');
  const ok = !!(state.start && state.end) && !validateRange(state.start, state.end);
  const nights = ok ? nightsIn(state.start, state.end) : [];
  const base = nights.reduce((sum, n) => sum + nightlyRate(n), 0);
  const tier = ok ? [...DATA.discounts].sort((a, b) => b.minNights - a.minNights)
                                       .find((d) => nights.length >= d.minNights) : null;
  const discount = tier ? Math.round(base * tier.percent / 100) : 0;
  const fees = ok ? DATA.fees.reduce((s, f) => s + f.amount, 0) : 0;
  const taxable = base - discount + fees;
  const tax = ok && DATA.tax.mode === 'added' ? Math.round(taxable * DATA.tax.rate) : 0;
  const total = taxable + tax;
  const avg = nights.length ? Math.round(base / nights.length) : 0;

  /* No complete, valid range yet — and bootstrap (§9) reaches this on load, before a single
     date is chosen. Render the SKELETON: same rows, same reserved widths, every amount an
     em-dash, and every number in the returned object zero. A cleaning fee and a city tax
     totalled up for dates nobody picked is a real-looking "Estimated total" with nothing
     behind it — exactly the surprise §0 and the honesty rule below exist to prevent. Rows
     stay on screen rather than the panel appearing on the second click and shoving the
     submit button down the page. */
  const amt = (cents) => (ok ? money.format(cents / 100) : '—');

  host.hidden = false;
  host.innerHTML = `
    <h3 class="quote__h">Estimate</h3>
    <dl class="quote__list">
      <div class="quote__row"><dt>${nights.length
        ? `${money.format(avg / 100)} average &times; ${nights.length} nights` : 'Nights'}</dt>
        <dd>${amt(base)}</dd></div>
      <div class="quote__row"><dt>${tier ? tier.label : 'Length-of-stay discount'}</dt>
        <dd>${discount ? '−' + money.format(discount / 100) : '—'}</dd></div>
      ${DATA.fees.map((f) => `<div class="quote__row"><dt>${f.label}</dt>
        <dd>${amt(f.amount)}</dd></div>`).join('')}
      <div class="quote__row"><dt>${DATA.tax.label} (${Math.round(DATA.tax.rate * 100)}%,
        ${DATA.tax.mode})</dt><dd>${amt(tax)}</dd></div>
      <div class="quote__row quote__row--total"><dt>Estimated total</dt>
        <dd>${amt(total)}</dd></div>
    </dl>
    <p class="quote__note">${ok
      ? 'Estimate only. We confirm the exact total before any payment.'
      : 'Choose an arrival and a departure date to see an estimate.'}</p>`;
  return { base, discount, fees, tax, total, nights: nights.length };
}
```

```css
.quote__list  { display: grid; gap: 0.35rem; }
.quote__row   { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 1rem; }
.quote__row dd {
  font-variant-numeric: tabular-nums;      /* every digit the same width */
  font-feature-settings: 'tnum' 1;
  min-inline-size: 9ch;                    /* ⟨reserve the widest total⟩ — no reflow as it changes */
  text-align: right;
}
.quote__row--total { border-block-start: 1px solid var(--rule); padding-block-start: 0.5rem;
                     font-weight: 600; }
```

Two things people get wrong and one that matters legally: money is computed in **integer cents** (`0.1 + 0.2 !== 0.3`, and a €0.01 discrepancy on an invoice is a support ticket); the **tax line is labelled** with its rate *and* whether it is added or included; and the panel says **"estimate"** until the server has confirmed — a number presented as final that later changes is the fastest way to lose a booking you already had.

---

## 9. Submit states — the part that actually breaks in production

Three rendered regions, one at a time, **focus moved to whichever is showing**. Never `alert()`. Never a silent 200.

```js
const REGIONS = { pending: 'state-pending', success: 'state-success', failure: 'state-failure' };
const $submit = document.getElementById('submit');
const $form   = document.getElementById('booking-form');

/* Take the validation UI over ONLY now that this script is confirmed running — which is why
   `novalidate` is never in the markup (§2, accessible-form-validation.md §1). A JS-off visitor
   keeps native bubbles and a hard block; the constraint attributes still validate either way. */
$form.noValidate = true;

function setState(kind, html) {
  for (const id of Object.values(REGIONS)) {
    const el = document.getElementById(id); el.hidden = true; el.innerHTML = '';
  }
  const el = document.getElementById(REGIONS[kind]);
  el.innerHTML = html; el.hidden = false;
  el.focus();                                   // tabindex="-1" — the user lands ON the outcome
  $submit.disabled = (kind === 'pending' || kind === 'success');
  $submit.setAttribute('aria-busy', String(kind === 'pending'));
}

$form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;

  // 1. RE-VALIDATE on submit — the data may be stale, the user may have typed into the natives.
  const err = state.start && state.end ? validateRange(state.start, state.end) : { message: 'Choose your dates.' };
  if (err) { setState('failure', `<h3>Check your dates</h3><p>${err.message}</p>`); return; }

  setState('pending', '<h3>Sending your request…</h3><p>One moment — do not refresh the page.</p>');

  let res, body = null;
  try {
    res  = await fetch(form.action, { method: 'POST', headers: { 'Accept': 'application/json' },
                                      body: new FormData(form) });
    body = await res.json().catch(() => null);
  } catch { res = null; }

  // 2. A 200 is NOT success. Check the payload. A silent 200 that renders nothing is the
  //    single most common production failure in small-business booking forms.
  if (!res || !res.ok || !body || body.ok !== true) {
    if (res && res.status === 409 && body?.conflicts) return handleConflict(body);
    setState('failure',
      `<h3>We could not send that</h3>
       <p>${body?.message ?? 'Something went wrong at our end. Your details are still here.'}</p>
       <p>Try again, or email <a href="mailto:⟨hello@example.com⟩">⟨hello@example.com⟩</a>.</p>`);
    return;                                     // ← submit re-enabled by setState; entries untouched
  }

  setState('success',
    `<h3>Request received</h3>
     <p>Reference <strong>${body.reference}</strong> for ${fmtDay(state.start)} to ${fmtDay(state.end)}.
        We reply within ⟨24 hours⟩ with confirmed availability and the exact total.</p>`);
});

/** 3. The race: someone took those dates while this user was deciding. */
function handleConflict(body) {
  Object.assign(DATA, body.availability ?? {});   // fresh truth from the server
  quoteKey = null;                                // rates may have moved — force a recompute
  const lost = body.conflicts.map(fmtDay).join(', ');
  state.end = null;                               // clear ONLY the impossible part…
  if (body.conflicts.includes(state.start)) state.start = null;
  syncNative(); clearInlineRangeError(); render();  // …name, email, guests are never touched
  setState('failure',
    `<h3>Those dates just went</h3>
     <p>${lost} ${body.conflicts.length > 1 ? 'were' : 'was'} booked while you were choosing.
        Everything else you entered is still here — pick new dates and send again.</p>
     <p><button type="button" class="btn btn--ghost" id="repick">Choose other dates</button></p>`);
  document.getElementById('repick')?.addEventListener('click', () => {
    const first = cellFor(state.focus) ?? cal.querySelector('.cal__day:not([aria-disabled])');
    first?.focus();
  });
}

/* BOOTSTRAP — the last statement in the script, and the only thing that runs on load.
   Everything above is declarations and listeners; nothing is rendered until this fires, and
   nothing may call render()/paint() earlier, because every `const` above it ($start, $end,
   $endErr, live…) is in its temporal dead zone until its own line has executed. */
render();
```

The recovery path is the whole point: the user loses the *dates*, not the form. Re-rendering the entire form on a conflict — wiping the email they just typed — converts a recoverable annoyance into an abandoned booking.

---

## 10. Mobile + reduced motion

```css
.cal__months { display: grid; gap: 1.5rem; }
@media (min-width: 48rem) { .cal__months { grid-template-columns: 1fr 1fr; gap: 2rem; } }

.cal__grid { inline-size: 100%; border-collapse: collapse; table-layout: fixed; }
.cal__day  { position: relative; text-align: center; padding: 0; cursor: pointer;
             block-size: 3rem; min-block-size: 44px; }        /* ⟨44px floor, both axes⟩ */
.cal__day[aria-disabled="true"] { cursor: not-allowed; opacity: 0.45;
             text-decoration: line-through; }                 /* visibly out, never hidden */
.cal__nav  { min-block-size: 44px; padding-inline: 0.9rem; }  /* labelled buttons, not 16px chevrons */
.cal__price { display: block; font-size: 0.6875rem; opacity: 0.7; font-variant-numeric: tabular-nums; }
@media (max-width: 24rem) { .cal__price { display: none; } }  /* price moves to the announcement only */

.cal__day:focus-visible { outline: 3px solid var(--focus); outline-offset: -3px; z-index: 1; }
.cal__day.is-in     { background: var(--range-bg); }
.cal__day.is-start,
.cal__day.is-end    { background: var(--range-ink); color: var(--range-on-ink); }
.cal__day.is-preview.is-in { background: var(--range-bg-soft); }

/* Motion is only ever the colour easing. Reduced motion keeps the STATE, drops the tween —
   the range still highlights, instantly. */
@media (prefers-reduced-motion: no-preference) {
  .cal__day { transition: background-color 140ms ease, color 140ms ease; }
}
@media (prefers-reduced-motion: reduce) { .cal__day { transition: none; } }

.vh { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
      clip-path: inset(50%); white-space: nowrap; border: 0; }
```

> **Define these tokens on `:root` before you copy any CSS in this recipe** — `--range-bg`, `--range-ink`, `--range-on-ink`, `--range-bg-soft` and `--focus` (§10), `--rule` (§8), `--error` (§2). They are the brief's palette, deliberately not defaulted here; undefined, `background: var(--range-bg)` resolves to nothing and the selected range — the headline feature — renders invisible. Check the two ink/bg pairs for contrast while you are there: the range fill sits under day numbers and prices.

Touch rules that are non-negotiable: **no hover-only affordance** — the range preview is gated behind `matchMedia('(hover: hover)')` and touch users get tap-start → tap-end with the committed range painted after each tap; **two months stacked**, not a horizontal carousel; **44px+** on every cell and both month buttons; month navigation is a labelled button, not a 16px chevron in a corner. At 375px the grid is `table-layout: fixed` at `inline-size: 100%`, so seven columns divide exactly and nothing overflows.

---

## 11. Gotchas (read before you ship)

- **`new Date('2026-08-04')` is UTC midnight; `new Date('2026-08-04T00:00')` is *local* midnight.** Mix the two and every calendar west of Greenwich renders off by one day — reproducibly wrong for users in the Americas and never on your machine. Build every civil date with `Date.UTC` and read only `getUTC*` (the `D` helpers in §1). The same trap kills `.toISOString()` on a locally-built date: it can hand back yesterday.
- **Half-open ranges, or you lose a bookable night per booking.** A stay `{from:'08-08', to:'08-15'}` occupies the *nights* 8→14; the 15th is free for the next arrival. Treat the departure day as booked and every changeover day in the year silently disappears from the calendar. Test the boundary explicitly: arriving on someone else's departure date must be allowed.
- **Money in floats will drift.** `0.1 + 0.2 !== 0.3`, and a 7-night stay with a 10% discount and 6% tax compounds the error into a visible cent. Compute in integer minor units end-to-end and format exactly once with `Intl.NumberFormat`. Also: `Math.round` the discount and the tax *separately* and in the same order as the server, or the two totals will differ by a cent and someone will screenshot it.
- **`disabled` on an unavailable day is silence.** A disabled cell (or a cell removed from the DOM) tells a keyboard or screen-reader user nothing — they experience a calendar that skips days for no reason. Use `aria-disabled="true"`, keep it reachable, and announce *why* ("closed for maintenance", "already booked", "minimum stay is 6 nights").
- **An `Intl` call with no `timeZone` uses the visitor's.** A tour at 10:00 in Lisbon renders as 05:00 for a New York visitor who then shows up five hours late — and it will never reproduce for you or the client, because you are both in the venue's zone. Pass `timeZone` explicitly on every single formatter, and print the zone on screen.
- **Re-rendering the grid destroys focus and destroys live regions.** `innerHTML = …` on month change drops the user's focus to `<body>` — always re-`focus()` the target cell afterwards (§4). The same re-render quietly breaks the **roving tabindex**: page to a month that does not contain the focused date and `s === state.focus` matches nothing, so no cell carries `tabindex="0"` and Tab skips the entire calendar — re-home the focus into the rendered range on every paint (`clampFocus()`, §4). And keep the `aria-live` node *outside* the re-rendered container; a live region that is replaced mid-announcement announces nothing.

---

## 12. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **One server-side source of truth** — every rule in `DATA` re-checked server-side inside the write transaction; the client's total is an *estimate*, the server's is the price; `today`/`now` are server-issued, never `new Date()` on the visitor's clock.
- [ ] **Works with zero JS** — the three native inputs plus submit produce a real enquiry on their own; no `novalidate` in the markup (it is set from the script, §9), so a JS-off visitor still gets native bubbles and a hard block; the calendar is *added* by `.js` and nothing correct is ever hidden by its absence (no `opacity:0`-restored-by-script anywhere, and no CSS `display` rule overriding a `hidden` attribute).
- [ ] **Real table, real headers** — `<table role="grid">` with `<caption>` and `<th scope="col">`, not divs; weekday names exposed in full to AT (visually-hidden long name), not as a bare `<abbr>`.
- [ ] **Full keyboard model verified by keyboard only** — arrows ±1/±7, PageUp/PageDown ±1 month (Shift ±1 year, clamped for short months), Home/End to week bounds, Enter/Space selects, Escape clears a pending range *and* the native inputs with it; roving tabindex leaves exactly one tab stop — page two months past the focused date, then Tab: a cell must still take focus; focus is restored after every re-render.
- [ ] **Unavailable ≠ invisible** — `aria-disabled` (grid) and visibly struck-out disabled options (slots); the announcement says *why*, not just "unavailable"; `aria-selected` tracks the range ends.
- [ ] **Live region outside the re-rendered grid**, `aria-live="polite"`, announcing the focused date's availability *and* price, and the committed range's nights + estimated total.
- [ ] **All five error cases have their own sentence** — crosses a blackout, below minimum stay, wrong changeover day, end before start, date in the past; each is a `RANGE_RULES` entry, not a nested `if`; text-field validation timing/announcement defers to `accessible-form-validation.md` and is not re-implemented.
- [ ] **Timezone stated on screen**, every `Intl` formatter passes `timeZone` explicitly, storage is UTC, wall-time → instant conversion happens server-side.
- [ ] **Totals: integer cents, `tabular-nums`, reserved digit width, every row always rendered** — flip between a 6-night and a 14-night range and watch the submit button: it must not move. Tax line labelled with rate and added/included. Panel says "estimate" until the server confirms. Hovering across the grid must not rebuild the totals subtree — profile a slow drag across a month and watch INP.
- [ ] **Three submit states are rendered regions with focus moved to them** — pending / success / failure; no `alert()`; success is verified from the response *body* (`ok === true`), never from a bare 200; failure re-enables submit and preserves every entry.
- [ ] **The taken-slot race is handled** — 409 refreshes availability, clears only the conflicting dates, keeps name/email/guests, focuses the failure region, offers a "choose other dates" path back into the grid.
- [ ] **Mobile** — two months stacked, 44px+ cells and month buttons with real labels, no hover-only affordance (`(hover: hover)`-gated preview, tap-tap on touch), no horizontal overflow at 375px.
- [ ] **Reduced-motion verified by flipping the OS flag** — the range highlight still appears, instantly; only the colour tween is dropped. No effect loses its *state*, only its animation.
- [ ] **No fabricated support claims** — any statement about `Intl`, Temporal, `role="grid"` behaviour or CSS support is confirmed on caniuse / webstatus.dev **at write time**, or written as "check current support"; no invented Baseline states (the only valid ones are Limited / Newly available / Widely available), no invented version numbers, dates, or bundle sizes.
- [ ] **Demo honesty** — if this ships inside a demo template: the footer carries the explicit fictional-demo marker, the sample rates and availability are obviously sample data, and no company registration, certification, award, press mention, or real person, phone number or address appears anywhere.
- [ ] **Then run the full `craft-and-performance.md` pre-ship checklist** — exactly one `<h1>` on the host page (the calendar heading is an `<h2>`), semantic landmarks, `:focus-visible`, LCP/INP, and the reduced-motion gate apply here too.
