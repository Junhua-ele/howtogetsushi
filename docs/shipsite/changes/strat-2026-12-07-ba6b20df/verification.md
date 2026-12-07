# Verification note — strat-2026-12-07-ba6b20df

Snapshot reviewed: pinned base 24e86f9e1a92. Evidence only. This note does not claim a deploy, a preview, a commit beyond this file, or that CI passed.

## Whether tests were run locally by this task

No. This task did not run `node test-calculator.cjs` or `node test-seo.cjs`. This call has no shell. Do not treat this note as a test result.

## Acceptance map

Change acceptance is an empty list. The confirmations in the task description are mapped below.

### Answers and the 4-person comparison match calculator outputs

- Displayed fallback: `dist/index.html` (`#direct-answer`, `#four-person-line`, `#rice-per-person` table, default result panel, noscript line).
- Live rewrite: `dist/app.js` `fillLockedAnswers`, which calls `calculate` from `dist/calculator.js`.
- Outputs: `dist/calculator.js` `calculate` and `initial`.
- Locked inputs: `docs/shipsite/changes/strat-2026-12-07-ba6b20df/copy-contract.md`.

Hand evaluation of `calculate` only (not an executed test). Unless noted: `meal` main, `appetite` normal, `buffer` false.

- 1 person, `mode` people, `guests` 1: rice 125, water 150, cooked 300, vinegar 25, sugar 15, salt 3.8, nori 2, perPerson 125. Rice is 1 * 125. Water is round(125 * 1.2) = 150. Cooked is round(125 * 2.4) = 300. Vinegar is round(125 * 0.2) = 25. Sugar is round(125 * 0.12 * 10) / 10 = 15. Salt is round(125 * 0.03 * 10) / 10 = 3.8.
- 4 people, `mode` people, `guests` 4, which is also `initial()`: rice 500, water 600, cooked 1200, vinegar 100, sugar 60, salt 15, nori 8, perPerson 125. Rice is 4 * 125. Water is round(500 * 1.2) = 600. Cooked is round(500 * 2.4) = 1200. Vinegar is round(500 * 0.2) = 100. Sugar is round(500 * 0.12 * 10) / 10 = 60. Salt is round(500 * 0.03 * 10) / 10 = 15.
- 10 hosomaki, `mode` mix, every other quantity 0: rice 360, water 432, cooked 864. Rice is 10 * 36. Cooked is round(360 * 2.4) = 864.
- 10 uramaki, every other quantity 0: rice 500, water 600, cooked 1200. Rice is 10 * 50. Cooked is round(500 * 2.4) = 1200.
- Per-unit dry grams in `types`: hosomaki 36, uramaki 50, temaki 23, nigiri 8, gunkan 7.

Displayed comparison (`#four-person-line` static text and the `dist/app.js` template) uses only that 4-person emit: 500 g raw rice, 1,200 g cooked rice (en grouping of 1200), 100 ml vinegar, 60 g sugar, 15 g salt, 600 ml water. It does not print a seasoned-rice gram weight. `calculate` has no seasoned-mass field. Match. No mismatch.

Direct answer uses 125 g dry and 300 g cooked per person, 500 g dry and 1,200 g cooked for 4 people, 360 g dry for 10 hosomaki, and 500 g dry for 10 uramaki. Same emits. The line names the roll type and does not average 36 and 50. Match. No mismatch.

Portion table: 125 g / 300 g, 500 g / 1,200 g, 360 g / 864 g, 500 g / 1,200 g, then 36 g, 50 g, 23 g, 8 g, and 7 g. Single-unit cooked cells stay an em dash. Match. No mismatch.

Default result panel and noscript line (500 g, 600 ml, 100 ml, 60 g, 15 g, about 1,200 g cooked) match `initial()`. Salt 3.8, and 10-hosomaki sugar 43.2 and salt 10.8, are calculator outputs that the six sections correctly do not show. That omission is not a figure mismatch.

`test-calculator.cjs` asserts the same 4-person default object (rice 500, water 600, cooked 1200, vinegar 100, sugar 60, salt 15, nori 8, pieces 64, perPerson 125, empty false). That file was not executed here. The assertion text matches this hand evaluation of `dist/calculator.js`.

### Six section rules

Markup: `dist/index.html`. Live strings: `dist/app.js`. Styles only: `dist/style.css` (no quantities).

1. Direct answer is one paragraph, `#direct-answer`, under the single H1 and above `#calculator`. It carries sushi rice calculator, how much sushi rice per person, and how much rice per sushi roll. It is not a second H1. Holds.
2. Four-person comparison is one line in `#four-compare`, not a portion table. Holds. Figures match the section above.
3. Wash, Cook, Season, Cool, Roll is one compact list in `#guide`. No gram, millilitre, or minute figures, and no restated portion guide. Descriptions match the contract wording with a sentence-case first letter (Rinse, Cook, Fold, Fan, Cover). Holds in substance. Case difference recorded here; not a calculator mismatch.
4. Exactly one `<table>` on `/`, caption Sushi rice portions from the calculator. People and rolls share that table. Hidden empty `#rice-quick-answers` is not a second figure list. Holds.
5. After the table and the per-person slot, one control reads Plan your sushi night and targets `#calculator`. It is not a checkout. Holds.
6. Per-person slot is `href="/how-much-sushi-rice-per-person"` with anchor text how much sushi rice per person. Calculator slot is that same Plan your sushi night control. Finer guest, side-dish, and appetite figures are not copied into the six sections. Holds.

Order matches the copy contract: section 1 above the tool; sections 2-6 after the calculator result and the shopping export. The closing control is what returns the reader to the tool after the guide.

Also checked in `dist/index.html`: one H1, calculator UI, copy / download / print export, FAQ visible text identical to the FAQPage JSON-LD, assumptions disclosure, and the noscript default. No 400 g, 960 g, or 2 US cups on `/`. The 75 g side-dish figure remains only in the assumptions disclosure and the FAQ, which the contract keeps. The only price in the reviewed page is the existing JSON-LD offer price 0. No new price and no payment control in the six sections or at export.

### Rice-per-roll sections and tracking hooks

Rice-per-roll was not reverted. `dist/index.html` still has Hosomaki, Uramaki, Temaki, Nigiri, and Gunkan rows, and the `/sushi-rice-per-roll/` link. `test-seo.cjs` still names those gram amounts.

Visit, tool, result, and export tracking hooks were not found in `dist/index.html` or `dist/app.js` (no analytics calls, data-layer events, or track attributes). This snapshot includes no git history, so this note cannot prove a revert versus absence on the starting branch. This task did not remove any hook.

### Tests still describe the page

`test-calculator.cjs` still describes `dist/calculator.js`: default 4-person emit, appetite, buffer, mix sum, empty state, nori rounding, seasoning precision, and input bounds. Those default outputs are what the homepage shows for the initial plan.

`test-seo.cjs` still describes homepage title, description, single H1, canonical, FAQ JSON-LD parity, one table, the homepage link to the 4-person guide, and the rice-per-roll gram amounts. It does not assert the direct-answer line, the comparison line, the step strip, or Plan your sushi night.

Static reading only, not a test run: `test-seo.cjs` requires the substrings `<td>36 g</td>`, `<td>50 g</td>`, `<td>23 g</td>`, `<td>8 g</td>`, and `<td>7 g</td>` in `dist/index.html`. The current cells are `<td id="portion-hosomaki-dry">36 g per roll</td>` and the same pattern for 50 g per roll, 23 g per hand roll, 8 g per piece, and 7 g per piece. Those exact `<td>NUMBER g</td>` substrings are not in the homepage. Recorded because the SEO test does not fully describe the reworked table markup. Not fixed here. Writable scope for this task is this note only.

## Mismatches left undocumented

None. Every displayed comparison figure, direct-answer quantity, and portion-table quantity listed above was checked against `dist/calculator.js`. None disagrees with those outputs. The 1,200 g strings are grouping of cooked 1200, not a different number.
