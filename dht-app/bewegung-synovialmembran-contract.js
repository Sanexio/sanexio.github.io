/**
 * DHTVOR9 bewegung-synovialmembran — Lehrversuch synovia_schmierung (JS-Rechenkern).
 */
import {
  BOUNDS,
  INVALID_RANGE_HINT,
  SYNOVIA_SCHMIERUNG_LAB_ID,
  synoviaSchmierungMetric,
  synoviaSchmierungValues,
} from './bewegung-synovialmembran-kern.js';

const SOURCES = [
  'https://doi.org/10.1016/0049-3848(74)90009-1',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/9-4-synovial-joints',
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
];

export function applyBewegungSynovialmembranContract(labs) {
  if (labs.some(item => item.id === SYNOVIA_SCHMIERUNG_LAB_ID)) return;

  labs.push({
    id: SYNOVIA_SCHMIERUNG_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'synovial',
      'synovia',
      'synovialmembran',
      'gelenk',
      'gelenkkapsel',
      'hyaluron',
      'schmierung',
      'bewegungsapparat',
    ],
    title: 'Synovialmembran · Synovia-Viskosität und Schmierfilm',
    focus: 'Synoviozyten, Hyaluronan und Gelenkschmierung',
    femaleFocus: 'Gelenk und Synovia',
    note: 'Didaktisches Modell für Viskosität und effektive Filmdicke aus Hyaluronsäurekonzentration und Schergeschwindigkeit. '
      + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.',
    sources: SOURCES,
    controls: [
      {
        label: 'Hyaluronsäurekonzentration (Modell)',
        unit: 'g/L',
        min: BOUNDS.HA_g_per_L[0],
        max: BOUNDS.HA_g_per_L[1],
        step: 0.1,
        value: 2.5,
        femaleOnly: false,
      },
      {
        label: 'Schergeschwindigkeit im Gelenk (Modell)',
        unit: '1/s',
        min: BOUNDS.shear_rate_per_s[0],
        max: BOUNDS.shear_rate_per_s[1],
        step: 1,
        value: 10,
        femaleOnly: false,
      },
      {
        label: 'Schmierfilmdicke (Modell)',
        unit: 'µm',
        min: BOUNDS.gap_thickness_um[0],
        max: BOUNDS.gap_thickness_um[1],
        step: 0.5,
        value: 3,
        femaleOnly: false,
      },
      {
        label: 'Synovialvolumen Knie (Modell)',
        unit: 'ml',
        min: BOUNDS.joint_volume_ml[0],
        max: BOUNDS.joint_volume_ml[1],
        step: 0.1,
        value: 2.5,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modell: Viskosität η', unit: 'mPa·s', digits: 2, femaleOnly: false },
      { label: 'Modell: effektiver Schmierfilm', unit: 'µm', digits: 3, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'bewegung-synovialmembran-schmierung',
    figureRange: [10, 500],
    group: 'Bewegungsapparat',
    chart: false,
    notice:
      'Formeln gemäß DHTVOR9-Modell: η aus HA²; Scherverdünnung η/(1+γ̇/50); Film ∝ gap und HA.',
    computeMetric: (metricIndex, values) => synoviaSchmierungMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!synoviaSchmierungValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { SYNOVIA_SCHMIERUNG_LAB_ID };