// Страница «Tjenester»: выводит услуги из services.js и переключает NO / EN.
(function (root) {
  'use strict';

  var TEXT = {
    no: {
      title: 'Tjenester – Messing & Mose',
      heading: 'Tjenester',
      intro: 'Klipp, skjegg og pleie. Velg det som passer deg.',
      duration: 'Varighet',
      minutes: 'min',
      language: 'Språk'
    },
    en: {
      title: 'Services – Messing & Mose',
      heading: 'Services',
      intro: 'Haircuts, beard and care. Choose what suits you.',
      duration: 'Duration',
      minutes: 'min',
      language: 'Language'
    }
  };

  // Тексты берутся только из наших файлов, поэтому не экранируются.
  function renderServices(groups, lang) {
    var text = TEXT[lang];
    return groups.map(function (group) {
      var items = group.services.map(function (service) {
        return '<li class="service">' +
          '<h3>' + service.name[lang] + '</h3>' +
          '<p>' + service.description[lang] + '</p>' +
          '<p class="duration">' + text.duration + ': ' +
          service.duration + ' ' + text.minutes + '</p>' +
          '</li>';
      }).join('');
      return '<section id="' + group.id + '">' +
        '<h2>' + group.name[lang] + '</h2>' +
        '<ul>' + items + '</ul>' +
        '</section>';
    }).join('');
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TEXT: TEXT, renderServices: renderServices };
    return;
  }

  var doc = root.document;
  var buttons = doc.querySelectorAll('[data-lang]');

  function show(lang) {
    var text = TEXT[lang];
    doc.documentElement.lang = lang;
    doc.title = text.title;
    doc.getElementById('heading').textContent = text.heading;
    doc.getElementById('intro').textContent = text.intro;
    doc.getElementById('languages').setAttribute('aria-label', text.language);
    doc.getElementById('services').innerHTML = renderServices(root.SERVICE_GROUPS, lang);
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
  }

  // localStorage может быть недоступен (приватный режим, запрет в настройках).
  var saved;
  try { saved = root.localStorage.getItem('lang'); } catch (e) { saved = null; }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      show(button.dataset.lang);
      try { root.localStorage.setItem('lang', button.dataset.lang); } catch (e) { /* не запоминаем */ }
    });
  });

  show(saved === 'en' ? 'en' : 'no');
})(this);
