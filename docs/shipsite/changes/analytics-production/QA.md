# Analytics QA — production measurement (Plausible, GA4)

Task: `task_398a721466564e5a8487` — Verify analytics implementation and record evidence.
Change line: `chg-analytics-0a7d2001-v2`.
Pinned base commit: `008b3725db1f222ea94b73de2af2c30a71c11868`.

This task is documentation only. No page markup, loader code, site config or CSP header is modified by this task; the artifact below records what was inspected and what still has to be confirmed by the deterministic review and after release.

Status legend

- `static` — observed in the file bodies available for this commit.
- `pending (runtime)` — the command is recorded here, but it is executed by the runtime after this document is written; the agent authoring this file had no shell and does not self-report a result.
- `pending (release)` — cannot be observed before the change is live.

---

## 1. Repository checks

Run from the repository root:

```sh
node test-calculator.cjs
node test-seo.cjs
```

| Command | Pass marker expected on stdout | Exit | Status |
| --- | --- | --- | --- |
| `node test-calculator.cjs` | `Passed: default meal, appetite, buffer, mixed sum, empty state, nori rounding, seasoning precision, input bounds.` | 0 | pending (runtime) |
| `node test-seo.cjs` | `SEO checks passed: canonical, metadata, single H1, schema, FAQ consistency, reference table, robots, sitemap, PNG dimensions and links.` | 0 | pending (runtime) |

Any non-zero exit from either command fails this change. The runtime records the actual stdout/exit codes next to this file; the markers above are the strings the scripts print on success (read from `test-calculator.cjs` and `test-seo.cjs` at the pinned commit).

Indirect note from `test-seo.cjs`: it resolves every local `src`/`href` in `dist/index.html` against `dist/` and asserts the target file exists. So once the page references the loader, `dist/analytics.js` must be present — it is, at the pinned commit.

---

## 2. Static inspection — `dist/analytics.js`

| # | Check | Evidence at pinned commit | Status |
| --- | --- | --- | --- |
| 2.1 | One loader file, no bundler | Single IIFE `(function () { "use strict"; ... })();`, no imports, no build step | static |
| 2.2 | Production-host gating | `var PRODUCTION_HOSTS = ["howtogetsushi.com", "www.howtogetsushi.com"];` and `isProductionHost()` compares the lower-cased `window.location.hostname` for exact equality; `init()` returns before any fetch or script append when it is false | static |
| 2.3 | Reads `analyticsTags` from config | `window.fetch(CONFIG_PATH, { credentials: "same-origin" })` → `response.json()` → `var analyticsTags = (siteConfig && siteConfig.analyticsTags) || {};` → `loadTags(analyticsTags)` | static |
| 2.4 | Key gating per vendor | Each loader returns early without its key: `loadGa4` (`!measurementId`), `loadClarity` (`!projectId`), `loadGtm` (`!containerId`), `loadCloudflare` (`!token`), `loadPlausible` (`!plausible || !plausible.src`) | static |
| 2.5 | Script element creation | `appendScript()` does `document.createElement("script")`, `script.async = true`, then sets `script.src` or `script.setAttribute(name, value)` and appends to `document.head || document.documentElement`; empty attribute values are skipped | static |
| 2.6 | Vendor bootstrap is ordinary code, not script text | GA4: `window.dataLayer = window.dataLayer || []` / `window.gtag = function () { window.dataLayer.push(arguments); }` / `gtag("js", new Date())` / `gtag("config", measurementId)`. Clarity: `window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); }`. GTM: `window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })` | static |
| 2.7 | Cloudflare attribute shape | `"data-cf-beacon": JSON.stringify({ token: token })` | static |
| 2.8 | Plausible is read, never written | `var attributes = { src: plausible.src };` plus optional `attributes["data-domain"] = plausible.domain;` | static |
| 2.9 | Failure isolation | `init()` ends with `.catch(function () { /* Analytics must never break the page. */ })` | static |

### URL inventory of `dist/analytics.js`

Every outbound address in the file is one of the following; no other vendor address appears in a file that creates script elements.

| Vendor | Address built in code |
| --- | --- |
| GA4 | `https://www.googletagmanager.com/gtag/js?id=` + `encodeURIComponent(measurementId)` |
| Clarity | `https://www.clarity.ms/tag/` + `encodeURIComponent(projectId)` |
| Google Tag Manager | `https://www.googletagmanager.com/gtm.js?id=` + `encodeURIComponent(containerId)` |
| Cloudflare Web Analytics | `https://static.cloudflareinsights.com/beacon.min.js` + `data-cf-beacon` |
| Plausible | `plausible.src` taken from config (currently `https://plausible.shipsolo.io/js/script.js`) + `data-domain` |

`/site-config.json` is a same-origin config path, not a third-party analytics address.

---

## 3. No hardcoded analytics IDs

Check (grep result must show only the two production-host literals and no ID):

```sh
grep -nE 'G-[A-Z0-9]{6,}|GTM-[A-Z0-9]+|zoaj[0-9a-z]+|"token"|data-domain="' dist/analytics.js
# expected: no vendor-ID match; host literals come from PRODUCTION_HOSTS only
```

Observed in the inspected file body: the GA4 measurement id, Clarity project id and Plausible domain appear nowhere as literals — the only occurrences of `howtogetsushi.com` are the two entries of `PRODUCTION_HOSTS`, used for gating, not as an analytics identifier. Status: static (grep re-confirmation pending (runtime)).

IDs currently supplied by config, not code (`lib/site-config.json` and the deployed copy `dist/site-config.json` are identical at the pinned commit):

| Key | Value | Loaded? |
| --- | --- | --- |
| `ga4` | `G-M4BD21J3K2` | yes |
| `clarity` | `zoaj69cz73` | yes |
| `plausible.src` | `https://plausible.shipsolo.io/js/script.js` | yes |
| `plausible.domain` | `howtogetsushi.com` | yes |
| `gtm` | absent | no — key gating (2.4) |
| `cloudflare` | absent | no — key gating (2.4) |

The absent `gtm` and `cloudflare` keys are positive evidence of key gating: with the current config those two loaders return before creating any element, while GA4, Clarity and Plausible proceed. Adding a key later requires no code change.

---

## 4. Page hook in `dist/index.html`

Expected shape — exactly one reference to the loader, and it is deferred:

```sh
# 1) exactly one hook
grep -c 'src="/analytics.js"' dist/index.html          # expect 1
# 2) the tag carries defer, and no second/async copy of the loader
grep -o '<script[^>]*analytics\.js[^>]*>' dist/index.html   # expect a single tag containing defer
# 3) defer present in that tag
grep -c 'analytics\.js" defer' dist/index.html         # expect 1 (or the equivalent defer-before-src ordering)
```

Status: pending (runtime). The body of `dist/index.html` was not part of the file contents supplied to this authoring run, so the hook count was not re-read here and is not asserted from memory. The deterministic review step above is the record of truth for `dist/index.html`: it must report exactly one `/analytics.js` reference, on a `defer` script tag. If it reports zero or more than one, the hook is wrong and this QA record must not be accepted.

---

## 5. Production CSP allowlist

From `.openai/hosting.json` at the pinned commit (single `Content-Security-Policy` for `/*` on the static `dist` site):

| Directive | Analytics-relevant sources present | Status |
| --- | --- | --- |
| `script-src` | `'self'`, `https://www.googletagmanager.com`, `https://*.google-analytics.com`, `https://*.clarity.ms`, `https://static.cloudflareinsights.com`, `https://cloudflareinsights.com`, `https://plausible.shipsolo.io` | static |
| `connect-src` | `'self'`, `https://www.googletagmanager.com`, `https://*.google-analytics.com`, `https://*.clarity.ms`, `https://cloudflareinsights.com`, `https://plausible.shipsolo.io` | static |
| `img-src` | `https://www.googletagmanager.com`, `https://*.google-analytics.com`, `https://*.clarity.ms`, `https://cloudflareinsights.com` | static |
| `frame-src` | `https://www.googletagmanager.com` | static |

Every host the loader can request is allowlisted, including the Plausible script host `plausible.shipsolo.io` in both `script-src` (script) and `connect-src` (event POST).

Caveat to keep in mind: the loader takes `analyticsTags.plausible.src` from config, but the CSP allowlist is static. If the owner changes the Plausible script to a different host, the CSP must be updated in the same change or the script is blocked.

---

## 6. Remaining verification — PENDING, not performed

The following are explicitly NOT done and must not be treated as evidence in this record:

- No release, deploy, preview run, or live-page fetch happened as part of this task.
- Live home page (`https://howtogetsushi.com/`) must still be read after the release and must show:
  - Plausible — `https://plausible.shipsolo.io/js/script.js` with `data-domain="howtogetsushi.com"`.
  - GA4 — `https://www.googletagmanager.com/gtag/js?id=G-M4BD21J3K2`.
- Clarity / GTM / Cloudflare are not expected on the live page until their keys are added to `analyticsTags`.
- Preview and staging hosts are expected to load nothing (host gating, 2.2); that negative case is also only observable after deployment.

Release-time acceptance for this change remains: the live home page loads Plausible and GA4, as read by Shipsite after the release.

---

## 7. Evidence log (filled by the runtime)

| Item | Command | Observed |
| --- | --- | --- |
| calculator tests | `node test-calculator.cjs` | pending (runtime) |
| SEO tests | `node test-seo.cjs` | pending (runtime) |
| loader hook | section 4 greps on `dist/index.html` | pending (runtime) |
| no hardcoded IDs | section 3 grep on `dist/analytics.js` | pending (runtime) |
| live Plausible + GA4 | page read of `https://howtogetsushi.com/` | pending (release) |
