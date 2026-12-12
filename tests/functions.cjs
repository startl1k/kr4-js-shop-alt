const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const nodes = { '.js-message': { textContent: '' }, '.product-output': { textContent: '' } };
const context = vm.createContext({ Intl, console: { log() {}, table() {} }, document: { querySelector: selector => nodes[selector] } });
const root = path.resolve(__dirname, '..');
vm.runInContext(fs.readFileSync(path.join(root, 'js/data.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'js/main.js'), 'utf8'), context);
for (const [expression, expected] of [
  ['calculateDiscount(2490, 10)', 249],
  ['calculateFinalPrice(2490, 10)', 2241],
  ['calculateFinalPrice(100, 0)', 100],
  ['calculateFinalPrice(100, 100)', 0],
  ['calculateFinalPrice(19.99, 10)', 17.99],
  ['getProductStatus({isAvailable:true})', 'В наличии'],
  ['getProductStatus({isAvailable:false})', 'Нет в наличии']
]) assert.equal(vm.runInContext(expression, context), expected, expression);
assert.match(nodes['.product-output'].textContent, /2\s?241/);
assert.ok(nodes['.js-message'].textContent.includes('подключён'));
const text = vm.runInContext('createProductSummary({...product, title:"<img src=x onerror=alert(1)>"})', context);
assert.ok(text.includes('<img'));
assert.ok(!fs.readFileSync(path.join(root, 'js/main.js'), 'utf8').includes('innerHTML'));
console.log('PASS price formatting, discounts, availability, summaries and textContent rendering');
