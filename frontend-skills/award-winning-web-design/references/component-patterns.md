# Component Patterns — the reusable page-chrome library

Open this for the **structural components every site rebuilds** — headers, overlay menus, footers, hero shells, cards, tabbed nav, accordions, dialogs, popovers, toasts, consent banners — with each pattern shipped as copy-pasteable markup **plus** its accessibility contract, its reduced-motion fallback, and one or two verified exemplars to study. This is the *chrome* layer: the skeleton a page is assembled from.

**This file vs. its siblings — don't confuse them:**
- **This file = component chrome.** Reusable structural blocks (a header, a `<dialog>`, a tablist) and how to build each one accessibly. The WHAT-you-assemble-the-page-from.
- [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) **= pointer micro-interactions.** The lerp engine, custom cursors, magnetic buttons, hover distortion, drag inertia, link-underline animations, form-field feedback, CTA physics, carousels. When a component here needs a cursor-coupled hover or an animated link, it *defers* there — never re-implements it.
- [`typography-and-layout.md`](./typography-and-layout.md) **= grids & type.** The column systems, fluid type scale, and spacing tokens the components sit inside. This file assumes those exist; it doesn't redefine them.

**Scope — in plain words, so nobody hunts here for something that isn't here.** This file covers **page chrome only**: the header, the primary nav, the overlay and mega menu, the footer, the hero *shell*, the card *shell*, the tab strip, the disclosure/accordion *mechanism*, the modal/dialog/drawer, the popover, the toast region, the consent banner. It contains **zero content-section patterns**. There is no marquee/ticker here, no testimonial or quote block, no logo strip, no stat or count-up band, no pricing table, no FAQ *content* section, no image gallery, no timeline or process-steps section. Those are content, not chrome; they belong in [`recipes/`](./recipes/) — the marquee/ticker, the testimonial/quote block, the stat count-up band, the process-step sequence and the pricing tier grid all have shipped recipes today. Before you hand-roll one, read the [Duplication ledger](#duplication-ledger--the-recipe-queue) at the bottom of this file: it lists, with measured counts and the grep beside each, which content sections every template is currently reinventing and which already have a recipe to copy instead.

Every motion in every snippet carries a `@media (prefers-reduced-motion: reduce)` fallback. That is the same law the whole library enforces: components render and function statically first; motion is *added* on top, never load-bearing. Keyboard path and focus management are treated as part of "does the component work at all," not as polish.

> **Currency (re-verify each edit):** native `<dialog>` + `showModal()` is Baseline (all engines since Mar 2022). `<details>`/`<summary>` is universal; `::details-content` + `interpolate-size: allow-keywords` for animated open is Chrome/Edge 129+, **not Baseline** — always ship the closed/open end-states without it. CSS `scroll-state(stuck)` (the `@container` query for stuck sticky elements) is Chrome 133+ only, **not Baseline** — treat as progressive enhancement. `animation-timeline: scroll()`/`view()` is ~85% (Firefox behind a flag), **not Baseline** — keep the JS path. Confirm on MDN Baseline / caniuse before relying on any of these.

---

## (a) Sticky / scroll-shrinking header

Three behaviors people conflate: **condense-on-scroll** (header shrinks/solidifies once you leave the hero), **hide-on-scroll-down / show-on-scroll-up** (the "autohide" pattern that reclaims viewport but returns instantly on intent to scroll up), and **stuck-state styling** (add a shadow/backdrop only once the sticky element has actually stuck). Build the structure with `position: sticky` — never a scroll-listener that toggles `position: fixed`, which causes a layout jump the moment it swaps.

### Structure + condense (JS driver — the portable default)

```html
<header class="site-header" data-state="top">
  <a class="brand" href="/">Studio</a>
  <nav aria-label="Primary">
    <a href="/work">Work</a><a href="/about">About</a><a href="/contact">Contact</a>
  </nav>
</header>
```

```css
.site-header {
  position: sticky; top: 0; z-index: 100;
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--pad, 1.5rem) clamp(1rem, 4vw, 3rem);
  /* animate only compositor-cheap-ish props; height via padding + font-size */
  transition: padding .3s cubic-bezier(.25,1,.5,1),
              background-color .3s ease, box-shadow .3s ease;
}
.site-header[data-state="stuck"] {
  --pad: .75rem;
  background: color-mix(in oklab, Canvas 82%, transparent);
  backdrop-filter: blur(12px);
  box-shadow: 0 1px 0 color-mix(in oklab, CanvasText 12%, transparent);
}
.site-header[data-state="hidden"] { transform: translateY(-100%); }
.site-header { transition: transform .35s cubic-bezier(.25,1,.5,1),
              padding .3s, background-color .3s, box-shadow .3s; }
```

```js
// One sentinel for "stuck", scroll-direction for autohide. No layout reads in a scroll loop.
const header = document.querySelector('.site-header');
const sentinel = document.querySelector('#top-sentinel'); // a 1px div above the header
new IntersectionObserver(([e]) => {
  header.dataset.state = e.isIntersecting ? 'top' : 'stuck';
}).observe(sentinel);

let lastY = 0, ticking = false;
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const y = scrollY;
    // Hide only when scrolling DOWN and past the header's own height.
    if (y > lastY && y > 120) header.dataset.state = 'hidden';
    else if (y < lastY) header.dataset.state = header.dataset.state === 'top' ? 'top' : 'stuck';
    lastY = y; ticking = false;
  });
}, { passive: true });
```

### Progressive-enhancement variant (CSS scroll-driven, zero JS for condense)

Condense purely from scroll position with a `scroll()` timeline — no listener, runs off the main thread. Wrap in `@supports`; the un-enhanced state is the full-size header, which is a perfectly good default.

```css
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .site-header {
      animation: condense linear both;
      animation-timeline: scroll(root block);
      animation-range: 0 160px;      /* condense over the first 160px */
    }
    @keyframes condense {
      to { --pad: .75rem; background: color-mix(in oklab, Canvas 82%, transparent);
           box-shadow: 0 1px 0 color-mix(in oklab, CanvasText 12%, transparent); }
    }
  }
}
```

> **`scroll-state(stuck)` note (Baseline caveat):** Chrome 133+ lets a sticky element style itself *only while stuck* via a container query — `.site-header { container-type: scroll-state } @container scroll-state(stuck: top) { … }`. It removes the sentinel + IntersectionObserver entirely. It is **Chrome-only, not Baseline** as of mid-2026 — use it as an enhancement inside `@supports (container-type: scroll-state)`, never as the sole mechanism.

**Accessibility.** Semantic `<header>` with a `<nav aria-label="Primary">` inside (the label distinguishes it from other navs for screen-reader landmark lists). The **hide-on-scroll header must reappear on any upward scroll AND on focus entering it** — a keyboard user tabbing into a hidden header would otherwise chase an off-screen control; add `header:focus-within { transform: none }`. Ensure the sticky header never covers a focused in-page target: set `scroll-padding-top: <header-height>` on `:root` so anchor jumps and `scrollIntoView` land below it.

```css
:root { scroll-padding-top: 5rem; }
.site-header:focus-within { transform: none; }   /* never hide while focus is inside */
```

**Reduced motion.** Kill the slide and the padding tween; keep the stuck *appearance* (backdrop/shadow) as an instant state change so the affordance survives, and never autohide — a header that vanishes and reappears is motion a reduced-motion user opted out of.

```css
@media (prefers-reduced-motion: reduce) {
  .site-header { transition: none; }
  .site-header[data-state="hidden"] { transform: none; }  /* disable autohide entirely */
}
```

**Exemplars.** [Locomotive®](https://www.awwwards.com/sites/locomotive-r) — condense + restrained header choreography carrying a two-color identity. [Dennis Snellenberg](https://www.awwwards.com/sites/dennis-snellenberg-portfolio) — buttery header/nav behavior inside the GSAP + Lenis portfolio stack.

---

## (b) Full-screen overlay menu + mega-menu

The award pattern: a trigger opens a full-viewport panel, links **reveal in a stagger**, the background is made `inert` (unfocusable and hidden from AT), focus is **trapped** inside, `Escape` closes, and focus **returns to the trigger**. The overlay is the single most common place clones ship a keyboard trap or a focus leak — get this contract exactly right.

```html
<button class="menu-toggle" aria-expanded="false" aria-controls="overlay-menu">Menu</button>

<div id="overlay-menu" class="overlay" hidden>
  <nav aria-label="Full">
    <ul>
      <li style="--i:0"><a href="/work">Work</a></li>
      <li style="--i:1"><a href="/studio">Studio</a></li>
      <li style="--i:2"><a href="/journal">Journal</a></li>
      <li style="--i:3"><a href="/contact">Contact</a></li>
    </ul>
  </nav>
</div>
```

```css
.overlay { position: fixed; inset: 0; z-index: 200;
  background: Canvas; display: grid; place-content: center;
  clip-path: inset(0 0 100% 0); transition: clip-path .6s cubic-bezier(.76,0,.24,1); }
.overlay.is-open { clip-path: inset(0 0 0 0); }
.overlay li { overflow: clip; }
.overlay a { display: inline-block; transform: translateY(110%);
  transition: transform .5s cubic-bezier(.16,1,.3,1); transition-delay: calc(var(--i) * .06s); }
.overlay.is-open a { transform: translateY(0); }
```

```js
const toggle = document.querySelector('.menu-toggle');
const overlay = document.querySelector('#overlay-menu');
let lastFocused = null;

function openMenu() {
  lastFocused = document.activeElement;
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('is-open')); // allow transition
  toggle.setAttribute('aria-expanded', 'true');
  // Make everything EXCEPT the overlay inert (background unfocusable + AT-hidden).
  [...document.body.children].forEach(el => { if (el !== overlay) el.inert = true; });
  overlay.querySelector('a').focus();
  document.addEventListener('keydown', onKey);
}
function closeMenu() {
  overlay.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  [...document.body.children].forEach(el => { if (el !== overlay) el.inert = false; });
  document.removeEventListener('keydown', onKey);
  overlay.addEventListener('transitionend', () => { overlay.hidden = true; }, { once: true });
  lastFocused?.focus();                     // restore focus to the trigger
}
function onKey(e) {
  if (e.key === 'Escape') return closeMenu();
  if (e.key !== 'Tab') return;
  const f = overlay.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
toggle.addEventListener('click', () => overlay.hidden ? openMenu() : closeMenu());
```

> **The trap is nearly free if you use `<dialog>` instead.** `dialog.showModal()` traps focus, adds `::backdrop`, handles Escape, and marks the rest of the page inert — all natively (see §i). Use the manual version above only when the overlay must animate in ways the top-layer makes awkward, or must not be modal.

**Mega-menu.** Same open/close contract, but the panel groups links under headings. Use nested `<nav>` with an accessible name per column (`<nav aria-label="Products">`) or a heading each column is associated with. Each trigger row is a `<button aria-expanded aria-controls>`; only one panel open at a time; `Escape` closes the open panel and returns focus to its button. Do **not** open mega-panels on hover alone — hover-only menus are unreachable by keyboard and flaky on touch; open on click/focus, and if you add hover as an enhancement, gate it behind `(hover: hover)` and add an intent delay so a diagonal mouse path doesn't slam it shut.

**Accessibility.** Trigger is a real `<button>` with `aria-expanded` (false→true) and `aria-controls` pointing at the panel id. Background gets `inert` (not just `aria-hidden` — `inert` also removes it from the tab order). Focus moves into the panel on open and **returns to the trigger** on close. `Escape` closes from anywhere inside. Give the close affordance an accessible name (`aria-label="Close menu"` if it's an icon).

**Reduced motion.** Skip the clip-path wipe and the per-link stagger — appear instantly, links at rest position. The *inerting, focus move, trap, and restore all still run* (they aren't motion). This is the canonical "substitute, don't delete" split: remove the animation, keep the behavior.

```css
@media (prefers-reduced-motion: reduce) {
  .overlay { transition: none; }
  .overlay a { transition: none; transform: none; }
}
```

**Exemplars.** [Active Theory v6](https://www.awwwards.com/sites/active-theory-v6) — full-screen immersive navigation over WebGL. [Obys — DES](https://des.obys.agency/) — editorial full-screen menu with staggered type reveal on a strict grid.

---

## (c) Footer archetypes

The footer is the last thing a juror scrolls to and the first tell of a template. A thin bar of `© 2026 · Privacy · Terms · Twitter` in 12px grey is the **anti-pattern** — it treats the footer as legal boilerplate instead of the page's closing statement. Award footers commit to one of three archetypes:

- **Oversized-type / marquee.** The footer *is* a giant wordmark or a scrolling marquee of the studio name / a "let's talk" line. The type is the design; contact + nav sit small beneath it. (Marquee mechanics — infinite loop, `linear` ease, duplicate track — live in [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) and [`motion-easing-and-timing.md`](./motion-easing-and-timing.md); use a `linear` timing and pause it under reduced motion.)
- **CTA-first.** The footer leads with one conversion line — "Have a project? →" at hero scale — because the scroll-to-bottom user is a high-intent user. Everything else is secondary.
- **Structured sitemap.** For content-heavy / SaaS sites: multi-column link groups under headings, newsletter field, locale switcher, social. Dense but organized — the "we have a lot and it's all navigable" statement.

```html
<footer class="site-footer">
  <a class="footer-cta" href="/contact">Have a project? <span aria-hidden="true">→</span></a>
  <nav class="footer-nav" aria-label="Footer">
    <div><h2>Studio</h2><ul><li><a href="/about">About</a></li><li><a href="/work">Work</a></li></ul></div>
    <div><h2>Contact</h2><ul><li><a href="mailto:hi@studio.com">hi@studio.com</a></li></ul></div>
  </nav>
  <p class="colophon"><small>© 2026 Studio. Built with care.</small></p>
</footer>
```

```css
.footer-cta { font-size: clamp(2.5rem, 8vw, 7rem); font-weight: 600;
  line-height: .95; text-wrap: balance; display: block; }
.footer-nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 2rem; }
.footer-nav h2 { font-size: .75rem; text-transform: uppercase; letter-spacing: .08em; opacity: .6; }
```

**Accessibility.** Wrap in `<footer>` (its `contentinfo` landmark must be a direct child of `<body>`, not nested in another landmark, to be exposed). Link groups use real headings (`<h2>`/`<h3>`) so AT users can navigate the structure; don't fake headings with styled `<div>`s. The oversized wordmark, if decorative and duplicated for a marquee, marks the clone `aria-hidden="true"`. Contact email is a real `mailto:` link, not JS-obfuscated text a keyboard/AT user can't activate.

**Reduced motion.** Freeze any marquee (`animation-play-state: paused` or render it static and non-scrolling); footer reveals collapse to an opacity fade or nothing.

```css
@media (prefers-reduced-motion: reduce) {
  .footer-marquee { animation: none; }   /* show it static, not scrolling */
}
```

**Exemplars.** [Unseen Studio](https://www.awwwards.com/sites/unseen-studio-2025-wrapped) — motion-led oversized-type close. [Locomotive®](https://www.awwwards.com/sites/locomotive-r) — CTA-first footer as the studio's closing handshake.

---

## (d) Hero archetypes catalogue

The hero is the LCP element and the aesthetic thesis. There are a handful of load-bearing archetypes; pick one deliberately, don't default into one.

- **Split-type.** Two-column: oversized headline left, media/subhead right (or a headline broken across a column gutter). Editorial, confident, print-derived. Great for studios and product marketing.
- **Full-bleed media.** Edge-to-edge image/video/WebGL with type overlaid. Cinematic. Requires a legibility scrim (gradient or blur behind the text) and a poster-first paint so LCP isn't a 4MB video.
- **Kinetic headline.** The headline itself is the motion — SplitText line/char reveal, a scroll-velocity type bow, a variable-font weight animation. The type *is* the spectacle. (Mechanics in [`typography-and-layout.md`](./typography-and-layout.md) and [`motion-easing-and-timing.md`](./motion-easing-and-timing.md).)
- **Centered-restraint.** A single centered headline + one CTA in a lot of negative space, done with *intent* — a distinctive typeface, an exact measure, one accent. This is the *disciplined* centered hero, and it is hard to do well; it is NOT the default below.

> **The ONE banned AI-default hero.** A centered `<h1>` + one-line subhead + a primary and a ghost button, on a faint radial-gradient or mesh background, everything `text-align: center`, `max-width: ~640px`, generic. It is the single most-generated layout on the web and it reads as "template" instantly. If you reach for centered, earn it with a real typographic idea (a display face at hero scale, an asymmetric accent, a distinctive measure) — otherwise pick split-type or full-bleed. See the banned-defaults discussion and the earned-restraint alternatives in [`aesthetic-directions.md`](./aesthetic-directions.md).

```css
.hero { min-height: 100svh;               /* svh, not vh — mobile toolbar safe */
  display: grid; align-content: center; }
.hero-split { grid-template-columns: 1.4fr 1fr; gap: clamp(1rem, 4vw, 4rem); }
.hero h1 { font-size: clamp(2.5rem, 1rem + 8vw, 9rem); line-height: .95; text-wrap: balance; }
```

**Accessibility.** Exactly **one `<h1>` per page**, and it should be the hero headline (not a logo, not a nav item). Full-bleed background media is decorative → `aria-hidden` / empty `alt` and never the source of essential text (real text goes in the DOM over it, not baked into the image). Provide a legibility contrast floor (WCAG 1.4.3) over media — test the *worst* frame of a video, not the poster. Never start hero text at `opacity: 0` without a reduced-motion / no-JS reset to `1`, or the headline vanishes for those users and for crawlers.

**Reduced motion.** Kinetic headlines collapse to their final typeset state (no char stagger, no bow); full-bleed video swaps to its poster still (respect `prefers-reduced-motion` AND `Save-Data`); split/centered are static regardless. See [`aesthetic-directions.md`](./aesthetic-directions.md) for the per-direction reduced-motion floor.

**Exemplars.** [Next.js Conf (basement.studio)](https://www.awwwards.com/sites/next-js-conf-1) — restrained editorial shell with one WebGL hero moment. [Obys — Typography Principles](https://www.awwwards.com/sites/typography-principles) — kinetic type as the whole hero identity.

---

## (e) Card / tile hover system (brief — depth lives in interaction file)

The award card is a **mask that clips an over-scaled image**, so on hover the image zooms *within* the tile (the frame stays put, the picture breathes), while metadata **slides up** from the bottom edge and, optionally, the whole thing couples to a custom cursor.

```html
<a class="card" href="/work/atlas" data-cursor-text="View">
  <div class="card-media"><img src="atlas.jpg" alt="Atlas — brand identity" /></div>
  <div class="card-meta"><h3>Atlas</h3><p>Brand identity · 2026</p></div>
</a>
```

```css
.card-media { overflow: clip; border-radius: .5rem; aspect-ratio: 4 / 5; }
.card-media img { width: 100%; height: 100%; object-fit: cover;
  transform: scale(1.02); transition: transform .6s cubic-bezier(.16,1,.3,1); }
.card:hover .card-media img,
.card:focus-visible .card-media img { transform: scale(1.08); }   /* zoom within the mask */
.card-meta { overflow: clip; }
.card-meta p { transform: translateY(120%); transition: transform .4s cubic-bezier(.16,1,.3,1); }
.card:hover .card-meta p,
.card:focus-visible .card-meta p { transform: translateY(0); }    /* slide-up reveal */
```

The **cursor-coupled** layer (a "View" label that follows the pointer, velocity-skewed cursor-following media, WebGL hover distortion) is a pointer micro-interaction — it belongs to and is fully documented in [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) (custom cursors, cursor-following media, WebGL hover distortion). Wire `data-cursor-text` here; implement the cursor there. Do not re-solve it in this file.

**Accessibility.** The whole card is one link/button, not a nest of separately-focusable child links (avoid two tab stops for one card). Mirror every `:hover` with `:focus-visible` so keyboard users get the same reveal. The image `alt` describes the work; metadata revealed on hover must **already be in the DOM** (it's `translateY`-hidden, not `display:none`) so AT reads it regardless of pointer state.

**Reduced motion.** No zoom, no slide — show the metadata at rest and the image at `scale(1)`. The card still fully communicates; it just doesn't animate.

```css
@media (prefers-reduced-motion: reduce) {
  .card-media img, .card-meta p { transition: none; }
  .card-media img { transform: none; }
  .card-meta p { transform: none; }
}
```

**Exemplars.** [Obys — DES](https://des.obys.agency/) — image-in-mask hover with editorial metadata. [Dennis Snellenberg](https://www.awwwards.com/sites/dennis-snellenberg-portfolio) — cursor-coupled project tiles.

---

## (f) Pill / segmented / underline-indicator nav

A row of options where an **animated indicator** (a pill background, an underline, or a segment highlight) slides between the active items instead of hard-cutting. Two modern ways to animate the indicator between positions: **FLIP** (measure First and Last rects, invert the delta as a transform, then play to zero) or a **shared `view-transition-name`** (let the browser tween the indicator between DOM states). Both beat animating `left`/`width` directly.

```html
<div class="seg" role="tablist" aria-label="View">   <!-- role only if these are tabs; see note -->
  <a class="seg-item is-active" href="#grid">Grid</a>
  <a class="seg-item" href="#list">List</a>
  <a class="seg-item" href="#map">Map</a>
  <span class="seg-indicator" aria-hidden="true"></span>
</div>
```

```css
.seg { position: relative; display: inline-flex; gap: .25rem; padding: .25rem;
  border-radius: 999px; background: color-mix(in oklab, CanvasText 6%, transparent); }
.seg-item { position: relative; z-index: 1; padding: .5rem 1rem; border-radius: 999px; }
.seg-indicator { position: absolute; z-index: 0; inset: .25rem auto .25rem 0;
  border-radius: 999px; background: Canvas;
  transition: transform .4s cubic-bezier(.25,1,.5,1), width .4s cubic-bezier(.25,1,.5,1); }
```

```js
// FLIP-free simplest driver: read the active item's rect, drive the indicator's transform+width.
const seg = document.querySelector('.seg');
const indicator = seg.querySelector('.seg-indicator');
function moveIndicator(el) {
  const p = seg.getBoundingClientRect(), r = el.getBoundingClientRect();
  indicator.style.width = `${r.width}px`;
  indicator.style.transform = `translateX(${r.left - p.left - 4}px)`; // 4 = padding
}
seg.querySelectorAll('.seg-item').forEach(el => el.addEventListener('click', (e) => {
  seg.querySelector('.is-active')?.classList.remove('is-active');
  el.classList.add('is-active'); moveIndicator(el);
}));
moveIndicator(seg.querySelector('.is-active'));
addEventListener('resize', () => moveIndicator(seg.querySelector('.is-active')));
```

**View-transition variant (declarative, no measuring):** give the indicator a stable `view-transition-name` and wrap the class-swap in `document.startViewTransition(() => { /* move .is-active */ })`. The browser tweens the indicator's before/after rects for you. Falls back to an instant swap where View Transitions aren't supported. For indicator/stagger *timing values*, see [`motion-easing-and-timing.md`](./motion-easing-and-timing.md).

**Accessibility — pick the right semantics.** If these switch **in-page views/panels**, they are **tabs** → use the §g `role="tablist"` contract (roving tabindex, Arrow keys). If they are **navigation/filters** (change URL or filter a list), they are **links/buttons**, NOT tabs — do *not* add `role="tablist"`; use a `<nav>` + `aria-current="page"` (or `aria-pressed` for toggle buttons). The indicator is decorative (`aria-hidden`); the *active state* must be conveyed non-visually via `aria-current` / `aria-selected`, never by color/position alone.

**Reduced motion.** The indicator jumps to the new position instantly (no slide). The active state is still fully communicated by `aria-current`/color, so nothing is lost.

```css
@media (prefers-reduced-motion: reduce) { .seg-indicator { transition: none; } }
```

**Exemplars.** [Locomotive®](https://www.awwwards.com/sites/locomotive-r) — indicator/microinteraction timing on a single custom ease. [Active Theory v6](https://www.awwwards.com/sites/active-theory-v6) — segmented navigation over a live canvas.

---

## (g) Tabs (roving tabindex + Arrow-key nav)

The WAI-ARIA Tabs pattern: **one** tab stop for the whole group (roving `tabindex`), Arrow keys move between tabs, `Home`/`End` jump to ends, and each tab controls one panel. This is *not* the same as a link nav (§f) — tabs swap panels within the same page without navigating.

```html
<div class="tabs">
  <div role="tablist" aria-label="Account settings">
    <button role="tab" id="tab-profile" aria-selected="true"  aria-controls="panel-profile" tabindex="0">Profile</button>
    <button role="tab" id="tab-billing" aria-selected="false" aria-controls="panel-billing" tabindex="-1">Billing</button>
    <button role="tab" id="tab-team"    aria-selected="false" aria-controls="panel-team"    tabindex="-1">Team</button>
  </div>
  <div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" tabindex="0">…</div>
  <div role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" tabindex="0" hidden>…</div>
  <div role="tabpanel" id="panel-team"    aria-labelledby="tab-team"    tabindex="0" hidden>…</div>
</div>
```

```js
const tablist = document.querySelector('[role="tablist"]');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];
function select(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;                                   // roving tabindex
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
tablist.addEventListener('keydown', (e) => {
  const i = tabs.indexOf(document.activeElement);
  let next;
  if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
  else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
  else if (e.key === 'Home') next = tabs[0];
  else if (e.key === 'End') next = tabs[tabs.length - 1];
  if (next) { e.preventDefault(); next.focus(); select(next); }  // "automatic activation"
});
tabs.forEach(t => t.addEventListener('click', () => select(t)));
```

**Accessibility.** `role="tablist"` wraps `role="tab"` buttons, each with `aria-selected` and `aria-controls`; each `role="tabpanel"` is `aria-labelledby` its tab and `tabindex="0"` (so the panel itself is reachable). Exactly one tab has `tabindex="0"`, the rest `-1` (roving). Arrow keys move; `Home`/`End` jump. Choose **automatic activation** (select on focus — good when panels are cheap) or **manual** (`Enter`/`Space` to select — better when a panel is expensive to render); the code above is automatic. Hide inactive panels with `hidden`, not just CSS, so AT skips them.

**Reduced motion.** If you cross-fade or slide panels on switch, drop that under reduced motion — swap instantly. The `hidden` toggle and focus behavior are unaffected.

```css
@media (prefers-reduced-motion: reduce) { [role="tabpanel"] { animation: none; transition: none; } }
```

**Exemplars.** [Active Theory v6](https://www.awwwards.com/sites/active-theory-v6) — content sections switched inside a stable editorial shell. [Next.js Conf (basement.studio)](https://www.awwwards.com/sites/next-js-conf-1) — clean panelized content on a calm dark grid.

---

## (h) Accordion / disclosure

A disclosure is one expandable region; an accordion is a set of them. Reach for **native `<details>`/`<summary>`** — it's keyboard-accessible, toggles with no JS, and exposes correct state to AT for free. The historical pain (you can't CSS-animate `height:auto`) is now solvable natively.

```html
<details name="faq" class="acc">     <!-- shared name = exclusive accordion (only one open) -->
  <summary>What's your turnaround?</summary>
  <div class="acc-body"><p>Typically two to four weeks…</p></div>
</details>
<details name="faq" class="acc">
  <summary>Do you work internationally?</summary>
  <div class="acc-body"><p>Yes — most of our clients are remote…</p></div>
</details>
```

```css
.acc summary { cursor: pointer; padding: 1rem 0; font-weight: 600;
  list-style: none; display: flex; justify-content: space-between; align-items: center; }
.acc summary::-webkit-details-marker { display: none; }
.acc summary::after { content: "+"; transition: transform .3s ease; }
.acc[open] summary::after { transform: rotate(45deg); }        /* + becomes × */

/* Animated open (progressive enhancement — Chrome/Edge 129+, NOT Baseline) */
@supports (interpolate-size: allow-keywords) {
  @media (prefers-reduced-motion: no-preference) {
    :root { interpolate-size: allow-keywords; }               /* lets height animate to/from auto */
    .acc::details-content {
      block-size: 0; overflow: clip;
      transition: block-size .35s cubic-bezier(.25,1,.5,1), content-visibility .35s allow-discrete;
    }
    .acc[open]::details-content { block-size: auto; }
  }
}
```

**JS fallback (broad support, animates via `grid-template-rows`):** where `::details-content` + `interpolate-size` aren't available, animate a wrapper's `grid-template-rows` from `0fr` to `1fr` — the one trick that animates auto-height everywhere today.

```css
.acc-body { display: grid; grid-template-rows: 0fr;
  transition: grid-template-rows .35s cubic-bezier(.25,1,.5,1); }
.acc-body > * { overflow: clip; min-height: 0; }
.acc[open] .acc-body { grid-template-rows: 1fr; }
```

```js
// Only needed to defer the collapse so the closing animation can play (native <details> snaps shut).
document.querySelectorAll('.acc').forEach(d => {
  const s = d.querySelector('summary');
  s.addEventListener('click', (e) => {
    if (!d.open) return;                                  // opening: let native handle it
    e.preventDefault(); d.classList.add('is-closing');    // closing: play out, then remove [open]
    d.querySelector('.acc-body').addEventListener('transitionend', () => {
      d.open = false; d.classList.remove('is-closing');
    }, { once: true });
  });
});
```

**Accessibility.** `<details>`/`<summary>` give you the button semantics, `aria-expanded` equivalent (the open state), `Enter`/`Space` toggle, and correct focus — for free. Don't bolt `role="button"` or manual `aria-expanded` onto `<summary>`; you'll double up. The `+`/`×` glyph is decorative (it's a `::after`); the state is already conveyed by the native open/closed semantics. For an *exclusive* accordion use the shared `name` attribute (one open at a time, natively — no JS).

**Reduced motion.** The `@supports` block is already gated behind `no-preference`; the `grid-template-rows` fallback needs its own gate. Under reduced motion the panel opens/closes instantly — the disclosure still works perfectly, it just doesn't slide.

```css
@media (prefers-reduced-motion: reduce) {
  .acc-body { transition: none; }
  .acc summary::after { transition: none; }
}
```

**Exemplars.** FAQ/spec disclosures appear across the editorial builds — [Locomotive®](https://www.awwwards.com/sites/locomotive-r) and [Next.js Conf (basement.studio)](https://www.awwwards.com/sites/next-js-conf-1) keep them restrained: a single glyph rotation, one shared ease.

---

## (i) Modal / dialog + drawer (native `<dialog>`)

Native `<dialog>` + `showModal()` gives you, for free, the four things clones get wrong: **focus trap**, **inert background**, **`Escape` to close**, and **top-layer rendering** (above every `z-index`, no stacking-context fights). Use it. Do not hand-roll a modal on a `<div>` unless you have a hard reason.

```html
<button data-open-dialog="signup">Get started</button>

<dialog id="signup" class="dialog" aria-labelledby="signup-title">
  <form method="dialog">
    <h2 id="signup-title">Start the project</h2>
    <label>Email <input type="email" name="email" required autocomplete="email"></label>
    <div class="dialog-actions">
      <button value="cancel" formnovalidate>Cancel</button>
      <button value="confirm">Send it over</button>
    </div>
  </form>
</dialog>
```

```css
.dialog { border: none; border-radius: 1rem; padding: 2rem; max-width: min(90vw, 32rem);
  /* closed state for the entry/exit transition (allow-discrete makes display animatable) */
  opacity: 0; transform: translateY(12px) scale(.98);
  transition: opacity .3s ease, transform .3s cubic-bezier(.16,1,.3,1), overlay .3s allow-discrete, display .3s allow-discrete; }
.dialog[open] { opacity: 1; transform: none; }
@starting-style { .dialog[open] { opacity: 0; transform: translateY(12px) scale(.98); } }
.dialog::backdrop { background: rgb(0 0 0 / 0); transition: background .3s ease, overlay .3s allow-discrete; }
.dialog[open]::backdrop { background: rgb(0 0 0 / .5); backdrop-filter: blur(2px); }
```

```js
const dlg = document.querySelector('#signup');
document.querySelector('[data-open-dialog="signup"]').addEventListener('click', () => dlg.showModal());
// showModal() traps focus, inerts the page, enables Escape, renders in the top layer — all native.
// Scroll-lock the page while open:
dlg.addEventListener('close', () => document.documentElement.style.removeProperty('overflow'));
document.querySelector('[data-open-dialog="signup"]').addEventListener('click',
  () => document.documentElement.style.overflow = 'hidden');
```

**Drawer variant.** Same `<dialog>` + `showModal()`, positioned to one edge — you get identical focus-trap / inert / Escape behavior, only the transform differs (slide from `translateX(100%)`).

```css
.drawer { margin: 0 0 0 auto; height: 100dvh; max-width: min(90vw, 26rem); border-radius: 0;
  transform: translateX(100%); transition: transform .35s cubic-bezier(.16,1,.3,1), overlay .35s allow-discrete, display .35s allow-discrete; }
.drawer[open] { transform: none; }
@starting-style { .drawer[open] { transform: translateX(100%); } }
```

> **Auto-growing textarea (`field-sizing`).** `textarea { field-sizing: content; min-height: 3lh; max-height: 12lh }` grows the field to fit its content and retires the `scrollHeight`-measuring JS auto-resize crutch; pair with `text-wrap` where wrapping matters. Chrome/Edge 123+ (2024), **not Baseline** (Safari/Firefox still shipping) → progressive enhancement: without it the field is a normal fixed textarea, no breakage.

**Accessibility.** `<dialog>` opened with `.showModal()` gets `role="dialog"` + `aria-modal="true"` implicitly; give it an accessible name via `aria-labelledby` (its title) or `aria-label`. `showModal()` moves focus in, traps it, and inerts the page. `Escape` fires the `cancel` then `close` event natively — don't re-implement it. Focus returns to the invoking element on close automatically. A `<form method="dialog">` closes the dialog on submit and reports the pressed button's `value` via `dialog.returnValue`. Never use `.show()` (non-modal — no trap, no inert) where you meant `.showModal()`. Add scroll-lock (`overflow: hidden` on the root) so the background doesn't scroll behind it.

**Reduced motion.** Skip the entry/exit slide+fade — appear/disappear instantly. Everything native (trap, inert, Escape, focus restore) is unaffected because it isn't animation.

```css
@media (prefers-reduced-motion: reduce) {
  .dialog, .dialog::backdrop, .drawer { transition: none; }
  @starting-style { .dialog[open], .drawer[open] { opacity: 1; transform: none; } }
}
```

**Exemplars.** [Cuberto](https://cuberto.com/) — polished dialog/drawer surfaces inside a highly-interactive shell. [Next.js Conf (basement.studio)](https://www.awwwards.com/sites/next-js-conf-1) — restrained modal moments on a fast build.

---

## (j) Toast / notification region

Ephemeral messages that don't steal focus. The region is a **persistent `aria-live` landmark** you inject messages into (not a fresh live region per toast — screen readers may miss late-created ones). Auto-dismiss, **pause-on-hover / focus**, and stack newest-nearest.

```html
<!-- Present in the DOM from page load; toasts are appended into it -->
<div class="toasts" role="region" aria-label="Notifications" aria-live="polite" aria-atomic="false"></div>
```

```css
.toasts { position: fixed; inset: auto 1rem 1rem auto; z-index: 300;
  display: flex; flex-direction: column-reverse; gap: .5rem; width: min(90vw, 22rem); }
.toast { padding: .875rem 1rem; border-radius: .75rem; background: Canvas;
  box-shadow: 0 8px 30px rgb(0 0 0 / .12);
  transform: translateY(8px); opacity: 0; transition: transform .3s cubic-bezier(.16,1,.3,1), opacity .3s; }
.toast.is-in { transform: none; opacity: 1; }
.toast.is-out { opacity: 0; transform: translateY(8px); }
```

```js
const region = document.querySelector('.toasts');
function toast(message, { duration = 4000, type = 'polite' } = {}) {
  region.setAttribute('aria-live', type);              // 'assertive' only for errors
  const el = document.createElement('div');
  el.className = 'toast'; el.role = 'status'; el.textContent = message;
  region.append(el); requestAnimationFrame(() => el.classList.add('is-in'));

  let remaining = duration, start = performance.now(), timer = setTimeout(dismiss, remaining);
  function pause() { clearTimeout(timer); remaining -= performance.now() - start; }
  function resume() { start = performance.now(); timer = setTimeout(dismiss, remaining); }
  function dismiss() {
    el.classList.add('is-out');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
  }
  el.addEventListener('pointerenter', pause);          // pause-on-hover
  el.addEventListener('pointerleave', resume);
  el.addEventListener('focusin', pause);               // pause-on-focus (keyboard)
  el.addEventListener('focusout', resume);
  return dismiss;
}
```

**Accessibility.** The live region exists in the DOM **before** any toast is added (`aria-live="polite"`, `role="region"` with an accessible name). Use `polite` for confirmations, `assertive` (sparingly) only for errors that must interrupt. Auto-dismiss timing must be generous or pausable — WCAG 2.2.1 (Timing Adjustable): a message that vanishes before it can be read fails. **Any action inside a toast (an "Undo" button) must be keyboard-reachable**; a toast with an action should not auto-dismiss so fast the keyboard user can't Tab to it — pause on `focusin` handles this. Don't move focus to the toast (it's not a dialog); let AT announce it via the live region.

**Reduced motion.** Slide-in becomes an instant appear; the auto-dismiss and pause behavior are unchanged.

```css
@media (prefers-reduced-motion: reduce) { .toast { transition: none; transform: none; } }
```

**Exemplars.** In-product status/notification surfaces on fast dark SaaS shells — the [Next.js Conf (basement.studio)](https://www.awwwards.com/sites/next-js-conf-1) build's restraint is the reference register: quiet, non-blocking, one accent.

---

## (k) Cookie / consent banner (done tastefully)

Legally often required, almost always a UX wound. The tasteful version is **non-blocking** (doesn't trap the page or hijack focus on load), **keyboard-reachable**, **honors reduced motion**, and offers a real "Reject all" with the same prominence as "Accept" — no dark patterns.

```html
<div class="consent" role="region" aria-label="Cookie consent" hidden>
  <p>We use cookies to measure traffic. <a href="/privacy">How we use them ↗</a></p>
  <div class="consent-actions">
    <button data-consent="reject">Reject all</button>
    <button data-consent="accept" class="is-primary">Accept</button>
    <button data-consent="prefs">Manage</button>
  </div>
</div>
```

```css
.consent { position: fixed; inset: auto 1rem 1rem 1rem; z-index: 250;
  max-width: 32rem; margin-inline: auto; padding: 1.25rem;
  background: Canvas; border-radius: 1rem; box-shadow: 0 8px 30px rgb(0 0 0 / .15);
  transform: translateY(1rem); opacity: 0; transition: transform .35s cubic-bezier(.16,1,.3,1), opacity .35s; }
.consent.is-in { transform: none; opacity: 1; }
.consent-actions { display: flex; gap: .5rem; margin-top: 1rem; }
.consent-actions button { flex: 1; }                 /* equal weight — no dark pattern */
```

```js
const consent = document.querySelector('.consent');
if (!localStorage.getItem('consent')) {
  consent.hidden = false; requestAnimationFrame(() => consent.classList.add('is-in'));
}
consent.addEventListener('click', (e) => {
  const choice = e.target.dataset.consent; if (!choice) return;
  localStorage.setItem('consent', choice);
  consent.classList.remove('is-in');
  consent.addEventListener('transitionend', () => consent.hidden = true, { once: true });
});
```

**What NOT to do (the dark-pattern list):**
- A full-screen modal that **blocks the whole page** and traps focus until the user consents — coercive, and it tanks LCP.
- **"Accept" bright and huge, "Reject" a grey text-link** (or buried two clicks deep behind "Manage"). Reject must be as reachable and as prominent as Accept.
- **Pre-ticked** non-essential consent checkboxes (illegal under GDPR).
- A banner that **steals focus on load** or auto-scrolls the page.
- **Nag re-prompting** on every navigation after a choice was made.
- Wall-of-text that hides the actual choices below the fold.

**Accessibility.** `role="region"` with an accessible name, but **non-modal** — do not `inert` the page or trap focus (the banner is not a dialog; the user must be able to keep reading and decide). Buttons are real `<button>`s, keyboard-reachable, focus order sane. If you offer a granular "Manage" panel, *that* can be a proper `<dialog>` (§i) with a focus trap. Store the choice so it never re-prompts.

**Reduced motion.** Slide-up-in becomes an instant appear.

```css
@media (prefers-reduced-motion: reduce) { .consent { transition: none; transform: none; } }
```

**Exemplars.** No award gallery leads with its cookie banner — the reference is negative: the restrained, fast builds like [Next.js Conf (basement.studio)](https://www.awwwards.com/sites/next-js-conf-1) and [Locomotive®](https://www.awwwards.com/sites/locomotive-r) keep consent quiet, bottom-anchored, and out of the way, never a full-screen wall.

---

## (l) Popover — light-dismiss menu / tooltip

The native **Popover API** renders a panel in the **top layer** with **light-dismiss** (click-outside + `Escape`), one-open-at-a-time management, and implicit ARIA — no JS, no `z-index` fights. A `<button popovertarget>` invoker toggles a `<div popover>`; the browser wires the rest. `popover="auto"` is the default: light-dismiss, and opening one auto-closes other open auto popovers. `popover="manual"` opts out of both — it stays open until explicitly toggled (use for a persistent panel). The invoker↔popover bond (`popovertarget` → panel `id`) gives the button implicit `aria-expanded`/`aria-details` for free. Tether it to the invoker with CSS Anchor Positioning ([`motion-and-scroll.md`](./motion-and-scroll.md) §19) instead of measuring rects in JS; entry/exit animates via `@starting-style` + `transition` with `allow-discrete` on `display` plus the `overlay` property, so the panel stays in the top layer through its exit ([`motion-and-scroll.md`](./motion-and-scroll.md) §17). Under reduced motion, drop the transition — the panel still shows/hides instantly.

```html
<button popovertarget="menu" style="anchor-name:--inv">Options</button>
<div id="menu" popover style="position-anchor:--inv; position-area:bottom span-right">
  <a href="/edit">Edit</a><a href="/duplicate">Duplicate</a><a href="/delete">Delete</a>
</div>
<style>
  [popover] { margin:0;   /* top-layer, anchor-tethered — not UA-centered */
    opacity:0; transform:translateY(-6px);
    transition: opacity .2s, transform .2s, overlay .2s allow-discrete, display .2s allow-discrete; }
  [popover]:popover-open { opacity:1; transform:none; }
  @starting-style { [popover]:popover-open { opacity:0; transform:translateY(-6px); } }
  @media (prefers-reduced-motion: reduce) { [popover] { transition:none; } }
</style>
```

**A11y — an `auto` popover is NOT a modal substitute: it has no focus trap and does not inert the page. Use it only for menus, tooltips, and disclosures; for a true modal (focus trapped, background inert) use `<dialog>` + `showModal()` (§i).**

**Support.** Baseline 2024 — Chrome 114+, Safari 17+, Firefox 125+.

---

## Component pre-ship checklist

Run this on **every** component before it ships. It is the per-component mirror of the site-wide gate in [`craft-and-performance.md`](./craft-and-performance.md).

- [ ] **Semantics first.** Native element where one exists (`<button>`, `<dialog>`, `<details>`, `<nav>`, `<header>`, `<footer>`) before a `<div role="…">`. A styled `<div>` with a click handler is a bug.
- [ ] **Full keyboard path.** Every action reachable and operable by keyboard alone: Tab order sane, `Enter`/`Space` activate, Arrow keys where the pattern calls for them (tabs, menus), `Escape` closes overlays/dialogs.
- [ ] **Focus management.** Overlays/dialogs/menus: focus moves in on open, is trapped, and **returns to the trigger** on close. `inert` (not just `aria-hidden`) on the background of modal surfaces.
- [ ] **`:focus-visible` everywhere.** A visible, branded focus ring on every interactive element; never bare `outline: none` without a replacement. (See [`craft-and-performance.md`](./craft-and-performance.md) accessible-states gate.)
- [ ] **State conveyed non-visually.** `aria-expanded`, `aria-selected`, `aria-current`, `aria-live` — active/open/selected state must survive with color and position ignored.
- [ ] **Reduced-motion fallback.** A `@media (prefers-reduced-motion: reduce)` block on every animated component that removes the *motion* while keeping the *behavior* (substitute, don't delete).
- [ ] **No layout shift.** Sticky headers use `position: sticky` (not a fixed-swap jump); media has intrinsic dimensions / `aspect-ratio`; toasts/consent are `position: fixed` and don't reflow content. Target CLS < 0.1.
- [ ] **Progressive enhancement gated.** Anything not-Baseline (`scroll-state`, `::details-content` + `interpolate-size`, `animation-timeline`) sits behind `@supports`, with the un-enhanced state fully functional.

---

## Duplication ledger — the recipe queue

What the chrome layer deliberately leaves out, each template then hand-rolls on its own. This is the measured backlog: **which content sections are being independently reimplemented, how many times, and which already have a recipe to copy instead**.

> **Read the numbers as a dated snapshot, not a constant.** Re-measured **2026-07-28** against `references/templates/*/index.html` — **61 files, one per template** (every template directory has exactly one `index.html`; verified, no orphans). Earlier rounds printed **49**, then **52**, then **58** earlier the same day; the library grows, so **every count on this page drifts and goes stale.** Re-run the block below before you trust a row; when the numbers and the templates disagree, the templates win. **And measure on section markup, not on class names.** A proxy that demands specific class names (`process-step`, `step-num`) *undercounts* badly — it only finds sections whose author happened to pick your vocabulary. A proxy that greps a bare word *over*counts just as badly, on nav labels, prose, CSS comments and custom-property names. Both failures are demonstrated in the block below with live commands.

| Content section | Templates hand-rolling it | Signal used (proxy caveats) | Recipe today | Queue |
|---|---|---|---|---|
| **Marquee / infinite ticker** | **38 / 61** (32 by name; 35 by continuous-track transform; 38 union) | `marquee\|ticker` identifier **or** `translateX(-50%\|-100%)` / `translate3d(-50%\|-100%` — the duplicated-track loop. Excludes the `translate(-50%, -50%)` centering idiom. | [`recipes/marquee-ticker.md`](./recipes/marquee-ticker.md) | covered — adopt, don't re-cut |
| **Process / steps / "how it works"** | **20 / 61** | *Structural:* a `class`/`id` naming the section — `how-it-works\|process\|timeline\|roadmap\|step(s)`. 19 of the 20 hand-inspected as real step sequences (the 20th arrived with the 58→61 growth and has NOT been eyeballed) (`<ol class="steps">`, `.step__num`, `.proc-step`, `.craft-step`, `.howstep`), zero prose false positives. **Supersedes the old `process-step\|step-(num\|index\|card\|item)` proxy, which returns 5 — a 15-template undercount** because it demanded one vocabulary. | [`recipes/process-step-sequence.md`](./recipes/process-step-sequence.md) — **shipped 2026-07-28**; its §0 re-derives this at the 58-file denominator (19 / 58) and adds the sub-census (5 use `<ol>`, 3 generate the numerals from a counter, 4 ship a dead `counter-reset`, 3 draw a connector, 12 go blank with no JS) | covered — adopt, don't re-cut |
| **Testimonial / quote block** | **24 / 61** | literal `<blockquote` element (the 13 files that use the word `testimonial` were verified inside the 23 at the 58-file pass; the 24th is unverified) | [`recipes/testimonial-quote-block.md`](./recipes/testimonial-quote-block.md) | covered — adopt, don't re-cut |
| **Stat / count-up band** | **16 / 61** | `count-up`, `data-(count\|target\|to\|num)=`, `.stat-(num\|value\|figure)`, `stat-(band\|strip\|row\|grid)` | [`recipes/scroll-count-up.md`](./recipes/scroll-count-up.md) | covered — adopt, don't re-cut |
| **Pricing / tier grid** | **11 / 61** index pages — **12 templates** once the library's one non-index page is counted (see caveat below the table) | *Structural:* `class`/`id` of `pricing\|tier\|plan` (`.tier`, `.plan`, `#pricing`, `#plans`). Deliberately **excludes bare `price`**, which matches a product price on any e-commerce card (26 files) and is not a tier grid. **The word-only `pricing\|price-(card\|table\|tier\|grid)` proxy returns 15 and is not a superset — it fails in *both* directions**: 6 of its hits are nav labels, prose ("shifts traders are pricing in"), and a CSS comment, while it *misses* 4 real tier grids that never spell the word (`event-conference`, `festival-maximalism`, `senior-living-largeprint`, `wedding-modern-editorial`). The two proxies agree on only 7 files. | [`recipes/pricing-tier-grid.md`](./recipes/pricing-tier-grid.md) — **shipped 2026-07-28**; re-measured over `*/*.html` (59 files) rather than index pages, so its §0 counts the `payroll-pricing-ledger/pricing.html` grid this row's caveat warns about | covered — adopt, don't re-cut |
| **Person / roster grid (team · staff · speakers · hosts · trainers)** | **10 / 61** — hand-verified: the structural proxy returns **11**, of which **2 are false positives** and **1 real roster is missed** | *Structural:* a `class`/`id` naming the section — `team\|staff\|people\|crew\|roster\|host(s)\|speaker(s)\|member(s)` as a whole class value, a `-grid\|-list\|-row\|-wrap` container, or a section `id`. **Read the 11 hits; do not take the number.** False positives: `portfolio-analog-grain` `#roster-h` labels a *client* roster (`Recognition and clients` — awards, no people) and `senior-living-largeprint` `#h-staff` labels a staffing-**ratio** table (`The ratios, as numbers` — no bios). Miss: `fitness-bold`, a real trainers grid that names nothing `team` (`.coach-grid` / `.coach` / `.por`). **11 − 2 + 1 = 10.** A second proxy (≥2 `role`-classed elements) returns **8** and is neither subset nor superset — it invents one (`logistics-case-study-evidence`, where `.role` is a project *duration*) and misses the three that don't spell it `role`. | [`recipes/person-roster-grid.md`](./recipes/person-roster-grid.md) — **shipped 2026-07-28**; its §0 re-derives this 10 and adds the sub-census (2 use a list container, 9 make the name a heading, **0 make the role a heading**, 9 announce the portrait plate and 8 of those repeat the person's name in it, 5 hover and only 1 mirrors it on focus, 1 builds the whole roster in JS into an empty container, 10 / 10 use the blanket reduced-motion reset) | covered — adopt, don't re-cut |
| **FAQ / accordion *content*** | **8 / 61** by `<details`; **5 / 61** have a `class`/`id` FAQ section | literal `<details` element (only 1 file anywhere uses the word `accordion`) | mechanism only — section **(h)** of this file | low: the mechanism is already here |
| **Image gallery *shell*** | **5 / 61** structural, **~7 true** (10 by bare word; the ~7 is a 58-file hand-inspection, not re-derived at 61) | `class`/`id` containing `gallery`. The bare-word grep returns 10; of its 5 extras, 3 are noise (a venue name "Kōya Gallery", a template description, a section label) but **2 are real gallery sections named for their content, not their type** — `beauty-salon-soft` `#space` and `wedding-modern-editorial` `#spaces`, each labelled `gallery` only in a CSS comment. So the structural 5 is a floor and the honest figure is ~7; **this row is why the old combined "gallery / lightbox / masonry ~10" line was misleading — that count was carried entirely by the word "gallery", and it fused three patterns with wildly different demand.** | partial — [`recipes/filterable-listing-index.md`](./recipes/filterable-listing-index.md) covers facets/sort/empty state, **not** an overlay viewer | low |
| **Lightbox (overlay image viewer)** | **1 / 61** | `lightbox` — one file (`photographer-portfolio`), a genuine implementation | none | **none — do not build.** One consumer is not a recipe. |
| **Masonry** | **0 / 61** | `masonry` — zero matches anywhere | none | **none — do not build.** |
| **Credibility strip (clients / partners / sponsors / stockists)** — was "Logo strip / trusted by" | **9 / 61** | *Structural, on the RELATIONSHIP:* `class="(clients?\|partners?\|sponsors?\|stockists?)"`, `class="…(clients?\|partners?\|sponsors?\|stockists?)-(grid\|row\|list\|strip\|wall\|band\|marquee)"`, `id="(clients?\|partners?\|sponsors?\|stockists?)(-h\|-title)?"` → **8**, plus **1** reachable only by heading text (`portfolio-analog-grain`'s `<h2 id="roster-h" class="sr-only">Recognition and clients</h2>`) = **9**. **Supersedes the old `logo-(strip\|wall\|…)` / `trusted-by` / `as-seen` proxy, which returns 2 — a 7-template undercount**, because it demanded the word `logo` in a library with **0 `<img>` elements anywhere**: nobody renders a logo, so authors set the client's name as type and name the container after the relationship. | [`recipes/credibility-strip-without-logos.md`](./recipes/credibility-strip-without-logos.md) — **shipped 2026-07-28**; its §0 re-derives this 9 and adds the sub-census (4 use a `<ul>`, 2 put `aria-label` on a bare `<div>` where it is discarded, 1 injects the strip from JS and is blank without it, 1 is a heading-less landmark, 1 loops, 2 tier) | covered — adopt, don't re-cut |

**Scope caveat — `*/index.html` is not the whole library.** Every count above is over the 61 `index.html` files, one per template. The library currently holds **62** `.html` files: `payroll-pricing-ledger/` also ships a `pricing.html`, and *that* is where its real tier grid lives (`.tier`, `.tier--rec`, `#plans`) — the index page only teases it. So the `*/index.html` convention silently drops one genuine pricing section, and will drop more the moment any template goes multi-page. Check with `ls */*.html | wc -l` (62) against `ls */index.html | wc -l` (61) before trusting a row, and re-measure over `*/*.html` when they diverge.

**Corrected ranking of what is still uncovered.** **Nothing is.** The rows that topped this list on 2026-07-28 — **process / steps (20 / 61)**, the largest gap in the library and the row the old ledger got most wrong (it read 4), **pricing / tier grid (11 / 61)**, the **credibility strip (9 / 61)**, which this table had written off at 2 as *"none — do not build"*, and the **person / roster grid (10 / 61)**, which had no row here at all — all shipped recipes that same day and have left the queue. As with marquee, testimonial and count-up before them, a template that now re-cuts any of them by hand is a **review finding, not a gap**. Nothing remaining clears the bar: FAQ content (8) already has its mechanism in §(h) above and needs markup guidance at most; the gallery shell (5 structural, ~7 true) is half-served by the filterable-listing recipe; and lightbox (1) and masonry (0) are explicitly **do-not-build** — writing a recipe for a one-template pattern costs more than it saves. Marquee (38), testimonial (24) and count-up (16) left this queue in earlier rounds on the same terms.

**Read the credibility-strip correction as a warning about this whole table, not as one fixed row.** It is the second time a row here has been off by a factor of three or more for the same reason, and the failure was identical both times: the proxy demanded a **vocabulary** (`process-step`, `step-num`; `logo-strip`, `trusted-by`) instead of describing the **section**. The logo-strip proxy was worse than the process one, because it demanded the word `logo` from a library that contains **zero `<img>` elements** — it could never have matched. When a row reads "do not build", check what its signal is actually asking for before believing it.

Two readings still worth acting on. **First, the marquee remains the library's worst single duplication** — 38 of 61 templates ship one, and across the set the same one job is spelled with **10 distinct `@keyframes` names** (`marquee`, `scroll`, `scroll-x`, `scrollx`, `scroll-l`, `scroll-r`, `scroll-grid`, `slide`, `strip-slide`, `cueSlide`), so there is no shared vocabulary to grep, lint, or fix once. That is what [`recipes/marquee-ticker.md`](./recipes/marquee-ticker.md) exists to end; the count above measures the pre-recipe debt still sitting in the templates, not new work. **Second, the reduced-motion story behind those marquees is a blanket, not a per-effect fallback**: all **61 / 61** templates contain a `prefers-reduced-motion` block, but **57 / 61** get there via a universal `animation-duration: .01ms !important` (or `animation: none !important`) reset, and only **12 / 61** use `animation-play-state: paused` anywhere. A universal duration reset does not *substitute* for a marquee — it collapses it — which is exactly what the [Component pre-ship checklist](#component-pre-ship-checklist) above forbids: it asks for a block that "removes the *motion* while keeping the *behavior* (substitute, don't delete)". Any looping-strip section must therefore ship a genuine static end-state — a wrapped, readable strip that stays reachable (`overflow-x: auto` if it must still exceed its box) — not a frozen track.

Reproduce or re-measure — run from `references/templates/` (from `references/` the denominator is `ls -d templates/*/ | wc -l`):

```bash
ls -d */ | wc -l                                               # denominator: 61 template dirs
ls */index.html | wc -l                                        # 61 — one index.html each, no orphans
ls */*.html    | wc -l                                         # 62 — the extra is payroll-pricing-ledger/pricing.html

# --- marquee: by name, by continuous-track transform, and the union ---
grep -ilE 'marquee|ticker' */index.html | wc -l                                        # 32
grep -ilE 'translateX\(-(50|100)%\)|translate3d\(-(50|100)%' */index.html | wc -l      # 35
cat <(grep -ilE 'marquee|ticker' */index.html) \
    <(grep -ilE 'translateX\(-(50|100)%\)|translate3d\(-(50|100)%' */index.html) \
  | sort -u | wc -l                                                                    # 38
# the 10 competing keyframe names for that one job
grep -ohE '@keyframes[[:space:]]+[A-Za-z0-9_-]*([Mm]arquee|[Tt]icker|[Ss]croll|[Ss]lide)[A-Za-z0-9_-]*' \
  */index.html | sed -E 's/@keyframes[[:space:]]+//' | sort -u                          # 10 names

# --- process / steps: THE STRUCTURAL COUNT IS THE HONEST ONE ---
grep -ilE 'class="[^"]*(how-it-works|process|timeline|roadmap|steps?)[-_ "]|id="(how-it-works|process|timeline|roadmap|steps?)"' \
  */index.html | wc -l                                                                 # 20  <- use this
grep -ilE 'timeline|roadmap|process-step|step-(num|index|card|item)' */index.html | wc -l  # 5   <- old proxy, UNDERCOUNTS by 15
grep -ilE 'process|steps?|timeline|roadmap|how.it.works' */index.html | wc -l          # 57  <- bare words, USELESS
grep -ilE '\-\-step-' */index.html | wc -l                                             # 48  <- why: the fluid type scale is --step-N

# --- other content sections ---
grep -ilE '<blockquote' */index.html | wc -l                                           # 24
grep -ilE 'testimonial' */index.html | wc -l                                           # 13 (a subset of the 23)
grep -ilE 'count-?up|data-(count|target|to|num)=|\.stat-(num|value|figure)|stat-?(band|strip|row|grid)' */index.html | wc -l  # 16
grep -ilE 'class="[^"]*(pricing|tier|plan)[-_ "]|id="(pricing|plans?|tiers?)"' */index.html | wc -l  # 11 <- tier grids
grep -ilE 'class="[^"]*(pricing|tier|plan)[-_ "]|id="(pricing|plans?|tiers?)"' */*.html \
  | sed 's#/[a-z]*\.html##' | sort -u | wc -l                                          # 12 <- incl. pricing.html
grep -ilE 'pricing|price-(card|table|tier|grid)' */index.html | wc -l                  # 15 <- word-only, NOT a superset:
# the word proxy's 6 misfires and the 4 real tier grids it misses — proxy failure in both directions
comm -13 <(grep -ilE 'class="[^"]*(pricing|tier|plan)[-_ "]|id="(pricing|plans?|tiers?)"' */index.html | sort) \
         <(grep -ilE 'pricing|price-(card|table|tier|grid)' */index.html | sort) | wc -l   # 6 word-only
comm -23 <(grep -ilE 'class="[^"]*(pricing|tier|plan)[-_ "]|id="(pricing|plans?|tiers?)"' */index.html | sort) \
         <(grep -ilE 'pricing|price-(card|table|tier|grid)' */index.html | sort) | wc -l   # 4 structural-only
grep -ilE 'class="[^"]*gallery|id="[^"]*gallery' */index.html | wc -l                  # 5  <- gallery shells (a floor)
grep -ilE 'gallery' */index.html | wc -l                                               # 10 <- bare word, inflated
# inspect the 5-file gap by hand: 3 are noise, 2 are real galleries named #space / #spaces
comm -13 <(grep -ilE 'class="[^"]*gallery|id="[^"]*gallery' */index.html | sort) \
         <(grep -ilE 'gallery' */index.html | sort)                                    # 5 files to eyeball
grep -ilE 'lightbox' */index.html | wc -l                                              # 1
grep -ilE 'masonry' */index.html | wc -l                                               # 0
grep -ilE '<details' */index.html | wc -l                                              # 8
grep -ilE 'class="[^"]*faq[-_ "]|id="faq"' */index.html | wc -l                        # 5

# --- person / roster grid: the proxy is a SHORTLIST, not a count ---
grep -ilE 'class="(team|staff|people|crew|roster|hosts?|speakers?)"|class="[^"]*(team|staff|people|crew|roster|hosts?|speakers?|members?)-(grid|list|row|wrap)|id="(team|staff|people|crew|roster|hosts|speakers|instructors|trainers)(-h|-title)?"' \
  */index.html | wc -l                                                                 # 11 <- READ these, don't count them
# -2 false positives: portfolio-analog-grain (#roster-h = clients/awards),
#                     senior-living-largeprint (#h-staff = a staffing-ratio table)
# +1 miss:            fitness-bold (.coach-grid / .coach / .por — never says "team")
#                                                                                      # = 10 true
# second proxy: >=2 role-classed elements. Returns 8; NOT a superset (see the row).
for f in */index.html; do
  n=$(grep -oE 'class="[^"]*\brole[s]?\b[^"]*"' "$f" | wc -l); [ "$n" -ge 2 ] && echo "$f"
done | wc -l                                                                           # 8

# --- credibility strip: the old proxy vs the structural one (a 7-template undercount) ---
grep -ilE 'logo-?(strip|wall|cloud|bar|row|grid|list|marquee)|client-?logo|partner-?logo|brand-?(strip|row|logos)|trusted-by|as-seen' */index.html | wc -l  # 2  <- old proxy, UNDERCOUNTS by 7
grep -ohE '<img[ >]' */index.html | wc -l                                              # 0  <- why: no images anywhere, so no "logo" vocabulary
# name the RELATIONSHIP, and add the one strip reachable only by heading text
cat <(grep -ilE 'class="(clients?|partners?|sponsors?|stockists?)"|class="[^"]*(clients?|partners?|sponsors?|stockists?)-(grid|row|list|strip|wall|band|marquee)|id="(clients?|partners?|sponsors?|stockists?)(-h|-title)?"' */index.html) \
    <(grep -ilE '<h[1-6][^>]*>[^<]*[Cc]lients' */index.html) | sort -u | wc -l          # 9  <- use this

# --- reduced-motion strategy behind all of the above ---
grep -ilE 'prefers-reduced-motion' */index.html | wc -l                                                        # 61
grep -ilE 'animation-duration:[[:space:]]*\.?0*1?ms[[:space:]]*!important|animation:[[:space:]]*none[[:space:]]*!important' */index.html | wc -l  # 57
grep -ilE 'animation-play-state:[[:space:]]*paused' */index.html | wc -l                                       # 12

# --- which recipes actually exist (still from templates/, hence ../) ---
ls ../recipes/*.md | wc -l                                     # 18
ls ../recipes/process-step-sequence.md ../recipes/pricing-tier-grid.md \
   ../recipes/credibility-strip-without-logos.md               # all three exist — rows above moved to "covered"

# --- the pricing row understates itself on */index.html; re-run it over */*.html ---
ls */*.html | wc -l                                                                    # 62 (not 61)
grep -ilE '(class|id)="[^"]*\b(pricing|tier|plan)s?\b[^"]*"' */*.html   | wc -l        # 12
grep -ilE '(class|id)="[^"]*\b(pricing|tier|plan)s?\b[^"]*"' */index.html | wc -l      # 11
```

Re-run before each recipe round and update the counts in place; a row whose count has dropped because a recipe landed should be moved to "covered," not deleted. **Do not copy a count out of this table into another file without copying the command with it** — downstream files that quote the ledger (e.g. `recipes/marquee-ticker.md`, which still cites the 52-file measurement) go stale silently.

---

## Cross-links

- [`craft-and-performance.md`](./craft-and-performance.md) — the **a11y gate**, Core Web Vitals budgets, focus-state rules, and the site-wide pre-ship checklist these components must pass.
- [`interaction-and-microcopy.md`](./interaction-and-microcopy.md) — the **pointer micro-interactions** these components hook into: custom cursors, magnetic buttons, hover distortion, drag inertia, link-underline animations, carousels, form-field feedback, sticky/expanding CTAs. Component chrome here; pointer physics there.
- [`motion-easing-and-timing.md`](./motion-easing-and-timing.md) — the **easing curves, duration ladder, and stagger math** for every indicator slide, overlay stagger, accordion open, and toast entrance above. Copy the token; don't eyeball a new curve.
- [`typography-and-layout.md`](./typography-and-layout.md) — the **grids and fluid type scale** the hero, footer, and card layouts sit inside.
- [`aesthetic-directions.md`](./aesthetic-directions.md) — the **banned AI-default centered hero** call-out and the earned-restraint alternatives; per-direction reduced-motion floor.
