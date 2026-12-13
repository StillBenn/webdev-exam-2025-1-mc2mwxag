// Главная страница: курсы, репетиторы и оформление заявки

const state = {
    courses: [],
    tutors: [],
    coursePage: 1,
    selectedCourse: null,
    selectedTutor: null
};

// По названию курса определяем язык, чтобы подобрать репетиторов
const COURSE_KEYWORDS = {
    Russian: 'Russian',
    Spanish: 'Spanish',
    French: 'French',
    German: 'German',
    Italian: 'Italian',
    Japanese: 'Japanese',
    English: 'English',
    IELTS: 'English',
    TOEFL: 'English',
    Mandarin: 'Chinese',
    Chinese: 'Chinese'
};

const coursesTable = document.getElementById('courses-table');
const coursesPagination = document.getElementById('courses-pagination');
const courseSearch = document.getElementById('course-search');
const courseNameInput = document.getElementById('course-name');
const courseLevelSelect = document.getElementById('course-level');
const courseInfo = document.getElementById('course-info');

const tutorsTable = document.getElementById('tutors-table');
const tutorsHint = document.getElementById('tutors-hint');
const tutorLanguage = document.getElementById('tutor-language');
const tutorLevel = document.getElementById('tutor-level');
const tutorExperience = document.getElementById('tutor-experience');
const tutorOrderButton = document.getElementById('tutor-order-button');
const tutorOrderHint = document.getElementById('tutor-order-hint');

function getCourseLanguage(course) {
    const keys = Object.keys(COURSE_KEYWORDS);
    for (let i = 0; i < keys.length; i++) {
        if (course.name.includes(keys[i])) {
            return COURSE_KEYWORDS[keys[i]];
        }
    }
    return '';
}

function getFilteredCourses() {
    const name = courseNameInput.value.trim().toLowerCase();
    const level = courseLevelSelect.value;
    return state.courses.filter(function (course) {
        const nameMatch = course.name.toLowerCase().includes(name);
        const levelMatch = !level || course.level === level;
        return nameMatch && levelMatch;
    });
}

// Подсказки с полным описанием курса
function initTooltips(container) {
    container.querySelectorAll('[data-bs-toggle="tooltip"]')
        .forEach(function (element) {
            bootstrap.Tooltip.getOrCreateInstance(element);
        });
}

function removeTooltips(container) {
    container.querySelectorAll('[data-bs-toggle="tooltip"]')
        .forEach(function (element) {
            const tooltip = bootstrap.Tooltip.getInstance(element);
            if (tooltip) {
                tooltip.dispose();
            }
        });
}

function createCourseRow(course) {
    const row = document.createElement('tr');
    const isSelected = state.selectedCourse &&
        state.selectedCourse.id === course.id;
    if (isSelected) {
        row.classList.add('table-primary');
    }

    row.innerHTML =
        '<td class="fw-semibold">' + escapeHtml(course.name) + '</td>' +
        '<td class="d-none d-md-table-cell">' +
        '<span class="description-short" data-bs-toggle="tooltip" title="' +
        escapeHtml(course.description) + '">' +
        escapeHtml(course.description) + '</span></td>' +
        '<td>' + escapeHtml(translateLevel(course.level)) + '</td>' +
        '<td class="d-none d-sm-table-cell text-nowrap">' +
        pluralWeeks(course.total_length) + '</td>' +
        '<td><div class="action-buttons">' +
        '<button type="button" class="btn btn-sm ' +
        (isSelected ? 'btn-secondary' : 'btn-outline-primary') +
        '" data-action="select" data-id="' + course.id + '">' +
        (isSelected ? 'Выбран' : 'Подробнее') + '</button>' +
        '<button type="button" class="btn btn-sm btn-primary"' +
        ' data-action="order" data-id="' + course.id + '">Подать заявку' +
        '</button></div></td>';
    return row;
}

function renderCourses() {
    const courses = getFilteredCourses();
    const pageCount = Math.max(1, Math.ceil(courses.length / PAGE_SIZE));
    if (state.coursePage > pageCount) {
        state.coursePage = pageCount;
    }

    removeTooltips(coursesTable);
    coursesTable.innerHTML = '';
    if (courses.length === 0) {
        coursesTable.innerHTML = '<tr><td colspan="5" class="text-center' +
            ' text-muted">Курсы не найдены</td></tr>';
    }
    getPageItems(courses, state.coursePage).forEach(function (course) {
        coursesTable.append(createCourseRow(course));
    });
    initTooltips(coursesTable);

    renderPagination(coursesPagination, courses.length, state.coursePage,
        function (page) {
            state.coursePage = page;
            renderCourses();
        });
}

function getTutorById(id) {
    return state.tutors.find(function (tutor) {
        return tutor.id === id;
    });
}

function getCourseById(id) {
    return state.courses.find(function (course) {
        return course.id === id;
    });
}

function getFilteredTutors() {
    const language = tutorLanguage.value;
    const level = tutorLevel.value;
    const experience = Number(tutorExperience.value) || 0;

    return state.tutors.filter(function (tutor) {
        const languageMatch = !language ||
            tutor.languages_offered.includes(language);
        const levelMatch = !level || tutor.language_level === level;
        return languageMatch && levelMatch &&
            tutor.work_experience >= experience;
    });
}

function createTutorRow(tutor) {
    const row = document.createElement('tr');
    const isSelected = state.selectedTutor &&
        state.selectedTutor.id === tutor.id;
    if (isSelected) {
        row.classList.add('table-success');
    }
    const languages = tutor.languages_spoken.map(translateLanguage);

    row.innerHTML =
        '<td class="d-none d-sm-table-cell">' +
        '<img src="images/tutor.svg" alt="Фото репетитора"' +
        ' class="tutor-photo"></td>' +
        '<td class="fw-semibold">' + escapeHtml(tutor.name) + '</td>' +
        '<td>' + escapeHtml(translateLevel(tutor.language_level)) +
        '</td>' +
        '<td class="d-none d-lg-table-cell">' +
        escapeHtml(languages.join(', ')) + '</td>' +
        '<td class="text-nowrap">' + escapeHtml(tutor.work_experience) +
        ' лет</td>' +
        '<td class="text-nowrap">' + formatPrice(tutor.price_per_hour) +
        '/час</td>' +
        '<td class="text-end"><button type="button" class="btn btn-sm ' +
        (isSelected ? 'btn-success' : 'btn-outline-success') +
        '" data-id="' + tutor.id + '">' +
        (isSelected ? 'Выбран' : 'Выбрать') + '</button></td>';
    return row;
}

function renderTutors() {
    const tutors = getFilteredTutors();
    // Если выбранный репетитор скрыт фильтрами, выбор сбрасывается
    if (state.selectedTutor && !tutors.includes(state.selectedTutor)) {
        state.selectedTutor = null;
    }
    tutorsTable.innerHTML = '';
    if (tutors.length === 0) {
        tutorsTable.innerHTML = '<tr><td colspan="7" class="text-center' +
            ' text-muted">Репетиторы по заданным условиям не найдены</td></tr>';
    }
    tutors.forEach(function (tutor) {
        tutorsTable.append(createTutorRow(tutor));
    });

    tutorOrderButton.disabled = !state.selectedTutor;
    tutorOrderHint.textContent = state.selectedTutor ?
        'Выбран репетитор: ' + state.selectedTutor.name :
        'Сначала выберите репетитора';
}

function fillTutorLanguages() {
    const languages = [];
    state.tutors.forEach(function (tutor) {
        tutor.languages_offered.forEach(function (language) {
            if (!languages.includes(language)) {
                languages.push(language);
            }
        });
    });
    languages.sort(function (a, b) {
        return translateLanguage(a).localeCompare(translateLanguage(b));
    });
    languages.forEach(function (language) {
        const option = document.createElement('option');
        option.value = language;
        option.textContent = translateLanguage(language);
        tutorLanguage.append(option);
    });
}

function renderCourseInfo(course) {
    const dates = getCourseDates(course).map(formatDate);
    document.getElementById('course-info-name').textContent = course.name;
    document.getElementById('course-info-description').textContent =
        course.description;
    document.getElementById('course-info-teacher').textContent =
        course.teacher;
    document.getElementById('course-info-level').textContent =
        translateLevel(course.level);
    document.getElementById('course-info-length').textContent =
        pluralWeeks(course.total_length) + ', ' + course.week_length +
        ' ч в неделю';
    document.getElementById('course-info-fee').textContent =
        formatPrice(course.course_fee_per_hour);
    document.getElementById('course-info-dates').textContent =
        dates.slice(0, 3).join(', ');
    courseInfo.classList.remove('d-none');
}

// При выборе курса показываем подробности и подходящих репетиторов
function selectCourse(course) {
    state.selectedCourse = course;
    renderCourses();
    renderCourseInfo(course);

    const language = getCourseLanguage(course);
    const hasOption = language !== '' &&
        Array.from(tutorLanguage.options).some(function (option) {
            return option.value === language;
        });
    tutorLanguage.value = hasOption ? language : '';
    tutorsHint.textContent = hasOption ?
        'Репетиторы для курса «' + course.name + '» (' +
        translateLanguage(language) + ' язык)' :
        'Для этого курса пока нет отдельных репетиторов, показаны все.';
    renderTutors();
}

function handleOrderSaved() {
    // После оформления заявки сбрасываем выбор репетитора
    state.selectedTutor = null;
    renderTutors();
}

async function loadData() {
    try {
        const results = await Promise.all([getCourses(), getTutors()]);
        state.courses = results[0];
        state.tutors = results[1];
        fillTutorLanguages();
        renderCourses();
        renderTutors();
    } catch (error) {
        const message = '<tr><td colspan="7" class="text-center' +
            ' text-danger">Не удалось загрузить данные</td></tr>';
        coursesTable.innerHTML = message;
        tutorsTable.innerHTML = message;
        showNotification('Ошибка загрузки: ' + error.message, 'danger');
    }
}

courseSearch.addEventListener('submit', function (event) {
    event.preventDefault();
    state.coursePage = 1;
    renderCourses();
});

courseNameInput.addEventListener('input', function () {
    state.coursePage = 1;
    renderCourses();
});

courseLevelSelect.addEventListener('change', function () {
    state.coursePage = 1;
    renderCourses();
});

coursesTable.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (!button) {
        return;
    }
    const course = getCourseById(Number(button.dataset.id));
    if (button.dataset.action === 'order') {
        openCourseOrder(course, null);
    } else {
        selectCourse(course);
    }
});

document.getElementById('course-info-order').addEventListener('click',
    function () {
        openCourseOrder(state.selectedCourse, null);
    });

document.getElementById('tutor-search').addEventListener('submit',
    function (event) {
        event.preventDefault();
    });

tutorLanguage.addEventListener('change', renderTutors);
tutorLevel.addEventListener('change', renderTutors);
tutorExperience.addEventListener('input', renderTutors);

tutorsTable.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (!button) {
        return;
    }
    const tutor = getTutorById(Number(button.dataset.id));
    const isSame = state.selectedTutor && state.selectedTutor.id === tutor.id;
    state.selectedTutor = isSame ? null : tutor;
    renderTutors();
});

tutorOrderButton.addEventListener('click', function () {
    openTutorOrder(state.selectedTutor, handleOrderSaved);
});

document.addEventListener('DOMContentLoaded', function () {
    showNotification('Добро пожаловать! Посмотрите наши новые курсы ' +
        'и выберите удобное время занятий.', 'info');
    loadData();
});
