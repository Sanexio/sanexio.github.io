import { MEISSNER_BOUNDS, meissnerRamp } from './sensorik-meissner-kern.js';

const metrics = [
  { key: 'druck', label: 'Relativer Druckzuwachs' },
  { key: 'meissner', label: 'Meissner · Druckänderungsrate' },
  { key: 'pacini_w52', label: 'Pacini · Beschleunigungsanteil' },
  { key: 'merkel', label: 'Merkel · Statischer Anteil' },
];

export function applySensorikMeissnerContract(labs) {
  const id = 'sensorik-meissner-koerperchen';
  if (labs.some(lab => lab.id === id)) return;

  labs.push({
    id,
    jsEvaluate: true,
    organTerms: ['meissner', 'meißner', 'tastkörperchen', 'mechanorezeptor'],
    title: 'Meissner-Körperchen · Tastsinn und Adaptation',
    focus: 'Antwort auf eine Druckrampe mit anschließender Haltephase',
    group: 'Sinnesorgane',
    relatedLabIDs: ['sensorik-pacini-sprung'],
    histologyID: 'meissner-plantar',
    controls: [
      { label: 'Zeit seit Rampenbeginn', unit: 's', step: 0.01, value: 0.05 },
      { label: 'Rampenanstiegszeit', unit: 's', step: 0.01, value: 0.2 },
      { label: 'Relativer Druckzuwachs', unit: '1', step: 0.01, value: 1 },
      { label: 'Relative sensorische Weiterleitung', unit: '1', step: 0.01, value: 1 },
    ].map((control, index) => {
      const [min, max] = Object.values(MEISSNER_BOUNDS)[index];
      return { ...control, min, max };
    }),
    metrics: metrics.map(({ label }) => ({ label, unit: '1', digits: 6 })),
    figureMetric: 1,
    figureRange: [0, 3.75],
    chart: false,
    note: 'Meissner betont die Druckänderung während des Anstiegs. In der Haltephase bleibt im Modell der statische Merkel-Anteil bestehen.',
    notice: 'Dimensionslose Lehrwerte für Anstieg und Haltephase mit 0,2 s Referenzdauer. Der Pacini-Anteil zeigt hier die relative Beschleunigung der Rampe. Die Indizes der Kanäle haben keine gemeinsame Impulsratenskala.',
    sources: ['https://doi.org/10.1152/jn.00187.2010', 'https://doi.org/10.1152/jn.1998.79.6.3238'],
    computeMetric: (index, values) => meissnerRamp(values)?.[metrics[index].key] ?? Number.NaN,
    resolveInvalidHint: inputs => meissnerRamp(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
