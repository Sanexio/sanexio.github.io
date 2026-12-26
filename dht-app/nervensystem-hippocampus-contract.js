import { BASELINE, HIPPOCAMPUS_LTP_ID, MAX_NACHHER, ltpVerstaerkung } from './nervensystem-hippocampus-kern.js';

export function applyHippocampusContract(labs) {
  if (labs.some(lab => lab.id === HIPPOCAMPUS_LTP_ID)) return;
  labs.push({
    id: HIPPOCAMPUS_LTP_ID,
    jsEvaluate: true,
    panelOnly: true,
    organTerms: ['hippocampus', 'cornu ammonis', 'gyrus dentatus', 'langzeitpotenzierung', 'ltp', 'epsp'],
    title: 'Hippocampus · Langzeitpotenzierung',
    focus: 'EPSP-Steigung an Schaffer-Kollateralen und CA1',
    note: 'Normierte EPSP-Steigungen aus einem Mauspräparat bei gleicher Testreizstärke. Die Baseline ist auf 100 % festgelegt.',
    sources: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC6263960/#F5'],
    controls: [
      { label: 'EPSP-Steigung vorher (Baseline)', unit: '%', min: BASELINE, max: BASELINE, step: 0.1, inputType: 'number', value: BASELINE },
      { label: 'EPSP-Steigung nachher', unit: '% der Baseline', min: BASELINE, max: MAX_NACHHER, step: 0.1, inputType: 'number', value: MAX_NACHHER },
    ],
    metrics: [{ label: 'Verstärkung relativ zu vorher', unit: '%', digits: 1 }],
    figureMetric: 0,
    figureRange: [0, MAX_NACHHER - BASELINE],
    group: 'Physiologie',
    chart: false,
    notice: 'Verstärkung (%) = 100 × (EPSP-Steigung nachher / EPSP-Steigung vorher − 1).',
    computeMetric: (_metricIndex, values) => ltpVerstaerkung(values),
    resolveInvalidHint: (inputs) =>
      Number.isFinite(ltpVerstaerkung(inputs)) ? null : 'außerhalb des belegten Bereichs',
  });
}
