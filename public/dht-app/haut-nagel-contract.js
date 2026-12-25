/**
 * DHTVOR6 haut-nagel — Lehrversuch nagel_wachstum (JS-Rechenkern).
 */
import {
  BOUNDARY_NOTICE,
  GROWTH_MAX,
  GROWTH_MIN,
  HAUT_NAGEL_LAB_ID,
  INVALID_RANGE_HINT,
  PLATE_LEN_MAX,
  PLATE_LEN_MIN,
  areNagelWachstumInputsValid,
  nagelWachstumMetric,
} from './haut-nagel-kern.js';

const SOURCES = [
  'https://doi.org/10.1111/j.1468-3083.2009.03605.x',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/5-1-layers-of-the-skin',
  'https://doi.org/10.1111/ijd.12014',
];

export function applyHautNagelContract(labs) {
  if (labs.some(item => item.id === HAUT_NAGEL_LAB_ID)) return;

  labs.push({
    id: HAUT_NAGEL_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'nagel',
      'nail',
      'finger',
      'zehe',
      'matrix',
      'nagelplatte',
      'nagelbett',
      'lunula',
      'haut',
      'integument',
    ],
    title: 'Nagel · Wachstum und Erneuerungszeit',
    focus: 'Nagelmatrix, Platte und Nagelbett',
    femaleFocus: 'Nagel und Nagelplatte',
    note: 'Erneuerungszeit aus Wachstumsrate und Plattenlänge im Lehrmodell.',
    sources: SOURCES,
    controls: [
      {
        label: 'Wachstumsrate im Modell',
        unit: 'mm/Tag',
        min: GROWTH_MIN,
        max: GROWTH_MAX,
        step: 0.01,
        value: 0.1,
        femaleOnly: false,
      },
      {
        label: 'Nagelplattenlänge im Modell',
        unit: 'mm',
        min: PLATE_LEN_MIN,
        max: PLATE_LEN_MAX,
        step: 0.5,
        value: 16,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modellierte Erneuerungszeit', unit: 'Tage', digits: 1, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'haut-nagel-wachstum',
    figureRange: [80, 320],
    group: 'Physiologie',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => nagelWachstumMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areNagelWachstumInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { HAUT_NAGEL_LAB_ID };