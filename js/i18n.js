/*
 * Переводы NO / EN. Обычный скрипт (не модуль), чтобы сайт открывался прямо с диска.
 *
 * Подключение на странице:  <script src="js/i18n.js" defer></script>
 * Переключатель:            <button type="button" data-set-lang="no">NO</button>
 *                           <button type="button" data-set-lang="en">EN</button>
 * Разметка:                 data-i18n="ключ"             — текст элемента (в том числе <title>)
 *                           data-i18n-title="ключ"       — атрибут title
 *                           data-i18n-alt="ключ"         — атрибут alt
 *                           data-i18n-aria-label="ключ"  — атрибут aria-label
 *
 * Новые строки добавляются в оба словаря ниже.
 */
(function () {
  'use strict';

  var translations = {
    no: {
      'lang.switcher': 'Velg språk'
    },
    en: {
      'lang.switcher': 'Choose language'
    }
  };

  var DEFAULT_LANG = 'no';
  var STORAGE_KEY = 'lang';
  var HTML_LANG = { no: 'nb', en: 'en' };
  var ATTRIBUTES = ['title', 'alt', 'aria-label'];

  var current = readStored();

  function isSupported(lang) {
    return Object.prototype.hasOwnProperty.call(translations, lang);
  }

  // localStorage может быть недоступен (приватный режим, запрет в настройках).
  function readStored() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      return isSupported(stored) ? stored : DEFAULT_LANG;
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function store(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Язык всё равно переключится, просто не запомнится.
    }
  }

  function translate(selectorAttribute, write) {
    document.querySelectorAll('[' + selectorAttribute + ']').forEach(function (element) {
      var value = translations[current][element.getAttribute(selectorAttribute)];
      // Без перевода оставляем то, что уже есть в разметке.
      if (value !== undefined) write(element, value);
    });
  }

  function apply() {
    document.documentElement.lang = HTML_LANG[current];

    translate('data-i18n', function (element, value) {
      element.textContent = value;
    });
    ATTRIBUTES.forEach(function (name) {
      translate('data-i18n-' + name, function (element, value) {
        element.setAttribute(name, value);
      });
    });

    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-set-lang') === current));
    });
  }

  // Кнопки <button> сами превращают Enter и пробел в click.
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-set-lang]');
    if (!button) return;
    var lang = button.getAttribute('data-set-lang');
    if (!isSupported(lang)) return;
    current = lang;
    store(lang);
    apply();
  });

  // Возврат кнопкой «назад» достаёт страницу из кеша со старым языком.
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    current = readStored();
    apply();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }

  window.I18N = { translations: translations };
})();
