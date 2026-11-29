# Template — Editorial · Broken-grid Longform

**File:** `index.html` (single self-contained file, zero runtime dependencies — vanilla JS + modern CSS; Google Fonts `<link>` with full system-serif fallbacks).
**Vertical:** editorial / news / longform — a single feature story for a digital publication (demo: "MERIDIAN", a fortnightly long-form field-reporting title; article: *The Salt Line — Field Notes from the Vanishing Coast*).
**Aesthetic direction:** Scrollytelling Editorial — see `../../aesthetic-directions.md` #22 (sticky media beside a scrolling text spine, serif body, mono datelines). Reworked off the broadsheet-hairline default into a **warm-paper + ink + one oxblood accent** system with real display-serif hierarchy.
**Mechanisms stolen:** the vertical thesis from `../../gallery-by-vertical.md` §2 (the broken-grid + display-serif + sticky-media triad; density and typographic hierarchy over spectacle). Signature move — the `position:sticky` media column against a scrolling text spine — is stolen from **The Goonies** (§2). The engineered broken grid (start on 12 cols, push 1–2 elements off-track into the gutters, keep one stable spine) is stolen from **Hotel Jägerhof** (§2). The type-forward "the serif does the work" restraint draws on **Editorial New** (§2). Deliberately avoids the "Medium-clone" tell the vertical file warns about (one centered 680px measure, one sans at one size, stock hero, zero grid tension).

## What's in it
Sticky masthead + collapsing mobile nav · reading-progress bar · broken-grid hero (off-track kicker in the left gutter, hero-scale display-serif headline with one italic accent word pushed into the right gutter, deck on a rule, right-aligned mono byline, procedural SVG hero plate bleeding into the right gutter) · article body on an **offset** measure (cols 3–10, never dead-center) with a **drop cap** and two **pull-quotes** that break the measure (one off-track left, one off-track right) · sticky section-labels in the left gutter · **the scrollytelling section** — a `position:sticky` media stage pinned beside three scrolling text steps, an IntersectionObserver swaps the pinned SVG visual + caption + progress-ticks per step · a big count-up **stat figure** (7mm) · a "related reads" 3-card grid (all art is inline SVG, offline-safe) · oversized-type dark footer with a subscribe form · custom cursor (desktop only) · aria-live toast.

## Craft floor (already met)
`prefers-reduced-motion` universal reset **plus** a real resting state for every effect (reveals force `opacity:1`, steps force full opacity, stage frames drop transitions, progress bar + cursor hidden) · progressive-enhancement `.js` flag so **no content is ever stuck at `opacity:0` without JS** · `:focus-visible` rings · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`article`/`section`/`footer`) · real `button`/`a` elements · `aria-label`/`role="img"` on every meaningful SVG, `aria-live` subscribe toast, `aria-expanded`/`aria-controls` on the nav toggle · `svh` hero + sticky offsets · IntersectionObserver reveals + scrollytelling phase-swap (graceful no-IO fallback shows all steps + first frame) · responsive (880/520 breakpoints; nav collapses to an overlay, the two-col scrolly stacks, cards go single-column) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and killed under reduced-motion.

## Design tokens
- **Palette:** `--paper:#f2ece0` · `--paper-deep:#e8e0cf` · `--paper-edge:#d9cfb8` · `--ink:#201a15` · `--ink-soft:#4c4238` · `--ink-faint:#8a7d6b` · `--accent:#8e2b2b` (oxblood) · `--accent-ink:#6d1f1f` (darkened for text-on-paper contrast). Warm paper + ink + **one** editorial accent — no terracotta, no second hue.
- **Type:** **Fraunces** (`opsz`/italic display serif — headline at hero scale, pull-quotes, stat, card titles) + **Source Serif 4** (readable text face — body, deck) + **JetBrains Mono** (kickers, captions, figure numbers, datelines, UI). Google Fonts, each with a full system-serif / system-mono fallback stack in the `--font-*` tokens.
- **Signature CSS:** the sticky media spine —
  ```css
  .scrolly-grid{ display:grid; grid-template-columns:1fr 1fr; }
  .sticky-col{ position:sticky; top:12svh; }            /* pinned media */
  .step{ min-height:78svh; opacity:.35; }               /* tall scroll steps */
  .step.is-current{ opacity:1; }                        /* IO sets current */
  .stage-frame{ opacity:0; transition:opacity .7s, transform 1.1s; }
  .stage-frame.is-active{ opacity:1; transform:none; }  /* IO phase-swap */
  ```
  Broken-grid tension: `.grid12{ grid-template-columns:repeat(12,1fr); }`, headline on the full spine, kicker `margin-left:clamp(-8px,-1.4vw,-28px)` and the hero plate `margin-right:clamp(-10px,-2.6vw,-56px)` pushed off-track into the gutters, body `.measure{ grid-column:3 / 10; }` (offset, not centered), pull-quotes on `grid-column:2/12` and `5/13`.

## How to adapt (swap points)
1. **Brand + story:** replace the "MERIDIAN" masthead/logo, the headline (`h1.hero-title` — keep exactly one word in `.em` for the italic accent), deck, byline/date, all body copy, both pull-quotes, the stat, the three related-read cards, and the footer. Invent real copy — the drop cap and pull-quotes only read as editorial with actual sentences behind them.
2. **Palette:** change the 8 `:root` tokens — keep the discipline of **1 paper + 1 ink + 1 accent** (plus tonal steps). If you shift the accent hue, re-derive `--accent-ink` a few shades darker so accent text still passes contrast on paper.
3. **Type:** swap the display face (Fraunces → Playfair Display / Instrument Serif) and/or body (Source Serif 4 → Newsreader / Inter) in the `<link>` and `--font-*` tokens; keep the three-role split (display serif / text face / mono) — collapsing to one face is the Medium-clone tell.
4. **Scrollytelling steps:** each `.step` (text) pairs with a `.stage-frame` (pinned visual) by index; the IO in the script reads `data-step` and toggles `.is-active`/`.on`/`.is-current`. Add/remove a step by adding a matching `.step` + `.stage-frame` + a `#ticks span` — the count is inferred, no magic numbers to change. Replace the inline SVG "photographs" with real `<img>` (keep the `role="img"` alt intent), or keep them procedural for an offline/print feel.
5. **Media plates:** every visual is inline SVG so the file works offline. Swap any `.plate-art` / `.card-plate` SVG for a real image; preserve the `figcaption` + mono `.figno` figure-number pattern — the figure numbering is part of the editorial voice.
6. **Vertical shift:** the shell (masthead / broken-grid hero / offset measure with drop cap + pull-quotes / sticky-media scrolly / big stat / related-reads / footer) fits any single-feature longform — data journalism, an annual report, a case study, a product story, a "year in review." Repoint §2's three "movements" at whatever your story steps through (a timeline, a process, a set of locations).
7. **Keep it un-templated:** if a logo-and-copy swap would make this any publication's article, change a structural decision — where the elements break off-track, the accent hue, the measure offset, or the number of scrolly movements. Editorial identity lives in the *hierarchy and grid tension*, not a wider column.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
