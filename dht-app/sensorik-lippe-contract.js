import { BOUNDS, LIPPE_ZWEIPUNKT_ID, lippeZweipunkt } from './sensorik-lippe-kern.js';

const parameters = [
  ['d', 'Abstand der Kontakte', 3.85],
  ['schwelle_lippe', 'Schwelle · Oberlippe', 3.85],
  ['schwelle_finger', 'Schwelle · Zeigefingerkuppe', 2.4],
  ['schwelle_ruecken', 'Schwelle · Unterer Rücken', 44],
];
const metricKeys = ['N', 'lippe', 'finger', 'ruecken'];

function evaluate(values) {
  return lippeZweipunkt(Object.fromEntries(parameters.map(([key], i) => [key, values[i]])));
}

export function applySensorikLippeContract(labs) {
  if (labs.some(lab => lab.id === LIPPE_ZWEIPUNKT_ID)) return;

  labs.push({
    id: LIPPE_ZWEIPUNKT_ID,
    jsEvaluate: true,
    organTerms: ['lippe', 'oberlippe', 'zweipunkt', 'zwei-punkt-schwelle', 'fingerkuppe', 'rücken', 'tastschwelle'],
    title: 'Lippe · Zwei-Punkt-Schwelle',
    focus: 'Abstand zweier gleichzeitiger Tastkontakte',
    group: 'Physiologie',
    note: 'Das Modell vergleicht den Kontaktabstand mit einer Schwelle je Körperort. '
      + 'Lippen- und Fingerschwelle beruhen auf derselben Studie, der Rückenwert auf einem anderen Messprotokoll.',
    notice: 'Pro Körperort gilt 1 für zwei getrennte Kontakte ab der eingestellten Schwelle, darunter 0. '
      + 'Die Summe zählt die Körperorte mit getrennten Kontakten im Lehrmodell.',
    sources: [
      'https://www.scielo.br/j/jaos/a/mF4YCJQkJMh37v7wKmTJ4Td/?lang=en',
      'https://pubmed.ncbi.nlm.nih.gov/19553222/',
    ],
    controls: parameters.map(([key, label, value]) => {
      const [min, max] = BOUNDS[key];
      return { label, unit: 'mm', min, max, step: 0.01, value };
    }),
    metrics: [
      { label: 'Körperorte mit getrennten Kontakten', unit: 'Körperorte', digits: 0 },
      { label: 'Oberlippe', unit: '', digits: 0 },
      { label: 'Zeigefingerkuppe', unit: '', digits: 0 },
      { label: 'Unterer Rücken', unit: '', digits: 0 },
    ],
    figureMetric: 0,
    figureRange: [0, 3],
    chart: true,
    chartMetrics: [0],
    computeMetric: (index, values) => evaluate(values)?.[metricKeys[index]] ?? Number.NaN,
    resolveInvalidHint: inputs => evaluate(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
