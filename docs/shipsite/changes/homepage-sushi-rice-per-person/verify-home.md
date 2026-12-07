# 首页验收记录：SEO 文案、单一 h1、360 px 预览与改动边界

- 任务：`task_94984e0f9fd74f59bff3`（验收首页 SEO 文案、单一 h1、360 px 预览与改动边界）
- 验收对象：首页 `dist/index.html`、首页在 `dist/sitemap.xml` 中的条目
- 基准提交：`bdda9835f4f877f8ee3fa389202703d7be3cc432`
- 文案来源：`docs/shipsite/changes/homepage-sushi-rice-per-person/copy-deck.md`（数字口径）与 `SEO.md`（canonical、sitemap、验证命令约定）
- 本次写入边界：`docs/shipsite/changes/**/verify-home.md`。本轮**未修改** `dist/index.html`、`dist/sitemap.xml`、`dist/calculator.js`、`dist/style.css`、`dist/app.js` 及任何其它页面文件。

## 0. 证据基础（先读）

本轮验收在**不执行代码**的环境中完成，只能读取仓库快照文本。因此本文严格区分两类结论：

| 类别 | 判定方式 | 本文表述 |
| --- | --- | --- |
| 源码级可判定项 | 逐字比对快照中的 HTML/XML/CSS/JS 文本 | 「静态通过」，并附原文片段 |
| 需真实执行项 | `node test-seo.cjs`、`node test-calculator.cjs`、`node preview.cjs` + 浏览器 360 px 检查 | 「待执行」，只写命令与判定标准 |

本文**不声称**上述测试、预览或构建已经运行或通过；实际结果由 DevLoop 运行时与 `.github/workflows/shipsite-check.yml` 记录。

## 1. 检查清单总览

| # | 检查项 | 命令 / 方式 | 本轮状态 | 证据位置 |
| --- | --- | --- | --- | --- |
| 1 | SEO 断言 | `node test-seo.cjs` | 待执行（前置条件已静态核对，见 §2–§5） | §2–§5 |
| 2 | 计算器断言 | `node test-calculator.cjs` | 待执行（前置条件已静态核对，见 §6） | §6 |
| 3 | 单一 h1 | `test-seo.cjs` 内 `<h1[ >]` 计数 + 静态复核 | 静态通过 | §2 |
| 4 | title/description 覆盖意图词、≥2 个克数 | 静态复核 + `test-seo.cjs` 长度阈值 | 静态通过 | §3 |
| 5 | 问答段数字、×2.4、三个锚文本 | 静态复核 | 静态通过 | §4、§5 |
| 6 | 360 px 无横向溢出、无控制台报错、计算器流程可用 | `node preview.cjs` + DevTools 360×640 | 待执行（静态风险分析见 §7） | §7 |
| 7 | 改动范围仅 `dist/index.html` + `dist/sitemap.xml` 首页 `lastmod` | `git diff` 白名单核验 | 待执行（命令见 §8） | §8 |

## 2. 单一 h1（静态通过）

`dist/index.html` 全文只出现一处 `<h1 …>` 开始标签，且 `test-seo.cjs` 的正则 `/<h1[ >]/g` 不会匹配闭合标签 `</h1>`：

```html
<h1>Sushi rice calculator<span>.</span></h1>
```

- 新增的快速问答段使用 `<h2 id="rice-quick-answers-title">`，未引入第二个 h1。
- 既有分节标题同样为 `<h2>`（`#rice-reference-title`、guide 的 `h2`、FAQ 的 `h2`）。
- `test-seo.cjs` 同时断言 `<h1>Sushi rice calculator` 字面存在，与上文一致。

## 3. title 与 meta description（静态通过）

### 3.1 title

```html
<title>How Much Sushi Rice Per Person? How to Make Sushi Calculator</title>
```

- 字符长度 **60**（含空格），满足 `test-seo.cjs` 的 `title.length < 65`。
- 覆盖 `how much sushi rice per person`（前置）+ `how to make sushi`（大小写不敏感匹配）。

### 3.2 meta description

```html
<meta name="description" content="How to make sushi rice and how much sushi rice per person: 125 g dry ≈ 300 g cooked per main-meal serving, 75 g ≈ 180 g with sides. Free sushi rice calculator.">
```

- 字符长度 **159**（含空格），落在 `test-seo.cjs` 要求的 `100 ≤ length ≤ 165`。
- 意图词：`how to make sushi`、`how much sushi rice per person`、`sushi rice calculator`（以 “Free sushi rice calculator.” 收尾）三者齐备。
- 具体克数：**125 g / 300 g / 75 g / 180 g**，共 4 个，满足「至少两个」的要求，且都是干米→熟饭的成对数字（提高点击率的具体量）。
- 无 `noindex`/`nofollow`，与 `test-seo.cjs` 的 `!/noindex|nofollow|codex-preview/` 断言一致。

## 4. 快速问答段数字核验（静态通过）

段落位置：`<section id="calculator" class="workspace">` 之后、`#rice-per-person` 之前，`<section id="rice-quick-answers" class="rice-reference" aria-labelledby="rice-quick-answers-title">`。

| 要求 | 页面原文（`dist/index.html`） | 来源一致性 |
| --- | --- | --- |
| 每人主餐 125 g 干米 ≈ 300 g 熟饭 | `Main meal: 125 g dry rice per person makes about 300 g cooked rice.` | `#rice-per-person` 同值；`calculate()` 的 `perPerson = 125`（main × normal） |
| 每人配菜 75 g ≈ 180 g | `With side dishes: 75 g dry rice per person makes about 180 g cooked rice.` | `calculate()` 中 `meal==='side' ? 75 : 125`；`cooked = round(rice*2.4)` → 75×2.4 = 180 |
| 2 人 250 g / 600 g | `2 people: 250 g dry rice makes about 600 g cooked rice.` | 2 × 125 = 250；250 × 2.4 = 600 |
| 4 人 500 g / 1,200 g | `4 people: 500 g dry rice makes about 1,200 g cooked rice.` | 首页计算器默认值 4 人 → rice 500、cooked 1200（`test-calculator.cjs` 首条断言） |
| 10 卷细卷 360 g 干米 | `10 thin rolls (hosomaki): 10 × 36 g = 360 g dry rice.` | `calculator.js` 中 hosomaki `rice: 36`；`#rice-per-person` 表格 `36 g` |
| 10 卷反卷 500 g 干米 | `10 inside-out rolls (uramaki): 10 × 50 g = 500 g dry rice.` | `calculator.js` 中 uramaki `rice: 50`；表格 `50 g` |
| 熟饭 = 干米 × 2.4 | `Dry to cooked: cooked rice ≈ dry rice × 2.4, so 100 g dry rice ≈ 240 g cooked rice.` | `calculate()` 的 `cooked: Math.round(rice*2.4)`；assumptions 文案 `estimated yield is 240 g cooked rice` |
| 每 100 g 干米：120 ml 水 / 20 ml 醋 / 12 g 糖 / 3 g 盐 | `Per 100 g dry rice: 120 ml water, 20 ml rice vinegar, 12 g sugar and 3 g salt.` | `calculate()` 的 `water=rice*1.2`、`vinegar=rice*0.2`、`sugar=rice*0.12`、`salt=rice*0.03` |

结论：8 条量化信息全部命中验收要求，且与 `dist/calculator.js` 的实现比例、`#rice-per-person` 表格一一对应，未引入站外新数字。

## 5. 三个描述性锚文本（静态通过）

快速问答段末尾三个 `.reference-note` 段落各含一条描述性锚文本：

| 目标 URL | 锚文本 | 原文片段 |
| --- | --- | --- |
| `/how-much-sushi-rice-per-person` | `how much sushi rice per person guide` | `<a href="/how-much-sushi-rice-per-person">how much sushi rice per person guide</a>` |
| `/sushi-rice-per-roll/` | `rice per roll for hosomaki, uramaki, temaki and nigiri` | `<a href="/sushi-rice-per-roll/">rice per roll for hosomaki, uramaki, temaki and nigiri</a>` |
| `/sushi-party-planner/` | `sushi party planner for mixed rolls and guest counts` | `<a href="/sushi-party-planner/">sushi party planner for mixed rolls and guest counts</a>` |

- 三条锚文本都描述目标页内容，未使用 “click here / read more”。
- 同段另有一条站内锚 `<a href="#calculator">sushi rice calculator</a>`，`id="calculator"` 存在，满足 `test-seo.cjs` 的 `href="#…"` → `id="…"` 断言。
- `test-seo.cjs` 的站内链接存在性检查（`fs.existsSync('dist/' + href)`）会解析 `/how-much-sushi-rice-per-person`、`/sushi-rice-per-roll/`、`/sushi-party-planner/`；这三个目录文件不在本轮可读快照内，其存在性由运行时的 `test-seo.cjs` 结果确认。

## 6. 计算器输入 → 结果 → 购物清单（静态前置条件通过，实跑待执行）

页面上流程链路所需节点齐备：

| 环节 | 节点 | 说明 |
| --- | --- | --- |
| 输入 | `#guests`（`min=1 max=100 value=4`）、`input[name=meal]`、`data-appetite` 分段按钮、`#buffer`、`#mix-rows` | 与 `normalize()` 的字段名一致 |
| 结果 | `#rice-value`(500)、`#cooked-value`(“approximately 1,200 g”)、`#water-value`(600)、`#vinegar-value`(100)、`#sugar-value`(60)、`#salt-value`(15)、`#result-context` | 与 `calculate(initial())` 返回的 `{rice:500, water:600, cooked:1200, vinegar:100, sugar:60, salt:15, nori:8, pieces:64, perPerson:125}` 一致 |
| 购物清单 | `#shopping-items`、`#list-progress`（`0 / 5 ready`）、`#copy`/`#download`/`#print` | 5 项 = 米、醋、糖、盐、海苔，与进度分母 5 自洽 |

`dist/calculator.js` 本轮未被改动，其导出 `{types, initial, normalize, calculate}` 与 `test-calculator.cjs` 的 `require('./dist/calculator.js')` 用法匹配（含 `appetite` 0.8/1/1.2 系数、`buffer` 1.1、`mode:'mix'` 求和、nori 向上取整、盐/糖一位小数）。

⚠️ 未覆盖风险：页面 `defer` 加载 `calculator.js` 与 `app.js`，而 `dist/app.js` 不在本轮可读文件集中，因此 DOM 接线、localStorage、复制/下载/打印行为无法静态核验，只能由 §7 的预览检查确认。

## 7. 360 px 视口预览（待执行；以下为静态风险分析）

执行方式：

```sh
node preview.cjs        # 监听 http://127.0.0.1:4173
# 浏览器 DevTools → 设备工具栏 → 360 × 640（DPR 3）
```

判定标准（三条全满足才算通过）：

1. `document.documentElement.scrollWidth === document.documentElement.clientWidth`（无横向滚动条、无内容右溢）。
2. Console 面板无 error（允许字体 403/网络受限以外的既有噪声需在记录中注明具体文本）。
3. 交互流程：`#guests` 4 → 2 时 `#rice-value` 500 → 250、`#cooked-value` 变 “approximately 600 g”；`#buffer` 勾选后数值上浮 10%；切到 Mix & match 调整卷数后 `#mix-summary` 更新；购物清单勾选后 `#list-progress` 从 `0 / 5` 递增。

静态风险分析（`dist/style.css`，本轮未改动）：

- `@media(max-width:620px)` 将 `.workspace, .shopping-section, .guide` 改为 `grid-template-columns:1fr`，`main` 左右 padding 20 px → 内容宽 320 px。
- 参考表格被 `.table-scroll{overflow-x:auto}` 包裹，`th/td` 在 ≤620 px 降为 `padding:10px 8px; font-size:11px`，不会撑破视口。
- 新增问答段只含 `<p>`、`<ul>/<li>` 与行内 `<a>`，最长的连续串是 “hosomaki”“uramaki” 等单词级 token，可在 320 px 内换行；`<ul>` 沿用浏览器默认 `padding-inline-start`（约 40 px），260–280 px 文本宽仍有余量。
- 窄屏已隐藏次要导航：`nav>a:not(.active){display:none}`（≤620 px）、`nav{max-width:74px; text-align:right}`（≤400 px）、`.brand{font-size:21px}`（≤400 px），`.rice-art` 在窄屏转为 `position:absolute; width:83px` 不参与布局宽度。
- 结论：静态未发现新增段落有横向溢出源；但「无控制台报错」和真实渲染只能由上述浏览器检查给出。

## 8. 改动边界核验（命令已给出，结果由运行时/CI 记录）

```sh
# 1) 全部改动文件白名单：只允许 dist/index.html、dist/sitemap.xml 与本目录 docs/shipsite/changes/**
git diff --name-only bdda9835f4f877f8ee3fa389202703d7be3cc432..HEAD

# 2) 实现文件必须无差异（空输出即通过）
git diff --stat bdda9835f4f877f8ee3fa389202703d7be3cc432..HEAD -- dist/calculator.js dist/app.js dist/style.css

# 3) 其它页面必须无差异（空输出即通过）
git diff --name-only bdda9835f4f877f8ee3fa389202703d7be3cc432..HEAD -- 'dist/**' ':!dist/index.html' ':!dist/sitemap.xml'

# 4) sitemap 只允许首页条目 lastmod 变化
git diff bdda9835f4f877f8ee3fa389202703d7be3cc432..HEAD -- dist/sitemap.xml
```

当前快照中的 `dist/sitemap.xml` 状态（静态读取）：

| 条目 | lastmod |
| --- | --- |
| `https://howtogetsushi.com/` | `2026-12-08`（本次首页内容变更的构建日期） |
| `https://howtogetsushi.com/how-much-sushi-rice-per-person` | `2026-12-06` |
| `https://howtogetsushi.com/guides/how-much-sushi-rice-for-4-people/` | `2026-12-07` |

- 三条 `lastmod` 均为合法 `YYYY-MM-DD`，URL 无重复且含首页，满足 `test-seo.cjs` 的 sitemap 段断言；非首页两条日期早于首页，符合「只更新首页 lastmod」的意图（逐字节对比仍需 §8 命令 4 的 diff 输出确认）。
- 本轮自身的提交只新增 `docs/shipsite/changes/homepage-sushi-rice-per-person/verify-home.md`。

## 9. 结论

| 验收项 | 结论 |
| --- | --- |
| `test-seo.cjs` / `test-calculator.cjs` 通过 + 证据入档 | 前置条件静态核验通过（§2–§6）；**执行结果待运行时记录**，本文不代填 |
| 单一 h1、问答段数字、×2.4、三个描述性锚文本 | 静态通过（§2、§4、§5） |
| 360 px 无横向溢出、无控制台报错、计算器流程可用 | 静态风险分析未见溢出源；**执行结果待浏览器检查记录**（§7） |
| 提交范围仅 `dist/index.html` + `dist/sitemap.xml` 首页 `lastmod` | 核验命令已就位（§8）；**diff 结果待运行时记录** |
| 验收文档写入指定路径 | 通过（本文件） |

未发现需要在 `dist/index.html` 中修改的缺陷，因此本轮**未改动任何实现文件**。

## 10. 观察项（不阻塞验收，不在本轮修改）

1. 页面上出现两个文本相同的 `<h2>How much sushi rice per person?</h2>`（`#rice-quick-answers-title` 与 `#rice-reference-title`）。id 唯一、h1 唯一，不影响任何验收项；若后续想降低重复，可把其中一个改为“Sushi rice portion guide by guest count”。
2. 快速问答段使用 `<ul>`，站内 `style.css` 未定义 `ul` 规则，依赖浏览器默认缩进；如需与 `.reference-note` 更一致，可改用 `<p>` 行（文案不变）。这属于样式层面微调，会触及 `dist/style.css`，不在本变更的允许范围内。
3. 搜索表现（1218 展示 / 15 点击 / CTR ≈ 1.2%、目标查询位列第 7–9 名）属于 Google 侧数据，本次文案改动后需重新采集 28 天窗口数据才能评估，不能由仓库内检查证明。
4. `README.md` 与 `SEO.md` 的验证命令描述（`node test-calculator.cjs`、`node test-seo.cjs`）与 `package.json` 的 `npm test` 一致，无需改动。

## 11. 复现命令汇总

```sh
node test-seo.cjs
node test-calculator.cjs
node preview.cjs   # 另开浏览器：360 × 640，检查 scrollWidth、Console、计算器流程
```
