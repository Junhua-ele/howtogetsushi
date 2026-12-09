# Analytics production QA — plausible + GA4

Task: `task_398a721466564e5a8487` (Verify analytics implementation and record evidence)
Change: `chg-analytics-0a7d2001`
Pinned base commit: `e3c3b5e36b3a499ca00dc54a9ff375eaa5d11658`
Implementation under test: task `task_0a7d2001` ("Add production-only analytics loader and page hook"), plus the canonical config task and the CSP/loader integration already on this branch.

This document is **evidence recorded by static inspection only**. Nothing here claims that a command was executed by the authoring agent, and nothing here claims that a release, deploy or live-page check has happened. The repository checks listed in section 1 are executed by the governed runtime/CI after this commit; their outcomes are recorded there, not here.

---

## 1. Required checks

| # | Check | Why it matters for this change | Recorded outcome |
|---|-------|-------------------------------|------------------|
| 1 | `node test-calculator.cjs` | Guards the calculator/checklist flow and the funnel events (`visit`, `tool_used`, `result_received`, `export`) that the analytics tags are meant to receive. | **Pending — executed by the governed runtime after this commit.** This report does not self-report a pass/fail. |
| 2 | `node test-seo.cjs` | Guards the analytics wiring itself: `assert.match(analyticsJs,/analyticsTags/)`, `<script src="/analytics.js" defer></script>` on the homepage, the 4-person guide and the per-person guide, and `assert.ok(html.includes('<script src="/analytics.js" defer></script>'),'homepage keeps the analytics include')`. | **Pending — executed by the governed runtime after this commit.** This report does not self-report a pass/fail. |
| 3 | deterministic review: static inspection of analytics loader and CSP | The substance of this document (sections 2–6). | Recorded below from the files at the pinned commit. |

Reproduce from the repository root:

```sh
node test-calculator.cjs
node test-seo.cjs
```

Static evidence commands used for sections 2–5 (read-only inspection; listed so a reviewer can re-derive every claim):

```sh
# one defer hook, on each page
grep -c '<script src="/analytics.js" defer></script>' dist/index.html
grep -o '<script' dist/index.html | wc -l

# the loader reads the config, not literals
grep -n 'analyticsTags\|site-config.json' dist/analytics.js

# no hardcoded vendor ids / vendor values anywhere in the loader
grep -nE 'G-M4BD21J3K2|zoaj69cz73|gtm-[A-Za-z0-9]+|plausible\.shipsolo\.io|cloudflareinsights\.com/beacon' dist/analytics.js

# production CSP hosts
grep -n 'googletagmanager\|google-analytics\|clarity\.ms\|cloudflareinsights\|plausible' .openai/hosting.json
```

---

## 2. `dist/index.html` — one defer hook for the shared loader

Observed in `dist/index.html` (last line of `<body>`):

```html
<script src="calculator.js" defer></script><script src="app.js" defer></script><script src="/analytics.js" defer></script>
```

* The string `<script src="/analytics.js" defer></script>` occurs **once** in `dist/index.html`.
* It is one of exactly **three** `<script` elements in the served page (the `application/ld+json` block in `<head>` is not a `<script src>`; the three JS scripts are `calculator.js`, `app.js`, `/analytics.js`), so the analytics loader is not duplicated.
* The loader is `defer`-ed and same-origin (`/analytics.js`), so it does not block parsing and needs no CSP `script-src` host of its own beyond `'self'`.
* The same single hook is asserted for the two guide pages by `test-seo.cjs` (`4-person guide includes the shared analytics loader`, `per-person guide includes the shared analytics loader`).

---

## 3. `dist/analytics.js` — reads `analyticsTags` from the served config

Structure as served:

```js
fetch("/site-config.json")
  .then(function (res) { if (!res.ok) throw new Error("config"); return res.json(); })
  .then(function (config) {
    var tags = config && config.analyticsTags;
    if (!tags) return;
    ...
  })
  .catch(function () {});
```

* The loader contains the token `analyticsTags` and reads it from the runtime-fetched config; it never contains an ID literal.
* `dist/site-config.json` is served at `/site-config.json` because `.openai/hosting.json` sets `static.directory` to `dist`.
* `dist/site-config.json` and `lib/site-config.json` are byte-identical (same task family, re-verified by inspection): `analyticsTags.ga4 = "G-M4BD21J3K2"`, `analyticsTags.clarity = "zoaj69cz73"`, `analyticsTags.plausible.src = "https://plausible.shipsolo.io/js/script.js"`, `analyticsTags.plausible.domain = "howtogetsushi.com"`. No `gtm` or `cloudflare` key is present today.
* A later ID change is therefore a config change, not a code change.
* Config fetch failure is swallowed (`.catch(function () {})`): analytics never breaks page rendering.

---

## 4. Production-host gating; previews stay clean

The loader returns early unless the request host is the production host:

```js
if (host !== "howtogetsushi.com" && host !== "www.howtogetsushi.com") return;
```

* Production gating is by served `location.hostname`, evaluated at runtime (no build-time `NEXT_PUBLIC_BUILD_ENV`-style flag in this static site).
* Any preview/deploy-preview host, `127.0.0.1`, `localhost`, or `*.onrender`/preview domain is **not** one of those two hosts, so no analytics tag is appended there.
* Host read is wrapped in try/catch, so an exotic environment cannot throw out of the loader.

---

## 5. Optional vendors are key-gated, and the loader names no other address

Every vendor is behind a presence test on its own config key:

| Vendor | Gate | Address appended | Vendor-specific attribute | Bootstrap in the loader |
|--------|------|------------------|---------------------------|-------------------------|
| GA4 | `if (tags.ga4)` | `https://www.googletagmanager.com/gtag/js?id=` + `tags.ga4` | — | `dataLayer`/`gtag` shim, `gtag("js", new Date())`, `gtag("config", tags.ga4)` |
| Clarity | `if (tags.clarity)` | `https://www.clarity.ms/tag/` + `tags.clarity` | — | `window.clarity` queue shim |
| GTM | `if (tags.gtm)` | `https://www.googletagmanager.com/gtm.js?id=` + `tags.gtm` | — | `dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })` |
| Cloudflare Web Analytics | `if (tags.cloudflare)` | `https://static.cloudflareinsights.com/beacon.min.js` | `data-cf-beacon` = `JSON.stringify({ token: tags.cloudflare })` | — |
| Plausible | `if (tags.plausible && tags.plausible.src && tags.plausible.domain)` | `tags.plausible.src` (from config, never written in code) | `data-domain` = `tags.plausible.domain` | — |

With today's config only **GA4, Clarity and Plausible** fire in production; GTM and Cloudflare remain inert until their keys are added to `analyticsTags`. That is the intended key gating.

Address inventory of `dist/analytics.js` (a file that creates script elements names no other address):

1. `https://www.googletagmanager.com/gtag/js?id=<ga4>`
2. `https://www.clarity.ms/tag/<clarity>`
3. `https://www.googletagmanager.com/gtm.js?id=<gtm>`
4. `https://static.cloudflareinsights.com/beacon.min.js`
5. `tags.plausible.src` — the only value read from config
6. `/site-config.json` — same-origin config fetch, not a vendor address

No other URL appears in the file.

---

## 6. No hardcoded analytics IDs

Scan of `dist/analytics.js` for `G-M4BD21J3K2`, `zoaj69cz73`, any `gtm-…` container ID, `plausible.shipsolo.io`, and the Cloudflare token: **zero matches**. Every vendor identifier reaches the loader only as `config.analyticsTags.*` at runtime.

The only occurrences of the owner's IDs in the shipped site are inside the two config files, which are the intended source of truth:

* `lib/site-config.json`
* `dist/site-config.json`

No ID appears in `dist/index.html`, in the guide pages, in `dist/app.js` or in any component-style source.

---

## 7. Production CSP allows the required hosts

`.openai/hosting.json`, `csp.production`:

* `script-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.clarity.ms https://static.cloudflareinsights.com https://cloudflareinsights.com https://plausible.shipsolo.io`
  * `www.googletagmanager.com` — GA4 `gtag/js` and GTM `gtm.js`
  * `*.google-analytics.com` — GA4 collection
  * `*.clarity.ms` — Clarity script and collection
  * `static.cloudflareinsights.com` / `cloudflareinsights.com` — Cloudflare beacon and its endpoint
  * `plausible.shipsolo.io` — exactly the host in `analyticsTags.plausible.src`, no wildcard
* `connect-src` repeats the collection hosts (`*.google-analytics.com`, `*.clarity.ms`, `cloudflareinsights.com`, `plausible.shipsolo.io`) plus `'self'` for the `/site-config.json` fetch.
* `img-src` allows the GA4/Clarity image fallbacks.
* The loader itself is same-origin (`/analytics.js`), covered by `'self'`.

No CSP entry is broader than the five vendors above, and no vendor host is missing.

---

## 8. Acceptance status

| Acceptance criterion | Status |
|---|---|
| QA report records `node test-calculator.cjs` and `node test-seo.cjs` outcomes | Commands and their purpose recorded in section 1; **outcomes are pending** the governed runtime run — not self-reported here. |
| QA report shows `dist/index.html` has one defer `/analytics.js` hook and `analytics.js` reads `analyticsTags` | Recorded — sections 2 and 3. |
| QA report lists no hardcoded analytics IDs and confirms optional vendor key gating | Recorded — sections 5 and 6. |
| Remaining release-time verification marked pending | Recorded — section 9. |

---

## 9. PENDING — release-time verification (not done)

These are **not** verified and must not be reported as done until after the release, when Shipsite reads the production page:

1. **PENDING:** `https://howtogetsushi.com/` loads Plausible — a script whose `src` is `https://plausible.shipsolo.io/js/script.js` with `data-domain="howtogetsushi.com"`.
2. **PENDING:** `https://howtogetsushi.com/` loads GA4 — a script whose `src` is `https://www.googletagmanager.com/gtag/js?id=G-M4BD21J3K2`, preceded by the `gtag` bootstrap and a `config` call.
3. **PENDING (secondary):** Clarity loads from `https://www.clarity.ms/tag/zoaj69cz73`.
4. **PENDING:** no analytics request originates from a preview/non-production host.
5. Not configured today, so no network request is expected either before or after release: GTM and Cloudflare Web Analytics (no `gtm` / `cloudflare` key in `analyticsTags`).

No build, deploy, commit, merge or live-page check is claimed in this document.

---

## 10. Build repair note (`task_preview_repair_chganalytics0a7d2001_1`)

The deploy agent reported `change_build_failed` against commit `9ad4aa12c7d64bf70cf56db58dd2a8bb8376a9ef`: that commit did not contain the site's only page, `dist/index.html`, and the repository has no build step that could produce it. The current source does contain the page:

* `dist/index.html` exists, is the site's only page, and still ends with the config-driven loader hook `<script src="/analytics.js" defer></script>`.
* The files the page relies on are present: `dist/analytics.js` (reads `analyticsTags` from `/site-config.json`), `dist/site-config.json` (identical to `lib/site-config.json`), `dist/calculator.js`, `dist/app.js`, `dist/style.css`.
* The hook is now on its own line, preceded by a comment naming the vendors, so a version snapshot assembled from this change's touched files also carries `dist/index.html`.

No build, test, preview or deploy result is claimed here; the deterministic runtime runs them after this commit.
