# Template — Medical Clinic · Calm Accessible

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; all imagery inline SVG/CSS/gradients; Google Fonts `<link>` with real system-serif/system-sans fallbacks).
**Vertical:** dental / medical clinic / private practice (demo: "Rowan &amp; Vale", a neighbourhood dental practice).
**Aesthetic direction:** Calm clinical — the "Soft brutalism" evolution of `../../aesthetic-directions.md` #4 (rounded corners + soft fills + honest offset shadows), crossed with the WCAG-forward discipline in `../../color-texture-atmosphere.md` §"Accessibility close" and §9 "Light craft". Restraint and clarity ARE the signal: high-contrast warm-neutral base, soft teal/mint accents, generous rounding, no effect soup.
**Mechanisms stolen:** healthcare/trust thesis — clarity + accessible contrast + a booking flow that is the loudest, calmest thing on the page; the single signature move is the soft "lift into shadow" on interactive cards (`translate(-3px,-3px)` into a low-opacity teal offset shadow) paired with an always-legible booking panel. Deliberately avoids the "stock-photo-clinic + centered-blue-sans + carousel" default the vertical is drowning in.

## What's in it
Skip link · sticky header that gains a shadow only once stuck · reassuring 100svh hero (single `<h1>`, "Book appointment" CTA, "2-minute" reassurance note, inline-SVG tooth-in-shield art with two bobbing float cards) · trust badges strip (rating / accessibility / transparent pricing) · 6-card services grid with lift-hover · 4-person meet-the-team grid (inline-SVG portraits) · dark-teal "your first visit" 4-step how-it-works with an amber-flagged after-hours emergency note · 3 verified-style testimonials with star ratings · hours panel with a **live JS "Open now / Closed" badge** driven by real time + today-row highlight + inline-SVG map + address/phone · a **prominent booking form** (appointment-type radio chips, name/email/date, an access-and-anxiety-needs select) with client-side confirm and `aria-live` status · oversized footer with care/practice link columns + repeat CTAs · gated inertial custom cursor (desktop only).

## Craft floor (already met)
`prefers-reduced-motion` universal reset + a real fallback for every effect (reveals force-visible, float/pulse stop, cursor hidden) · reveal has **layered fallbacks so content can never stay invisible** (above-fold reveal on load + IntersectionObserver + 3s safety timeout + reduced-motion/no-IO immediate reveal) · `:focus-visible` teal rings everywhere · exactly one `<h1>` · semantic landmarks (`header`/`main`/`footer`/`nav`/`section` with `aria-labelledby`) · `role="radiogroup"` chips, labelled fields, `aria-live` booking confirm · `alt`/`aria-label` on every meaningful SVG, `aria-hidden` on decorative ones · `100svh` hero · responsive mobile-first (940 / 560 breakpoints, hamburger overlay menu) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and reduced-motion · `prefers-contrast: more` hook (thickens borders, deepens text) · tabular figures on hours/times.

## Design tokens
- **Palette (warm neutral + soft teal/mint):** `--paper:#f6f3ec` · `--paper-2:#efeadf` · `--card:#fffdf8` · `--ink:#1c2321` (13.6:1 on paper) · `--ink-soft:#43514c` (AAA body) · `--line:#d8d1c2` · `--teal:#0f6d63` · `--teal-deep:#0a4b44` · `--teal-ink:#073b35` · `--mint:#d9efe6` · `--mint-2:#c3e6d9` · `--sky:#dbe9ec` · `--amber:#b8641f` (after-hours signal).
- **Type:** Fraunces (display/headings, `opsz`) + Inter (body/UI) — Google Fonts, with Iowan Old Style/Georgia and system-ui fallbacks. Fluid `clamp()` scale keeps the `rem` term for zoom (WCAG 1.4.4).
- **Signature CSS:** soft-brutalism lift + honest offset shadow —
  ```css
  .svc { border:1px solid var(--line); border-radius:20px; }
  .svc:hover, .svc:focus-within {
    transform: translate(-3px,-3px);
    box-shadow: 10px 12px 0 rgba(15,109,99,0.16);   /* soft, low-opacity, still honest offset */
    border-color: var(--mint-2);
  }
  .btn-primary { background:var(--teal); color:#fff; box-shadow:6px 6px 0 var(--teal-deep); }
  .btn-primary:hover { transform:translate(3px,3px); box-shadow:3px 3px 0 var(--teal-deep); } /* snaps into shadow */
  ```

## How to adapt (swap points)
1. **Brand:** replace "Rowan &amp; Vale" wordmark + the inline-SVG tooth mark, hero headline/lede, all copy, the two hero float cards, address/phone/map labels, and footer. For a non-dental practice (physio, GP, optometry, veterinary, therapy) swap the tooth SVG for the relevant motif and rewrite the service cards.
2. **Palette:** retune the `:root` tokens — keep 1 warm-neutral base + a soft cool accent pair, and **do not lower contrast**: verify body text stays ≥4.5:1 (ideally 7:1) on its surface, since accessibility is this template's whole thesis. If you shift off teal, keep `--teal-deep`/`--teal-ink` dark enough for text-on-mint.
3. **Services:** each `.svc` is self-contained — duplicate/remove, swap the inline `<svg>` icon, `<h3>`, copy, and the `.meta` price/label. 3-up on desktop, collapses to 2-up then 1-up.
4. **Booking flow (the signature):** the `#book` form is the point of the page — keep it prominent and low-friction. Edit the appointment-type chips, fields, and the access/anxiety `select`; wire the `submit` handler to a real endpoint (it currently does a client-side confirm). Keep the "no card needed / confirm within one hour" reassurance and the `aria-live` confirm.
5. **Hours + live badge:** edit the `HOURS` map in JS and the `.hours-row` markup together (they're keyed by `data-day`); the "Open now / Closed" badge and today-row highlight recompute from the visitor's clock. Replace the inline-SVG map with your own inline map graphic (keep it inline — no external image URLs).
6. **First-visit steps + emergency note:** retune the 4 dark-teal steps for your intake process; keep or remove the amber after-hours `role="note"` depending on whether you offer emergency cover.
7. **Keep it un-templated:** if the result could be any clinic with a logo swap, change the signature move or a type/color decision — the calm-clinical direction lives or dies on *clarity as the flex*, not on decoration, so add restraint, don't add effects.

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
