# Homepage copy deck: answer first, then calculate

Copy contract for the homepage redo on current main. Every amount below is the calculator’s own default, not a new figure.

Source of truth: `dist/calculator.js` `initial()` and `calculate()`, confirmed by `test-calculator.cjs`.

Default input: mode `people`, guests `4`, meal `main`, appetite `normal`, buffer `false`.

`calculate(initial())` returns `{rice:500, water:600, cooked:1200, vinegar:100, sugar:60, salt:15, perPerson:125}`.

Per-roll rice in the same file: hosomaki `36` g, uramaki `50` g. Ten thin rolls are `10 × 36 g = 360 g` dry rice. Ten inside-out rolls are `10 × 50 g = 500 g` dry rice. Cooked rice uses the calculator yield `dry × 2.4`.

Do not change those calculator defaults. This deck does not edit `dist/calculator.js`.

---

## 1. One line above the calculator

Place exactly one sentence immediately above `<section id="calculator">`. It must answer, with these numbers, per-person dry rice and cooked rice, the 4-person portion, 10 thin rolls, and 10 inside-out rolls.

Exact line:

Per person: 125 g dry rice (about 300 g cooked). 4 people: 500 g dry rice (about 1,200 g cooked). 10 thin rolls (hosomaki): 360 g dry rice. 10 inside-out rolls (uramaki): 500 g dry rice.

---

## 2. Four-person对照

One对照 for the default 4-person main meal. It lists raw rice, cooked rice, vinegar, sugar, salt, and water. It is a sentence, not a second guest-count table.

Exact line:

4-person main meal: 500 g raw rice → 1,200 g cooked rice → 100 ml vinegar, 60 g sugar, 15 g salt, and 600 ml water.

These match `calculate(initial())`: raw rice 500 g, cooked rice 1,200 g, vinegar 100 ml, sugar 60 g, salt 15 g, water 600 ml.

---

## 3. One compact method line

Collapse wash, cook, season, cool, and roll into one line. Do not keep a second multi-step method list.

Exact line:

Wash, cook, season, cool, and roll.

Keep `id="guide"` on the section that holds this line so the existing Rice-making guide nav still lands on the homepage. Do not delete guide pages.

---

## 4. One portion table only

Keep exactly one guest-count portion table. Do not write the same per-person, 4-person, or 10-roll numbers again as a second comparison table, and do not leave `#rice-quick-answers` as a second restatement of those figures.

Caption: Sushi rice portions

| Serving | Dry rice | Cooked rice |
| --- | --- | --- |
| Per person, main meal | 125 g | about 300 g |
| 4 people, main meal | 500 g | about 1,200 g |
| 10 thin rolls (hosomaki) | 360 g | about 864 g |
| 10 inside-out rolls (uramaki) | 500 g | about 1,200 g |

Cooked weights are the calculator yield: 125 × 2.4 = 300, 500 × 2.4 = 1,200, 360 × 2.4 = 864, 500 × 2.4 = 1,200.

The four-person对照 in section 2 is not this table and is not a second table.

---

## 5. Footer CTA

The page footer must include this on-site link back to the homepage calculator anchor. Anchor text is exactly `Plan your sushi night`.

```html
<a href="/#calculator">Plan your sushi night</a>
```

`/#calculator` is an on-site path. It is not a GitHub file URL.

---

## 6. On-site paths only

Links to the per-person guide and the calculator must be site paths:

- Per-person guide: `/how-much-sushi-rice-per-person`
- Calculator: `/#calculator` (or `#calculator` when the link is already on the homepage)

Forbidden: any `github.com` file URL, including `https://github.com/Junhua-ele/howtogetsushi/blob/main/dist/index.html` and any blob URL for the per-person guide or calculator.

---

## 7. Do not delete

Do not remove or rewrite away:

- The roll-based rice chapter already on main: `#rice-per-roll-type`, `#rice-for-10-and-24`, `#plan-by-rolls`, `#rice-per-roll-faq`, and their tables and FAQ copy.
- Guide pages, including `/how-much-sushi-rice-per-person` and `/guides/how-much-sushi-rice-for-4-people/`.
- Analytics. Keep `<script src="/analytics.js" defer></script>` on the homepage, and do not remove analytics from guide pages.

The one-portion-table rule does not authorize deleting those roll-based tables.
