# Template — Portfolio · Analog Film Grain

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts `<link>` with full system fallbacks).
**Vertical:** portfolio / small creative studio (demo: "Halden Voss", an Oslo art-direction & type-design studio).
**Aesthetic direction:** Analog Film Grain — see `../../aesthetic-directions.md` #3. A grain/noise overlay at 4–8% over surfaces, generous margins, a strict baseline grid, oversized *quiet* serif headlines, image-led (here the "images" are CSS/SVG plates).
**Mechanisms stolen:** portfolio thesis from `../../gallery-by-vertical.md` (identity must live in the grid + type decisions, not downloaded effects; motion is mostly static). The signature move is the grain overlay **plus** one refined project hover reveal — deliberately avoids the "creative-developer starter clone" tell (centered Space-Grotesk name + magnetic button + blend-mode cursor + horizontal marquee bolted onto an empty page).

## What's in it
Fixed `feTurbulence` grain overlay (inline data-URI, ~6%) + radial vignette · sticky blurred header with animated "open for 2026" availability dot · full-height (`100svh`) hero (name `<h1>` with line-reveal, one-line positioning, large outlined index number `03`) · **SELECTED WORKS** — a 6-project asymmetric 12-column grid where each thumbnail is a pure CSS/SVG "plate" inside an `overflow:hidden` mask; on hover the plate scales up while the caption (title + meta) slides up and the scrim lifts · short about paragraph with an aside · numbered capabilities list with hover indent · awards/clients/press roster row · big-type contact footer with a mailto and a copy-to-clipboard button (aria-live toast) · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **+ per-effect fallbacks** (hero lines land visible, reveals show, captions open, grain animation off — nothing stranded at `opacity:0`) · single `<h1>` · semantic landmarks (`header`/`nav`×2/`main`/`section`×5/`footer`) · `sr-only` headings keep the outline intact · real `<button>`/`<a>` elements · `:focus-visible` acid outlines · skip link · `role="img"` + `aria-label` on every plate SVG · aria-live copy toast · `100svh` hero (not `vh`) · IntersectionObserver reveals with an in-view-on-load check **and** a 2.4s failsafe (enhancement only — never gates visibility) · responsive (900 / 520 breakpoints; nav collapses, 12-col grid reflows to single column, hover captions open by default on touch).

## Design tokens
- **Palette:** `--ink:#111111` · `--coal:#1C1B19` · `--umber:#3A3733` (borders/hairlines) · `--stone:#8A8578` (meta) · `--bone:#D8D2C4` (paper text) · `--acid:#D7FF3E` (accent — used ~twice: hero flourish word + one plate marker + hover underlines/toast).
- **Type:** Fraunces (display serif, `opsz`, italic flourishes) + Inter (grotesk body/UI) + DM Mono (indices/captions/labels) — Google Fonts, with Hoefler Text/Georgia, Helvetica Neue/system, and SFMono fallbacks.
- **Signature CSS — grain overlay:** a fixed layer tiling an inline `feTurbulence` data-URI (`baseFrequency 0.82`, `numOctaves 2`, desaturated) at `opacity:.06`, jittered via `animation` on `background-position` with `steps()` (cheap, no layer transform).
- **Signature CSS — hover reveal:** `.plate-mask{overflow:hidden}` clips a `.plate{transform:scale(1.001)}` that grows to `scale(1.06)` on `:hover`/`:focus-visible`, while `.plate-cap{transform:translateY(calc(100% - 3.2em))}` slides to `translateY(0)` and the meta fades in — all on `cubic-bezier(.19,1,.22,1)`.
- **Grid:** strict 8px baseline (`--bl`), `clamp()` gutters, a 12-column works grid with alternating `span 7`/`span 5`/`span 6` for deliberate asymmetry.

## How to adapt (swap points)
1. **Brand:** replace "Halden Voss" logo/name, `OSL` locale, hero positioning line, role, and the outlined hero index number; update the mailto (`studio@haldenvoss.no`), phone, address, and the copy-email string inside the `<script>`.
2. **Palette:** change the 6 `:root` tokens — keep the near-black-on-bone base and use `--acid` **once or twice only** (its restraint is the point; scatter it and the direction collapses).
3. **Projects:** each `.work` is self-contained — duplicate/remove and edit its `aria-label`, `.plate-idx`, inline `<svg>` plate art, `<h3>`, and `.cap-meta` chips. To reflow the grid, adjust the per-`nth-child` `grid-column:span N` values (they must sum to 12 per row). Swap in real `<img>` (with `alt`) if you have photography — keep it inside the `.plate` mask so the scale-reveal still works.
4. **Type flourish:** the acid word in the `<h1>` and the italic `Fraunces` `em` runs are the type identity — if you change the display face, re-tune `opsz`/weights so headlines stay *quiet* (thin, large, low-contrast), not loud.
5. **Vertical shift:** the shell (header / hero / works grid / about / capabilities / roster / big-type contact) fits any single-maker or small-studio portfolio — photographer, architect, ceramicist, motion designer, writer. Swap the capabilities list and roster labels; keep the grain + one hover reveal as the only "effects."
6. **Keep it un-templated:** if the result reads as a generic dark-portfolio with a name swapped in, change a type or grid decision (asymmetry, the outlined index, the plate art language) — the identity must live in the grid and type, per the direction's "AI/template tell."

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
