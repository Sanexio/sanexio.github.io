/**
 * DHTVOR9 nervensystem-peripherer-nerv — Lehrversuch peripherer_nerv_leitung (JS-Rechenkern).
 */
import {
  BOUNDS,
  INVALID_RANGE_HINT,
  PERIPHERER_NERV_LAB_ID,
  periphererNervMetric,
  periphererNervValues,
} from './nervensystem-peripherer-nerv-kern.js';

const SOURCES = [
  'https://doi.org/10.1113/jphysiol.1951.sp004650',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/13-4-the-peripheral-nervous-system',
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
];

export function applyNervensystemPeriphererNervContract(labs) {
  if (labs.some(item => item.id === PERIPHERER_NERV_LAB_ID)) return;

  labs.push({
    id: PERIPHERER_NERV_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'peripherer nerv',
      'peripheral nerve',
      'faszikel',
      'perineurium',
      'epineurium',
      'myelin',
      'myelinscheide',
      'leitungsgeschwindigkeit',
      'ranvier',
    ],
    title: 'Peripherer Nerv · Leitungsgeschwindigkeit (Lehrmodell)',
    focus: 'Myelinisierte vs. marklose Fasern',
    note: 'Didaktisches Modell: myelinisiert v ≈ 6·m/s pro µm (1–20 µm); marklos v ≈ 1·√d m/s '
      + '(0,2–1,5 µm, C-Fasern typ. 0,5–2 m/s nach Ganong). Keine Nervenleitungsdiagnostik.',
    sources: SOURCES,
    controls: [
      {
        label: 'Faserdurchmesser (Modell)',
        unit: 'µm',
        min: BOUNDS.diameter_um[0],
        max: BOUNDS.diameter_um[1],
        step: 0.1,
        value: 10,
      },
    ],
    metrics: [
      { label: 'Modell: myelinisiert', unit: 'm/s', digits: 2 },
      { label: 'Modell: marklos', unit: 'm/s', digits: 2 },
    ],
    figureMetric: 0,
    figureLike: 'nerve-conduction',
    figureRange: [0, 120],
    group: 'Physiologie',
    chart: false,
    notice:
      'Myelin: 6·m/s je µm Durchmesser (1–20 µm, Rushton-Lehrkurve). '
      + 'Marklos: 1·√d m/s (0,2–1,5 µm). Außerhalb → „—“.',
    computeMetric: (metricIndex, values) => periphererNervMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!periphererNervValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { PERIPHERER_NERV_LAB_ID };