# Validation Gates — the ship / no-ship audit

The library's quality floor, turned into a binary audit you run against a **finished, rendered build**. The 79 winners in `award-winning-gallery.md` don't clear this floor by accident — coordination is what they're scored on — and the fastest way for our own work to slide back into templated defaults is to skip the audit because the build "looks done."

**This file vs. `craft-and-performance.md`:** that file (and its pre-ship checklist) is the *engineering companion* — how to build each piece right, with the code. This file is the *scoreboard* — 65 pass/fail gates that tell you whether you actually did, plus the verdict rules for what happens when you didn't. The gates cross-reference the owning files for every technique; nothing is re-derived here.

---

## When the sweep runs

1. **After build, before "done."** The sweep runs once the build compiles and renders, and *before* you tell anyone — client, teammate, yourself — that it's finished. No deliverable ships without a ledger (below).
2. **Not during design.** Don't build *to* the checklist — a page assembled gate-by-gate is compliance-shaped, not designed. Build from the committed direction (`aesthetic-directions.md`) and the reference files; audit afterward.
3. **After template adaptation.** Starting from a `references/templates/` clone doesn't waive the sweep — templates cleared it at save time, but your edits reopen every gate (and G08 exists precisely for the adaptation step).
4. **After fixes.** A failed gate's fix re-runs that gate *plus its whole category* (fixes leak sideways). Any fix that touches the `:root` token layer re-runs the full sweep.

**Audit the rendered page, not your memory of the source.** Half of these checks are computed values, resize tests, and emulation toggles — they only mean something in a real browser. Reading your own CSS and nodding is not a sweep.

---

## How the gates work

- **Binary.** Each gate states a PASS condition; anything short of it is a fail. A gate that "mostly passes" fails. No partial credit, no weighting.
- **Applicability.** A gate is N/A **only when the feature it tests is absent** (no canvas → the WebGL gates don't apply; no form → G47 doesn't). Inconvenience is not absence. N/A gates leave the denominator.
- **Hard gates (◆).** Nine gates are marked ◆. A ◆ failure blocks shipping at *any* pass rate — they cover the harms (illegible text, broken keyboard, motion that makes people ill, invented claims) that no aesthetic excellence offsets.
- **Direction riders.** A few gates carry a *rider*: a scoped exception for named aesthetic directions (e.g. a maximalist direction spends more color). A rider relaxes **only its own gate, only for that direction** — it is never a general escape hatch, and riders never attach to ◆ gates.
- **The ledger.** Record the sweep as a short block in the delivery notes / PR description — date, applicable count, fails by ID, rate, verdict:

```
GATES · 2026-03-14 · northgate-dental
applicable 56/60 (n/a G08 G40 G51 G53 — from-scratch, no pinning, no canvas)
pass 53 · fail G13 G29 G58 · rate 0.946 · hard ◆ all pass
verdict FIX-FIRST → patch, re-run categories B D H
```

---

## Scoring rubric

**rate = passed ÷ applicable** (N/A gates excluded from both sides).

| Verdict | Condition | What you do |
|---|---|---|
| **SHIP** | rate ≥ 0.95 **and** all nine ◆ gates pass | Done. File the ledger with the deliverable. |
| **FIX-FIRST** | rate 0.80–0.94, **or** rate ≥ 0.95 with any ◆ failure | Patch the failures; re-run each failed gate + its category; token-layer fixes re-run everything. |
| **REDESIGN** | rate < 0.80 | Don't patch. Failure this dense means the *system layer* is wrong — the direction was never committed, color/space/motion were never tokenized. Go back to `aesthetic-directions.md`, recommit, rebuild the token layer, build forward. |

**The repeat rule:** the same gate failing two consecutive fix-first rounds stops being a bug and becomes a diagnosis — treat its whole category as a redesign signal for that subsystem.

---

## The quick sweep (top 12)

For interim checks, design reviews, and second opinions — the twelve highest-yield gates, one browser session, ~10 minutes. **The full sweep still runs before ship.**

| # | Gate | One-breath check |
|---|---|---|
| 1 | G03 | Is it wearing one of the three AI-default looks? |
| 2 | G05 | Is the hero the stock centered pile? |
| 3 | G09 | Count the font families — more than two (+ mono)? |
| 4 | G13 | Body line length inside ~45–75 characters? |
| 5 | G18 ◆ | Contrast on the *worst* region behind the text? |
| 6 | G25 ◆ | Any horizontal scroll, 320→1920? |
| 7 | G26 | Bare `100vh` heroes? |
| 8 | G32 | One ease family + duration ladder, or motion soup? |
| 9 | G36 ◆ | Emulate reduced motion — does the page still deliver? |
| 10 | G41 ◆ | Tab through it blind — visible ring, no traps? |
| 11 | G48 ◆ | Lighthouse: LCP < 2.5s and a real DOM element? |
| 12 | G56 ◆ | Grep for lorem / TODO / demo copy? |

---

## The mechanical sweep (one grep block, run it first)

Before the eyeball sweep, clear the greppable gates in one pass. Every command must return **nothing** — any hit is that gate's fail — except the reduced-motion line, which must return a hit. These are not new gates; each line cites the gate that owns it.

    # G56 ◆ scaffolding text
    grep -riE 'lorem|ipsum|TODO|TBD|placeholder|REMOVE_THIS' src/
    # G16 raw color outside :root  (the one plain fallback line before oklch() is allowed)
    grep -rnE '#[0-9a-fA-F]{3,8}|rgb\(|oklch\(' src/ | grep -v ':root'
    # G03 banned-default palette families  (canonical annotated list: anti-slop.md §2)
    grep -riE '#(F4F1EA|1a1a1a|f59e0b|7c3aed|6d28d9|8b5cf6)|slate-900|indigo-500' src/
    # G26 bare 100vh not used as a dvh/svh fallback
    grep -rn '100vh' src/ | grep -vE 'dvh|svh'
    # G32 hardcoded curves/durations outside the token layer
    grep -rnE 'cubic-bezier\(|ease-in-out|0\.3s' src/ | grep -v ':root'
    # G35 ◆ the reduced-motion reset must EXIST (this line must return a HIT)
    grep -rn 'prefers-reduced-motion' src/
    # G37 layout props inside keyframes
    grep -rnE '@keyframes' -A6 src/ | grep -E 'top:|left:|width:|height:|margin:'
    # G38 duplicate RAF alongside the ticker
    grep -rnE 'requestAnimationFrame|autoRaf' src/
    # G63 opacity:0 awaiting a viewport trigger on the NORMAL path (screenshot-unsafe)
    grep -rnE 'whileInView|IntersectionObserver' -B3 src/ | grep -iE 'opacity:\s*0|opacity=\{?0'
    # G64 filler-verb copy  (canonical verb list: anti-slop.md §4)
    grep -riE 'elevate|unleash|supercharge|revolutioniz|seamless|game-changing' src/
    # G64 fake precision — each hit must trace to the brief (triage, not auto-fail)
    grep -rnE '[0-9]+(\.[0-9]+)?(%|×|x)\b' src/

The last line is triage: a hit is a claim to verify against the brief, not an automatic fail. Every other line fails on any hit (G35 fails on *none*).

---

## A · Identity & distinctiveness (G01–G08, G61–G62)

**G01 · A direction you can name** — PASS: the build commits to one aesthetic direction, statable in a single sentence with no "and" joining two looks. CHECK: say the sentence; then open that direction's entry in `aesthetic-directions.md` and confirm type, palette, motion, and interaction all serve it.

**G02 · One signature move** — PASS: there is exactly one element or mechanic a visitor would describe to a friend — and only one. CHECK: screenshot the hero and the two most-worked sections; can't point at the memorable thing in five seconds → there isn't one; can point at three → effect soup (→ the judging model, `craft-and-performance.md`).

**G03 · Off the default-look treadmill** — PASS: the build isn't wearing any of the three AI-default looks named in `SKILL.md` (cream + high-contrast serif + terracotta; near-black + lone acid accent; hairline-rule broadsheet) — unless the brief explicitly asked. CHECK: computed `background-color` on `body`, `font-family` on `h1`, and the accent token's value, compared against the three fingerprints.

**G04 · The nav is yours** — PASS: the header carries at least one decision that belongs to *this* brief — a type treatment, a motion signature, an unconventional structure — beyond the interchangeable wordmark-left / links / CTA-right scaffold. CHECK: cover the logo in a screenshot; if the header could sit on any other site unchanged, it fails (→ header patterns, `component-patterns.md`).

**G05 · The hero isn't the stock stack** — PASS: the hero is a composition matching a chosen archetype, not the centered pile of eyebrow-pill → headline → subline → two side-by-side buttons; it carries **≤4 text elements** (eyebrow/brand, headline, subtext, one CTA row) and none of the hero-junk defaults — tagline under the CTA, micro trust-strip, price teaser, bullet list, avatar row, version labels, micro-meta; and its dominant visual is a real asset, never a div-built fake product UI or a bare gradient (`anti-slop.md` §6). CHECK: inspect the hero's direct children and their `text-align`/order and count the text-bearing ones; match against the hero archetypes in `component-patterns.md`; grep the hero subtree for a `.dashboard`/`.mockup` built from divs and confirm the LCP visual is a real `<img>`/media (ties to G48).

**G06 · The footer got designed** — PASS: the footer continues the direction — composition, type, one grace note — instead of a bare link-column dump bolted on at the end. CHECK: scroll to it cold and ask whether the same designer made it (→ footers, `component-patterns.md`).

**G07 · One icon language** — PASS: every icon shares one drawn style, and no emoji stands in for a UI glyph. CHECK: open the SVG source of three icons and compare stroke width / corner treatment; search markup for emoji codepoints (`/[\u{1F300}-\u{1FAFF}]/u.test(document.body.innerHTML)`).

**G08 · The template ghost is gone** — PASS (template-adapted builds only): zero traces of the source template's demo brand — names, palette story, copy, image subjects. CHECK: grep the build for every string in the source `TEMPLATE.md` swap table; any hit fails. N/A for from-scratch builds (→ adaptation discipline, `templates/README.md`).

**G61 · Section plan honored** — PASS: the built page matches the committed section plan (design brief field D) — one layout family per section, ≥4 distinct families across 6+ sections, no two consecutive sections sharing a family, max 2 consecutive zigzags. CHECK: list each rendered section's layout family and diff against the brief line by line, the way REDESIGN diffs its acceptance contract (`operations.md` §REDESIGN); any silent deviation fails, a deviation the brief was edited to allow passes (→ the contract, `build-pipeline.md`). N/A only if no brief was committed — itself a BUILD failure.

**G62 · Divergence from the last build** — PASS: this build differs from the previous `IDENTITY` line of the current session on ≥4 of the 6 identity axes (palette family, type pairing, hero architecture, Tier-1 technique, primary CTA treatment, corner language), and shares no palette family with it. CHECK: read the previous `IDENTITY ·` line (`build-pipeline.md`) and tally the changed axes. N/A for the first build of a session. This is the anti-convergence ledger, not the `GATES ·` ledger.

## B · Typography (G09–G15)

**G09 · Two families, tops** — PASS: at most two typeface families (plus an optional mono for code/labels) render anywhere. CHECK: `new Set([...document.querySelectorAll('*')].map(e => getComputedStyle(e).fontFamily.split(',')[0].trim()))` in the console; count the set.

**G10 · The webfont actually renders** — PASS: the intended faces load *and apply* — nobody silently reads the fallback. CHECK: Network tab shows the woff2 at 200; `document.fonts.check('1em <DisplayFace>')` returns `true`; computed `font-family` on `h1` resolves to the intended face.

**G11 · Fluid type, zoom-safe** — PASS: heading sizes come from `clamp()`, and every vw-bearing middle term includes a rem component. CHECK: read the `h1` computed `font-size` at 360px and 1440px (smooth difference, no breakpoint jump); inspect the clamp for the rem term (→ the canonical scale, `typography-and-layout.md` § Fluid type; the zoom rule, `responsive-mobile-craft.md` §4).

**G12 · One scale, matched leading** — PASS: heading sizes step by one modular ratio; display leading is tight (≈0.95–1.15), body leading comfortable (≈1.4–1.7). CHECK: list computed `font-size`/`line-height` for h1→h3 and `p`; consecutive size ratios near-constant (→ `typography-and-layout.md` § Modular scale).

**G13 · Readable measure** — PASS: body text runs roughly 45–75 characters per line at every width. CHECK: on a representative paragraph, `rect.width / (0.5 * fontSize)` approximates chars-per-line; test at 1440px *and* 768px, where unconstrained columns silently balloon.

**G14 · Display type is finished** — PASS: hero-scale headings carry deliberate tracking (usually slightly negative) — not the browser default, which reads loose past ~64px. CHECK: `getComputedStyle(h1).letterSpacing` — `normal` at display size is the tell. *Rider:* terminal/mono directions keep natural machine tracking (→ mechanical precision, `typography-and-layout.md`).

**G15 · Split text waits for fonts** — PASS: any SplitText / kinetic-type init runs after `document.fonts.ready`, so lines split at true widths. CHECK: grep the init for the `fonts.ready` await; hard-reload with cache disabled — a visible re-split jump on the headline fails. N/A without split text (→ `craft-and-performance.md` § font loading).

## C · Color & contrast (G16–G22)

**G16 · Color lives in tokens** — PASS: every color in the stylesheet resolves to a custom property declared in the token block — no improvised values mid-file. CHECK: grep the CSS for raw `#hex` / `oklch(` / `rgb(` outside `:root`; the one sanctioned exception is the plain-fallback line that precedes an `oklch()` in the same rule (→ `color-systems.md` §1).

**G17 · Fades interpolate perceptually** — PASS: gradients and mixes declare a perceptual space (`in oklch` / `in lab`), so large fades neither band nor grey out at the midpoint. CHECK: grep `gradient(` and `color-mix(` for a missing `in oklch`; visually scan the largest fade for stair-step contours (→ the cross-cutting law, `color-systems.md`).

**G18 ◆ · Ink survives its worst background** — PASS: every text / icon / focus-ring pairing computes ≥4.5:1 (body) or ≥3:1 (large text + UI) against the **worst region actually behind it**. CHECK: DevTools color-picker contrast readout on copy over the busiest slice of any gradient, photo, or glass panel — sample the lightest *and* darkest show-through, never the average (→ method + `contrast-color()` automation, `color-systems.md` §5).

**G19 · Both themes hold** — PASS: with the OS scheme flipped, every pairing stays legible and no surface vanishes. CHECK: Rendering panel → emulate `prefers-color-scheme` both ways; if `light-dark()` is used, confirm `color-scheme: light dark` sits on `:root`. N/A for declared single-theme builds (→ `color-systems.md` §3).

**G20 · The accent points** — PASS: the accent hue is spent on hierarchy — primary action, active states, the signature moment — not wallpapered across every border and heading. CHECK: DevTools search for the accent token; list where it lands and what each use signals. *Rider:* maximalist / synthwave-class directions may spend more color — G18 still binds them.

**G21 · New color, old floor** — PASS: every `oklch()` has a plain declaration before it in the same rule, and explicit `color(display-p3 …)` sits inside `@supports`. CHECK: grep for `oklch(` declarations and confirm each fallback-first pair; grep `display-p3` for its `@supports` wrapper (→ support tiering, `color-systems.md`).

**G22 · Contrast & transparency preferences honored** — PASS: under `prefers-contrast: more`, glass surfaces go solid and ink pushes toward the rails; `prefers-reduced-transparency` is treated as enhancement, never the only path to legibility; and under `forced-colors: active` (Windows High Contrast) the page stays legible on the OS-injected system palette — borders conveyed only by shadow/background gain a real `border`/`outline`, and `forced-color-adjust: none` appears only on deliberately-branded chips/charts, never body text. CHECK: Rendering panel → emulate `prefers-contrast: more` (every `backdrop-filter` surface must gain a solid background) and `forced-colors: active` (no control, icon, or divider vanishes into the system background) (→ `color-systems.md` §5).

## D · Layout & rhythm (G23–G31)

**G23 · Space comes from a scale** — PASS: paddings, gaps, and margins resolve to a small spacing token set (or one consistent base multiple) — not per-section guesses. CHECK: sample computed `padding`/`gap` on five sections and cards — values should repeat; grep the stylesheet for oddball one-offs (`13px`, `27px`).

**G24 · Grid first, violations on purpose** — PASS: content edges align to shared column lines across sections, and every off-grid element is a deliberate signature moment, not drift. CHECK: toggle the DevTools grid overlay and run a vertical guide down the page — a few px of misalignment is an accident; a full-column break is a choice (→ grids catalog, `typography-and-layout.md` Part 2).

**G25 ◆ · No sideways scroll, ever** — PASS: the page never scrolls horizontally at any width from 320 to 1920. CHECK: at 320 / 375 / 768 / 1024 / 1440 / 1920, `document.documentElement.scrollWidth <= document.documentElement.clientWidth` — all true.

**G26 · Height units that tell the truth** — PASS: full-height sections use `dvh`/`svh` with the plain `vh` fallback declared first — no bare `100vh` hero clipping its CTA behind mobile chrome. CHECK: grep `100vh` and confirm each hit is the fallback line of a `dvh`/`svh` pair; in device emulation, the hero CTA is visible on first paint (→ `responsive-mobile-craft.md` §1).

**G27 · Media reserves its box** — PASS: every `img`/`video` carries `width` + `height` attributes or an `aspect-ratio`, so nothing shoves the page while loading. CHECK: `document.querySelectorAll('img:not([width])')` comes back empty; reload on Slow 4G and watch for jumps.

**G28 · Layouts reflow, not shrink** — PASS: at tablet and phone widths, multi-column compositions restack into intentional layouts rather than compressing into slivers. CHECK: walk 1440 → 1024 → 768 → 375 in the responsive toolbar; at each stop columns should change *count*, not just get narrower (→ mobile-first cascade, `responsive-mobile-craft.md` §4).

**G29 · Sticky things share the screen politely** — PASS: sticky headers, floating CTAs, consent UI, and the home-indicator zone never overlap content or each other on a phone. CHECK: at 375px, scroll the full page top to bottom; confirm bottom bars pad with `env(safe-area-inset-bottom)` (→ safe-area insets, `responsive-mobile-craft.md` §1).

**G30 · The page has a pulse** — PASS: scrolling reveals at least two changes of compositional pace — a full-bleed break, a bento cluster, an asymmetric split — not N identical centered stripes. CHECK: zoom the page to ~33% and read it as a poster; uniform banding fails. *Rider:* deliberate single-composition pieces (poster-style one-pagers) are exempt by design (→ `typography-and-layout.md` Part 2).

**G31 · The fold delivers** — PASS: at 1366×768 and 375×667, the first viewport shows who this is for and offers one action — headline legible, primary CTA present. CHECK: screenshot both sizes freshly loaded; no scrolling allowed before the message lands.

## E · Motion & reduced motion (G32–G40, G63)

**G32 · One motion system** — PASS: eases and durations are tokens — one signature family plus the small duration ladder — and every transition/tween draws from them. CHECK: grep CSS for `transition:` carrying hardcoded curves or durations outside the tokens; grep JS for ad-hoc `ease:` strings; `gsap.defaults()` set once (→ the ladder and the one-family discipline, `motion-easing-and-timing.md` §2 + §5).

**G33 · Motion obeys the phase rule** — PASS: enters decelerate (out-curves), exits accelerate (in-curves), A→B moves ease both ends, and `linear` appears only on continuous loops. CHECK: open and close a menu or modal and watch which end eases; grep tweens/keyframes for `linear` outside marquee/rotation (→ the phase rule, `motion-easing-and-timing.md` §1).

**G34 · Choreography overlaps** — PASS: the load-in reads as one overlapping phrase — neither an everything-at-frame-zero wall nor a strict one-after-another queue. CHECK: reload and watch the hero; in code, timeline position parameters (`'-=…'`, `'<'`) should be doing the sequencing (→ choreography patterns, `motion-easing-and-timing.md` §6).

**G35 ◆ · The reduced-motion floor exists** — PASS: the global `prefers-reduced-motion: reduce` reset — flattening animation/transition durations and `scroll-behavior` — ships, with per-component opacity-fade exceptions only. CHECK: grep for the reduce block covering `*, ::before, ::after` (→ the canonical block, `craft-and-performance.md` § prefers-reduced-motion).

**G36 ◆ · The reduced path still delivers** — PASS: with reduced motion emulated, all content is visible in end-state, nothing loops or autoplays, scroll-jacking is gone, and the smooth-scroll engine is destroyed. CHECK: Rendering panel → emulate reduce → reload → scroll the whole page and count anything still moving (→ `craft-and-performance.md`; shader freeze, `webgl-3d-shaders.md`).

**G37 · Compositor-only animation** — PASS: only `transform` and `opacity` animate — layout properties never do. CHECK: grep `@keyframes` and tweens for `top|left|width|height|margin`; record a Performance trace while scrolling — purple layout bursts during animation fail (→ budgets, `craft-and-performance.md`).

**G38 · One RAF to rule the frame** — PASS: a single RAF loop drives everything — Lenis rides `gsap.ticker`, with no parallel `requestAnimationFrame` loop and no `autoRaf: true` alongside it. CHECK: grep for `autoRaf` and for stray RAF loops coexisting with the ticker wiring. N/A without smooth scroll or JS motion (→ the wiring, `craft-and-performance.md` § smooth scroll).

**G39 · Pointer physics stays on pointers** — PASS: custom cursors, magnetic pulls, and hover reveals are gated behind `(hover: hover) and (pointer: fine)`, and every hover-only affordance has a visible or tap equivalent. CHECK: device-emulate a phone — the custom cursor must not init, and nothing essential is hover-locked (→ the gate, `responsive-mobile-craft.md` §2; the code, `interaction-and-microcopy.md`).

**G40 · Signature moves have a mobile branch** — PASS: pinned scrollytelling and horizontal-scroll tracks branch via `gsap.matchMedia` — the pin dies under the breakpoint and content stacks vertically. CHECK: at 375px, previously-pinned sections scroll natively; grep for the `matchMedia` branch. N/A when nothing pins (→ `responsive-mobile-craft.md` §5; `motion-and-scroll.md`).

**G63 · Reveals survive a screenshot** — PASS: on the normal (non-reduced) path, no content sits at `opacity:0` waiting for a viewport trigger — reveals fire on mount, or the element ships in end-state with animation as pure enhancement; scroll-linked motion animates transform/opacity only; any hero video has a `poster`. CHECK: the G63 line of the mechanical sweep returns empty, and with JS disabled no headline is invisible. Extends the `opacity:0` trap (`anti-slop.md` §3) and G36 — G36 only tests the *reduced-motion* slice, so a page can pass G36 and still ship blank to normal users and crawlers.

## F · Accessibility & semantics (G41–G47)

**G41 ◆ · The keyboard can drive it** — PASS: Tab reaches every interactive element in logical order with a visible `:focus-visible` ring, and no pinned or scroll-jacked section traps focus. CHECK: put the mouse down and Tab through the entire page — you must see where you are at every stop and be able to leave every section (→ accessible & focus states, `craft-and-performance.md`).

**G42 · A skeleton a reader can parse** — PASS: one `<h1>`, no skipped heading levels, and `main`/`nav`/`footer` landmarks present. CHECK: read the Accessibility tree in DevTools (or run axe); `document.querySelectorAll('h1').length === 1`.

**G43 · Decoration steps aside** — PASS: a skip-link jumps past the hero, the canvas is `aria-hidden="true"`, and duplicated marquee/loop clones are hidden from readers. CHECK: Tab once from load — the skip link must surface; inspect canvas and clone nodes for the attribute (→ `craft-and-performance.md`).

**G44 · Real controls, real proxies** — PASS: everything clickable is a `<button>`/`<a>` — no div-with-onclick — and every WebGL hotspot has a positioned, focusable DOM proxy. CHECK: `document.querySelectorAll('div[onclick], span[onclick]')` returns empty; Tab must reach each canvas hotspot (→ `craft-and-performance.md`).

**G45 · Images speak** — PASS: every `img` has an `alt` — meaningful text for content images, empty (`alt=""`) for decorative ones. CHECK: `document.querySelectorAll('img:not([alt])').length === 0`; spot-read three alts for actual meaning.

**G46 · Thumb-sized targets with feedback** — PASS: interactive targets measure ≥44×44px (48 preferred), sit ≥8px apart, and give `:active` press feedback. CHECK: in device emulation, inspect the smallest control's hit box; tap it — something must visibly respond (→ tap targets & feedback, `responsive-mobile-craft.md` §2).

**G47 · Forms carry their own manual** — PASS: every input has an associated label, and error/success states are visible text — not color alone, not silence. CHECK: click each label (focus must jump to its field); submit the form empty and read what happens. N/A without forms (→ tactile form feedback, `interaction-and-microcopy.md`).

## G · Performance & delivery (G48–G55)

**G48 ◆ · The largest paint is real and fast** — PASS: LCP under 2.5s in a throttled lab run, and the LCP element is DOM text or an eager `fetchpriority="high"` image — never the canvas, never lazy-loaded. CHECK: Lighthouse mobile run → read the named LCP element; inspect the hero `<img>` attributes (→ budgets, `craft-and-performance.md`).

**G49 · Nothing shifts** — PASS: CLS < 0.1, with a metric-matched font fallback so the swap doesn't move layout. CHECK: Lighthouse CLS score; grep for `size-adjust` / `ascent-override` on the fallback face; reload on Slow 4G and watch the headline area (→ font loading, `craft-and-performance.md`).

**G50 · Lazy where it helps, eager where it counts** — PASS: below-fold media is `loading="lazy" decoding="async"`, video is `preload="metadata"`, and the hero image is neither. CHECK: grep media elements above vs below the fold; the hero `<img>` must not carry `loading="lazy"`.

**G51 · The GPU rests** — PASS: canvas DPR is clamped ≤2, and rendering pauses when the scene is static, off-screen, or the tab is hidden. CHECK: grep for `Math.min(devicePixelRatio, 2)` and `frameloop="demand"` / IO-pause wiring; watch the Performance monitor with the canvas scrolled away — GPU should idle. N/A without canvas (→ on-demand rendering, `craft-and-performance.md`).

**G52 · Assets earn their bytes** — PASS: no uncompressed multi-MB payloads — textures ship KTX2/Basis, meshes Draco/meshopt, images AVIF/WebP with a sized `srcset`. CHECK: Network tab sorted by size; interrogate everything over ~500KB (→ `craft-and-performance.md`).

**G53 · Life without WebGL** — PASS: with the 3D bundle blocked, a real DOM hero still renders, reads, and indexes. CHECK: DevTools request blocking on the 3D chunk → reload → the page must still deliver its message. N/A without canvas (→ tiered fallbacks, `craft-and-performance.md`; the ladder, `webgl-3d-shaders.md`).

**G54 ◆ · The console is silent** — PASS: zero errors through load, a full scroll, and one interaction with each major control. CHECK: open the console, reload, scroll bottom to top, click one of everything.

**G55 · Proven on real silicon** — PASS: the build was exercised on an actual mid-tier Android — or, at absolute minimum, Lighthouse mobile throttling plus device emulation with the gap named in the ledger. CHECK: the ledger names the device (→ the law, `craft-and-performance.md`; reinforced, `responsive-mobile-craft.md` §6).

## H · Copy & content (G56–G60, G64–G65)

**G56 ◆ · No scaffolding text** — PASS: zero lorem ipsum, `TODO`, `[placeholder]`, or leftover demo copy anywhere — including alt text, meta tags, and `<title>`. CHECK: grep the build for `lorem|ipsum|TODO|TBD|placeholder`, case-insensitive.

**G57 ◆ · Every claim has a source** — PASS: every number, award, testimonial, and client name traces to the brief or provided materials — nothing invented to fill a stats row. CHECK: list each concrete claim on the page and point to where the brief supplies it; can't point → cut it before shipping.

**G58 · The headline says something** — PASS: the `h1` states what this is and for whom, in concrete words — it would not survive on a competitor's site unchanged. CHECK: read it aloud, then mentally swap in a rival brand; if it still works, it's generic (→ voice, `interaction-and-microcopy.md` § award-level microcopy).

**G59 · Buttons name their action** — PASS: CTAs say what happens next ("Book a table", "See the work") — the page isn't papered with interchangeable "Learn more". CHECK: list every button/link label; more than one "Learn more"-class label fails.

**G60 · The head is dressed** — PASS: `<title>`, meta description, OG title/image, favicon, and `lang` on `<html>` are present and brief-specific. CHECK: view-source the `<head>`; run a link-preview debugger if the page will be shared.

**G64 · No filler-verb or fake-precise copy** — PASS: no hype verbs the product cannot perform ("elevate / unleash / supercharge / revolutionize / seamless"), and every precise-looking number (`92%`, `4.1×`) traces to the brief. CHECK: the two G64 lines of the mechanical sweep; the verb list is the single canonical list in `anti-slop.md` §4 — this gate *consumes* it, it keeps no second copy. Mechanizes the eyeball-only G57 ◆/G58 (G64 itself is not ◆ — one ◆ per harm).

**G65 · The asset kit is complete and referenced** — PASS: every file in the asset kit is referenced by the build, no asset is orphaned, and the hero visual is a real referenced file. CHECK: diff the asset directory against the URLs the build actually requests (Network tab, or grep `src=` / `url(`); orphans and 404s both fail. N/A for builds with no local asset kit (pure-CSS visuals).

---

## Cross-links

- **How to build what these gates test** → `craft-and-performance.md` (the engineering floor + pre-ship checklist), `responsive-mobile-craft.md` (the mobile floor + its checklist).
- **The systems the gates assume exist** → `color-systems.md` (tokens, OKLCH, contrast), `motion-easing-and-timing.md` (ease family, duration ladder), `typography-and-layout.md` (scale, measure, grids).
- **What distinctiveness looks like when it's real** → `award-winning-gallery.md` / `gallery-by-vertical.md` (the 79-site pool the A-category gates are calibrated against), `aesthetic-directions.md` (the direction menu G01 demands you commit to).
- **The scaffolds that arrive pre-cleared** → `references/templates/` (re-sweep after adapting; G08 guards the swap).
