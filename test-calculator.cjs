'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const calc = require('./dist/calculator.js');
const root = __dirname;
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('dist/index.html');
const app = read('dist/app.js');
const css = read('dist/style.css');
let checks = 0;
function check(name, fn) {
  try {
    fn();
    checks += 1;
    console.log('ok ' + checks + ' - ' + name);
  } catch (error) {
    console.error('not ok - ' + name);
    throw error;
  }
}
function closeTo(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.001, 'expected ' + expected + ', got ' + actual);
}
check('default plan calculates rice, water, seasoning and nori', () => {
  const result = calc.calculate(calc.initial());
  assert.equal(result.rice, 500);
  assert.equal(result.water, 600);
  assert.equal(result.cooked, 1200);
  assert.equal(result.vinegar, 100);
  assert.equal(result.sugar, 60);
  assert.equal(result.salt, 15);
  assert.equal(result.nori, 8);
  assert.equal(result.pieces, 64);
  assert.equal(result.empty, false);
});
check('people mode honours meal size and appetite', () => {
  const result = calc.calculate({ mode: 'people', guests: 2, meal: 'side', appetite: 'light', buffer: false });
  assert.equal(result.rice, 120);
  assert.equal(result.water, 144);
  assert.equal(result.cooked, 288);
  assert.equal(result.vinegar, 24);
  closeTo(result.sugar, 14.4);
  closeTo(result.salt, 3.6);
  assert.equal(result.nori, 4);
});
check('mixed sushi mode sums dry rice, pieces and nori', () => {
  const quantities = { ...calc.initial().quantities, hosomaki: 2, uramaki: 0, temaki: 0, nigiri: 0, gunkan: 0 };
  const result = calc.calculate({ mode: 'mix', quantities });
  assert.equal(result.rice, 72);
  assert.equal(result.pieces, 12);
  assert.equal(result.nori, 1);
  assert.equal(result.water, 86);
  assert.equal(result.cooked, 173);
});
check('the buffer adds ten percent rice and nori', () => {
  const result = calc.calculate({ ...calc.initial(), buffer: true });
  assert.equal(result.rice, 550);
  assert.equal(result.nori, 9);
});
check('input normalisation clamps unsafe values and unknown options', () => {
  const state = calc.normalize({ mode: 'other', guests: 0, meal: 'other', appetite: 'other', buffer: 'yes', quantities: { hosomaki: 999, uramaki: -5 } });
  assert.equal(state.mode, 'people');
  assert.equal(state.guests, 1);
  assert.equal(state.meal, 'main');
  assert.equal(state.appetite, 'normal');
  assert.equal(state.buffer, true);
  assert.equal(state.quantities.hosomaki, 200);
  assert.equal(state.quantities.uramaki, 0);
  assert.equal(state.quantities.nigiri, 8);
});
check('an empty mixed plan is reported as empty', () => {
  const quantities = Object.fromEntries(calc.types.map(type => [type.id, 0]));
  const result = calc.calculate({ mode: 'mix', quantities });
  assert.equal(result.rice, 0);
  assert.equal(result.nori, 0);
  assert.equal(result.empty, true);
});
check('the funnel hooks expose start, result and shopping-list export events', () => {
  for (const event of ['calculator_start', 'calculator_result', 'shopping_list_export']) {
    assert.ok(html.includes(event), 'missing ' + event);
  }
  assert.ok(html.includes('window.sushiFunnelTrack = emit'));
  assert.ok(html.includes('noteStart'));
  assert.ok(html.includes('noteExport'));
  assert.ok(html.includes('if (fired.start) { return; }'));
  assert.ok(html.includes('if (fired.result || !fired.start) { return; }'));
  assert.ok(html.includes('if (now - lastExportAt < 700) { return; }'));
  assert.ok(html.includes('MutationObserver(checkResult)'));
  assert.ok(html.includes('beforeprint'));
  assert.ok(html.includes('calculatorTarget'));
  assert.ok(html.includes('insideChecklist'));
});
check('calculator start events are wired to calculator controls only', () => {
  assert.ok(html.includes('.shopping-item,.list-actions,#toast,.site-footer,#reset'));
  assert.ok(html.includes('.stepper,.tabs,.segmented,.mix-row'));
  assert.ok(html.includes('document.addEventListener'));
  assert.ok(html.includes('noteStart'));
});
check('shopping-list export records copy, download and print methods', () => {
  assert.ok(html.includes('exportMethod'));
  assert.ok(html.includes('shopping_list_export'));
  assert.ok(html.includes('method: method'));
  assert.ok(html.includes('copy'));
  assert.ok(html.includes('download'));
  assert.ok(html.includes('print'));
  assert.ok(html.includes('beforeprint'));
});
check('the app keeps the calculator, checklist and export flow wired', () => {
  assert.ok(app.includes('howsushi-rice-plan-v1'));
  for (const [id, name, unit] of [['rice', 'Dry sushi rice', 'g'], ['vinegar', 'Unseasoned rice vinegar', 'ml'], ['sugar', 'Sugar', 'g'], ['salt', 'Salt', 'g'], ['nori', 'Nori (whole sheets)', 'sheets']]) {
    assert.ok(app.includes(`id:'${id}',name:'${name}',value:r.${id},unit:'${unit}'`), 'missing shopping item ' + id);
  }
  assert.ok(app.includes('].filter(i=>i.value>0);'));
  assert.ok(app.includes('const r=calculate(state);'));
  assert.ok(app.includes('const list=items(r);'));
  assert.ok(app.includes(`$('shopping-items').innerHTML=list.length?list.map`));
  assert.ok(app.includes('data-item='));
  assert.ok(app.includes('checked.has(i.id)'));
  assert.ok(app.includes('list-progress'));
  assert.ok(app.includes(`$('copy').addEventListener('click'`));
  assert.ok(app.includes('navigator.clipboard.writeText(listText())'));
  assert.ok(app.includes(`$('download').addEventListener('click'`));
  assert.ok(app.includes('new Blob'));
  assert.ok(app.includes(`$('print').addEventListener('click',()=>window.print())`));
  assert.ok(app.includes('localStorage.setItem(storageKey,JSON.stringify({state,checked:[...checked]}))'));
  assert.ok(app.includes(`['guests',...types.map(t=>t.id)].forEach(id=>$(id).addEventListener('input'`));
  assert.ok(app.includes(`document.querySelectorAll('[data-step]').forEach(el=>el.addEventListener('click'`));
  assert.ok(app.includes(`$('shopping-items').addEventListener('change'`));
});
check('responsive breakpoints keep the calculator and new guide sections usable', () => {
  assert.ok(css.includes('@media (max-width:900px)'));
  assert.ok(css.includes('.calc-grid{grid-template-columns:minmax(0,1fr)}'));
  assert.ok(css.includes('@media (max-width:560px)'));
  assert.ok(css.includes('.stepper{width:100%;justify-content:space-between}'));
  assert.ok(css.includes('.list-actions button{flex:1 1 auto}'));
  assert.ok(css.includes('.shopping-item{flex-wrap:wrap}'));
  assert.ok(css.includes('.guide-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))'));
  assert.ok(css.includes('.table-wrap{overflow-x:auto'));
  assert.ok(css.includes('@media print'));
});
console.log('test-calculator: ' + checks + ' checks passed');
