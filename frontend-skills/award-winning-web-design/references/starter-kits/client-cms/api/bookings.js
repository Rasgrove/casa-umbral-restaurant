// Bookings API — CLIENT SITE.
// GET  /api/bookings                     -> anti-bot token {ts, sig}
// POST (public)  {token, adresa2, serviciu, data, interval, nume, telefon} -> create request
// POST (admin)   {password, op:'list'}                                     -> all bookings
// POST (admin)   {password, op:'status', id, status}                       -> flip status
// Storage: VERSIONED blobs store/bookings-<ts>.json (stable names get served stale by the CDN).
import { put, list, del } from "@vercel/blob";
import crypto from "crypto";
import { applyCors, denyAdmin, ipKey, noteFailure, clearFailures, passwordOk } from "./_guard.js";

const PREFIX = "store/bookings-";
const SECRET = () => {
  if (!process.env.BOOKING_SECRET) throw new Error("BOOKING_SECRET env var is required");
  return process.env.BOOKING_SECRET;
};
const VALID_STATUS = ["noua", "confirmata", "anulata"];
const VALID_INTERVAL = ["Dimineața", "Prânz", "După-amiaza"];

function sig(ts) { return crypto.createHmac("sha256", SECRET()).update(String(ts)).digest("hex").slice(0, 32); }

let _oldBlobs = [];
async function load() {
  try {
    const { blobs } = await list({ prefix: PREFIX });
    if (!blobs.length) { _oldBlobs = []; return []; }
    blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    _oldBlobs = blobs;
    // newest version has a unique URL -> CDN can never serve it stale
    const r = await fetch(blobs[0].url + "?t=" + Date.now(), { cache: "no-store" });
    const d = await r.json();
    return Array.isArray(d) ? d : [];
  } catch (e) { _oldBlobs = []; return []; }
}
async function save(arr) {
  // opportunistic purge: canceled or long-past bookings older than 90 days
  const cutoff = Date.now() - 90 * 24 * 3600 * 1000;
  arr = arr.filter((b) => !(typeof b.createdAt === "number" && b.createdAt < cutoff));
  await put(PREFIX + Date.now() + ".json", JSON.stringify(arr), {
    access: "public", contentType: "application/json", addRandomSuffix: true,
  });
  try { if (_oldBlobs.length > 3) await del(_oldBlobs.slice(3).map((b) => b.url)); } catch (e) {}
  return arr;
}
function normPhone(t) {
  let d = String(t).replace(/\D/g, "");
  if (d.startsWith("40")) d = d.slice(2);
  if (d.startsWith("4") && d.length === 11) d = d.slice(1);
  if (d.startsWith("0")) d = d.slice(1);
  return /^7\d{8}$/.test(d) ? "40" + d : null;
}
const okDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return false;
  const d = new Date(s + "T12:00:00"), now = new Date();
  now.setHours(0, 0, 0, 0);
  return d >= now && d <= new Date(now.getTime() + 60 * 24 * 3600 * 1000);
};

export default async function handler(req, res) {
  applyCors(req, res);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  if (req.method === "OPTIONS") return res.status(204).end();

  if (req.method === "GET") {
    const ts = Date.now();
    return res.status(200).json({ ts, sig: sig(ts) });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "bad_body" });

  /* ---------- admin ops ---------- */
  if (body.password) {
    if (denyAdmin(req, res)) return;
    const _k = ipKey(req);
    if (!passwordOk(body.password)) {
      noteFailure(_k);
      return res.status(401).json({ error: "unauthorized" });
    }
    clearFailures(_k);
    const all = await load();
    if (body.op === "list") return res.status(200).json({ bookings: all });
    if (body.op === "status") {
      const b = all.find((x) => x.id === String(body.id));
      if (!b) return res.status(404).json({ error: "not_found" });
      if (VALID_STATUS.indexOf(body.status) < 0) return res.status(400).json({ error: "bad_status" });
      b.status = body.status;
      if (body.status === "confirmata") b.confirmedAt = Date.now();
      await save(all);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "bad_op" });
  }

  /* ---------- public create (layered anti-abuse; rejections are SILENT 200s) ---------- */
  const silent = () => res.status(200).json({ ok: true });

  if (body.adresa2) return silent();                                   // honeypot
  const tok = body.token || {};
  if (!tok.ts || sig(tok.ts) !== tok.sig) return silent();             // forged/missing token
  const age = Date.now() - Number(tok.ts);
  if (age < 3000 || age > 24 * 3600 * 1000) return silent();           // too fast / stale

  const telefon = normPhone(body.telefon);
  const interval = VALID_INTERVAL.indexOf(String(body.interval)) >= 0 ? String(body.interval) : "Dimineața";
  const nume = String(body.nume || "").trim().slice(0, 80);
  const serviciu = String(body.serviciu || "").trim().slice(0, 80);
  if (!telefon || !nume || !serviciu || !okDate(body.data)) return res.status(400).json({ error: "invalid" });

  const all = await load();

  /* The caps below reject REAL PEOPLE, not bots — a returning client with two pending
     requests, someone re-submitting the same slot, or anyone unlucky enough to arrive on a
     busy day. Answering them with a silent 200 showed a green "request registered" card for
     a booking that was never stored, which is how a client ends up at the salon for an
     appointment that does not exist. They now get an honest status and a way to reach the
     salon. Only genuine bot signals above (honeypot, forged token, timing) stay silent. */
  if (all.filter((b) => b.createdAt > Date.now() - 24 * 3600 * 1000).length >= 30) {
    return res.status(503).json({
      error: "capacity",
      message: "Sunt foarte multe cereri astăzi și nu am putut înregistra cererea online. Te rugăm scrie-ne pe WhatsApp sau sună — răspundem imediat.",
    });
  }
  if (all.filter((b) => b.telefon === telefon && b.status === "noua").length >= 2) {
    return res.status(409).json({
      error: "too_many_pending",
      message: "Ai deja două cereri de programare în așteptare pe acest număr. Te sunăm noi pentru confirmare — sau scrie-ne pe WhatsApp dacă vrei să le modifici.",
    });
  }
  if (all.some((b) => b.telefon === telefon && b.data === body.data && b.interval === interval && b.status !== "anulata")) {
    return res.status(409).json({
      error: "duplicate",
      message: "Ai deja o cerere de programare pentru această dată și interval. Nu e nevoie să o trimiți din nou — te contactăm pentru confirmare.",
    });
  }

  all.push({
    id: "r" + Date.now() + Math.random().toString(36).slice(2, 6),
    createdAt: Date.now(),
    serviciu, data: String(body.data), interval, nume, telefon,
    status: "noua",
  });
  await save(all);

  // owner notification e-mail (activates when WEB3FORMS_KEY env var is set) — fire-and-forget
  if (process.env.WEB3FORMS_KEY) {
    const dataRO = new Date(body.data + "T12:00:00").toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });
    try {
      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: process.env.WEB3FORMS_KEY,
          subject: "🔔 Programare nouă: " + nume + " — " + dataRO + ", " + interval,
          from_name: "Site CLIENT SITE",
          message:
            "Programare nouă pe site:\n\n" +
            "👤 Nume: " + nume + "\n" +
            "📞 Telefon: 0" + telefon.slice(2) + "\n" +
            "📅 Data: " + dataRO + "\n" +
            "🕐 Interval: " + interval + "\n" +
            "✂️ Serviciu: " + serviciu + "\n\n" +
            "Vezi toate programările: /admin/rezervari.html",
        }),
      });
    } catch (e) { /* notification failure must never break the booking */ }
  }

  return res.status(200).json({ ok: true });
}
