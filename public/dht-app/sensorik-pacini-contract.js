import { PACINI_BOUNDS, paciniStepResponse } from './sensorik-pacini-kern.js';

export function applySensorikPaciniContract(labs) {
  const id = 'sensorik-pacini-sprung';
  if (labs.some(lab => lab.id === id)) return;

  labs.push({
    id,
    jsEvaluate: true,
    organTerms: ['pacini', 'lamellenkörperchen', 'lamellenkoerperchen', 'mechanorezeptor'],
    title: 'Pacini-Körperchen · Schnelle Adaptation',
    focus: 'Lamellenkörperchen und Generatorpotential',
    relatedLabIDs: ['sensorik-meissner-koerperchen'],
    note: 'Die Lamellenkapsel trägt zur schnellen Adaptation nach einem Drucksprung bei.',
    sources: ['https://pubmed.ncbi.nlm.nih.gov/5942033/', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1250343/'],
    controls: [
      { label: 'Zeitkonstante τ', unit: 'ms', min: PACINI_BOUNDS.tau[0], max: PACINI_BOUNDS.tau[1], step: 0.1, value: 4 },
      { label: 'Zeit seit dem Drucksprung', unit: 'ms', min: PACINI_BOUNDS.t[0], max: PACINI_BOUNDS.t[1], step: 0.1, value: 4 },
    ],
    metrics: [{ label: 'Relatives Generatorpotential', unit: '1', digits: 6 }],
    figureMetric: 0,
    figureRange: [0, 1],
    group: 'Sinnesorgane',
    chart: false,
    notice: 'Normiertes Lehrmodell: V_rel = exp(−t/τ). Direkt nach dem Drucksprung beträgt der Wert 1.',
    computeMetric: (_metricIndex, values) => paciniStepResponse(values),
    resolveInvalidHint: (_inputs, values) => Number.isFinite(paciniStepResponse(values))
      ? null
      : 'außerhalb des belegten Bereichs',
  });
}
