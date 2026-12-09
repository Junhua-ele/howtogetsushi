# Verification note: homepage calculator consistency and funnel copy

Change: strat-2026-12-07-ba6b20df
Task: Verify calculator consistency and funnel copy
Reviewed snapshot pinned at 4e9ee80c0d68562c7f68b81389819f1d8be7943d
Evidence only. This note does not claim a deploy, a merge, or that CI passed.

## Whether tests were run locally by this task

No. This task did not run `node test-calculator.cjs`. This task did not run `node test-seo.cjs`. There is no shell in this review step, so neither the calculator tests nor the SEO tests were executed locally by this task. A later pass or fail belongs to the runtime or repository CI, not to this note.

## Baseline recomputed from dist/calculator.js

Source of truth: `calculate()` and `normalize()` in `dist/calculator.js`. Shared assumptions: appetite normal, buffer false. People calls use mode people and meal main. Roll calls use mode mix with every other type at 0.

| Call | rice | cooked | water | vinegar | sugar | salt |
| --- | --- | --- | --- | --- | --- | --- |
| 1 guest | 125 | 300 | 150 | 25 | 15 | 3.8 |
| 4 guests, same as initial() | 500 | 1200 | 600 | 100 | 60 | 15 |
| 10 hosomaki (36 g times 10) | 360 | 864 | 432 | 72 | 43.2 | 10.8 |
| 10 uramaki (50 g times 10) | 500 | 1200 | 600 | 100 | 60 | 15 |

`test-calculator.cjs` still describes that default object as rice 500, water 600, cooked 1200, vinegar 100, sugar 60, salt 15. Display uses en grouping, so 1200 is written 1,200. That is formatting, not a different quantity.

Same numeral, different meaning, both consistent with calculator.js: 10 hosomaki cooked rice is 864 g; 24 hosomaki dry rice is 24 times 36 g = 864 g. The 24-roll row does not call that figure cooked rice.

## Acceptance map

The change acceptance list was empty. Each confirmation below is mapped to the file that implements it. The six section rules are the ones in the change and in `docs/shipsite/changes/strat-2026-12-07-ba6b20df/copy-contract.md`.

### 1. Direct answer above the calculator

Holds. Implementing files: `dist/index.html` (element `#answer-first`, immediately before `#calculator`) and `dist/app.js` (`fillLiveAnswers`, which rewrites that node from `calculate()`). Numbers come from `dist/calculator.js`.

Static line, and the live rewrite for these integers:

Per person: 125 g dry rice (300 g cooked). 4 people: 500 g dry rice (1,200 g cooked). 10 thin rolls (hosomaki): 360 g dry rice (864 g cooked). 10 inside-out rolls (uramaki): 500 g dry rice (1,200 g cooked).

Matches the 1-guest, 4-guest, 10-hosomaki, and 10-uramaki rows. No extra quantity is on that line.

### 2. Four-person raw, cooked, and seasoned comparison

Holds. No mismatch with calculator.js. Implementing files: `dist/index.html` (`#portion-contrast`) and `dist/app.js` (`fillLiveAnswers`).

Static line, and the live rewrite:

4 people: 500 g raw rice → 1,200 g cooked rice → seasoned rice with 100 ml rice vinegar, 60 g sugar, and 15 g salt (600 ml cooking water).

500, 1200, 100, 60, 15, and 600 are the 4-guest outputs. No seasoned-rice gram weight is printed.

### 3. Compact wash, cook, season, cool, and roll line

Holds. Implementing file: `dist/index.html`, section `#guide`. The only method sentence is `Wash, cook, season, cool, and roll.` That section has no step list and does not restate portion amounts.

### 4. One portion table for people and rolls

Holds. Implementing files: `dist/index.html` (caption `Sushi rice portions` under `#rice-quick-answers`) and `dist/app.js` (cells `#portion-person-dry`, `#portion-person-cooked`, `#portion-four-dry`, `#portion-four-cooked`, `#portion-thin-dry`, `#portion-thin-cooked`, `#portion-inside-dry`, `#portion-inside-cooked`).

| Serving | Dry rice | Cooked rice |
| --- | --- | --- |
| Per person, main meal | 125 g | 300 g |
| 4 people, main meal | 500 g | 1,200 g |
| 10 thin rolls (hosomaki) | 360 g | 864 g |
| 10 inside-out rolls (uramaki) | 500 g | 1,200 g |

People rows and 10-roll rows are in this one table, not split. The sushi-type table (36 g, 50 g, 23 g, 8 g, 7 g) and the 10-and-24 roll table stay inside the rice-per-roll sections that must not be reverted. Their dry grams equal `types[].rice` times the count in `dist/calculator.js`. They are not a second people-and-rolls portion table.

### 5. Closing Plan your sushi night control

Holds. Implementing file: `dist/index.html` footer: `<a href="/#calculator">Plan your sushi night</a>`. On-site path, no price on the control, placed after `#faq`.

### 6. Internal-link slots

Holds. Implementing file: `dist/index.html` footer `nav.link-slots`:

- `/how-much-sushi-rice-per-person` labeled How much sushi rice per person
- `/#calculator` labeled Sushi rice calculator

Those slots do not add extra gram amounts.

### Tracking hooks not reverted

Holds. Implementing file: `dist/app.js`. Present calls: `track('visit')` on load, `track('tool_used')` in `update()`, `track('result_received')` in `render()` after a tool update, and `track('export')` on copy, download, and print. `dist/index.html` still includes `<script src="/analytics.js" defer></script>`. The paid offer stays in `#shopping` (`#paid-export-offer`), not in the guide. `dist/analytics.js` itself was not in this snapshot, so its internals were not re-read here.

### Rice-per-roll sections not reverted

Holds. Implementing file: `dist/index.html`. Still present, in order: `#rice-per-roll-type`, `#rice-for-10-and-24`, `#plan-by-rolls`, `#rice-per-roll-faq`, with headings How much rice per sushi roll, by roll type; How much sushi rice for 10 rolls (and 24); Plan by rolls in the calculator; Rice-per-roll FAQ.

### Prices

Holds as specified. Implementing file: `dist/index.html`. `#paid-export-offer` says the price is read only from the site plan contract and that the contract is absent, so the offer omits the price. No currency amount is hardcoded in that offer. JSON-LD `offers.price` of `0` remains on the free WebApplication, which `test-seo.cjs` requires, and is not copied into the paid offer.

### Tests still describe the page

Partial, from static reading only. This task did not run either test.

`test-calculator.cjs` still describes `dist/calculator.js`. Its default deep-equal is the 4-guest main meal used on the homepage (500 / 600 / 1200 / 100 / 60 / 15). It does not assert homepage sentences.

`test-seo.cjs` does not fully describe the current homepage copy. It still expects older wording, while the page follows `copy-contract.md` and `calculator.js`:

- Expected answer: `Per person: 125 g dry rice (about 300 g cooked). 4 people: 500 g dry rice (about 1,200 g cooked). 10 thin rolls (hosomaki): 360 g dry rice. 10 inside-out rolls (uramaki): 500 g dry rice.`
- Page answer has no "about", and it includes cooked weights for both 10-roll clauses (864 g and 1,200 g).
- Expected contrast: `4-person main meal: 500 g raw rice → 1,200 g cooked rice → 100 ml vinegar, 60 g sugar, 15 g salt, and 600 ml water.`
- Page contrast is the contract line quoted in section 2.
- Expected portion cells include `about 300 g`, `about 1,200 g`, and `about 864 g`. Page cells are `300 g`, `1,200 g`, and `864 g`.
- The test treats the slice from `id="guide"` to `id="faq"` as having zero `li` elements. `#rice-per-roll-type` sits in that slice and has five `li` items. Those items are the kept rice-per-roll section, not a restored method list inside `#guide`.

The quantities inside those stale assertions are still the calculator quantities. The gap is wording and test structure, not a wrong displayed figure. This task's writable scope is only this note, so `test-seo.cjs` was not edited.

## Mismatch log: displayed comparison figures versus calculator.js

No mismatch. Nothing in the answer line, the 4-person comparison, the single portion table, the default result panel (500 g dry, 1,200 g cooked, 600 ml water, 100 ml vinegar, 60 g sugar, 15 g salt), or the noscript default is a different number from `dist/calculator.js`. The 864 g overlap between 10-hosomaki cooked rice and 24-hosomaki dry rice is noted above and is not a conflict.

`dist/app.js` `fillLiveAnswers()` builds the answer, the comparison, and the portion cells from the same four `calculate()` calls, so a live rewrite does not introduce a second set of numbers.
