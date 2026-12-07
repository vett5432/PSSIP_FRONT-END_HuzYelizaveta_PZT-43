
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
