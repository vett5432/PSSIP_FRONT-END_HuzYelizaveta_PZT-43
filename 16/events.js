
// Существующая навигация: обработчики click назначаются через addEventListener.

const burgerBtn = document.getElementById('burgerBtn');
const closeBtn = document.getElementById('closeBtn');
const navWrapper = document.getElementById('navWrapper');
const menuLinks = document.querySelectorAll('.main-nav a');

if (burgerBtn && navWrapper) {
  burgerBtn.addEventListener('click', () => navWrapper.classList.add('open'));
}
if (closeBtn && navWrapper) {
  closeBtn.addEventListener('click', () => navWrapper.classList.remove('open'));
}
if (navWrapper) {
  menuLinks.forEach(link => {
    link.addEventListener('click', () => navWrapper.classList.remove('open'));
  });
}

// Общая строка состояния и компактное уведомление.
const eventStatus = document.getElementById('eventStatus');
const eventToast = document.getElementById('eventToast');
const eventToastMessage = document.getElementById('eventToastMessage');
const toastClose = document.getElementById('toastClose');
let toastTimeoutId = null;

function setEventStatus(message) {
  if (eventStatus) eventStatus.textContent = message;
}

function showToast(message, duration = 4500) {
  if (!eventToast || !eventToastMessage) return;
  eventToastMessage.textContent = message;
  eventToast.hidden = false;
  window.clearTimeout(toastTimeoutId);
  toastTimeoutId = window.setTimeout(() => {
    eventToast.hidden = true;
  }, duration);
}

function closeToast() {
  if (eventToast) eventToast.hidden = true;
  window.clearTimeout(toastTimeoutId);
}

if (toastClose) toastClose.addEventListener('click', closeToast);


// 1. СОБЫТИЯ МЫШИ: mouseenter и mouseleave на карточках товаров.
// currentTarget — карточка, на которой зарегистрирован обработчик.
// clientX/clientY — координаты курсора в окне браузера.

const productCards = document.querySelectorAll('.product-card');

productCards.forEach(card => {
  card.addEventListener('mouseenter', event => {
    event.currentTarget.classList.add('mouse-over');
    const title = event.currentTarget.querySelector('h3')?.textContent.trim() || 'Проект';
    setEventStatus(`Событие mouseenter: курсор над карточкой «${title}» (X: ${event.clientX}, Y: ${event.clientY}).`);
  });

  card.addEventListener('mouseleave', event => {
    event.currentTarget.classList.remove('mouse-over');
    setEventStatus('Событие mouseleave: курсор покинул карточку проекта.');
  });
});


// 2. СОБЫТИЯ КЛАВИАТУРЫ: keydown.
// Enter/Пробел на карточке добавляет проект в избранное.
// Глобально: Esc закрывает меню, ? показывает справку, Alt + стрелки листают отзывы.

const favoritesList = document.getElementById('favoritesList');
const favoritesDropzone = document.getElementById('favoritesDropzone');
const dropzonePrompt = document.getElementById('dropzonePrompt');

function addFavorite(card) {
  if (!card || !favoritesList) return;
  const projectId = card.dataset.projectId;
  if (!projectId) return;

  const alreadyAdded = favoritesList.querySelector(`[data-favorite-id="${projectId}"]`);
  if (alreadyAdded) {
    showToast('Этот проект уже находится в избранном.');
    return;
  }

  const projectName = card.querySelector('h3')?.textContent.trim() || 'Проект';
  const item = document.createElement('li');
  item.className = 'favorite-item';
  item.dataset.favoriteId = projectId;

  const name = document.createElement('span');
  name.textContent = projectName;

  const removeButton = document.createElement('button');
  removeButton.className = 'favorite-remove';
  removeButton.type = 'button';
  removeButton.setAttribute('aria-label', `Убрать проект «${projectName}» из избранного`);
  removeButton.textContent = '×';
  item.append(name, removeButton);
  favoritesList.append(item);
  card.setAttribute('aria-pressed', 'true');
  setEventStatus(`Проект «${projectName}» добавлен в избранное.`);
  updateDropzonePrompt();
}

// Делегирование событий: click от кнопки всплывает до списка (пример 7).
// Для кнопки удаления всплытие останавливается, чтобы не запускать обработчик контейнера (пример 8).
if (favoritesList) {
  favoritesList.addEventListener('click', event => {
    const removeButton = event.target.closest('.favorite-remove');
    if (!removeButton) return;

    event.stopPropagation();
    const item = removeButton.closest('.favorite-item');
    if (!item) return;
    const projectId = item.dataset.favoriteId;
    const projectName = item.querySelector('span')?.textContent || 'Проект';
    item.remove();

    const sourceCard = document.querySelector(`.product-card[data-project-id="${projectId}"]`);
    if (sourceCard) sourceCard.setAttribute('aria-pressed', 'false');
    setEventStatus(`Проект «${projectName}» удалён из избранного; всплытие остановлено методом stopPropagation().`);
    updateDropzonePrompt();
  });
}

const favoritesWidget = document.querySelector('.favorites-widget');
if (favoritesWidget) {
  favoritesWidget.addEventListener('click', event => {
    setEventStatus(`Всплытие click: событие от элемента ${event.target.tagName.toLowerCase()} дошло до контейнера избранного.`);
  });
}

function updateDropzonePrompt() {
  if (!dropzonePrompt || !favoritesList) return;
  const count = favoritesList.children.length;
  dropzonePrompt.textContent = count
    ? `В избранном проектов: ${count}. Добавьте ещё один проект.`
    : 'Перетащите сюда понравившийся проект';
}

productCards.forEach(card => {
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      addFavorite(event.currentTarget);
    }
  });
});

document.addEventListener('keydown', event => {
  const activeTag = document.activeElement?.tagName;
  const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) || document.activeElement?.isContentEditable;

  if (event.key === 'Escape') {
    if (navWrapper) navWrapper.classList.remove('open');
    closeToast();
  }

  if (!isTyping && event.key === '?') {
    showToast('Клавиши: Esc — закрыть меню или уведомление; Enter/Пробел на карточке — добавить проект в избранное; Alt + ←/→ — переключить отзыв.', 7000);
  }

  if (!isTyping && event.altKey && event.key === 'ArrowLeft') {
    event.preventDefault();
    changeReview(-1);
  }
  if (!isTyping && event.altKey && event.key === 'ArrowRight') {
    event.preventDefault();
    changeReview(1);
  }
});


// 3. DRAG & DROP: dragstart, dragend, dragover, dragleave, drop.
// В dataTransfer передаётся идентификатор карточки.
productCards.forEach(card => {
  card.addEventListener('dragstart', event => {
    event.dataTransfer.setData('text/plain', event.currentTarget.dataset.projectId);
    event.dataTransfer.effectAllowed = 'copy';
    event.currentTarget.classList.add('is-dragging');
    setEventStatus('Событие dragstart: перетащите проект в область избранного.');
  });

  card.addEventListener('dragend', event => {
    event.currentTarget.classList.remove('is-dragging');
  });
});

if (favoritesDropzone) {
  favoritesDropzone.addEventListener('dragover', event => {
    event.preventDefault(); // Разрешаем выполнить drop.
    event.dataTransfer.dropEffect = 'copy';
    favoritesDropzone.classList.add('drag-over');
  });

  favoritesDropzone.addEventListener('dragleave', event => {
    if (!favoritesDropzone.contains(event.relatedTarget)) {
      favoritesDropzone.classList.remove('drag-over');
    }
  });

  favoritesDropzone.addEventListener('drop', event => {
    event.preventDefault();
    favoritesDropzone.classList.remove('drag-over');
    const projectId = event.dataTransfer.getData('text/plain');
    const card = document.querySelector(`.product-card[data-project-id="${projectId}"]`);
    if (card) addFavorite(card);
  });
}

// 4. СОБЫТИЯ УКАЗАТЕЛЯ: pointerdown, pointerup, pointercancel.
// pointerType определяет тип устройства: mouse, touch или pen.
const pointerTarget = document.querySelector('.ask-question-btn');
function trackPointerMovement(event) {
  setEventStatus(`Событие pointermove: указатель ${event.pointerType}, координаты X: ${event.clientX}, Y: ${event.clientY}.`);
}

if (pointerTarget) {
  pointerTarget.addEventListener('pointerdown', event => {
    event.currentTarget.classList.add('pointer-pressed');
    pointerTarget.addEventListener('pointermove', trackPointerMovement);
    const pressure = event.pressure ? `, давление: ${event.pressure.toFixed(2)}` : '';
    setEventStatus(`Событие pointerdown: тип указателя — ${event.pointerType}${pressure}.`);
  });

  const releasePointer = event => {
    event.currentTarget.classList.remove('pointer-pressed');
    pointerTarget.removeEventListener('pointermove', trackPointerMovement);
    setEventStatus(`Событие ${event.type}: нажатие указателем завершено; обработчик pointermove удалён.`);
  };
  pointerTarget.addEventListener('pointerup', releasePointer);
  pointerTarget.addEventListener('pointercancel', releasePointer);
  pointerTarget.addEventListener('click', () => {
    showToast('Свяжитесь с нами: +7 (495) 142-07-25 или domstroy-st@bk.ru.');
  });
}

// 5. СОБЫТИЯ ПРОКРУТКИ: scroll.
// Вычисляем долю прокрученной страницы и отображаем кнопку возврата наверх.
const scrollProgressBar = document.getElementById('scrollProgressBar');
const backToTop = document.getElementById('backToTop');

function updateScrollProgress(event) {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const progress = scrollableHeight > 0 ? Math.min(100, (scrollTop / scrollableHeight) * 100) : 0;

  if (scrollProgressBar) scrollProgressBar.style.width = `${progress}%`;
  if (backToTop) backToTop.classList.toggle('visible', scrollTop > 350);
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// 6. СОБЫТИЯ СЕНСОРНОГО ЭКРАНА: touchstart и touchend.
// Горизонтальный свайп по блоку отзывов переключает активную карточку.
const reviewsContainer = document.querySelector('.reviews-slider-container');
let touchStartX = null;
let touchStartY = null;

if (reviewsContainer) {
  reviewsContainer.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }, { passive: true });

  reviewsContainer.addEventListener('touchend', event => {
    if (touchStartX === null || touchStartY === null) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;

    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      changeReview(deltaX < 0 ? 1 : -1);
      setEventStatus('Событие touchend: отзыв переключён с помощью свайпа.');
    }

    touchStartX = null;
    touchStartY = null;
  }, { passive: true });
}

// Функция используется сенсорными событиями, кнопками и клавиатурой.
function changeReview(direction) {
  const slides = Array.from(document.querySelectorAll('.review-slide'));
  if (slides.length < 2) return;

  let activeIndex = slides.findIndex(slide => slide.classList.contains('active-slide'));
  if (activeIndex < 0) activeIndex = 0;
  const nextIndex = (activeIndex + direction + slides.length) % slides.length;

  slides.forEach((slide, index) => {
    slide.classList.toggle('active-slide', index === nextIndex);
    slide.classList.toggle('side-slide', index !== nextIndex);
  });
  setEventStatus(`Активирован отзыв ${nextIndex + 1} из ${slides.length}.`);
}

const previousReview = document.querySelector('.prev-rev');
const nextReview = document.querySelector('.next-rev');
if (previousReview) previousReview.addEventListener('click', () => changeReview(-1));
if (nextReview) nextReview.addEventListener('click', () => changeReview(1));

// 7. СОБЫТИЯ ТАЙМЕРА: setInterval, setTimeout и clearTimeout.
// Счётчик показывает длительность текущего посещения; через 25 секунд
// появляется ненавязчивое уведомление, которое скрывается по таймеру.
const sessionTime = document.getElementById('sessionTime');
let elapsedSeconds = 0;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

if (sessionTime) {
  window.setInterval(() => {
    elapsedSeconds += 1;
    sessionTime.textContent = formatTime(elapsedSeconds);
  }, 1000);
}

window.setTimeout(() => {
  showToast('Подбираете проект? Позвоните нам: +7 (495) 142-07-25.', 6500);
}, 25000);

// Кнопки заказа звонка в шапке и мобильном меню ведут к контактам.
document.querySelectorAll('.callback-btn, .mob-callback-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById('contacts')?.scrollIntoView({ behavior: 'smooth' });
    if (navWrapper) navWrapper.classList.remove('open');
  });
});

// Задание 1. Создание объекта через литеральную нотацию.
// title, author, year и genre — основные свойства проекта.
const projectExample = {
  title: 'Каркасный дом с балконом LK-2',
  author: 'Проектный отдел «ДомСтрой»',
  year: 2026,
  genre: 'Каркасный дом',
  price: 940000,
  promotion: 'Акция на проект',
  specifications: {
    dimensions: {
      width: 4,
      length: 6,
      unit: 'м'
    },
    area: 34.8,
    rooms: 3
  },
  materials: {
    frame: 'Сухая строганая доска',
    facade: 'Имитация бруса',
    roof: 'Металлочерепица'
  },
  contacts: {
    phone: '+7 (495) 142-07-25',
    email: 'domstroy-st@bk.ru'
  },

  // Задание 2. Методы объекта обращаются к его свойствам через this.
  getDescription() {
    return `${this.title} — ${this.genre}, ${this.year} год.`;
  },
  getFormattedPrice() {
    return `${new Intl.NumberFormat('ru-RU').format(this.price)} ₽`;
  }
};

// Выводим каждое из четырёх основных свойств сначала через точку,
// затем через квадратные скобки. Результат виден в консоли браузера.
console.groupCollapsed('Практика JavaScript — задание 1: доступ к свойствам объекта');
console.log('Точечная нотация — title:', projectExample.title);
console.log('Точечная нотация — author:', projectExample.author);
console.log('Точечная нотация — year:', projectExample.year);
console.log('Точечная нотация — genre:', projectExample.genre);
console.log('Скобочная нотация — title:', projectExample['title']);
console.log('Скобочная нотация — author:', projectExample['author']);
console.log('Скобочная нотация — year:', projectExample['year']);
console.log('Скобочная нотация — genre:', projectExample['genre']);
console.groupEnd();

const literalObjectOutput = document.getElementById('literalObjectOutput');
if (literalObjectOutput) {
  literalObjectOutput.textContent = [
    `Название: ${projectExample.title}`,
    `Автор проекта: ${projectExample['author']}`,
    `Год: ${projectExample.year}`,
    `Тип: ${projectExample['genre']}`
  ].join('\n');
}

// Задание 2. Проверяем работу методов с this.
const runObjectMethodButton = document.getElementById('runObjectMethod');
const objectMethodOutput = document.getElementById('objectMethodOutput');
if (runObjectMethodButton && objectMethodOutput) {
  runObjectMethodButton.addEventListener('click', () => {
    objectMethodOutput.textContent = [
      projectExample.getDescription(),
      `Стоимость: ${projectExample.getFormattedPrice()}`,
      `Площадь: ${projectExample.specifications.area} м²`
    ].join('\n');
    setEventStatus('Метод объекта выполнен: свойства прочитаны через this.');
  });
}

// Задание 3. Оператор in, hasOwnProperty() и удаление через delete.
const checkObjectPropertiesButton = document.getElementById('checkObjectProperties');
const deleteObjectPropertyButton = document.getElementById('deleteObjectProperty');
const objectCheckOutput = document.getElementById('objectCheckOutput');

if (checkObjectPropertiesButton && objectCheckOutput) {
  checkObjectPropertiesButton.addEventListener('click', () => {
    const output = [
      `'price' in projectExample: ${'price' in projectExample}`,
      `projectExample.hasOwnProperty('year'): ${projectExample.hasOwnProperty('year')}`,
      `'toString' in projectExample: ${'toString' in projectExample}`,
      `projectExample.hasOwnProperty('toString'): ${projectExample.hasOwnProperty('toString')}`,
      `Собственное свойство promotion: ${projectExample.hasOwnProperty('promotion')}`
    ];
    objectCheckOutput.textContent = output.join('\n');
    setEventStatus('Проверены свойства объекта с помощью in и hasOwnProperty().');
  });
}

if (deleteObjectPropertyButton && objectCheckOutput) {
  deleteObjectPropertyButton.addEventListener('click', () => {
    const wasDeleted = delete projectExample.promotion;
    objectCheckOutput.textContent = [
      `delete projectExample.promotion: ${wasDeleted}`,
      `'promotion' in projectExample: ${'promotion' in projectExample}`,
      `hasOwnProperty('promotion'): ${projectExample.hasOwnProperty('promotion')}`
    ].join('\n');
    deleteObjectPropertyButton.disabled = true;
    deleteObjectPropertyButton.textContent = 'Пометка удалена';
    setEventStatus('Демонстрационное свойство promotion удалено оператором delete.');
  });
}

// Задание 4. Четыре способа перебора свойств объекта.
const enumerateObjectButton = document.getElementById('enumerateObject');
const objectEnumerationOutput = document.getElementById('objectEnumerationOutput');

function formatObjectValue(value) {
  if (typeof value === 'function') return '[метод объекта]';
  if (value !== null && typeof value === 'object') return '[вложенный объект]';
  return String(value);
}

if (enumerateObjectButton && objectEnumerationOutput) {
  enumerateObjectButton.addEventListener('click', () => {
    const forInItems = [];
    for (const key in projectExample) {
      forInItems.push(`${key}: ${formatObjectValue(projectExample[key])}`);
    }

    const keys = Object.keys(projectExample);
    const values = Object.values(projectExample).map(formatObjectValue);
    const entries = Object.entries(projectExample).map(([key, value]) => `${key} = ${formatObjectValue(value)}`);

    objectEnumerationOutput.textContent = [
      'for...in:',
      ...forInItems.map(item => `  ${item}`),
      '',
      'Object.keys():',
      `  ${keys.join(', ')}`,
      '',
      'Object.values():',
      `  ${values.join(' | ')}`,
      '',
      'Object.entries():',
      ...entries.map(item => `  ${item}`)
    ].join('\n');
    console.log('Задание 4 — for...in:', forInItems);
    console.log('Задание 4 — Object.keys():', keys);
    console.log('Задание 4 — Object.values():', Object.values(projectExample));
    console.log('Задание 4 — Object.entries():', Object.entries(projectExample));
    setEventStatus('Свойства проекта перебраны четырьмя способами.');
  });
}

// Задание 5. Получаем значения из глубоко вложенных объектов.
const nestedObjectOutput = document.getElementById('nestedObjectOutput');
if (nestedObjectOutput) {
  const nestedValues = [
    ['Ширина дома', `${projectExample.specifications.dimensions.width} ${projectExample.specifications.dimensions.unit}`],
    ['Длина дома', `${projectExample.specifications.dimensions.length} ${projectExample.specifications.dimensions.unit}`],
    ['Площадь', `${projectExample.specifications.area} м²`],
    ['Комнаты', projectExample.specifications.rooms],
    ['Каркас', projectExample.materials.frame]
  ];
  nestedObjectOutput.replaceChildren();
  nestedValues.forEach(([label, value]) => {
    const item = document.createElement('div');
    const name = document.createElement('span');
    const result = document.createElement('strong');
    name.textContent = label;
    result.textContent = value;
    item.append(name, result);
    nestedObjectOutput.append(item);
  });
  console.log('Задание 5 — глубоко вложенное свойство:', projectExample.specifications.dimensions.width);
}

// Задание 6. Практический справочник проектов.
// Объекты записей создаются из имеющихся карточек сайта; ключом служит data-project-id.
function buildProjectDirectory() {
  const directory = {};

  productCards.forEach(card => {
    const projectId = card.dataset.projectId;
    if (!projectId) return;

    const title = card.querySelector('h3')?.textContent.trim() || 'Строительный проект';
    const specValues = Array.from(card.querySelectorAll('.spec-row')).map(row => {
      const parts = row.querySelectorAll('span');
      return parts.length > 1 ? parts[1].textContent.trim() : '';
    });
    const priceText = card.querySelector('.product-price')?.textContent.trim() || '0 ₽';
    const price = Number(priceText.replace(/[^\d]/g, '')) || 0;

    directory[projectId] = {
      id: projectId,
      title: title,
      author: 'Проектный отдел «ДомСтрой»',
      year: 2026,
      genre: 'Каркасный дом',
      price: price,
      priceText: priceText,
      specifications: {
        dimensions: { size: specValues[0] || 'не указано' },
        area: specValues[1] || 'не указана',
        rooms: specValues[2] || 'не указано'
      },
      contacts: {
        phone: '+7 (495) 142-07-25',
        email: 'domstroy-st@bk.ru'
      },
      getSummary() {
        return `${this.title}; ${this.specifications.dimensions.size}; ${this.specifications.area}; ${this.priceText}`;
      }
    };
  });

  return directory;
}

let projectDirectory = buildProjectDirectory();
const objectProjectSelect = document.getElementById('objectProjectSelect');
const objectProjectSearch = document.getElementById('objectProjectSearch');
const directoryProjectOutput = document.getElementById('directoryProjectOutput');
const directoryProjectStatus = document.getElementById('directoryProjectStatus');
const searchDirectoryProjectButton = document.getElementById('searchDirectoryProject');
const showDirectoryProjectButton = document.getElementById('showDirectoryProject');
const favoriteDirectoryProjectButton = document.getElementById('favoriteDirectoryProject');
const deleteDirectoryProjectButton = document.getElementById('deleteDirectoryProject');
const restoreDirectoryButton = document.getElementById('restoreDirectory');

function getSelectedDirectoryProject() {
  if (!objectProjectSelect) return null;
  const projectId = objectProjectSelect.value;
  // Скобочная нотация позволяет получить запись по динамическому ID.
  return projectId in projectDirectory ? projectDirectory[projectId] : null;
}

function renderProjectDirectory(selectedId) {
  if (!objectProjectSelect) return;
  objectProjectSelect.replaceChildren();

  const projectIds = Object.keys(projectDirectory);
  if (projectIds.length === 0) {
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = 'Справочник пуст';
    objectProjectSelect.append(emptyOption);
  } else {
    projectIds.forEach(projectId => {
      const option = document.createElement('option');
      option.value = projectId;
      option.textContent = `${projectDirectory[projectId].title} (${projectId})`;
      objectProjectSelect.append(option);
    });
    if (selectedId && projectIds.includes(selectedId)) objectProjectSelect.value = selectedId;
  }

  const hasProjects = projectIds.length > 0;
  [showDirectoryProjectButton, favoriteDirectoryProjectButton, deleteDirectoryProjectButton]
    .filter(Boolean)
    .forEach(button => { button.disabled = !hasProjects; });
}

function showSelectedDirectoryProject() {
  const project = getSelectedDirectoryProject();
  if (!project || !directoryProjectOutput) {
    if (directoryProjectOutput) directoryProjectOutput.textContent = 'В справочнике пока нет проектов.';
    return;
  }

  const ownKeys = [];
  for (const key in project) {
    if (project.hasOwnProperty(key)) ownKeys.push(key);
  }

  directoryProjectOutput.textContent = [
    `ID: ${project.id}`,
    `Название: ${project.title}`,
    `Автор: ${project.author}`,
    `Год: ${project.year}`,
    `Категория: ${project.genre}`,
    `Стоимость: ${project.priceText}`,
    `Размер: ${project.specifications.dimensions.size}`,
    `Площадь: ${project.specifications.area}`,
    `Комнаты: ${project.specifications.rooms}`,
    `Телефон: ${project.contacts.phone}`,
    `E-mail: ${project.contacts.email}`,
    `Метод getSummary(): ${project.getSummary()}`,
    `Собственные свойства (for...in + hasOwnProperty): ${ownKeys.join(', ')}`
  ].join('\n');

  if (directoryProjectStatus) {
    directoryProjectStatus.textContent = `Открыта запись ${project.id}. Поля характеристик прочитаны из вложенного объекта specifications.`;
  }
}

if (objectProjectSelect) {
  renderProjectDirectory('project-1');
  objectProjectSelect.addEventListener('change', showSelectedDirectoryProject);
}

if (showDirectoryProjectButton) {
  showDirectoryProjectButton.addEventListener('click', showSelectedDirectoryProject);
}

if (searchDirectoryProjectButton && objectProjectSearch) {
  searchDirectoryProjectButton.addEventListener('click', () => {
    const query = objectProjectSearch.value.trim().toLocaleLowerCase('ru');
    if (!query) {
      if (directoryProjectStatus) directoryProjectStatus.textContent = 'Введите название проекта или его ID для поиска.';
      return;
    }

    const foundEntry = Object.entries(projectDirectory).find(([projectId, project]) =>
      projectId.toLocaleLowerCase('ru').includes(query) || project.title.toLocaleLowerCase('ru').includes(query)
    );

    if (!foundEntry) {
      if (directoryProjectStatus) directoryProjectStatus.textContent = `По запросу «${objectProjectSearch.value.trim()}» ничего не найдено.`;
      return;
    }

    objectProjectSelect.value = foundEntry[0];
    showSelectedDirectoryProject();
    if (directoryProjectStatus) directoryProjectStatus.textContent = `Найден проект: ${foundEntry[1].title} (${foundEntry[0]}).`;
  });
  objectProjectSearch.addEventListener('keydown', event => {
    if (event.key === 'Enter') searchDirectoryProjectButton.click();
  });
}

if (favoriteDirectoryProjectButton) {
  favoriteDirectoryProjectButton.addEventListener('click', () => {
    const projectId = objectProjectSelect?.value;
    const project = getSelectedDirectoryProject();
    if (!project || !projectId) return;

    const sourceCard = Array.from(productCards).find(card => card.dataset.projectId === projectId);
    if (sourceCard) {
      addFavorite(sourceCard);
      if (directoryProjectStatus) directoryProjectStatus.textContent = `Проект «${project.title}» передан в существующий список избранного.`;
    }
  });
}

if (deleteDirectoryProjectButton) {
  deleteDirectoryProjectButton.addEventListener('click', () => {
    const projectId = objectProjectSelect?.value;
    if (!projectId || !(projectId in projectDirectory)) return;

    const deletedTitle = projectDirectory[projectId].title;
    delete projectDirectory[projectId];
    renderProjectDirectory();

    if (directoryProjectOutput) {
      directoryProjectOutput.textContent = `Запись «${deletedTitle}» удалена из демонстрационного справочника оператором delete.`;
    }
    if (directoryProjectStatus) {
      directoryProjectStatus.textContent = `Запись ${projectId} удалена. Карточка в основном каталоге сайта не затронута.`;
    }
    setEventStatus(`Запись проекта ${projectId} удалена из демонстрационного справочника.`);
  });
}

if (restoreDirectoryButton) {
  restoreDirectoryButton.addEventListener('click', () => {
    projectDirectory = buildProjectDirectory();
    renderProjectDirectory('project-1');
    if (directoryProjectOutput) directoryProjectOutput.textContent = 'Справочник восстановлен из карточек основного каталога. Выберите проект для просмотра.';
    if (directoryProjectStatus) directoryProjectStatus.textContent = `Восстановлено записей: ${Object.keys(projectDirectory).length}.`;
  });
}

// Первичная отрисовка практического справочника.
showSelectedDirectoryProject();

