(function () {
  'use strict';

  var TEXTS = {
    no: {
      title: 'Kontakt – Konsept Frisør (konsept)',
      concept: 'Dette er en konseptside. Salongen finnes ikke, og kontaktopplysningene er oppdiktet.',
      navHome: 'Forside',
      navServices: 'Tjenester',
      navBook: 'Bestill time',
      navContact: 'Kontakt',
      heading: 'Kontakt',
      intro: 'Her finner du oss på Frogner i Oslo – i hvert fall på papiret.',
      detailsHeading: 'Kontaktopplysninger',
      addressLabel: 'Adresse',
      phoneLabel: 'Telefon',
      emailLabel: 'E-post',
      fakeNote: 'Adressen, telefonnummeret og e-postadressen virker ikke. De går ikke til noen virkelig person eller bedrift.',
      routeHeading: 'Slik kommer du til Frogner',
      routeIntro: 'Frogner ligger på vestkanten av Oslo sentrum, mellom Slottsparken og Frognerparken.',
      transitHeading: 'Kollektivt',
      transitText: 'Ta T-banen til Majorstuen eller Nationaltheatret, og gå videre eller bytt til trikk eller buss mot Frogner. Sjekk reisen på ruter.no.',
      walkHeading: 'Til fots',
      walkText: 'Fra Majorstuen eller Nationaltheatret er det omtrent 15–25 minutter å gå, avhengig av hvor på Frogner du skal.',
      bikeHeading: 'Sykkel',
      bikeText: 'Frogner er lett å nå på sykkel fra sentrum.',
      carHeading: 'Bil',
      carText: 'Det er få ledige parkeringsplasser på Frogner, så vi anbefaler å reise kollektivt.',
      footer: 'Konsept Frisør er et designkonsept, ikke en virkelig salong.'
    },
    en: {
      title: 'Contact – Konsept Frisør (concept)',
      concept: 'This is a concept page. The salon does not exist, and the contact details are made up.',
      navHome: 'Home',
      navServices: 'Services',
      navBook: 'Book a time',
      navContact: 'Contact',
      heading: 'Contact',
      intro: 'You will find us at Frogner in Oslo – on paper, at least.',
      detailsHeading: 'Contact details',
      addressLabel: 'Address',
      phoneLabel: 'Phone',
      emailLabel: 'E-mail',
      fakeNote: 'The address, phone number and e-mail address do not work. They do not lead to any real person or business.',
      routeHeading: 'How to get to Frogner',
      routeIntro: 'Frogner lies just west of central Oslo, between the Palace Park and Frogner Park.',
      transitHeading: 'Public transport',
      transitText: 'Take the metro to Majorstuen or Nationaltheatret, then walk or change to a tram or bus towards Frogner. Plan your trip at ruter.no.',
      walkHeading: 'On foot',
      walkText: 'From Majorstuen or Nationaltheatret it is roughly a 15–25 minute walk, depending on where in Frogner you are going.',
      bikeHeading: 'Bicycle',
      bikeText: 'Frogner is easy to reach by bike from the city centre.',
      carHeading: 'Car',
      carText: 'There are few free parking spaces in Frogner, so we recommend public transport.',
      footer: 'Konsept Frisør is a design concept, not a real salon.'
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TEXTS;
  }
  if (typeof document === 'undefined') return;

  var buttons = document.querySelectorAll('[data-lang]');

  function setLanguage(lang) {
    var texts = TEXTS[lang];
    document.documentElement.lang = lang === 'no' ? 'nb' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = texts[el.getAttribute('data-i18n')];
    });
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      var lang = button.getAttribute('data-lang');
      setLanguage(lang);
      // Storage can be blocked; the switch still works without it.
      try { localStorage.setItem('lang', lang); } catch (e) {}
    });
  });

  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  if (saved === 'en') setLanguage('en');
})();
