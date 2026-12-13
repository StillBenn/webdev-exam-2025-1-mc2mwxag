// Модальное окно заявки. Одна форма используется и для оформления
// (главная страница), и для редактирования (личный кабинет).

const orderState = {
    mode: 'create',
    course: null,
    tutor: null,
    orderId: null,
    onSave: null
};

// Варианты времени для занятий с репетитором
const TUTOR_TIMES = [];
for (let hour = 9; hour <= 20; hour++) {
    TUTOR_TIMES.push(String(hour).padStart(2, '0') + ':00');
}

const orderModalElement = document.getElementById('order-modal');
const orderForm = document.getElementById('order-form');
const orderTitle = document.getElementById('order-modal-title');
const orderSubject = document.getElementById('order-subject');
const orderTeacher = document.getElementById('order-teacher');
const orderDateSelect = document.getElementById('order-date-select');
const orderDateInput = document.getElementById('order-date-input');
const orderTime = document.getElementById('order-time');
const orderDuration = document.getElementById('order-duration');
const orderHours = document.getElementById('order-hours');
const orderPersons = document.getElementById('order-persons');
const orderTotal = document.getElementById('order-total');
const orderSubmit = document.getElementById('order-submit');
const personalizedRow = document.getElementById('personalized-row');

const autoOptions = {
    early_registration: document.getElementById('option-early'),
    group_enrollment: document.getElementById('option-group'),
    intensive_course: document.getElementById('option-intensive')
};

const userOptions = {
    supplementary: document.getElementById('option-supplementary'),
    personalized: document.getElementById('option-personalized'),
    excursions: document.getElementById('option-excursions'),
    assessment: document.getElementById('option-assessment'),
    interactive: document.getElementById('option-interactive')
};

function isCourseOrder() {
    return orderState.course !== null;
}

// Прибавляет часы к времени 'HH:MM'
function addHours(time, hours) {
    const end = (getHour(time) + hours) % 24;
    return String(end).padStart(2, '0') + time.slice(2, 5);
}

// Даты начала курса без повторов; прошедшие даты не предлагаются
function getCourseDates(course) {
    const today = toDateString(new Date());
    const dates = course.start_dates.map(function (item) {
        return item.slice(0, 10);
    });
    return dates.filter(function (date, index) {
        return dates.indexOf(date) === index && date > today;
    }).sort();
}

function getCourseTimes(course, date) {
    return course.start_dates.filter(function (item) {
        return item.slice(0, 10) === date;
    }).map(function (item) {
        return item.slice(11, 16);
    }).sort();
}

function fillSelect(select, items, placeholder) {
    select.innerHTML = '';
    const empty = document.createElement('option');
    empty.value = '';
    empty.textContent = placeholder;
    select.append(empty);

    items.forEach(function (item) {
        const option = document.createElement('option');
        option.value = item.value;
        option.textContent = item.text;
        select.append(option);
    });
}

function getSelectedDate() {
    return isCourseOrder() ? orderDateSelect.value : orderDateInput.value;
}

function fillDateSelect(selectedDate) {
    const dates = getCourseDates(orderState.course);
    if (selectedDate && !dates.includes(selectedDate)) {
        dates.unshift(selectedDate);
    }
    fillSelect(orderDateSelect, dates.map(function (date) {
        return { value: date, text: formatDate(date) };
    }), 'Выберите дату');
    orderDateSelect.value = selectedDate || '';
}

// Список времени доступен только после выбора даты
function fillTimeSelect(selectedTime) {
    const date = getSelectedDate();
    let times = [];
    let lessonHours = 1;

    if (date && isCourseOrder()) {
        times = getCourseTimes(orderState.course, date);
        lessonHours = orderState.course.week_length;
    } else if (date) {
        times = TUTOR_TIMES.slice();
    }
    if (selectedTime && date && !times.includes(selectedTime)) {
        times.unshift(selectedTime);
    }

    fillSelect(orderTime, times.map(function (time) {
        return {
            value: time,
            text: time + '–' + addHours(time, lessonHours)
        };
    }), date ? 'Выберите время' : 'Сначала выберите дату');
    orderTime.disabled = !date;
    orderTime.value = selectedTime || '';
}

function getLastLessonDate(date, weeks) {
    const last = parseDate(date);
    last.setDate(last.getDate() + (weeks - 1) * 7);
    return toDateString(last);
}

function updateDuration() {
    if (!isCourseOrder()) {
        return;
    }
    const course = orderState.course;
    const date = getSelectedDate();
    let text = pluralWeeks(course.total_length) + ', ' +
        course.week_length + ' ч в неделю';
    if (date) {
        text += ', последнее занятие ' +
            formatDate(getLastLessonDate(date, course.total_length));
    }
    orderDuration.value = text;
}

function getOptionValues() {
    const options = {};
    Object.keys(autoOptions).forEach(function (key) {
        options[key] = autoOptions[key].checked;
    });
    Object.keys(userOptions).forEach(function (key) {
        options[key] = userOptions[key].checked;
    });
    return options;
}

function getPriceData() {
    const course = orderState.course;
    const persons = Number(orderPersons.value) || 1;
    const data = {
        date: getSelectedDate(),
        time: orderTime.value,
        persons: persons,
        options: getOptionValues()
    };

    if (isCourseOrder()) {
        data.feePerHour = course.course_fee_per_hour;
        data.hours = course.total_length * course.week_length;
        data.weeks = course.total_length;
    } else {
        data.feePerHour = orderState.tutor.price_per_hour;
        data.hours = Number(orderHours.value) || 1;
        data.weeks = 1;
    }
    return data;
}

// Автоматические скидки и надбавки отмечаются сами
function updateAutoOptions() {
    const date = getSelectedDate();
    const persons = Number(orderPersons.value) || 0;
    autoOptions.early_registration.checked =
        Boolean(date) && isEarlyRegistration(date);
    autoOptions.group_enrollment.checked = persons >= 5;
    autoOptions.intensive_course.checked =
        isCourseOrder() && orderState.course.week_length >= 5;
}

function updatePrice() {
    updateAutoOptions();
    const data = getPriceData();
    if (!data.date || !data.time) {
        orderTotal.textContent = 'выберите дату и время';
        return 0;
    }
    const price = calculatePrice(data).total;
    orderTotal.textContent = formatPrice(price);
    return price;
}

function resetOrderForm() {
    orderForm.reset();
    orderForm.querySelectorAll('.is-invalid').forEach(function (field) {
        field.classList.remove('is-invalid');
    });
    orderPersons.value = 1;
    orderHours.value = 1;
}

// Переключение полей между курсом и репетитором
function setupOrderForm(mode) {
    const courseOrder = isCourseOrder();
    orderState.mode = mode;
    resetOrderForm();

    orderTitle.textContent = mode === 'edit' ?
        'Редактирование заявки' : 'Оформление заявки';
    orderSubmit.textContent = mode === 'edit' ? 'Сохранить' : 'Отправить';

    orderDateSelect.classList.toggle('d-none', !courseOrder);
    orderDateInput.classList.toggle('d-none', courseOrder);
    orderDuration.classList.toggle('d-none', !courseOrder);
    orderHours.classList.toggle('d-none', courseOrder);
    personalizedRow.classList.toggle('d-none', !courseOrder);

    if (courseOrder) {
        orderSubject.value = orderState.course.name;
        orderTeacher.value = orderState.course.teacher;
    } else {
        orderSubject.value = 'Занятия с репетитором';
        orderTeacher.value = orderState.tutor.name;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        orderDateInput.min = toDateString(tomorrow);
    }
}

function fillOrderFields(date, time) {
    if (isCourseOrder()) {
        fillDateSelect(date);
    } else {
        orderDateInput.value = date || '';
    }
    fillTimeSelect(time);
    updateDuration();
    updatePrice();
}

function openCourseOrder(course, onSave) {
    orderState.course = course;
    orderState.tutor = null;
    orderState.orderId = null;
    orderState.onSave = onSave;
    setupOrderForm('create');
    fillOrderFields('', '');
    bootstrap.Modal.getOrCreateInstance(orderModalElement).show();
}

function openTutorOrder(tutor, onSave) {
    orderState.course = null;
    orderState.tutor = tutor;
    orderState.orderId = null;
    orderState.onSave = onSave;
    setupOrderForm('create');
    fillOrderFields('', '');
    bootstrap.Modal.getOrCreateInstance(orderModalElement).show();
}

// Открытие формы с данными существующей заявки
function openEditOrder(order, course, tutor, onSave) {
    orderState.course = course || null;
    orderState.tutor = course ? null : tutor;
    orderState.orderId = order.id;
    orderState.onSave = onSave;
    setupOrderForm('edit');

    orderPersons.value = order.persons;
    orderHours.value = order.duration;
    Object.keys(userOptions).forEach(function (key) {
        userOptions[key].checked = Boolean(order[key]);
    });
    fillOrderFields(order.date_start, order.time_start.slice(0, 5));
    bootstrap.Modal.getOrCreateInstance(orderModalElement).show();
}

function markField(field, isValid) {
    field.classList.toggle('is-invalid', !isValid);
    return isValid;
}

function isIntegerInRange(value, min, max) {
    const number = Number(value);
    return value !== '' && Number.isInteger(number) &&
        number >= min && number <= max;
}

function validateOrderForm() {
    const dateField = isCourseOrder() ? orderDateSelect : orderDateInput;
    const date = getSelectedDate();
    // Занятие с репетитором можно назначить только начиная с завтра
    const dateValid = isCourseOrder() ?
        date !== '' : date !== '' && date >= orderDateInput.min;
    let valid = markField(dateField, dateValid);
    valid = markField(orderTime, orderTime.value !== '') && valid;
    valid = markField(orderPersons,
        isIntegerInRange(orderPersons.value, 1, 20)) && valid;
    if (!isCourseOrder()) {
        valid = markField(orderHours,
            isIntegerInRange(orderHours.value, 1, 40)) && valid;
    }
    return valid;
}

function buildOrderBody() {
    const data = getPriceData();
    const body = {
        date_start: data.date,
        time_start: data.time,
        duration: data.hours,
        persons: data.persons,
        price: calculatePrice(data).total
    };

    if (isCourseOrder()) {
        body.course_id = orderState.course.id;
    } else {
        body.tutor_id = orderState.tutor.id;
    }
    // Все флаги передаём всегда: при PUT отсутствующий флаг станет false
    Object.keys(data.options).forEach(function (key) {
        body[key] = data.options[key];
    });
    return body;
}

async function submitOrder(event) {
    event.preventDefault();
    if (!validateOrderForm()) {
        return;
    }

    const body = buildOrderBody();
    const isEdit = orderState.mode === 'edit';
    orderSubmit.disabled = true;

    try {
        const order = isEdit ?
            await updateOrder(orderState.orderId, body) :
            await createOrder(body);
        bootstrap.Modal.getOrCreateInstance(orderModalElement).hide();
        resetOrderForm();
        showNotification(isEdit ? 'Заявка успешно изменена' :
            'Заявка успешно оформлена', 'success');
        if (orderState.onSave) {
            orderState.onSave(order);
        }
    } catch (error) {
        showNotification('Ошибка: ' + error.message, 'danger');
    } finally {
        orderSubmit.disabled = false;
    }
}

orderDateSelect.addEventListener('change', function () {
    fillTimeSelect('');
    updateDuration();
    updatePrice();
});

orderDateInput.addEventListener('change', function () {
    fillTimeSelect('');
    updatePrice();
});

orderTime.addEventListener('change', updatePrice);
orderPersons.addEventListener('input', updatePrice);
orderHours.addEventListener('input', updatePrice);

Object.keys(userOptions).forEach(function (key) {
    userOptions[key].addEventListener('change', updatePrice);
});

orderForm.addEventListener('submit', submitOrder);
