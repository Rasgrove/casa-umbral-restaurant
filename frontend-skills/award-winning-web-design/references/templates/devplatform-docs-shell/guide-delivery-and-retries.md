# Delivery and retries

*Version v2 · guide · last updated 2026-07-14 · [HTML version](guide-delivery-and-retries.html)*

> **You are reading v2. The current version is v3.**
> [Read this same page in v3](https://docs.example.com/v3/guides/delivery-and-retries) — the retry
> schedule changed there, so do not copy figures from this page into a v3 integration. v3 has been
> the current version since 2026-06-02.

> **Fictional demo.** Every header name, endpoint, id, date and retry figure below is invented,
> including the whole schedule in section 02. All hosts are on the reserved `example.com` domain.

A delivery is one event addressed to one endpoint. This page is the whole contract: when we try, how
long we wait between tries, what we count as success, how you prove the request came from us, and
what happens to an event nobody accepted.

## 01 How one delivery moves

Your backend creates an event. We fan it out into one *delivery* per subscribed endpoint, and each
delivery is retried on its own schedule — a slow endpoint never holds up a fast one.

1. **Queued.** The delivery exists and has never been attempted. It carries the event body exactly as
   you sent it; we do not re-serialise your JSON.
2. **Attempting.** A worker performs an HTTP `POST` with the signature headers described below.
3. **Delivered** or **failed.** The attempt is recorded either way, with the response status, the
   first 2 KB of the response body, and the round-trip time.
4. **Exhausted.** All seven attempts failed. The delivery stops and moves to the dead-letter store
   described in section 06.

Delivery is **at-least-once**. A response we never read — a timeout, a reset connection, a proxy that
swallows the reply — is a failure from our side even if your handler finished the work, so your
handler has to tolerate seeing the same delivery id twice.

## 02 The retry schedule

The `standard` policy makes **seven attempts**: the first one, then six retries. The second column is
the wait after the previous attempt; the third is the sum of every wait above it.

| Attempt | Wait after the previous attempt | Elapsed since the first attempt |
|---|---|---|
| 1 | — (immediate) | 0 s |
| 2 | 30 s | 30 s |
| 3 | 2 min | 2 min 30 s |
| 4 | 10 min | 12 min 30 s |
| 5 | 1 h | 1 h 12 min 30 s |
| 6 | 6 h | 7 h 12 min 30 s |
| 7 | 24 h | 31 h 12 min 30 s |

The six waits add up to 31 h 12 min 30 s: an endpoint that is down for a working day and a night
still receives everything, and an endpoint that is down for two days does not. There is no eighth
attempt and the schedule never restarts on its own — a replay is something you ask for.

> **Note.** Each wait carries up to ±10 % of jitter, so the elapsed column is the schedule rather than
> a promise about wall-clock time. Two endpoints that failed in the same second are not retried in
> the same second.

The `aggressive` policy keeps the same seven attempts but caps every wait at 10 min, which compresses
the window to well under two hours; `none` makes the single first attempt and then exhausts.

## 03 What counts as a successful delivery

Any `2xx` status is success. Everything else is a failure and is retried, with two rules worth
knowing before you debug a duplicate.

- **Redirects are not followed.** A `301`, `302` or `307` is recorded as a failed attempt. Change the
  endpoint URL instead.
- **The timeout is yours to set.** `timeout_ms` defaults to 5 000 and is measured from the first byte
  sent to the last byte of the response headers.
- **Respond first, work later.** Acknowledge with `200` as soon as the payload is persisted and do the
  real work off the request. A handler that finishes a 9-second job before replying will be retried
  at 5 000 ms while it is still working, which is exactly how a duplicate is created.

> **Warning.** Returning `410 Gone` does *not* unsubscribe the endpoint in v2 — it is an ordinary
> failure and the delivery is retried to the end of the schedule. Disable the endpoint through the
> API, or set `disable_after`.

## 04 Verifying the signature

Every request carries two headers: `DQ-Timestamp`, the Unix seconds at which we signed, and
`DQ-Signature`, the string `v2,` followed by the base64 HMAC-SHA-256 of
`<timestamp>.<raw body>` keyed with your endpoint secret.

Verify against the **raw request body**, before any JSON parsing.

### Node.js

```js
const crypto = require('node:crypto');

// Reject anything signed more than five minutes ago.
const TOLERANCE_SECONDS = 300;

function verify(rawBody, headers, secret) {
  const ts  = headers['dq-timestamp'];
  const sig = headers['dq-signature'];
  if (!ts || !sig || !sig.startsWith('v2,')) return false;

  const age = Math.abs(Date.now() / 1000 - Number(ts));
  if (!Number.isFinite(age) || age > TOLERANCE_SECONDS) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(ts + '.')
    .update(rawBody)              // a Buffer, not a parsed object
    .digest('base64');

  const a = Buffer.from(expected);
  const b = Buffer.from(sig.slice(3));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
```

### Python

```python
import base64, hashlib, hmac, time

TOLERANCE_SECONDS = 300

def verify(raw_body: bytes, headers, secret: str) -> bool:
    ts  = headers.get("DQ-Timestamp")
    sig = headers.get("DQ-Signature", "")
    if not ts or not sig.startswith("v2,"):
        return False
    if abs(time.time() - int(ts)) > TOLERANCE_SECONDS:
        return False

    signed = ts.encode() + b"." + raw_body
    digest = hmac.new(secret.encode(), signed, hashlib.sha256).digest()
    expected = base64.b64encode(digest).decode()

    # constant-time compare, never ==
    return hmac.compare_digest(expected, sig[3:])
```

> **Breaking change.** The `v1,` signature scheme (hex-encoded, body only, no timestamp) was removed
> in 2.6.0 and is never sent. A handler that still accepts it will accept a replayed request forever.
> See [2.6.0 in the changelog](changelog.md).

## 05 Endpoint parameters

- **`url`** *(string, required)* — the absolute `https://` URL we post to. Plain HTTP is rejected at
  creation time, and the host must resolve to a public address.
- **`events`** *(array of strings, required)* — event types this endpoint subscribes to. An empty
  array is rejected; use `["*"]` if you really want everything, and expect the volume.
- **`retry_policy`** *(string, default `"standard"`)* — one of `standard`, `aggressive`, `none`.
  Deliveries already in flight keep the schedule they started on.
- **`timeout_ms`** *(integer, 1000–15000, default 5000)* — how long one attempt may take before we
  abandon it and count it as failed.
- **`disable_after`** *(integer, default 0)* — consecutive exhausted deliveries after which the
  endpoint is disabled and we email the account's technical contact. `0` means never.
- **`secret`** *(string, read-once)* — returned once at creation and on rotation. Rotating issues a
  second live secret and both are accepted for one hour.

## 06 When the schedule runs out

After the seventh failed attempt the delivery becomes `exhausted` and is copied to the dead-letter
store, where it is kept for 30 days with its full payload, its headers, and every attempt's response.

- Alert on the exhausted count, not on the failure count.
- `POST /v2/deliveries/<id>/replay` re-enqueues one delivery at attempt 1 with a fresh signature and
  the original body, carrying the same delivery id — so an idempotent handler treats it as the
  duplicate it is.

---

*Previous: [Introduction and quickstart](index.md) · Next:
[Signing and verifying payloads](https://docs.example.com/v2/guides/signing)*
