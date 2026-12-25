/**
 * DHT247W34 stoffwechsel-fettgewebe — Lehrversuch thermogenese_ucp (JS-Rechenkern).
 */
import {
  THERMOGENESE_UCP_LAB_ID,
  BASAL_MIN,
  BASAL_MAX,
  UCP_CAP_MIN,
  UCP_CAP_MAX,
  BETA3_MIN,
  BETA3_MAX,
  T_AMB_MIN,
  T_AMB_MAX,
  T_COMF_MIN,
  T_COMF_MAX,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  thermogeneseUcpMetric,
} from './stoffwechsel-fettgewebe-kern.js';

const SOURCES = [
  'https://doi.org/10.1152/physrev.00015.2004',
  'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6182667/',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/24-4-fat-metabolism',
];

export function applyStoffwechselFettgewebeContract(labs) {
  if (labs.some(item => item.id === THERMOGENESE_UCP_LAB_ID)) return;

  const lab = {
    id: THERMOGENESE_UCP_LAB_ID,
    jsEvaluate: true,
    organTerms: ['fett', 'adipos', 'braunes fett', 'weißes fett', 'thermogenese', 'ucp1', 'bat', 'stoffwechsel'],
    title: 'Braunes Fett · UCP1 und zitterfreie Thermogenese',
    focus: 'Braunes Fett und Wärmeleistung',
    femaleFocus: 'Stoffwechsel und Thermoregulation',
    note: 'Schematische Wärmeleistung in Watt — Ruhe plus optionaler UCP1-Anteil bei Kälte und β3-Aktivierung.',
    sources: SOURCES,
    controls: [
      {
        label: 'Basale Wärmeleistung im Modell',
        unit: 'W',
        min: BASAL_MIN,
        max: BASAL_MAX,
        step: 1,
        value: 80,
        femaleOnly: false,
      },
      {
        label: 'Maximale UCP1-Leistung',
        unit: 'W',
        min: UCP_CAP_MIN,
        max: UCP_CAP_MAX,
        step: 5,
        value: 100,
        femaleOnly: false,
      },
      {
        label: 'β3-Aktivierung',
        unit: 'relativ',
        min: BETA3_MIN,
        max: BETA3_MAX,
        step: 0.05,
        value: 0,
        femaleOnly: false,
      },
      {
        label: 'Umgebungstemperatur',
        unit: '°C',
        min: T_AMB_MIN,
        max: T_AMB_MAX,
        step: 1,
        value: 20,
        femaleOnly: false,
      },
      {
        label: 'Thermoneutralzone-Referenz',
        unit: '°C',
        min: T_COMF_MIN,
        max: T_COMF_MAX,
        step: 1,
        value: 22,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modellierte Wärmeleistung', unit: 'W', digits: 1, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'stoffwechsel-thermogenese',
    figureRange: [60, 220],
    group: 'Physiologie',
    chart: true,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => thermogeneseUcpMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      for (const v of values) {
        if (!Number.isFinite(v)) return INVALID_RANGE_HINT;
      }
      return null;
    },
  };

  labs.push(lab);
}

export { THERMOGENESE_UCP_LAB_ID };