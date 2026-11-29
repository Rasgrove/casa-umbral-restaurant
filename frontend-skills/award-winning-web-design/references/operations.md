# Operations — The Four Verbs

_Last verified: 2026-07._

The rest of this library is **nouns** — galleries, directions, recipes, templates, floors. This file is the **verbs**: the four procedures that turn a request into work. Every design request that reaches this skill is one of four operations (or a chain of them). Identify the operation *first* — it decides which files you open, in what order, and what the deliverable is.

**Open when:** a request arrives and you need to decide *what kind of work this is* before opening anything else — or mid-task, to follow the procedure for the operation you're in.

| The request sounds like… | Operation |
|---|---|
| "Build / make / design me a site (landing page, portfolio, store…)" | **BUILD** |
| "Review / score / critique this page — is it good? why does it look AI-made?" | **AUDIT** |
| "Keep the site, but make it look like X / restyle / rebrand / modernize it" | **REDESIGN** |
| "I love this site — what makes it work? build me something in this spirit" | **STUDY** (then usually BUILD) |

Chains are the normal case, not the exception: **STUDY → BUILD** (extract the DNA, then build from the brief), **AUDIT → REDESIGN** (diagnose, then fix under a real direction), and every REDESIGN **ends with the AUDIT gate pass**. When it's ambiguous, ask one question: does the user want a *report* or a *change*? **Never silently escalate** — an audit request gets a report, not edits; fixing is a second, separately-agreed step.

---

## 1. BUILD — the default operation

The flow the whole library is arranged around; `SKILL.md` states the five rules, this is the condensed procedure with the file map. Everything here is expanded elsewhere — BUILD's job in this file is only to be findable next to its three siblings.

**Inputs:** a brief — vertical + audience + content (or enough to draft it) + any brand constraints (mandated colors, fonts, logo).

**Run this as the pipeline in `references/build-pipeline.md`:** each step below commits a *named artifact* (design-brief contract → the page → the gate ledger → the identity ledger) — the chain of handoffs is what keeps a fresh build from drifting into defaults, and it applies even to a "simple" page.

**Procedure:**

1. **Route the brief.** Names an industry → `gallery-by-vertical.md` (what wins in that vertical). Names a vibe → `award-winning-gallery.md` (the vibe sections). Matches an existing vertical + direction → clone a template from the `templates/README.md` table — the highest-floor, fastest start we have; every template already clears the craft floor.
2. **Commit to ONE direction.** `aesthetic-directions.md`, matched to its "when to use," not to taste. Never blend three looks into mush, and never spend a free aesthetic axis on the three AI-default looks (`SKILL.md` rule 4).
3. **Mine the mechanism, never the clone.** From gallery entries take the *steal*; from `case-studies.md` take the step-by-step; from a template take the numbered swap points. Reproduce mechanisms — never lift a literal layout, copy, or color story.
4. **Choose ONE signature move before layout.** The `case-studies.md` synthesis: the concept comes first and the build is arranged to serve it — plus the *budget* that keeps it fast. The opposite order (lay out a page, sprinkle effects) is how effect soup happens.
5. **Build on the craft floor, not up to it.** Open only the one or two technique files the brief actually needs (`motion-and-scroll.md`, `webgl-3d-shaders.md`, `typography-and-layout.md`, `component-patterns.md`, `interaction-and-microcopy.md`, `color-systems.md`). Reach for native CSS before JS.
6. **Gate pass.** The `craft-and-performance.md` pre-ship checklist, plus `responsive-mobile-craft.md` at real mobile widths. Non-negotiable — a build that skips this step isn't done.
7. **Compound.** If the result is distinctive, self-contained, and clears the floor, save it back as a template per `templates/README.md` — the library is designed to grow from its own output.

**Outputs:** the working page/site, plus a one-paragraph rationale: which direction, which signature move, which steals.

**Open:** `aesthetic-directions.md` → one of { `gallery-by-vertical.md` · `award-winning-gallery.md` · `templates/README.md` } → per-need technique file(s) → `craft-and-performance.md` + `responsive-mobile-craft.md`.

---

## 2. AUDIT — score an existing page against the bar

**What it is / is not.** A read-only diagnosis: the page is measured against the same tells and gates our own builds must clear, and the deliverable is a **report** — the page is not touched. If the user wants the findings applied, that's a follow-up REDESIGN or a fix pass, agreed separately.

**Inputs:** a URL, a local file/folder, or a screenshot. Prefer source *and* rendered view together — some gates live in the code (tokens, `prefers-reduced-motion` branches, focus styles), others only in the pixels (rhythm, banding, jank).

**Procedure:**

1. **Capture ground truth.** Local file → read it fully (tokens, font loading, motion wiring, a11y attributes, script payloads). URL → fetch the source *and* view it rendered at desktop and ~375px. Screenshot-only → visual layers only; mark unobservable gates as such in the report instead of guessing. Every finding downstream must cite evidence from this step — a file+line, a computed value, a screenshot region. No vibes-only failures.
2. **Run the identity tells (the anti-slop screen).** Name each tell found, using the library's names:
   - **The three banned structural looks** (`references/README.md`): centered-hero + three-feature-cards + generic-SaaS-gradient; the purple-on-dark Bootstrap glow; the Vercel/Linear clone.
   - **The three AI-default aesthetic axes** (`SKILL.md` rule 4): cream `#F4F1EA` + high-contrast serif + terracotta; near-black + a single acid-green/vermilion accent; broadsheet hairline rules + zero border-radius.
   - **Per-direction tells:** if the page is reaching for a catalog direction, check that direction's **"AI/template tell"** line in `aesthetic-directions.md` (e.g. Cosmic Aurora's evenly-spaced symmetric orbs with no grain).
   - **Coordination tells:** *effect soup* (several competing moves, no shared easing — the judging model's named failure mode); *no signature move at all* (nothing memorable anywhere); *blended directions* (two half-applied looks reading as neither); *floating HTML over a canvas* (`webgl-3d-shaders.md` §5); a *fake progress bar* preloader; *demo-brand residue* (template copy or placeholder brand shipped unswapped).
3. **Name the direction — or the absence of one.** Can the page be matched to ONE of the 24 directions in `aesthetic-directions.md` (or a coherent direction outside the catalog)? Do typography, color, and motion all serve it? A page that can't be named is usually the report's headline finding: it has no direction, only defaults.
4. **Run the hard gates.** Six gate groups; verdict per group is **PASS / FAIL / N-OBS** (not observable from the given input), each with its evidence:
   - **Performance** — the CWV budget and asset discipline (`craft-and-performance.md` §Performance budgets + §Pre-ship "Performance").
   - **Motion** — single RAF, shared easing family, a real reduced-motion branch, `svh` heroes (§Pre-ship "Motion").
   - **Assets & load** — choreographed preloader, font loading without CLS, lazy media (§Pre-ship "Assets & load").
   - **Accessibility** — `:focus-visible` everywhere, semantic DOM behind any canvas, contrast, no focus traps (§Pre-ship "Accessibility").
   - **Resilience** — non-WebGL fallback, capability tiering, context-restore (§Pre-ship "Resilience").
   - **Mobile floor** — viewport units, coarse-pointer adaptation, ≥44px targets, how signature moves degrade (`responsive-mobile-craft.md`).
5. **Score like a jury.** The judging model (`craft-and-performance.md` §The judging model) scores **Design · Usability · Creativity · Content**, and usability is where imitators bleed points. Give each axis 1–10 with a one-line justification tied to the findings above. Discipline: a page with FAILing hard gates cannot score high on Usability no matter how it looks, and a page with no nameable direction cannot score high on Design or Creativity.
6. **Rank the three highest-leverage fixes.** Leverage = score-delta ÷ effort. In practice the top three are usually: kill the loudest identity tell; clear the cheapest FAILing hard gate (often the reduced-motion branch or focus styles — hours, not days); commit to the missing signature move. Each fix is one line, concrete, and cites the library file that holds the recipe for it.

**Outputs — the report shape:**

```
VERDICT   — one sentence: where this page sits relative to the bar.
DIRECTION — named catalog direction, a coherent non-catalog direction, or "uncommitted".
TELLS     — each named tell + where it appears (evidence).
GATES     — table: gate group | PASS / FAIL / N-OBS | evidence.
SCORES    — Design x/10 · Usability x/10 · Creativity x/10 · Content x/10 (+ one line each).
TOP 3 FIXES — ranked by leverage; each cites the file with the recipe.
```

**Open:** `craft-and-performance.md` (judging model + pre-ship gates) · `responsive-mobile-craft.md` (mobile gates) · `aesthetic-directions.md` (direction naming + per-direction tells) · `SKILL.md` / `references/README.md` (the banned looks). Pull a technique file only to verify a specific suspicion (e.g. `motion-and-scroll.md` §23 when the RAF wiring looks doubled).

---

## 3. REDESIGN — new skin, same site

**What it is.** An existing page plus a target direction in; the same content and functionality wearing an award-caliber look out. The ordering is the whole method: **inventory first, aesthetics second.** This isn't theory — it's the flow our real redesign work shipped with, and the inventory is what kept features from silently dying in the re-skin.

**Inputs:** the existing page(s) — file, folder, or URL — plus a target direction. If the user can't name one, ask for the *feeling* they want in a few words and map it to the catalog yourself; don't start styling without a committed direction.

**Procedure:**

1. **Take the content & functionality inventory FIRST — before forming any design opinion.** Walk the existing page and record:
   - **Sections and their jobs** — the hero pitches X; pricing has three tiers and a billing toggle; the FAQ answers n objections. The job survives even where the layout doesn't.
   - **Every line of copy** — headings, body, CTAs, microcopy, legal, alt text. Copy is content, not decoration: it survives verbatim unless the user explicitly commissions a rewrite.
   - **Every behavior** — forms (fields, validation rules, submit endpoint), nav and menus, filters, players, carts, counters, embeds, analytics events. Each one gets exercised again at the end.
   - **Structure outsiders depend on** — routes, anchors, and ids that external links or JS reach for; `<title>`/meta/OG; heading order; structured data.
   - **Brand constraints** — the logo, mandated colors or fonts that must survive the re-skin.
   Write this down as a checklist. It is the **acceptance contract**: the redesign is verified against it line by line before it's called done.
2. **Pick the target direction.** From `aesthetic-directions.md` by "when to use"; consult `gallery-by-vertical.md` for what actually wins in this vertical, and propose two options if the user hasn't chosen. If a template matches vertical + direction, use it as the **chassis** and pour the inventory into it — the clone-and-adapt discipline from `templates/README.md` applies (never ship the demo brand; the inventory replaces it).
3. **Re-skin, don't re-paint — and don't rebuild.** Replace the token layer (palette re-authored per `color-systems.md`), the type system, the layout skeleton, the motion language, and install exactly ONE new signature move from the chosen direction. Two opposite traps: the **palette swap** (old skeleton, new colors — reads as the old site, now confused about itself) and the **content rewrite** (new skeleton, invented copy — you built a different site and lost the contract). The skeleton changes; the inventory doesn't.
4. **Stay non-destructive.** Edit in place or build alongside; never delete routes, files, or components without listing them and getting an explicit yes first. Anchors, ids, and URLs the inventory marked as load-bearing keep working.
5. **Verify the contract, then gate.** Walk the inventory line by line against the new page — every section present and doing its job, every behavior exercised and working, every constraint respected. Anything moved or dropped is listed with a rationale, never silent. Then run the AUDIT gate pass (operation 2, steps 4–6) on the result: **a redesign isn't done until it would pass its own audit.**

**Outputs:** the redesigned page(s) + the checked inventory (with anything moved/cut listed and justified) + the direction rationale (which direction, which signature move, which steals).

**Open:** `aesthetic-directions.md` · `gallery-by-vertical.md` · `templates/README.md` (chassis check) → per-need technique files → `craft-and-performance.md` + `responsive-mobile-craft.md` for the closing gate pass.

---

## 4. STUDY — extract a site's design DNA into a reusable brief

**What it is.** Someone admires a site; take it apart until the admiration becomes *buildable*, then write it up as a **direction brief** that plugs into BUILD or REDESIGN. This is the `case-studies.md` reading discipline applied live to a new specimen. The IP rule is absolute: you are extracting **mechanisms and tokens**, never a layout, copy, or color story to clone (`SKILL.md` rule 1).

**Inputs:** a URL (best — the source is inspectable) or screenshot(s) (visual gestalt only). Know what each mode can honestly see:

- **URL mode:** exact color tokens and font declarations from the CSS, motion libraries from script tags, `@keyframes`, semantic structure — but rendered rhythm and whitespace only if you also *view* it, not just fetch it.
- **Screenshot mode:** composition, rhythm, density, negative space — but fonts are candidate guesses and colors are approximations.

Carry a **confidence flag per layer** into the brief (`exact` vs `approximate`); never present a guess as a token.

**Procedure — read the layers in this order (each constrains the next):**

1. **Macrostructure — the skeleton before the style.** Section order, grid logic (strict 12-col? broken grid? bento with one dominant cell? poster-scale hero?), symmetry vs deliberate asymmetry, nav/footer pattern. Name what you see with the grid vocabulary of `typography-and-layout.md` and the chrome archetypes of `component-patterns.md` — a named skeleton is reusable, a described one isn't.
2. **Type system — roles before faces.** Identify display / body / label / mono roles and the pairing logic first; then the faces: exact names from `@font-face` or font-service links in URL mode, 1–2 candidates per role in screenshot mode (use the pairings in `typography-and-layout.md` as the lineup). Record scale contrast, case discipline, and any kinetic behavior.
3. **Palette — as tokens, not a swatch dump.** Reduce to named roles: paper, ink, accent (+ the accent's footprint as a % of the viewport), any functional hues. Express them in OKLCH (`color-systems.md`) so ramps and hover states can be derived later, and record the surface treatment — grain, glass, mesh, duotone — with the names `color-texture-atmosphere.md` uses.
4. **The signature move — and the budget that funds it.** The two-part read from `case-studies.md` §How to READ a teardown: (a) the ONE memorable idea the whole site is arranged to serve; (b) what was made deliberately cheap so that idea stays fast. Then split it honestly: *reproduce in a day* vs *needs a studio*. Check `award-winning-gallery.md` first — if the move is already cataloged there, cite the entry and its steal instead of re-deriving it.
5. **Motion language.** Reveal patterns (fade-up, masked lines, scrub-linked), easing voice and duration feel — named with the `motion-easing-and-timing.md` vocabulary, not adjectives — scroll behavior (smooth? pinned? horizontal?), and, in URL mode, which libraries actually ship (gsap / lenis / framer-motion in the scripts, `@keyframes` in the CSS). Note what the reduced-motion story would have to be; if the site has none, that's a finding, not a feature to copy.
6. **Write the direction brief.** Shape it like an `aesthetic-directions.md` entry so it drops straight into BUILD step 2 or REDESIGN step 2:

   ```
   ## <Name the direction yourself — never the site's brand name>
   - Vibe: …
   - Palette: <role-named tokens, OKLCH/hex + accent footprint> (confidence: exact | approximate)
   - Type: <faces or role candidates + free swaps> (confidence: exact | approximate)
   - Layout: <the macrostructure in one sentence>
   - Signature element: <the move + the mechanism to reproduce it + the budget that funds it>
   - Motion: <reveal pattern + easing voice + the reduced-motion fallback>
   - Reproduce vs studio: <the honest split>
   - When to use: <the product categories this direction earns its keep on>
   - Source: <site · studio · award if known — ⚠ re-verify any award/date before quoting it>
   ```

   If depth is wanted, attach a full teardown in the `case-studies.md` house template: Site/studio/year/award → the full stack → the signature technique step-by-step → why it won → performance & accessibility → reproduce vs needs-a-studio.
7. **Feed the loop.** STUDY usually chains into BUILD with step 2 already done — the brief *is* the direction. If the eventual build is strong, save it as a template (`templates/README.md`); if the brief describes a direction the catalog genuinely lacks, it's a candidate new entry for `aesthetic-directions.md`.

**Outputs:** the direction brief (+ the optional deep teardown), with per-layer confidence flags.

**Open:** `case-studies.md` (reading discipline + teardown template) · `award-winning-gallery.md` (is the move already cataloged?) · `typography-and-layout.md`, `color-systems.md` / `color-texture-atmosphere.md`, `motion-easing-and-timing.md` (the naming vocabularies) · `aesthetic-directions.md` (the output shape).

---

## The discipline all four share

Different verbs, one bar. BUILD ends at the gates; AUDIT *is* the gates pointed at someone else's work; REDESIGN ends by auditing itself; STUDY records how an admired site clears (or fails) them. The constants across all four: **one direction, one signature move, evidence over vibes, mechanisms over clones, and the craft floor as the exit criterion.** If an operation's output can't say which direction it committed to and which gates it passed, the operation isn't finished.

### Cross-reference index
- **Choosing the look, per-direction tells, the brief output shape →** `aesthetic-directions.md`
- **What wins per industry / per vibe + the steal per site →** `gallery-by-vertical.md` · `award-winning-gallery.md`
- **Teardown template + the signature-move/budget reading discipline →** `case-studies.md`
- **The judging model, hard gates, pre-ship checklist →** `craft-and-performance.md`
- **Mobile gates →** `responsive-mobile-craft.md`
- **Clone-and-adapt chassis + saving work back →** `templates/README.md`
- **Naming vocabularies (grids, chrome, easing, color, texture) →** `typography-and-layout.md` · `component-patterns.md` · `motion-easing-and-timing.md` · `color-systems.md` · `color-texture-atmosphere.md`
