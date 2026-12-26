/**
 * DHTVOR9 reproduktion-tuba-uterina — Lehrversuch tuba_transport (JS-Rechenkern).
 */
import {
  BOUNDS,
  INVALID_RANGE_HINT,
  TUBA_TRANSPORT_LAB_ID,
  tubaTransportMetric,
  tubaTransportValues,
} from './reproduktion-tuba-uterina-kern.js';

const SOURCES = [
  'https://doi.org/10.1095/biolreprod58.3.624',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/27-3-anatomy-and-physiology-of-the-female-reproductive-system',
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
];

export function applyReproduktionTubaUterinaContract(labs) {
  if (labs.some(item => item.id === TUBA_TRANSPORT_LAB_ID)) return;

  labs.push({
    id: TUBA_TRANSPORT_LAB_ID,
    jsEvaluate: true,
    requiresFemale: true,
    organTerms: [
      'eileiter',
      'tuba',
      'uterina',
      'zilien',
      'flimmer',
      'ovulation',
      'ampulle',
      'fortpflanzung',
    ],
    title: 'Eileiter · Zilienschlag und Transportzeit im Lehrmodell',
    focus: 'Flimmerepithel und metachroner Transport Richtung Uterus',
    femaleFocus: 'Eileiter',
    note: 'Didaktisches Modell für Transportgeschwindigkeit und -zeit aus Zilienschlagfrequenz, Schlagweite und Wirkungsgrad. '
      + 'Es beschreibt nur den zilienvermittelten Abschnitt. Beim Menschen dauert die Gesamtpassage der Eizelle bis zur Gebärmutter etwa 3–4 Tage, einschließlich des Aufenthalts am ampullär-isthmischen Übergang. '
      + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.',
    sources: SOURCES,
    controls: [
      {
        label: 'Zilienschlagfrequenz (Modell)',
        unit: 'Hz',
        min: BOUNDS.cilia_freq_hz[0],
        max: BOUNDS.cilia_freq_hz[1],
        step: 0.5,
        value: 12,
        femaleOnly: true,
      },
      {
        label: 'Transportstrecke Ampulle (Modell)',
        unit: 'm',
        min: BOUNDS.segment_length_m[0],
        max: BOUNDS.segment_length_m[1],
        step: 0.01,
        value: 0.1,
        femaleOnly: true,
      },
      {
        label: 'effektive Schlagamplitude (Modell)',
        unit: 'µm',
        min: BOUNDS.stroke_um[0],
        max: BOUNDS.stroke_um[1],
        step: 0.5,
        value: 7,
        femaleOnly: true,
      },
      {
        label: 'Kopplung Schlag → Transport (Modell)',
        unit: '1',
        min: BOUNDS.efficiency[0],
        max: BOUNDS.efficiency[1],
        step: 0.05,
        value: 0.35,
        femaleOnly: true,
      },
    ],
    metrics: [
      { label: 'Modell: Transportzeit', unit: 'h', digits: 3, femaleOnly: true },
      { label: 'Modell: Transportgeschwindigkeit', unit: 'm/s', digits: 6, femaleOnly: true },
    ],
    figureMetric: 0,
    figureLike: 'reproduktion-tuba-uterina-transport',
    figureRange: [0.3, 3.5],
    group: 'Physiologie',
    chart: false,
    notice:
      'Formeln gemäß DHTVOR9-Modell: speed = f·stroke·η; transport_time_h = segment_length/speed/3600.',
    computeMetric: (metricIndex, values) => tubaTransportMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!tubaTransportValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { TUBA_TRANSPORT_LAB_ID };