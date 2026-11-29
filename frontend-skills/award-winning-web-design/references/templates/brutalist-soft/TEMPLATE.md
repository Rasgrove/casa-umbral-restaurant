# Template — Maker Tool · Soft Brutalism

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** indie SaaS / maker tool / creator product (demo: "Doughsheet", a no-code tool that turns a spreadsheet into a shippable app).
**Aesthetic direction:** Soft Brutalism — the 2026 evolution of Neo-Brutalist Pop noted in `../../aesthetic-directions.md` #4 and `../../color-texture-atmosphere.md` §4. Same hard, zero-blur offset shadows and thick borders, but softened: rounded corners, pastel fills, tinted (never pure-black) ink, and exactly ONE bold accent. Friendly-confident indie energy — warmer and less aggressive than the sharp-cornered `ecommerce-neo-brutalist` sibling.
**Mechanisms stolen:** the hard-shadow "snap" hover from Neo-Brutalism (`translate` into the shadow) is the single signature move, re-skinned with rounded corners + pastel shadow colors; a faint 3.5% multiply grain (per the color-texture "ship a grain layer" law) keeps the pastels from going flat; a live in-card "applet" gives the hero product card a real interactive beat.

## What's in it
Preloader (counter + pastel bar + mask reveal) · sticky blur header with scroll border · marquee · playful hero (bold serif claim, line-reveal, try-it CTA, soft-brutalist product card that shows a mini spreadsheet generating a live tip-splitter applet, plus rotated stickers) · features grid (rounded bordered cards with hard pastel shadows + hover-snap, one wide hero cell) · how-it-works 3-step with numbered badges and connector arrows · pricing (3 tiers, middle featured with badge) · testimonial wall (CSS masonry via `columns`, rotating pastel fills) · big rounded CTA with blurred blobs · four-column footer · custom cursor (desktop) · mobile overlay menu · aria-live toast.

## Craft floor (already met)
`prefers-reduced-motion` reset + per-effect fallbacks (blobs, line reveal, live-applet pulse) · `prefers-reduced-transparency` (drops header blur) + `prefers-contrast` (kills grain, darkens soft ink) branches · `:focus-visible` rings · single `<h1>` · semantic landmarks (`header`/`main`/`footer`/`nav`/`section`) · aria-live toast · `100svh` hero · IntersectionObserver reveals with a no-IO fallback · responsive (920/560 breakpoints) · custom cursor gated behind `(hover:hover) and (pointer:fine)` and hidden under reduced-motion · descriptive `aria-label` on the product-card graphic, `aria-hidden` on decorative SVG/stickers/blobs.

## Design tokens
- **Palette (pastel fills + one bold accent):** `--paper:#fbf6ef` · `--ink:#241c2b` (violet-tinted, not `#000`) · pastels `--lilac:#e7ddff` `--mint:#cdf2df` `--peach:#ffe0cf` `--sky:#d3ecff` `--butter:#fff0c2` `--rose:#ffd7e6` · accent `--accent:#ff5d73` (coral, the one loud voice) + `--grape:#7c5cff` support.
- **Type:** Fraunces (900 / display — soft high-`opsz` serif) + Space Grotesk (400–700 body/UI) — Google Fonts, with Georgia/system-serif and system-sans fallbacks.
- **Signature CSS:** `border:2.5px solid var(--ink)` + `border-radius:18px` + `box-shadow:7px 7px 0 var(--ink)` and hover `transform:translate(7px,7px); box-shadow:0 0 0` — the soft-brutalist snap. Tokens `--edge` / `--pop` / `--radius` drive it globally.

## How to adapt (swap points)
1. **Brand:** replace "Doughsheet" logo/mark SVG, hero claim + subcopy, feature copy, plan names ("Crumb/Baker/Bakery"), testimonials, footer — and the baking pun voice if it doesn't fit.
2. **Palette:** retune the pastel tokens, but keep the rule — many soft pastel *fills* + exactly ONE bold `--accent`. Pastels alone read as generic; the single loud accent + hard shadow is what makes it soft-*brutalism*. Keep body text on `--paper`/pastels at AA (the tinted `--ink` on every fill clears 4.5:1).
3. **Hero product card:** the `.pcard` is the showpiece — swap the mini `.sheet` rows and the live `.applet` output for whatever your product actually does (a form preview, a dashboard tile, a chat bubble), and repoint the `splits[]` array in the JS demo.
4. **Vertical shift:** the shell (header/marquee/hero-with-product-card/features/how-it-works/pricing/wall/CTA/footer) fits any indie SaaS, creator tool, or DTC-software product — swap the "spreadsheet → app" story for your own three-step "how it works" and the feature cards for your real value props.
5. **Keep it un-templated:** if a logo swap would make it any other pastel SaaS, change the signature move or a type/color decision (per the direction's "AI/template tell") — e.g. re-cut the accent hue, rotate the stickers differently, or give the product card a different live beat.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
