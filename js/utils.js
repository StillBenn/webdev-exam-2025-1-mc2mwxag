// Вспомогательные функции, которые нужны на обеих страницах

const PAGE_SIZE = 5;

const LEVELS = {
    Beginner: 'Начальный',
    Intermediate: 'Средний',
    Advanced: 'Продвинутый'
};

const LANGUAGES = {
    English: 'Английский',
    Russian: 'Русский',
    Spanish: 'Испанский',
    French: 'Французский',
    German: 'Немецкий',
    Italian: 'Итальянский',
    Japanese: 'Японский',
    Chinese: 'Китайский'
};

function translateLevel(level) {
    return LEVELS[level] || level;
}

function translateLanguage(language) {
    return LANGUAGES[language] || language;
}

// Защита от вставки HTML-кода в разметку
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// Строку 'YYYY-MM-DD' превращаем в дату без сдвига часового пояса
function parseDate(dateString) {
    const parts = dateString.split('-');
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

function toDateString(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
}

function formatDate(dateString) {
    const parts = dateString.split('-');
    return parts[2] + '.' + parts[1] + '.' + parts[0];
}

function formatPrice(value) {
    return value.toLocaleString('ru-RU') + ' ₽';
}

function pluralWeeks(count) {
    const lastTwo = count % 100;
    const last = count % 10;
    if (lastTwo >= 11 && lastTwo <= 14) {
        return count + ' недель';
    }
    if (last === 1) {
        return count + ' неделя';
    }
    if (last >= 2 && last <= 4) {
        return count + ' недели';
    }
    return count + ' недель';
}

// Уведомление в общей области, исчезает через 5 секунд
function showNotification(message, type) {
    const area = document.getElementById('notifications');
    const alert = document.createElement('div');
    alert.className = 'alert alert-' + (type || 'info') +
        ' alert-dismissible fade show shadow-sm';
    alert.setAttribute('role', 'alert');
    alert.innerHTML = escapeHtml(message) +
        '<button type="button" class="btn-close" data-bs-dismiss="alert"' +
        ' aria-label="Закрыть"></button>';
    area.append(alert);

    setTimeout(function () {
        bootstrap.Alert.getOrCreateInstance(alert).close();
    }, 5000);
}

function getPageItems(items, page) {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
}

function createPageItem(text, page, disabled, active) {
    const item = document.createElement('li');
    item.className = 'page-item';
    if (disabled) {
        item.classList.add('disabled');
    }
    if (active) {
        item.classList.add('active');
    }
    item.innerHTML = '<a class="page-link" href="#" data-page="' + page +
        '">' + text + '</a>';
    return item;
}

// Кнопки пагинации Bootstrap. onChange вызывается с номером страницы.
function renderPagination(list, totalItems, currentPage, onChange) {
    const pageCount = Math.ceil(totalItems / PAGE_SIZE);
    list.innerHTML = '';
    if (pageCount <= 1) {
        return;
    }

    list.append(createPageItem('Назад', currentPage - 1,
        currentPage === 1, false));
    for (let page = 1; page <= pageCount; page++) {
        list.append(createPageItem(page, page, false, page === currentPage));
    }
    list.append(createPageItem('Вперёд', currentPage + 1,
        currentPage === pageCount, false));

    list.onclick = function (event) {
        const link = event.target.closest('.page-link');
        if (!link) {
            return;
        }
        event.preventDefault();
        if (link.parentElement.classList.contains('disabled')) {
            return;
        }
        onChange(Number(link.dataset.page));
    };
}
