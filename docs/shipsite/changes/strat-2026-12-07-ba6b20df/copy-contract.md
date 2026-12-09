# Copy contract: homepage `/` locked to live calculator facts

Change: `strat-2026-12-07-ba6b20df`.
Page: `/` only (`dist/index.html` when implemented). This file is the copy contract. It does not change calculator code, prices, or tracking.

Source of truth: `dist/calculator.js` `calculate()` / `normalize()`, default people-mode inputs unless a 10-roll mix call is named below. Do not copy figures from the 4-person guide (`400 g`, `960 g`, `2 US cups`, `8–10 rolls`). Those are not what `calculate()` emits for four people.

Queries this copy must carry, in natural sentences, without new numbers: sushi rice calculator, how much sushi rice per person, how much rice per sushi roll.

## Figures the calculator already emits

Visible homepage copy for this change may use only the integers below. Do not add 2-person, side-dish, 24-roll, cup, or seasoned-rice gram figures. `calculate()` does not return a seasoned-rice weight; do not invent one.

Shared assumptions for every call: `appetite: "normal"`, `buffer: false`. People calls use `mode: "people"`, `meal: "main"`. Roll calls use `mode: "mix"` with every other type at `0`.

| Call | `rice` (raw / dry) | `cooked` | `water` | `vinegar` | `sugar` | `salt` |
| --- | --- | --- | --- | --- | --- | --- |
| 1 person (`guests: 1`) | 125 g | 300 g | 150 ml | 25 ml | 15 g | 3.8 g |
| 4 people (`guests: 4`, same as `initial()`) | 500 g | 1,200 g | 600 ml | 100 ml | 60 g | 15 g |
| 10 hosomaki (`quantities.hosomaki: 10`) | 360 g | 864 g | 432 ml | 72 ml | 43.2 g | 10.8 g |
| 10 uramaki (`quantities.uramaki: 10`) | 500 g | 1,200 g | 600 ml | 100 ml | 60 g | 15 g |

Derivation, so review can recompute without new ratios: people main normal is `125 g × guests`; hosomaki is `36 g` per roll; uramaki is `50 g` per roll; `cooked = round(rice × 2.4)`; `water = round(rice × 1.2)`; `vinegar = round(rice × 0.2)`; `sugar = round(rice × 0.12 × 10) / 10`; `salt = round(rice × 0.03 × 10) / 10`. Ten uramaki and four people share 500 g dry, so both cooked yields are 1,200 g. That match is required, not a duplicate error.

There is no single calculator total for “10 rolls” of mixed types. Do not publish one. Ten thin rolls means 10 hosomaki. Ten inside-out rolls means 10 uramaki.

## Page order

These six sections stay in this order. The existing calculator, result, and shopping-list export stay between section 1 and section 2 so the visitor still lands on the tool, can read the guide, use the tool, get a result, and export. Paying stays on that export. Do not move the paid offer into the guide.

### 1. Direct-answer line above the calculator

One line immediately above `<section id="calculator">`. It answers one person, four people, and ten rolls with the dry and cooked figures above. No other quantities.

Exact line:

Per person: 125 g dry rice (300 g cooked). 4 people: 500 g dry rice (1,200 g cooked). 10 thin rolls (hosomaki): 360 g dry rice (864 g cooked). 10 inside-out rolls (uramaki): 500 g dry rice (1,200 g cooked).

### 2. Four-person raw → cooked → seasoned comparison

One comparison, not a table. Same 4-person call as section 1: raw `rice`, cooked `cooked`, then seasoned rice (醋饭) described only with the seasoning that call emits. Do not print a seasoned-rice gram weight. Cooking water may be named only as the emitted `water` value, not as a fourth invented stage.

Exact line:

4 people: 500 g raw rice → 1,200 g cooked rice → seasoned rice with 100 ml rice vinegar, 60 g sugar, and 15 g salt (600 ml cooking water).

### 3. Compact wash–cook–season–cool–roll strip

One line only. Keep `id="guide"` on the section that holds it so the rice-making guide nav still lands on `/`. Do not keep a second method list, and do not restate per-person, 4-person, or 10-roll amounts in this strip.

Exact line:

Wash, cook, season, cool, and roll.

### 4. Single portion table

One portion table on `/` for people and rolls together. Do not add a second portion table, and do not write the people rows in one table and the 10-roll rows in another.

Caption: Sushi rice portions

| Serving | Dry rice | Cooked rice |
| --- | --- | --- |
| Per person, main meal | 125 g | 300 g |
| 4 people, main meal | 500 g | 1,200 g |
| 10 thin rolls (hosomaki) | 360 g | 864 g |
| 10 inside-out rolls (uramaki) | 500 g | 1,200 g |

Section 1 and section 2 may cite these same calculator figures. They are not a second table. Delete portion-guide prose that repeats this table (the extra “125 g per person / 500 g for four” explanation). Do not replace that prose with new amounts.

### 5. Closing control back to the calculator

At the end of the page, one control whose visible label is exactly `Plan your sushi night` and whose target is the on-site calculator. No price on the control.

```html
<a href="/#calculator">Plan your sushi night</a>
```

`/#calculator` is an on-site path, not a GitHub file URL.

### 6. Internal-link slots

Leave these two slots so finer portions stay on the per-person page and custom totals stay on the calculator. Do not fill the slots with extra gram amounts.

```html
<a href="/how-much-sushi-rice-per-person">How much sushi rice per person</a>
<a href="/#calculator">Sushi rice calculator</a>
```

Forbidden: any `github.com` blob URL for the homepage, the per-person page, or the calculator.

## Forbidden

- A second portion table, including a people table plus a separate rolls table that repeats section 4.
- Any price, currency amount, or plan figure in copy, HTML, CSS, JSON-LD, or button labels. Where the page shows a price, render it from the site plan contract. The checked contract note (`docs/shipsite/changes/strat-2026-12-07-731983dc/plan-price-source.md`) finds no plan price, so the export offer omits the price. Do not copy the free-tool schema `price: "0"` into a paid offer.
- New unverified numbers, including seasoned-rice grams, cup conversions, and the 4-person guide’s 400 g / 960 g plan.
- Removing rice-per-roll sections already on `/`: `#rice-per-roll-type`, `#rice-for-10-and-24`, `#plan-by-rolls`, `#rice-per-roll-faq`. Those sections are not a license to add another people-and-rolls portion table. Do not revert them.
- Removing funnel tracking in `dist/app.js`: `track('visit')`, `track('tool_used')`, `track('result_received')`, `track('export')`. Paying is offered at export only.

Keep the rest of the page. Visible copy stays English. The only `<h1>` remains the sushi rice calculator heading.
