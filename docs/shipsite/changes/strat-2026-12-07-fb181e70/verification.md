# Verification — strat-2026-12-07-fb181e70

Change: the homepage `/` `<title>` and meta description now answer the query
“how much sushi rice per person” instead of only naming the site and the calculator.
Source page: `dist/index.html`.

## Exact head metadata on `/`

Literal lines as they appear in `dist/index.html`:

```html
<title>How much sushi rice per person? Sushi Rice Calculator</title>
<meta name="description" content="Plan dry rice, water, vinegar and nori by guests or by rolls, then copy, print or download your shopping list. Free sushi rice calculator.">
```

- `<title>` value: `How much sushi rice per person? Sushi Rice Calculator`
  (53 characters — within the existing `title.length < 65` assertion)
- `meta[name=description]` value: `Plan dry rice, water, vinegar and nori by guests or by rolls, then copy, print or download your shopping list. Free sushi rice calculator.`
  (138 characters — within the existing 100–165 assertion)

These two values are now pinned literally in `test-seo.cjs` (`assert.equal` on the parsed
`title` and `description`), so the build fails if the copy drifts. No existing assertion was
loosened, reordered or removed: one-H1, H1 text, canonical, robots, Open Graph, Twitter,
JSON-LD graph/FAQ, table numbers, sitemap entries and lastmod format, internal-link existence
and the 4-person guide checks are all untouched.

## Unchanged, checked against the built page

| Item | Evidence |
| --- | --- |
| H1 | `/` still has exactly one H1: `<h1>Sushi rice calculator<span>.</span></h1>`; `test-seo.cjs` still asserts one `<h1` and `/<h1>Sushi rice calculator/`. The site name stays in the header/footer `.brand` (“How to make sushi: Sushi Rice Calculator”) and in `og:site_name`. |
| Calculator interaction | `dist/calculator.js`, `dist/app.js` and `dist/style.css` are not touched by this change; the calculator markup (`#calculator`, `#guests`, `#people-tab`, `#mix-tab`, `#mix-rows`, `#buffer`, `#copy`, `#download`, `#print`) is unchanged, so `test-calculator.cjs` still covers the same API. |
| Existing internal links | Still present and unmodified: `#calculator`, `#guide`, `#faq`, `/how-much-sushi-rice-per-person`, `/sushi-rice-per-roll/`, `/sushi-party-planner/`, `/guides/how-much-sushi-rice-for-4-people/`, plus the external School of Sushi reference. No link was added, removed or re-targeted. |
| `dist/sitemap.xml` | Same three entries with the same spelling and dates: `https://howtogetsushi.com/` (lastmod `2026-12-08`), `https://howtogetsushi.com/how-much-sushi-rice-per-person` (lastmod `2026-12-06`), `https://howtogetsushi.com/guides/how-much-sushi-rice-for-4-people/` (lastmod `2026-12-07`). The `<loc >` whitespace spelling is preserved. |

## Checks

Executed and recorded by the governed runtime / repository CI, not by this patch:

- `node test-seo.cjs`
- `node test-calculator.cjs`
- repository CI: `shipsite-check.yml`
- `git diff --exit-code -- dist/sitemap.xml dist/calculator.js dist/app.js dist/style.css`

Note for whoever runs the checks: `npm test` has a `pretest` step that runs
`scripts/update-sitemap-lastmod.cjs`, which restamps the 4-person guide `<lastmod>` with the
build date. Run the two `node …` commands directly (as listed in `SEO.md`) so that
`dist/sitemap.xml` stays byte-identical for the diff check above.
