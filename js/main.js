// ===================================
// Рендер популярных товаров на главной странице
// ===================================
document.addEventListener('DOMContentLoaded', () => {
  const popularGrid = document.getElementById('popular-grid');
  
  // Если мы на главной странице и данные загружены
  if (popularGrid && window.productsData) {
    // Берем первые 3 товара
    const popularProducts = window.productsData.slice(0, 3);

    popularProducts.forEach(product => {
      // Создаем карточку
      const card = document.createElement('article');
      card.classList.add('product-card');

      // Бейдж, если есть скидка
      let badgeHtml = '';
      if (product.discountPercent > 0) {
        badgeHtml = `<span class="product-card__badge">Скидка</span>`;
      }

      // Формируем HTML-структуру карточки
      card.innerHTML = `
        ${badgeHtml}
        <div class="product-card__image">
          <img src="${product.image}" alt="${product.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
        </div>
        <span class="product-card__category">${product.categoryName || product.category}</span>
        <h3 class="product-card__title">${product.title}</h3>
        <p class="product-card__description">${product.description}</p>
        <p class="product-card__price">Цена: ${product.price.toLocaleString('ru-RU')} руб.</p>
        <button class="button button--primary product-card__button" type="button" data-product="${product.title}">Заказать</button>
        <a class="button button--secondary product-card__button" href="product.html?id=${product.id}" aria-label="Подробнее о ${product.title}">Подробнее</a>
      `;

      // Добавляем карточку в сетку
      popularGrid.append(card);
    });

    // ВАЖНО: После добавления новых кнопок "Заказать", нужно заново 
    // навесить на них обработчик для открытия модального окна!
    const newOrderButtons = popularGrid.querySelectorAll('[data-product]');
    const orderDialog = document.getElementById('order-dialog');
    const selectedProductInput = document.getElementById('selected-product');

    newOrderButtons.forEach(button => {
      button.addEventListener('click', () => {
        const productName = button.dataset.product || 'Не указан';
        if (selectedProductInput) selectedProductInput.value = productName;
        if (orderDialog) orderDialog.showModal();
      });
    });
  }
});

// ===================================
// Модальное окно заявки
// ===================================
const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('[data-product]');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');

if (orderDialog && orderButtons.length) {
  // Открытие модалки по кнопке «Заказать»
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product || 'Не указан';
      if (selectedProductInput) {
        selectedProductInput.value = productName;
      }
      orderDialog.showModal();
    });
  });

  // Закрытие модалки
  if (closeDialogButton) {
    closeDialogButton.addEventListener('click', () => {
      orderDialog.close();
    });
  }

  // Закрытие по клику вне окна
  orderDialog.addEventListener('click', (event) => {
    if (event.target === orderDialog) {
      orderDialog.close();
    }
  });
}

// ===================================
// Обработка формы в модалке
// ===================================
const orderForm = document.getElementById('order-form');
const successMessage = document.getElementById('success-message');

if (orderForm) {
  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    // Сброс старых ошибок
    const formElements = Array.from(orderForm.elements);
    formElements.forEach((element) => {
      if (element.willValidate) {
        element.removeAttribute('aria-invalid');
      }
    });

    // Проверка валидности
    if (!orderForm.checkValidity()) {
      formElements.forEach((element) => {
        if (element.willValidate && !element.checkValidity()) {
          element.setAttribute('aria-invalid', 'true');
        }
      });
      orderForm.reportValidity();
      return;
    }

    // Успешная отправка
    // Сохраняем заявку в localStorage
    const orderData = {
      name: orderForm.elements.name?.value || '',
      email: orderForm.elements.email?.value || '',
      product: selectedProductInput?.value || '',
      date: new Date().toISOString(),
    };
    try {
      localStorage.setItem('lastOrder', JSON.stringify(orderData));
    } catch (e) {
      console.warn('localStorage недоступен', e);
    }

    if (successMessage) {
      successMessage.hidden = false;
    }
    orderForm.reset();
    if (orderDialog) {
      orderDialog.close();
    }
  });
}

// ===================================
// Обработка формы на странице order.html
// ===================================
const pageOrderForm = document.getElementById('order-form-page');
const pageSuccessMessage = document.getElementById('success-message-page');

if (pageOrderForm) {
  pageOrderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formElements = Array.from(pageOrderForm.elements);
    formElements.forEach((element) => {
      if (element.willValidate) {
        element.removeAttribute('aria-invalid');
      }
    });

    if (!pageOrderForm.checkValidity()) {
      formElements.forEach((element) => {
        if (element.willValidate && !element.checkValidity()) {
          element.setAttribute('aria-invalid', 'true');
        }
      });
      pageOrderForm.reportValidity();
      return;
    }

    if (pageSuccessMessage) {
      pageSuccessMessage.hidden = false;
    }
    pageOrderForm.reset();
  });
}



// ===================================
// Приветствие при повторном визите
// ===================================
const welcomeBanner = document.getElementById('welcome-banner');
const welcomeText = document.getElementById('welcome-text');
const welcomeClose = document.getElementById('welcome-close');

if (welcomeBanner && welcomeText) {
  try {
    const saved = localStorage.getItem('lastOrder');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.name) {
        welcomeText.textContent = `${data.name}, рады видеть вас снова! Хотите оставить новую заявку?`;
        welcomeBanner.hidden = false;
      }
    }
  } catch (e) {
    console.warn('Не удалось прочитать lastOrder', e);
  }

  if (welcomeClose) {
    welcomeClose.addEventListener('click', () => {
      welcomeBanner.hidden = true;
    });
  }
}

// ===================================
// Подстановка данных товара по URL-параметру ?id=N
// ===================================
const productDetail = document.querySelector('.product-detail');

if (productDetail && window.productsData) {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id')) || 1;
  
  // Ищем товар в нашем массиве из data.js
  const product = window.productsData.find(p => p.id === id);

  if (product) {
    // Меняем title страницы
    document.title = `${product.title} — Учебный интернет-магазин`;

    // Меняем фото
    const img = productDetail.querySelector('.product-detail__image img');
    if (img) {
      img.src = product.image;
      img.alt = product.title;
    }

    // Меняем заголовок
    const h1 = productDetail.querySelector('h1');
    if (h1) h1.textContent = product.title;

    // Меняем цену
    const price = productDetail.querySelector('.product-detail__price');
    if (price) price.textContent = `Цена: ${product.price.toLocaleString('ru-RU')} руб.`;

    // Меняем категорию в таблице
    // (Ищем ячейку по ID, который мы добавили в HTML, или по индексу)
    const categoryCell = document.getElementById('product-category') || document.querySelector('.product-table tbody tr:first-child td:last-child');
    if (categoryCell) categoryCell.textContent = product.categoryName || product.category;

    // Меняем цену в таблице
    const priceCell = document.querySelector('.product-table tbody tr:nth-child(2) td:last-child');
    if (priceCell) priceCell.textContent = `${product.price.toLocaleString('ru-RU')} руб.`;

    // Меняем data-product у кнопки «Заказать»
    const orderBtn = productDetail.querySelector('[data-product]');
    if (orderBtn) orderBtn.dataset.product = product.title;

    // Показываем блок после подстановки
    productDetail.classList.add('is-loaded');
  }
}

// ===================================
// ПЗ №15: Базовые функции и безопасный вывод
// ===================================
console.log('Файл main.js подключён');

// Функция форматирования цены
function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

// Функция расчета размера скидки
function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

// Функция расчета итоговой цены
function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

// Функция определения статуса товара
function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

// Функция создания краткого описания
function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)}. Статус: ${status}.`;
}

// ===================================
// ПЗ №16: Функции обработки массива товаров
// ===================================

// 1. Получение названий товаров
function getProductTitles(products) {
  return products.map((product) => product.title);
}

// 2. Получение товаров в наличии
function getAvailableProducts(products) {
  return products.filter((product) => product.isAvailable);
}

// 3. Поиск по названию
function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery === '') {
    return products;
  }
  return products.filter((product) => {
    return product.title.toLowerCase().includes(normalizedQuery);
  });
}

// 4. Фильтрация по категории
function filterProductsByCategory(products, category) {
  if (category === 'all') {
    return products;
  }
  return products.filter((product) => {
    return product.category === category;
  });
}

// 5. Сортировка по цене
function sortProductsByPrice(products, direction = 'asc') {
  const productsCopy = [...products];
  if (direction === 'desc') {
    return productsCopy.sort((a, b) => b.price - a.price);
  }
  return productsCopy.sort((a, b) => a.price - b.price);
}

// 6. Поиск по ID
function findProductById(products, id) {
  return products.find((product) => product.id === id);
}

// 7. Расчёт общей стоимости
function calculateTotalPrice(products) {
  return products.reduce((sum, product) => {
    return sum + product.price;
  }, 0);
}

// 8. Подсчёт товаров в наличии
function countAvailableProducts(products) {
  return products.filter((product) => product.isAvailable).length;
}

// 9. Расчёт средней цены
function calculateAveragePrice(products) {
  if (products.length === 0) {
    return 0;
  }
  const totalPrice = calculateTotalPrice(products);
  return Math.round(totalPrice / products.length);
}

// 10. Комбинированная функция
function getPreparedProducts(products, query, category, sortDirection) {
  let result = [...products];
  result = searchProducts(result, query);
  result = filterProductsByCategory(result, category);
  result = sortProductsByPrice(result, sortDirection);
  return result;
}

// ===================================
// ПЗ №16: Проверка в консоли и вывод на страницу
// ===================================
// Проверяем, есть ли массив на странице (он есть только там, где подключён data.js)
if (typeof window.productsData !== 'undefined') {
  console.log('--- ПЗ №16: Проверка функций ---');
  console.log('Названия товаров:', getProductTitles(window.productsData));
  console.table('Товары в наличии:', getAvailableProducts(window.productsData));
  console.table('Поиск "ко":', searchProducts(window.productsData, 'ко'));
  console.table('Категория "kitchen":', filterProductsByCategory(window.productsData, 'kitchen'));
  console.table('Сортировка по возрастанию:', sortProductsByPrice(window.productsData, 'asc'));
  console.log('Поиск по ID 3:', findProductById(window.productsData, 3));
  console.log('Общая стоимость:', calculateTotalPrice(window.productsData));
  console.log('В наличии:', countAvailableProducts(window.productsData));
  console.log('Средняя цена:', calculateAveragePrice(window.productsData));

  const messageElement = document.querySelector('.js-message');
  const productOutputElement = document.querySelector('.product-output');

  if (messageElement) {
    messageElement.textContent = 'Массив товаров и функции обработки данных подключены.';
  }

  if (productOutputElement) {
    productOutputElement.textContent = [
      `Всего товаров: ${window.productsData.length}`,
      `Товаров в наличии: ${countAvailableProducts(window.productsData)}`,
      `Средняя цена: ${calculateAveragePrice(window.productsData)} руб.`,
      `Результатов поиска "ко": ${searchProducts(window.productsData, 'ко').length}`
    ].join('\n');
  }
} else {
  console.log('ℹ️ Массив товаров (window.productsData) не найден на этой странице. Статистика ПЗ №16 пропущена.');
}

// ===================================
// Рендер популярных товаров на главной
// ===================================
document.addEventListener('DOMContentLoaded', () => {
  const popularGrid = document.getElementById('popular-grid');
  
  // Если контейнер не найден (мы не на главной), просто выходим
  if (!popularGrid) return;

  // Если данные из data.js по какой-то причине не загрузились, выводим ошибку
  if (!window.productsData) {
    console.error('Ошибка: массив productsData не найден. Проверьте, подключен ли data.js!');
    return;
  }

  // Берем первые 3 товара
  const popularProducts = window.productsData.slice(0, 3);

  // Очищаем контейнер на всякий случай
  popularGrid.textContent = '';

  popularProducts.forEach(product => {
    const card = document.createElement('article');
    card.classList.add('product-card');

    // Бейдж скидки
    let badgeHtml = '';
    if (product.discountPercent > 0) {
      badgeHtml = `<span class="product-card__badge">Скидка</span>`;
    }

    // Собираем HTML карточки (безопасно, так как данные из нашего массива)
    card.innerHTML = `
      ${badgeHtml}
      <div class="product-card__image">
        <img src="${product.image}" alt="${product.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
      </div>
      <span class="product-card__category">${product.categoryName || product.category}</span>
      <h3 class="product-card__title">${product.title}</h3>
      <p class="product-card__description">${product.description}</p>
      <p class="product-card__price">Цена: ${product.price.toLocaleString('ru-RU')} руб.</p>
      <button class="button button--primary product-card__button" type="button" data-product="${product.title}">Заказать</button>
      <a class="button button--secondary product-card__button" href="product.html?id=${product.id}" aria-label="Подробнее о ${product.title}">Подробнее</a>
    `;

    popularGrid.append(card);
  });

  // Привязываем событие клика к новым кнопкам "Заказать"
  const newOrderButtons = popularGrid.querySelectorAll('[data-product]');
  const orderDialog = document.getElementById('order-dialog');
  const selectedProductInput = document.getElementById('selected-product');

  newOrderButtons.forEach(button => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product || 'Не указан';
      if (selectedProductInput) selectedProductInput.value = productName;
      if (orderDialog) orderDialog.showModal();
    });
  });
});