// ЗАГЛУШКИ: списки надо заменить на те же услуги и тех же мастеров,
// что на остальных страницах (их нет в этой ветке).
(function (root) {
  var data = {
    services: [
      { id: 'service-1', no: 'Dameklipp (eksempel)', en: "Women's cut (example)" },
      { id: 'service-2', no: 'Herreklipp (eksempel)', en: "Men's cut (example)" },
      { id: 'service-3', no: 'Farging (eksempel)', en: 'Colouring (example)' }
    ],
    masters: [
      { id: 'master-1', no: 'Frisør 1 (oppdiktet)', en: 'Stylist 1 (fictional)' },
      { id: 'master-2', no: 'Frisør 2 (oppdiktet)', en: 'Stylist 2 (fictional)' },
      { id: 'master-3', no: 'Frisør 3 (oppdiktet)', en: 'Stylist 3 (fictional)' }
    ]
  };

  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.BOOKING_DATA = data;
})(this);
