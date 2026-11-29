# Recipe — Accessible Form Validation & Error-Recovery (native Constraint Validation + `:user-invalid`)

**What this builds:** one complete, copy-paste-runnable validation contract for a real form (booking / waitlist / contact / checkout) — validate **on blur, never per-keystroke**, driven by the browser's native Constraint Validation API and the `:user-invalid` pseudo-class; each field wired so an assistive-tech user hears the error the instant it's relevant (`aria-invalid` toggled, `aria-describedby` pointing at a message node, a single `role="alert"` live region for the *active* error); a submit-time **error summary** box of in-page anchor links that takes focus and jumps the user to the first bad field; correct input tokens (`autocomplete`, `inputmode`, `enterkeyhint`, `type`) so mobile keyboards and password managers behave; and a success + `aria-busy` "Sending…" state. It degrades to fully-working native HTML validation with **zero JS**. **When to use:** every template in this library ships a form, and forms are where clones most reliably fail keyboard and screen-reader users — this is the a11y *contract* those forms sit inside. Use it on any form with more than one required field, or any form whose failure blocks a conversion (a booking, a checkout, a waitlist).

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap selectors, names, copy, and field types for the brief.

> **Cross-links (read alongside):** this is the **behavioral / accessibility** layer. The **aesthetic** layer it sits under is `interaction-and-microcopy.md` § Tactile form feedback — the tactile focus states, the label-float, the error-message *tone and wording*, the success micro-animation. That file owns how the error *looks and reads*; this file owns *when it fires, what gets announced, and how focus recovers*. Build both: a beautiful field that traps a keyboard user is a failure, and a bulletproof field with a wall of red is a different failure. The focus-ring and `:focus-visible` requirements defer to `craft-and-performance.md`; the reduced-motion gate below is the same non-negotiable as everywhere else in the library. **Do not** re-implement the microcopy rules here — reference them.

---

## 1. The base case — native validation, zero JS (build this first)

The browser already validates. `required`, `type="email"`, `minlength`, `pattern`, `min`/`max` all produce real constraint checks and block submission with **no JavaScript at all**. Author the form so it is fully correct before a single line of JS runs — the JS below only *upgrades* the timing and the announcements.

```html
<form novalidate id="booking" action="/book" method="post" aria-describedby="form-status">
  <!-- novalidate turns OFF the browser's native error bubbles so WE own timing/announcement.
       The constraint attributes below STILL validate via the API — novalidate only
       suppresses the default UI + the automatic block, not the validity state.
       If your JS fails to load, REMOVE novalidate and the native bubbles are your fallback. -->
</form>
```

The load-bearing decision: `novalidate` disables the *native error UI* (the transient bubble that vanishes, is unstyleable, and announces inconsistently across screen readers) while `input.validity` / `form.checkValidity()` keep working. You take over presentation and timing; the browser keeps doing the actual checking. **No-JS fallback:** if JS never runs, a progressive-enhancement `<noscript>` or a server that re-renders errors covers it; the simplest honest fallback is to *not* set `novalidate` until JS confirms it loaded (`document.forms.booking.noValidate = true` in the same script that wires everything) — so a JS-off user gets native bubbles and a hard block, never a broken silent form.

---

## 2. One field, fully wired (the pattern you repeat per field)

Every validated field needs: the input, a **persistent** message node it always points at via `aria-describedby`, and the token discipline (§4). The message node exists in the DOM from the start (empty), so `aria-describedby` never dangles.

```html
<div class="field">
  <label for="email">Email</label>
  <input
    id="email" name="email" type="email"
    autocomplete="email" inputmode="email" enterkeyhint="next"
    required
    aria-describedby="email-error"
  />
  <!-- Persistent, initially empty, but ALREADY carries role=alert so the live region
       exists before any text lands in it — the announcement fires reliably when
       showError() sets textContent (§3). -->
  <p class="field__error" id="email-error" role="alert" hidden></p>
</div>
```

```css
/* :user-invalid is the whole trick: it matches ONLY after the user has interacted with
   the field AND left it invalid — NOT on page load, NOT mid-typing the first char.
   This is native "validate on blur" with zero JS. (Chromium 119+, Safari 16.5+, Firefox
   88+ — Baseline; confirm on caniuse at write time.) */
.field input:user-invalid {
  border-color: var(--error, #d92d20);      /* ⟨use a token, not this literal — see anti-slop.md⟩ */
}
.field input:user-valid {
  border-color: var(--success, #067647);    /* optional: quiet confirmation, not a green flood */
}
/* The focus ring must survive the error color — never trade one for the other. */
.field input:focus-visible {
  outline: 2px solid var(--focus, currentColor);
  outline-offset: 2px;
}
.field__error[hidden] { display: none; }
.field__error {
  color: var(--error, #d92d20);
  /* Pair the color with a non-color signal — an icon or the word — for color-blind users
     (WCAG 1.4.1: never encode meaning in color alone). */
}
```

`:user-invalid` (and its partner `:user-valid`) is what makes "validate on blur, not per-keystroke" a CSS default rather than a JS timing dance. The browser only applies it once the field has been *touched and blurred* in an invalid state, so the user is never scolded while still typing.

---

## 3. The JS layer — announce on blur, revalidate on input, never announce per-keystroke

The rule that separates accessible from hostile: **validate (announce) on `blur`; once a field is already showing an error, re-check on `input` so the error *clears* as they fix it — but do not raise a *new* error on `input`.** A field that turns red on the first keystroke of a fresh email is the single most common SR/keyboard failure in cloned forms.

```js
const form = document.getElementById('booking');
form.noValidate = true;   // take over ONLY now that JS is confirmed running (§1)

const fields = form.querySelectorAll('input, select, textarea');

// Per-field messages keyed off the native validity state — your words, not the browser's.
// (Tone/wording rules live in interaction-and-microcopy.md § Tactile form feedback.)
function messageFor(el) {
  const v = el.validity;
  if (v.valid) return '';
  if (v.valueMissing)  return el.dataset.errRequired ?? 'This field is required.';
  if (v.typeMismatch)  return el.dataset.errType     ?? 'Check the format and try again.';
  if (v.tooShort)      return `Use at least ${el.minLength} characters.`;
  if (v.patternMismatch) return el.dataset.errPattern ?? 'That doesn’t look right yet.';
  return 'Please fix this field.';
}

function showError(el) {
  const msg = document.getElementById(el.getAttribute('aria-describedby'));
  const text = messageFor(el);
  if (text) {
    // The element ALREADY has role=alert from the markup (§2) — an assertive live region
    // announces most reliably when it carries the role first and its text THEN changes.
    // So we only set the text; the live region is already listening.
    msg.textContent = text;
    msg.hidden = false;
    el.setAttribute('aria-invalid', 'true');
  } else {
    clearError(el);
  }
}
function clearError(el) {
  const msg = document.getElementById(el.getAttribute('aria-describedby'));
  msg.textContent = '';                       // emptying it stops any further announcement
  msg.hidden = true;
  el.removeAttribute('aria-invalid');
}

fields.forEach((el) => {
  // Announce on blur — this is the "validate on blur" contract.
  el.addEventListener('blur', () => showError(el));
  // Re-check on input ONLY to clear an error the user is fixing. Never raises a NEW one.
  el.addEventListener('input', () => {
    if (el.getAttribute('aria-invalid') === 'true') {
      if (el.checkValidity()) clearError(el);   // recovered → drop it immediately
      else showError(el);                        // still bad → update text, no fresh scold
    }
  });
});
```

**Why `role="alert"` sits in the markup from the start:** `role="alert"` is an assertive live region — the SR reads it the moment its content changes. Assistive tech announces *most reliably* when the element **already carries** the live role and its text then changes; toggling the role on at the same instant you inject text is racier and some SR/browser pairs miss it. So each field message ships with `role="alert"` already on it (§2) and `showError()` merely writes the text into that already-live node; `clearError()` empties it, which stops any further announcement without touching the role. This is safe here because the *submit* burst is funneled through one summary (§5) rather than firing every field's live region at once — so a per-field always-live region doesn't stack into overlapping announcements. One error, one announcement.

---

## 4. Token discipline — the attributes that make mobile + password managers behave

These are net-new leverage most clones skip entirely. Wrong tokens = wrong on-screen keyboard, no autofill, a password manager that can't map the field.

| Field | `type` | `autocomplete` | `inputmode` | `enterkeyhint` |
|---|---|---|---|---|
| Email | `email` | `email` | `email` | `next` |
| Phone | `tel` | `tel` | `tel` | `next` |
| Name | `text` | `name` (or `given-name`/`family-name`) | — | `next` |
| One-time code | `text` | `one-time-code` | `numeric` | `done` |
| Postal code | `text` | `postal-code` | `numeric` | `next` |
| Card number | `text` | `cc-number` | `numeric` | `next` |
| Message / notes | (textarea) | — | `text` | `enter` |
| Last field before submit | — | — | — | `send` / `done` |

- **`type` drives real validation + the right keyboard.** `type="email"` gives `validity.typeMismatch` and an @-key keyboard for free. Use `type="tel"`/`inputmode="numeric"` for numeric entry — but do **not** use `type="number"` for phone/card/postal (it strips leading zeros, allows `e`/`+`, and shows spinners). `type="text" + inputmode="numeric"` is the correct pair for digit strings that aren't quantities.
- **`autocomplete` is what lets a password manager fill the field** — and correct values (`cc-number`, `one-time-code`, `postal-code`) matter as much as the field type. Never `autocomplete="off"` on a normal field; it fights the password manager the visitor already trusts. Credentials and card numbers belong in that manager — never hardcoded in your markup, and never handled in plain text.
- **`inputmode`** picks the on-screen keyboard without changing validation. **`enterkeyhint`** labels the phone keyboard's Enter key (`next` moves fields, `send`/`done` submits) — small, high-signal, almost always missing in clones.

---

## 5. Submit-time error SUMMARY — the recovery mechanism (this is the highest-leverage part)

On submit, do **not** dump a wall of red and leave the user to find the problems. Build a **summary box**: a heading + a list of in-page anchor links, one per invalid field, each linking to that field's `id`. Move focus **to the summary** so the SR reads "N problems" and the keyboard user is one Tab/Enter from the first bad field. This is the GOV.UK-pattern error contract and it is what makes a 12-field checkout recoverable.

```html
<!-- Lives at the TOP of the form, empty until submit finds errors. -->
<div class="error-summary" id="error-summary" tabindex="-1" role="alert" hidden>
  <h2 class="error-summary__title">⟨There is a problem⟩</h2>
  <ul class="error-summary__list" id="error-summary-list"></ul>
</div>
```

```js
form.addEventListener('submit', (e) => {
  const summary = document.getElementById('error-summary');
  const list = document.getElementById('error-summary-list');
  const invalid = [...fields].filter((el) => !el.checkValidity());

  if (invalid.length) {
    e.preventDefault();
    // Surface every field's error inline too (so the field itself shows it once focused).
    invalid.forEach(showError);
    // Build anchor links → each jumps to and focuses the field.
    list.innerHTML = invalid.map((el) => {
      const label = form.querySelector(`label[for="${el.id}"]`)?.textContent ?? el.name;
      return `<li><a href="#${el.id}">${messageFor(el)} — ${label}</a></li>`;
    }).join('');
    summary.hidden = false;
    summary.focus();                 // move focus to the summary → SR reads the whole list
    return;
  }

  // Valid → submit state (§6). If you POST via fetch, e.preventDefault() here and send.
  summary.hidden = true;
  setSending(true);
});

// Anchor links focus the field, not just scroll to it — recovery must land ON the input.
document.getElementById('error-summary-list').addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  e.preventDefault();
  const el = document.querySelector(a.getAttribute('href'));
  el?.focus();                       // focus (not scrollIntoView alone) so typing resumes here
});
```

Three properties make this work and are each a common miss:
- **`tabindex="-1"` on the summary** so it can *receive* focus programmatically (it's not natively focusable) without joining the Tab order.
- **`summary.focus()`** — moving focus is what triggers the announcement and puts the keyboard user at the top of the recovery flow. Scrolling alone leaves focus stranded at the submit button.
- **The links `.focus()` the field, not just scroll to it** — a link that only scrolls dumps a keyboard user next to the field but not *in* it. Focus lands the caret so they can type immediately.

---

## 6. Success + the `aria-busy` "Sending…" state

The gap between click and confirmation is where users double-submit or assume failure. Announce the in-flight state and the outcome; disable the button so it can't fire twice.

```js
function setSending(on) {
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = on;
  btn.setAttribute('aria-busy', String(on));       // SR: "busy" while true
  btn.textContent = on ? '⟨Sending…⟩' : '⟨Book now⟩';
}

// After a successful fetch POST:
async function onSuccess() {
  setSending(false);
  const status = document.getElementById('form-status');   // the polite live region below
  status.textContent = '⟨Booking confirmed — check your email.⟩';
  form.reset();
}
```

```html
<!-- ONE persistent polite live region for non-urgent status (success, "saving…").
     Separate from the assertive error summary (§5). Keep exactly one of each — a page
     littered with live regions produces overlapping, unpredictable announcements. -->
<p id="form-status" role="status" aria-live="polite" class="visually-hidden-until-filled"></p>
```

```css
/* The success checkmark DRAW is decorative — gate it. */
.success-check path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 400ms ease forwards;
}
@keyframes draw { to { stroke-dashoffset: 0; } }

@media (prefers-reduced-motion: reduce) {
  .success-check path {
    animation: none;
    stroke-dashoffset: 0;          /* checkmark appears INSTANTLY, fully drawn — never absent */
  }
}
```

Reduced motion drops the *draw*, never the *confirmation*: the checkmark still appears (instantly, complete) and the `role="status"` text still announces. Reduced motion means less movement, not less feedback — the same rule as `view-transitions-mpa.md` §5 and the horizontal-scroll recipe §5.

---

## 7. Gotchas (each is a real, common clone failure)

- **Do not validate on every `input` event.** Announcing an error on the first keystroke of a not-yet-finished email (`j`, `ja`, `jan…`) is the top SR/keyboard complaint. Announce on **`blur`**; on `input`, only *clear* an error the user is actively fixing (§3). `:user-invalid` gives you the CSS half of this for free — don't re-introduce eager validation in JS and undo it.
- **Do not dump a wall of red on submit with no recovery path.** Twelve simultaneous `role="alert"` fields fire twelve overlapping announcements and leave focus stranded on the button. Funnel the submit burst through the **one** summary box (§5), move focus to it, and let anchor links carry the user to each field. Inline errors still render, but the *announcement* is the summary.
- **One persistent live region of each politeness, no more.** A `role="alert"` (assertive) for errors and a `role="status"` (polite) for success — that's it. Field messages carry `role="alert"` from the markup (so the region is live before text lands — §3) and simply empty when cleared. This works only because the submit burst is routed through the single summary (§5): don't *also* fire every field's live region at once, or the announcements collide and stutter — SRs can't queue an unbounded burst coherently.
- **`novalidate` disables the native UI, not the validation.** People assume `novalidate` turns validation *off* — it only suppresses the browser's error bubbles and auto-block. `el.validity` / `form.checkValidity()` still work, which is the whole point: you keep the checking, replace the presentation. Corollary: set `noValidate` from JS (§1) so a JS-off user still gets native bubbles as the honest fallback rather than a silent no-op form.
- **`type="number"` is wrong for phone / card / postal / OTP.** It strips leading zeros, permits `e`/`+`/`-`, and adds spinners. Use `type="text"` + `inputmode="numeric"` (+ the right `autocomplete`) for digit *strings*; reserve `type="number"` for actual quantities you'd do math on.
- **Anchor links must `.focus()`, not just scroll.** A summary link that only jumps the scroll position leaves a keyboard/SR user beside the field but not in it. Call `el.focus()` so the caret lands and typing resumes immediately (§5).

---

## 8. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Validate on blur, not per-keystroke** — errors announce on `blur`; `input` only *clears* an already-shown error, never raises a fresh one; `:user-invalid`/`:user-valid` carry the CSS half.
- [ ] **Every field wired** — `aria-describedby` → a persistent (initially empty) message node that already carries `role="alert"` in the markup; `aria-invalid` toggled true/false in step with the visible error; `showError()` only writes text into the already-live node.
- [ ] **Exactly one live region of each type** — one assertive error summary, one polite `role="status"`; no scattered permanent live regions.
- [ ] **Submit builds an error summary** — anchor-link list, `tabindex="-1"`, `summary.focus()` on submit; links `.focus()` the target field (not scroll-only); focus never stranded on the button.
- [ ] **Token discipline** — correct `type`, `autocomplete`, `inputmode`, `enterkeyhint` per field (§4); no `type="number"` for phone/card/postal/OTP; no `autocomplete="off"` on normal fields.
- [ ] **`novalidate` set from JS** so a JS-off user falls back to native bubbles + hard block; the form is fully correct with zero JS.
- [ ] **Success + `aria-busy`** — button disabled + `aria-busy` while sending; outcome announced via the polite region; no double-submit.
- [ ] **Reduced-motion verified** — flip the OS flag live: the checkmark appears *instantly and complete*, the announcement still fires; only the draw/movement is dropped.
- [ ] **Focus ring survives the error state** — `:focus-visible` ring not traded for the error border; color paired with a non-color signal (icon/word) for WCAG 1.4.1.
- [ ] **No fabricated support numbers** — `:user-invalid` / `:user-valid` support confirmed on caniuse / MDN Baseline at write time (broadly Baseline as of 2026; verify).
- [ ] **Aesthetic layer applied separately** — tone, wording, label-float, and tactile feedback come from `interaction-and-microcopy.md` § Tactile form feedback; this recipe is the behavior it sits under. Then run the full `craft-and-performance.md` pre-ship checklist.
