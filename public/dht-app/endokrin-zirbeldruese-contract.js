import { LAB_ID, PARAMETERS, melatoninValues } from './endokrin-zirbeldruese-kern.js';

export function applyZirbeldrueseContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;
  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['zirbeldrüse', 'zirbeldruese', 'epiphyse', 'melatonin'],
    title: 'Zirbeldrüse · Melatonin im Tagesverlauf',
    focus: 'Zirbeldrüse',
    group: 'Physiologie',
    note: 'Lehrmodell mit festem Tagesbasiswert von 4 pg/ml. 24 Uhr entspricht 0 Uhr.',
    notice: 'Die Lichtkurve wirkt im modellierten Zeitfenster von 23:00 bis vor 05:30 Uhr.',
    sources: [
      'https://www.ncbi.nlm.nih.gov/books/NBK550972/',
      'https://doi.org/10.1111/jpi.12657',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC2270041/',
    ],
    controls: PARAMETERS,
    metrics: [
      { label: 'Melatonin mit eingestelltem Licht', unit: 'pg/ml', digits: 3 },
      { label: 'Melatonin in Dunkelheit', unit: 'pg/ml', digits: 3 },
      { label: 'Lichtunterdrückung im Zeitfenster', unit: '%', digits: 2 },
    ],
    chart: true,
    chartMetrics: [0, 1],
    chartYRange: [0, 70],
    figureRange: [0, 70],
    computeMetric(index, inputs) {
      const values = melatoninValues(inputs);
      return values ? [values.melatonin, values.dunkel, values.belichtet ? values.suppression * 100 : 0][index] : NaN;
    },
    resolveInvalidHint: inputs => melatoninValues(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
