# Template — Motion Agency · Kinetic Reel

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; one Google Fonts `<link>` with real system fallbacks).
**Vertical:** motion-design / brand studio showreel (demo: "FLUX & FIGURE", an invented nine-person motion & brand studio, Lisbon / Berlin).
**Aesthetic direction:** Refined Maximalism — see `../../aesthetic-directions.md` #5. A maximalist, projector-lit hero that *drops to restrained inner pages*; blue-black ground + warm bone + flare accents; z-stacked beams, dual marquees, grain overlay held by a strict token system.
**Mechanisms stolen:** the direction's own discipline (maximalist hero → minimal inner) plus the whole choreography layer from `../../motion-easing-and-timing.md` — **ONE shared easing** (`--reel`, a reel-shutter `cubic-bezier`) reused on *every* reveal, hover, curtain and transition (§5 one-easing-family), a four-token **duration ladder** (§2), and **overlapping** section-enter timing (§6 "never all-at-once, never one-strict-sequence" — staggered `transition-delay` so each child starts before the previous settles, ~55% overlap). Deliberately distinct from `agency-kinetic-type` (type-as-hero, velocity-skew signature): here the signature is the *easing system + overlap + dual marquees*, a showreel identity — not kinetic type.

## What's in it
Preloader (real-ish counter + progress bar) with a shutter clip-path curtain reveal → hero lights up · fixed header that shrinks + frosts on scroll · **maximalist hero** (100svh) — one `<h1>` revealing per-line behind masks, a bold sub-line, a **showreel-look card** (SVG video frame with a projector scan-sweep, blinking REC dot + live-ticking timecode + play button), primary/ghost actions, three drifting projector **beams**, and a bottom capability **ticker** · **dual-direction marquee** of capabilities (solid row ← / outline-stroke row →, pause on hover) · **selected-work list** — five big-type rows, name in outline stroke that fills white as an accent panel wipes up on hover/focus, mono index + tag + year, rotating arrow · **approach** block on a raised panel (intro + 3 stats + a 2×2 numbered step grid) · **clients grid** (8 inline-SVG wordmarks) · oversized **CTA** · **footer** with a giant stroked `FLUX&FIGURE` wordmark · custom cursor (desktop) with contextual labels · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **plus** a real per-effect fallback for every effect (preloader removed, hero lines/line/actions/card/ticker forced visible, all `.reveal` + staggered children forced to `opacity:1;transform:none`, beams hidden, scan/pulse/REC/timecode animations off, marquees & ticker stopped and reflowed to wrap, cursor hidden — nothing left at `opacity:0`/offscreen) · `:focus-visible` rings · exactly one `<h1>` (with `aria-label` of the full string; decorative line spans and all motion chrome `aria-hidden`) · clean heading order (h1 → h2 sections → h3 → h4 footer) · semantic landmarks (`header`/`nav`/`main`/`footer[role=contentinfo]`) · skip-link · `100svh` hero · IntersectionObserver reveals with a no-JS/no-IO fallback (all `.in`) · `.vh` visually-hidden text mirrors the aria-hidden marquee for screen readers · frame-rate-independent cursor damping (`1 - e^(-λ·dt)`) · responsive (760 / 1080 breakpoints — nav collapses to an overlay menu, hero grid stacks, work rows drop meta/arrow, stats stack) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · marquee clones & HUD `aria-hidden` · no CDN JS, all imagery inline SVG/CSS/gradients.

## Design tokens
- **Palette:** `--void:#0A0A12` (blue-black ground) · `--void-2:#111120` (raised panel) · `--bone:#EDE9E0` (warm cool-neutral text) · `--bone-dim:#B7B3AC` · `--haze:#8E8AA0` (lavender-grey meta) · `--flux:#4D3DFF` (electric indigo — the projector beam / primary) · `--flux-lit:#6E5CFF` · `--sear:#FF5C38` (searing orange — second heat) · `--acid:#C6F135` (acid lime — sparing pop: cursor + one stat).
- **Type:** Bricolage Grotesque (variable `opsz` + `wght` — display/UI, expressive width) + Space Mono (eyebrows/index/timecodes/labels) — Google Fonts, with `ui-sans-serif`/`ui-monospace`/system fallbacks.
- **Signature CSS — one easing + a duration ladder, consumed everywhere:**

```css
:root{
  --reel:cubic-bezier(.62,.01,.16,1);      /* THE one easing — every reveal/hover/curtain */
  --reel-soft:cubic-bezier(.22,1,.36,1);   /* out-only sibling for micro hovers */
  --d-micro:.18s; --d-ui:.42s; --d-hero:.85s; --d-curtain:1.1s;  /* the ladder */
}
/* OVERLAPPING section-enter — children start before the previous settles (~55% overlap) */
.reveal[data-stagger].in > *:nth-child(1){transition-delay:0s}
.reveal[data-stagger].in > *:nth-child(2){transition-delay:.09s}
.reveal[data-stagger].in > *:nth-child(3){transition-delay:.18s}   /* …up to 8 */
```
```js
// section-enter: add .in on intersect; the shared --reel + staggered delays do the choreography
new IntersectionObserver((es)=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),
  {threshold:.16, rootMargin:'0px 0px -8% 0px'});
```

## How to adapt (swap points)
1. **Brand:** replace "FLUX & FIGURE" wordmark/logo, the 3-line hero `<h1>` (keep it 2–4 short lines — the mask reveal wants short strings), the sub-line, the reel-card HUD (REC / timecode / label), stats, the approach steps, contact email, offices, footer columns.
2. **Palette:** change the `:root` tokens. Keep the shape — **1 dark ground + 1 warm neutral + 1 dominant accent (`--flux`) + 2 secondary flares (`--sear`, `--acid`)**; the discipline (maximalist hero, quiet inner pages, accents used sparingly) IS the look. Ensure `--bone` clears WCAG AA on `--void`, and any white-on-`--flux` text stays legible.
3. **Keep ONE easing.** `--reel` is the signature — do **not** introduce a second curve per element (that's the top AI-default tell). Retune the brand feel by editing the single `cubic-bezier` and the four duration tokens, not by scattering new eases.
4. **Tune the overlap.** The reel feel lives in the `transition-delay` stagger (~0.09s step ≈ 55% overlap on `--d-hero`). Widen the step for a slower, more sequential cascade; tighten it toward a wall. Never set it to `0` for all (flat) or make it strictly end-to-end (a boring list).
5. **Work list:** each `.work` is self-contained; duplicate/remove rows and edit `data-cursor`, the `.work__link` `aria-label`, `.work__idx`, `.work__name`, `.work__tag`, `.work__yr`. Wire the `href`s to real case-study pages. The `nth-child` stagger caps at 8 — extend the CSS list if you add more.
6. **Marquees:** rows are doubled in markup so the `-50%` loop is seamless — keep them paired when you edit chips. Swap the capability chips for your service list; the outline (`-webkit-text-stroke`) row is the visual counterweight to the solid row.
7. **Vertical shift:** the shell (maximalist hero + reel card / dual marquee / big-type work list / approach + stats / clients grid / oversized footer) fits any reel-driven creative brand — a film-title house, animation studio, production company, post house, or design agency. Swap the "showreel-look card" motif for the relevant hero object and the capability marquee for the relevant list.
8. **Keep it un-templated:** if the result could be any studio with a name swap, change the signature (e.g. drive the reveal from scroll velocity, or add a per-char hero reveal) or a type/colour decision — per the direction's "AI/template tell" (evenly-spaced symmetric beams with no grain and no overlap reads as generated; the fix is asymmetric beam placement + grain + the overlapping cascade).

**Do not ship the demo brand — clone-and-adapt, never paste as-is.**
