# restaurant-bright-appetite

**File** — a single self-contained `index.html`. All CSS/JS inline; no build step; no CDN JS. Every image is inline SVG or a CSS gradient, so it renders fully offline. Only external request is the Google Fonts `<link>` (Fredoka / Hanken Grotesk / Space Mono), with a full system-font fallback stack.

**Vertical** — Casual neighbourhood restaurant / café / bakery / brunch spot. Demo brand: **PIMENTO**, a bright all-day Mediterranean kitchen & café.

**Aesthetic direction** — *Bright appetite-forward light editorial.* The deliberate light OPPOSITE of the two existing food templates (`finedining-dark`, `hospitality-liquid-glass`), both of which are dark/upscale. Warm apricot-wash canvas, espresso-plum ink, ONE saturated true-poppy RED accent, a fresh leaf-green used only as a functional dietary tint, and a rounded grotesque display (never a serif). See `../../aesthetic-directions.md` (light editorial / friendly rounded) and the food rows in `../../gallery-by-vertical.md`.

**Anti-slop stance** — This template exists to dodge the food-vertical defaults. It is NOT cream `#F4F1EA` + serif + terracotta: the base is a saturated apricot (`#FFEBD6`), the display is a rounded grotesque, and the red is a hot poppy/paprika (`#EE2C14`), explicitly not a muted terracotta. It also avoids the forest-green + amber tell — green appears only as a small functional chip/tag colour, never as a co-lead. One accent leads; everything else is quiet.

**Mechanisms stolen (mined, not lifted)**
- Filterable product list with live counts — the reusable *commerce* pattern behind any faceted catalogue, here applied to a menu.
- Dotted-leader price lines (the editorial menu tell) from `finedining-dark`, re-set in mono tabular figures on a light ground.
- Rotating "today's special" card (a lightweight, dependency-free carousel with day-seeded first frame).
- Open/closed badge computed from an hours table (shared with `medical-clinic-calm`'s "Open now" idea). The markup ships neutral ("Today's hours"); JS upgrades it to the live state, so no-JS visitors are never told the venue is open.

## What's in it (section by section)

1. **Header** — fixed, blur-on-scroll; wordmark, primary nav, an hours badge (neutral **Today's hours** in the markup, upgraded to live **Open now** / **Opens 08:00 today** by JS), a Reserve button, and a hamburger → full-bleed poppy overlay on mobile.
2. **Hero** — `100svh`; a big rounded-grotesque headline with one poppy word, an all-day positioning line, dual CTAs, a meta row, and an inline-SVG **sharing platter** (soft egg, roast tomatoes, olives, herbs, lemon) on a CSS radial "plate" with rising steam, a slow spin, and floating sticker chips. A duplicate hours badge sits in the copy.
3. **Marquee** — a poppy band of the café's greatest hits.
4. **Menu (the signature)** — a sticky **filter bar** of chip buttons (Veg / Vegan / Spicy / Gluten-free), each showing how many dishes carry that tag. Chips live-filter a two-column dish list (AND logic), collapse emptied course headers, keep a running "X of N" count with a Clear button, and show a friendly no-results line. Every dish has a dotted-leader price and dietary tags. **Without JS the whole menu is plainly visible and the bar is inert** — no invisibility trap.
5. **Today's special** — a dark inset card with an arced "from the wood oven" seal, a day chip, name/description, was/now price, and dot controls; auto-rotates through the week (paused on interaction, frozen under reduced-motion).
6. **Plates gallery** — six inline-SVG/CSS dishes on rounded bordered cards with a spring lift + slide-up caption on hover/focus.
7. **Story** — copy + facts trio beside an inline-SVG storefront illustration (striped awning, glowing oven, green door) with a hard poppy offset shadow.
8. **Reviews** — three star-row cards (SVG stars, initial avatars) + an aggregate line.
9. **Visit** — hours/where/contact list, an inline **CSS+SVG map** with an animated pin (no external tiles), and a validated reservation form (name, email, date, time, guests, notes) with success/error states.
10. **Footer** — dark espresso-plum, columns, hours badge, big stroked wordmark, honest "invented café" legal line.

## Craft floor (already met)
- Exactly one `<h1>` (hero). Landmarks: `header` / `main` / `footer`, every `section` `aria-labelledby` its heading.
- `:focus-visible` rings (poppy) on every interactive element; chips are real `<button>`s with `aria-pressed`; live regions on the filter count, special card, and form status.
- `prefers-reduced-motion`: universal duration reset **plus** per-effect kills — blobs, steam, plate spin, sticker bob, badge pulse, map-pin drop, marquee and the special's auto-rotate all stop; hover lifts (user-initiated) remain.
- Reveal elements are **visible if JS never runs** — `.reveal` is only hidden under the `.js` class an inline head script adds; IntersectionObserver + a rAF belt-and-suspenders sweep guarantees nothing sticks at `opacity:0`.
- `svh` hero, three responsive breakpoints (920 / 520), `prefers-contrast:more` overrides, tabular-nums prices, fluid `clamp()` type with a rem term for zoom.

## Design tokens
- **Canvas** apricot-wash `#FFEBD6`; panels `#FFF6EE`; cards `#FFDCBB` / `#FFCEA1`.
- **Ink** espresso-plum `#331327`; muted `#754B60`; meta `#9A7385`.
- **Accent (the ONE)** poppy/paprika `#EE2C14`; AA text variant `#C11F0A`.
- **Functional tint** leaf-green `#1F9E5E` / `#127A44` — dietary chips/tags only.
- **Type** Fredoka (rounded-grotesque display) · Hanken Grotesk (body) · Space Mono (prices, labels, meta).

Signature CSS — chips filter to the leaf hue when the tag is dietary, poppy otherwise:
```css
.chip[aria-pressed="true"]{background:var(--poppy);border-color:var(--poppy);color:#fff}
.chip[data-tag="veg"][aria-pressed="true"],
.chip[data-tag="vegan"][aria-pressed="true"]{background:var(--leaf);border-color:var(--leaf)}
.dish.hide{display:none}
.leader{flex:1;border-bottom:2px dotted var(--line-2);transform:translateY(-5px)}
.dish-price{font-family:var(--mono);font-weight:700;color:var(--poppy-deep);font-variant-numeric:tabular-nums}
```

## How to adapt (swap points)
So the result can't be "PIMENTO with a logo swap", change several of these — not just the wordmark:

1. **Brand + copy** — replace `PIMENTO`, the SVG mark, owners (Yara & Tomas), address (Saltmarket Lane), phone/email, and every dish. Rewrite the story and reviews for the real place.
2. **Palette** — retune `--wash` / `--ink` / `--poppy`. Stay bright and light, but move off apricot+poppy: e.g. a bakery in butter-yellow + berry, a taquería in lime-wash + chilli, a brunch spot in mint-wash + tangerine. Keep **one** saturated lead accent and demote the second colour to functional-only. Never drift into cream `#F4F1EA` or muted terracotta.
3. **Display face** — Fredoka is the appetite move; a different rounded grotesque (Baloo 2, Quicksand) or even a warm slab shifts the personality. Do not switch to a serif — that collapses back into the fine-dining default this template avoids.
4. **Filter facets** — swap Veg/Vegan/Spicy/GF for the axes that matter to the venue: course, price band, "chef's favourites", spice level, halal/kosher, kids. The chip/count/clear machinery is generic — just change `data-tag`/`data-tags` pairs and chip labels.
5. **Signature intensity** — the boldness lives in the menu filter + rotating special. If the brief is quieter, keep those and calm the hero (drop the floating stickers, the plate spin, or the offset-shadow buttons). Don't spread boldness to every section.
6. **Illustrations** — the hero platter, storefront, plate gallery and map are all inline SVG; re-draw them for the real cuisine/room, or the page still reads as PIMENTO.
7. **Hours** — edit the `HOURS` table (per-weekday open/close minutes) so the badge matches; it drives all three badges and the "kitchen till" text. Keep the markup's neutral `Today's hours` / `.pending` state — never hardcode "Open now", or a no-JS visitor is told the venue is open at 3am.

**Signature move** — Menu **filter chips that instantly narrow a two-column dish list** (with per-chip counts + a running "X of N" total + dotted-leader mono prices + spring card-hover), paired with the **rotating daily special**. The menu itself is the interactive centrepiece — and it degrades to a plain, fully-visible list with no JS.

Do not ship the demo brand — clone-and-adapt, never paste as-is.
