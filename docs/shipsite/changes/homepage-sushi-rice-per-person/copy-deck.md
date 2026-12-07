# Homepage copy deck: 标题、描述与「How much sushi rice per person?」快速问答

范围：只用于 `dist/index.html` 的首页文案。数字全部取自站内现有计算器与已有页面（`dist/how-much-sushi-rice-per-person/index.html`、`dist/guides/how-much-sushi-rice-for-4-people/index.html`、首页计算器默认值与 `SEO.md` 记录的换算口径），不引入新数字。

---

## 1. 最终 title 字符串

```
How Much Sushi Rice Per Person? How to Make Sushi Calculator
```

- 长度：60 个字符（含空格），避免结果页截断。
- 覆盖意图：`how much sushi rice per person`（前置主词）+ `how to make sushi` + `calculator`。
- 备选（若希望把 “sushi rice calculator” 连写完整，长度 67 字符，有截断风险）：

```
How to Make Sushi: How Much Sushi Rice Per Person? Rice Calculator
```

---

## 2. 最终 meta description 字符串

```
How to make sushi rice and how much sushi rice per person: 125 g dry ≈ 300 g cooked per main-meal serving, 75 g ≈ 180 g with sides. Free sushi rice calculator.
```

- 长度：159 个字符（含空格），在 160 字符内。
- 覆盖意图：`how to make sushi`、`how much sushi rice per person`、`sushi rice calculator`。
- 具体克数（共四个，满足「至少两个」）：**125 g** 干米 → **300 g** 熟饭；**75 g** 干米 → **180 g** 熟饭。
- 数字依据：首页计算器默认值（4 人 / 主餐 / 常规食量 = 500 g 干米、1,200 g 熟饭）与 `dist/how-much-sushi-rice-per-person/index.html` 的 125 g ≈ 300 g、75 g ≈ 180 g 表格一致。

---

## 3. 快速问答段（放在计算器下方）

位置：紧跟 `#calculator`（`<section id="calculator" class="workspace">`）之后、`#rice-per-person` 之前，新增一个 `<section id="rice-quick-answers">`。

标题层级：段落标题使用 `<h2>`。页面 `<h1>` 仍然只有 `<h1>Sushi rice calculator<span>.</span></h1>` 一个，本段**不得**使用 `<h1>`。

样式：不新增 CSS，复用现有 `rice-reference` / `eyebrow` / `reference-note` 类；若 `style.css` 对 `<ul>` 没有列表样式，可把 `<ul>`/`<li>` 换成同样的 `<p>` 行，文字与数字保持不变。

```html
<section id="rice-quick-answers" class="rice-reference" aria-labelledby="rice-quick-answers-title">
  <p class="eyebrow">QUICK ANSWERS</p>
  <h2 id="rice-quick-answers-title">How much sushi rice per person?</h2>
  <ul>
    <li><strong>Main meal:</strong> 125 g dry rice per person makes about 300 g cooked rice.</li>
    <li><strong>With side dishes:</strong> 75 g dry rice per person makes about 180 g cooked rice.</li>
    <li><strong>2 people:</strong> 250 g dry rice makes about 600 g cooked rice.</li>
    <li><strong>4 people:</strong> 500 g dry rice makes about 1,200 g cooked rice.</li>
    <li><strong>10 thin rolls (hosomaki):</strong> 10 × 36 g = 360 g dry rice.</li>
    <li><strong>10 inside-out rolls (uramaki):</strong> 10 × 50 g = 500 g dry rice.</li>
    <li><strong>Dry to cooked:</strong> cooked rice ≈ dry rice × 2.4, so 100 g dry rice ≈ 240 g cooked rice.</li>
    <li><strong>Per 100 g dry rice:</strong> 120 ml water, 20 ml rice vinegar, 12 g sugar and 3 g salt.</li>
  </ul>
  <p class="reference-note">These figures match the <a href="#calculator">sushi rice calculator</a> above. For dry and cooked tables with the 2-person and 4-person worked calculations, read the <a href="/how-much-sushi-rice-per-person">how much sushi rice per person guide</a>.</p>
  <p class="reference-note">Planning a mixed platter? The <a href="/sushi-rice-per-roll/">rice per roll for hosomaki, uramaki, temaki and nigiri</a> page lists the dry grams for each sushi type.</p>
  <p class="reference-note">Cooking for a crowd? The <a href="/sushi-party-planner/">sushi party planner for mixed rolls and guest counts</a> scales the same ratios.</p>
</section>
```

### 数字核对表（逐条对应站内来源）

| 问答条目 | 数字 | 站内来源 |
| --- | --- | --- |
| 每人主餐 | 125 g 干米 ≈ 300 g 熟饭 | `dist/how-much-sushi-rice-per-person/index.html` 首屏与表格；首页 `#rice-per-person` |
| 每人配菜 | 75 g 干米 ≈ 180 g 熟饭 | 同上；首页计算器 assumptions 文案 |
| 2 人 | 250 g 干米 / 600 g 熟饭 | `dist/how-much-sushi-rice-per-person/index.html` 表格（2 × 125 g；250 g × 2.4） |
| 4 人 | 500 g 干米 / 1,200 g 熟饭 | 首页计算器默认结果（500 g / 1,200 g）；`#rice-per-person` 段落 |
| 10 卷细卷 | 10 × 36 g = 360 g 干米 | 首页 `#rice-per-person` 表格与 per-person 页 hosomaki 36 g |
| 10 卷反卷 | 10 × 50 g = 500 g 干米 | 首页 `#rice-per-person` 表格与 per-person 页 uramaki 50 g |
| 换算 | 熟饭 ≈ 干米 × 2.4（100 g ≈ 240 g） | 首页 assumptions 与 per-person 页 2.4× 说明 |
| 每 100 g 干米调味 | 120 ml 水 / 20 ml 醋 / 12 g 糖 / 3 g 盐 | 首页计算器 assumptions 文案；4 人指南的 seasoning ratio |

---

## 4. 描述性锚文本清单

| 目标 URL | 采用锚文本 | 出现位置 |
| --- | --- | --- |
| `/how-much-sushi-rice-per-person` | `how much sushi rice per person guide` | 问答段第 1 条 note |
| `/sushi-rice-per-roll/` | `rice per roll for hosomaki, uramaki, temaki and nigiri` | 问答段第 2 条 note |
| `/sushi-party-planner/` | `sushi party planner for mixed rolls and guest counts` | 问答段第 3 条 note |

每条锚文本都描述目标页内容（份量指南 / 每卷克数 / 聚会计划），不使用「click here」「read more」这类空泛措辞。

---

## 5. 落地时的固定约束

- 页面仍然只有一个 `<h1>`：`Sushi rice calculator.`；新增段落标题用 `<h2>`，`#rice-quick-answers-title` 不能与既有 `#rice-reference-title` 重复。
- 计算器输入 → 结果 → 购物清单流程不变，不改动 `dist/calculator.js`、`dist/app.js`、`dist/style.css`。
- 本次改动只落在 `dist/index.html` 与 `dist/sitemap.xml` 中首页条目的 `lastmod`；其它页面文件不动。
- 若把该问答段做成 `<details>` 折叠式 FAQ，需同步 `FAQPage` JSON-LD（`SEO.md` 要求 schema 文本与可见文本完全一致）；上面的 `<ul>` 版本不进入 FAQ schema，因此无需改 JSON-LD。
- 可见文案保持英文；品牌名 “How to make sushi” 不变。
