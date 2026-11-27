// js/catalog.js

// 1. Поиск элементов на странице
const productsContainer = document.querySelector('[data-products-container]');
const searchInput = document.querySelector('#catalog-search');
const categoryFilter = document.querySelector('#category-filter'); // Выпадающий список сверху
const sortSelect = document.querySelector('#sort-select');
const catalogCount = document.querySelector('.catalog-count');
const catalogEmpty = document.querySelector('.catalog-empty');

// Элементы боковой панели фильтров (слева)
const filtersForm = document.getElementById('filters-form');
const priceFrom = document.getElementById('price-from');
const priceTo = document.getElementById('price-to');
const categoryCheckboxes = document.querySelectorAll('input[name="category"]');

if (!productsContainer) {
  console.warn('Контейнер товаров не найден. Проверьте data-products-container.');
}

// 2. Состояние каталога
const catalogState = {
  query: '',
  category: 'all',
  sort: 'default',
  minPrice: 0,
  maxPrice: Infinity,
  checkedCategories: []
};

// 3. Функции подготовки данных
function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery === '') return products;
  return products.filter((product) => product.title.toLowerCase().includes(normalizedQuery));
}

function filterProductsByCategory(products, category, checkedCategories) {
  let result = products;
  if (checkedCategories.length > 0) {
    result = result.filter(p => checkedCategories.includes(p.category));
  }
  if (category !== 'all') {
    result = result.filter(p => p.category === category);
  }
  return result;
}

function filterProductsByPrice(products, min, max) {
  return products.filter(p => p.price >= min && p.price <= max);
}

function sortProducts(products, sortType) {
  const productsCopy = [...products];
  if (sortType === 'price-asc') return productsCopy.sort((a, b) => a.price - b.price);
  if (sortType === 'price-desc') return productsCopy.sort((a, b) => b.price - a.price);
  if (sortType === 'title-asc') return productsCopy.sort((a, b) => a.title.localeCompare(b.title));
  return productsCopy;
}

function getPreparedProducts(products, state) {
  let result = [...products];
  result = searchProducts(result, state.query);
  result = filterProductsByCategory(result, state.category, state.checkedCategories);
  result = filterProductsByPrice(result, state.minPrice, state.maxPrice);
  result = sortProducts(result, state.sort);
  return result;
}

// 4. Форматирование цены и создание карточки
function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card');

  if (product.discountPercent > 0) {
    const badge = document.createElement('span');
    badge.classList.add('product-card__badge');
    badge.textContent = 'Скидка';
    card.append(badge);
  }

  const image = document.createElement('img');
  image.classList.add('product-card__image');
  image.src = product.image || 'https://via.placeholder.com/300x200?text=No+Image';
  image.alt = product.title;
  card.append(image);

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  title.textContent = product.title;
  card.append(title);

  const description = document.createElement('p');
  description.classList.add('product-card__description');
  description.textContent = product.description || 'Краткое описание учебного товара.';
  card.append(description);

  const price = document.createElement('p');
  price.classList.add('product-card__price');
  price.textContent = `Цена: ${formatPrice(product.price)}`;
  card.append(price);

  const status = document.createElement('p');
  status.classList.add('product-card__status');
  status.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
  card.append(status);

  const button = document.createElement('button');
  button.classList.add('button', 'button--primary', 'product-card__button');
  button.type = 'button';
  button.textContent = 'В корзину';
  button.dataset.action = 'add-to-cart';
  button.dataset.productId = String(product.id);

  if (!product.isAvailable) {
    button.disabled = true;
    button.textContent = 'Недоступно';
  }
  card.append(button);
  
  const detailsLink = document.createElement('a');
  detailsLink.classList.add('button', 'button--secondary', 'product-card__button');
  detailsLink.href = `product.html?id=${product.id}`;
  detailsLink.textContent = 'Подробнее';
  card.append(detailsLink);

  return card;
}

// 5. Рендер и обновление
function renderProducts(productsToRender) {
  productsContainer.textContent = '';

  if (catalogCount) {
    catalogCount.textContent = `Найдено товаров: ${productsToRender.length}`;
  }

  if (catalogEmpty) {
    catalogEmpty.hidden = productsToRender.length > 0;
  }

  productsToRender.forEach((product) => {
    const card = createProductCard(product);
    productsContainer.append(card);
  });
}

function updateCatalog() {
  if (!window.productsData) return;
  const preparedProducts = getPreparedProducts(window.productsData, catalogState);
  renderProducts(preparedProducts);
}

// ==========================================
// 6. ОБРАБОТЧИКИ СОБЫТИЙ
// ==========================================

// --- Мгновенные фильтры (сверху) ---
if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    catalogState.query = event.target.value;
    updateCatalog();
  });
}

if (categoryFilter) {
  categoryFilter.addEventListener('change', (event) => {
    catalogState.category = event.target.value;
    updateCatalog();
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', (event) => {
    catalogState.sort = event.target.value;
    updateCatalog();
  });
}

// --- Фильтры по кнопке (слева) ---
if (filtersForm) {
  // Мы НЕ добавляем события 'input' или 'change' на чекбоксы и поля ввода.
  // Они будут считываться только в момент отправки формы (нажатия на кнопку).

  filtersForm.addEventListener('submit', (event) => {
    event.preventDefault(); // Отменяем перезагрузку страницы

    // 1. Считываем чекбоксы
    catalogState.checkedCategories = Array.from(categoryCheckboxes)
      .filter(checkbox => checkbox.checked)
      .map(checkbox => checkbox.value);

    // 2. Считываем цену
    catalogState.minPrice = priceFrom && priceFrom.value ? Number(priceFrom.value) : 0;
    catalogState.maxPrice = priceTo && priceTo.value ? Number(priceTo.value) : Infinity;

    // 3. Обновляем каталог
    updateCatalog();
  });
}

// 7. Первичный вывод
if (productsContainer) {
  updateCatalog();
}

// 8. Делегирование событий для кнопок "В корзину"
if (productsContainer) {
  productsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="add-to-cart"]');
    if (!button) return;

    const productId = Number(button.dataset.productId);
    
    if (typeof addToCart === 'function') {
      addToCart(productId);
      
      const originalText = button.textContent;
      button.textContent = 'Добавлено ✓';
      button.classList.add('button--success');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('button--success');
      }, 1000);
    }
  });
}