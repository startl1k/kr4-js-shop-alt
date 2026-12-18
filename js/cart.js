'use strict';
// Shared DOM and storage helpers. Stored values are never treated as HTML.
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem('kr4-' + key)) ?? fallback; }
  catch { return fallback; }
}
let storageWarningShown = false;
function saveStore(key, value) {
  try { localStorage.setItem('kr4-' + key, JSON.stringify(value)); }
  catch {
    if (!storageWarningShown) {
      storageWarningShown = true;
      setTimeout(() => notify('Сохранение в браузере недоступно. Изменения действуют до перезагрузки страницы.'), 0);
    }
  }
}
let noticeTimer;
function notify(text) {
  const notice = document.querySelector('#notice');
  if (!notice) return;
  notice.textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 4500);
}
function action(text, handler, className) {
  const button = element('button', text, className);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}
function link(text, href, className) {
  const node = element('a', text, className);
  node.href = href;
  return node;
}
function productImage(item) {
  const image = element('img');
  image.src = 'images/' + item.image;
  image.alt = item.title;
  image.width = 500;
  image.height = 400;
  image.loading = 'lazy';
  return image;
}
const storedCart = readStore('cart', []);
// Normalize untrusted storage: only known, available IDs and integer quantities.
let cart = [];
if (Array.isArray(storedCart)) {
  for (const row of storedCart) {
    if (!row || !Number.isInteger(row.id) || !Number.isInteger(row.quantity) || row.quantity < 1) continue;
    const item = findProductById(products, row.id);
    if (!item?.isAvailable || cart.some(entry => entry.id === row.id)) continue;
    cart.push({id: item.id, quantity: Math.min(row.quantity, 99)});
  }
}
let promoActive = readStore('promo', false) === true;
function cartTotals() {
  const subtotal = cart.reduce((sum, row) => {
    const item = findProductById(products, row.id);
    return sum + calculateFinalPrice(item.price, item.discountPercent) * row.quantity;
  }, 0);
  const discount = promoActive ? calculateDiscount(subtotal, 10) : 0;
  return {subtotal, discount, total: Math.round((subtotal - discount) * 100) / 100};
}
function updateCart() {
  saveStore('cart', cart);
  document.querySelectorAll('[data-cart-count]').forEach(node => {
    node.textContent = cart.reduce((sum, row) => sum + row.quantity, 0);
  });
  renderCart();
  renderOrderSummary();
}
function addToCart(id) {
  const item = findProductById(products, id);
  if (!item?.isAvailable) return;
  const row = cart.find(entry => entry.id === item.id);
  if (row?.quantity === 99) { notify('Можно добавить не более 99 экземпляров товара.'); return; }
  if (row) row.quantity += 1;
  else cart.push({id:item.id, quantity:1});
  updateCart();
  notify(item.title + ' — добавлено в корзину');
}
function summaryLine(label, value) {
  const row = element('div', undefined, 'total-line');
  row.append(element('span', label), element('strong', value));
  return row;
}
function totalsPanel(checkout = false) {
  const panel = element('section', undefined, 'panel');
  const totals = cartTotals();
  panel.append(element('h2', 'Ваш заказ'), summaryLine('Товары со скидками', formatPrice(totals.subtotal)), summaryLine('Промокод', '−' + formatPrice(totals.discount)), summaryLine('Доставка (учебная)', 'Бесплатно'), summaryLine('Итого', formatPrice(totals.total)));
  if (!checkout) {
    const form = element('form', undefined, 'promo');
    const input = element('input');
    input.placeholder = 'Промокод';
    input.setAttribute('aria-label', 'Промокод');
    input.maxLength = 30;
    const button = element('button', 'Применить');
    button.type = 'submit';
    const hint = element('p', promoActive ? 'WELCOME10 применён: −10% дополнительно.' : 'Попробуйте WELCOME10 — скидка 10%.', 'muted');
    hint.setAttribute('role', 'status');
    form.append(input, button);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (input.value.trim().toUpperCase() !== 'WELCOME10') {
        hint.textContent = 'Промокод не найден. Используйте WELCOME10.';
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      promoActive = true;
      saveStore('promo', true);
      renderCart();
      notify('Промокод WELCOME10 применён');
    });
    panel.append(form, hint);
    if (promoActive) panel.append(action('Убрать промокод', () => { promoActive = false; saveStore('promo', false); renderCart(); }, 'text-button'));
    panel.append(link('Перейти к оформлению →', 'order.html', 'button'));
  }
  return panel;
}
function renderCart() {
  const target = document.querySelector('#cart-content');
  if (!target) return;
  target.replaceChildren();
  if (!cart.length) {
    const empty = element('section', undefined, 'empty');
    empty.append(element('h2', 'В корзине пока пусто'), element('p', 'Найдите вещь, которая вам пригодится.'), link('Перейти в каталог', 'catalog.html', 'button'));
    target.append(empty);
    return;
  }
  const layout = element('div', undefined, 'cart-layout');
  const list = element('div');
  for (const row of cart) {
    const item = findProductById(products, row.id);
    const article = element('article', undefined, 'cart-row');
    const content = element('div');
    const title = element('h2');
    title.append(link(item.title, 'product.html?id=' + item.id));
    content.append(title, element('span', formatPrice(calculateFinalPrice(item.price, item.discountPercent) * row.quantity), 'price'));
    const controls = element('div', undefined, 'quantity');
    const change = delta => {
      row.quantity = Math.max(1, Math.min(99, row.quantity + delta));
      updateCart();
      // Restore keyboard focus after rebuilding the list.
      document.querySelector(`[data-quantity-id="${row.id}"][data-delta="${delta}"]`)?.focus();
    };
    const minus = action('−', () => change(-1), 'quiet');
    minus.setAttribute('aria-label', 'Уменьшить количество: ' + item.title);
    minus.disabled = row.quantity === 1;
    const plus = action('+', () => change(1), 'quiet');
    plus.setAttribute('aria-label', 'Увеличить количество: ' + item.title);
    plus.disabled = row.quantity === 99;
    for (const [button, delta] of [[minus, -1], [plus, 1]]) {
      button.dataset.quantityId = row.id;
      button.dataset.delta = delta;
    }
    controls.append(minus, element('span', row.quantity + ' шт.'), plus, action('Удалить', () => {
      cart = cart.filter(entry => entry.id !== row.id);
      updateCart();
      notify(item.title + ' — удалено');
    }, 'text-button'));
    content.append(controls);
    article.append(productImage(item), content);
    list.append(article);
  }
  list.append(action('Очистить корзину', () => { cart = []; updateCart(); notify('Корзина очищена'); }, 'quiet'));
  layout.append(list, totalsPanel());
  target.append(layout);
}
function renderOrderSummary() {
  const target = document.querySelector('#order-summary');
  if (!target) return;
  target.replaceChildren();
  if (!cart.length) {
    target.append(element('h2', 'Корзина пуста'), element('p', 'Перед оформлением добавьте хотя бы один товар.'), link('Выбрать товары', 'catalog.html', 'button'));
    return;
  }
  for (const row of cart) {
    const item = findProductById(products, row.id);
    target.append(element('p', `${item.title} × ${row.quantity}`));
  }
  target.append(totalsPanel(true));
}
