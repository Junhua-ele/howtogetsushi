# Verification evidence — 4-person sushi rice guide

Change: `chg-ef3f3039d6c34471ade8-v1`
Route: `/guides/how-much-sushi-rice-for-4-people/`
Canonical URL: `https://howtogetsushi.com/guides/how-much-sushi-rice-for-4-people/`

This file records what the repository checks cover for the new route. Every assertion below is
implemented in `test-seo.cjs` and runs as part of `npm test`; the preview route check is run
against `preview.cjs`. Nothing here is a substitute for actually running those commands.

## Automated coverage (`npm test` → `node test-seo.cjs`)

| Acceptance item | Deterministic check |
| --- | --- |
| Route is built as a static page | `dist/guides/how-much-sushi-rice-for-4-people/index.html` exists and `dist/guides/how-much-sushi-rice-for-4-people/styles.css` exists and starts with `:root{` |
| Title and unique H1 contain the query | exactly one `<h1>`; `<title>` and the H1 text both contain `how much sushi rice for 4 people`; title shorter than 65 characters |
| Page metadata | canonical equals the route URL, `robots` is `index, follow, max-image-preview:large` (no `noindex`/`nofollow`), `<html lang="en">`, responsive viewport meta, 100–165 character description, `og:title`/`og:description`/`og:url` with the canonical `og:url` |
| Core 4-person numbers | page states `400 g` dry rice, `2 US cups`, `960 g` cooked rice, an `8–10` roll range, `about 100 g` cooked rice per roll, `100 g dry ≈ 240 g cooked` and the `2.4` conversion factor |
| Not a duplicate of the per-person guide | the page links out to `/how-much-sushi-rice-per-person`, embeds no calculator (`id="calculator"` absent) and ships no scripts |
| Link back to the homepage calculator | `href="/#calculator"` present on the guide page |
| Homepage link to the new page | `dist/index.html` contains an anchor with `href="/guides/how-much-sushi-rice-for-4-people/"` |
| Sitemap entry | sitemap parses into ≥3 unique `<url>` entries; one `<loc>` equals the guide canonical URL; every entry has a real `YYYY-MM-DD` `<lastmod>` |

`<lastmod>` values are owned by `scripts/update-sitemap-lastmod.cjs`, which runs on `npm run build`
and on the `pretest` hook, so the tested sitemap is always the freshly generated one. The test
validates presence and ISO-date shape rather than hard-coding a calendar date, because the build
date is computed by that script at build time.

## Preview route check

`preview.cjs` now resolves nested paths and directory indexes inside `dist/`, so the guide route is
served instead of 404ing:

```sh
node preview.cjs &
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4173/guides/how-much-sushi-rice-for-4-people/
# expected: 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4173/guides/how-much-sushi-rice-for-4-people/styles.css
# expected: 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4173/how-much-sushi-rice-per-person
# expected: 301 -> /how-much-sushi-rice-per-person/
```

Requests are resolved inside `dist/` only (path traversal is rejected), directories without a
trailing slash return a 301 to the slash form, and responses carry explicit `Content-Type` headers
for html, css, js, xml, svg and png.

## Desktop and mobile viewport check

The guide page is static markup plus one stylesheet: no scripts, no remote font or image requests,
no third-party embeds. That removes the runtime sources of browser console errors; the stylesheet
uses `clamp()` typography, a `calc(100% - 2rem)` container, `repeat(auto-fit,minmax(13rem,1fr))`
cards and `overflow-x:auto` table wrappers, so the same document lays out at desktop and at a
narrow (≈375 px) viewport. Verify in the browser harness against:

```sh
node preview.cjs
# Desktop: 1280 × 800 -> http://127.0.0.1:4173/guides/how-much-sushi-rice-for-4-people/
# Mobile:   375 × 667 -> same URL
```

Recorded expectations: HTTP 200, readable heading and quick-number cards, tables scroll
horizontally instead of overflowing the page, no console messages or failed requests.

## Limits

- Search impressions, average position and click-through can only change after Google re-crawls
  and re-ranks; this change does not claim any ranking outcome.
- The calculator page (`/`) keeps its own canonicals, schema and FAQ; this guide deliberately adds
  only one new URL to the sitemap.
