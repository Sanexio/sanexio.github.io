/**
 * DHTVOR5 verdauung-speicheldrusen — Lehrversuch und Anzeigevertrag (JS-Rechenkern).
 */
import {
  SPEICHEL_FLOW_LAB_ID,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  FLOW_ML_MIN_MIN,
  FLOW_ML_MIN_MAX,
  speichelFlowMetric,
} from './verdauung-speicheldrusen-kern.js';

const GANONG_URL = 'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html';
const OPENSTAX_URL = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus';

export function applyVerdauungSpeicheldrusenContract(labs) {
  if (labs.some(item => item.id === SPEICHEL_FLOW_LAB_ID)) return;

  labs.push({
    id: SPEICHEL_FLOW_LAB_ID,
    jsEvaluate: true,
    organTerms: ['parotis', 'ohrspeicheldrüse', 'speicheldrüse', 'submandibularis', 'unterkieferspeicheldrüse', 'speichel', 'saliva'],
    title: 'Parotis · Speichelfluss und Elektrolyte',
    focus: 'Mund und Speicheldrüsen',
    femaleFocus: 'Mund und Speicheldrüsen',
    note: 'Zweistufige Speichelmodifikation als Flussabhängigkeit der Parotis-Elektrolyte (Lehrtabelle).',
    sources: [GANONG_URL, OPENSTAX_URL],
    controls: [{
      label: 'Speichelfluss im Modell',
      unit: 'mL/min',
      min: FLOW_ML_MIN_MIN,
      max: FLOW_ML_MIN_MAX,
      step: 0.1,
      value: 1,
      femaleOnly: false,
    }],
    metrics: [
      { label: 'Natrium im Endspeichel', unit: 'mmol/L', digits: 1, femaleOnly: false },
      { label: 'Kalium im Endspeichel', unit: 'mmol/L', digits: 1, femaleOnly: false },
      { label: 'Hydrogencarbonat im Endspeichel', unit: 'mmol/L', digits: 1, femaleOnly: false },
      { label: 'Chlorid im Endspeichel', unit: 'mmol/L', digits: 1, femaleOnly: false },
      { label: 'Flussanteil zwischen Ruhe und Maximalfluss', unit: '', digits: 3, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'digestion-absorption',
    figureRange: [10, 120],
    group: 'Verdauung',
    chart: true,
    chartXMetric: 4,
    chartYRange: [0, 130],
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => speichelFlowMetric(metricIndex, values[0]),
    resolveInvalidHint: (_inputs, values) => {
      if (!Number.isFinite(values[0])) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { SPEICHEL_FLOW_LAB_ID };