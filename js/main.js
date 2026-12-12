'use strict';

function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', maximumFractionDigits: 2
  }).format(price);
}

function calculateDiscount(price, discountPercent) {
  return Math.round(price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
  return Math.round((price - calculateDiscount(price, discountPercent)) * 100) / 100;
}

function getProductStatus(product) {
  return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)}. Статус: ${status}.`;
}

let discountValue = calculateDiscount(product.price, product.discountPercent);
const productSummary = createProductSummary(product);
console.log('Файл main.js подключён');
console.table(product);
console.log('Тип цены:', typeof product.price, 'Тип наличия:', typeof product.isAvailable);
console.log('Скидка:', discountValue, 'Итог:', calculateFinalPrice(product.price, product.discountPercent));
console.log(productSummary);

const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');
if (messageElement) messageElement.textContent = 'JavaScript подключён. Данные и функции работают.';
if (productOutputElement) productOutputElement.textContent = productSummary;
