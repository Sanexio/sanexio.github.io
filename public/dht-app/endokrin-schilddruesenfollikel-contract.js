import {
  SECRETION_RANGE,
  TIME_RANGE,
  thyroidValues,
} from './endokrin-schilddruesenfollikel-kern.js';

const id = 'endokrin-schilddruesenfollikel-t4-t3';

export function applyEndokrinSchilddruesenfollikelContract(labs) {
  if (labs.some(lab => lab.id === id)) return;

  labs.push({
    id,
    jsEvaluate: true,
    organTerms: ['schilddrüse', 'schilddruese', 'thyroid gland', 'glandula thyreoidea'],
    title: 'Schilddrüse · Hormonhaushalt T4/T3',
    focus: 'Schilddrüse',
    femaleFocus: 'Schilddrüse',
    note: 'Das Lehrmodell startet im Gleichgewicht. Die glanduläre Abgabe ändert sich sprunghaft. '
      + 'Die periphere T3-Bildung folgt dem T4-Pool. Bindeproteine und Rückkopplung bleiben unberücksichtigt.',
    sources: [
      'https://www.endotext.org/wp-content/uploads/pdfs/evaluation-of-thyroid-function-in-health-and-disease.pdf#page=47',
      'https://www.ncbi.nlm.nih.gov/books/NBK285545/',
    ],
    controls: [
      { label: 'Zeit seit Änderung', unit: 'Tage', min: TIME_RANGE[0], max: TIME_RANGE[1], step: 0.1, value: 0 },
      { label: 'Anteil verbleibender glandulärer Abgabe', unit: '1', min: SECRETION_RANGE[0], max: SECRETION_RANGE[1], step: 0.01, value: 1 },
    ],
    metrics: [
      { label: 'T4-Pool', unit: '% des Ausgangspools', digits: 2 },
      { label: 'T3-Pool', unit: '% des Ausgangspools', digits: 2 },
      { label: 'Glanduläre T4-Abgabe', unit: 'µg/Tag', digits: 2 },
      { label: 'Glanduläre T3-Abgabe', unit: 'µg/Tag', digits: 2 },
      { label: 'Periphere T3-Bildung', unit: 'µg/Tag', digits: 2 },
    ],
    figureMetric: 0,
    figureLike: 'thyroid',
    figureRange: [0, 100],
    group: 'Physiologie',
    chart: false,
    notice: 'Feste Modellparameter: T4-Halbwertszeit 7 Tage, T3-Halbwertszeit 0,8 Tage, '
      + 'peripherer Anteil an der T3-Bildung im Ausgangszustand 80 %.',
    computeMetric: (index, values) => thyroidValues(values)?.[index] ?? Number.NaN,
    resolveInvalidHint: inputs => thyroidValues(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
