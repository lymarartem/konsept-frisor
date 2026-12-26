// Страница «Bestill time»: демо-форма. Данные никуда не отправляются и не сохраняются.
(function (root) {
  var TEXTS = {
    no: {
      pageTitle: 'Bestill time – demo',
      heading: 'Bestill time',
      intro: 'Dette er en demo. Ingen bestilling blir sendt. Alle feltene må fylles ut.',
      language: 'Språk',
      service: 'Tjeneste',
      master: 'Frisør',
      date: 'Dato',
      time: 'Klokkeslett',
      name: 'Navn',
      phone: 'Telefon',
      choose: 'Velg …',
      submit: 'Bestill time',
      errorSummary: 'Rett opp disse feilene:',
      success: 'Dette er en demo – bestillingen sendes ikke. Ingen opplysninger er lagret.',
      serviceRequired: 'Velg en tjeneste.',
      masterRequired: 'Velg en frisør.',
      dateRequired: 'Velg en dato.',
      dateInvalid: 'Skriv inn en gyldig dato.',
      datePast: 'Datoen har passert. Velg i dag eller en senere dato.',
      dateFull: 'Det er ingen ledige tider igjen i dag. Velg en senere dato.',
      timeRequired: 'Velg et klokkeslett.',
      timePast: 'Klokkeslettet har passert. Velg et senere tidspunkt.',
      nameRequired: 'Skriv inn navnet ditt.',
      nameInvalid: 'Navnet må ha minst to tegn og inneholde bokstaver.',
      phoneRequired: 'Skriv inn telefonnummeret ditt.',
      phoneInvalid: 'Skriv inn et gyldig telefonnummer med 8 til 15 sifre.'
    },
    en: {
      pageTitle: 'Book an appointment – demo',
      heading: 'Book an appointment',
      intro: 'This is a demo. No booking is sent. All fields are required.',
      language: 'Language',
      service: 'Service',
      master: 'Stylist',
      date: 'Date',
      time: 'Time',
      name: 'Name',
      phone: 'Phone',
      choose: 'Choose …',
      submit: 'Book appointment',
      errorSummary: 'Please fix these errors:',
      success: 'This is a demo – the booking is not sent. No information has been saved.',
      serviceRequired: 'Choose a service.',
      masterRequired: 'Choose a stylist.',
      dateRequired: 'Choose a date.',
      dateInvalid: 'Enter a valid date.',
      datePast: 'That date has passed. Choose today or a later date.',
      dateFull: 'There are no times left today. Choose a later date.',
      timeRequired: 'Choose a time.',
      timePast: 'That time has passed. Choose a later time.',
      nameRequired: 'Enter your name.',
      nameInvalid: 'The name must have at least two characters and contain letters.',
      phoneRequired: 'Enter your phone number.',
      phoneInvalid: 'Enter a valid phone number with 8 to 15 digits.'
    }
  };

  var FIELDS = ['service', 'master', 'date', 'time', 'name', 'phone'];

  function init(doc, validation, data) {
    var lang = 'no';
    var errors = {};
    var sent = false;

    function byId(id) {
      return doc.getElementById(id);
    }

    function option(value, label) {
      var el = doc.createElement('option');
      el.value = value;
      el.textContent = label;
      return el;
    }

    function fillSelect(select, items) {
      var chosen = select.value;
      select.textContent = '';
      select.appendChild(option('', TEXTS[lang].choose));
      items.forEach(function (item) {
        select.appendChild(option(item.id, item[lang]));
      });
      select.value = chosen;
    }

    // Прошедшие даты закрывает min, прошедшие часы — disabled.
    function fillTimes() {
      var now = new Date();
      var date = byId('date').value;
      var select = byId('time');
      var chosen = select.value;
      byId('date').min = validation.earliestDate(now);
      select.textContent = '';
      select.appendChild(option('', TEXTS[lang].choose));
      validation.SLOTS.forEach(function (time) {
        var el = option(time, time);
        el.disabled = Boolean(date) && validation.isPastSlot(date, time, now);
        select.appendChild(el);
        if (time === chosen && !el.disabled) select.value = chosen;
      });
    }

    function showErrors() {
      var list = byId('error-list');
      list.textContent = '';
      FIELDS.forEach(function (field) {
        var code = errors[field];
        var message = code ? TEXTS[lang][code] : '';
        byId(field).setAttribute('aria-invalid', code ? 'true' : 'false');
        byId(field + '-error').textContent = message;
        if (!code) return;
        var item = doc.createElement('li');
        var link = doc.createElement('a');
        link.href = '#' + field;
        link.textContent = message;
        link.addEventListener('click', function (event) {
          event.preventDefault();
          byId(field).focus();
        });
        item.appendChild(link);
        list.appendChild(item);
      });
      byId('error-summary').hidden = list.children.length === 0;
    }

    function setSent(value) {
      sent = value;
      byId('status').textContent = sent ? TEXTS[lang].success : '';
    }

    function render() {
      doc.documentElement.lang = lang === 'no' ? 'nb' : 'en';
      doc.title = TEXTS[lang].pageTitle;
      doc.querySelectorAll('[data-text]').forEach(function (el) {
        el.textContent = TEXTS[lang][el.getAttribute('data-text')];
      });
      byId('language').setAttribute('aria-label', TEXTS[lang].language);
      doc.querySelectorAll('[data-lang]').forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
      });
      fillSelect(byId('service'), data.services);
      fillSelect(byId('master'), data.masters);
      fillTimes();
      showErrors();
      setSent(sent);
    }

    doc.querySelectorAll('[data-lang]').forEach(function (button) {
      button.addEventListener('click', function () {
        lang = button.getAttribute('data-lang');
        render();
      });
    });

    byId('date').addEventListener('change', fillTimes);
    // Страницу могли долго держать открытой. Список не пересобираем,
    // чтобы не закрыть выбор на телефоне.
    byId('time').addEventListener('focus', function () {
      var now = new Date();
      var date = byId('date').value;
      Array.prototype.forEach.call(byId('time').options, function (el) {
        if (el.value && date) el.disabled = validation.isPastSlot(date, el.value, now);
      });
    });
    byId('booking').addEventListener('input', function () {
      setSent(false);
    });

    byId('booking').addEventListener('submit', function (event) {
      event.preventDefault();
      var values = {};
      FIELDS.forEach(function (field) {
        values[field] = byId(field).value;
      });
      errors = validation.validate(values, new Date(), data);
      var ok = Object.keys(errors).length === 0;
      if (ok) byId('booking').reset();
      fillTimes();
      showErrors();
      setSent(ok);
      if (!ok) byId('error-summary').focus();
    });

    render();
    byId('submit').disabled = false;
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { TEXTS: TEXTS, FIELDS: FIELDS };
  } else {
    init(root.document, root.BookingValidation, root.BOOKING_DATA);
  }
})(this);
