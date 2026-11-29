# Changelog

*Version v2 · release notes · nine releases listed · last updated 2026-07-21 ·
[HTML version](changelog.html)*

Grouped by what it costs you, not by date. Read the first two sections if you are upgrading in a
hurry; the last two are here so you can confirm a bug you hit is already fixed.

> **Fictional demo.** Every release, version number, date, deadline, header name, endpoint and bug
> below is invented. All hosts are on the reserved `example.com` domain.

## 01 How this page is organised

Version numbers and dates are metadata inside each entry, not the headings. The heading you are
scanning for is the *obligation*:

- **Breaking** — your code stops working unless you change it. Every entry carries a migration note.
- **Action required** — no code change, but somebody has to do something before a stated date.
- **Behind a flag** — new behaviour that is off until you turn it on.
- **Fixed** — nothing to do.

Every entry has a permalink, so a support reply can point at one fix rather than at this page. The
three labels used inside entries — Added, Changed, Removed — are words first; in the HTML twin they
also carry a colour, and the colour is never the only signal.

## 02 Release in focus

One release is highlighted at a time, and it is the only entry with a figure. Patch releases get
typography and nothing else; that difference is the hierarchy.

**This is not the newest release.** The newest is 2.8.3 (2026-07-21), a patch under *Action
required*. The one in focus is 2.8.0 — older, and still the release that changes the most for the
most readers.

### Retry schedule is set per endpoint

`2.8.0` · 2026-05-19 · permalink `changelog.html#rel-2-8-0` · **Changed**, **Removed**

Each endpoint now chooses its own retry behaviour with `retry_policy` (`standard`, `aggressive`,
`none`). The account-wide `retry_preset` setting is removed. Endpoints that were on the old default
keep an identical schedule under `standard`, so most integrations see no change in timing — only in
where the setting lives.

**Migration**

1. Read your current account setting from `GET /v2/account/settings` and note the preset name.
2. Set `retry_policy` on every endpoint: `PATCH /v2/endpoints/<id>`. Endpoints left unset behave as
   `standard`.
3. Delete the `retry_preset` field from your provisioning code. It is ignored on write and absent on
   read; nothing errors, which is why this one is easy to miss.

Full schedule: [Delivery and retries, section 02](guide-delivery-and-retries.md).

Shipped 2026-05-19, twenty-one days after 2.7.2 (2026-04-28) — 21 days.

## 03 Breaking — you must change code

Also breaking, and listed above because it is the current highlight: 2.8.0, retry schedule is set per
endpoint.

### Signature scheme v2; the v1 scheme is gone

`2.6.0` · 2026-02-10 · permalink `changelog.html#rel-2-6-0` · **Added**, **Removed**

Requests now carry `DQ-Timestamp` and a `DQ-Signature` of the form `v2,<base64>`, computed over
`<timestamp>.<raw body>`. The old hex signature over the body alone, sent as `X-DQ-Signature`, is no
longer sent at all — it had no timestamp, so a captured request stayed valid forever.

**Migration**

1. Accept both header names for one deploy, then delete the `X-DQ-Signature` branch.
2. Compare with a constant-time function, never `==`.
3. Reject anything whose timestamp is more than 300 s from now — without that check the new scheme is
   no safer than the old one.

Working code in both languages:
[Verifying the signature](guide-delivery-and-retries.md).

## 04 Action required — no code change

### TLS 1.2 is the minimum for your endpoint

`2.8.3` · 2026-07-21 · permalink `changelog.html#rel-2-8-3` · **Changed**

From 2026-09-01 our workers will not negotiate TLS 1.0 or 1.1 to your endpoint. Until then, an
endpoint that only offers those is warned in the attempt log with `tls_deprecated`; afterwards the
attempt simply fails and is retried on the normal schedule.

### Two more source addresses

`2.7.0` · 2026-03-24 · permalink `changelog.html#rel-2-7-0` · **Added**

Deliveries now leave from six source addresses instead of four. If you allow-list us at a firewall,
add the two new ones before 2026-08-31. An allow-list is a weak control on its own; the signature is
the real check, and it does not care which address the request came from.

## 05 Behind a flag — opt in when you are ready

### Parallel delivery per endpoint

`2.8.2` · 2026-06-30 · permalink `changelog.html#rel-2-8-2` · **Added**

With `parallel_delivery` on, an endpoint receives up to four deliveries at once instead of one at a
time. It empties a backlog far faster and it removes the last ordering guarantee you had.

### Idempotency key echoed back

`2.7.1` · 2026-04-07 · permalink `changelog.html#rel-2-7-1` · **Added**

With `echo_idempotency_key` on, any `Idempotency-Key` you set when creating the event is sent on to
your endpoint as `DQ-Idempotency-Key`.

## 06 Fixed — nothing to do

### Attempt list dropped its last page

`2.8.1` · 2026-06-08 · permalink `changelog.html#rel-2-8-1` · **Changed**

`GET /v2/deliveries/<id>/attempts` returned a cursor for a page that was then reported empty when the
total was an exact multiple of the page size.

### Dead-letter export timestamps were local

`2.7.2` · 2026-04-28 · permalink `changelog.html#rel-2-7-2` · **Changed**

The CSV export wrote attempt times in the account's display timezone while the API returned UTC. The
export is UTC with an explicit `Z`, matching the API.

### A 307 redirect counted as delivered

`2.6.1` · 2026-02-24 · permalink `changelog.html#rel-2-6-1` · **Changed**

A `307` was recorded as a success while the body never reached the final URL. Redirects are failures
and are retried.

## 07 Older releases

This page lists the v2 line from 2.6.0 onwards. Earlier v2 releases are in the
[v2 archive](https://docs.example.com/v2/changelog/archive), and the v1 line has its own changelog
under [v1](https://docs.example.com/v1/).

> **Note.** v3 became the current version on 2026-06-02. The v2 line receives security fixes until
> 2027-06-02 — twelve months from that date — and the three releases on this page dated after it are
> maintenance, not new features.

---

*Previous: [Dead-letter handling](https://docs.example.com/v2/operations/dead-letter). This page is
last in the reading order, so it has no next page.*
