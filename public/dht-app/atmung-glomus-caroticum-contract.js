import { GLOMUS_LAB_ID, PRESSURE_RANGE, RESPONSE_RANGE, glomusResponse } from './atmung-glomus-caroticum-kern.js';

const METRIC_KEYS = ['basis', 'entladung', 'relativ'];

export function applyAtmungGlomusCaroticumContract(labs) {
  if (labs.some(lab => lab.id === GLOMUS_LAB_ID)) return;
  labs.push({
    id: GLOMUS_LAB_ID,
    jsEvaluate: true,
    panelOnly: true,
    organTerms: ['Glomus caroticum', 'Karotiskörperchen', 'Chemorezeptor', 'Carotid body'],
    title: 'Glomus caroticum · Chemorezeptor und pO₂-Antwort',
    focus: 'Glomus caroticum an der Karotisgabel',
    femaleFocus: 'Glomus caroticum an der Karotisgabel',
    group: 'Atmung',
    note: 'Sinkender arterieller pO₂ begünstigt die Depolarisation der Typ-I-Zellen. ATP aktiviert afferente Endigungen im Karotissinusnerv.',
    notice: 'Isokapnisches Einzelfaser-Lehrmodell der Ratte. Der Anteil skaliert nur die Zusatzentladung über dem Bezug bei 100 mmHg.',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC2278456/',
      'https://pubmed.ncbi.nlm.nih.gov/14672995/',
    ],
    controls: [
      { label: 'Arterieller Sauerstoffpartialdruck', unit: 'mmHg', min: PRESSURE_RANGE[0], max: PRESSURE_RANGE[1], step: 1, value: 100 },
      { label: 'Erhaltener Anteil der Zusatzentladung', unit: '', min: RESPONSE_RANGE[0], max: RESPONSE_RANGE[1], step: 0.01, value: 1 },
    ],
    metrics: [
      { label: 'Referenzentladung bei 100 mmHg', unit: 'Impulse/s', digits: 4 },
      { label: 'Modellierte Entladung', unit: 'Impulse/s', digits: 6 },
      { label: 'Entladung relativ zum Bezug', unit: '', digits: 5 },
    ],
    figureMetric: 1,
    chart: false,
    computeMetric: (index, [p, g]) => glomusResponse({ p, g })?.[METRIC_KEYS[index]] ?? Number.NaN,
    resolveInvalidHint: ([p, g]) => glomusResponse({ p, g }) ? null : 'außerhalb des belegten Bereichs',
  });
}
