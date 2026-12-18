'use strict';
const storedFavorites = readStore('favorites', []);
let favorites = Array.isArray(storedFavorites) ? [...new Set(storedFavorites.filter(id => Number.isInteger(id) && findProductById(products, id)))] : [];
function createProductCard(item) {
  const card = element('article', undefined, 'product-card');
  card.dataset.productId = item.id;
  const imageLink = link('', 'product.html?id=' + item.id, 'product-image');
  imageLink.append(productImage(item));
  const title = element('h3');
  title.append(link(item.title, 'product.html?id=' + item.id));
  const favorite = action(favorites.includes(item.id) ? '♥' : '♡', () => {
    favorites = favorites.includes(item.id) ? favorites.filter(id => id !== item.id) : [...favorites, item.id];
    saveStore('favorites', favorites);
    const active = favorites.includes(item.id);
    favorite.textContent = active ? '♥' : '♡';
    favorite.setAttribute('aria-pressed', String(active));
    if (document.querySelector('#favorites')?.checked) renderCatalog();
    notify(active ? 'Добавлено в избранное' : 'Удалено из избранного');
  }, 'favorite');
  favorite.setAttribute('aria-label', 'Избранное: ' + item.title);
  favorite.setAttribute('aria-pressed', String(favorites.includes(item.id)));
  card.append(imageLink, favorite);
  if (item.discountPercent) card.append(element('span', '−' + item.discountPercent + '%', 'badge'));
  card.append(element('p', categories[item.category] + ' · ★ ' + item.rating, 'card-category'), title, element('p', item.feature, 'card-description'), element('span', getProductStatus(item), 'availability'));
  const bottom = element('div', undefined, 'card-bottom');
  const prices = element('div');
  if (item.discountPercent) prices.append(element('del', formatPrice(item.price), 'old-price'));
  prices.append(element('span', formatPrice(calculateFinalPrice(item.price, item.discountPercent)), 'price'));
  const add = action(item.isAvailable ? 'В корзину' : 'Нет в наличии', () => addToCart(item.id));
  add.disabled = !item.isAvailable;
  bottom.append(prices, add);
  card.append(bottom);
  return card;
}
function renderCatalog() {
  const target = document.querySelector('#catalog-products');
  if (!target) return;
  const query = document.querySelector('#search').value;
  const category = document.querySelector('#category').value;
  let result = searchProducts(filterProductsByCategory(products, category), query);
  if (document.querySelector('#available').checked) result = getAvailableProducts(result);
  if (document.querySelector('#favorites').checked) result = result.filter(item => favorites.includes(item.id));
  const sort = document.querySelector('#sort').value;
  if (sort.startsWith('price')) {
    // Sort the displayed (discounted) prices without mutating source objects.
    const ordered = sortProductsByPrice(result.map(item => ({...item, price:calculateFinalPrice(item.price, item.discountPercent)})), sort.endsWith('desc') ? 'desc' : 'asc');
    result = ordered.map(item => findProductById(products, item.id));
  }
  if (sort.startsWith('title')) result = [...result].sort((a,b) => a.title.localeCompare(b.title, 'ru') * (sort.endsWith('desc') ? -1 : 1));
  target.replaceChildren(...result.map(createProductCard));
  document.querySelector('#results-count').textContent = `Найдено товаров: ${result.length} из ${products.length}`;
  document.querySelector('#catalog-empty').hidden = result.length !== 0;
}
function initCatalog() {
  const form = document.querySelector('#filters');
  if (form) {
    form.addEventListener('submit', event => event.preventDefault());
    document.querySelector('#search').addEventListener('input', renderCatalog);
    form.addEventListener('change', renderCatalog);
    form.addEventListener('reset', () => setTimeout(renderCatalog, 0));
    document.querySelector('#clear-filters').addEventListener('click', () => { form.reset(); document.querySelector('#search').focus(); });
    renderCatalog();
  }
  const featured = document.querySelector('[data-featured]');
  if (featured) featured.append(...products.slice(0,3).map(createProductCard));
  const detail = document.querySelector('#product-detail');
  if (!detail) return;
  const params = new URLSearchParams(location.search);
  const item = findProductById(products, params.has('id') ? params.get('id') : 1);
  const heading = document.querySelector('#product-title');
  if (!item) {
    heading.textContent = 'Товар не найден';
    detail.append(element('p', 'Возможно, ссылка устарела.'), link('Вернуться в каталог', 'catalog.html', 'button'));
    return;
  }
  heading.textContent = item.title;
  document.title = item.title + ' — ShopProject';
  const layout = element('div', undefined, 'detail-grid');
  const content = element('div');
  content.append(element('p', categories[item.category], 'eyebrow'), element('p', item.description, 'lead'), element('p', formatPrice(calculateFinalPrice(item.price, item.discountPercent)), 'price'), element('p', getProductStatus(item)));
  const table = element('table');
  const caption = element('caption', 'Характеристики');
  table.append(caption);
  for (const [label,value] of [['Особенности',item.feature],['Рейтинг',item.rating + ' / 5'],['Скидка',item.discountPercent + '%']]) {
    const row = element('tr');
    const th = element('th', label); th.scope = 'row';
    row.append(th, element('td', value)); table.append(row);
  }
  const add = action(item.isAvailable ? 'Добавить в корзину' : 'Нет в наличии', () => addToCart(item.id));
  add.disabled = !item.isAvailable;
  content.append(table, add);
  layout.append(productImage(item), content);
  detail.append(layout);
}
