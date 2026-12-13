// Личный кабинет: просмотр, изменение и удаление заявок

const account = {
    orders: [],
    courses: [],
    tutors: [],
    page: 1,
    deleteId: null
};

const OPTION_NAMES = {
    supplementary: 'Дополнительные учебные материалы',
    personalized: 'Индивидуальные занятия',
    excursions: 'Культурные экскурсии',
    assessment: 'Оценка уровня владения языком',
    interactive: 'Интерактивная онлайн-платформа'
};

const OPTION_KEYS = [
    'early_registration', 'group_enrollment', 'intensive_course',
    'supplementary', 'personalized', 'excursions', 'assessment', 'interactive'
];

const ordersTable = document.getElementById('orders-table');
const ordersPagination = document.getElementById('orders-pagination');
const detailsModal = document.getElementById('details-modal');
const deleteModal = document.getElementById('delete-modal');
const deleteConfirm = document.getElementById('delete-confirm');

function findCourse(id) {
    return account.courses.find(function (course) {
        return course.id === id;
    });
}

function findTutor(id) {
    return account.tutors.find(function (tutor) {
        return tutor.id === id;
    });
}

function findOrder(id) {
    return account.orders.find(function (order) {
        return order.id === id;
    });
}

function getOrderTitle(order) {
    if (order.course_id) {
        const course = findCourse(order.course_id);
        return course ? course.name : 'Курс №' + order.course_id;
    }
    const tutor = findTutor(order.tutor_id);
    return 'Репетитор: ' + (tutor ? tutor.name : '№' + order.tutor_id);
}

function getOrderTime(order) {
    return order.time_start.slice(0, 5);
}

function createOrderRow(order, number) {
    const row = document.createElement('tr');
    const date = escapeHtml(formatDate(order.date_start) + ', ' +
        getOrderTime(order));
    const price = escapeHtml(formatPrice(order.price));
    // На телефоне дата и цена показываются под названием
    row.innerHTML =
        '<td>' + number + '</td>' +
        '<td>' + escapeHtml(getOrderTitle(order)) +
        '<div class="d-sm-none small text-muted">' + date + '<br>' +
        price + '</div></td>' +
        '<td class="d-none d-sm-table-cell text-nowrap">' + date + '</td>' +
        '<td class="d-none d-sm-table-cell text-nowrap">' + price + '</td>' +
        '<td><div class="action-buttons">' +
        '<button type="button" class="btn btn-sm btn-info"' +
        ' data-action="details" data-id="' + order.id + '">' +
        '<i class="bi bi-eye"></i> Подробнее</button>' +
        '<button type="button" class="btn btn-sm btn-warning me-1"' +
        ' data-action="edit" data-id="' + order.id + '">' +
        '<i class="bi bi-pencil"></i> Изменить</button>' +
        '<button type="button" class="btn btn-sm btn-danger"' +
        ' data-action="delete" data-id="' + order.id + '">' +
        '<i class="bi bi-trash"></i> Удалить</button></div></td>';
    return row;
}

function renderOrders() {
    const pageCount = Math.max(1,
        Math.ceil(account.orders.length / PAGE_SIZE));
    if (account.page > pageCount) {
        account.page = pageCount;
    }

    ordersTable.innerHTML = '';
    if (account.orders.length === 0) {
        ordersTable.innerHTML = '<tr><td colspan="5" class="text-center' +
            ' text-muted py-4">У вас пока нет заявок. ' +
            '<a href="index.html#courses">Выбрать курс</a></td></tr>';
    }

    const start = (account.page - 1) * PAGE_SIZE;
    getPageItems(account.orders, account.page).forEach(
        function (order, index) {
            ordersTable.append(createOrderRow(order, start + index + 1));
        });

    renderPagination(ordersPagination, account.orders.length, account.page,
        function (page) {
            account.page = page;
            renderOrders();
        });
}

// Данные для расчёта стоимости с теми опциями, что сохранены в заявке
function getOrderPriceData(order, course, tutor) {
    const options = {};
    OPTION_KEYS.forEach(function (key) {
        options[key] = Boolean(order[key]);
    });
    return {
        date: order.date_start,
        time: getOrderTime(order),
        persons: order.persons,
        feePerHour: course ? course.course_fee_per_hour :
            tutor.price_per_hour,
        hours: order.duration,
        weeks: course ? course.total_length : 1,
        options: options
    };
}

function addDetailsRow(rows, title, value) {
    rows.push('<dt class="col-sm-5">' + title + '</dt>' +
        '<dd class="col-sm-7">' + value + '</dd>');
}

function getListHtml(items, emptyText) {
    if (items.length === 0) {
        return emptyText;
    }
    return '<ul class="mb-0 ps-3"><li>' +
        items.map(escapeHtml).join('</li><li>') + '</li></ul>';
}

function showDetails(order) {
    const course = order.course_id ? findCourse(order.course_id) : null;
    const tutor = order.course_id ? null : findTutor(order.tutor_id);
    const rows = [];

    if (course) {
        addDetailsRow(rows, 'Название', escapeHtml(course.name));
        addDetailsRow(rows, 'Описание', escapeHtml(course.description));
        addDetailsRow(rows, 'Преподаватель', escapeHtml(course.teacher));
        addDetailsRow(rows, 'Уровень',
            escapeHtml(translateLevel(course.level)));
        addDetailsRow(rows, 'Продолжительность', escapeHtml(
            pluralWeeks(course.total_length) + ' по ' +
            course.week_length + ' ч (всего ' + order.duration + ' ч)'));
    } else if (tutor) {
        addDetailsRow(rows, 'Название', 'Занятия с репетитором');
        addDetailsRow(rows, 'Описание', escapeHtml('Индивидуальные ' +
            'занятия. Репетитор говорит на языках: ' +
            tutor.languages_spoken.map(translateLanguage).join(', ') +
            ', опыт ' + tutor.work_experience + ' лет.'));
        addDetailsRow(rows, 'Репетитор', escapeHtml(tutor.name));
        addDetailsRow(rows, 'Продолжительность',
            escapeHtml(order.duration + ' ч'));
    }

    addDetailsRow(rows, 'Дата и время', escapeHtml(
        formatDate(order.date_start) + ', ' + getOrderTime(order)));
    addDetailsRow(rows, 'Количество студентов', escapeHtml(order.persons));

    const chosen = Object.keys(OPTION_NAMES).filter(function (key) {
        return order[key];
    }).map(function (key) {
        return OPTION_NAMES[key];
    });
    addDetailsRow(rows, 'Дополнительные опции', getListHtml(chosen, 'нет'));

    if (course || tutor) {
        const price = calculatePrice(getOrderPriceData(order, course, tutor));
        addDetailsRow(rows, 'Скидки и надбавки',
            getListHtml(price.details, 'нет'));
    }
    addDetailsRow(rows, 'Итоговая стоимость',
        '<b>' + formatPrice(order.price) + '</b>');

    document.getElementById('details-title').textContent =
        'Заявка: ' + getOrderTitle(order);
    document.getElementById('details-body').innerHTML =
        '<dl class="row mb-0">' + rows.join('') + '</dl>';
    bootstrap.Modal.getOrCreateInstance(detailsModal).show();
}

function handleOrderUpdated(updated) {
    const index = account.orders.findIndex(function (order) {
        return order.id === updated.id;
    });
    account.orders[index] = updated;
    renderOrders();
}

function editOrder(order) {
    const course = order.course_id ? findCourse(order.course_id) : null;
    const tutor = order.course_id ? null : findTutor(order.tutor_id);
    if (!course && !tutor) {
        showNotification('Не удалось найти курс или репетитора заявки',
            'danger');
        return;
    }
    openEditOrder(order, course, tutor, handleOrderUpdated);
}

async function confirmDelete() {
    deleteConfirm.disabled = true;
    try {
        await deleteOrder(account.deleteId);
        account.orders = account.orders.filter(function (order) {
            return order.id !== account.deleteId;
        });
        renderOrders();
        showNotification('Заявка удалена', 'success');
    } catch (error) {
        showNotification('Ошибка удаления: ' + error.message, 'danger');
    } finally {
        deleteConfirm.disabled = false;
        bootstrap.Modal.getOrCreateInstance(deleteModal).hide();
    }
}

async function loadAccount() {
    try {
        const results = await Promise.all([
            getOrders(), getCourses(), getTutors()
        ]);
        account.orders = results[0].sort(function (a, b) {
            return a.id - b.id;
        });
        account.courses = results[1];
        account.tutors = results[2];
        renderOrders();
    } catch (error) {
        ordersTable.innerHTML = '<tr><td colspan="5" class="text-center' +
            ' text-danger">Не удалось загрузить заявки</td></tr>';
        showNotification('Ошибка загрузки: ' + error.message, 'danger');
    }
}

ordersTable.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (!button) {
        return;
    }
    const order = findOrder(Number(button.dataset.id));
    if (button.dataset.action === 'details') {
        showDetails(order);
    } else if (button.dataset.action === 'edit') {
        editOrder(order);
    } else {
        account.deleteId = order.id;
        bootstrap.Modal.getOrCreateInstance(deleteModal).show();
    }
});

deleteConfirm.addEventListener('click', confirmDelete);

document.addEventListener('DOMContentLoaded', loadAccount);
