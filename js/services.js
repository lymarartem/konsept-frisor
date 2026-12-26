// Единственный список услуг: его читают страница «Tjenester» и форма записи.
// Браузер: window.SERVICE_GROUPS. Node: require('./services.js').
// Цен здесь нет намеренно. Длительность — в минутах.
(function (root) {
  'use strict';

  var SERVICE_GROUPS = [
    {
      id: 'klipp',
      name: { no: 'Klipp', en: 'Haircuts' },
      services: [
        {
          id: 'herreklipp',
          name: { no: 'Herreklipp', en: 'Classic haircut' },
          description: {
            no: 'Vask, klipp med saks og maskin, og enkel styling.',
            en: 'Wash, scissor and clipper cut, and simple styling.'
          },
          duration: 45
        },
        {
          id: 'maskinklipp',
          name: { no: 'Maskinklipp', en: 'Clipper cut' },
          description: {
            no: 'Jevn klipp med maskin over hele hodet.',
            en: 'An even clipper cut all over.'
          },
          duration: 20
        },
        {
          id: 'barneklipp',
          name: { no: 'Barneklipp', en: 'Children’s haircut' },
          description: {
            no: 'Rolig klipp for barn under 12 år.',
            en: 'A relaxed cut for children under 12.'
          },
          duration: 30
        }
      ]
    },
    {
      id: 'skjegg',
      name: { no: 'Skjegg', en: 'Beard' },
      services: [
        {
          id: 'skjeggtrim',
          name: { no: 'Skjeggtrim', en: 'Beard trim' },
          description: {
            no: 'Forming og trimming av skjegget med maskin og saks.',
            en: 'Shaping and trimming with clippers and scissors.'
          },
          duration: 20
        },
        {
          id: 'barbering',
          name: { no: 'Barbering med kniv', en: 'Straight razor shave' },
          description: {
            no: 'Tradisjonell barbering med varme håndklær.',
            en: 'A traditional shave with hot towels.'
          },
          duration: 40
        }
      ]
    },
    {
      id: 'pleie',
      name: { no: 'Pleie', en: 'Care' },
      services: [
        {
          id: 'hodebunnspleie',
          name: { no: 'Hodebunnspleie', en: 'Scalp treatment' },
          description: {
            no: 'Dyprens og massasje av hodebunnen.',
            en: 'Deep cleanse and scalp massage.'
          },
          duration: 30
        },
        {
          id: 'ansiktspleie',
          name: { no: 'Ansiktspleie', en: 'Facial care' },
          description: {
            no: 'Rens, varmt håndkle og fuktighetskrem.',
            en: 'Cleanse, hot towel and moisturiser.'
          },
          duration: 30
        }
      ]
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SERVICE_GROUPS;
  } else {
    root.SERVICE_GROUPS = SERVICE_GROUPS;
  }
})(this);
