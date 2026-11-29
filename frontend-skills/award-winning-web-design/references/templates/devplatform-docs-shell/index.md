# Delivery Queue documentation

*Version v2 · entry point · last updated 2026-06-30 · [HTML version](index.html)*

Delivery Queue accepts an event from your backend and keeps trying to deliver it to your customer's
HTTPS endpoint until it succeeds or the schedule runs out. It signs every request, records every
attempt, and hands you the failures instead of dropping them.

> **Fictional demo.** "Delivery Queue" is an invented brand. Every endpoint, key, secret, id, version
> number, date and retry figure in this documentation set is invented, and all hosts are on the
> reserved `example.com` domain.

## Quickstart in three steps

The three commands below register an endpoint, store its signing secret, and push one test event
through the queue. They use `curl` so there is nothing to install.

### Step 1 — register the endpoint

An endpoint is a URL plus the list of event types you want sent to it. The response carries the
signing secret; it is shown once and never again.

```sh
curl -X POST https://api.example.com/v2/endpoints \
  -H "Authorization: Bearer $DQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://app.example.com/hooks/delivery-queue",
    "events": ["invoice.paid", "invoice.payment_failed"],
    "retry_policy": "standard"
  }'
```

### Step 2 — store the signing secret

Put the `secret` from that response wherever the rest of your secrets live. Your handler needs it to
verify that a request really came from us; without it every request is anonymous and you must reject
the lot.

```sh
# response body, abbreviated
{
  "id": "ep_7Hq2Kd",
  "url": "https://app.example.com/hooks/delivery-queue",
  "secret": "whsec_demo_do_not_use_this_value",
  "status": "active"
}

# keep it out of your shell history
export DQ_SIGNING_SECRET="whsec_demo_do_not_use_this_value"
```

### Step 3 — send one test event

The test endpoint enqueues a synthetic `invoice.paid` event addressed to your endpoint and returns
the delivery id. Use that id to read the attempt log while you get your handler right.

```sh
curl -X POST https://api.example.com/v2/endpoints/ep_7Hq2Kd/test \
  -H "Authorization: Bearer $DQ_API_KEY"

curl https://api.example.com/v2/deliveries/dl_91Xb4m/attempts \
  -H "Authorization: Bearer $DQ_API_KEY"
```

> **Note.** A test event is billed and rate-limited exactly like a real one, and it is delivered by
> the same workers on the same schedule. There is no sandbox that behaves differently from
> production, on purpose.

Once an attempt comes back `2xx`, read [Delivery and retries](guide-delivery-and-retries.md) before
you go live: the retry schedule and the signature rules are the two things that decide whether a bad
afternoon costs you events.

## Pick your path

| Route | Page |
|---|---|
| I am wiring up a handler | [Delivery and retries](guide-delivery-and-retries.md) |
| I am seeing duplicates | [Idempotency and replays](https://docs.example.com/v2/guides/idempotency) |
| I am on call | [Monitoring deliveries](https://docs.example.com/v2/operations/monitoring) |
| I am upgrading | [Changelog](changelog.md) |

## Getting help

- Support inbox: docs@example.com — include the delivery id, it saves a round trip.
- Status and incident history: <https://status.example.com/>
- Machine-readable index of this documentation set: [llms.txt](llms.txt)

---

*Next: [Delivery and retries](guide-delivery-and-retries.md). This page is first in the reading
order, so it has no previous page.*
