# client-cms starter kit — overlay CMS + bookings (reference implementation)

Battle-tested code from a real shipped delivery (RO hair-salon, July 2026, live on a custom domain). Read `../../client-editable-sites.md` FIRST — it explains the architecture, conventions, and the pitfalls this code already survives (CDN-stale storage, reveal-class invisibility, clone shadowing, XSS layers, anti-spam).

## Files

| File | What it is |
|---|---|
| `assets/admin.js` | The whole overlay: visitor-side manifest render (texts/photos/hidden/order/blocks/services/pageOrder + map + phone-href sync + pre-paint cache) AND the `?admin` editor (two modes, Coș tray, toast undo, restore chips, add-section sheet, arrows, dropdown sync) |
| `assets/booking.js` | Booking form handler: honeypot injection, HMAC token fetch, date min/max, save-first submit, success/rescue cards with prefilled `wa.me` + `tel:` |
| `api/content.js` | Manifest store: versioned public blobs (never stable-named!), password-gated ops (`content/unset/photo/deleteExtras/hidden/hiddenSecs/order/services/hiddenServices/blocks/pageOrder`), server-side sanitizer |
| `api/bookings.js` | Bookings: GET token mint, public create with 4-layer anti-spam (silent 200 rejections), admin `list`/`status` ops, 90-day purge, optional owner e-mail |
| `admin/index.html` | Client-friendly dashboard: password login → edit links + instructions (Romanian) |
| `admin/rezervari.html` | Day-grouped bookings agenda with Confirmă/Anulează + per-client wa.me confirmation links |
| `vercel.json` | Cache (assets long, api no-store+noindex) + security headers |
| `package.json` | Single dependency: `@vercel/blob` |

## Adapting to a new client — swap points

1. **Brand + phone:** search-replace the business name; the owner phone lives ONLY in `SALON_WA` (`booking.js`). On your page HTML, hardcoded `tel:`/`wa.me` hrefs are rewritten at runtime from the `data-e="phone"` span. The agenda's links use each booking's CLIENT phone — nothing to swap there.
2. **Address/map:** `DEFAULT_MAP` in `admin.js` + the page's `data-map` attribute.
3. **Language of UI strings:** all admin chrome + booking copy is Romanian — translate the string literals if needed.
4. **Env vars (production!):** `ADMIN_PASSWORD` (per client!), `BOOKING_SECRET` (random hex — the fallback literal must never reach production), `BLOB_READ_WRITE_TOKEN` (auto via Blob store link), optional `WEB3FORMS_KEY` (owner e-mail notifications).
5. **Page annotation:** the target page must follow the `data-e`/`phimg`/`data-block-type` conventions — see the doc §2. Templates must be re-authored per design (never copied across looks).
6. **Domain:** hardcoded host appears in `api/bookings.js` (e-mail link) and the page head (canonical/OG/JSON-LD) — cutover checklist in doc §8.

## Known limitations (be honest with the client)
- Booking PII lands in **public** object storage guarded only by an unguessable URL — fine for a soft launch, move to a non-public store (KV/Postgres) for GDPR-grade handling.
- Single-editor assumption: whole-array publishes are last-write-wins; two simultaneous admins can clobber each other (irrelevant for a one-owner shop).
- No version-restore UI yet (server keeps old manifest versions — a rollback is a manual blob copy).
