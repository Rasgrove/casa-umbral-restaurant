# Client-Editable Sites — the overlay CMS layer (v3)

How to make an award-caliber static page **editable by a non-technical client from their phone** — without a build step, a headless CMS, or losing the design. Distilled from a real delivery (RO hair-salon site: 6 prototypes → chosen one shipped on a custom domain with inline editing, photo management, custom sections, and a booking system), plus two adversarially-verified research passes. Battle-tested code ships in `starter-kits/client-cms/`.

**When to use:** the brief says the owner must update prices/photos/text themselves ("să pot schimba eu prețurile"). This layer adds ~one file to the page (`admin.js`) + two serverless functions. If the client will never self-edit, skip it — every editable surface is a maintenance surface.

---

## 1. Architecture: annotate, don't generate (the overlay model)

The page stays a hand-authored, award-caliber static HTML file. Editing is an **overlay**: a shared `admin.js` reads a published JSON **manifest** and applies it at load for every visitor; `?admin` in the URL turns the same page into the editor. This is the TinaCMS/Storyblok/CloudCannon annotation model without their infrastructure.

```
page.html  (static, designed, annotated with data-* attributes)
  └── admin.js       shared overlay: render manifest → everyone; edit mode → ?admin
        ├── GET  /api/content   → manifest (public read)
        └── POST /api/content   → password-gated writes → versioned JSON in object storage
```

Manifest shape (extend as needed — every key optional, loader treats missing as empty):

```json
{
  "content":  { "p1": "de la 450 lei*", "hero-4": "…html…" },
  "photos":   { "work-2.jpg": "https://…blob…/x.jpg", "extra-171…": "…", "blk-b17-img": "…" },
  "hidden":   ["work-3.jpg"],            "hiddenSecs": ["portofoliu"],
  "order":    ["work-2.jpg","extra-…"],  "pageOrder": { "/": ["sec:servicii","blk:b17…"] },
  "services": [{ "id":"s17…","nume":"…","pret":"…","desc":"…","hidden":false }],
  "hiddenServices": ["n5"],
  "blocks":   [{ "id":"b17…","type":"banner","anchor":"servicii",
                 "fields":{"title":"…","body":"…"}, "images":{"img":{"key":"blk-b17-img","alt":""}}, "hidden":false }]
}
```

Iron rules:
- **URLs live only in the photos map** — blocks/services store *keys*, resolved at render. Replacing a photo never touches layout data.
- **Whole-array replace** for `hidden/order/blocks/services/pageOrder` (single editor + atomic publish → a flat array beats fractional indexing).
- **Baked content is never deleted, only hidden** — the original is always in the HTML, so "Revino la varianta originală" is a key-delete (`unset`), and restore is guaranteed.

## 2. Annotation conventions (author these while building the page)

| Attribute | On | Meaning |
|---|---|---|
| `data-e="<key>"` | text elements | editable text. Key taxonomy: shared across variants when semantically same (`p1–p6` prices, `n1–n6` service names, `d1–d6` descriptions, `phone`, `addr`, `hours`, `foot`, `pnote`); per-page for design voice (`hero-N`, `lead-N`, `kick-N`, `h2-N-i`, `txt-N-i`, `cap-N-i`) |
| `data-e="phone"` | a `<span>` wrapping **only the number text** | shared phone. The loader rewrites every `tel:` and `wa.me/` href from its digits (validate: 10 digits starting 0 for RO — a typo must not break call buttons). Never put the key on an anchor whose innerHTML contains more than the number |
| `data-map="<address query>"` | the `data-e="addr"` element | loader injects a Google Maps embed + Maps/Waze deep-links after it |
| `id` on top-level `<section>`s | sections | makes them hideable + reorderable + block anchors (`pageOrder` ids: `sec:<id>` / `blk:<id>`) |
| `class="phimg"` + gallery `<figure>`s | images | tap-to-replace everywhere; gallery figures also get hide/reorder/delete tools. "Add photo" **clones the last gallery figure** so new photos inherit the design |
| `<template data-block-type data-block-label data-block-desc>` | end of body | addable sections. **Author 2–3 per page with that page's own classes/vars** — text (`kicker+h2+p`), banner (the page's panel/card style), each with an optional `<img data-bi="img">` slot. Never generic markup: award pages are styled via specific class chains, bare `<h2><p>` renders broken |
| `data-bf="title|body"` / `data-bi="slot"` | inside templates | block text fields / image slots. Empty slot: dashed "tap to add photo" box in admin, `display:none` for visitors; give slots `aspect-ratio` so filling causes zero CLS |

**Plaintext vs rich:** most fields (prices `p1–p6`, headings `h2-*`/`h3-*`, kickers, captions `cap-*`, `phone`, `pnote`) get `contenteditable="plaintext-only"`, stored/applied via `textContent` — kills XSS *and* paste-from-WhatsApp garbage. Fields whose defaults contain markup stay rich — service names `n1–n6` (carry a `<small>` description child), descriptions `d1–d6`, `addr`/`hours`/`foot` (`<br>`), hero/lead (styled spans), sanitized twice (see §5).

## 3. Admin UX (research-backed decisions — don't relitigate)

- **Two modes.** Default `?admin` = safe text+photo editing. A "🧩 Aranjează" toggle arms the structural chrome (add-section dividers, hide eyes, arrows, delete). Prevents accidental layout wrecks.
- **Arrows, never drag.** Touch drag fights scroll and is undiscoverable; ◀▶ / ↑↓ swap-with-neighbor + persist the id array. Squarespace itself uses arrows for section reorder.
- **Delete = hide + Coș (trash tray).** Effect-first microcopy ("Poza dispare de pe site. O găsești oricând în Coș."), a 6s undo toast, a bar button with badge count, one-tap restore. Never the word "permanent". True delete only for things the client created.
- **Save-first staging.** Edits stage in `localStorage`; an explicit **Publică** button pushes to the server, then everyone sees it. "↺ Renunță" clears the stage. Password is verified server-side **before** edit mode turns on (see §6), then cached in `sessionStorage` for the tab (a known weakness — §6).
- **Per-element restore chip** ("↺ varianta originală") appears on focus of any overridden field — snapshot `originals[key]` at load, restore = unset.
- **Dependent UI must sync.** If services are editable, the booking form's `<select>` is **rebuilt at render** from the visible service names (edited + added − hidden). Any hardcoded copy of CMS data is a bug you'll ship.
- **Friendly dashboard** (`/admin/`): password login + big links (edit page, bookings agenda) + plain-language instructions. Clients don't discover `?admin` on their own.
- Avoid (documented failures): free color pickers, rich-text toolbars (execCommand is deprecated), month-grid calendars for ≤10 bookings/day, CAPTCHA on booking forms, custom undo stacks, intra-section block reordering.

## 4. Backend contract (serverless + object storage)

- **⚠️ THE CDN-STALE TRAP (bit us twice):** a stable-named public blob (`content.json`) serves **stale copies from the CDN even with `?t=` cache-busters and short max-age** — publishes "don't stick", bookings "disappear". **Always write versioned objects** (`store/content-<ts>-<rand>.json`), read = `list()` → newest by `uploadedAt` → fetch its unique URL. Prune old versions (keep 3–10 — free rollback history).
- POST ops, all password-gated: `content` merge · `unset[]` · `photo {base,dataURL}` (validate mime whitelist jpeg/png/webp, size cap, safe filename) · `deleteExtras[]` · whole-array `hidden/hiddenSecs/order/services/hiddenServices/blocks/pageOrder` (note: `services[].hidden` applies to client-ADDED services; baked default rows are hidden via the `hiddenServices` array of their `data-e` keys). Length-cap and type-check everything.
- Client images: canvas-resize to ≤1600px JPEG before upload (~300KB — under function body limits, strips EXIF/GPS). `accept="image/jpeg,image/png,image/webp"` makes iOS transcode HEIC for free. Write **zero** orientation code (modern browsers apply EXIF; manual rotation double-rotates).

## 5. Sanitization (three layers, non-negotiable)

The manifest round-trips through storage into `innerHTML` on every visitor — an unsanitized rich field is stored XSS. (1) plaintext-only majority (§2); (2) **server**: strip `<script|style|iframe|object|embed|svg|math…>`, all `on*=` attributes, `javascript:` URLs, cap field lengths; (3) **client render-time**: DOM-walk allowlist (`BR EM STRONG B I SMALL SPAN P`, attrs `class|style` minus `expression/javascript:/url(`) — defense against mutation-XSS via contenteditable re-serialization. Server is the authority; client-only checks are bypassable by direct POST.

## 6. Security (learned the hard way — non-negotiable)

Every point below is a bug that actually shipped on a live client site. The starter kit (`references/starter-kits/client-cms/`) already implements all of them; if you build from scratch, do not regress them.

- **`?admin` MUST be server-verified before ANY editing chrome appears.** The tempting shape — `var isAdmin = /[?&]admin/.test(location.search)` → `enableAdmin()` — hands the full editor (contenteditable, upload, structure tools) to *anyone* who types `?admin`, prompting for the password only at publish. The server password still blocks *persistence*, but the admin surface leaks and the site reads as hacked. **Fix:** `isAdmin` starts `false`; on `?admin`, prompt and verify the password against a server `op:"auth"` op (returns 200 only if correct, **writes nothing**) *before* flipping `isAdmin` and re-rendering. Gating only the "enable edit" call is **not enough** — `render()` wires admin controls (`armFigure`/`armServiceRow`/`armBlock`) whenever `isAdmin` is true, so `isAdmin` must be false until auth succeeds.
- **Harden the admin endpoints with a shared `api/_guard.js`.** (1) per-IP lockout — 5 failures / 15 min → `429 + Retry-After`, exponential backoff; (2) **constant-time** password compare (`crypto.timingSafeEqual` on SHA-256 hashes, never `===`); (3) CORS restricted to your own hosts — never `*`, never a blanket `*.vercel.app` regex (any attacker's free Vercel deploy would then read `op:"auth"` cross-origin and turn its visitors into a distributed brute-force pool). Counters are per warm serverless instance — a speed bump, not a wall; the real defense is a long, high-entropy `ADMIN_PASSWORD`.
- **Don't lean on the sessionStorage password.** It caches the raw master password in cleartext — readable via DevTools on a shared/family device, and it's non-revocable (one read = full compromise until the owner changes the env var). Acceptable for soft-launch; document that a shared device needs explicit logout, and prefer a short-lived server session token when you can.
- **Cache-bust JS on any security patch.** Assets ship with `Cache-Control: max-age=86400` — a fix to a stable-named `admin.js` will **not** reach browsers that already cached it (up to the TTL + stale-while-revalidate), so the vulnerable code keeps running after you deploy. The HTML is `max-age=0`, so version the script src (`admin.js?v=YYYYMMDD`) and every browser pulls the patched file on the next normal reload. Symptom if you forget: "I don't see the fix on the site."
- **Secrets & posture:** `ADMIN_PASSWORD` / booking secret / blob token are per-client **env vars**, never in client code; rotate the blob token if it's ever seen in cleartext; pin deps to an **exact** version (never `"latest"`, and commit a lockfile) so an upstream compromise can't auto-land in the function holding the token; add an **HSTS** header (critical for `.ro`, which isn't in the preload list); make the retention purge actually honor the privacy page's stated window. **PII in a `access:"public"` blob is soft-launch only** — the unguessable URL is obscurity, not access control; migrate bookings/leads to KV/Postgres (ACL + atomic writes) before real GDPR exposure.

## 6. Bookings module (optional; pairs with the CMS)

Request-to-confirm model — never promise a reserved slot. `{id, createdAt, serviciu, data, interval, nume, telefon(normalized 40XXXXXXXXX), status: noua|confirmata|anulata}`, versioned storage like §4, purge old/canceled ≥90 days.

- **Save-first, WhatsApp-second.** POST to the server, then a success card with a **plain `<a>`** to `wa.me/<owner>?text=<encodeURIComponent(6-line RO message with emoji)>` + `tel:` fallback. Never `window.open` in a `.then()` (popup-blocked); the visitor's tap doubles as the owner's de-facto WhatsApp notification. On save failure show the same links — no client left stranded.
- **Anti-spam, no CAPTCHA:** JS-injected honeypot (visually hidden input, not `type=hidden`) + HMAC time-trap token (GET mints `{ts, sig}`; reject sig-invalid or age <3s/>24h; **secret must be an env var** — a fallback literal in a client-deliverable repo is a real finding) + strict whitelist validation + data-level caps computed from the already-loaded JSON (2 pending/phone, phone+date+interval dupe, 30/day breaker). Spam rejections return **silent `{ok:true}`**; honest validation errors (bad date/phone) return 400 so the UI can react. Mirror server date bounds on the input (`min/max`).
- **Owner notification honestly:** there is NO free way to push into the owner's WhatsApp without the Business API. Ship: visitor wa.me tap (majority) + fire-and-forget email via a form-relay key env var (guaranteed, Gmail push) + the agenda. Unofficial VPS gateways (Baileys/WAHA) = ToS-ban risk + silent-failure ops burden — only ever as shared studio infra on a sacrificial SIM, never the client's number.
- **Agenda, not calendar** (`/admin/rezervari.html`): day-grouped list (AZI/MÂINE/weekday), pending-first, per card: tel: link, wa.me to the *client* with a prefilled confirmation template, Confirmă/Anulează status flips.

## 7. Pitfalls that actually bit us (check every one)

1. **Entrance-animation invisibility:** cloned/injected nodes inherit `.reveal { opacity:0 }` whose IntersectionObserver armed only at page load → new service rows/photos/blocks exist in the DOM but are **forever invisible**. Any dynamic insert must strip/complete the animation class (`unreveal()`: add `.in` on node + descendants).
2. **Clone the right unit:** in list layouts the sibling unit may be the `<li>` wrapper, not the styled inner div — clone the wrong node and appends nest incorrectly. Resolve row → check `parentElement.tagName === "LI"`.
3. **Strip clone metadata:** cloned figures/rows carry `data-e`/`contenteditable`/tool overlays from the original — remove them or the clone shadows the original's keys (edits fan out to both).
4. **Verify computed visibility, not DOM presence.** `element exists` passed while the user saw nothing (pitfall 1). E2E checks assert `display/opacity/height > 0`.
5. **Grep-based audits lie:** "fake superlative" / "<img>" hits inside code comments; strip comments before content QA.
6. **Purge QA junk before launch** — test services/blocks/headings published to the live store WILL be indexed (JS-rendering crawlers). Final audit must `GET /api/content` and eyeball it.
7. **Pre-paint cache for returning visitors:** apply the last manifest synchronously from `localStorage`, then fetch fresh and re-render only if changed — reordering/hiding without it = visible layout jump.
8. **PII never on public storage:** bookings hold name+phone; an unguessable public blob URL is not GDPR-grade access control — move to a non-public store in launch week, and ship a privacy page (operator identity, purpose, legal basis, retention, ANSPDCP).

## 8. Cutover & launch checklist (domain day)

Code first, DNS second: replace every hardcoded host (canonical, og:url/og:image, JSON-LD url+image, sitemap `<loc>`, robots Sitemap, owner-email links) → redeploy → add apex+www to the host (non-primary 308→primary) → registrar DNS: apex A + www CNAME per host instructions, **DNS-only/grey-cloud** so ACME issues (if ever proxied: SSL **Full (strict)**, never Flexible = redirect loop; bypass-cache rule on `/api/*`) → verify: HTTPS cert, 308, canonical on new host, clean `/api/content`, fresh booking token, one test booking → purge test data → Search Console + GBP + socials point at the new domain. Confirm env vars exist in production (`ADMIN_PASSWORD`, booking secret, email key) — a missing secret silently downgrades security.

**Sell it right:** "site + panou de administrare propriu" is a pricing-tier differentiator ("nu poți strica nimic permanent" closes the deal), and per-client passwords are per-client env vars — one codebase, many clients.
