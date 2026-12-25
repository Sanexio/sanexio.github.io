import { ADVANCE_RANGE, FREQUENCY_RANGE, TRACHEA_LAB_ID, transportSpeed } from './atmung-trachea-kern.js';

export function applyTracheaContract(labs) {
  if (labs.some(lab => lab.id === TRACHEA_LAB_ID)) return;
  labs.push({
    id: TRACHEA_LAB_ID,
    jsEvaluate: true,
    organTerms: ['Luftröhre', 'Trachea', 'Flimmerepithel', 'Kinozilien', 'mukoziliäre Clearance'],
    group: 'Physiologie',
    title: 'Luftröhre · Mukoziliärer Transport',
    focus: 'Luftröhre',
    note: 'Bei festem Vorschub steigt die Transportgeschwindigkeit proportional zur Schlagfrequenz.',
    notice: 'Lehrkennlinie aus dem Lammversuch (DOI 10.1152/ajplung.00485.2020). Der Referenzvorschub folgt aus den Mittelwerten 11,0 mm/min und 13,9 Hz. Die Gerade bildet die Modellannahme eines konstanten Vorschubs ab.',
    sources: ['https://doi.org/10.1152/ajplung.00485.2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2134883/'],
    controls: [
      { label: 'Schlagfrequenz', unit: 'Hz', min: FREQUENCY_RANGE[0], max: FREQUENCY_RANGE[1], step: 0.1, value: 13.9 },
      { label: 'Effektiver Vorschub', unit: 'µm/Schlag', min: ADVANCE_RANGE[0], max: ADVANCE_RANGE[1], step: 0.1, value: 13.189448441247 },
    ],
    metrics: [{ label: 'Schleimtransportgeschwindigkeit', unit: 'mm/min', digits: 2 }],
    figureRange: [0, transportSpeed([FREQUENCY_RANGE[1], ADVANCE_RANGE[1]])],
    chart: true,
    chartMarkerControl: 0,
    computeMetric: (_metric, inputs) => transportSpeed(inputs),
    resolveInvalidHint: (_inputs, values) => Number.isFinite(values[0]) ? null : 'außerhalb des belegten Bereichs',
  });
}
