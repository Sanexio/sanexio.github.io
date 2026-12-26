import { AVP_RANGE, NIERENMARK_LAB_ID, RESPONSE_RANGE, nierenmarkValues } from './harnsystem-nierenmark-sammelrohr-kern.js';

export function applyNierenmarkContract(labs) {
  if (labs.some(lab => lab.id === NIERENMARK_LAB_ID)) return;
  labs.push({
    id: NIERENMARK_LAB_ID,
    jsEvaluate: true,
    organTerms: ['nierenmark', 'sammelrohr', 'henle', 'vasa recta', 'harnosmolalität', 'vasopressin', 'adh', 'avp'],
    title: 'Nierenmark · ADH und Harnosmolalität',
    focus: 'Sammelrohr und medullärer Osmolalitätsgradient',
    group: 'Physiologie',
    note: 'Stationäre Lehrkurve bei erhaltenem medullärem Gradient. AVP (ADH) erhöht die Wasserdurchlässigkeit des Sammelrohrs.',
    notice: 'Die Kurve glättet den Übergang zwischen 0,5 und 4 pmol/L. Die renale Antwort skaliert den Anstieg der Harnosmolalität als dimensionsloser Anteil.',
    sources: ['https://www.ncbi.nlm.nih.gov/books/NBK279157/', 'https://doi.org/10.1126/science.8140421'],
    controls: [
      { label: 'Plasma-AVP', unit: 'pmol/L', min: AVP_RANGE[0], max: AVP_RANGE[1], step: 0.05, digits: 2, value: 2.25, inputType: 'number' },
      { label: 'Renale Antwort', unit: 'Anteil', min: RESPONSE_RANGE[0], max: RESPONSE_RANGE[1], step: 0.01, digits: 2, value: 1, inputType: 'number' },
    ],
    metrics: [{ label: 'Harnosmolalität', unit: 'mOsm/kg H₂O', digits: 2 }],
    figureMetric: 0,
    figureRange: [0, 1000],
    chart: true,
    computeMetric: (_index, [avp, response]) => nierenmarkValues(avp, response)?.urinosm ?? Number.NaN,
    resolveInvalidHint: ([avp, response]) =>
      nierenmarkValues(avp, response) === null ? 'außerhalb des belegten Bereichs' : null,
  });
}
