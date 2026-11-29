# Recipe — Ship-it `<head>` / metadata kit (favicon, theme-color, OG/Twitter, manifest)

**What this builds:** one complete, copy-paste `<head>` block that gives a page the *finished* metadata surface every award site has and every clone forgets — an **inline-SVG favicon** with a PNG/ICO fallback and a maskable apple-touch-icon, **twin `theme-color`** metas so the browser chrome matches the page in *both* light and dark, **Open Graph + Twitter Card** tags so a pasted link unfurls with a real 1200×630 image, a **minimal `manifest.webmanifest`** so the site is installable, and `color-scheme: light dark` so form controls and scrollbars render correctly per theme. Everything here is authorable offline — the favicon and the share image can both be inline SVG. **When to use:** the last 10% of *every* real page ship — the moment "it looks done in the browser" but the tab icon is a generic globe, the address bar is white on a dark page, and a shared link unfurls as a naked URL. This is the metadata checklist, not a PWA story.

This is a scaffold, not a black box — every `⟨placeholder⟩` is marked; swap names, colors, URLs, and copy for the brief.

> **Scope guard — this is a *metadata* kit, not a PWA/offline story.** The `manifest.webmanifest` here buys installability and a themed splash; it does **not** register a service worker, do offline caching, background sync, or push. Those are a different, heavier decision — do not scaffold them here just because the manifest exists. The single validation-gates line ("favicon + theme-color + OG/Twitter present") expands into this file; when you need more than "present", this is the reference.

---

## 1. The complete `<head>` block

Paste this into `<head>`, top-to-bottom order preserved (charset first, then viewport, then everything else). Every `⟨placeholder⟩` is a swap point.

```html
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<title>⟨Page title — 50–60 chars, brand last⟩</title>
<meta name="description" content="⟨150–160 char summary; unique per page⟩">

<!-- Tell the UA the page is authored for BOTH schemes → correct default form controls,
     scrollbars, and system colors. Pair with your own light/dark CSS. -->
<meta name="color-scheme" content="light dark">

<!-- Browser CHROME color, one per scheme. The media twin is mandatory (see §4). -->
<meta name="theme-color" content="⟨#faf7f2⟩" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="⟨#0e1116⟩" media="(prefers-color-scheme: dark)">

<!-- FAVICON stack. SVG first (crisp at every size, offline-authorable, can be theme-aware);
     ICO/PNG fallback for Safari & anything that ignores SVG (see §3). -->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">           <!-- fallback: legacy + Safari -->
<link rel="apple-touch-icon" href="/apple-touch-icon.png">    <!-- 180×180, opaque, safe padding -->
<link rel="manifest" href="/manifest.webmanifest">

<!-- Canonical: absolute, self-referencing, one per URL. -->
<link rel="canonical" href="https://⟨example.com⟩/⟨path⟩">

<!-- OPEN GRAPH — what Slack/iMessage/LinkedIn/Facebook unfurl. og:image MUST be absolute. -->
<meta property="og:type" content="website">
<meta property="og:title" content="⟨Share title — can differ from <title>⟩">
<meta property="og:description" content="⟨Share summary — one punchy sentence⟩">
<meta property="og:url" content="https://⟨example.com⟩/⟨path⟩">
<meta property="og:image" content="https://⟨example.com⟩/og.png">   <!-- ABSOLUTE url, not /og.png -->
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="⟨Describe the share image⟩">
<meta property="og:site_name" content="⟨Brand⟩">

<!-- TWITTER/X CARD — large image summary. Falls back to og:* for the shared fields. -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="⟨Share title⟩">
<meta name="twitter:description" content="⟨Share summary⟩">
<meta name="twitter:image" content="https://⟨example.com⟩/og.png">
<meta name="twitter:image:alt" content="⟨Describe the share image⟩">
```

`favicon.svg` (inline-authorable — no raster tool, no external asset; ships as a real file but you write it by hand):

```svg
<!-- favicon.svg — viewBox is the whole canvas; keep the mark inside ~90% for breathing room.
     Optional: a <style> media query makes the mark adapt to the OS theme of the tab strip. -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <style>
    .bg { fill: ⟨#0e1116⟩; }
    .fg { fill: ⟨#e8b64c⟩; }
    @media (prefers-color-scheme: light) { .bg { fill: ⟨#faf7f2⟩; } .fg { fill: ⟨#1a1d24⟩; } }
  </style>
  <rect class="bg" width="32" height="32" rx="7"/>
  <path class="fg" d="⟨your glyph path — a monogram, not a photo⟩"/>
</svg>
```

`manifest.webmanifest` (minimal — installability + themed splash, **no** service worker):

```json
{
  "name": "⟨Brand — full name⟩",
  "short_name": "⟨Brand⟩",
  "start_url": "/",
  "display": "standalone",
  "background_color": "⟨#0e1116⟩",
  "theme_color": "⟨#0e1116⟩",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

---

## 2. The 1200×630 share image — author it as SVG, ship it as PNG

`og:image` must be a **raster** URL (PNG/JPG) at a public absolute address — crawlers do **not** render SVG for card previews, and many silently drop an SVG `og:image`. But you don't need a design tool to make one: **author the 1200×630 card as inline SVG** (brand color field + the logo mark + the page title as live `<text>`), then rasterize it to `og.png` once at build. Offline-authorable in, PNG out.

```svg
<!-- og-source.svg — 1200×630, the spec share size. Rasterize → og.png. Keep text ≥ 40px
     so it survives the ~2:1 downscale in a chat preview; keep the logo out of the corners
     (some platforms round or crop edges). -->
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="⟨#0e1116⟩"/>
  <text x="80" y="330" font-family="⟨Brand Sans⟩, sans-serif" font-size="76" font-weight="700"
        fill="⟨#f5f5f5⟩">⟨Page title, 1–2 lines⟩</text>
  <text x="80" y="410" font-family="sans-serif" font-size="34" fill="⟨#e8b64c⟩">⟨example.com⟩</text>
</svg>
```

Rasterize with whatever's already in the toolchain — no new dependency for a one-shot:

```bash
# Any ONE of these; pick what the project already has.
npx --yes sharp-cli -i og-source.svg -o og.png resize 1200 630     # if node/sharp is around
rsvg-convert -w 1200 -h 630 og-source.svg -o og.png                 # librsvg
# Headless Chromium screenshot of the SVG also works if a browser is already a build dep.
```

For **per-page** cards at scale, the same SVG becomes a template with the title/slug injected, rendered on the fly by an edge function (`@vercel/og` / Satori render JSX→SVG→PNG at the edge). That's an upgrade, not a requirement — a single static `og.png` clears the floor. Ship one static card first.

---

## 3. Favicon stack — why three entries, not one

An SVG favicon is the right default: one file, crisp at 16px and on a Retina tab, and it can be **theme-aware** via the embedded `@media (prefers-color-scheme)` (a dark-tab-strip user gets the light mark automatically). But it can't be the *only* icon:

- **`favicon.svg`** (`type="image/svg+xml"`) — primary. Chromium & Firefox use it. Vector, tiny, theme-adaptive. (Caveat: Chromium caches the rendered SVG favicon and does **not** reliably re-render it when the OS switches light/dark, so a `media`-query'd theme-aware `favicon.svg` may not swap live until a reload.)
- **`favicon.ico`** / a 32×32 PNG — the fallback. **Safari historically ignored SVG favicons** and older browsers never supported them; without this entry those clients show a blank/globe icon. Confirm current Safari behavior on caniuse at write time, but ship the fallback regardless — it costs one file.
- **`apple-touch-icon.png`** — 180×180, **opaque background** (iOS composites onto it and does *not* honor transparency the way you'd hope), with the mark inset ~10–12% so iOS's rounded-corner mask doesn't clip it.
- **Maskable manifest icon** (`"purpose": "maskable"`, §1 JSON) — Android adaptive icons crop to a circle/squircle. A non-maskable icon gets its edges shaved; a maskable one keeps the mark inside the guaranteed "safe zone" (center ~80%). Design the maskable variant with deliberate padding — it will look zoomed-out in a square preview, which is correct.

Browsers pick the best `rel="icon"` they understand and ignore the rest, so listing SVG **then** ICO is safe everywhere — no UA gets two icons.

---

## 4. Gotchas (each of these ships broken constantly)

- **`theme-color` without the `media` twin fights dark mode.** A single unconditional `<meta name="theme-color" content="#fff">` paints the browser chrome white *even when the user is in dark mode and your page is dark* — a jarring white bar above a dark page. You **must** ship two metas, each gated with `media="(prefers-color-scheme: light|dark)"`, matching the page's actual background per scheme (§1). If you support only one theme, still set the value that matches *that* theme — don't leave it default. (Firefox largely ignores `theme-color`; that's fine — it's an enhancement, not a layout dependency.)
- **`og:image` must be an ABSOLUTE, publicly-reachable URL.** A relative `/og.png` — or an image behind auth, on `localhost`, or blocked by robots — unfurls as a blank card or no image at all. Crawlers fetch it out-of-band with no page context, so `https://…` is mandatory. Same for `og:url` and `twitter:image`. Also: crawlers **cache aggressively** — after changing a card, re-scrape via the platform's debugger (Facebook Sharing Debugger, X Card Validator, LinkedIn Post Inspector) or the old image sticks for days.
- **SVG favicon alone = blank icon in Safari / legacy.** Never ship *only* `favicon.svg`. The ICO/PNG fallback line (§3) is what those clients render; drop it and a chunk of users get a generic globe in the tab. One extra file, non-negotiable.
- **The manifest is not a PWA — and `theme_color` there ≠ the `<meta>`.** The manifest's `theme_color`/`background_color` drive the *installed-app* window and splash screen; the `<meta name="theme-color">` drives the *browser tab* chrome. They're separate surfaces — set both, keep them consistent. And a manifest with `display: standalone` makes the site *installable* but does **nothing offline** without a service worker — don't imply offline support you didn't build (scope guard, top).
- **`og:image:width`/`height` must match the real pixels.** Declaring 1200×630 on a 600×315 image makes some unfurlers reserve the wrong box and letterbox or crop your card. Ship the actual 1200×630 raster and declare it honestly.

---

## 5. Before you ship this (checklist — full gate is `craft-and-performance.md`)

- [ ] **Favicon stack complete** — `favicon.svg` **and** an ICO/32px-PNG fallback **and** a 180×180 opaque `apple-touch-icon`; maskable icon in the manifest with center-safe padding. Tab shows the real mark in Chromium *and* Safari.
- [ ] **Twin `theme-color`** — two metas, `media`-gated light/dark, each matching the page's actual background for that scheme; chrome does not flash white on a dark page. Plus `<meta name="color-scheme" content="light dark">`.
- [ ] **OG/Twitter present & absolute** — `og:title/description/image/url`, `og:image:width=1200`/`height=630`, `twitter:card=summary_large_image`; every image/url is an absolute `https://` address; validated in one platform debugger (not just eyeballed in HTML).
- [ ] **Real 1200×630 raster** — `og.png` exists at its absolute URL, is the declared size, text ≥ 40px, logo out of the crop corners; authored from SVG if no design tool.
- [ ] **Minimal manifest** — `name`, `short_name`, `start_url`, `display`, `theme_color`, `background_color`, `icons`; installable, and you did **not** imply offline support without a service worker.
- [ ] **Per-page uniqueness** — `<title>`, `description`, `canonical`, and `og:*` are unique per route, not copied from the homepage.
- [ ] **No fabricated support claims** — Safari SVG-favicon and `theme-color` browser coverage confirmed on caniuse/MDN at write time; unsure → ship the fallback and note "confirm on Baseline". Then run the full `craft-and-performance.md` pre-ship checklist.
