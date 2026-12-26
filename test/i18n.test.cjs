// .cjs и vm: тест не зависит от поля "type" в package.json.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'js', 'i18n.js'), 'utf8');

function element(attributes) {
  return {
    attributes: { ...attributes },
    textContent: 'исходный текст',
    getAttribute(name) { return this.attributes[name] ?? null; },
    setAttribute(name, value) { this.attributes[name] = value; },
    closest(selector) { return selector.slice(1, -1) in this.attributes ? this : null; },
  };
}

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
  };
}

// Одна «загрузка страницы» с минимальной заменой DOM.
function loadPage(elements = [], storage = memoryStorage()) {
  const listeners = {};
  const listen = (type, handler) => { listeners[type] = handler; };
  const document = {
    readyState: 'complete',
    documentElement: { lang: '' },
    addEventListener: listen,
    querySelectorAll: (selector) =>
      elements.filter((el) => selector.slice(1, -1) in el.attributes),
  };
  const window = { localStorage: storage, addEventListener: listen };
  vm.runInNewContext(source, { window, document });

  return {
    document,
    window,
    listeners,
    click: (target) => listeners.click({ target }),
    translations: window.I18N.translations,
  };
}

function markupKeys(html) {
  return [...html.matchAll(/\sdata-i18n(?:-title|-alt|-aria-label)?\s*=\s*(["'])(.*?)\1/g)]
    .map((match) => match[2]);
}

const { translations } = loadPage();

test('наборы ключей NO и EN совпадают', () => {
  assert.deepEqual(Object.keys(translations.no).sort(), Object.keys(translations.en).sort());
});

test('пустых переводов нет', () => {
  for (const [lang, strings] of Object.entries(translations)) {
    for (const [key, value] of Object.entries(strings)) {
      assert.ok(value.trim(), `${lang}: ${key}`);
    }
  }
});

test('у каждого ключа в разметке есть перевод', () => {
  const pages = fs.readdirSync(root).filter((name) => name.endsWith('.html'));
  for (const page of pages) {
    for (const key of markupKeys(fs.readFileSync(path.join(root, page), 'utf8'))) {
      for (const lang of ['no', 'en']) {
        assert.ok(Object.hasOwn(translations[lang], key), `${page}: нет ${lang} для «${key}»`);
      }
    }
  }
});

test('поиск ключей видит все четыре вида атрибутов', () => {
  const html = '<a data-i18n="a" data-i18n-title="b"><img data-i18n-alt=\'c\'>'
    + '<nav data-i18n-aria-label="d"></nav><button data-set-lang="en">';
  assert.deepEqual(markupKeys(html), ['a', 'b', 'c', 'd']);
});

test('по умолчанию норвежский, переключатель меняет lang, тексты и атрибуты', () => {
  const key = 'lang.switcher';
  const text = element({ 'data-i18n': key });
  const attributes = element({
    'data-i18n-title': key,
    'data-i18n-alt': key,
    'data-i18n-aria-label': key,
  });
  const no = element({ 'data-set-lang': 'no' });
  const en = element({ 'data-set-lang': 'en' });
  const page = loadPage([text, attributes, no, en]);

  assert.equal(page.document.documentElement.lang, 'nb');
  assert.equal(text.textContent, 'Velg språk');
  assert.equal(no.attributes['aria-pressed'], 'true');
  assert.equal(en.attributes['aria-pressed'], 'false');

  page.click(en);

  assert.equal(page.document.documentElement.lang, 'en');
  assert.equal(text.textContent, 'Choose language');
  for (const name of ['title', 'alt', 'aria-label']) {
    assert.equal(attributes.attributes[name], 'Choose language', name);
  }
  assert.equal(no.attributes['aria-pressed'], 'false');
  assert.equal(en.attributes['aria-pressed'], 'true');
});

test('выбор сохраняется после новой загрузки страницы', () => {
  const storage = memoryStorage();
  const en = element({ 'data-set-lang': 'en' });
  loadPage([en], storage).click(en);

  assert.equal(loadPage([], storage).document.documentElement.lang, 'en');
});

test('страница из кеша «назад» берёт актуальный язык', () => {
  const storage = memoryStorage();
  const page = loadPage([], storage);
  storage.setItem('lang', 'en');
  page.listeners.pageshow({ persisted: true });

  assert.equal(page.document.documentElement.lang, 'en');
});

test('без localStorage переключение всё равно работает', () => {
  const broken = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); },
  };
  const en = element({ 'data-set-lang': 'en' });
  const page = loadPage([en], broken);
  page.click(en);

  assert.equal(page.document.documentElement.lang, 'en');
});

test('ключ без перевода не стирает текст разметки', () => {
  const unknown = element({ 'data-i18n': 'нет.такого' });
  loadPage([unknown]);

  assert.equal(unknown.textContent, 'исходный текст');
});
