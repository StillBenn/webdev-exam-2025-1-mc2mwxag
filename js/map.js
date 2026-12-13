// Дополнительное задание: карта учебных ресурсов (Яндекс.Карты)

const CATEGORIES = {
    edu: {
        name: 'Образовательное учреждение',
        terms: 'курсы иностранного языка обучение',
        preset: 'islands#blueEducationIcon'
    },
    community: {
        name: 'Культурный центр',
        terms: 'культурные центры общественный центр',
        preset: 'islands#violetTheaterIcon'
    },
    library: {
        name: 'Публичная библиотека',
        terms: 'библиотеки с ресурсами на иностранных языках книги',
        preset: 'islands#greenBookIcon'
    },
    private: {
        name: 'Частные языковые курсы',
        terms: 'курсы иностранного языка частная школа',
        preset: 'islands#orangeEducationIcon'
    },
    cafe: {
        name: 'Языковое кафе / клуб',
        terms: 'языковой клуб кафе языкового обмена разговорный клуб',
        preset: 'islands#redFoodIcon'
    }
};

const RESOURCES = [
    {
        name: 'Институт Сервантеса в Москве',
        category: 'edu',
        address: 'Новинский бульвар, 20А, стр. 1-2',
        coords: [55.7556, 37.5856],
        hours: 'Пн, Чт 09:30–17:00, Вт–Ср 09:30–19:00, Пт 09:30–14:00',
        contact: '+7 495 285-64-58, moscu.cervantes.es',
        description: 'Курсы испанского для взрослых и детей, подготовка ' +
            'к экзамену DELE, библиотека на испанском языке.'
    },
    {
        name: 'Курсы иностранных языков МГЛУ',
        category: 'edu',
        address: 'Петроверигский переулок, 6/8/10, стр. 1',
        coords: [55.7560, 37.6371],
        hours: 'Пн–Пт 11:00–19:00',
        contact: '+7 499 240-22-65, linguanet.ru',
        description: 'Вечерние курсы лингвистического университета: ' +
            'около 20 европейских и восточных языков.'
    },
    {
        name: 'Итальянский институт культуры',
        category: 'community',
        address: 'Малый Козловский переулок, 4, стр. 1',
        coords: [55.7651, 37.6482],
        hours: '09:00–17:00',
        contact: '+7 495 916-54-92, iicmosca.esteri.it',
        description: 'Курсы итальянского, экзамены, библиотека ' +
            'и разговорный клуб «Parliamo Italiano!».'
    },
    {
        name: 'Французский институт в России',
        category: 'community',
        address: 'Милютинский переулок, 10, стр. 1',
        coords: [55.7624, 37.6320],
        hours: 'Вт, Пт 10:30–19:00, Ср 14:00–19:00, Сб 10:30–17:30',
        contact: '+7 495 902-69-34, institutfrancais.ru',
        description: 'Курсы французского, экзамены DELF/DALF ' +
            'и медиатека с книгами и фильмами на французском.'
    },
    {
        name: 'Библиотека иностранной литературы им. Рудомино',
        category: 'library',
        address: 'Николоямская улица, 1',
        coords: [55.7485, 37.6485],
        hours: 'Пн–Пт 11:00–21:00, Сб–Вс 11:00–19:00',
        contact: '+7 495 915-35-03, libfl.ru',
        description: 'Книги на десятках языков, культурные центры ' +
            'разных стран и языковые курсы «Академии Рудомино».'
    },
    {
        name: 'Библиотека им. Н. А. Некрасова',
        category: 'library',
        address: 'Бауманская улица, 58/25, стр. 14',
        coords: [55.7671, 37.6786],
        hours: 'Пн–Сб 10:00–22:00, Вс 10:00–20:00',
        contact: '+7 495 916-93-86, nekrasovka.ru',
        description: 'Бесплатные языковые клубы: английский ' +
            'speaking club, французский клуб и другие встречи.'
    },
    {
        name: 'Российская государственная библиотека',
        category: 'library',
        address: 'улица Воздвиженка, 3/5',
        coords: [55.7517, 37.6095],
        hours: 'Пн–Сб 09:00–20:00',
        contact: 'rsl.ru',
        description: 'Национальная библиотека с большим фондом книг ' +
            'и журналов на иностранных языках.'
    },
    {
        name: 'BKC-International House «Чистые пруды»',
        category: 'private',
        address: 'Мясницкая улица, 24/7, стр. 1',
        coords: [55.7625, 37.6364],
        hours: 'Пн–Пт 09:30–21:30, Сб–Вс 10:00–18:00',
        contact: '+7 495 182-30-94, bkc.ru',
        description: 'Английский и другие языки в группах, интенсивы ' +
            'и подготовка к кембриджским экзаменам.'
    },
    {
        name: 'Language Link «Новослободская»',
        category: 'private',
        address: 'Долгоруковская улица, 15, стр. 4-5',
        coords: [55.7744, 37.6027],
        hours: 'Пн–Пт 10:00–21:30, Сб 10:00–18:00',
        contact: '+7 495 125-11-32, languagelink.ru',
        description: 'Общий и деловой английский, подготовка к TOEFL, ' +
            'немецкий, французский, испанский и разговорный клуб.'
    },
    {
        name: 'Антикафе «Циферблат» на Кузнецком Мосту',
        category: 'cafe',
        address: 'улица Кузнецкий Мост, 19, стр. 1',
        coords: [55.7624, 37.6260],
        hours: 'Круглосуточно',
        contact: '+7 962 964-67-86, most.ziferblat.net',
        description: 'Антикафе с оплатой за время, где проходит ' +
            'английский разговорный клуб.'
    },
    {
        name: 'Разговорный клуб Real Talk',
        category: 'cafe',
        address: 'улица Арбат, 19 (кафе Stars Coffee)',
        coords: [55.7507, 37.5961],
        hours: 'Встречи: Пт 19:00, Сб 15:00–17:30',
        contact: '+7 985 738-77-61, t.me/RealTalk_english_speaking_club',
        description: 'Английский разговорный клуб: встречи по уровням ' +
            'и общение в парах со сменой собеседника.'
    },
    {
        name: 'Испанский клуб Cherry Pie Club',
        category: 'cafe',
        address: 'улица Арбат, 39 (кафе Stars Coffee)',
        coords: [55.7488, 37.5897],
        hours: 'Встречи: Чт 19:30–21:30',
        contact: '+7 903 754-65-63, cherrypie.club',
        description: 'Еженедельный испанский разговорный клуб ' +
            'для уровней от A2.'
    }
];

const resourceList = document.getElementById('resource-list');
const resourceQuery = document.getElementById('resource-query');
const resourceFilters = document.getElementById('resource-filters');
let resourceMap = null;
let placemarks = [];

function getCheckedCategories() {
    return Array.from(resourceFilters.querySelectorAll('input:checked'))
        .map(function (input) {
            return input.value;
        });
}

// Ищем по началу слов, чтобы «библиотеки» находили «библиотека»
function matchesQuery(resource, query) {
    const text = (resource.name + ' ' + resource.description + ' ' +
        CATEGORIES[resource.category].terms).toLowerCase();
    const words = query.toLowerCase().split(/\s+/).filter(function (word) {
        return word.length > 2;
    });
    return words.every(function (word) {
        return text.includes(word.slice(0, 5));
    });
}

function getVisibleResources() {
    const categories = getCheckedCategories();
    const query = resourceQuery.value.trim();
    return RESOURCES.filter(function (resource) {
        return categories.includes(resource.category) &&
            matchesQuery(resource, query);
    });
}

function getBalloonBody(resource) {
    return '<b>Адрес:</b> ' + resource.address + '<br>' +
        '<b>Часы работы:</b> ' + resource.hours + '<br>' +
        '<b>Контакты:</b> ' + resource.contact + '<br>' +
        resource.description;
}

function openResource(index) {
    const resource = RESOURCES[index];
    if (!resourceMap) {
        return;
    }
    resourceMap.setCenter(resource.coords, 15).then(function () {
        placemarks[index].balloon.open();
    });
}

function renderResourceList(resources) {
    resourceList.innerHTML = '<p class="text-muted small mb-2">Найдено: ' +
        resources.length + '</p>';
    if (resources.length === 0) {
        resourceList.innerHTML += '<p>Ничего не найдено. Попробуйте ' +
            'изменить запрос или фильтры.</p>';
    }

    resources.forEach(function (resource) {
        const card = document.createElement('div');
        card.className = 'card resource-card mb-2';
        card.dataset.index = RESOURCES.indexOf(resource);
        card.innerHTML = '<div class="card-body p-2 small">' +
            '<h3 class="h6 mb-1">' + resource.name + '</h3>' +
            '<span class="badge text-bg-light mb-1">' +
            CATEGORIES[resource.category].name + '</span><br>' +
            '<b>Адрес:</b> ' + resource.address + '<br>' +
            '<b>Часы:</b> ' + resource.hours + '<br>' +
            '<b>Контакты:</b> ' + resource.contact + '<br>' +
            resource.description + '</div>';
        resourceList.append(card);
    });
}

function renderResources() {
    const resources = getVisibleResources();
    renderResourceList(resources);
    if (!resourceMap) {
        return;
    }

    resourceMap.geoObjects.removeAll();
    resources.forEach(function (resource) {
        resourceMap.geoObjects.add(placemarks[RESOURCES.indexOf(resource)]);
    });
    if (resources.length > 0) {
        resourceMap.setBounds(resourceMap.geoObjects.getBounds(), {
            checkZoomRange: true,
            zoomMargin: 40
        });
    }
}

function initMap() {
    resourceMap = new ymaps.Map('map', {
        center: [55.7558, 37.6176],
        zoom: 12,
        controls: ['zoomControl', 'fullscreenControl', 'geolocationControl']
    });

    placemarks = RESOURCES.map(function (resource) {
        return new ymaps.Placemark(resource.coords, {
            balloonContentHeader: resource.name,
            balloonContentBody: getBalloonBody(resource),
            hintContent: resource.name
        }, {
            preset: CATEGORIES[resource.category].preset
        });
    });
    renderResources();
}

resourceList.addEventListener('click', function (event) {
    const card = event.target.closest('.resource-card');
    if (card) {
        openResource(Number(card.dataset.index));
    }
});

document.getElementById('resource-search').addEventListener('submit',
    function (event) {
        event.preventDefault();
        renderResources();
    });

resourceQuery.addEventListener('input', renderResources);
resourceFilters.addEventListener('change', renderResources);

if (typeof ymaps !== 'undefined') {
    ymaps.ready(initMap);
} else {
    document.getElementById('map').innerHTML = '<p class="p-3">Не удалось ' +
        'загрузить Яндекс.Карты. Список ресурсов доступен справа.</p>';
    renderResources();
}
