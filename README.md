# ShopProject — КР №4: основы JavaScript

Учебный многостраничный магазин товаров для рабочего места. Продажи и оплата не выполняются; формы показывают результат локально и не передают данные на сервер.

## Страницы

- `index.html` — главная, популярные товары, блок вывода данных JavaScript;
- `catalog.html` — каталог с фильтрами по категории и цене и блоком вывода данных;
- `product.html` — настольная лампа, описание и таблица характеристик;
- `order.html` — оформление демонстрационной заявки;
- `contacts.html` — демонстрационные контакты и якорный раздел доставки.

## Запуск

Откройте `index.html` в браузере либо запустите любой статический HTTP-сервер из корня проекта. Сборка и серверная часть не нужны.

Публикация: [GitHub Pages](https://startl1k.github.io/kr4-js-shop-alt/).

## Структура

- `css/style.css` — переменные, базовые правила, интерфейс, компоненты, формы;
- `css/responsive.css` — адаптивная вёрстка (Mobile First, унаследовано из КР №3);
- `js/data.js` — объект товара и данные (загружается первым, `defer`);
- `js/modal.js` — модальное окно, локальная проверка форм и фильтрация каталога;
- `js/main.js` — функции работы с данными товара и безопасный вывод в DOM;
- `images/*.svg`, `images/lamp-*.png` — векторные иллюстрации и адаптивные изображения;
- `lighthouse/` — отчёты Lighthouse (унаследованы из КР №3);
- `tests/` — автоматические проверки сайта и функций.

Порядок подключения скриптов на страницах: `js/data.js` → `js/modal.js` → `js/main.js`, все с `defer`.

## Практическая работа 15: JavaScript-бasics

- Объект `product` в `js/data.js`: `id`, `title`, `category`, `price`, `discountPercent`, `rating`, `isAvailable`.
- Функции в `js/main.js`: `formatPrice`, `calculateDiscount`, `calculateFinalPrice`, `getProductStatus`, `createProductSummary`.
- Используются `const`/`let`, числа, строки, boolean, объект, `typeof`, `console.log`, `console.table`, функции с `return`.
- Пример: при `price = 2490` и `discountPercent = 10` итоговая цена `calculateFinalPrice(product)` равна `2241 ₽`.
- Вывод в DOM — только через `textContent` в блоки `.js-message` и `.product-output` на `index.html` и `catalog.html`; пользовательские строки не превращаются в исполняемую HTML-разметку (`innerHTML` не используется).

## Проверка

- `node tests/check.cjs` — проверка страниц, ресурсов, порядка скриптов и отсутствия `innerHTML`;
- `node tests/functions.cjs` — проверка функций цены, скидки, статуса и безопасного текстового вывода.

## Ветки

- `main` — стартовая копия проекта КР №3;
- `feature/js-basics` — практическая работа 15 (текущая).

## Автор

ФИО: Турмышев Иван  
Группа: ЭФБО-11-25
