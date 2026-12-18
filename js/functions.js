'use strict';
function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {style:'currency', currency:'RUB', maximumFractionDigits:2}).format(price);
}
function calculateDiscount(price, percent = 0) { return Math.round(price * percent) / 100; }
function calculateFinalPrice(price, percent = 0) { return Math.round((price - calculateDiscount(price, percent)) * 100) / 100; }
function getProductStatus(product) { return product.isAvailable ? 'В наличии' : 'Нет в наличии'; }
function createProductSummary(product) { return `${product.title}: ${formatPrice(calculateFinalPrice(product.price, product.discountPercent))}. Статус: ${getProductStatus(product)}.`; }
function getProductTitles(items) { return items.map(item => item.title); }
function getAvailableProducts(items) { return items.filter(item => item.isAvailable); }
function searchProducts(items, query) { return items.filter(item => item.title.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'))); }
function filterProductsByCategory(items, category) { return category === 'all' ? [...items] : items.filter(item => item.category === category); }
function sortProductsByPrice(items, direction = 'asc') { return [...items].sort((a,b) => (a.price - b.price) * (direction === 'desc' ? -1 : 1)); }
function findProductById(items, id) { return items.find(item => item.id === Number(id)); }
function calculateTotalPrice(items) { return items.reduce((sum,item) => sum + item.price, 0); }
function countAvailableProducts(items) { return getAvailableProducts(items).length; }
function calculateAveragePrice(items) { return items.length ? calculateTotalPrice(items) / items.length : 0; }
function getPreparedProducts(items, category = 'all', query = '') { return sortProductsByPrice(searchProducts(filterProductsByCategory(getAvailableProducts(items), category), query)); }
