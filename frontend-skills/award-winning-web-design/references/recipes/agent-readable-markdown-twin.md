# Recipe — Agent-readable markdown twin + `llms.txt`, serving a plain-text page to LLM readers

**What this builds:** the **alternate representation** layer a documentation-shaped page needs in 2026 — a per-page markdown **twin** served at the same URL with `.md` appended, an `llms.txt` index written to the actual llmstxt.org grammar (one required H1, a blockquote summary, `## `-delimited link lists whose items are `- [Name](url): note`, and the reserved `## Optional` heading), and — where you control a server — **HTTP content negotiation** on the canonical URL so `Accept: text/markdown` returns markdown while a browser still gets HTML. Plus the **static-folder version** a self-contained template can actually ship: sibling `.md` files and an `llms.txt` next to the HTML, wired from `<head>` with `<link rel="alternate" type="text/markdown">`, under one hard rule — **delete every twin and the page is unchanged**. **When to use:** any docs site, API reference, trust centre, comparison page, changelog, or knowledge base whose readers now include agents as well as people. **Do not use it** on a marketing homepage: a twin of a page whose content is a hero line and three CTAs is a maintenance liability with nothing in it.

Zero JavaScript, zero animation, zero dependency. The whole recipe is files and headers.

> **Cross-links (read alongside):** the `<head>` this extends is [`document-head-metadata.md`](./document-head-metadata.md) — its five sections (`## 1` the head block · `## 2` the 1200×630 share image · `## 3` the favicon stack · `## 4` gotchas · `## 5` before you ship) contain **no alternate-representation guidance at all**, which is the hole this file fills; add the one `<link>` from §6 here to that file's block, do not fork it. The per-file self-containment law this recipe must not break is [`templates/README.md`](../templates/README.md) **step 2**: "**Self-contained is a per-FILE rule, not a per-folder file count**" and "**no asset shared between files**". Section-markup counting, and the warning that a `0 / N` is not a verdict, are [`component-patterns.md` → *Duplication ledger — the recipe queue*](../component-patterns.md#duplication-ledger--the-recipe-queue). The a11y / CWV gate is [`craft-and-performance.md`](../craft-and-performance.md); §10 here points at it and does not replace it.

> **The one template that consumes this recipe, and exactly how far it goes.** It is [`templates/devplatform-docs-shell/`](../templates/devplatform-docs-shell/) — **not** `dataplatform-trust-centre-audit`, which an earlier draft of this line named and which implements none of this (`grep -c 'rel="alternate"' references/templates/dataplatform-trust-centre-audit/index.html` → `0`). Opened file by file on **2026-07-28**, the docs shell implements **four** of this recipe's parts and **omits three**, and you should know which before you copy it.
> **Implements:** three `.md` twins (`index.md`, `guide-delivery-and-retries.md`, `changelog.md`) for its three real pages · an `llms.txt` that passes every grammar gate in §10 (checked mechanically: exactly one `#`, a `>` blockquote as the first non-blank line after it, no heading between that blockquote and the first `##`, 17/17 list items matching `- [Name](url): note`, `## Optional` used for skippable material, and all three of its local `.md` links resolving on disk) · §6a's **first** `<link>` only — `<link rel="alternate" type="text/markdown" href="…md">`, one per page at line 9/9/11 · and §6c's hard rule, with the delete test recorded as actually run in its `TEMPLATE.md`.
> **Omits:** §6a's **second** `<link rel="alternate" type="text/plain" href="llms.txt">` — the string `llms.txt` appears in those three HTML files only inside comments, never in a `<link>` or an `<a href>` · §6b's visible affordance entirely, which its `TEMPLATE.md` states as a deliberate choice ("There is no visible link to a `.md` file, no `llms.txt` link in a footer") · and §3's top-of-twin index pointer — all three twins open `# Title` followed by an italic metadata line, not the `> ## Documentation index` blockquote. §4 does not apply to it at all: it is a `file://` template with no server.
> **So: no template in this library ships the whole recipe, and this file is the specification, not a description of something already built.** Where §6b prints numbers, they come from the render harness under that section — not from the docs shell, which does not contain the block.

---

## 0. Why this recipe exists — this is an ABSENCE, not a duplication

**Read this section before any future count-based round deletes the file.** Every other recipe in `recipes/` earns its slot by *duplication*: N templates hand-roll the same section badly, so the recipe ends the re-cutting. This one earns its slot the opposite way — outside the single partial consumer described in the box above, the pattern appears **zero** times in the library, and that zero means *nobody has built it yet*, not *nobody needs it*. [`component-patterns.md`](../component-patterns.md) warns about exactly this misreading in its ledger: *"When a row reads "do not build", check what its signal is actually asking for before believing it."* A signal that asks *how many templates already ship an agent-readable twin* can only ever return 0, because until this file existed the library had no vocabulary for one.

Measured **2026-07-28** from the skill root. Every figure reproduces from the command beside it, **on the tree as it stands after this recipe and its consumer both landed** — the earlier "0 across the whole skill" reading was true only before that, and is deliberately not printed here as a number you could no longer reproduce.

| Finding | Measured | Command |
|---|---|---|
| Template folders / `index.html` files (denominator — **volatile, see below**) | **64** | `ls references/templates/*/index.html \| wc -l` |
| Template **folders** shipping any `rel="alternate"` link | **1** — `devplatform-docs-shell`, this recipe's partial consumer (see the box above) | `grep -rl 'rel="alternate"' references/templates --include='*.html' \| cut -d/ -f3 \| sort -u \| wc -l` |
| **Every other** template *page* mentioning `llms.txt` or `text/markdown` | **0** | `grep -rlE 'llms\.txt\|text/markdown' references/templates --include='*.html' \| grep -v devplatform-docs-shell \| wc -l` |
| **Every other** recipe mentioning either | **0** | `grep -rilE 'llms\.txt\|text/markdown' references/recipes \| grep -v agent-readable-markdown-twin \| wc -l` |
| Mentions of *alternate representations* anywhere in `document-head-metadata.md` | **0** | `grep -c 'alternate' references/recipes/document-head-metadata.md` |

**Rows 3 and 4 are the live tripwires, and they are deliberately written without a denominator** — they exclude by *name*, so they keep returning 0 no matter how many templates the library grows. If either ever returns non-zero, a *second* consumer has started hand-rolling this and the recipe needs a duplication ledger like everyone else's. Row 2 is not that signal: it is this file's own consumer.

**Both of those commands had to be narrowed on this pass, and the reason is the lesson.** Written the obvious way — `grep -rl … references/templates | wc -l` — row 2 returned **5**, not 1, the moment the consumer grew from one file to eight: the same folder now has three `.html` pages plus a `TEMPLATE.md` that quotes the string, and `templates/README.md` describes the pattern in its Pick-a-template row. Row 3, exclusion and all, returned **1** for that same `README.md` — a *false tripwire*, firing not on a second consumer but on the library's own index describing the first. Both are now scoped with `--include='*.html'` (and row 2 folded to unique folders with `cut -d/ -f3 | sort -u`), which is what each row actually meant: **a tripwire that counts prose about the pattern will eventually fire on this very sentence.** Measure the markup, never the commentary.

**A caution earned during this write-up, not imagined.** The denominator here read **61** when the file was drafted, **63** when the self-sweep re-ran it, and **64** on the final pass — three different values inside one working day, as other builds landed on disk mid-session. Rows originally written as "0 / 61" started returning "1". Nothing was wrong with the reasoning; the tree moved underneath it. That is why the two rows that carry the argument were rewritten to exclude by filename instead of dividing by a count. **Re-run every command. Never carry a count across an edit, and prefer a signal that does not need a denominator to one that does.**

**And unlike most of the parked queue, this one's answer to "what are people doing right now" is checkable against live URLs** — which is §1.

---

## 1. What is actually in production — measured, with the command

Everything in this table was fetched on **2026-07-28**. It is a dated snapshot of other people's servers, which you do not control: **re-run the commands before citing any row.** Where a row says *not observed*, that is a measurement, not an opinion.

| Claim | Result | Command |
|---|---|---|
| `platform.claude.com` publishes `/llms.txt` | **200**, `Content-Type: text/plain; charset=UTF-8`, `Content-Length: 56941` | `curl -sSI https://platform.claude.com/llms.txt` |
| …serves a per-page `.md` twin | **200**, `Content-Type: text/markdown; charset=utf-8`, internal `x-middleware-rewrite: /docs/as-markdown/en/intro` | `curl -sSI https://platform.claude.com/docs/en/intro.md` |
| …content-negotiates the **canonical** URL | `Accept: text/markdown` → `text/markdown` · `Accept: text/html` → `text/html`, same URL | `curl -sSI -H 'Accept: text/markdown' https://platform.claude.com/docs/en/intro` |
| Mintlify ships the twin **and the top-of-file pointer** | **200** `text/markdown`, `x-robots-tag: noindex, nofollow`, body opens with a blockquote pointing at `/docs/llms.txt` | `curl -sS https://www.mintlify.com/docs/ai/llmstxt.md \| head -4` |
| Mintlify's `llms.txt` is **spec-shaped** | `# Mintlify` → blockquote summary → `## Docs` → `- [Name](url.md): note` | `curl -sS https://www.mintlify.com/docs/llms.txt \| head -8` |
| Stripe content-negotiates **and** de-indexes the markdown | `Vary: Accept` on **both** representations; `X-Robots-Tag: none` on the markdown one and on `/llms.txt`; no `X-Robots-Tag` on the HTML. **Note the type it actually sends: `text/plain; charset=utf-8`, not `text/markdown`** — the negotiation is real (HTML asks, HTML arrives) but Stripe is not the model for the media type; Anthropic and Cloudflare are | `curl -sSI -H 'Accept: text/markdown' https://docs.stripe.com/api` |
| Cloudflare serves the twin under **both** index spellings | `/workers/index.md` **200** *and* `/workers/index.html.md` **200**, both `text/markdown`; a nonsense `.md` path 404s (control) | `curl -sSLo /dev/null -w '%{http_code}\n' https://developers.cloudflare.com/workers/index.html.md` |
| Cloudflare's `llms-full.txt` | **200**, `text/markdown; charset=utf-8`, and **56,347,649 bytes downloaded** | `curl -sSLo /dev/null -w '%{size_download}\n' https://developers.cloudflare.com/llms-full.txt` |
| A `Link: …; rel="llms-txt"` discovery header, anywhere in the set above | **not observed on any of them** | see §5 |
| `llms-txt` / `llms-full-txt` in the IANA link-relations registry | **absent** (0 matches) | `curl -sS https://www.iana.org/assignments/link-relations/link-relations-1.csv \| grep -ci '^llms'` |
| `service-meta` in that registry | **present** — and it is what Stripe actually sends: `Link: </.well-known/skills/index.json>; rel="service-meta"` | same file, `grep -i '^service-meta'` |

Two readings worth taking away before you write a line:

- **The mechanism is old, not new.** Content negotiation on `Accept` was specified for HTTP/1.1 in **RFC 2616 (June 1999)**, which **RFC 7231** obsoleted and **RFC 9110** (HTTP Semantics, **June 2022**, STD 97) obsoletes in turn — 9110 is the text to cite today, 2616 is where the mechanism dates from. From that 1999 endpoint to the 2026 measurement date at the head of this section is **27 years**, recomputed from those two printed dates and not from whenever you happen to be reading this. `text/markdown` has been an IANA-registered media type since **RFC 7763 (March 2016)**. You are not adopting a standard, you are finally using one.
- **`llms-full.txt` is not in the spec, and it is enormous.** The string `llms-full` appears **zero** times on llmstxt.org (`curl -sS https://llmstxt.org/ | grep -c llms-full` → `0`); the only "full" variant the page names is FastHTML's `llms-ctx-full.txt`, a *generated* expansion, and a different filename. `llms-full.txt` is a de-facto convention popularised by tooling. Cloudflare's is **56,347,649 bytes** — recomputed here from that one figure, that is **56.3 MB** (÷ 1,000,000) or **53.7 MiB** (÷ 1,048,576), and at the common four-bytes-per-token *rule of thumb* — an assumption, not a measurement — roughly **14 million tokens**. No model reads that in one pass. Ship it because a crawler may want it whole, never because an agent will "just load the docs".
- **That byte figure is a download, not a header, and the distinction cost a round of this file.** `curl -sSLI` on that URL returns **no `Content-Length` at all** — measured twice today, including with `Accept-Encoding: identity`; the response carries `Vary: accept-encoding` and arrives chunked. An earlier draft printed `Content-Length: 56347649` beside a `-I` command that never emits it: right number, wrong provenance. The `%{size_download}` form above is what actually produced the figure, and it costs you a 56 MB transfer to reproduce — which is itself the point of the bullet.

---

## 2. `llms.txt` — the exact grammar, and why the precision is the point

The format is short enough that people paraphrase it, and the paraphrases drift. Quoted verbatim from **llmstxt.org**, which specifies the sections "as markdown, in the specific order":

> An optional byte-order mark (BOM)
> An H1 with the name of the project or site. This is the only required section
> A blockquote with a short summary of the project, containing key information necessary for understanding the rest of the file
> Zero or more markdown sections (e.g. paragraphs, lists, etc) of any type except headings, containing more detailed information about the project and how to interpret the provided files
> Zero or more markdown sections delimited by H2 headers, containing "file lists" of URLs where further detail is available

and, for the items inside those lists:

> Each "file list" is a markdown list, containing a required markdown hyperlink `[name](url)`, then optionally a `:` and notes about the file.

and the one reserved heading:

> Note that the "Optional" section has a special meaning—if it's included, the URLs provided there can be skipped if a shorter context is needed. Use it for secondary information which can often be skipped.

Four constraints fall straight out of that, and they are the ones people break:

1. **Exactly one H1, and it is the project name.** Not "Documentation", not a tagline.
2. **The summary is a blockquote, not a paragraph.** A paragraph is legal markdown and is *not* the summary slot — it lands in the "zero or more sections" bucket instead.
3. **Between the blockquote and the first `##` you may write prose, and you may not write a heading.** An `###` in there is out of grammar.
4. **`## Optional` is reserved.** Naming a section "Optional" because it lists optional add-ons tells a reader to *skip it*. Call that section anything else.

### 2a. The complete file

Every `⟨placeholder⟩` is a swap point. URLs use `example.com`, which **RFC 2606 (BCP 32)** reserves for exactly this purpose — no invented company, no domain that could belong to someone.

```markdown
# ⟨Project Name⟩

> ⟨One paragraph. What the product is, who it is for, and the single thing a reader
> must know to interpret everything below — e.g. that all endpoints are versioned by
> date, or that pricing is per seat. Not marketing copy: an agent reads this as
> preamble to every page it fetches afterwards.⟩

⟨Optional prose. Two or three sentences at most, and NO heading of any level here.
Good uses: naming the conventions ("every page below is also available as HTML at
the same URL without the .md suffix"), or stating the review cadence. Bad uses:
a feature list — that is what the link sections are for.⟩

## Docs

- [Quickstart](https://example.com/docs/quickstart.md): Install, authenticate, and make one request in under five minutes.
- [Authentication](https://example.com/docs/authentication.md): Key types, rotation, and the scopes each grants.
- [Rate limits](https://example.com/docs/rate-limits.md): Per-key ceilings, the burst window, and the retry headers we return.
- [Errors](https://example.com/docs/errors.md): Every error code, what causes it, and whether retrying helps.

## API reference

- [Endpoints](https://example.com/reference/endpoints.md): One entry per endpoint with parameters and an example response.
- [Webhooks](https://example.com/reference/webhooks.md): Event names, payload shapes, and the signature scheme.

## Optional

- [Changelog](https://example.com/changelog.md): Dated release notes. Skip unless the reader asked about a version.
- [Glossary](https://example.com/glossary.md): Terminology, useful only for a first-time reader.
```

**Point every link at the `.md` twin, not at the HTML.** Mintlify's production file does this on every entry — an agent that follows a link from `llms.txt` should land on markdown without a second negotiation round trip. If a page has no twin, either link the HTML and say so in the note, or leave the page out.

**`llms-full.txt`, if you ship it,** is the concatenation of those same pages in the same order. It is not spec'd, it is not a substitute for `llms.txt`, and per §1 it can reach tens of megabytes — ship both, and never make it the only index.

---

## 3. The per-page twin — a lossless restatement, with the pointer at the top

llmstxt.org, on the twin itself:

> We furthermore propose that pages on websites that have information that might be useful for LLMs to read provide a clean markdown version of those pages at the same URL as the original page, but with .md appended. (URLs without file names should append index.html.md instead.)

`page.html` → `page.html.md`, or if your URLs are extensionless, `/docs/quickstart` → `/docs/quickstart.md`, and a directory URL `/workers/` → `/workers/index.html.md`. **The spec form is `index.html.md`;** Cloudflare answers **both** `index.md` and `index.html.md` with real markdown (measured, §1) and Anthropic answers `index.html.md` with a **404**. If you generate the twins, answer the spec spelling — it costs one alias.

**Put the index pointer at the TOP of every twin.** Mintlify's production twin opens with exactly this, and the body begins only after it:

```markdown
> ## Documentation Index
> Fetch the complete documentation index at: https://www.mintlify.com/docs/llms.txt
> Use this file to discover all available pages before exploring further.
```

The reasoning, stated as reasoning rather than as a measurement: a fetcher that truncates a long document keeps the **beginning**, so a pointer in the footer is the part most likely to be dropped. I have not instrumented any client's truncation behaviour and neither should you claim to — but the top costs nothing and the bottom is a bet.

There is a second production shape for the head of a twin, and it is not a competitor: **Cloudflare ships YAML frontmatter** (`---` / `description:` / `title:` / `image:` / `---`) before its H1. Frontmatter carries *metadata*; the blockquote carries *an instruction*. You can ship both; ship at least one.

### 3a. The complete twin

```markdown
> ## Documentation index
> This is one page of the ⟨Project Name⟩ documentation.
> Fetch https://example.com/llms.txt for the full index of available pages.
> The HTML version of this page is at https://example.com/docs/rate-limits.

# ⟨Rate limits⟩

⟨The same opening paragraph the HTML page renders. Not a summary of it, not an
expansion of it — the same content, in markdown.⟩

## ⟨Per-key ceilings⟩

| ⟨Plan⟩ | ⟨Requests per minute⟩ | ⟨Burst⟩ |
|---|---|---|
| ⟨Free⟩ | ⟨60⟩ | ⟨100⟩ |
| ⟨Team⟩ | ⟨600⟩ | ⟨1,000⟩ |

⟨Every figure in this table must be the figure the HTML renders. A twin that quotes a
number the page does not show is the failure mode in §8 gotcha 1 — and it is the one
that turns a helpful file into a liability, because the agent will repeat it.⟩

## ⟨Retry behaviour⟩

⟨Prose, lists, and code fences carry over one-for-one. Strip: navigation, the cookie
banner, the footer, the "was this helpful" widget, and any interactive control whose
behaviour cannot survive as text. Keep: headings, body copy, tables, code, and the
links — as real markdown links, so the agent can follow them.⟩

---

*Last reviewed ⟨2026-07-28⟩. HTML: https://example.com/docs/rate-limits*
```

**The twin is a restatement, never a place to put extra content.** The moment it says something the page does not, you have shipped two sources of truth and de-indexed one of them (§4), so nobody will ever notice the drift.

---

## 4. Content negotiation — one URL, two representations (needs a server)

The twin URL and the negotiated URL are complements, not alternatives: the `.md` suffix is what a human pastes into a chat; `Accept` is what a client library sends. Anthropic and Stripe both do both.

**Two response headers are not optional.**

- **`Vary: Accept`.** Without it, any shared cache is free to hand the HTML it stored to the next request that asked for markdown, and vice versa. Stripe sends `Vary: Accept` on **both** representations (measured). Anthropic's markdown representation lists `Accept` in `Vary` and its HTML representation does not — a real, checkable divergence, and the safe pattern is Stripe's.
- **`X-Robots-Tag`** on the markdown representation only, so the twin never competes with the HTML in search. Two production spellings, both verified: Stripe sends `X-Robots-Tag: none`, Mintlify sends `x-robots-tag: noindex, nofollow`. Google's *Robots meta tag, data-nosnippet, and X-Robots-Tag specifications* page — fetched 2026-07-28, and it stamps itself "Last updated 2026-03-24 UTC" — gives `none` its own row reading, in full: **"Equivalent to `noindex, nofollow`."** The same page is what licenses using it in a header at all: **"Any rule that can be used in a robots meta tag can also be specified as an `X-Robots-Tag`."** So the two spellings are interchangeable *for Google*, and that is the limit of what the source supports — the same page warns **"It is possible that these rules may not be treated the same by all other search engines."** Pick one spelling, use it everywhere, and do not generalise Google's equivalence to any other crawler without checking that crawler's own docs.

**Provenance of the two snippets below — they are not equal, so read this before trusting either.**

- **§4b Express was executed.** Installed and run on **express 5.2.1** (the registry's `dist-tags.latest` on 2026-07-28) under Node 24.11.1, against a real listening server, with the five request cases printed under the block. What that run measured is stated there and nothing else is claimed for it.
- **§4a nginx was NOT executed.** No nginx instance was stood up: none is installed here and the Docker daemon was down, so there was no way to run even `nginx -t`. Every claim in it is instead traced to a *directive reference page on nginx.org, fetched and quoted* — that is a weaker warrant than a run, and it is why the comments in that block say which rule they obey rather than what the server will do. **An earlier draft of §4a carried a comment asserting a header would be present on both branches; two documented mechanisms removed it, and the assertion shipped anyway.** Treat the block as a starting point you must prove.

§10 gives you the four `curl` commands that prove it, plus `nginx -t`; run all of them against your own deployment before you believe any of it. Describing a config you have not started as if it works is the one failure a reader cannot catch, because it reads exactly like documentation.

### 4a. nginx

```nginx
# ---------------------------------------------------------------------------
# GOES IN THE http {} BLOCK — not beside the locations below, and not inside
# server {}. ngx_http_map_module gives map's Context as "http", full stop, so
# pasting it between two locations fails `nginx -t`.
# ---------------------------------------------------------------------------
map $http_accept $prefers_md {
    default           0;
    "~*text/markdown" 1;
}

# ------------------------- the rest goes inside server {} ------------------

# 1. The twin at the .md suffix. try_files first, so a page with no twin 404s
#    rather than falling through to the HTML with the wrong Content-Type.
location ~ ^/docs/(?<page>.+)\.md$ {
    default_type  text/markdown;    # .md is absent from nginx's stock mime.types
    charset       utf-8;
    charset_types text/markdown;    # charset_types defaults to a six-type list that
                                    # does NOT include text/markdown; without this
                                    # line `charset utf-8` appends nothing here.

    # BOTH headers are set in THIS location, deliberately. add_header is inherited
    # from the previous level "if and only if there are no add_header directives
    # defined on the current level" (ngx_http_headers_module), and `rewrite … last`
    # "starts a search for a new location matching the changed URI"
    # (ngx_http_rewrite_module) — so nothing from location 2 reaches a response
    # served from here. Whatever this block does not set, nothing else will.
    add_header Vary         "Accept"            always;
    add_header X-Robots-Tag "noindex, nofollow" always;

    try_files /md/docs/$page.md =404;
}

# 2. Negotiation on the canonical URL.
location /docs/ {
    # The HTML branch's Vary. This is NOT what covers the markdown branch — that
    # response is served out of location 1 above, which sets its own.
    add_header Vary "Accept" always;

    if ($prefers_md) {
        # Both rewrites target a URI that MATCHES LOCATION 1, which is the whole
        # reason the target is /docs/….md and not an internal /md/… path with no
        # location to handle it. nginx re-runs location matching after `last`, and
        # "the loop is repeated if a request URI was rewritten, but not more than
        # 10 times" — a rewrite whose output lands back in THIS location rewrites
        # again and ends in "10 cycles and … the 500 error".
        rewrite ^/docs/(.*/)$    /docs/$1index.html.md  last;  # dir URL → §3 spec spelling
        rewrite ^/docs/(.+[^/])$ /docs/$1.md            last;  # [^/] so /docs/ can't match
    }

    try_files $uri $uri/index.html =404;
}
```

**Five things in that block are load-bearing, and since none of it was run, each one traces to a directive's own reference page — the Context line or the prose, fetched 2026-07-28:** `map`'s Context is `http`, nothing else (ngx_http_map_module) · `add_header`'s Context is `http, server, location, if in location`, and it is inherited from the previous level "if and only if there are no add_header directives defined on the current level" (ngx_http_headers_module — which also notes nginx **1.29.3** added `add_header_inherit` to redefine that, if you are new enough to use it) · `rewrite … last` "starts a search for a new location matching the changed URI", and "the loop is repeated if a request URI was rewritten, but not more than 10 times" (ngx_http_rewrite_module) · the nesting is legal because `if`'s Context is `server, location` and `rewrite`'s is `server, location, if` (same page) · and `charset_types` defaults to `text/html text/xml text/plain text/vnd.wap.wml application/javascript application/rss+xml` (ngx_http_charset_module), which is why `text/markdown` must be named explicitly — `.md` is also absent from nginx's stock `conf/mime.types`, which is what `default_type` is covering. **One behaviour here deliberately differs from §4b:** a negotiated request for a page with *no* twin 404s out of location 1, where the Express handler falls through and serves the HTML. If you want the Express behaviour, replace `=404` with an HTML fallback — do not assume the two snippets agree.

### 4b. Express / any Node middleware

**Express 5** (`5.2.1` is `dist-tags.latest` on 2026-07-28). The wildcard **must be named** — on Express 5 the older `'/docs/*'` does not merely misbehave, it throws at route registration so the server never boots: `PathError: Missing parameter name at index 7: /docs/*`, from path-to-regexp v8. Executed, not inferred. On **Express 4** (`dist-tags.latest-4` = `4.22.2`) the bare `'/docs/*'` registers fine — so if you are on 4, that is the spelling; everything else in the handler is identical.

```js
// Mount BEFORE the HTML handler. req.accepts() implements the Accept grammar
// (q-values, wildcards) so you do not have to parse the header yourself.
// Express 5 path syntax: the wildcard is NAMED. On Express 4 use '/docs/*'.
app.get('/docs/*splat', (req, res, next) => {
  res.vary('Accept');                                   // sets Vary on every branch
  if (req.accepts(['text/html', 'text/markdown']) !== 'text/markdown') return next();

  const md = markdownFor(req.path);                     // ⟨your generator⟩
  if (md == null) return next();                        // no twin → serve the HTML
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.type('text/markdown; charset=utf-8').send(md);
});
```

Two details decide whether this works. `req.accepts(['text/html', 'text/markdown'])` returns the client's **preferred** type given both are on offer — listing `text/html` first means a browser's `Accept: text/html,application/xhtml+xml,…,*/*;q=0.8` resolves to HTML, and only a client that explicitly ranks `text/markdown` higher gets markdown. And `res.vary('Accept')` is called **before** the early return, so `Vary` is present on the HTML branch too — that is the Stripe behaviour, and the bug it prevents is a cache poisoning you will never reproduce locally.

**Both were executed on express 5.2.1 / Node 24.11.1**, with a real `app.listen` and five requests through `fetch`. What came back:

| Request `Accept:` | `content-type` | `vary` | `x-robots-tag` |
|---|---|---|---|
| `text/markdown` | `text/markdown; charset=utf-8` | `Accept` | `noindex, nofollow` |
| `text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8` (real browser string) | `text/html; charset=utf-8` | `Accept` | *(absent)* |
| `*/*` | `text/html; charset=utf-8` | `Accept` | *(absent)* |
| `text/markdown;q=0.9,text/html;q=0.8` | `text/markdown; charset=utf-8` | `Accept` | `noindex, nofollow` |
| `text/markdown`, on a path where `markdownFor()` returns `null` | `text/html; charset=utf-8` | `Accept` | *(absent)* |

Read the third row before you copy this: a bare `*/*` gets **HTML**, decided purely by `text/html` being first in the array. That is the tiebreak, and reversing the array silently flips every unopinionated client — including most crawlers — onto the markdown branch. Row 5 is the no-twin fallthrough, and row 2 is the one worth re-running yourself whenever you touch the array, because a browser is the client you cannot afford to get wrong. `Vary: Accept` is on all five.

**Never negotiate on User-Agent.** It is a bot-detection arms race, it breaks every cache that does not vary on it, and it hands different content to different readers — which is the definition of cloaking. `Accept` is a request for a *format*; the reader stays free to ask for either.

---

## 5. Discovery from headers — what is real, and what I could not verify

The appealing idea is that a response should advertise the index in its headers, so an agent finds `/llms.txt` without parsing a body:

```http
Link: </llms.txt>; rel="llms-txt", </llms-full.txt>; rel="llms-full-txt"
X-Llms-Txt: /llms.txt
```

**Report it honestly: I did not observe this on any site in §1, and `llms-txt` is not a registered link relation.** The IANA link-relations registry returns **zero** matches for `llms` (command in §1). `X-Llms-Txt` is a vendor header with no registration of any kind. Neither is *wrong* — `Link` accepts extension relation types, and an unknown `X-` header is inert — but a reader can only act on a relation it already knows, so shipping these buys you nothing today and costs you nothing either.

**What is real, and is registered:** `service-meta`, which Stripe actually sends —

```http
Link: </.well-known/skills/index.json>; rel="service-meta"
```

— and the two mechanisms every client in the wild does use: **the `.md` suffix** (§3) and **the in-body blockquote pointer** (Mintlify's, quoted in §3), both of which need no registry and no header.

So: ship the pointer in the body, ship the `<link rel="alternate">` in `<head>` (§6, and `alternate` **is** registered), and treat a `rel="llms-txt"` header as a speculative extra you add only if a client you actually care about documents that it reads one. Do not tell a reuser to rely on it. **Re-run the IANA grep before repeating this paragraph** — registries change, and this one is a live URL.

---

## 6. The static-folder version — what a self-contained template ships

Header negotiation needs a server, and a template in this library has none: every `.html` must open straight from the filesystem. So the template ships **files**: an `llms.txt` and a sibling `.md` per page, referenced from `<head>`.

### 6a. The `<head>` addition

One line, added to [`document-head-metadata.md`](./document-head-metadata.md) **§1**'s block:

```html
<!-- Alternate representation of THIS page. `alternate` is an IANA-registered link
     relation; `text/markdown` is RFC 7763. Inert metadata — the browser does not
     fetch it, so this costs nothing at any viewport and cannot fail offline. -->
<link rel="alternate" type="text/markdown" href="index.html.md" title="Markdown">

<!-- Site-wide index. Same relation, different type; keep it on every page. -->
<link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt">
```

Use a **relative** `href` — `index.html.md`, not `/index.html.md`. A root-relative path resolves against the filesystem root under `file://` and breaks the moment anyone opens the folder directly, which is the one thing every template must survive.

### 6b. The visible affordance — a real link, no JavaScript

The pattern to copy is a plain anchor. There is no clipboard API here, no `.js` gate, no hidden state: the finished state is the only state.

```html
<p class="alt-rep">
  <a class="alt-rep__link" href="index.html.md">
    View this page as Markdown
    <span class="alt-rep__meta">(for LLMs and agents)</span>
  </a>
</p>
```

```css
/* Contrast figures are computed WCAG ratios for these exact values.
   Change a colour, recompute — do not carry a number over. */
.alt-rep{
  --alt-paper:  #fafaf8;   /* the ground every ratio below composites over      */
  --alt-ink:    #1b1d21;   /* body + focus ring — 16.15:1 on --alt-paper        */
  --alt-accent: #0d5a6a;   /* link text AND its border — 7.48:1 on --alt-paper  */

  /* --alt-paper is PAINTED, not just declared. An earlier draft named it "page
     ground" and never read it, so all three ratios below were stated against a
     colour nothing put on screen — the affordance actually composited over
     whatever the host page happened to be. The padding is what makes this
     honest rather than decorative: it is wide enough to contain the focus ring
     (2px wide at 2px offset), so the ring lands on --alt-paper too. */
  background: var(--alt-paper);
  margin: 1.5rem 0 0;
  padding: .6rem .75rem;
  font-size: .875rem;
}
.alt-rep__link{
  display: inline-flex;
  align-items: baseline;
  gap: .4rem;
  flex-wrap: wrap;                 /* the meta drops to its own line at 375px */
  max-inline-size: 100%;
  padding: .35rem .8rem;
  border: 1px solid currentColor;  /* = --alt-accent, so the border is 7.48:1 too */
  border-radius: 999px;
  color: var(--alt-accent);
  text-decoration: underline;
  text-underline-offset: .15em;
}
/* The ring lands on --alt-paper only (16.15:1) — `outline-offset: 2px` puts it
   OUTSIDE the 1px border, so it never sits on the accent (which would be a
   2.16:1 pair, recomputed, i.e. invisible). If you change --alt-paper or move
   this affordance onto an inverted band, recompute all three ratios. */
.alt-rep__link:focus-visible{
  outline: 2px solid var(--alt-ink);
  outline-offset: 2px;
}
.alt-rep__meta{ color: var(--alt-ink); }   /* 16.15:1 */
```

**This block was rendered and measured before it was published**, not merely reasoned about — and on the final pass the two fenced blocks above were **extracted from this file by a regex and pasted into the harness verbatim**, rather than retyped, so what was measured is provably the text you are reading and not a drifted copy of it. Driven headless (Chrome `--headless=new`) over the DevTools protocol at true **375 / 360 / 320 px** viewports with `deviceScaleFactor: 1`; the focus state was reached with a real `Tab` keypress rather than `element.focus()`. What that confirmed, and what it corrected:

- **Every declaration parses.** The block is **four** rules, not five — `.alt-rep`, `.alt-rep__link`, `.alt-rep__link:focus-visible`, `.alt-rep__meta` — and `document.styleSheets` returns `cssRules.length === 4`, which is the number to check against. For each, the CSSOM keeps **at least** as many longhands as were authored: **21 from 7** · **37 from 11** (`border`, `padding`, `border-radius`, `text-decoration` all expanding) · **4 from 2** · **1 from 1**. Nothing was dropped. *Beware the naive version of this check:* comparing `style.length` to the authored count and flagging any mismatch reports every shorthand as a failure. The pass condition is `kept >= authored`, never `kept === authored`. *(An earlier draft printed "for all five rules" over a four-rule block — the substantive claim was right and the count beside it was not, which is exactly the kind of number a reader trusts because the sentence around it is correct.)*
- **The wrap is real.** At 375 px: `.alt-rep` spans **343 px** (375 − 32 px body padding) and the link caps at **319 px** (343 − the 24 px of new horizontal padding), held there by `max-inline-size: 100%`. The link box is **57.58 px** tall and `.alt-rep` is **76.77 px**. Those two do *not* differ by the 19.2 px you get from `.6rem × 2 × 16` — recompute and you get 76.78, which is not what the browser reported. The raw values are `57.578125` and `76.765625`, a difference of **19.1875**: Chrome snapped each `9.6 px` padding to `9.59375` on its 1/64-px layout grid. Sub-pixel snapping is the reason a derived figure and a measured one disagree in the second decimal, and the rule is to print the measurement and show the derivation *failing*, not to quietly round one until they match. `.alt-rep__meta` sits **31.98 px** below the link's top at the left content edge (`metaLeft 41.8` = `linkLeft 28` + `.8rem` link padding + the 1 px border). That is `flex-wrap: wrap` putting the meta on its own line, measured — and it wraps at **360 and 320 too**. **`getClientRects().length` does not detect this** — it returned `1` at all three widths, and reading that as "did not wrap" is the false negative this render caught in an earlier pass.
- **No horizontal overflow:** `scrollWidth === clientWidth` on both `documentElement` and `body` at 375, 360 and 320. One trap for whoever repeats this: an earlier run reported `scrollWidth 4719` against `clientWidth 375`, and the overflow was the `<pre>` **of the test harness itself** dumping its JSON report, not the recipe. This harness reports through the CDP return value and injects nothing into the page. Strip your instrumentation from the box you are measuring, or you will chase a bug you created.
- **Focus ring, on a real Tab:** the ring computes `rgb(27, 29, 33)` (= `--alt-ink`) `2px solid` at `outline-offset: 2px`, the element matches `:focus-visible`, and the ground under the ring — read back off the painted element, not assumed — is `rgb(250, 250, 248)` (= `--alt-paper`). **16.15:1**, recomputed from those two composited values. The ring's outer box (`24, 45.59 → 351, 111.17`) is **entirely inside** `.alt-rep`'s painted background box (`16, 40 → 359, 116.77`), which is the check that makes the ratio true rather than hopeful; and the 2 px offset clears the 1 px border, so the ring never lands on `--alt-accent` (2.16:1 — it would be all but invisible there).
- **The `<link rel="alternate">` costs nothing:** with **both** alternates present in `<head>` **and both targets existing on disk** — so a fetch would have succeeded had one been attempted — `performance.getEntriesByType('resource')` came back **empty**. The browser fetches neither. That distinction matters: an earlier harness ran this check on a page that had no `<link rel="alternate">` in it at all, which is an empty result proving nothing. Certify the fallback by exercising it, or do not certify it.
- **Nothing can out-specify or animate away the ring.** Enumerated from the live CSSOM rather than read off the page: exactly **one** rule in the block sets `outline` (`.alt-rep__link:focus-visible`), **zero** rules declare an `animation` or a `transition` — so no animated declaration can outrank the ring on the same property — and there are **zero** `:hover` rules and **zero** `@media` / `@supports` blocks, so there is no viewport at which any of this changes and nothing is hidden behind a query. Unfocused, the link's computed `outline` is `none`; the ring exists only in the focused state, which is the intent.

### 6c. The hard rule

> **The HTML renders and behaves identically if every `.md` file and the `llms.txt` are deleted.** They are twins, not assets. Nothing in the page may read them, depend on them, or degrade without them.

That is what keeps the per-file self-containment law intact — [`templates/README.md`](../templates/README.md) step 2: "**Self-contained is a per-FILE rule, not a per-folder file count**", and "**no asset shared between files**". A `.md` twin is **not** a shared asset, because the `.html` does not consume it: the only reference is a `<link rel="alternate">`, which the browser never fetches, and an `<a href>`, which a reader may choose to follow. Delete the twins and the folder is exactly as self-contained as before. Prove it, don't assume it — the delete test is on the §10 checklist.

Sibling `.md` files also do **not** make a folder a multi-page template. The count that matters is `.html` files.

---

## 7. Reduced motion, no-JS, and the end state

**There is no JavaScript and no animation in this recipe.** Nothing is hidden pending a class, nothing transitions, no `@keyframes` is defined, so:

- **No-JS end state** = the only state. `<link rel="alternate">` is markup, the affordance is an `<a href>`, `llms.txt` and the twins are static files. Turn JavaScript off and nothing changes, because nothing was on.
- **Reduced-motion end state** = the only state, for the same reason. Do **not** add a `prefers-reduced-motion` block here to look thorough; a media query guarding nothing is noise, and the house rule is a real **per-effect** fallback for effects that exist.
- **The recipe's analogue of "the finished state is the default"** is §6c: the finished, correct page is the one with the twins deleted. Everything this recipe adds is additive by construction. If you ever find yourself writing "the page needs `page.md` to…", stop — you have broken the contract.

**If you later upgrade the affordance to a copy-to-clipboard button** (the shape Mintlify's contextual menu takes), the house law applies in full: ship the `<a href="index.html.md">` **first**, add the button as a JS enhancement gated behind a `.js` class set by an inline `<head>` script, and never replace the anchor with a `<button>` that does nothing when the script fails. A control that silently fails is worse than no control — the same reasoning as [`marquee-ticker.md`](./marquee-ticker.md) §2's checkbox.

---

## 8. Gotchas (read before you ship)

- **1 · A drifted twin is worse than no twin, and nothing will tell you.** The HTML is what a human reviews; the markdown is what an agent quotes; and per §4 you have deliberately de-indexed the markdown, so no crawler, no search console and no reader will ever surface the divergence. Edit a price, a rate limit, or a support matrix in the HTML and forget the `.md`, and the agent keeps repeating the old figure with full confidence. **Generate the twin from the same source as the page, or delete it.** If you are hand-maintaining both — which a static template inevitably is — put a `Last reviewed ⟨date⟩` line in both files and diff them on every content edit. A stale twin on a pricing or compliance page is the single highest-cost failure in this recipe.
- **2 · `index.md` and `index.html.md` are different URLs, and the spec picked the ugly one.** llmstxt.org says "URLs without file names should append `index.html.md`". Cloudflare answers both (measured); Anthropic answers `index.html.md` with a 404 (measured). If you ship only the pretty spelling, a client that followed the spec gets nothing. Alias both — it is one rewrite rule server-side, and one duplicate file. **The library's own partial consumer diverges here and it is worth seeing:** `templates/devplatform-docs-shell/index.html` ships `<link rel="alternate" type="text/markdown" href="index.md">` (line 9) and contains **zero** occurrences of `index.html.md` (`grep -c 'index\.html\.md' references/templates/devplatform-docs-shell/index.html` → `0`). That is a defensible choice for a template whose page genuinely *is* `index.html` and which is opened over `file://` where no directory URL exists — but a spec-following client resolving the directory URL will ask for `index.html.md`, so if you deploy that folder behind a server, add the alias (§4a's first rewrite is that alias). Pick a spelling per project and make it the one you actually serve.
- **3 · Negotiating on `User-Agent` instead of `Accept` is cloaking.** It looks like the same feature and is not: `Accept` is the client asking for a format and is a documented cache key; `User-Agent` is you guessing who the client is, serving different content to different readers, and breaking every cache that does not vary on it. The related half-bug is forgetting `Vary: Accept` on the **HTML** branch — measured live on one of the four sites in §1 — which lets a shared cache hand stored HTML to a markdown request. Set `Vary` before you branch (§4b).
- **4 · No browser renders Markdown.** No shipping engine parses `text/markdown` as a document format — following your affordance shows raw text or triggers a download depending on the browser and the `Content-Type`. That is fine for the audience this is for, and fatal if the `.md` is ever the *only* route to a piece of content. Keep the anchor clearly labelled ("View this page as Markdown"), never make it the primary navigation, and never let a page's content exist only in the twin. Check the behaviour in your own target browsers rather than trusting this sentence.
- **5 · `llms-full.txt` is a file, not a context window.** §1 measured Cloudflare's at **56,347,649 bytes** — **56.3 MB**, recomputed from that figure. Publishing it is reasonable; *recommending* that an agent fetch it is not, and putting it in your `llms.txt` blockquote as "read this for everything" guarantees a truncated read of an arbitrary prefix. Point agents at `llms.txt`; let crawlers find the full file on their own. And remember it is **not** part of the llmstxt.org spec, so do not describe it as required.
- **6 · The `## Optional` heading is reserved and people trip on it.** A section listing your optional integrations, named "Optional", instructs a reader to skip it — the exact opposite of the intent. Rename it. Symmetrically: if you genuinely have skippable material (changelog, glossary, archived versions), *use* the reserved heading rather than inventing "## Extras", which carries no meaning to anyone.

---

## 9. Support and provenance — stated honestly, and re-checkable

Verified **2026-07-28** with the commands in §1. **Re-confirm at write time — every row is either a live third-party server or a public registry, and both change.** The only valid Baseline states are **Limited availability**, **Newly available**, and **Widely available**; there is no fourth.

| Thing | Status, as measured or as read at the source |
|---|---|
| `<link rel="alternate">` | HTML's `alternate` keyword; `alternate` is in the **IANA link-relations registry**. Long-standing — treat as **Widely available** and re-check if you are unsure. |
| `type="text/markdown"` on that link | `text/markdown` registered by **RFC 7763** (March 2016), listed in the IANA media-types registry. The `type` attribute is an advisory hint; nothing depends on the browser understanding it. |
| HTTP content negotiation on `Accept` | HTTP/1.1 semantics — not a browser feature, not a Baseline row. Support is a property of **your server**, not of the client. |
| `Vary: Accept` | HTTP/1.1 caching semantics. Observed in production on Stripe (both representations) and Anthropic (markdown representation only). |
| `X-Robots-Tag` | Not an IETF standard. **Google** documents it and states "Any rule that can be used in a robots meta tag can also be specified as an `X-Robots-Tag`" — and, on the same page, "It is possible that these rules may not be treated the same by all other search engines." So: honoured by Google to the letter of that page, and **anything beyond Google is a claim this recipe does not make**; read each crawler's own docs. Observed values in production: `none` (Stripe) and `noindex, nofollow` (Mintlify). |
| `llms.txt` file format | A **proposal** published at llmstxt.org — not an RFC, not a W3C or WHATWG standard, no registry entry. Widely implemented; that is not the same as standardised, and the recipe says so on purpose. |
| `llms-full.txt` | **Not defined by the llmstxt.org spec.** A de-facto convention; observed on Cloudflare. |
| `rel="llms-txt"` / `rel="llms-full-txt"` / `X-Llms-Txt` | **Unregistered, and not observed on any site measured in §1.** See §5. Do not rely on them. |

**No fabricated support claims.** Nothing above states a browser version, a flag name, a ship date, or a byte size that was not read off a live response or a registry in this session. If you cannot confirm a figure, write "check at the source" and move on — an unverifiable number is exactly what a public audit catches.

---

## 10. Before you ship this (checklist — full gate is [`craft-and-performance.md`](../craft-and-performance.md))

Section-specific only. Run the general a11y / Core Web Vitals gate after this one.

- [ ] **The delete test passes.** Remove every `.md` and the `llms.txt` from the folder, hard-reload the HTML from `file://`, and confirm nothing changed — no console error, no broken link in the visible page, no missing content. This is §6c and it is the gate that keeps per-file self-containment intact.
- [ ] **Every `href` in `<head>` and in the affordance is relative**, so the folder opens from the filesystem. Grep for `href="/` in the head block.
- [ ] **The twin matches the page, line for line, today.** Open both side by side and check every number, price, limit, date and product name. If they cannot be generated from one source, both files carry a `Last reviewed ⟨date⟩` and you just re-reviewed them.
- [ ] **The twin carries nothing the page does not render.** No extra claim, no extra example, no "note for AI readers" that a human never sees.
- [ ] **The index pointer is at the TOP of every twin**, and it names the real `llms.txt` URL. Follow that URL and confirm it 200s.
- [ ] **`llms.txt` parses as the spec's grammar:** exactly one `#`, a `>` blockquote immediately after it, no heading between the blockquote and the first `##`, and every list item of the form `- [Name](url)` or `- [Name](url): note`. A section named `Optional` is present only if you mean *skippable*.
- [ ] **Every link in `llms.txt` points at a `.md` twin that exists** and returns markdown — not at an HTML page, not at a 404. Walk them.
- [ ] **Both index spellings resolve** where the URL has no filename: `…/index.md` **and** `…/index.html.md` (§8 gotcha 2).
- [ ] **If you run a server:** `curl -sSI -H 'Accept: text/markdown' <url>` returns `text/markdown` and `curl -sSI -H 'Accept: text/html' <url>` returns `text/html` on the **same** URL; `Vary: Accept` is present on **both**; `X-Robots-Tag` is present on the markdown representation and absent from the HTML. Run all four commands — **§4a was never executed by anyone, so do not infer a single one of them from the config.**
- [ ] **If you run nginx, `nginx -t` passes first**, before any `curl`. It is the check that catches the two placement errors §4a is written to avoid: `map` outside `http {}` ("map directive is not allowed here"), and a `rewrite … last` whose target matches no location. Then confirm the negotiated response actually carries `charset=utf-8` — if `charset_types` does not name `text/markdown`, the `charset` directive silently adds nothing and you get a bare `text/markdown`.
- [ ] **Negotiation keys on `Accept`, never on `User-Agent`.** Grep the server config for `User-Agent`.
- [ ] **The affordance is a real `<a href>`** with no JS anywhere near it. If a copy-to-clipboard upgrade exists, the anchor still works with JavaScript disabled and the button is `.js`-gated.
- [ ] **Craft floor on the affordance:** one `<h1>` per file (unchanged by this recipe), landmarks intact, `:focus-visible` reached with a real **Tab** (not `element.focus()`) and visible on **every** ground it can land on — here `--alt-paper` only, 16.15:1, *and confirm the ring's outer box falls inside the element that paints `--alt-paper`*, or the ratio is about a colour the ring never touches — and `scrollWidth === clientWidth` at a **true** 375px viewport. The measured behaviour is that `.alt-rep__meta` wraps to its own line at 375, 360 and 320px, `.alt-rep` spans the 343px content width and the link caps at 319px inside it; if you changed the copy or either padding, re-measure rather than assuming it still does (§6b).
- [ ] **Contrast obeys what you wrote.** If you changed a token, recompute the ratio and update the comment beside it. The shipped values: `--alt-ink` **16.15:1** and `--alt-accent` **7.48:1**, both on `--alt-paper`; the accent is also the border colour, so the border clears the 3:1 non-text minimum by the same figure.
- [ ] **No `prefers-reduced-motion` block guarding nothing.** This recipe has no motion; an empty query is noise (§7).
- [ ] **No fabricated support claims.** Baseline stated only as *Limited* / *Newly available* / *Widely available*; every third-party behaviour in §1 and §9 re-measured with the command printed beside it, not recalled; `rel="llms-txt"` still described as unregistered and unobserved unless the IANA grep now says otherwise; no invented version number, date, flag or byte size.
- [ ] **No fabricated *content* claims either.** A twin is a machine-readable restatement — a made-up certification, uptime figure, customer count or award in the HTML becomes a made-up figure an agent will quote verbatim and attribute to you. Demo copy stays `⟨placeholder⟩`, demo URLs stay on `example.com` (RFC 2606), and the page carries its fictional-demo marker.
- [ ] **Then run the full [`craft-and-performance.md`](../craft-and-performance.md) pre-ship checklist.**

**Re-measure §0 and §1.** §0's commands run from the skill root; §1's are live `curl`s against servers you do not control. Both are dated snapshots — replace the numbers in place, do not trust them.

```bash
# §0 — the absence. Run from the skill root. The tree moves; re-run, don't trust.
ls references/templates/*/index.html | wc -l                    # 64 on 2026-07-28, and it moved
                                                                # three times that day — see §0
# Both tripwires are scoped to *.html on purpose: unscoped, they fire on
# templates/README.md describing the pattern. Measure markup, not commentary.
grep -rl 'rel="alternate"' references/templates --include='*.html' \
  | cut -d/ -f3 | sort -u | wc -l                               # 1  = devplatform-docs-shell only
grep -rlE 'llms\.txt|text/markdown' references/templates --include='*.html' \
  | grep -v devplatform-docs-shell | wc -l                      # 0  TRIPWIRE — no denominator
grep -rilE 'llms\.txt|text/markdown' references/recipes \
  | grep -v agent-readable-markdown-twin | wc -l                # 0  TRIPWIRE — no denominator
grep -c 'alternate' references/recipes/document-head-metadata.md  # 0

# §1 — what is in production. Re-run before citing any of it.
curl -sSI https://platform.claude.com/llms.txt                       | grep -i '^content-'
curl -sSI -H 'Accept: text/markdown' https://platform.claude.com/docs/en/intro | grep -iE 'content-type|vary'
curl -sSI -H 'Accept: text/markdown' https://docs.stripe.com/api     | grep -iE 'content-type|vary|robots|^link'
curl -sS  https://www.mintlify.com/docs/ai/llmstxt.md | head -4       # the top-of-file pointer
curl -sS  https://www.mintlify.com/docs/llms.txt      | head -8       # a spec-shaped index
curl -sSLo /dev/null -w '%{http_code}\n' https://developers.cloudflare.com/workers/index.html.md   # 200
curl -sSLo /dev/null -w '%{http_code}\n' https://developers.cloudflare.com/workers/zzznotreal.md   # 404  (control)
curl -sS https://www.iana.org/assignments/link-relations/link-relations-1.csv | grep -ci '^llms'   # 0
curl -sSLo /dev/null -w '%{size_download}\n' https://developers.cloudflare.com/llms-full.txt  # 56347649
                                                # ^ a real 56 MB transfer. There is NO Content-Length
                                                #   on that response — `-I` will not give you this.
```

The `zzznotreal.md` line is a **control**, not decoration: without it a catch-all route that answers every `.md` path with a 200 reads exactly like a working twin. Any time you measure "site X serves twins", measure a URL that should not exist in the same breath.
