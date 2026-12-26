import {
  LAB_ID, PRESSURE_RANGE, FRACTION_RANGE, INVALID_RANGE_HINT, renalAutoregulation,
} from './renal-juxtaglomerulaerer-apparat-kern.js';

const metrics = [
  { label: 'Δ Reninaktivität', unit: 'ng Angiotensin I/(mL·h)', digits: 2 },
  { label: 'GFR relativ zum Plateau', unit: '%', digits: 2 },
];
const metricKeys = ['renin_delta', 'gfr_rel'];

export function applyRenalAutoregulationContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;
  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['niere', 'nieren', 'juxtaglomerulär', 'juxtaglomerulaer', 'renin', 'gfr', 'autoregulation'],
    title: 'Juxtaglomerulärer Apparat · Renin und Autoregulation',
    focus: 'Niere und Gefäßpol',
    femaleFocus: 'Niere und Gefäßpol',
    group: 'Physiologie',
    note: 'Lehrmodell für stationäre Druckstufen bei wachen Foxhounds. '
      + 'Die Renin-Ausgabe zeigt die Änderung der venös-arteriellen Plasma-Reninaktivitätsdifferenz gegenüber dem Plateau.',
    sources: ['https://doi.org/10.1007/BF00586523'],
    controls: [
      { label: 'Nierenarteriendruck', unit: 'mmHg', min: PRESSURE_RANGE[0], max: PRESSURE_RANGE[1], step: 0.5, value: 100 },
      { label: 'Aktive Reninfraktion (Modell)', unit: '', min: FRACTION_RANGE[0], max: FRACTION_RANGE[1], step: 0.01, value: 1 },
    ],
    metrics,
    figureMetric: 1,
    figureRange: [64, 100],
    chart: false,
    notice: 'Unter 95 mmHg steigt die Reninaktivitätsdifferenz linear an. Die GFR bleibt ab 80,5 mmHg auf dem Plateau. '
      + 'Die aktive Fraktion skaliert nur die katalytische Aktivität im Modell.',
    computeMetric: (index, values) => renalAutoregulation(values)?.[metricKeys[index]] ?? Number.NaN,
    resolveInvalidHint: inputs => renalAutoregulation(inputs) ? null : INVALID_RANGE_HINT,
  });
}
