'use strict';
function initTheme() {
  const button = document.querySelector('#theme-toggle');
  let dark = readStore('theme', 'light') === 'dark';
  const apply = () => {
    document.body.classList.toggle('dark', dark);
    button.setAttribute('aria-pressed', String(dark));
    button.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
  };
  if (!button) return;
  button.addEventListener('click', () => { dark = !dark; apply(); saveStore('theme', dark ? 'dark' : 'light'); });
  apply();
}
initTheme();
initCatalog();
initModal();
initValidation();
updateCart();
const message = document.querySelector('.js-message');
if (message) message.textContent = 'JavaScript подключён. Поиск, корзина и оформление работают без сборки.';
const output = document.querySelector('.product-output');
if (output) output.textContent = createProductSummary(product);
const statistics = document.querySelector('#statistics');
if (statistics) statistics.textContent = `Товаров: ${products.length}. В наличии: ${countAvailableProducts(products)}. Средняя базовая цена: ${formatPrice(calculateAveragePrice(products))}.`;
// Examples of the constructs covered in practical classes 15–16.
let discountValue = calculateDiscount(product.price, product.discountPercent);
const titles = getProductTitles(products);
for (let index = 0; index < Math.min(3, titles.length); index += 1) console.log(index + 1, titles[index]);
console.log('Тип цены:', typeof product.price, 'Тип наличия:', typeof product.isAvailable, 'Скидка:', discountValue);
console.table(getPreparedProducts(products));
// Keep simultaneously opened shop tabs consistent with saved cart changes.
window.addEventListener('storage', event => {
  if (event.key === null || event.key?.startsWith('kr4-')) location.reload();
});
