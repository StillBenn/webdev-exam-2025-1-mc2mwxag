// Функции для работы с API экзаменационного задания

const API_HOST = 'https://web-basics-api-gagashaggy.msk1.amvera.tech';
const API_URL = API_HOST + '/exam/api';
const API_KEY = '791b4ad2-027b-379a-b1e6-b597c98b792e';

// Общая функция запроса. Ключ всегда передаётся в строке запроса.
async function apiRequest(path, method, body) {
    const url = API_URL + path + '?api_key=' + API_KEY;
    const options = { method: method || 'GET' };

    if (body) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(url, options);
    } catch (error) {
        throw new Error('Не удалось связаться с сервером');
    }

    let data = {};
    try {
        data = await response.json();
    } catch (error) {
        data = {};
    }
    if (!response.ok || data.error) {
        throw new Error(data.error || 'Ошибка сервера: ' + response.status);
    }
    return data;
}

function getCourses() {
    return apiRequest('/courses');
}

function getTutors() {
    return apiRequest('/tutors');
}

function getOrders() {
    return apiRequest('/orders');
}

function createOrder(order) {
    return apiRequest('/orders', 'POST', order);
}

function updateOrder(id, order) {
    return apiRequest('/orders/' + id, 'PUT', order);
}

function deleteOrder(id) {
    return apiRequest('/orders/' + id, 'DELETE');
}
