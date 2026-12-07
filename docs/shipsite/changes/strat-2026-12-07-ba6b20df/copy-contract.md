# Homepage copy contract — strat-2026-12-07-ba6b20df

Scope: `/` only. New copy may use quantities `SushiCalculator.calculate` already emits for one person, four people, and ten rolls, plus the matching four-person raw rice to cooked rice to seasoned rice comparison. Do not invent numbers or prices. This file is the contract; it does not change calculator code.

Keywords to carry in the direct-answer line, not as a new H1: sushi rice calculator, how much sushi rice per person, how much rice per sushi roll.

## Locked calculator inputs

Unless a row says otherwise: `meal: 'main'`, `appetite: 'normal'`, `buffer: false`. People-mode rice is `guests * 125`. Mix-mode rice is the sum of type rice times quantity. Type rice constants: hosomaki 36, uramaki 50, temaki 23, nigiri 8, gunkan 7.

### 1 person

`calculate({mode:'people', guests:1, meal:'main', appetite:'normal', buffer:false})`

| field | value |
| --- | --- |
| rice | 125 |
| water | 150 |
| cooked | 300 |
| vinegar | 25 |
| sugar | 15 |
| salt | 3.8 |
| nori | 2 |
| perPerson | 125 |

### 4 people

`calculate({mode:'people', guests:4, meal:'main', appetite:'normal', buffer:false})`

This is the live default from `initial()`.

| field | value |
| --- | --- |
| rice | 500 |
| water | 600 |
| cooked | 1200 |
| vinegar | 100 |
| sugar | 60 |
| salt | 15 |
| nori | 8 |
| perPerson | 125 |

### 10 rolls

The calculator does not emit one blended 10-roll total. A roll is hosomaki (36 g dry) or uramaki (50 g dry). Name the type. Do not average 36 and 50.

10 hosomaki: `calculate({mode:'mix', buffer:false, quantities:{hosomaki:10, uramaki:0, temaki:0, nigiri:0, gunkan:0}})`

| field | value |
| --- | --- |
| rice | 360 |
| water | 432 |
| cooked | 864 |
| vinegar | 72 |
| sugar | 43.2 |
| salt | 10.8 |
| nori | 5 |
| pieces | 60 |

10 uramaki: same call with `uramaki:10` and every other type `0`.

| field | value |
| --- | --- |
| rice | 500 |
| water | 600 |
| cooked | 1200 |
| vinegar | 100 |
| sugar | 60 |
| salt | 15 |
| nori | 5 |
| pieces | 80 |

### 4-person raw, cooked, seasoned comparison

Use only the 4-person emit above.

- Raw rice: 500 g (`rice`).
- Cooked rice: 1,200 g (`cooked`).
- Seasoned rice: that cooked batch plus sushi-zu from the same result: 100 ml vinegar, 60 g sugar, 15 g salt.
- Cooking water for that batch: 600 ml (`water`).

`calculate()` has no separate seasoned-rice mass. Do not add vinegar, sugar, or salt onto 1,200 g, and do not print any other seasoned weight.

## Allowed numbers in the six sections

Visible copy in the six sections may use only the values in the tables above, the five per-unit dry grams (36, 50, 23, 8, 7), and the input counts 1, 4, and 10. Group thousands the way the page already does (1,200). Do not round 3.8, 43.2, or 10.8. Do not show people-mode `pieces` (it follows the default mix, not the guest count).

Do not add side-dish, light, hungry, cushion, cup, 2-person, or 4-person-guide figures. In particular do not write 75 g, 180 g, 250 g, 600 g cooked for two people, 400 g, 960 g, 2 US cups, 8-10 rolls, or 100 g cooked per roll in these sections.

## Six sections, in order

Only section 1 sits above the calculator, so the visitor still lands on the tool. Sections 2-6 follow the tool, result, and export, in this order. Paying stays at export.

### 1. Direct-answer line above the calculator

One line. Not a list. Not a second H1. Place it under the existing H1 `Sushi rice calculator` and above `#calculator`.

Exact line:

How much sushi rice per person? This sushi rice calculator uses 125 g dry rice per person (300 g cooked), 500 g dry rice for 4 people (1,200 g cooked), and how much rice per sushi roll: 360 g dry rice for 10 hosomaki or 500 g dry rice for 10 uramaki.

### 2. Four-person comparison

One comparison, not a portion table.

Exact line:

Four people: 500 g raw rice → 1,200 g cooked rice → seasoned with 100 ml rice vinegar, 60 g sugar and 15 g salt (cook with 600 ml water). The calculator does not emit a separate seasoned-rice weight.

### 3. Wash-cook-season-cool-roll strip

Replace the long guide steps with one compact strip. No gram, millilitre, or minute figures. Do not restate the portion guide.

Labels, in order: Wash, Cook, Season, Cool, Roll.

- Wash: rinse until the water is mostly clear.
- Cook: cook with the water amount from the calculator.
- Season: fold the calculator sushi-zu into warm rice.
- Cool: fan until the rice is comfortable to handle.
- Roll: cover with a damp cloth and roll promptly.

Remove duplicate portion explanations from this strip (per-person grams, the four-person total, per-100 g ratios, and guest-count worked examples). Those ratios may remain only in the existing calculator disclosure and the FAQ. FAQ visible text must stay identical to the FAQPage JSON-LD.

### 4. Single portion table

Exactly one portion table on `/`. Do not also keep a quick-answer list of the same figures. Do not write people and rolls as two tables.

Caption: Sushi rice portions from the calculator

| Plan | Dry rice | Cooked rice |
| --- | --- | --- |
| 1 person, main meal | 125 g | 300 g |
| 4 people, main meal | 500 g | 1,200 g |
| 10 hosomaki | 360 g | 864 g |
| 10 uramaki | 500 g | 1,200 g |
| Hosomaki | 36 g per roll | — |
| Uramaki | 50 g per roll | — |
| Temaki | 23 g per hand roll | — |
| Nigiri | 8 g per piece | — |
| Gunkan | 7 g per piece | — |

The last five rows are the rice-per-roll section. Do not drop them. Leave single-unit cooked cells blank; do not invent per-piece cooked weights. One note may say these rows use main meal, regular appetite, and no 10% cushion, and that roll type changes the 10-roll total. No other numbers in that note.

### 5. Closing control

After the table and the link slots, one control back to the calculator. Exact visible label: Plan your sushi night. Target: `#calculator`. It returns to the tool. It is not a checkout.

### 6. Internal-link slots

Leave both slots. Finer guest counts, side dishes, and appetite variants stay on the per-person page and in the calculator. Do not copy them onto `/`.

- Per-person slot: `href="/how-much-sushi-rice-per-person"`. Anchor text must describe that page, for example `how much sushi rice per person`.
- Calculator slot: `href="#calculator"`. The Plan your sushi night control is this slot. Do not add another calculator URL.

## Preserve

- Rice-per-roll rows in the single table, and the existing `/sushi-rice-per-roll/` link if it is already on the branch. That link is not a second portion table.
- Visit, tool, result, and export tracking if it is already on the branch. Do not remove those events. Funnel order: land on the tool, read the guide, use the tool, get a result, export. Paying is offered only at export.
- Prices: write none here. If the page shows a price, render it from the site plan contract. Do not hardcode a new price.
- The rest of the page: one H1, calculator UI, shopping-list export, FAQ text matching JSON-LD, the assumptions disclosure, the noscript default (500 g, 600 ml, 100 ml, 60 g, 15 g), and existing non-table links. Do not import the 4-person guide figures (400 g, 960 g, 2 US cups) onto `/`.

## Forbidden

- A second portion table, or people and rolls written as two tables.
- Any number that is not in the locked emit set.
- A seasoned-rice gram weight other than the calculator `cooked` value.
- New prices, or payment UI anywhere except export.
- Removing rice-per-roll rows or visit/tool/result/export tracking.
