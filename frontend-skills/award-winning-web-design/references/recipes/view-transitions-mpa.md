# Recipe — Cross-document (MPA) View Transitions, CSS-first

**What this builds:** one complete, copy-paste-runnable cross-document View Transition for a real multi-page site — a list page and a detail page that morph into each other with **zero JavaScript framework**, a shared-element handoff (thumbnail → hero), a customized root cross-fade, direction-aware (forward/back) animations via 2025 transition types, and a mandatory reduced-motion kill switch. It degrades to a plain, instant navigation on any browser that doesn't support it — so it is safe to ship as pure progressive enhancement. **When to use:** a marketing site, portfolio, docs, blog, or any content MPA where you want app-like page transitions without adopting a SPA router, Barba, or swup — the browser does the snapshotting for you across a real document navigation.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap selectors, names, colors, and copy for the brief.

> **Cross-links (read alongside):** the same-document (SPA) sibling of this pattern and the collision-avoidance detail live in `motion-and-scroll.md` §14–§15 (View Transitions) — read them if your app has a client router; the CSS here is the cross-document half. Route/layout morph composition (which element persists across states, unique-name-per-snapshot discipline) is `typography-and-layout.md` §8. Before you ship, this must clear the reduced-motion and INP gates in `craft-and-performance.md` — the checklist at the bottom defers to it.

---

## 1. The opt-in — CSS on **both** pages, no framework

Cross-document View Transitions are triggered by the browser during a **same-origin** navigation. There is no `startViewTransition()` call, no router hook, no JS at all for the base case — you opt in with one at-rule that must be present in the CSS of **both** the outgoing and the incoming page:

```css
/* Ships on EVERY page that participates. Missing on either side → no transition. */
@view-transition {
  navigation: auto;
}
```

That's the whole base case. When the user clicks a link to another same-origin page that also declares `@view-transition { navigation: auto }`, the browser snapshots the old page, loads the new one, snapshots it, and cross-fades the root between them — across a genuine document navigation, with the back/forward buttons included for free.

Why this needs no SPA framework: unlike the same-document API (`document.startViewTransition(cb)` in `motion-and-scroll.md` §14, which *you* call around a DOM mutation), the cross-document path is driven by the navigation itself. The browser owns the old/new snapshot lifecycle. A SPA framework exists to keep one document alive and swap views inside it — here you *want* the real navigation, so the framework is dead weight. (Astro's `<ClientRouter />` and Nuxt's `experimental.viewTransition` wrap this in ~2 lines if you're already on those, but they are a convenience, never a dependency — plain `<a href>` + the at-rule above is the primitive.)

Rules the browser enforces, so budget for them:
- **Same-origin only.** Cross-origin navigations never transition.
- **Not on the very first load** — only on navigations *between* participating pages.
- A **~4s timeout** auto-skips the animation (the navigation still completes) if the new page is slow to render its first frame. Don't block first paint on heavy work.

---

## 2. Shared-element morph — thumbnail → hero (unique name per snapshot)

To make one element *morph* (position, size, shape) from the list page into the detail page instead of cross-fading, give the **same** `view-transition-name` to the source element on page A and the destination element on page B. The browser matches the two snapshots by name and tweens between them.

List page — the clicked card's image:

```css
/* list.html — the thumbnail that flies into the detail hero */
.card__thumb[data-id="⟨42⟩"] {
  view-transition-name: hero-media;   /* ⟨shared name⟩ — MUST match the detail page */
}
```

Detail page — the hero image it becomes:

```css
/* detail.html — the hero the thumbnail morphs into */
.detail__hero-img {
  view-transition-name: hero-media;   /* same name → the browser morphs, doesn't cross-fade */
}
```

**The unique-name failure mode (read this twice).** Within a single snapshot, every `view-transition-name` must be **unique**. If two visible elements on the *same* page hold `hero-media` at the same time, the transition **throws and silently aborts** — you get an instant jump with no animation and no obvious error. On a list page this is the default trap: a static rule like `.card__thumb { view-transition-name: hero-media }` tags *every* card. Two fixes:

- **Static, per-item names.** Loop the list and give each card an indexed name so none collide, then only the pair that exists on both pages shares a name:
  ```css
  /* Each card gets its own name; the matching detail hero reuses the clicked one. */
  .card__thumb { view-transition-name: var(--vt-name); }   /* set --vt-name: hero-⟨id⟩ per card */
  ```
  Because unmatched names simply don't morph (they cross-fade with the root), only the card whose name also appears on the detail page animates — exactly what you want.
- **Dynamic, tag-just-in-time.** In the `pageswap` handler (§7) assign the shared name to *only* the clicked element right before the snapshot, and clear it after. This is the collision-avoidance pattern from `motion-and-scroll.md` §14 — use it when indexed names are impractical.

Tune the morph itself by targeting the named group:

```css
::view-transition-group(hero-media) {
  animation-duration: 0.5s;                 /* ⟨morph duration⟩ */
  animation-timing-function: cubic-bezier(0.2, 0, 0, 1);   /* ⟨expo-ish ease⟩ */
}
```

---

## 3. Root cross-fade customization + per-group animations

The default root transition is a cross-fade. Everything not given its own `view-transition-name` is captured into the `root` snapshot pair, and you restyle it with the `::view-transition-old(root)` / `::view-transition-new(root)` pseudo-elements plus your own `@keyframes`:

```css
/* Replace the default root cross-fade with a soft slide-up + fade on the incoming page. */
@keyframes vt-fade-out { to   { opacity: 0; } }
@keyframes vt-slide-in { from { opacity: 0; transform: translateY(⟨24px⟩); } }

::view-transition-old(root) {
  animation: ⟨0.35s⟩ both vt-fade-out;
}
::view-transition-new(root) {
  animation: ⟨0.45s⟩ cubic-bezier(0.2, 0, 0, 1) both vt-slide-in;
}
```

The full pseudo-element tree, so you know what you can target:

```
::view-transition                       (root overlay, covers the viewport)
└─ ::view-transition-group(name)        (one per name — animates size/position)
   └─ ::view-transition-image-pair(name)
      ├─ ::view-transition-old(name)    (outgoing snapshot)
      └─ ::view-transition-new(name)    (incoming snapshot)
```

`root` is just the reserved name for the un-named remainder. Any name you assign in §2 gets the *same* four pseudos, so you animate a specific element's handoff independently of the root:

```css
/* The hero morphs on its own curve while the rest of the page cross-fades. */
::view-transition-old(hero-media),
::view-transition-new(hero-media) {
  animation-duration: 0.5s;
  mix-blend-mode: normal;                 /* isolate — avoid the default plus-lighter double-draw */
}
```

To share one set of rules across many morphing elements *without* inventing a unique name per rule, tag them with `view-transition-class` and target `::view-transition-group(.class)` — confirm `view-transition-class` support on Baseline before relying on it, and keep the per-element `view-transition-name` unique regardless.

---

## 4. 2025 transition types — direction-aware (forward / back)

A back navigation that plays the same forward animation feels wrong. **Transition types** let one page ship several animations and pick one based on navigation direction (or any other signal). Declare the allowed types in the at-rule, and gate the animations behind `:active-view-transition-type()`:

```css
/* Declare which types this page can run. */
@view-transition {
  navigation: auto;
  types: forwards, backwards;             /* ⟨your named directions/intents⟩ */
}

/* Forward nav: new page slides in from the right. Back nav: from the left. */
html:active-view-transition-type(forwards) ::view-transition-new(root) {
  animation-name: slide-from-right;       /* ⟨define these @keyframes⟩ */
}
html:active-view-transition-type(backwards) ::view-transition-new(root) {
  animation-name: slide-from-left;
}
```

The direction is decided in JS on the **incoming** page, read from the **Navigation API**, and applied inside the `pagereveal` event's `viewTransition`. The listener must be a **parser-blocking `<head>` script** (an inline `<script>`, *not* `defer`/`module`) so it runs before first paint — otherwise the transition has already started with no type set:

```html
<!-- In <head> of every participating page, inline and parser-blocking. -->
<script>
  window.addEventListener('pagereveal', (e) => {
    if (!e.viewTransition) return;        // no transition (unsupported / first load) → bail
    const nav = navigation?.activation;   // Navigation API: where we came from
    if (nav?.navigationType === 'traverse') {
      const from = nav.from?.index ?? 0;
      const to   = nav.entry?.index ?? 0;
      e.viewTransition.types.add(to < from ? 'backwards' : 'forwards');
    } else {
      e.viewTransition.types.add('forwards');   // push/replace → treat as forward
    }
  });
</script>
```

`navigation.activation` and `e.viewTransition` are both newer surfaces — **confirm the Navigation API and `pagereveal` on Baseline** at write time and always feature-detect (`navigation?.` / `if (!e.viewTransition) return`). If either is missing the page still navigates; it just doesn't get the directional flourish, which is the correct fallback.

---

## 5. The mandatory reduced-motion gate (non-negotiable)

Any motion here must be killed for users who asked for less. The cleanest hard stop cancels every generated animation — old, new, and group — so the transition collapses to an instant swap:

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

A softer, often-better pattern: wrap the *decorative* `view-transition-name` declarations (the shared-element morphs, the directional slides) in `@media (prefers-reduced-motion: no-preference)` so reduced-motion users fall back to the plain root cross-fade rather than nothing. Reduced motion ≠ no feedback — a quick opacity change is fine; drop translates, scale, and the directional slides.

The load-bearing fact: **with the kill switch above, the transition degrades to an instant navigation and there is zero JS to disable.** The `@view-transition` opt-in still fires, the browser still snapshots, but every animation resolves in 0s, so the user sees a normal page change. Nothing to branch, nothing to tear down.

---

## 6. Browser-support reality check (progressive enhancement, always)

Verify these on **caniuse / MDN Baseline at write time** — do not hardcode a version you didn't just confirm. As of 2026-07:

| Surface | Status (confirm on Baseline) |
|---|---|
| **Same-document** View Transitions (`document.startViewTransition`) | Broadly interoperable — treat as Baseline. This is the SPA path (`motion-and-scroll.md` §14). |
| **Cross-document** View Transitions (`@view-transition`) | **Chromium (Chrome/Edge) 126+** and **Safari 18.2+**. **Firefox has NOT shipped it — it sits behind a flag / experimental** as of mid-2026. Confirm the current Firefox status on Baseline before citing. |
| **Transition types** / `:active-view-transition-type()` | Newer than the base feature — **confirm on Baseline**; feature-detect and treat as enhancement. |
| **Navigation API** (`navigation.activation`) | Chromium-led; **confirm Firefox/Safari on Baseline**. Always `navigation?.`-guard. |

**The fallback is automatic and free.** On any browser without cross-document support (Firefox today, older Chromium/Safari), the `@view-transition` at-rule is simply ignored and the click performs a **normal, instant navigation**. There is no broken state, no black frame, no polyfill to load — which is exactly why this is safe to ship as progressive enhancement and never as a routing dependency. Build the site so it is fully correct with the transition removed, then layer the transition on top.

Do **not** invent version numbers beyond the ranges above; where you're unsure, ship the enhancement guarded and write "confirm on Baseline" rather than a fabricated support claim.

---

## 7. Passing state across the navigation — `pageswap` / `pagereveal`

Two events bracket a cross-document transition and are where you do just-in-time tagging and read outgoing/incoming state:

- **`pageswap`** — fires on the **outgoing** page, right before it's unloaded and snapshotted. Use it to tag the clicked element with the shared name (dynamic pattern from §2) and to read *where we're going* from `e.activation.entry.url`.
- **`pagereveal`** — fires on the **incoming** page, before its first paint. Use it to tag the destination element and to set the transition type (§4).

```html
<!-- Outgoing page: tag the element the user clicked so it morphs. -->
<script>
  window.addEventListener('pageswap', (e) => {
    if (!e.viewTransition) return;
    const url = new URL(e.activation.entry.url);
    const id  = url.searchParams.get('id') ?? url.pathname.split('/').pop();
    const el  = document.querySelector(`.card__thumb[data-id="${id}"]`);   // ⟨clicked thumb⟩
    if (el) el.style.viewTransitionName = 'hero-media';                    // tag just-in-time
    // Names on snapshotted elements auto-reset on unload — no manual cleanup needed here.
  });
</script>
```

```html
<!-- Incoming page: tag the destination hero, then run the directional logic from §4. -->
<script>
  window.addEventListener('pagereveal', (e) => {
    if (!e.viewTransition) return;
    const hero = document.querySelector('.detail__hero-img');   // ⟨destination hero⟩
    if (hero) hero.style.viewTransitionName = 'hero-media';
    // ...direction-aware types.add(...) from §4 goes here...
  });
</script>
```

Both events expose `e.viewTransition` (the same `ViewTransition` object as the same-document API), so you can `await e.viewTransition.ready` to run JS-driven keyframes, or `.finished` to clean up. For plain state hand-off (scroll position, a filter, the clicked id) prefer the URL, `sessionStorage`, or the Navigation API entry — the two documents share no live JS scope.

---

## 8. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **`@view-transition { navigation: auto }` on BOTH pages** — missing on either side silently disables the transition; verify in the CSS that actually ships to each route.
- [ ] **Every `view-transition-name` is unique per snapshot** — no two visible elements share a name on one page (the collision aborts silently); list pages use indexed/per-item names or tag-just-in-time in `pageswap`.
- [ ] **Reduced-motion path verified** — flip the OS flag live: the kill switch (`::view-transition-group(*){ animation: none }`) collapses to an instant nav; decorative names are gated behind `no-preference`.
- [ ] **Works with the transition removed** — the site is fully correct as plain `<a href>` navigations; Firefox and old browsers get instant nav with no broken state (progressive enhancement, never a routing dependency).
- [ ] **Directional logic is optional and feature-detected** — `if (!e.viewTransition) return`, `navigation?.`-guarded; `types` declared in `@view-transition` and gated with `:active-view-transition-type()`.
- [ ] **`pagereveal` / `pageswap` scripts are inline, parser-blocking `<head>`** (not `defer`/`module`) so they run before first paint.
- [ ] **Same-origin + first-paint budget** — transitions only fire same-origin; keep the incoming page's first render under the ~4s auto-skip timeout (don't block paint on heavy JS/data).
- [ ] **No fabricated support numbers** — support claims confirmed on caniuse / MDN Baseline at write time; unsure → "confirm on Baseline", guarded, shipped as enhancement.
- [ ] **Then run the full `craft-and-performance.md` pre-ship checklist** — LCP, INP, focus states, and the reduced-motion gate apply to transitioned pages too.
