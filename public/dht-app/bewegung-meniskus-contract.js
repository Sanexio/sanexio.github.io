/**
 * DHTVOR6 bewegung-meniskus — Lehrversuch meniskus_druck (JS-Rechenkern).
 */
import {
  MENISKUS_DRUCK_LAB_ID,
  FORCE_MIN,
  FORCE_MAX,
  AREA_WITH_MIN,
  AREA_WITH_MAX,
  AREA_WITHOUT_MIN,
  AREA_WITHOUT_MAX,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  meniskusDruckMetric,
  areMeniskusDruckInputsValid,
} from './bewegung-meniskus-kern.js';

const SOURCES = [
  'https://doi.org/10.2106/00004623-197557040-00001',
  'https://doi.org/10.1016/0021-9290(93)90015-5',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/4-3-connective-tissue-anchors-and-supports',
];

export function applyBewegungMeniskusContract(labs) {
  if (labs.some(item => item.id === MENISKUS_DRUCK_LAB_ID)) return;

  labs.push({
    id: MENISKUS_DRUCK_LAB_ID,
    jsEvaluate: true,
    organTerms: ['menisk', 'knie', 'tibia', 'femur', 'gelenk', 'faserknorpel', 'knorpel', 'patella', 'kontaktfläche'],
    title: 'Meniskus · Kontaktfläche und Gelenkdruck',
    focus: 'Knie und Meniskus',
    femaleFocus: 'Knie und Meniskus',
    note: 'Schematischer Gelenkflächendruck mit und ohne Meniskus-Flächenannahme im Lastverteilungsmodell.',
    sources: SOURCES,
    controls: [
      {
        label: 'Axialkraft am Knie im Modell',
        unit: 'N',
        min: FORCE_MIN,
        max: FORCE_MAX,
        step: 50,
        value: 3000,
        femaleOnly: false,
      },
      {
        label: 'Kontaktfläche mit Meniskus',
        unit: 'mm²',
        min: AREA_WITH_MIN,
        max: AREA_WITH_MAX,
        step: 10,
        value: 600,
        femaleOnly: false,
      },
      {
        label: 'Kontaktfläche ohne Meniskus (Modell)',
        unit: 'mm²',
        min: AREA_WITHOUT_MIN,
        max: AREA_WITHOUT_MAX,
        step: 10,
        value: 200,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modell: Druck mit Meniskus', unit: 'MPa', digits: 4, femaleOnly: false },
      { label: 'Modell: Druck ohne Meniskus', unit: 'MPa', digits: 4, femaleOnly: false },
      { label: 'Druckverhältnis ohne/mit', unit: '', digits: 4, femaleOnly: false },
    ],
    figureMetric: 2,
    figureLike: 'bewegung-meniskus-druck',
    figureRange: [1, 4],
    group: 'Bewegungsapparat',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => meniskusDruckMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areMeniskusDruckInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { MENISKUS_DRUCK_LAB_ID };