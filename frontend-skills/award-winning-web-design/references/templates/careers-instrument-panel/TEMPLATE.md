# Template — In-house careers index + one role detail · "Instrument panel"

**Files (2 HTML, both independently self-contained):**

| file | role | size | opens on its own? |
|---|---|---|---|
| **`index.html`** | **ENTRY POINT — the careers index.** The filterable list of six real, linked roles, including one archived row. | 55,062 B | yes |
| `role-field-service-engineer.html` | The role detail. **The only page that carries `JobPosting` JSON-LD and the expiry lifecycle.** | 54,786 B | yes |

Verify sizes with `wc -c references/templates/careers-instrument-panel/*.html`; verify the folder holds no third file with `ls`.

**Both files are independently self-contained.** All CSS and JS inline in each, vanilla JS, zero CDN JS, zero external images (12 inline SVGs total — 9 in `index.html` at 2,285 B, 3 in the detail page at 540 B — plus a data-URI favicon), zero build step. The only external subresource in either file is the Google Fonts stylesheet `<link>` — three external `<link>`s per file in total, that stylesheet plus two `preconnect` hints to the same two Google hosts, and nothing else (`grep -n 'https\?://' *.html` returns only those three per file, the `schema.org` context and the `.example` demo URLs). The font has a real system fallback stack. **Nothing is shared between the two files** — the token block, the reset, the badge CSS, the focus ring and the three date functions are all duplicated on purpose. If you factor them into a shared stylesheet you have broken the contract this template is filed under. The two link to each other with plain relative hrefs.

**The navigation contract:** `index.html` → `role-field-service-engineer.html` → back. The detail page is an inner page and **self-locates**: a breadcrumb (`Carrowmore Calibration Instruments / Careers / Field Service Engineer`), a header wordmark linking to `index.html`, a `← All open roles` link closing the masthead, and two more links back from the archived block. **The parent it assumes is `index.html` in the same folder.**

**Why two files and not one.** The mechanism this template exists to demonstrate is *a job at a real, indexable, shareable URL with an expiry*. In one file the index's rows are a dead end, and the only single-file alternative — a modal or an accordion — is precisely the anti-pattern being refused: a listing that cannot be linked to, indexed, shared, or expired. **Cap of two: do not add a second role page.** One detail proves the contract; a second is padding.

**Vertical:** in-house careers page for a mid-size EU scientific-instruments manufacturer. One employer, not a job board. Demo brand: **"Carrowmore Calibration Instruments"** — fictional, and deliberately a weak descriptive mark (see *Brand*, and read it before you reuse the name).

---

## Aesthetic direction

**"Instrument panel"** — a house direction, and **not one of the 24 in `../../aesthetic-directions.md`**. Do not force a number onto it.

Calibrated, tabular, measured. Figures and dates are presented like readings off a panel: `tabular-nums` on every number, every date a `<time datetime>` (18 of them in `index.html`, 9 in the detail page), generous leading at `1.72`, and **zero persuasion typography** — no oversized display face, no marketing gradient, no card elevation, no scroll choreography, no count-up, no entrance reveal, no hero at viewport height. The page is a reading strip, not a pitch.

It **borrows exactly two things from `../../aesthetic-directions.md` §11 Swiss Grid Systematic**, both quoted verbatim from that row: its Vibe line's "flush-left rationality", and two items out of its Signature element line, "index numbers (`01 / 02 / 03`), tabular figures" — which is what the section folios and the `tabular-nums` are. It takes neither the exposed 12-column grid nor the signal red, and §11's Type line ("One family, weight + size contrast only") is *not* borrowed: this template pairs a sans with a mono. §11's own signature is "the grid itself, exposed"; this template does not expose one, which is why it is filed as a house direction rather than under that row.

**Explicitly NOT:**

- **`../staffing-jobboard-split` — the counterpart, and the closest thing in the library.** Same subject matter, opposite structure. Measured in that file on its **section markup**, not a class name: **9 listings** (`grep -c '<article class="job'` → 9, and `grep -o '<article' | wc -l` → 21 in the whole file, so the listings are `<article>`s inside the page rather than pages of their own), **0** `application/ld+json` blocks, **0** occurrences of `validThrough` or `datePosted`, and **13** `href="#contact"` — i.e. its listings are rendered inline and link to an on-page anchor. They cannot be indexed, shared, or expired. It is also an *agency* serving two audiences with a palette-inverting switch. **This template is one employer, every role at a real detail URL, with a machine-readable posting and a date that kills it.** If your build grows an audience switch or an inline-only listing grid, it has become its counterpart — start again.
- `../payroll-pricing-ledger` — the other multi-file, hairline, tabular template. That one is *arithmetic on paper* (a slider recomputing three tiers, warm off-white). This is *dates and states* on a **cool** ground, with no arithmetic anywhere and a lifecycle instead.
- `../dataplatform-trust-centre-audit` — the other "one accent carries state only" page. That one's states are compliance facts in a document library; these are legal-ish employment facts with an expiry.
- the vertical's own default, refused line by line: a stock photo of diverse people laughing at a laptop, "join our journey", a values grid of six adjectives, an inline listing that opens a modal, no pay range, no closing date, and a posting that sits at the same URL for three years after the role was filled.

**Mechanisms stolen:** the state-as-word-plus-shape discipline of `../dataplatform-trust-centre-audit` (each state is a hue in a distinct shape *plus* a word, so it reads in greyscale and under forced-colors); the sticky hairline header and folio system of `../logistics-case-study-evidence`; the no-JS gate from `../../svg-plates.md` §5.3, whose own wording is "in `<head>`, before the stylesheet: the no-JS gate (NEVER hide content without it)" — here it hides an inert *control* and never content. (`index.html`'s head comment quotes the first half of that line verbatim; this paragraph quotes the whole of it. Reproduce with `grep -n 'no-JS gate' ../../svg-plates.md`.)

---

## Signature move — ONE date, three consumers

A single attribute, `data-valid-through="2026-09-12"`, on `<article class="posting">`. Nothing else on either page is allowed to hold a closing date independently.

1. **The visible line and the countdown.** The rail prints `<time datetime="2026-09-12">12 September 2026</time>`, and the script writes `closes in N days` / `closes tomorrow` / `closes today` into an adjacent chip. **`N` is computed from the two endpoints — the attribute and the reader's own clock — and appears nowhere in the markup**, so it cannot rot.
2. **The automatic archived rendering.** Past the date, the page swaps to "This role is closed", the `<h2>` is rewritten, `<title>` is prefixed, and **the apply control is removed from the document** rather than left as a dead button.
3. **The JSON-LD `validThrough`.** Static, and byte-identical to the attribute. A **drift check** parses the JSON-LD at load and `console.warn`s if `validThrough` or `datePosted` has drifted from the page. It never repairs the JSON-LD — a silent repair would hide the bug from the person who has to fix it and would still leave a non-JS crawler reading the stale value.

The index derives its Open / Closing soon / Closed badges from the **same attribute on each row**, using the **same three functions**, so index and detail cannot disagree. Past its date a row is tombstoned there too: its `<a>` is replaced by a `<span>`, its `<dt>` changes from "Applications close" to "Applications closed", and a `.tomb` note is appended.

### Executed, not asserted

Everything in the three points above was **run**, not read — both files loaded in a DOM with a frozen clock, and the results below are the observed output, not the intent:

| Simulated date | What the detail page actually did |
|---|---|
| **2026-07-28** (build date) | chip `closes in 46 days`, `data-tone="open"`, badge **Open**, `#archived` still `hidden`, `#apply-control` present, no console warnings |
| **2026-09-01** | chip `closes in 11 days`, `data-tone="soon"`, badge **Closing soon** |
| **2026-09-11 / -12** | `closes tomorrow` / `closes today`; on the closing day itself the badge is **Closing soon** and the apply control is **still there** — the last day is inclusive |
| **2026-09-13** | `#apply-control` **removed from the document** (`getElementById` → `null`, and zero `[disabled]` elements anywhere), `#archived` revealed, `#h-apply` rewritten to "This role is closed", `document.title` prefixed `Closed — `, chip emptied, badge **Closed** |

- **The drift check was made to fire.** Editing only the JSON-LD `validThrough` to `2026-10-01` produced `JobPosting drift: JSON-LD validThrough is 2026-10-01 but the page says 2026-09-12. Fix the JSON-LD.`; the same for `datePosted`; and with both in sync it emitted **nothing**. After the warning, the JSON-LD still read `2026-10-01` — **confirming it never repairs**.
- **The refusal path was made to fire.** Setting `data-valid-through="2026-02-31"` (a real-looking date that does not exist) left the countdown empty, the badge on its authored **Open**, `#archived` hidden, the apply control present, and **no** `data-state` written — with one console warning naming the bad value. Nothing defaulted to open *or* closed.
- **Index and detail agree.** On the build date the six rows read `Open · Closing soon · Open · Open · Open · Closed`; run in 2027 all six read **Closed**, all six are tombstoned and **no row still carries a link** — which is the "cloning this in 2027 renders every row Closed" line in swap point 1, measured rather than predicted.
- **The filter hides rows with the `hidden` *attribute*, not a class.** `hidden`'s `display:none` comes from the UA sheet at the lowest possible weight, so a single author `display` on `.role` would out-specify it and leave "hidden" rows on screen. Both files therefore ship `[hidden]{ display:none !important; }` as an author rule, and neither declares `display` on `.role`, `.roles` or `.archived`. A filtered URL was loaded cold (`?dept=field-service&work=hybrid`) and reproduced the filtered view with the right chips re-pressed; a selection matching nothing printed `Showing 0 of 6 roles. Clear a filter to see the rest.`

**Why this is not cosmetic.** Google's *Job posting (`JobPosting`) structured data for Job Search* documentation states, verbatim, under its **"Remove a job posting"** heading: "Jobs that are no longer open for applications must be expired in one of the following ways" and "**Failure to take timely action on expired jobs may result in a manual action.**" Those two sentences are the whole of what is quoted from that heading, because they are the whole of what was verified there.

**On the scope of that action — say only what the two pages say.** Both sentences below were fetched and matched verbatim; nothing is paraphrased, extended or inferred. **The bold inside the quotes is emphasis added here — the words are Google's, unaltered:**

- **The same JobPosting page**, on policy violations: "If we find content that violates these policies, we'll respond appropriately, which may include taking manual action and **removing the job posting(s) from the job search experience on Google**."
- **`developers.google.com/search/docs/appearance/structured-data/sd-policies`, "General structured data guidelines"**: "A structured data manual action means that **a page** loses eligibility for appearance as a rich result; **it doesn't affect how the page ranks** in Google web search."

**Neither page states a site-wide or domain-wide consequence, so this template does not claim one — not in prose and not in the HTML.** The strongest thing either source supports is: the offending posting(s) can be dropped from the job search experience, and the page loses rich-result eligibility without losing web ranking. Do not write "one stale posting can cost you the whole site" and attribute it to Google. Google's separate **Manual Actions report** documentation is the page that discusses how broadly an action's affected-pages pattern can reach; read the current version of it before you put any scope claim in front of a client, and quote it directly if you do.

**And the scope argument is not the reason to build the lifecycle anyway.** The reason is on the human side of the page: a posting that says "apply by 12 September" in November is a false statement to a candidate who spends an evening on an application nobody will read. That failure needs no search-engine penalty to be worth preventing.

### The three legal ways to close a role

Pick one and actually do it. The client-side swap in this template is a courtesy to a *human* reader and is **not** one of them.

1. **`validThrough` in the past.** What this template ships: the static JSON-LD expires itself with no code running. Cheapest, and the reason the attribute and the JSON-LD must never drift.
2. **404 or 410 on the URL.** Remove the page entirely. Costs you the shareable URL and every inbound link.
3. **Strip the `<script type="application/ld+json">` block.** Keep the page as a human-readable record, remove the machine-readable claim.

### Copy-paste: the archived-state block

Already in `role-field-service-engineer.html`, `hidden` until the script reveals it.

> **These blocks were diffed against the shipped file, not retyped from memory.** Every CSS declaration in the three `css` fences below parses and is **identical — selector, property and value — to a declaration in `role-field-service-engineer.html`'s stylesheet** (38 declarations checked with a real CSS parser; the badge block is additionally identical in `index.html`, which is what "duplicated on purpose" means). The fences depart from the file in these **declared** ways: `.closes-in{ … }` drops five typographic declarations; the JSON-LD `description` is shown as `"<p>…</p>…"` rather than its 4,292 characters, and the JSON-LD fence also omits `jobBenefits` (11 keys shown of 12); the `js` fence is the shipped closed-branch with one explanatory comment added, and additionally omits `posting.setAttribute("data-state","closed")` and reflows one `if` onto a single line; the archived-block HTML is the file's markup **re-indented for this document** — equal after whitespace collapse, not byte-for-byte. Read the file for anything you intend to rely on.

```html
<div class="archived" id="archived" hidden>
  <h3>This role is closed</h3>
  <p class="note">Applications for Field Service Engineer closed on
    <time datetime="2026-09-12">12 September 2026</time> and are no longer being
    accepted. Nothing sent after that date will be read, so we have removed the
    apply control rather than leave it working.</p>
  <p class="note" style="margin-top:.8rem"><a href="index.html#roles">See all open roles</a> &middot;
    <a href="mailto:jobs@carrowmore-instruments.example?subject=Similar%20role%20to%20FSE-2026-04">Ask to hear about the next one like this</a></p>
</div>
```

```css
.archived{ border:1px dashed var(--ink-3); background:var(--paper-2);
           padding:clamp(1rem,2.6vw,1.6rem); margin-top:1.3rem; max-width:78ch; }
```

```js
if(st.state === "closed"){
  var ctl = document.getElementById("apply-control");
  if(ctl && ctl.parentNode) ctl.parentNode.removeChild(ctl);   /* removed, not disabled */
  var arch = document.getElementById("archived");
  if(arch) arch.hidden = false;
  var h = document.getElementById("h-apply");
  if(h) h.textContent = "This role is closed";
  if(document.title.indexOf("Closed") !== 0){ document.title = "Closed — " + document.title; }
}
```

### Copy-paste: the JSON-LD, and the four rules that get broken

No recipe in `../../recipes/` owns structured data, so the block lives here.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "JobPosting",
  "title": "Field Service Engineer",
  "identifier": { "@type": "PropertyValue", "name": "Carrowmore Calibration Instruments", "value": "FSE-2026-04" },
  "datePosted": "2026-07-13",
  "validThrough": "2026-09-12",
  "employmentType": "FULL_TIME",
  "hiringOrganization": { "@type": "Organization", "name": "Carrowmore Calibration Instruments",
                          "sameAs": "https://www.carrowmore-instruments.example/" },
  "jobLocation": { "@type": "Place", "address": { "@type": "PostalAddress",
      "streetAddress": "Unit 4, Marina Commercial Park", "addressLocality": "Cork",
      "addressRegion": "County Cork", "postalCode": "T12 XX00", "addressCountry": "IE" } },
  "baseSalary": { "@type": "MonetaryAmount", "currency": "EUR",
      "value": { "@type": "QuantitativeValue", "minValue": 48000, "maxValue": 58000, "unitText": "YEAR" } },
  "description": "<p>…</p><h3>Responsibilities</h3><ul>…</ul><h3>Requirements</h3><ul>…</ul>"
}
</script>
```

1. **`title` is the job title and nothing else.** Google: "This property must be the title of the job only. Don't include job codes, addresses, dates, salaries, or company names in the `title` property." **The visible `<h1>` obeys the same rule**, so the two cannot diverge. Everything the heading is missing — location, employment type, dates, reference code, pay — is in the meta rail directly beneath it.
2. **`description` must repeat the responsibilities and the requirements.** It is the field Google actually reads: "The `description` must be a complete representation of the job, including job responsibilities, qualifications, skills, working hours, education requirements, and experience requirements." A one-line summary here is the standard mistake. The shipped `description` is **4,292 characters** (`JSON.parse` the block and read `description.length`) and **restates — not copies —** sections 01, 02 and 03, plus the interview process from 04 and the pay figures. It is deliberately **not** verbatim, and the whole diff is this: em dashes become hyphens; "Nobody chases you for this." is dropped from the last responsibility bullet; section 03's lede and closing note are reworded (the closing note gains "Education requirement: none. Experience requirement: three years in field instrument service.", which is what Google's `description` guidance asks for and what the two lists above already say); and one sentence is **added** to the third paragraph — "Full-time, permanent, 37-hour week, hybrid, with customer sites three days a week." — every fact of which is printed in the meta rail at the top of the same page (`Full-time, permanent` / `37-hour week` / `Cork, Ireland · Hybrid` / `Customer sites 3 days a week`). **The claim that holds without qualification is the one that matters: there is nothing in the `description` that a reader of the page cannot see.** If you edit either the sections or the `description`, re-diff them — the drift check watches the dates, not the prose.
3. **`baseSalary` needs all three of currency, value, and `unitText`.** `unitText` is case-sensitive and must be one of `HOUR` `DAY` `WEEK` `MONTH` `YEAR`.
4. **A fully-remote role needs BOTH `jobLocationType` and `applicantLocationRequirements`.** One without the other is the standard mistake. This role is *hybrid*, so it ships a real `jobLocation` and neither of these. The Technical Documentation Writer on the index is the remote one; its page would add:

```json
  "jobLocationType": "TELECOMMUTE",
  "applicantLocationRequirements": [
    { "@type": "Country", "name": "IE" },
    { "@type": "Country", "name": "RO" },
    { "@type": "Country", "name": "NL" }
  ]
```

Google's requirement: `applicantLocationRequirements` specifies the geographic locations in which employees may be located for work-from-home jobs, and "**At least one country is required.**"

Google's five required properties are `datePosted`, `description`, `hiringOrganization`, `jobLocation`, `title`. All five are present. Re-check the whole spec at write time — structured-data requirements change.

---

## Pay range is the DEFAULT, not an option

The pay range is on the page, in a `<dl>` with a 2px ink border, above the fold on most screens — not in a tooltip, not behind a click, not only inside the JSON-LD. **Directive (EU) 2023/970 (the Pay Transparency Directive) had to be transposed by member states by 7 June 2026**, and requires employers to give an initial pay level or range to candidates up front — in the vacancy notice or before the first interview.

Two honest caveats, because this is a legal-adjacent claim and a template must not overstate one:

- **Transposition is uneven.** As of mid-2026 a number of member states, including several large economies, had not yet brought implementing law into force. The obligation on *you* therefore depends on your member state, on the date, and on advice this template cannot give. **Check your own jurisdiction; do not treat this paragraph as compliance.**
- **The template's position does not depend on the law anyway.** A range a candidate has to ask for is a range you are hiding, and hiding it costs you the applications of everyone who cannot afford to spend four stages finding out.

The page also names *where in the range* it is offering and when it says so — which is the part candidates actually care about and the part a range alone does not answer.

---

## Brand (read before you reuse the name)

The brief for this build proposed **"Northfield Precision Instruments"**. It was **web-verified and rejected on a hard collision**: `Northfield Precision Instrument Corp.` is a live US manufacturer, trading at `northfield.com`, established 1952, in Island Park NY — precision air, diaphragm and collet chucks — with a LinkedIn page, an IMTS 2026 exhibitor listing and an OTC ticker. The exact string, in the instruments trade. Rejected outright.

The next candidate, **"Lowfield Calibration Instruments"**, cleared the web (searches for *Lowfield* + metrology / calibration / instruments returned no company of that name) but was **rejected on an in-library collision**: `../staffing-jobboard-split` — the template this one is the declared counterpart to, in the same subject matter — already demos **"Lowfield Trades Recruitment"**. Two hiring templates branded *Lowfield* would read as one company and destroy the contrast the pair exists for.

The shipped name, **"Carrowmore Calibration Instruments"**, is a **place plus its category** — *Carrowmore* is a common Irish townland name, *calibration instruments* is the trade term. Searches for the exact string, and for *Carrowmore* with *metrology*, *instruments*, *calibration* and *Ireland*, returned no company of that name (only unrelated Irish calibration firms: CalMet, Howard Instrumentation, Hanley, Complete Calibrations). `grep -rli carrowmore references/templates/` returns only this folder. It is chosen to be **weak on purpose** — many possible concurrent users, no single owner — which is the opposite of a coined compound.

**Do the same check yourself before shipping any name, demo or real:** search the exact string with its industry words, check a trademark register, grep the library you are cloning from, prefer descriptive over coined, and never a real company's name.

---

## Honesty gates (structural, do not remove)

1. **Fictional-demo marker in the footer of BOTH pages**, stating that the company, every role, salary, benefit, date, headcount, address and named person is invented.
2. **`<span class="sample">` markers — five of them** (`grep -c 'class="sample"' *.html` → `index.html:3`, `role-…:2`): the index masthead folio, the index roles folio and the index benefits folio; the detail page's masthead folio and its benefits folio.
3. **No registration, accreditation, certification, award, press mention or client is asserted anywhere**, and both footers say so explicitly. **ISO/IEC 17025 appears three times, all three in `role-field-service-engineer.html`** (`grep -c 17025 *.html` → `index.html:0`, `role-…:3`): a *nice-to-have* requirement bullet, the footer honesty note that says the company does not hold it, and the JSON-LD `description`, which restates that same bullet. **None of the three asserts the company holds the accreditation** — that is the property the gate protects, and it is the property to re-check, not the number. Do not let a clone flip it.
4. **All e-mail is on the reserved `.example` TLD**; both phone numbers are zero-filled placeholders and the footer says so.
5. **The dead links are declared.** Of six roles, only *Field Service Engineer* ships a detail page; the other four hrefs, and the apply link, point at filenames a real build creates and will 404 in this folder. Both footers name this as the contract being demonstrated (a role is a URL), not an oversight.
6. **No invented person appears in structured data.** **Three** people are named in copy across the two pages — a service manager, a talent lead, and the adjustments contact — **six mentions in total, two each**; reproduce with `grep -oh 'Sorcha Devane\|Ciar&aacute;n Mulqueen\|Dervla Hourigan' *.html | sort | uniq -c`. **None of the three is emitted as a `Person`**, and the JSON-LD `description` names only their *roles* ("the Service Manager", "the Talent Lead"), never the people.
   **And the adjustments contact is on no panel — structurally, not as a slogan.** `index.html` prints "The person below is not on the hiring panel for any role"; the service manager runs stages 01 and 03 and the talent lead stage 02, so **neither of them can hold that line**. The name in the "Ask" row appears in no `.who` span on any role page. An earlier draft put the talent lead there and shipped that contradiction on both pages; if you swap the name, re-check it against the stage lists on every role page.
7. **No aggregate hiring statistic is claimed.** The process band prints per-stage durations and the two turnarounds the company commits to; it never claims a median time-to-hire, an offer-acceptance rate or a number of applicants.

---

## What's in it

**`index.html`** — skip link · sticky hairline header with `aria-current="page"` · **01 masthead** (one `<h1>`, one honest paragraph on what the company makes, a facts `<dl>`, and an inline-SVG linear measuring scale as the page's single drawn plate) · **02 how we hire** — four stages, each with its duration as a `<time datetime="PT30M">` / `PT1H30M` / `PT3H`, who is in the room, and the arithmetic printed out (`30 + 90 + 180 = 300 minutes`; `5 + 3 = 8 working days`) · **03 open roles** — the filter bar (four `aria-pressed` toggle groups, **14 chips** — count them with `grep -c 'data-group="' index.html`, *not* with the class name, which also appears in the file's own comments — multi-select within a group and AND across groups, reflected into the URL query so a filtered view is shareable, with a `role="status"` count and a clear-all) over **six real linked rows**, each carrying title, department, location + work arrangement, employment type, pay range, posted `<time>`, closing `<time>` and a state badge — **including one row rendered in its archived state, tombstoned and unlinked** · **04 benefits** written as amounts · **05 accessibility and adjustments** with a named contact who is not on any panel, a reply SLA, and an honest access note (the Cluj lift is 800 mm wide) · **06 the plain-text fallback** — email, phone, post, accepted formats, and a statement that no automated CV screening runs · footer with the demo marker.

**`role-field-service-engineer.html`** — skip link · header · **breadcrumb** · masthead with `<h1>` = job title only, a five-cell meta rail (location, employment type, posted, closing + live countdown, status badge), the **pay `<dl>`**, and a back-link · **01 about the role** · **02 responsibilities** · **03 requirements**, split into must-have and nice-to-have with the split stated in words ("if you meet the first list and none of the second, apply") · **04 interview process**, stage by stage with duration and who is present · **05 benefits** · **06 apply** — the CTA, the plain-text fallback panel, and the archived block · footer with the demo marker · the `JobPosting` JSON-LD · the expiry script.

---

## Craft floor (already met)

Exactly one `<h1>` per file (`grep -c '<h1 '`) · semantic landmarks (`header` / `nav` / `main` / `footer`), `<section aria-labelledby>` throughout (6 sections in the index, 7 in the detail page), heading order with no skips · every `aria-labelledby` resolves to an id in the same document; no duplicate ids in either file (`grep -o 'id="[^"]*"' f | sort | uniq -d` is empty for both) · **`:focus-visible` is one ring — 2px `--signal` at 2px offset — and it is the ONLY `outline` declaration in either file** (`grep -c outline *.html` → 1 and 1), so **nothing can out-specify it**: there is no `.chip:focus`, no `outline:none`, and no `outline` inside the `forced-colors`, `prefers-contrast` or `prefers-reduced-motion` blocks. **Recomputed against all three grounds a focused element actually sits on: `--paper` 7.62:1 (chips, clear-all, links in untinted bands), `--paper-2` 6.89:1 (`.sec--tint` bands, including the apply section), `--plate` 8.24:1 (`.panel` interiors).** The 2px offset is what keeps it off the **three** *filled* surfaces that take focus: `.btn` and `.chip[aria-pressed="true"]` (on the `--signal` fill the ring would be 1:1) and `.skip` (on `--ink`, 1.96:1); on all three it lands on the surrounding ground instead. `--caution-tint` (ring 5.89:1) is computed as well but is **not** reachable by focus — it backs only `.badge--soon` and the countdown chip, neither of which is focusable. **No band on either page inverts its ground**, so those three are the complete list · every text pair computed from **composited** hex (no `rgba()` over an unknown backdrop anywhere; both tints are solid hexes) — lowest text pair on the page is `--ink-3` on `--paper-2` at **5.25:1**, and the lowest coloured pair is `--caution` on `--caution-tint` at **5.78:1** · 44 px minimum hit target on every chip, the clear button and the CTA · **no-JS safety: nothing that is content is hidden behind JS.** The inline `<head>` script adds `.js`; exactly one CSS rule uses it (`.js .filters{display:block}`), and it restores an **inert control**, not content — all six roles with every field are in the markup and visible with JS off, and **no visually-hidden utility ships at all** (`grep -c '\.vh{' *.html` → 0 and 0 — an unused `.vh` class was declared in an earlier draft and carried by nothing; a hiding utility with no consumer is how content ends up hidden later) · `prefers-reduced-motion` block with a real per-effect statement: there are **zero `@keyframes` and zero `animation` declarations** in either file and **exactly one `transition` declaration per file**, so there is no loop to pause and no entrance state to force visible; collapsing the transition leaves both controls functional and instant · `prefers-contrast: more` darkens both rule tokens and both secondary inks · `forced-colors: active` block: each badge keeps its border, its shape glyph and **its word**, so a state never depends on a hue the OS has dropped · responsive at **six breakpoints, all `max-width`: 980 / 820 / 600 / 560 / 520 px in `index.html`, 960 / 600 / 560 / 520 px in the detail page** (520 px is used twice there, so **ten** `@media (max-width:…)` blocks across the two files over those **six distinct widths**; reproduce with `grep -oh '@media (max-width:[0-9]*px)' *.html | sort | uniq -c`, and note there are **zero** `min-width` *media queries* — this is a desktop-down set; the one `min-width:` in the CSS is `.role__meta > div{ min-width:0 }`, a grid-child overflow fix, not a query) with **no horizontal overflow at 375 px** (`body{overflow-x:hidden}` plus `overflow-wrap:break-word` on `p,li,dd,td,th`, which is what stops the long `.example` addresses being the one thing that overflows) · all figures `tabular-nums` with `font-feature-settings:"tnum"` · the one meaningful plate carries `role="img"` and a description of the *drawing*; the wordmark and all badge glyphs carry `aria-hidden="true"` · favicon is an inline data-URI SVG.

**Deliberately absent, and correct for this direction:** there is no `svh` hero, because the page opens on a masthead and a reading strip rather than a viewport-filling statement. Do not add one back.

> **Baseline note, verify at write time.** `text-wrap: balance` (headings) is Baseline **Newly available**; `text-wrap: pretty` (paragraphs) is weaker, **Limited**. Both degrade to ordinary wrapping and nothing depends on them. `:focus-visible`, `clip-path`, `overflow-wrap`, `forced-colors` and `prefers-contrast` are the other features worth re-checking on **MDN BCD / webstatus.dev** before you launch.

---

## Design tokens

- **Ground & ink** — re-derived in OKLCH from the anodising, not sampled off a reference: `--paper:#f0f3f3` `oklch(.962 .0035 190)` (cool calibration-certificate stock, hue pulled toward the anodised teal rather than toward cream) · `--paper-2:#e4e8e8` `oklch(.928 .005 190)` (sunken bands) · `--plate:#f9fcfb` `oklch(.988 .0025 190)` (raised panels) · `--ink:#1a1f20` `oklch(.236 .0075 200)` (**14.93** / 13.49 / 16.14) · `--ink-2:#555d5d` (6.05 / 5.47 / 6.54) · `--ink-3:#566060` mono labels **and every control boundary** (5.81 / 5.25 / 6.28) · `--rule:#d5dad9` (1.27:1) and `--rule-2:#b0b7b6` (1.83:1), both **decorative only — never a control border**, which is why every chip and quiet button is outlined in `--ink-3`.
- **THE signal — anodised deep teal:** `--signal:#12564f` `oklch(.4107 .0658 184.74)`. **Eleven `var(--signal)` occurrences on ten lines across the two files — six in `index.html`, five in the detail page — and this is the complete list** (`grep -o 'var(--signal)' *.html | wc -l` → 11; `grep -c` → 5 and 5, because the pressed-chip line carries two): link colour, the `:focus-visible` ring, the `aria-current="page"` underline in the nav, the pressed-chip fill **and** its border, and the measuring-plate cursor (index); link colour, the ring, the nav underline, and the `.btn` fill **and** its border (detail). **Every one of those is either a link, the focus ring, an "you are here / you pressed this" state, or the primary CTA — no decorative use.** 7.62 / 6.89 / 8.24, and `--paper` **on** the fill is 7.62 (the pressed chip and the CTA are the two filled surfaces; `--signal-deep:#04413c` is the CTA hover only, paper on it 10.30).
- **THE one additional measured hue — anodised magenta:** `--caution:#81305e` `oklch(.44 .125 348)`, **"Closing soon" ONLY — three `var(--caution)` lines in the two files and no others** (`grep -n 'var(--caution)' *.html` → `.badge--soon` in each file, and `.closes-in[data-tone="soon"]` in the detail page). 7.47 on paper, 5.78 on its own tint `--caution-tint:#ded4db` (a **solid composite** of the caution at 16% over paper, computed once and pasted as hex). If it ever appears on something that is not a closing-soon state, the palette has stopped meaning anything.
- **Banned here, on purpose:** graphite + amber (over-picked), cream `#F4F1EA` + serif + terracotta, near-black + acid, AI-purple, and forest + amber, which is now itself the tell. The caution hue is 348°, ~163° from the signal — maximum separation on the panel, and nowhere near any of those.
- **Type:** **Overpass + Overpass Mono** — a face drawn from highway signage, which is the right ancestry for a panel, and a pairing used by **no other template in the library** (`grep -ho "family=[A-Za-z+0-9]*" templates/*/*.html | sort | uniq -c | grep -i overpass` → `2 family=Overpass` and `2 family=Overpass+Mono` — the two files in this folder, and nothing else). Fallbacks `'Helvetica Neue', Arial, system-ui` and `ui-monospace, 'SF Mono', Consolas, 'Liberation Mono'`. No serif anywhere: this is an instrument, not an essay.
- **The three state badges — word + shape, then colour:**

```css
.badge{ display:inline-flex; align-items:center; gap:.45rem;
        font-family:var(--font-mono); font-size:var(--step--2); font-weight:600;
        letter-spacing:.07em; text-transform:uppercase;
        padding:.28em .6em; border:1px solid currentColor; white-space:nowrap; }
.badge svg{ width:.72em; height:.72em; flex:none; }
.badge--open  { color:var(--ink);     background:var(--paper-2); }        /* filled disc · 13.49:1 */
.badge--soon  { color:var(--caution); background:var(--caution-tint); }   /* hollow ring ·  5.78:1 */
.badge--closed{ color:var(--ink-3);   background:var(--paper); border-style:dashed; } /* dash · 5.81:1 */

@media (forced-colors: active){        /* the OS drops the tints; the word and shape survive */
  .badge{ border:1px solid CanvasText; background:Canvas; color:CanvasText; forced-color-adjust:none; }
  .badge--soon{ border-width:2px; }
  .badge--closed{ border-style:dashed; }
}
```

- **The countdown chip is empty in the markup**, so nothing is hidden and there is nothing to restore:

```css
.closes-in{ display:inline-block; /* … */ }
.closes-in:empty{ display:none; }                       /* (0,2,0) beats (0,1,0) */
.closes-in[data-tone="soon"]{ color:var(--caution); background:var(--caution-tint);
                              border:1px solid var(--caution); padding:.14em .5em; }
```

- **Data model:** `data-valid-through` (and `data-posted` on the detail page) is the single source of truth, in `YYYY-MM-DD`. The three functions that read it are **byte-identical across both files** — 35 lines, md5 `0d6e6bac18c90b1dbddfd9f4591d0bef`; re-derive with `awk '/^  \/\* Returns a whole-day number/,/^  \/\* ================= END OF PART A/' <file>` and `md5sum`. They refuse rather than default: an unparseable date returns `null` and **every caller leaves the authored markup untouched**, because a posting whose date cannot be read must not be silently declared open *or* closed.

---

## How to adapt (swap points)

1. **The dates — do this first.** They are anchored to a build date of **28 July 2026**, and the demo is designed to show all three states at once: one row closing in 46 days, one in 10 (Closing soon), one already closed. **Cloning this in 2027 will render every row Closed** — executed, not predicted: run at 2027-07-28 all six rows come back `Closed`, all six tombstoned, none still linked. **That is the mechanism working, not a bug** — but it makes a poor starting page, so re-date before anything else. **Six places**, and the counts reproduce with `grep -o '<time datetime="20[0-9-]*"' <file> | wc -l`:

   1. the six `data-valid-through` attributes in `index.html`;
   2. the **twelve** visible role `<time>` cells beside them (6 posted + 6 closing);
   3. the **two** `28 July 2026` cells in `index.html` — "Page reviewed" in the masthead facts `<dl>` and "Reviewed" in the footer (index has **14** date-shaped `<time>` cells in total: 12 + these 2, plus a `datetime="1994"` founding year that is not a build date);
   4. `data-valid-through` **and** `data-posted` on `<article class="posting">`;
   5. the **six** date `<time>` cells on the detail page (2 × `2026-07-13`, 4 × `2026-09-12` — the rail, the archived block and the footer; the other three `<time>`s there are `PT…` durations, which do not move when you re-date);
   6. `validThrough` + `datePosted` in the JSON-LD.

   **The drift check catches (6) against (4) only; nothing catches the rest.** Open both pages with the console visible after any date edit.
2. **The soon-threshold.** `var SOON_DAYS = 14;` appears once per file and the two must agree, or the index badge and the detail badge will disagree for two weeks a year. If you change it, change the wording of the caution state with it — "Closing soon" means fourteen days here.
3. **Brand.** Replace "Carrowmore Calibration Instruments" in both `<title>`s, both meta descriptions, both header marks, both breadcrumb roots, both footers and both demo paragraphs. **Web-verify the new name with its industry words, check a register, and grep the template library before you commit** (see *Brand*). Replace the `.example` addresses and the zero-filled phone numbers; add a real address or company number only when it is real.
4. **The roles.** Each `<li class="role">` is self-contained: five `data-*` attributes, an `<h3>` whose link is the role's real URL, a badge holder, and a six-cell `<dl>`. **Never use `href="#"` and never open a modal** — that is the failure this template exists to refuse. Add a role by copying a row and creating its page; retire one by letting its date pass.
5. **The filters.** The four groups are declared once, in `var GROUPS = ["dept","loc","type","work"];`, and each chip carries `data-group` + `data-value` that must match a row's `data-*`. Adding a fifth axis means: a new `<fieldset>` with a `<legend id>`, a `data-*` on every row, and one more string in `GROUPS`. A chip whose value matches no row filters the list to zero — which is honest, and the count region says so with a way out. **As shipped no chip is dead** (each of the 14 `data-group`/`data-value` pairs matches at least one row — checked by running the match function over all 6 rows), and a zero-result selection was exercised: it prints `Showing 0 of 6 roles. Clear a filter to see the rest.`
6. **The interview process.** It appears on **both** pages and the two must agree; the detail page adds names, the index does not. The printed arithmetic is derived from the endpoints on the page — `30 + 90 + 180 = 300 minutes` from the three `<time datetime="PT30M">` / `PT1H30M` / `PT3H` values, and `5 + 3 = 8 working days` from the two turnarounds. If you change a stage, **recompute both sums by hand**. Use `PT…` durations only: `datetime="P12W"` does not conform — the `P` form has no week component.
7. **The pay block.** Keep it on the page and keep *where in the range* — the range alone answers the legal question and not the candidate's. If you change the currency, change `baseSalary.currency` and `unitText` together, and check `unitText` against the case-sensitive list.
8. **The accessibility section.** The named contact must be a real person who is **not on the hiring panel**, and the access note must state a real limitation (ours is an 800 mm lift). Replacing it with "we are an equal opportunities employer" removes the only part of that section that does anything. **This is a two-file check, and it is easy to get wrong:** the index prints "The person below is not on the hiring panel for any role", so after any name change, take the "Ask" name and confirm it appears in **no** `.who` span on **any** role page (`grep -oh 'class="who">[^<]*' role-*.html`). An earlier draft of this template named the talent lead here and then put him on stage 02 of the one role page — a contradiction that shipped on both pages and that no automated check would have caught.
9. **Palette.** Keep the structure: cool paper + graphite + hairlines + **exactly one signal** + **exactly one state hue**. If you retune either colour, re-measure — ≥4.5:1 as text on every ground it lands on, ≥3:1 for control borders — and recompute the tint as a **solid** hex composite rather than leaving it as `rgba()` over an unknown backdrop. And keep the rule that colour never carries a state alone: a state badge without its word is a compliance bug, not a style choice.
10. **Keep it un-templated.** The memorable idea is *one date, three consumers, and a posting that cannot silently rot*. If swapping the logo would make this any employer's careers page, change the signature: drive the panel off a **start date** instead of a closing date and count *up* to it, print each role's **days live** as a scale bar off the same attribute, or make the index a genuine register with a year filter and a permanent archive of everything ever posted. Do not add cards, shadows, scroll reveals, a hero image, or a stat band about company culture — the restraint and the working lifecycle *are* the direction.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
