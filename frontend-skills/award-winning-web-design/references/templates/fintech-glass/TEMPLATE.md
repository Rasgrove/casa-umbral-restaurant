# Template — Fintech App · Liquid Glass (Light)

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS; Google Fonts `<link>` with system fallbacks; all imagery is inline SVG/CSS/gradients).
**Vertical:** fintech / neobank / payments app landing (demo: "Vaultline", a light, trust-first everyday account — "money that finally feels calm").
**Aesthetic direction:** Liquid Glass — see `../../aesthetic-directions.md` #2 and the Glassmorphism 2.0 build in `../../color-texture-atmosphere.md` §3 — in a **LIGHT trust variant**. Specular-edged translucent panes float over a *soft vivid* multi-orb gradient (blue → lilac → mint on a near-white canvas), restrained and numbers/trust-forward rather than the neon dark version. This is the deliberate light counterpart to `../hospitality-liquid-glass/` (which ships the dark, vivid nightlife take of the same direction).
**Mechanisms stolen:** the specular-edge glass surface (`.glass::before` masked 1px gradient border + `.glass::after` inner top-light highlight) is the single signature move; the vividness lives in a 3-orb `mix-blend-mode:multiply` backdrop drifting slowly behind static glass. Trust thesis borrowed from a payments/banking read: numbers-forward, tabular figures everywhere, a real product surface you can operate, and a **printed fee schedule** so "clarity is the product." Deliberately avoids the two Liquid-Glass tells the direction warns about: *plasticky text-on-glass that fails WCAG* (fixed with high-opacity light glass `rgba(255,255,255,.55–.72)` + slate ink `#111726` + a global grain layer) and *glass floating over nothing* (the backdrop is a real animated 3-orb mesh, not a flat fill).

## What's in it
Auto-hiding sticky glass nav (collapses to a hamburger + demo overlay under 920px) · full-`100svh` hero with headline, twin **App Store / Google Play** CTAs, social-proof avatars, and a floating **glass app-preview card** (greeting, live balance, `+4.2%` delta, CSS sparkline, Send/Add/Split quick-action chips, recent-activity list — exposed as one labelled `role="img"`) · security/trust strip (4 cues: encryption, deposit protection, fraud monitoring, regulated) · feature bento (1 hero cell with a 7-bar weekly-spend viz + 3 support cells: auto-save ring, fee-free toggle, freezable debit card rendered in pure CSS) · a **real product surface** — an "Everyday · GBP" account panel with a big tabular balance, a **1W/1M/3M timeframe segmented control that redraws a data-driven SVG area chart**, plus a **transactions panel with working category filters** (All/Income/Food/Transport/Savings) that re-render a day-grouped list from a JS data array · numbers band (4 count-up stats, including an honest `£0` "hidden fees" stat) · pricing (3 plans, featured "Plus") followed by a full printed **fee schedule** table · glass final CTA with store buttons · 4-column footer with an explicit "this is a fictional demo, not a real financial institution" legal line · `aria-live` toast on demo clicks · IntersectionObserver reveals + count-ups.

## Craft floor (already met)
ONE self-contained `index.html`, no build step, no CDN JS, no external images (all SVG/CSS/gradient) · `prefers-reduced-motion` universal reset **plus** real per-effect fallbacks (`.reveal` forced visible, orbs stop drifting, count-ups snap to final value, custom cursor removed, IO paths short-circuit so nothing is ever stuck at `opacity:0`) · `prefers-reduced-transparency` (glass → solid `#f4f6fd`, `backdrop-filter` dropped) and `prefers-contrast: more` (grain off, opaque white glass, ink borders, darkened muted text) gates too · exactly one `<h1>` · semantic landmarks (`header`/`nav`/`main`/`section`×7/`footer`) with real `button`/`a`/grouped controls · skip-link to `#main` · `:focus-visible` accent ring · `aria-label` on brand SVG + app-preview/chart `role="img"` groups, decorative orbs/grain/icons `aria-hidden` · segmented control + filters use `aria-pressed`; timeframe/filter sets are labelled `role="group"` · `aria-live="polite"` toast · `100svh` hero · fluid `clamp()` type keeping the `rem` term (WCAG 1.4.4 zoom) · `tabular-nums` on every money figure · mobile-first with 920px + 560px breakpoints (nav collapses, bento → 2col → 1col, surface/plans/footer reflow to 1 col) · `backdrop-filter` (with `-webkit-` prefix) applied only to small static panels, never the moving orbs · custom cursor gated behind `(hover:hover) and (pointer:fine)` **and** `no-preference`.

## Design tokens
- **Palette (light):** canvas `--bg:#eef2fb` / `--bg-2:#f6f4ff` · ink `--ink:#111726` · `--muted:#5a6478` / `--muted-2:#818aa0` · **one confident accent** `--accent:#3b5bff` (`--accent-deep:#2540d8`) · supporting hues `--iris:#7c9cff` · `--lilac:#b388ff` · `--mint:#34d3a6` (income/positive) · `--coral:#ff7a6b` (spend) · `--gold:#ffc857` · glass `rgba(255,255,255,.55)` / strong `.72` · hairline `rgba(17,23,38,.09)`.
- **Type:** Bricolage Grotesque (soft `opsz` display — headings, balances, big numbers) + Inter (UI/body) — Google Fonts, with `system-ui`/`Segoe UI`/Roboto fallbacks.
- **Signature CSS — the specular light glass:**
  ```css
  .glass{
    position:relative;
    background:rgba(255,255,255,.55);
    -webkit-backdrop-filter:blur(20px) saturate(160%);
    backdrop-filter:blur(20px) saturate(160%);
    border-radius:22px;
    box-shadow:0 14px 40px -20px rgba(37,64,120,.42);
    isolation:isolate;
  }
  .glass::before{ /* specular 1px gradient edge */
    content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;
    background:linear-gradient(140deg,rgba(255,255,255,.98),rgba(255,255,255,.35) 34%,rgba(124,156,255,.18) 60%,rgba(255,255,255,.7));
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
    -webkit-mask-composite:xor;mask-composite:exclude;
  }
  .glass::after{ /* inner top-light highlight */
    content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -14px 30px -22px rgba(37,64,120,.5);
  }
  ```
- **Signature CSS — the soft vivid backdrop:** 3 absolutely-positioned `.orb`s, `filter:blur(58px); mix-blend-mode:multiply` (multiply, not screen — it's a *light* canvas), each a `radial-gradient` in one accent, drifting via `translate + scale` keyframes over 26–34s (gated behind `no-preference`). A `.grain` SVG `feTurbulence` layer at 5% `mix-blend-mode:multiply` sits above the canvas so the pale gradient never bands or looks plasticky.

## How to adapt (swap points)
1. **Brand:** replace "Vaultline" wordmark + the inline checkmark-in-rounded-square SVG logo (`#mg` gradient), the hero `<h1>` + `.glow` span, the lede, social-proof numbers, and all footer copy. Keep the fictional-demo legal line honest to your own authorisations.
2. **Palette:** retune `--accent` (the one confident hue) plus the three orb gradients and `--iris`/`--lilac`/`--mint`; keep 1 dominant + 2 accents and keep glass opacity high enough that slate ink stays ≥4.5:1 (a light-glass tell is text that greys out — verify against the *lightest* orb region). Author orb/area-chart stops `in oklch` if you widen the hue spread (see `../../color-systems.md`).
3. **App-preview card:** the hero's signature object. Edit the greeting, `.balance`, `.balance-delta`, the sparkline `<path>` (`#sg`), the three `.chip`s, and the `.tx` rows — then update the single `role="img"` `aria-label` on `.app-card` so it still describes what's shown.
4. **Product surface (the load-bearing "real CSS product"):** the balance chart is **data-driven** — edit the `SERIES` object (`'7'`/`'30'`/`'90'` arrays) and `buildPath()` scales/redraws automatically; relabel the segmented control if your timeframes differ. Transactions come from the `TX` array (`day`/`name`/`meta`/`amt`/`cat`/`ini`/`c1`/`c2`); the filter buttons read `data-f` against `cat`, so add/rename categories in both places. It's a demo — wire `renderTx`/`setRange` to a real API to ship.
5. **Feature bento:** each `.cell` is self-contained — duplicate/remove and swap the icon, heading, copy, and the in-cell viz (bars / savings ring `stroke-dashoffset` / toggle / CSS card). `.hero-cell` spans 2×2; keep radius + padding consistent so size variety reads as a system.
6. **Numbers band:** each stat is a `[data-count]` element; set `data-count`, optional `data-prefix`/`data-suffix`/`data-decimals`, or `data-fixed="hidden"` for the honest `£0` fee stat. Count-ups fire on scroll via IntersectionObserver and snap to final under reduced-motion.
7. **Pricing & fees:** duplicate a `.plan` (mark one `.featured`), edit price/`.desc`/`<li>` rows (`.muted` + an ✕ icon = "not included"). The **fee schedule** is the trust move — keep it printed in full; edit `.fee-row`s (`.free` = green "Free", `.amt` = a charge).
8. **Vertical shift:** the shell (glass nav / hero + floating card / trust strip / feature bento / balance+transactions surface / numbers / pricing+fees / CTA / footer) works for any consumer-finance or numbers-forward product — budgeting app, crypto wallet, invoicing/expense tool, savings/investing app. Swap the account panel for the relevant surface (portfolio, invoices, goals) and the fee table for the relevant clarity artefact (spreads, rates, limits).
9. **Keep it un-templated:** if the result could be any bank with a logo swap, re-decide the signature move or a type/color choice (per the direction's "AI/template tell") — e.g. change the display face, re-place the orbs asymmetrically, re-weight which accent dominates, or restyle the specular edge angle.

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
