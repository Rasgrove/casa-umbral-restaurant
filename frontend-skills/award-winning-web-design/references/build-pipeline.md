# Build Pipeline — the machine BUILD runs on

`operations.md` names the four verbs and gives BUILD its file map — but its steps *orchestrate file-opens* ("route the brief", "mine the mechanism"); they don't force a written handoff between phases. This file adds the one thing BUILD lacks: an ordered chain of **named artifacts**, each committed before the next begins, so a fresh build cannot silently drift into defaults. It does not restate BUILD's steps or the pre-flight — it binds them to deliverables.

**Open when:** starting any BUILD, even a "simple" one. Simple briefs are exactly where generic output happens, because the modal decisions never get contested. For a small page the artifacts get *shorter*, never *absent*.

Two artifacts here outlive the build: the **design brief** and the **identity ledger**. The gate ledger is a third, separate artifact — it lives in `validation-gates.md` (the per-build QA record) and is not this one.

---

## The design brief — a committed contract

The `anti-slop.md` pre-flight is already a nine-point mini-brief. This file persists it and adds six fields, then binds the whole thing as a **contract: later phases may not contradict it silently. Edit the brief first and say why.** That mechanic already lives in the skill for REDESIGN — the inventory is its "acceptance contract", deviations "listed with a rationale, never silent" (`operations.md` §REDESIGN) — this applies the same discipline to a fresh BUILD.

**The completeness bar — one generic line = an unfinished brief.** Run the logo-swap test (`anti-slop.md` §4) on *every* line, not just the headline. "Modern and clean", "professional palette", "smooth animations" are unfinished: a rival could paste them verbatim. A brief with a generic line is not committed yet.

```
DESIGN BRIEF · <build-name> · <date>

Carries the nine anti-slop.md pre-flight commitments, persisted verbatim
(direction · forbidden vertical tell · macrostructure · type system ·
OKLCH palette · hero headline · motion identity · restraint budget ·
texture + light/dark). This file does NOT restate them — it keeps them
and adds the six fields below.

A. Design read     one sentence: for whom + the emotional register.
B. Concept spine   the ONE named narrative the whole page serves
                   ("a calibration instrument", "an archive dossier",
                   "a stage"). Not the direction (a look) and not the
                   signature move (a mechanism): it is the narrative that
                   makes copy, layout, motion, and visual agree. Name it —
                   a page with only a look and a move is coordinated but
                   about nothing.
C. Palette defense one sentence deriving the palette from the concept
                   spine's material world ("oxblood + bone, because the
                   bindery's real material is board and cloth"), not from
                   a favourite ramp. A serif display face ships ONLY with
                   a written justification on this line.
D. Section plan    ordered list; ONE layout family per section (full-bleed
                   / bento / editorial-split / centered-poster / list /
                   zigzag / …). Rules: >=4 distinct families across 6+
                   sections, no two consecutive sections share a family,
                   max 2 consecutive zigzags. Verified at G61.
E. Divergence      name the >=4 of 6 identity axes that differ from the
                   previous IDENTITY line this session (ledger below).
                   Verified at G62.
```

---

## Reference boards — optional

If an image model is available in the environment, generate one **original** board per section to design toward before writing markup, and re-roll any board that looks template-y. The IP rule is unchanged and absolute (SKILL rule 1): a board is an image you *design*, never a competitor's screenshot lifted as a layout. With no image model, the section plan (field D) is the design target — anchor each section to a real award site plus a specific move from `award-winning-gallery.md` / `gallery-by-vertical.md`. This step is a convenience, not a gate.

---

## The self-sweep — run the gates on your OWN output, before you call it done

`validation-gates.md` opens with a mechanical grep sweep. The failure mode this step exists to kill is not *missing* the sweep — it is **asserting compliance instead of measuring it**. Builds that state "contrast computed, not estimated" and then ship a token that breaks it, or that claim a reduced-motion path that cannot fire, pass their own review every time, because the review was a sentence rather than a command.

**Assertion is not verification.** Before the build is done, run these against the file you just wrote and record what came back — not what you intended:

| Check | The command, and what a pass looks like |
|---|---|
| **Hidden content** | grep every `opacity:0`, `visibility:hidden`, `pointer-events:none`, and content-hiding `transform`. For each, *name what restores it*. If the only restorer is a class JS adds, it must sit behind `.js` (set by an inline `<head>` script) — otherwise a no-JS visitor gets a blank or unreachable page. **Look inside media queries too:** the hidden-mobile-nav case lives there. |
| **Stated ratios** | Every contrast figure the file states — in a comment, in `TEMPLATE.md`, in prose — recompute from the *composited* colours and confirm the CSS obeys it. A band that inverts its ground re-opens every pair inside it. |
| **The focus ring** | Compute `:focus-visible` against **every** ground it can land on, not just the page default. An outline the same colour as a section's background is 1:1 — invisible, and an AA failure. |
| **CSS you write in prose** | Any declaration in advice must parse. `grid-row: 1 / 2 / 3` reads plausibly and is a parse error; the reader silently loses the fix the gotcha was selling. |
| **Quotations & cross-refs** | Open every file you cite and find the string verbatim. "`file.md` §N" must point at the section you claim. Do not paraphrase a source into quotation marks. |
| **Cascade** | Nothing you rely on is defeated by specificity, or by a running CSS animation — animated declarations outrank normal author declarations, so a `:hover` that fights an animation on the same property never fires. |
| **Printed figures** | Any count or measurement you print must reproduce from the command printed beside it. Trees grow; a stale count is a claim. A grep proxy that demands **class names** undercounts — measure on section markup instead. |
| **Claims about your own build** | "The script diffs all four fields and warns on drift" is a claim about code *you wrote*. Read that code line by line, or run it. Never describe **intended** behaviour as shipped behaviour — and never tell a reuser to *rely* on a mechanism you have not executed. This is the failure that a reader cannot detect, because the sentence sounds like documentation. |
| **Derived arithmetic** | Every interval, duration, percentage and "N weeks after" must be **recomputed from the two endpoints that appear on the page**, not from the date you happened to build on. Dates drift: "98 days to expiry" measured from today is wrong the moment the page states its own review date. And check machine-readable forms against their spec — `<time datetime="P12W">` is invalid, because the `P` duration form has no week component. |

A page whose subject is evidence — a comparison, a trust centre, a case study — must hold itself to the standard it is selling. Miscounting your own numbers there is worse than showing none.

Record the outcome as the `GATES ·` line (`validation-gates.md`). A build whose sweep was not run is not finished — it is unreviewed.

---

## Identity ledger — don't converge on your own last build

The whole `anti-slop.md` thesis is about escaping the training-distribution mode *inside one build*. It has no notion of not repeating **your previous build** — and a studio that ships ten sites converges on its own house-slop even when every build clears every tell. This ledger is the missing cross-build memory. It is a *distinct* artifact from the `GATES ·` QA record, and it pushes the opposite of "save as template" (`operations.md` step 7): that reuses a skeleton, this forces divergence off it.

```
IDENTITY · 2026-03-14 · northgate-dental
palette=cool-slate  type=Instrument Serif/Inter  hero=centered-poster
tier1=marquee-rule  cta=fill-sweep  corners=square-0px
```

**The six axes:** `palette` (family, not exact hex) · `type` (pairing) · `hero` (architecture) · `tier1` (signature technique) · `cta` (primary CTA treatment) · `corners` (corner/edge language).

**The rule (G62):** each build differs from the *previous* `IDENTITY` line of the session on **>=4 of 6 axes**, and shares no palette family with it — "forest + amber", once distinctive, is now over-picked, so a repeat reads as the new tell. A template stays a reusable chassis; the six axes are re-decided per client off that chassis, so two builds from one template do not converge. Keep the `IDENTITY` line beside the `GATES` line in the delivery notes; it only has to outlive the *next* build.

---

## Cross-links

- The pre-flight this brief persists + the banned-hex list → `anti-slop.md` (§ Pre-flight; § 2 Color)
- The four verbs this pipeline sits inside → `operations.md` §BUILD
- Direction catalog + board anchors → `aesthetic-directions.md` · `gallery-by-vertical.md` · `award-winning-gallery.md`
- The ship gate + G61/G62 that verify this brief → `validation-gates.md`
