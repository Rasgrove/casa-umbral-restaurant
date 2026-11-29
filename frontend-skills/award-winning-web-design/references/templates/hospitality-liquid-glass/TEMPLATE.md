# Template — Hospitality · Liquid Glass

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts `<link>` with system fallbacks).
**Vertical:** hospitality / rooftop cocktail bar + kitchen (demo: "Halcyon", a rooftop bar seven floors over Cais do Sodré, Lisbon).
**Aesthetic direction:** Liquid Glass — see `../../aesthetic-directions.md` #2 and the Glassmorphism 2.0 build in `../../color-texture-atmosphere.md` §3. Translucent panes with a *specular edge* floating over a genuinely vivid animated mesh backdrop; scrim + grain keep text legible so it never reads plasticky.
**Mechanisms stolen:** the specular-edge glass surface (`.glass::before` masked 1px gradient border + inset top highlight) and the 3-orb OKLCH-ish mesh backdrop with slow parallax drift are the single signature move. Deliberately avoids the two Liquid-Glass tells the direction warns about: *plasticky text-on-glass that fails WCAG* (fixed with a per-panel `.scrim` + a global grain layer) and *glass floating over nothing* (the backdrop is a real animated 3-orb mesh, not a flat color).

## What's in it
Sticky glass nav (collapses to a blur-panel overlay on mobile) · full-`100svh` hero with a floating **glass reservation card** (date/time/party/seating — real `<input>`/`<select>`, keyboard-focusable, non-functional demo) over the vivid backdrop · menu-highlights section (6 glass cards: cocktails, kitchen, wine, zero-proof, with prices + ingredient lines) · atmosphere/gallery strip (5 CSS gradient plates, labelled, one `role="img"` group) · hours + location glass cards with a pure-CSS stylised map · reservation CTA · 3-column footer · `aria-live` toast that echoes the chosen party + time on submit · IntersectionObserver reveals.

## Craft floor (already met)
ONE self-contained `index.html`, no build step, no CDN JS · `prefers-reduced-motion` universal reset **plus** a real per-effect fallback (`.reveal` forced to `opacity:1`, orbs stop drifting, IO path skipped → content never stuck hidden) · `prefers-reduced-transparency` (glass → solid `#141924`) and `prefers-contrast: more` (grain off, hard white borders) gates too · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`×5/`footer`) · real `button`/`a`/form controls · `:focus-visible` mint ring + `:focus` glow on inputs · `aria-label` on brand SVG + decorative orbs/grain `aria-hidden` · gallery + map exposed as `role="img"` with descriptive labels · `aria-live="polite"` toast · `100svh` hero · fluid `clamp()` type keeping the `rem` term (WCAG 1.4.4 zoom) · mobile-first with 900px + 560px breakpoints (nav collapses, every grid reflows to 1 col) · `backdrop-filter` applied only to small static panels (nav, cards, buttons), never the moving orbs.

## Design tokens
- **Palette:** bg `--bg:#0E1116` · `--bg-2:#0A0D12` · glass `rgba(255,255,255,.08)` · glass border `rgba(255,255,255,.18)` · scrim `rgba(10,13,18,.42)` · accents `--iris:#7C9CFF` · `--lilac:#B388FF` · `--mint:#5EEAD4` · text `--ink:#F3F5FA` / `--muted:#AEB6C6`
- **Type:** Bricolage Grotesque (soft display — headings, `opsz` variable) + Inter (UI/body) — Google Fonts, with `system-ui`/`Segoe UI`/Roboto fallbacks.
- **Signature CSS — the specular glass:**
  ```css
  .glass{
    background:rgba(255,255,255,.08);
    backdrop-filter:blur(16px) saturate(140%);
    border-radius:22px;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.30), 0 10px 40px rgba(0,0,0,.38);
  }
  .glass::before{ /* the specular 1px gradient edge */
    content:""; position:absolute; inset:0; border-radius:inherit; padding:1px;
    background:linear-gradient(135deg, rgba(255,255,255,.55), rgba(255,255,255,.05) 40%, transparent 60%, rgba(255,255,255,.22));
    -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite:xor; mask-composite:exclude; pointer-events:none;
  }
  ```
- **Signature CSS — the vivid backdrop:** 3 absolutely-positioned `.orb`s, `filter:blur(64px); mix-blend-mode:screen`, each a `radial-gradient` in one accent, drifting via `translate3d + scale` keyframes over 22–32s (gated behind `no-preference`). A `.grain` SVG `feTurbulence` layer at 5% `mix-blend-mode:overlay` sits over everything.

## How to adapt (swap points)
1. **Brand:** replace "Halcyon" wordmark + the inline circle/leaf SVG logo (`#g`/`#g2` gradients), hero headline + `.glow` span, lede, and all footer copy.
2. **Palette:** retune the 3 accent tokens (`--iris`/`--lilac`/`--mint`) and the two orb/plate gradients — keep 1 dominant + 2 accents, and keep the `--scrim` behind text or contrast breaks. Author gradient stops `in oklch` if you widen the hue spread (see `../../color-systems.md`).
3. **Menu:** each `.menu-card` is self-contained — duplicate/remove and edit the `.tag`, `<h3>`, `.price`, body, and `.ingredients` line. The grid is `repeat(3,1fr)` → 1 col under 900px.
4. **Booking card:** the `<form id="bookingForm">` fields (date/time/party/seating) are the hero's signature object — change options to match the venue; the submit handler builds the toast string from the chosen party + time (strip/keep the "golden hour" label logic accordingly). It's a demo: wire the handler to a real endpoint to ship.
5. **Gallery:** the 5 `.plate` CSS gradients (`.p1`–`.p5`) stand in for photography — swap each `background` for a real `<img>`/`loading="lazy"` (keep the `.veil` + `data-label`, move alt text off the `role="img"` wrapper onto the images).
6. **Hours & location:** edit the `.hours-row`s, the `.address` block, `tel:`/`mailto:` links, and the CSS `.map` pin position / `::after` label — or drop in a real embedded map inside the `.map` box.
7. **Vertical shift:** the shell (glass nav / hero + floating card / highlight cards / gallery strip / hours+location / CTA / footer) works for any hospitality or premium-consumer venue — restaurant, wine bar, boutique hotel, spa, members' club. Swap the "reservation" card for a "book a room / book a treatment" card and the menu cards for rooms/services.
8. **Keep it un-templated:** if the result could be any venue with a logo swap, re-decide the signature move or a type/color choice (per the direction's "AI/template tell") — e.g. change the display face, re-place the orbs asymmetrically, or re-weight which accent dominates.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
