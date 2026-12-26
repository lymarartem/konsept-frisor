const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const data = require('../js/bestill-data.js');
const { SLOTS, validate, isPastSlot, earliestDate } = require('../js/bestill-validate.js');
const { TEXTS, FIELDS } = require('../js/bestill.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

// 26 декабря 2026, 12:00 по местному времени.
const now = new Date(2026, 11, 26, 12, 0);
const good = {
  service: data.services[0].id,
  master: data.masters[0].id,
  date: '2026-12-28',
  time: '10:00',
  name: 'Kari Nordmann',
  phone: '+47 912 34 567'
};
const check = (changes, at = now) => validate({ ...good, ...changes }, at, data);

test('правильно заполненная форма проходит', () => {
  assert.deepStrictEqual(check({}), {});
});

test('пустая форма даёт ошибку у каждого поля', () => {
  assert.deepStrictEqual(Object.keys(validate({}, now, data)).sort(), [...FIELDS].sort());
});

test('неизвестные услуга и мастер не принимаются', () => {
  assert.deepStrictEqual(check({ service: 'x', master: 'y' }), {
    service: 'serviceRequired',
    master: 'masterRequired'
  });
});

test('прошедшая и несуществующая дата не принимаются', () => {
  assert.strictEqual(check({ date: '2026-12-25' }).date, 'datePast');
  assert.strictEqual(check({ date: '2027-02-30' }).date, 'dateInvalid');
  assert.strictEqual(check({ date: '28.12.2026' }).date, 'dateInvalid');
  assert.deepStrictEqual(check({ date: '2026-12-25', time: '' }), { date: 'datePast' });
});

test('сегодня прошедшее и текущее время не принимаются', () => {
  assert.strictEqual(check({ date: '2026-12-26', time: '11:30' }).time, 'timePast');
  assert.strictEqual(check({ date: '2026-12-26', time: '12:00' }).time, 'timePast');
  assert.deepStrictEqual(check({ date: '2026-12-26', time: '12:30' }), {});
  assert.strictEqual(isPastSlot('2026-12-27', '09:00', now), false);
});

test('когда часы на сегодня кончились, ближайшая дата — завтра', () => {
  const evening = new Date(2026, 11, 31, 18, 0);
  assert.strictEqual(earliestDate(now), '2026-12-26');
  assert.strictEqual(earliestDate(evening), '2027-01-01');
  assert.deepStrictEqual(check({ date: '2026-12-31', time: '' }, evening), { date: 'dateFull' });
});

test('время вне списка не принимается', () => {
  assert.strictEqual(SLOTS[0], '09:00');
  assert.strictEqual(SLOTS[SLOTS.length - 1], '17:00');
  assert.strictEqual(check({ time: '03:15' }).time, 'timeRequired');
});

test('имя и телефон', () => {
  assert.strictEqual(check({ name: '   ' }).name, 'nameRequired');
  assert.strictEqual(check({ name: '12' }).name, 'nameInvalid');
  assert.deepStrictEqual(check({ name: 'Åse' }), {});
  assert.strictEqual(check({ phone: '' }).phone, 'phoneRequired');
  assert.strictEqual(check({ phone: '1234567' }).phone, 'phoneInvalid');
  assert.strictEqual(check({ phone: 'ring 91234567' }).phone, 'phoneInvalid');
  assert.deepStrictEqual(check({ phone: '91234567' }), {});
});

test('тексты и ошибки есть на NO и EN', () => {
  assert.deepStrictEqual(Object.keys(TEXTS.no).sort(), Object.keys(TEXTS.en).sort());
  const codes = read('js/bestill-validate.js').match(/'[a-z]+(Required|Invalid|Past|Full)'/g);
  const inMarkup = [...read('bestill.html').matchAll(/data-text="(\w+)"/g)].map((m) => m[1]);
  for (const key of [...codes.map((c) => c.slice(1, -1)), ...inMarkup]) {
    assert.ok(TEXTS.no[key] && TEXTS.en[key], key);
  }
  for (const item of [...data.services, ...data.masters]) {
    assert.ok(item.no && item.en, item.id);
  }
});

test('в коде страницы нет отправки и сохранения данных', () => {
  const code = ['js/bestill.js', 'js/bestill-validate.js', 'js/bestill-data.js'].map(read).join('\n');
  assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|cookie|indexedDB/);
  const html = read('bestill.html');
  assert.doesNotMatch(html, /<(input|select)[^>]*\sname=|\saction=|https?:\/\//);
  assert.match(code, /preventDefault\(\)/);
});

test('у каждого поля есть подпись и место для ошибки', () => {
  const html = read('bestill.html');
  for (const field of FIELDS) {
    assert.ok(html.includes(`for="${field}"`), field);
    assert.ok(html.includes(`aria-describedby="${field}-error"`), field);
    assert.ok(html.includes(`id="${field}-error"`), field);
  }
});
