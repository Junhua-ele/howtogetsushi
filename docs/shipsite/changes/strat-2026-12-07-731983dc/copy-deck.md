# Homepage copy deck: rice per roll

Scope: copy only for four new sections on `/` (`dist/index.html`). This deck does not rewrite the page. Existing homepage content must remain. Do not remove or rewrite existing homepage sections, headings, calculator, shopping list, quick answers, portion guide, how-to guide, or FAQ.

Prices are not hardcoded. The export paid offer is sourced from the site plan contract. Do not write a price, currency amount, or offer figure into HTML, CSS, JSON-LD, or this copy.

Queries covered: how much rice per sushi roll, how much sushi rice for 10 rolls, how much sushi rice for 24 rolls.

---

## Section order

Insert these four sections together, after `#rice-per-person` and before `#guide`. Keep this order. Use `<h2>` for each heading. Do not add another `<h1>`.

1. How much rice per sushi roll, by roll type
2. How much sushi rice for 10 rolls (and 24)
3. Plan by rolls in the calculator
4. Rice-per-roll FAQ

---

## Amounts

Use only the dry-rice grams already published on the homepage portion table. Cooked rice stays the existing site ratio: cooked rice ≈ dry rice × 2.4. Ten-roll hosomaki and uramaki totals already appear in quick answers. Twenty-four-roll totals are that same per-roll gram count multiplied by 24, not a new ratio.

| Roll type | Unit | Dry rice per unit | 10 units | 24 units |
| --- | --- | --- | --- | --- |
| Hosomaki (thin roll) | 1 half-sheet roll | 36 g | 360 g | 864 g |
| Uramaki (inside-out roll) | 1 half-sheet roll | 50 g | 500 g | 1,200 g |
| Temaki (hand roll) | 1 hand roll | 23 g | 230 g | 552 g |
| Nigiri | 1 piece, not a roll | 8 g | 80 g | 192 g |
| Gunkan | 1 piece, not a roll | 7 g | 70 g | 168 g |

Seasoning per 100 g dry rice stays the existing calculator assumption: 120 ml water, 20 ml rice vinegar, 12 g sugar and 3 g salt.

---

## 1. How much rice per sushi roll, by roll type

```html
<section id="rice-per-roll-type" class="rice-reference" aria-labelledby="rice-per-roll-type-title">
  <p class="eyebrow">RICE PER ROLL</p>
  <h2 id="rice-per-roll-type-title">How much rice per sushi roll, by roll type</h2>
  <p>How much rice per sushi roll depends on the roll. Plan dry sushi rice by type, then cook it. These are the same planning grams as the portion table above.</p>
  <ul>
    <li><strong>Hosomaki (thin roll):</strong> 36 g dry rice for one half-sheet roll.</li>
    <li><strong>Uramaki (inside-out roll):</strong> 50 g dry rice for one half-sheet roll.</li>
    <li><strong>Temaki (hand roll):</strong> 23 g dry rice for one hand roll.</li>
    <li><strong>Nigiri:</strong> 8 g dry rice for one piece.</li>
    <li><strong>Gunkan:</strong> 7 g dry rice for one piece.</li>
  </ul>
  <p class="reference-note">Cutting a roll into more pieces does not change its rice quantity. Cooked rice is about 2.4 times the dry weight.</p>
</section>
```

---

## 2. How much sushi rice for 10 rolls (and 24)

```html
<section id="rice-for-10-and-24" class="rice-reference" aria-labelledby="rice-for-10-and-24-title">
  <p class="eyebrow">10 ROLLS AND 24 ROLLS</p>
  <h2 id="rice-for-10-and-24-title">How much sushi rice for 10 rolls (and 24)</h2>
  <p>How much sushi rice for 10 rolls, and how much sushi rice for 24 rolls, is the per-roll dry weight times the roll count. Shop by dry weight.</p>
  <div class="table-scroll"><table><caption>Dry sushi rice for 10 rolls and 24 rolls</caption><thead><tr><th scope="col">Roll type</th><th scope="col">How much sushi rice for 10 rolls</th><th scope="col">How much sushi rice for 24 rolls</th></tr></thead><tbody>
    <tr><th scope="row">Hosomaki</th><td>10 × 36 g = 360 g dry rice</td><td>24 × 36 g = 864 g dry rice</td></tr>
    <tr><th scope="row">Uramaki</th><td>10 × 50 g = 500 g dry rice</td><td>24 × 50 g = 1,200 g dry rice</td></tr>
    <tr><th scope="row">Temaki</th><td>10 × 23 g = 230 g dry rice</td><td>24 × 23 g = 552 g dry rice</td></tr>
  </tbody></table></div>
  <p class="reference-note">A mixed platter is not one of these rows. Add each type in the calculator instead of using a single 10-roll or 24-roll total.</p>
</section>
```

---

## 3. Plan by rolls in the calculator

Calculator entry copy. Point to the existing Mix & match mode. Do not change calculator behavior in this copy task.

```html
<section id="plan-by-rolls" class="rice-reference" aria-labelledby="plan-by-rolls-title">
  <p class="eyebrow">USE THE CALCULATOR</p>
  <h2 id="plan-by-rolls-title">Plan by rolls in the calculator</h2>
  <p>Open the <a href="#calculator">sushi rice calculator</a>, choose Mix &amp; match, and enter hosomaki, uramaki, temaki, nigiri, and gunkan counts. The rice plan updates when you have a result: dry rice, cooked rice, water, seasoning, and nori.</p>
  <p>Then export the shopping list. Copy, download, or print it from Your shopping list. The calculator stays available to plan by rolls. At export, show the paid offer. Its price is sourced from the site plan contract. Do not hardcode that price in the page, the button label, or schema.</p>
  <p class="reference-note"><a href="#calculator">Plan by rolls in the calculator</a></p>
</section>
```

Export paid-offer marker for the later homepage implementer:

- Placement: at the existing export actions (copy, download, print), not instead of them.
- Label: paid export offer.
- Price source: site plan contract only.
- Prices are not hardcoded. Do not paste a numeric price into copy.

---

## 4. Rice-per-roll FAQ

New section. Leave the existing `#faq` section and its FAQPage JSON-LD unchanged. If this block is later added to FAQ schema, schema text must match this visible text exactly.

```html
<section id="rice-per-roll-faq" class="faq" aria-labelledby="rice-per-roll-faq-title">
  <h2 id="rice-per-roll-faq-title">Rice-per-roll FAQ</h2>
  <details><summary>How much rice per sushi roll? <span>+</span></summary><p>It depends on the roll. One hosomaki uses 36 g dry rice, one uramaki uses 50 g, and one temaki uses 23 g. Nigiri is 8 g per piece and gunkan is 7 g per piece. Cooked rice is about 2.4 times the dry weight.</p></details>
  <details><summary>How much sushi rice for 10 rolls? <span>+</span></summary><p>Ten hosomaki need 360 g dry rice (10 × 36 g). Ten uramaki need 500 g dry rice (10 × 50 g). Ten temaki need 230 g dry rice (10 × 23 g). Mix types in the calculator if the platter is not all one roll.</p></details>
  <details><summary>How much sushi rice for 24 rolls? <span>+</span></summary><p>Twenty-four hosomaki need 864 g dry rice (24 × 36 g). Twenty-four uramaki need 1,200 g dry rice (24 × 50 g). Twenty-four temaki need 552 g dry rice (24 × 23 g). These totals use the same per-roll grams as the portion table.</p></details>
  <details><summary>Where do I plan a mixed roll count? <span>+</span></summary><p>Use Plan by rolls in the calculator. Choose Mix &amp; match, enter each roll or piece count, read the result, then export the shopping list. The paid export offer price is sourced from the site plan contract and is not hardcoded on this page.</p></details>
</section>
```

---

## Fixed constraints

- Existing homepage content must remain. Do not remove or rewrite existing homepage sections.
- Prices are not hardcoded. The export paid offer is sourced from the site plan contract.
- Visible copy stays English. The only `<h1>` remains `Sushi rice calculator.`
- Do not invent reviews, ratings, or nutrition.
