# Состояние выполнения практики 15

Актуальное описание изменений КР №4 (README скопирован из КР №3 и пока не обновлён).

Созданы `js/data.js` и `js/main.js`, существующая логика диалога/форм/фильтров перенесена в `js/modal.js`. Порядок defer-скриптов: data → modal → main. На главной и в каталоге есть `.js-message` и `.product-output`.

Пять функций: `formatPrice`, `calculateDiscount`, `calculateFinalPrice`, `getProductStatus`, `createProductSummary`. Объект товара содержит id/title/category/price/discountPercent/rating/isAvailable. Используются const/let, числа, boolean, строки, объект, typeof, console.log/table и функции с return. При цене 2490 и скидке 10% итог равен 2241 ₽.

Вывод в DOM — только через `textContent`: строки данных не превращаются в исполняемую HTML-разметку. Проверка: `node tests/check.cjs` и `node tests/functions.cjs` — пройдены.

Ветка: `feature/js-basics`. Практики 16–18, динамическая корзина и localStorage в объём практики 15 не включены.

Проект пока **не опубликован**. Создание новых GitHub-репозиториев заблокировано автоматическим режимом; ссылки и сведения о Lighthouse в унаследованном README относятся к проекту-основе КР №3, а не к этой копии.
