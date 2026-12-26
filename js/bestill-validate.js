// Проверка полей формы записи. Без DOM, чтобы тестировать в Node.
// Даты и время считаются в местном времени браузера.
(function (root) {
  // Демо-часы записи: с 09:00 до 17:00 с шагом 30 минут.
  var SLOTS = [];
  for (var m = 9 * 60; m <= 17 * 60; m += 30) {
    SLOTS.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60));
  }

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function toDateValue(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function isRealDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return false;
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return toDateValue(date) === value;
  }

  function isPastSlot(dateValue, time, now) {
    var today = toDateValue(now);
    if (dateValue !== today) return dateValue < today;
    var current = pad(now.getHours()) + ':' + pad(now.getMinutes());
    return time <= current;
  }

  function hasFreeSlot(dateValue, now) {
    return SLOTS.some(function (time) {
      return !isPastSlot(dateValue, time, now);
    });
  }

  function earliestDate(now) {
    var today = toDateValue(now);
    if (hasFreeSlot(today, now)) return today;
    return toDateValue(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  }

  function isPhone(value) {
    if (!/^\+?[\d\s()-]+$/.test(value)) return false;
    var digits = value.replace(/\D/g, '').length;
    return digits >= 8 && digits <= 15;
  }

  function has(list, id) {
    return list.some(function (item) {
      return item.id === id;
    });
  }

  // Возвращает { поле: код ошибки }. Пустой объект — ошибок нет.
  function validate(values, now, data) {
    var errors = {};
    var date = values.date || '';
    var time = values.time || '';
    var name = (values.name || '').trim();
    var phone = (values.phone || '').trim();

    if (!has(data.services, values.service)) errors.service = 'serviceRequired';
    if (!has(data.masters, values.master)) errors.master = 'masterRequired';

    if (!date) errors.date = 'dateRequired';
    else if (!isRealDate(date)) errors.date = 'dateInvalid';
    else if (date < toDateValue(now)) errors.date = 'datePast';
    else if (!hasFreeSlot(date, now)) errors.date = 'dateFull';

    // Если на выбранную дату все часы закрыты, ошибка у времени не нужна.
    if (!time) {
      if (errors.date !== 'datePast' && errors.date !== 'dateFull') errors.time = 'timeRequired';
    } else if (SLOTS.indexOf(time) === -1) {
      errors.time = 'timeRequired';
    } else if (!errors.date && isPastSlot(date, time, now)) {
      errors.time = 'timePast';
    }

    if (!name) errors.name = 'nameRequired';
    else if (name.length < 2 || !/\p{L}/u.test(name)) errors.name = 'nameInvalid';

    if (!phone) errors.phone = 'phoneRequired';
    else if (!isPhone(phone)) errors.phone = 'phoneInvalid';

    return errors;
  }

  var api = {
    SLOTS: SLOTS,
    toDateValue: toDateValue,
    isPastSlot: isPastSlot,
    earliestDate: earliestDate,
    validate: validate
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BookingValidation = api;
})(this);
