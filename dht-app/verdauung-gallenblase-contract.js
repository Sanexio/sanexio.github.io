/**
 * DHTVOR9 verdauung-gallenblase — Lehrversuch gallenblase_konz (JS-Rechenkern).
 */
import {
  BOUNDS,
  GALLENBLASE_KONZ_LAB_ID,
  INVALID_RANGE_HINT,
  gallenblaseKonzMetric,
  gallenblaseKonzValues,
} from './verdauung-gallenblase-kern.js';

const SOURCES = [
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
  'https://doi.org/10.1152/physrev.1987.67.1.189',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-carbohydrates-proteins-lipids-nucleic-acids-and-water',
];

export function applyVerdauungGallenblaseContract(labs) {
  if (labs.some(item => item.id === GALLENBLASE_KONZ_LAB_ID)) return;

  labs.push({
    id: GALLENBLASE_KONZ_LAB_ID,
    jsEvaluate: true,
    organTerms: ['gallenblase', 'galle', 'verdauung', 'leber', 'cck', 'cholecystokinin', 'eindickung'],
    title: 'Gallenblase · Eindickung und CCK-Entleerung im Lehrmodell',
    focus: 'Wasserresorption und postprandiale Kontraktion',
    femaleFocus: 'Gallenblase',
    note: 'Didaktisches Modell für Speichervolumen nach Eindickung und entleerte Menge aus CCK-gesteuerter ejection_fraction. '
      + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.',
    sources: SOURCES,
    controls: [
      {
        label: 'Galle in die Gallenblase (vor Eindickung, Modell)',
        unit: 'ml',
        min: BOUNDS.bile_into_gallbladder_ml[0],
        max: BOUNDS.bile_into_gallbladder_ml[1],
        step: 10,
        value: 320,
        femaleOnly: false,
      },
      {
        label: 'Eindickungsfaktor (Modell)',
        unit: '1',
        min: BOUNDS.concentration_factor[0],
        max: BOUNDS.concentration_factor[1],
        step: 0.5,
        value: 8,
        femaleOnly: false,
      },
      {
        label: 'CCK-Antrieb nach Mahlzeit (0–1, Modell)',
        unit: '1',
        min: BOUNDS.CCK_drive_fraction[0],
        max: BOUNDS.CCK_drive_fraction[1],
        step: 0.05,
        value: 0,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modell: gespeichertes Volumen', unit: 'ml', digits: 2, femaleOnly: false },
      { label: 'Modell: entleerte Menge', unit: 'ml', digits: 2, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'verdauung-gallenblase-konz',
    figureRange: [20, 60],
    group: 'Physiologie',
    chart: false,
    notice:
      'Formeln gemäß DHTVOR9-Modell: stored_volume=bile_ml/factor; '
      + 'ejection_fraction=0,15+0,6·CCK; ejected=stored·ejection_fraction.',
    computeMetric: (metricIndex, values) => gallenblaseKonzMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!gallenblaseKonzValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { GALLENBLASE_KONZ_LAB_ID };