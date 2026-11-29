// Shared auth hardening for the admin endpoints (starter-kit template).
//
// Context that shaped this: the site is on Vercel typically fronted by no WAF, and Vercel's own
// firewall is not on the free plan. Rate limiting therefore has to live inside the function.
//
// Honest limits of what this can do:
//   - The counters are per warm instance, not global. A distributed attacker who forces new
//     instances gets a fresh budget each time. For a low-traffic site most requests land on a
//     few warm instances, so this bites in practice — but it is a speed bump, not a wall.
//   - CORS only constrains BROWSERS. curl ignores it. It exists here to stop a malicious page
//     from brute-forcing through its visitors' browsers, nothing more.
//   - The real defence remains a long, high-entropy password.
import crypto from "crypto";

const WINDOW_MS = 15 * 60 * 1000; // failures older than this are forgotten
const SOFT_LIMIT = 5; // failures inside the window before lockout
const LOCK_MS = 15 * 60 * 1000; // lockout duration once tripped
const MAX_KEYS = 5000; // memory ceiling; prevents unbounded growth under attack

/** ipHash -> { count, first, lockUntil } */
const fails = new Map();

function sweep(now) {
  if (fails.size < MAX_KEYS) return;
  for (const [k, v] of fails) {
    if (v.lockUntil < now && now - v.first > WINDOW_MS) fails.delete(k);
  }
  // still oversized (sustained attack): drop the oldest half rather than grow forever
  if (fails.size >= MAX_KEYS) {
    const sorted = [...fails.entries()].sort((a, b) => a[1].first - b[1].first);
    sorted.slice(0, Math.floor(sorted.length / 2)).forEach(([k]) => fails.delete(k));
  }
}

export function ipKey(req) {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = fwd || req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown";
  // hashed so raw IPs are never held in memory or logged
  return crypto.createHash("sha256").update(String(ip)).digest("hex").slice(0, 24);
}

/** @returns {{locked: boolean, retryAfter: number}} */
export function checkLock(key) {
  const now = Date.now();
  const e = fails.get(key);
  if (e && e.lockUntil > now) {
    return { locked: true, retryAfter: Math.ceil((e.lockUntil - now) / 1000) };
  }
  return { locked: false, retryAfter: 0 };
}

export function noteFailure(key) {
  const now = Date.now();
  sweep(now);
  const e = fails.get(key);
  if (!e || now - e.first > WINDOW_MS) {
    fails.set(key, { count: 1, first: now, lockUntil: 0 });
    return;
  }
  e.count += 1;
  if (e.count >= SOFT_LIMIT) {
    // escalate: each further breach past the limit doubles the lockout, capped at 24h
    const over = e.count - SOFT_LIMIT;
    e.lockUntil = now + Math.min(LOCK_MS * Math.pow(2, over), 24 * 3600 * 1000);
  }
}

export function clearFailures(key) {
  fails.delete(key);
}

/** Constant-time password check. Never short-circuits on length. */
export function passwordOk(supplied) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = crypto.createHash("sha256").update(String(supplied == null ? "" : supplied)).digest();
  const b = crypto.createHash("sha256").update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Same-origin only. Sets the CORS header just for our own hosts; anything else gets no
 * header at all, so browsers refuse the cross-origin call. Same-origin requests from the
 * admin pages never trigger a preflight, so nothing legitimate breaks.
 */
export function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return; // same-origin or non-browser: nothing to negotiate
  let host = "";
  try { host = new URL(origin).host; } catch (e) { return; }
  // Same-origin is always allowed. Add the site's own custom domain(s) and Vercel preview URL
  // via ALLOWED_ORIGINS at clone time, e.g. "example.ro,www.example.ro,myproject-abc.vercel.app".
  // Do NOT blanket-allow *.vercel.app — that lets any attacker's free Vercel deployment read
  // op:"auth" responses cross-origin and turn its visitors into a distributed brute-force pool.
  const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map((x) => x.trim()).filter(Boolean);
  const ok =
    host === req.headers.host ||
    extra.indexOf(host) >= 0;
  if (!ok) return;
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
}

/**
 * Guards an admin request. Returns true when the handler should stop.
 * Lockout replies are cheap and immediate — no artificial delay — so a sustained attack
 * does not burn our own function budget.
 */
export function denyAdmin(req, res) {
  const key = ipKey(req);
  const { locked, retryAfter } = checkLock(key);
  if (locked) {
    res.setHeader("Retry-After", String(retryAfter));
    res.status(429).json({ error: "too_many_attempts", retryAfter });
    return true;
  }
  return false;
}
