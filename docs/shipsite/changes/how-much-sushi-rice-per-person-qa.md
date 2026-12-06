# QA: How much sushi rice per person guide

Status: static acceptance review complete. Required command execution is owned by the deterministic runtime/CI; this artifact does not self-report local test runs.

## Scope
Reviewed the supplied snapshot at base f798ce8978f3:
- `dist/index.html`
- `dist/how-much-sushi-rice-per-person/index.html`
- `dist/how-much-sushi-rice-per-person/styles.css`
- `dist/sitemap.xml`
- `test-seo.cjs`
- `test-calculator.cjs`
- `SEO.md`

## Required repository checks
| Command | Verification note |
| --- | --- |
| `node test-calculator.cjs` | Runtime/CI executes and records the result. No calculator source changed in this task. The script remains the required calculator regression check. |
| `node test-seo.cjs` | Runtime/CI executes and records the result. Static review confirms the script asserts the guide URL, guide `lastmod`, single H1 on both pages, required guide content, and sitemap shape. |

Actual exit status is recorded by the runtime, not asserted in this static QA artifact.

## Acceptance evidence
### 1. Guide title, H1 and required content
- Pass (static): `dist/how-much-sushi-rice-per-person/index.html` has exactly one `<h1 ...>` and its text is `How much sushi rice per person?`.
- Title contains the target phrase: `<title>How much sushi rice per person? Dry &amp; cooked gram guide</title>`.
- Content coverage is present as follows:

| Requirement | Evidence in guide |
| --- | --- |
| Dry rice per person | 125 g dry rice per person for a main meal; 75 g per person with other dishes. |
| Cooked rice per person | About 300 g cooked for a main meal; about 180 g cooked with other dishes. |
| 2 people | 250 g dry / about 600 g cooked main; 150 g dry / about 360 g cooked with sides. |
| 4 people | 500 g dry / about 1,200 g cooked main; 300 g dry / about 720 g cooked with sides. |
| 10 sushi rolls | 10 hosomaki = 360 g dry; 10 uramaki = 500 g dry; 10 temaki = 230 g dry; 5 hosomaki + 5 uramaki = 430 g dry. |
| Rice per roll and piece | Hosomaki 36 g dry; uramaki 50 g; temaki 23 g; nigiri 8 g per piece; gunkan 7 g per piece. |
| Calculation basis | Formula card: `100 g dry rice × 2.4 ≈ 240 g cooked rice`; water/vinegar/sugar/salt ratios listed per 100 g dry rice. |

### 2. Bidirectional homepage-guide links
- Homepage -> guide: `dist/index.html` includes a descriptive anchor in the `#rice-per-person` section whose visible text is `how much sushi rice per person` and whose destination is `/how-much-sushi-rice-per-person`.
- Guide -> homepage calculator: `dist/how-much-sushi-rice-per-person/index.html` includes `href='/#calculator'` in the hero note, the CTA section, the header calculator link, and the footer link.
- Guide -> homepage portion guide: the CTA section also links `href='/#rice-per-person'` as `homepage sushi rice portion guide`.
- Result: hub and guide are mutually reachable.

### 3. Sitemap, canonical and route lastModified
- `dist/sitemap.xml` contains exactly two `<loc>` entries: `https://howtogetsushi.com/` and `https://howtogetsushi.com/how-much-sushi-rice-per-person`.
- Guide sitemap block: `<loc>https://howtogetsushi.com/how-much-sushi-rice-per-person</loc>` followed by `<lastmod>2026-10-19</lastmod>`.
- `test-seo.cjs` pins the guide URL and the exact `2026-10-19` guide `lastmod`, so CI will catch drift.
- The guide page has one canonical link to `https://howtogetsushi.com/how-much-sushi-rice-per-person`.
- No separate route manifest is present in the supplied snapshot; the sitemap `<lastmod>` is the route lastModified value available for review.

### 4. Homepage search intent and no duplicate calculator
- Homepage title remains `How to make sushi: Sushi Rice Calculator`.
- Homepage H1 remains `Sushi rice calculator.` (source: `<h1>Sushi rice calculator<span>.</span></h1>`).
- The only calculator route is the homepage. The sitemap has no second calculator URL, and the guide CTA links to `/#calculator` instead of embedding a duplicate calculator.
- Guide title/H1 target `how much sushi rice per person`; homepage title/H1 keep `sushi rice calculator` as the primary term, separating the two search intents.

### 5. Mobile layout review
- `dist/how-much-sushi-rice-per-person/styles.css` defines breakpoints at 720 px, 620 px and 480 px.
- At <=720 px the answer grid and ratio list collapse to one column; guide headings and lede reduce in size.
- Wide tables sit inside `.table-wrap` with `overflow-x:auto` and `-webkit-overflow-scrolling:touch`, so the page should not develop page-level horizontal overflow; narrow phones scroll the table region only.
- At <=620 px the header hides non-calculator nav links and keeps a nowrap calculator link; at <=480 px the brand mark is hidden and the brand copy is reduced.
- The homepage change is one inline descriptive link inside existing `#rice-per-person` copy and adds no new layout container.
- Mobile review result: no breakage identified in the supplied guide CSS/markup. Homepage CSS was not in the supplied snapshot, so the homepage review is limited to the non-layout-changing inline link addition; no browser rendering was performed by this static artifact.

## Notes / caveats
- This artifact is static QA evidence only. It does not claim that `node test-calculator.cjs` or `node test-seo.cjs` were executed locally.
- Actual required-check pass/fail must be recorded by the runtime/CI.
- Visual mobile QA should be confirmed by the runtime's browser check, if available; the static review above found no layout-breaking rule.
