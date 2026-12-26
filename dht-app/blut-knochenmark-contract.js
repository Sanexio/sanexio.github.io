/**
 * DHTVOR9 blut-knochenmark — Lehrversuch erythropoese_tag (JS-Rechenkern).
 */
import {
  BLUT_KNOCHENMARK_ERY_LAB_ID,
  BOUNDS,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  areBlutKnochenmarkInputsValid,
  blutKnochenmarkEryMetric,
} from './blut-knochenmark-kern.js';

const SOURCES = [
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
  'https://www.ncbi.nlm.nih.gov/books/NBK470624/',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-1-erythrocytes',
];

export function applyBlutKnochenmarkContract(labs) {
  if (labs.some(item => item.id === BLUT_KNOCHENMARK_ERY_LAB_ID)) return;

  labs.push({
    id: BLUT_KNOCHENMARK_ERY_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'knochenmark',
      'hämatopoese',
      'haematopoiesis',
      'erythropoese',
      'erythrozyten',
      'retikulozyten',
      'blut',
      'mark',
      'bone marrow',
    ],
    title: 'Knochenmark · Hämatopoese und Erythrozytenumsatz',
    focus: 'Erythropoese im Mark und Retikulozytenfraktion',
    femaleFocus: 'Blutbildung und Erythrozytenmasse',
    note: 'Retikulozytenfraktion als Massenproxy bei kurzer Reifungszeit im didaktischen Modell.',
    sources: SOURCES,
    controls: [
      {
        label: 'Erythrozytenmasse im Modell',
        unit: 'g',
        min: BOUNDS.erythrocyte_mass_g[0],
        max: BOUNDS.erythrocyte_mass_g[1],
        step: 5,
        value: 180,
        femaleOnly: false,
      },
      {
        label: 'Retikulozytenfraktion',
        unit: 'relativ',
        min: BOUNDS.reticulocyte_fraction[0],
        max: BOUNDS.reticulocyte_fraction[1],
        step: 0.0005,
        value: 0.01,
        femaleOnly: false,
      },
      {
        label: 'Lebensdauer Erythrozyt',
        unit: 'd',
        min: BOUNDS.lifespan_days[0],
        max: BOUNDS.lifespan_days[1],
        step: 1,
        value: 120,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modellierte tägliche Neubildung', unit: 'g/d', digits: 2, femaleOnly: false },
      { label: 'Stationärer Tagesumsatz', unit: 'g/d', digits: 2, femaleOnly: false },
      { label: 'Produktionsdefizit (Umsatz − Neubildung)', unit: 'g/d', digits: 2, femaleOnly: false },
    ],
    figureMetric: 2,
    figureLike: 'blut-knochenmark-erythropoese',
    figureRange: [-2, 2],
    group: 'Physiologie',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => blutKnochenmarkEryMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areBlutKnochenmarkInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { BLUT_KNOCHENMARK_ERY_LAB_ID };