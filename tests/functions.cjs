const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const context = vm.createContext({Intl});
for (const name of ['data', 'functions', 'validation']) vm.runInContext(fs.readFileSync(path.join(root,'js',name+'.js'),'utf8'), context);
const evaluate = expression => vm.runInContext(expression, context);
for (const [expression, expected] of [
 ['products.length',12],['calculateDiscount(2490,10)',249],['calculateFinalPrice(2490,10)',2241],['calculateFinalPrice(19.99,10)',17.99],['calculateFinalPrice(100,100)',0],
 ['getProductStatus({isAvailable:false})','Нет в наличии'],['getProductTitles(products).length',12],['getAvailableProducts(products).length',11],
 ['searchProducts(products,"  ЛАМПА  ").length',2],['filterProductsByCategory(products,"decor").length',2],['findProductById(products,1).title','Настольная лампа'],
 ['findProductById(products,999)',undefined],['calculateTotalPrice([])',0],['calculateAveragePrice([])',0],['calculateAveragePrice([{price:10},{price:20}])',15],
 ['countAvailableProducts(products)',11],['getPreparedProducts(products,"light", "лампа").length',1],
 ['validateOrderField({name:"email",value:"bad@"})','Введите корректный email, например name@example.com.'],
 ['validateOrderField({name:"phone",value:"+7 (999) 123-45-67"})',''],['validateOrderField({name:"name",value:"  "})','Заполните это поле.']
]) assert.equal(evaluate(expression),expected,expression);
assert.equal(evaluate('sortProductsByPrice(products)[0].price'),590);
assert.equal(evaluate('products[0].id'),1,'sorting preserves source order');
assert.equal(evaluate('sortProductsByPrice(products,"desc")[0].price'),3190);
assert.ok(evaluate('createProductSummary({...product,title:"<img src=x>"}).includes("<img")'));
for (const file of fs.readdirSync(path.join(root,'js'))) {
 const source=fs.readFileSync(path.join(root,'js',file),'utf8');
 assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|\beval\s*\(|\balert\s*\(/.test(source),file+': safe DOM');
}
console.log('PASS 27 data, array, price, validation and safe DOM checks');
