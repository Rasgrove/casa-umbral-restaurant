// Serverless content store v3 — CLIENT SITE prototypes.
// Manifest: { content:{}, photos:{}, hidden:[], hiddenSecs:[], order:[], blocks:[] }
// Versioned public blobs (new URL per save) to bypass CDN caching.
// GET  /api/content  -> manifest
// POST /api/content  -> password-gated ops: content merge, photo upload,
//                       deleteExtras, unset, hidden/hiddenSecs/order/blocks replace.
import { put, list, del } from "@vercel/blob";
import { applyCors, denyAdmin, ipKey, noteFailure, clearFailures, passwordOk } from "./_guard.js";

const PREFIX = "store/content-";
const MAX_FIELD = 20000;          // per text field chars
const MAX_BLOCKS = 30;

/* minimal server-side sanitizer (defense layer; client re-sanitizes at render) */
function sanitizeHTML(s) {
  s = String(s).slice(0, MAX_FIELD);
  s = s.replace(/<\s*(script|style|iframe|object|embed|link|meta|form|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "");
  s = s.replace(/<\s*(script|style|iframe|object|embed|link|meta|form|svg|math)[^>]*\/?\s*>/gi, "");
  s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  s = s.replace(/(href|src|xlink:href)\s*=\s*("javascript:[^"]*"|'javascript:[^']*'|javascript:[^\s>]+)/gi, "");
  return s;
}
function cleanStrArray(a, max) {
  if (!Array.isArray(a)) return null;
  return a.slice(0, max || 100).map(function (x) { return String(x).slice(0, 200); });
}

async function loadLatest() {
  try {
    const { blobs } = await list({ prefix: PREFIX });
    if (!blobs.length) return empty([]);
    blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    const r = await fetch(blobs[0].url + "?t=" + Date.now(), { cache: "no-store" });
    const d = await r.json();
    return {
      content: d.content || {}, photos: d.photos || {},
      hidden: d.hidden || [], hiddenSecs: d.hiddenSecs || [],
      order: d.order || [], blocks: d.blocks || [], pageOrder: d.pageOrder || {},
      services: d.services || [], hiddenServices: d.hiddenServices || [], _old: blobs,
    };
  } catch (e) { return empty([]); }
}
function empty(old) {
  return { content: {}, photos: {}, hidden: [], hiddenSecs: [], order: [], blocks: [], pageOrder: {}, services: [], hiddenServices: [], _old: old };
}

async function saveVersion(s) {
  const out = { content: s.content, photos: s.photos, hidden: s.hidden, hiddenSecs: s.hiddenSecs, order: s.order, blocks: s.blocks, pageOrder: s.pageOrder, services: s.services, hiddenServices: s.hiddenServices };
  await put(PREFIX + Date.now() + ".json", JSON.stringify(out), {
    access: "public", contentType: "application/json", addRandomSuffix: true,
  });
  try {
    const old = s._old || [];
    if (old.length > 10) await del(old.slice(10).map((b) => b.url));
  } catch (e) {}
}

export default async function handler(req, res) {
  applyCors(req, res);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  if (req.method === "GET") {
    const s = await loadLatest();
    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).json({ content: s.content, photos: s.photos, hidden: s.hidden, hiddenSecs: s.hiddenSecs, order: s.order, blocks: s.blocks, pageOrder: s.pageOrder, services: s.services, hiddenServices: s.hiddenServices });
  }

  if (req.method === "POST") {
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    if (!body || typeof body !== "object") return res.status(400).json({ error: "bad_body" });
    if (denyAdmin(req, res)) return;
    const _k = ipKey(req);
    if (!passwordOk(body.password)) {
      noteFailure(_k);
      return res.status(401).json({ error: "unauthorized" });
    }
    clearFailures(_k);

    // Password probe from the admin panel — must NOT write a version.
    if (body.op === "auth") return res.status(200).json({ ok: true });

    // Defense in depth: a request that carries no mutation never writes a version.
    // Without this, every login probe ({content:{}}) burned one of the 10 retained
    // versions, so ten logins silently destroyed the entire content history.
    const MUTATING = ["unset", "deleteExtras", "hidden", "hiddenSecs", "order", "blocks", "services", "hiddenServices", "pageOrder", "photo"];
    const hasContent = body.content && typeof body.content === "object" && Object.keys(body.content).length > 0;
    if (!hasContent && !MUTATING.some((k) => body[k] !== undefined)) {
      return res.status(200).json({ ok: true, noop: true });
    }

    const store = await loadLatest();

    if (body.content && typeof body.content === "object") {
      Object.keys(body.content).slice(0, 200).forEach(function (k) {
        store.content[String(k).slice(0, 60)] = sanitizeHTML(body.content[k]);
      });
    }

    if (Array.isArray(body.unset)) {
      body.unset.slice(0, 200).forEach(function (k) { delete store.content[k]; });
    }

    if (Array.isArray(body.deleteExtras)) {
      body.deleteExtras.forEach(function (k) {
        if (String(k).indexOf("extra-") === 0) {
          delete store.photos[k];
          store.order = store.order.filter((x) => x !== k);
          store.hidden = store.hidden.filter((x) => x !== k);
        }
      });
    }

    const hid = cleanStrArray(body.hidden); if (hid) store.hidden = hid;
    const hsec = cleanStrArray(body.hiddenSecs, 30); if (hsec) store.hiddenSecs = hsec;
    const ord = cleanStrArray(body.order); if (ord) store.order = ord;

    if (Array.isArray(body.blocks)) {
      store.blocks = body.blocks.slice(0, MAX_BLOCKS).map(function (b) {
        const fields = {};
        Object.keys(b.fields || {}).slice(0, 10).forEach(function (f) {
          fields[String(f).slice(0, 30)] = sanitizeHTML(b.fields[f]);
        });
        const images = {};
        Object.keys(b.images || {}).slice(0, 4).forEach(function (slot) {
          const sl = String(slot).slice(0, 30);
          const e = b.images[slot] || {};
          if (/^blk-[a-z0-9_-]+$/i.test(String(e.key || ""))) {
            images[sl] = { key: String(e.key).slice(0, 80), alt: String(e.alt || "").slice(0, 200) };
          }
        });
        return {
          id: String(b.id || "").slice(0, 40),
          type: String(b.type || "").slice(0, 30),
          anchor: String(b.anchor || "end").slice(0, 40),
          fields: fields,
          images: images,
          hidden: !!b.hidden,
        };
      }).filter((b) => b.id && b.type);
    }

    if (Array.isArray(body.services)) {
      store.services = body.services.slice(0, 40).map(function (sv) {
        return {
          id: String(sv.id || "").slice(0, 40),
          nume: String(sv.nume || "").replace(/<[^>]*>/g, "").slice(0, 120),
          pret: String(sv.pret || "").replace(/<[^>]*>/g, "").slice(0, 60),
          desc: String(sv.desc || "").replace(/<[^>]*>/g, "").slice(0, 300),
          hidden: !!sv.hidden,
        };
      }).filter((sv) => sv.id && sv.nume);
    }
    const hsvc = cleanStrArray(body.hiddenServices, 20); if (hsvc) store.hiddenServices = hsvc;

    if (body.pageOrder && typeof body.pageOrder === "object") {
      const po = {};
      Object.keys(body.pageOrder).slice(0, 10).forEach(function (path) {
        const arr = body.pageOrder[path];
        if (Array.isArray(arr)) {
          po[String(path).slice(0, 120)] = arr.slice(0, 60)
            .map((x) => String(x).slice(0, 60)).filter((x) => /^(sec|blk):/.test(x));
        }
      });
      store.pageOrder = po;
    }

    if (body.photo && body.photo.base && body.photo.dataURL) {
      const m = /^data:(.+?);base64,(.*)$/s.exec(body.photo.dataURL);
      if (m) {
        const mime = m[1].toLowerCase();
        if (["image/jpeg", "image/png", "image/webp"].indexOf(mime) < 0) {
          return res.status(400).json({ error: "bad_image_type" });
        }
        const buf = Buffer.from(m[2], "base64");
        if (buf.length > 4 * 1024 * 1024) return res.status(413).json({ error: "image_too_large" });
        const ext = mime.indexOf("png") >= 0 ? "png" : mime.indexOf("webp") >= 0 ? "webp" : "jpg";
        const safe = String(body.photo.base).replace(/[^a-z0-9._-]/gi, "_");
        const up = await put("photos/" + safe + "." + ext, buf, { access: "public", contentType: mime, addRandomSuffix: true });
        const prev = store.photos[safe];
        store.photos[safe] = up.url;
        if (prev && prev !== up.url) { try { await del(prev); } catch (e) {} }
      }
    }

    await saveVersion(store);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "method_not_allowed" });
}
