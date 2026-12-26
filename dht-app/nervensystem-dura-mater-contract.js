import { DURA_LAB_ID, PRODUCTION, RESISTANCE, SINUS_PRESSURE, liquorPressure } from './nervensystem-dura-mater-kern.js';

const metricKeys = ['liquordruck', 'gradient', 'Q_resorption'];

export function applyDuraMaterContract(labs) {
  if (labs.some(lab => lab.id === DURA_LAB_ID)) return;
  labs.push({
    id: DURA_LAB_ID,
    jsEvaluate: true,
    organTerms: ['hirnhäute', 'dura mater', 'liquordruck', 'liquorresorption'],
    title: 'Dura mater · Stationärer Liquordruck',
    focus: 'Liquordruck und Hirnhäute',
    group: 'Physiologie',
    note: 'Ein kommunizierender Liquorraum mit konstantem Zufluss und linearem Abfluss oberhalb des venösen Drucks. Alle Drücke beziehen sich auf dasselbe Niveau.',
    notice: 'Druckgradient = Liquorbildung × Abflusswiderstand. Liquordruck = Sinusdruck + Druckgradient. Die Resorption entspricht im stationären Modell dem Zufluss.',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC493028/',
      'https://pubmed.ncbi.nlm.nih.gov/9347976/',
    ],
    controls: [
      { label: 'Abflusswiderstand', unit: 'mmHg·min/mL', min: RESISTANCE[0], max: RESISTANCE[1], step: 0.01, inputType: 'number', digits: 2, value: 6.95 },
      { label: 'Liquorbildung', unit: 'mL/min', min: PRODUCTION[0], max: PRODUCTION[1], step: 0.001, inputType: 'number', digits: 3, value: 0.4 },
      { label: 'Sinusdruck', unit: 'mmHg', min: SINUS_PRESSURE[0], max: SINUS_PRESSURE[1], step: 0.001, inputType: 'number', digits: 3, value: 7.5 },
    ],
    metrics: [
      { label: 'Liquordruck', unit: 'mmHg', digits: 4 },
      { label: 'Druckgradient', unit: 'mmHg', digits: 4 },
      { label: 'Liquorresorption', unit: 'mL/min', digits: 3 },
    ],
    figureMetric: 0,
    figureRange: [6, 21],
    chart: true,
    chartMetrics: [0, 1],
    computeMetric: (index, inputs) => liquorPressure(inputs)?.[metricKeys[index]] ?? Number.NaN,
    resolveInvalidHint: inputs => liquorPressure(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
