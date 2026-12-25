/**
 * DHTVOR6 reproduktion-vagina — Lehrversuch vagina_ph (JS-Rechenkern).
 */
import {
  BOUNDS,
  INVALID_RANGE_HINT,
  VAGINA_PH_LAB_ID,
  vaginaPhMetric,
  vaginaPhValues,
} from './reproduktion-vagina-kern.js';

const SOURCES = [
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/27-2-anatomy-and-physiology-of-the-female-reproductive-system',
  'https://doi.org/10.1016/j.contraception.2003.09.004',
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
];

export function applyReproduktionVaginaContract(labs) {
  if (labs.some(item => item.id === VAGINA_PH_LAB_ID)) return;

  labs.push({
    id: VAGINA_PH_LAB_ID,
    jsEvaluate: true,
    requiresFemale: true,
    organTerms: ['vagina', 'scheide', 'glykogen', 'laktobazillen', 'milchsäure', 'milchsaeure', 'fortpflanzung'],
    title: 'Vagina · Milchsäure und pH im Lehrmodell',
    focus: 'Plattenepithel, Glykogen und Laktobazillen',
    femaleFocus: 'Vagina',
    note: 'Didaktisches Modell für Milchsäurekonzentration und vaginalen pH aus Glykogen- und Laktobazillenindex. '
      + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.',
    sources: SOURCES,
    controls: [
      {
        label: 'Glykogenindex im Epithel (Modell)',
        unit: '1',
        min: BOUNDS.glycogen_index[0],
        max: BOUNDS.glycogen_index[1],
        step: 0.05,
        value: 0.9,
        femaleOnly: true,
      },
      {
        label: 'Laktobazillenindex (Modell)',
        unit: '1',
        min: BOUNDS.lactobacillus_index[0],
        max: BOUNDS.lactobacillus_index[1],
        step: 0.05,
        value: 0.85,
        femaleOnly: true,
      },
    ],
    metrics: [
      { label: 'Modell: vaginaler pH', unit: 'pH', digits: 3, femaleOnly: true },
      { label: 'Modell: Milchsäure', unit: 'mmol/L', digits: 2, femaleOnly: true },
    ],
    figureMetric: 0,
    figureLike: 'reproduktion-vagina-ph',
    figureRange: [3.8, 6.5],
    group: 'Physiologie',
    chart: false,
    notice:
      'Formeln gemäß DHTVOR6-Modell: lactate_mM = 10 + 80·gly·lacto; '
      + 'pH = 6,5 − 2,5·gly·lacto − 0,5·(1−lacto).',
    computeMetric: (metricIndex, values) => vaginaPhMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!vaginaPhValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { VAGINA_PH_LAB_ID };