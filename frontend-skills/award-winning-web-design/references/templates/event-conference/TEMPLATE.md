# Template — Tech Conference · Grid Signal

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** tech / design conference · summit (demo: "SIGNAL/26", a fictional two-day applied-intelligence summit in Berlin).
**Aesthetic direction:** Swiss Grid Systematic — see `../../aesthetic-directions.md` #11. Exposed 12-column grid as a design feature, flush-left rationality, index numbers (`01 / 02`), tabular mono metadata, and color as data — ONE signal-red accent on warm paper, with an inverted dark schedule board. Deliberately avoids the generic "Shopify-Dawn / linktree-events" default and the banned single-acid-on-void look the skill warns about.
**Mechanisms stolen:** the events thesis — *schedule-first* information architecture — is the spine; countdown + exposed grid + a physical badge/lanyard motif are the single memorable idea (per #11 "the grid itself, exposed" and the catalog rule "one signature element per page"). Grain overlay from `../../color-texture-atmosphere.md`.

## What's in it
Sticky nav that hides on scroll-down + mobile overlay menu · 100svh hero (name, edition, dates, city, dual CTA) with a rise-in line-reveal headline and an inline **SVG badge-on-lanyard** motif · live **flip-free countdown** (days/hours/mins/secs, tabular-nums) anchoring the hero · fire/ticker **marquee** · **speakers grid** (8 cards, procedural geometric avatar plates + role + org, index numbers) · **schedule board** — inverted dark panel, two **day tabs** (real `role="tablist"` with arrow-key nav) switching agenda columns, keynote/break slot variants, mono times + track tags · **venue & travel** with a stylized inline-SVG district map + pinging pin + mono spec rows (venue/transit/stay/access) · **ticket tiers** (3, one featured/inverted) with `→` perk lists · **sponsors** in bordered logo grids by tier (inline-SVG marks) · footer with oversized CTA, newsletter (aria-live status), link columns.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + per-effect fallbacks (title snaps in, reveals forced visible, marquee/pin/cursor killed) · countdown correct at first paint (text-only tick, no animation) · `:focus-visible` rings · single `<h1>` · semantic landmarks (`header`/`main`/`section`/`footer`, labelled sections) · tabs with `aria-selected` + roving arrow keys · aria-live newsletter + skip-link to schedule · `svh` hero · IntersectionObserver reveals with no-JS/no-IO fallback · responsive (1024 / 860 / 520 breakpoints, mobile-first grid collapse) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · all imagery inline SVG/CSS (badge, avatars, map, logos) — zero external assets.

## Design tokens
- **Palette:** `--paper:#f2efe6` · `--paper-2:#e8e4d6` · `--ink:#14130f` · `--ink-2:#45423a` · `--line:#cbc6b6` · `--signal:#e6311a` (THE accent) · `--board:#17160f` (dark schedule board) · `--board-ink:#efeadc` · `--board-mut:#8f8a79`
- **Type:** Archivo (display/UI, 400–900) + Space Mono (metadata/labels/times) — Google Fonts, with Helvetica Neue / system-mono fallbacks.
- **Signature CSS:** exposed `grid-template-columns: repeat(12,1fr)` + section index lockup (`.sec-head` with `border-top`, red `01 /` index, right-aligned mono note); countdown grid `auto repeat(4,1fr)` with tabular-nums; schedule `.slot` grid `128px 1fr auto`; signal accent used only as data/emphasis, never for body text.

## How to adapt (swap points)
1. **Brand:** replace "SIGNAL/26" logo/glyph, hero headline + lead, edition/date/city meta, the badge SVG name/org/seat, footer copy and emails.
2. **Palette:** change the `:root` tokens — keep ONE signal hue + paper + ink; the whole look rests on "color as data," so if you add a second accent the Swiss discipline breaks (per #11). Keep body text ink-on-paper for contrast.
3. **Speakers:** each `.speaker` `<li>` is self-contained — swap name/role/org, the `tag`/`kw` labels, and recolor the inline avatar `<svg>` (they alternate paper/ink/signal fills procedurally; keep the 3-token palette).
4. **Schedule:** the load-bearing section. Each `.slot` is `time / who+what / track-tag`; add `keynote` or `break-slot` class for variants. Duplicate a `.day-panel` + its `.day-tab` (wire `id`/`aria-controls`) to add a third day — the JS tab logic is index-based and picks it up automatically.
5. **Countdown:** set the `target` date string in the script (ISO with offset, e.g. `2026-09-24T09:30:00+02:00`). It self-corrects at load and stops at zero.
6. **Vertical shift:** the shell (nav / hero+countdown / marquee / speakers / schedule board / venue / tiers / sponsors / footer) fits any dated event — music festival, design summit, workshop series, hackathon — swap the "track tags" and spec rows for the relevant taxonomy (stages, ages, skill level).
7. **Keep it un-templated:** the win is schedule-first + one signal accent + the badge motif executed cleanly. If a logo-swap could make it any event site, change the signature (badge → wristband, exposed grid density, or the board inversion) per the direction's "AI/template tell."

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
