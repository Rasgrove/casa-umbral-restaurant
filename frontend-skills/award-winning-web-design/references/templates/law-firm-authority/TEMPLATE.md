# Template — Law Firm · Quiet Authority

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** boutique law firm / legal practice / professional services (demo: "Ostrand & Weir LLP", a twelve-lawyer litigation & counsel boutique).
**Aesthetic direction:** Quiet authority editorial — deep ink-navy + bone paper, a high-contrast display serif (Fraunces, high optical size) led by hierarchy over decoration, precise sans for structure, hairlines used sparingly, generous whitespace. Restraint = credibility; trust is built through typography and order, not effects. Draws on `../../aesthetic-directions.md` #10 (Warm Paper Luxury discipline) + #11 (exposed index numerals, tabular figures) and the grain law from `../../color-texture-atmosphere.md`.
**Mechanisms stolen:** serif-led hierarchy as the sole identity system; one recurring typographic signature (the bronze italic ampersand — wordmark, ghost hero glyph, favicon); hairline-bordered cell grids instead of card shadows; monogram plates instead of fake stock portraits; 4–5% film grain overlay to kill flatness; count-up stats that ship real values in markup. Deliberately avoids gavel/scales clip-art and "we fight for you" clichés.

## What's in it
Fixed header (transparent → navy + hairline on scroll) with consultation CTA · accessible mobile overlay menu (aria-expanded, Escape, scroll lock) · 100svh composed hero (positioning statement, italic accent word, ghost ampersand watermark, hairline meta baseline) · 6-cell practice-areas grid with hairline cell borders + "No. 01–06" indices · navy results band with count-up stats ($/%/plain, real values in markup) + "prior results" footnote · 4 partner profiles with navy monogram plates (initials, hairline inner frame, office tag) · approach section with sticky intro + Roman-numeral principles list · contact split (two offices, phone/email, demo consultation form with aria-live status + attorney–client disclaimer) · navy footer with wordmark, sitemap, offices, attorney-advertising legal row.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + real per-effect fallbacks (reveals/count-up only run when `html.anim` is set under no-preference; markup ships final stat values; content never hidden without JS) · `:focus-visible` rings · single `<h1>` · semantic landmarks (header/nav/main/section/footer/address) · skip link · `role="img"` + aria-labels on monogram plates, decorative glyphs `aria-hidden` · `svh` hero with `vh` fallback · IntersectionObserver reveals · mobile-first responsive (760/1080 breakpoints) · `prefers-contrast: more` drops the grain · `prefers-reduced-transparency` solidifies the header blur · no custom cursor (deliberate — gimmick-free direction).

## Design tokens
- **Palette:** `--navy:#101A2D` · `--navy-deep:#0B1322` · `--bone:#F3EFE6` · `--bone-2:#EBE6D9` · `--ink:#141B2C` · `--bronze:#B4915E` (on dark) / `--bronze-deep:#8A6D3E` (on light) · hairlines at 16% alpha per field.
- **Type:** Fraunces (variable, opsz 9–144 — display serif, italics for accents/numerals/monograms) + Inter Tight (body/UI/labels) — Google Fonts, with Georgia/"Times New Roman" and Helvetica/Arial system fallbacks. Fluid Utopia-style `clamp()` scale; `text-wrap:balance` headings, `tabular-nums` on meta.
- **Signature CSS:** hairline structure (`1px` rules + bordered cell grids, no shadows) · bronze italic ampersand recurring identity · eyebrow labels with leading rule (`.eyebrow::before`) · SVG `feTurbulence` grain overlay at `.045` opacity.

## How to adapt (swap points)
1. **Brand:** replace "Ostrand & Weir" wordmark (header/footer/favicon/title), hero positioning statement, meta row (cities, model, availability), and all copy — keep the measured, declarative voice; never import a real firm's name or slogans.
2. **Palette:** re-tune the `:root` tokens — keep ONE deep dominant field (navy → forest, oxblood, charcoal) + bone paper + one metallic-muted accent. Verify body text ≥4.5:1 on both fields; keep hairlines at ~16% alpha.
3. **Practice areas:** each `.practice-cell` is self-contained (num/h3/p) — duplicate or remove cells; the grid collapses 3→2→1 automatically. Renumber "No. 0X".
4. **Stats:** edit `data-count`/`data-decimals` AND the visible text (markup value is the reduced-motion/no-JS truth); keep the plain-spoken labels and the disclaimer footnote for legal verticals.
5. **Partners:** each `.partner` swaps initials, plate number, office tag, name/role/bio/admissions. Add a real photo by replacing the `.plate` interior — keep the hairline inner frame so it stays composed.
6. **Vertical shift:** the shell (composed hero / hairline grid / stats band / profile plates / numbered principles / contact split) fits any trust-led professional service — wealth management, architecture, medical specialists, consultancies. Swap "Admitted 20XX" for the vertical's credential line.
7. **Keep it un-templated:** the identity lives in the recurring ampersand + Fraunces italic accents; if you change faces, invent an equivalent single typographic signature or the page collapses into a generic "elegant serif" template.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
