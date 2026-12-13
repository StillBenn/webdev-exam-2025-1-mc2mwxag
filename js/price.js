// Расчёт стоимости заявки по формуле из задания (пункт 3.3.4)

// Праздничные дни в формате 'ММ-ДД'
const HOLIDAYS = [
    '01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07', '01-08',
    '02-23', '03-08', '05-01', '05-09', '06-12', '11-04'
];

function isWeekendOrHoliday(dateString) {
    const day = parseDate(dateString).getDay();
    return day === 0 || day === 6 || HOLIDAYS.includes(dateString.slice(5));
}

function getHour(time) {
    return Number(time.split(':')[0]);
}

function getMorningSurcharge(time) {
    const hour = getHour(time);
    return hour >= 9 && hour < 12 ? 400 : 0;
}

function getEveningSurcharge(time) {
    const hour = getHour(time);
    return hour >= 18 && hour < 20 ? 1000 : 0;
}

// Ранняя регистрация: занятия начинаются не раньше чем через месяц
function isEarlyRegistration(dateString) {
    const limit = new Date();
    const day = limit.getDate();
    limit.setHours(0, 0, 0, 0);
    limit.setMonth(limit.getMonth() + 1);
    // 31 января + месяц: вместо 3 марта берём последний день февраля
    if (limit.getDate() !== day) {
        limit.setDate(0);
    }
    return parseDate(dateString) >= limit;
}

/*
 * data: feePerHour, hours, weeks, date, time, persons, options.
 * Сначала считается базовая стоимость по формуле, затем применяются
 * процентные скидки и надбавки, в конце добавляются фиксированные суммы.
 * Возвращает итог и список применённых скидок/надбавок.
 */
function calculatePrice(data) {
    const options = data.options;
    const details = [];
    const multiplier = isWeekendOrHoliday(data.date) ? 1.5 : 1;
    const morning = getMorningSurcharge(data.time);
    const evening = getEveningSurcharge(data.time);

    let total = (data.feePerHour * data.hours * multiplier +
        morning + evening) * data.persons;

    if (multiplier > 1) {
        details.push('Выходной или праздничный день: ×1,5');
    }
    if (morning) {
        details.push('Утреннее занятие: +400 ₽ за студента');
    }
    if (evening) {
        details.push('Вечернее занятие: +1000 ₽ за студента');
    }

    if (options.early_registration) {
        total *= 0.9;
        details.push('Ранняя регистрация: −10%');
    }
    if (options.group_enrollment) {
        total *= 0.85;
        details.push('Групповая запись: −15%');
    }
    if (options.intensive_course) {
        total *= 1.2;
        details.push('Интенсивный курс: +20%');
    }
    if (options.excursions) {
        total *= 1.25;
        details.push('Культурные экскурсии: +25%');
    }
    if (options.interactive) {
        total *= 1.5;
        details.push('Интерактивная платформа: +50%');
    }

    if (options.supplementary) {
        total += 2000 * data.persons;
        details.push('Доп. материалы: +' +
            formatPrice(2000 * data.persons));
    }
    if (options.personalized) {
        total += 1500 * data.weeks;
        details.push('Индивидуальные занятия: +' +
            formatPrice(1500 * data.weeks));
    }
    if (options.assessment) {
        total += 300;
        details.push('Оценка уровня языка: +300 ₽');
    }

    return {
        total: Math.round(total),
        details: details
    };
}
