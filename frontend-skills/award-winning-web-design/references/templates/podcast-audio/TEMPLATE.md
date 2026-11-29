# Template — Podcast · Audio Culture

**File:** `index.html` (single self-contained file, zero dependencies — vanilla JS + modern CSS).
**Vertical:** podcast / audio show (demo: "RAW GAIN", a weekly podcast about audio culture — mastering wars, warm vinyl, 808s, the physics of listening).
**Aesthetic direction:** Signal-in-the-Dark / dark editorial with one vivid accent — see `../../aesthetic-directions.md`. Near-black red-violet ground (never pure `#000`), a single hot accent, oversized condensed display type, mono metadata, waveform sculpture, grain.
**Mechanisms stolen:** the audio-product thesis — the sound *is* the interface, so the signature move is the waveform/equalizer motif that recurs from brand mark to hero floor to episode rows; one coherent motion language where every animation reads as "playback." The fake player is the single interactive centerpiece and drives the whole page.

## What's in it
Fixed blur-on-scroll header with animated equalizer brand mark · kinetic hero (`ghost` text-stroke word + accent bloom orb) with listen-on badges · latest-episode **player card** (seeded waveform, scrubber fill, play/pause, elapsed timer) · pointer-reactive equalizer sculpture along the hero floor · stat bar + waveform ruler dividers · episodes list (5 rows, stroked ep-numbers, per-row mini-waveforms; clicking a row loads it into the player and "plays") · hosts grid (2 inline-SVG headphone portraits) · guest pull-quote cards + guest name strip · newsletter panel with inline validation + aria-live status · oversized stroked-type footer · mobile overlay menu.

## Craft floor (already met)
`prefers-reduced-motion` universal reset + per-effect gating · `prefers-contrast:more` + `prefers-reduced-transparency` blocks · `:focus-visible` rings · single `<h1>` · semantic landmarks + `sr-only` labels · skip link · aria-pressed / aria-live on player + newsletter · `svh` hero · IntersectionObserver reveals · deterministic seeded waveforms (no layout randomness on reload) · pointer-reactive bars gated behind `(hover:hover) and (pointer:fine)` + motion-ok · SVG grain that drops out under `prefers-contrast` · responsive (960/820/760/640 breakpoints).

## Design tokens
- **Palette:** `--bg:#0B0A0E` (near-black, red-violet tint) · `--panel:#131118` · `--panel-2:#1A1721` · `--text:#F2F0F5` · `--muted:#A39FB0` · `--signal:#FF3355` (the one vivid accent) · with derived `--signal-dim` (`color-mix`) + `--signal-glow:rgba(255,51,85,.32)` and `--line`/`--line-strong` hairlines.
- **Type:** Anton (display/logo/headings) + Inter Tight (body/UI) + JetBrains Mono (metadata/kickers/labels) — Google Fonts, with Arial Narrow/Impact, Segoe UI/system-ui, and Cascadia/Consolas fallbacks.
- **Signature CSS:** the accent `box-shadow:0 0 Npx var(--signal-glow)` glow on the play button + CTA; `-webkit-text-stroke` "ghost" display type (hero word, ep-numbers, footer mark) with a `@supports` solid-color fallback; waveform bars as flexed `<span>`s with per-bar `--h`, plus the scrubber `clip-path:inset(0 calc(100% - var(--p)) 0 0)` fill.

## How to adapt (swap points)
1. **Brand:** replace "RAW GAIN" logo/name, hero copy + kicker, episode titles/descriptions/durations (`data-*` on each `.ep`), host bios + roles, guest quotes + names, footer mark and copy.
2. **Palette:** change the `:root` tokens — keep the near-black tinted ground + exactly one hot `--signal`; if you change the accent hue, update the three `rgba(255,51,85,…)` literals (glow, playbtn ring, ep-row hover wash) that the tokens don't cover.
3. **Episodes:** each `.ep` `<li>` is self-contained; duplicate/remove and set `data-ep`, `data-title`, `data-desc`, `data-dur` (seconds) + `data-durlabel`, the `data-seed` on its mini-waveform, and the chips. The player reads these on click.
4. **Waveforms:** bar counts/shapes come from `data-wave` (count) + `data-seed` (deterministic shape) — retune the seeds for a different silhouette; the big hero equalizer is a static `<svg>` of `.hb` rects that you can regenerate for a different floor profile.
5. **Vertical shift:** the shell (header / hero + player / statbar / list / people grid / quotes / newsletter / footer) works for any audio or serialized-content brand (music show, audio drama, interview series, radio) — keep the waveform-as-signature so it doesn't read as a generic dark template; if the result could be any show with a logo swap, change the signature move or a type/color decision (per the direction's "AI/template tell").

**Do not ship the demo brand** — clone-and-adapt, never paste as-is.
