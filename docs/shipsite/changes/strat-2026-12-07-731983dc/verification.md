# Verification

Homepage rice-per-roll sections and funnel events are pinned in `test-seo.cjs`. This note does not claim that tests, a build, a preview, or a deploy ran.

## Sections in `dist/index.html`

The SEO test requires these four headings to remain, in this order, and does not remove the existing homepage marker checks:

1. How much rice per sushi roll, by roll type (`#rice-per-roll-type`)
2. How much sushi rice for 10 rolls (and 24) (`#rice-for-10-and-24`)
3. Plan by rolls in the calculator (`#plan-by-rolls`)
4. Rice-per-roll FAQ (`#rice-per-roll-faq`)

## Event identifiers in `dist/app.js`

The same test reads `dist/app.js` and requires these four event names as `track(...)` calls:

- `visit`
- `tool_used`
- `result_received`
- `export`

In the repository snapshot used for this change, `dist/app.js` contains `track('visit'`, `track('tool_used'`, `track('result_received'`, and `track('export'` (copy, download, and print). Required checks (`node test-calculator.cjs`, `node test-seo.cjs`) are left to the runtime.
