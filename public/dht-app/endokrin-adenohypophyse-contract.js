import {
  ACTH_CORTISOL_CONTROLS,
  ACTH_CORTISOL_LAB_ID,
  acthCortisolValues,
} from './endokrin-adenohypophyse-kern.js';

export function applyAdenohypophyseContract(labs) {
  labs.push({
    id: ACTH_CORTISOL_LAB_ID,
    jsEvaluate: true,
    organTerms: ['hypophyse', 'hypophysenvorderlappen', 'adenohypophyse', 'pars distalis', 'acth', 'cortisol'],
    title: 'Hypophysenvorderlappen · Regelkreis ACTH–Cortisol',
    focus: 'Negative Rückkopplung im stationären Lehrmodell',
    group: 'Endokrinologie',
    histologyID: 'adenohypophyse-pars-distalis',
    controls: ACTH_CORTISOL_CONTROLS.map(control => ({ ...control, inputType: 'number' })),
    metrics: [
      { label: 'Freies Cortisol', unit: 'nmol/L', digits: 3 },
      { label: 'ACTH-abhängiges Cortisol', unit: 'nmol/L', digits: 3 },
      { label: 'ACTH', unit: 'pmol/L', digits: 3 },
      { label: 'Schleifenverstärkung K × G', unit: '1', digits: 3 },
      { label: 'Modellfaktor G', unit: 'nmol/pmol', digits: 3 },
    ],
    figureRange: [7, 16],
    chart: true,
    chartMetrics: [0, 1, 2],
    note: 'Ein Anstieg des freien Cortisols senkt im Lehrmodell ACTH. Dadurch sinkt der ACTH-abhängige Cortisolanteil und dämpft die ursprüngliche Änderung.',
    notice: 'G ist der Quotient aus Cortisol-Sollwert und ACTH-Basiswert. Er dient als proportionale Modellannahme. Die Schleifenverstärkung ist K × G.',
    sources: [
      'https://journals.physiology.org/doi/full/10.1152/ajpendo.00167.2004',
      'https://digital.lib.washington.edu/bitstreams/4c645618-19e1-4ff0-b4b4-156f0da6f171/download#page=4',
    ],
    computeMetric: (index, inputs) => acthCortisolValues(inputs)?.[index] ?? Number.NaN,
    resolveInvalidHint: inputs => acthCortisolValues(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
