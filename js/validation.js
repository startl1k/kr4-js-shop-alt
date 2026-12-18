'use strict';
function validateOrderField(field) {
  const value = field.value.trim();
  if (field.name === 'consent') return field.checked ? '' : 'Подтвердите, что понимаете учебный характер заявки.';
  if (!value) return 'Заполните это поле.';
  if (field.name === 'name' && (value.length < 2 || value.length > 80)) return 'Введите имя от 2 до 80 символов.';
  if (field.name === 'email' && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value.length > 160)) return 'Введите корректный email, например name@example.com.';
  if (field.name === 'phone') {
    const digits = value.replace(/\D/g, '');
    if (!/^[+\d\s()-]+$/.test(value) || !/^\d{10,15}$/.test(digits)) return 'Введите телефон: от 10 до 15 цифр. Разрешены +, пробелы, скобки и дефисы.';
  }
  if (field.name === 'address' && (value.length < 10 || value.length > 300)) return 'Укажите адрес от 10 до 300 символов.';
  return '';
}
function initValidation() {
  const form = document.querySelector('#order-form');
  if (!form) return;
  const message = document.querySelector('#form-message');
  const fields = [...form.querySelectorAll('input, textarea')];
  let attempted = false;
  function showError(field) {
    const error = validateOrderField(field);
    document.querySelector('#' + field.name + '-error').textContent = error;
    field.setAttribute('aria-invalid', String(Boolean(error)));
    return !error;
  }
  for (const field of fields) {
    field.addEventListener('blur', () => { if (attempted || field.value.trim()) showError(field); });
    field.addEventListener(field.type === 'checkbox' ? 'change' : 'input', () => {
      if (attempted) showError(field);
      message.textContent = '';
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    attempted = true;
    let firstInvalid = null;
    for (const field of fields) if (!showError(field) && !firstInvalid) firstInvalid = field;
    if (firstInvalid) {
      message.textContent = 'Проверьте выделенные поля. Заявка не оформлена.';
      firstInvalid.focus();
      return;
    }
    if (!cart.length) {
      message.textContent = 'Корзина пуста. Сначала добавьте товары из каталога.';
      message.focus();
      return;
    }
    const total = cartTotals().total;
    // No network request, no persistence of contact data.
    message.textContent = `${form.elements.namedItem('name').value.trim()}, учебный заказ оформлен! Сумма: ${formatPrice(total)}. Данные никуда не отправлены. Оплата не требуется.`;
    cart = [];
    promoActive = false;
    saveStore('promo', false);
    updateCart();
    form.reset();
    attempted = false;
    for (const field of fields) field.removeAttribute('aria-invalid');
    message.focus();
  });
}
