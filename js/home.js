(function () {
  'use strict';

  var texts = {
    no: {
      'meta.title': 'Messing & Mose – konseptsalong på Frogner',
      'meta.description': 'Konseptside for en oppdiktet frisørsalong på Frogner i Oslo.',
      'lang.label': 'Velg språk',
      'hero.eyebrow': 'Frisørsalong på Frogner, Oslo',
      'hero.title': 'Hår med ro og håndverk',
      'hero.lead': 'Klipp, farge og stell i en rolig salong der vi tar oss tid til å lytte.',
      'hero.notice': 'Dette er et konseptprosjekt. Salongen, frisørene og adressen er oppdiktet.',
      'services.title': 'Tjenester',
      'services.cut.name': 'Klipp',
      'services.cut.text': 'Form som passer håret ditt og hverdagen din.',
      'services.colour.name': 'Farge',
      'services.colour.text': 'Fra diskrete nyanser til tydelige forandringer.',
      'services.care.name': 'Pleie',
      'services.care.text': 'Behandlinger som gir håret fukt og glans.',
      'services.link': 'Se alle tjenester',
      'team.title': 'Frisørene',
      'team.note': 'Personene under er oppdiktet for dette konseptet.',
      'team.one.name': 'Saga (oppdiktet)',
      'team.one.text': 'Liker myke linjer og klipp som er enkle å style hjemme.',
      'team.two.name': 'Birk (oppdiktet)',
      'team.two.text': 'Opptatt av korte frisyrer og presise detaljer.',
      'team.three.name': 'Linnea (oppdiktet)',
      'team.three.text': 'Jobber helst med farge og naturlige overganger.',
      'directions.title': 'Slik finner du oss',
      'directions.address': 'Eksempelgata 0, Frogner, Oslo (oppdiktet adresse)',
      'directions.transit': 'I konseptet ligger salongen på Frogner, vest for Oslo sentrum, et kort stykke å gå fra trikk og buss.',
      'directions.warning': 'Adressen finnes ikke, så ikke planlegg et besøk.',
      'footer.text': 'Messing & Mose er en oppdiktet salong.'
    },
    en: {
      'meta.title': 'Messing & Mose – a concept salon in Frogner',
      'meta.description': 'Concept page for a fictional hair salon in Frogner, Oslo.',
      'lang.label': 'Choose language',
      'hero.eyebrow': 'Hair salon in Frogner, Oslo',
      'hero.title': 'Hair, craft and calm',
      'hero.lead': 'Cuts, colour and care in a quiet salon where we take the time to listen.',
      'hero.notice': 'This is a concept project. The salon, the stylists and the address are fictional.',
      'services.title': 'Services',
      'services.cut.name': 'Cuts',
      'services.cut.text': 'A shape that suits your hair and your everyday life.',
      'services.colour.name': 'Colour',
      'services.colour.text': 'From subtle shades to clear changes.',
      'services.care.name': 'Care',
      'services.care.text': 'Treatments that give your hair moisture and shine.',
      'services.link': 'See all services',
      'team.title': 'The stylists',
      'team.note': 'The people below are made up for this concept.',
      'team.one.name': 'Saga (fictional)',
      'team.one.text': 'Likes soft lines and cuts that are easy to style at home.',
      'team.two.name': 'Birk (fictional)',
      'team.two.text': 'Keen on short styles and precise details.',
      'team.three.name': 'Linnea (fictional)',
      'team.three.text': 'Prefers working with colour and natural transitions.',
      'directions.title': 'How to find us',
      'directions.address': 'Eksempelgata 0, Frogner, Oslo (fictional address)',
      'directions.transit': 'In this concept the salon is in Frogner, west of central Oslo, a short walk from the tram and bus.',
      'directions.warning': 'The address does not exist, so please do not plan a visit.',
      'footer.text': 'Messing & Mose is a fictional salon.'
    }
  };

  var STORAGE_KEY = 'lang';
  var buttons = document.querySelectorAll('[data-lang]');

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  function apply(lang) {
    var dict = texts[lang];
    document.documentElement.lang = lang === 'no' ? 'nb' : lang;
    each('[data-i18n]', function (el) {
      el.textContent = dict[el.getAttribute('data-i18n')];
    });
    each('[data-i18n-content]', function (el) {
      el.setAttribute('content', dict[el.getAttribute('data-i18n-content')]);
    });
    each('[data-i18n-label]', function (el) {
      el.setAttribute('aria-label', dict[el.getAttribute('data-i18n-label')]);
    });
    Array.prototype.forEach.call(buttons, function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
    });
  }

  // localStorage kan være blokkert; siden skal virke uansett.
  function saved() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  Array.prototype.forEach.call(buttons, function (button) {
    button.addEventListener('click', function () {
      var lang = button.getAttribute('data-lang');
      apply(lang);
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {
        // Valget huskes ikke, men språket er byttet.
      }
    });
  });

  apply(saved() === 'en' ? 'en' : 'no');

  if (typeof window !== 'undefined') window.homeTexts = texts;
})();
