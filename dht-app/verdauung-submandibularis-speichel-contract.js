import {
  FLUSS_RUHE,
  FLUSS_SAEUREREIZ,
  REIZ_MIN,
  REIZ_MAX,
  submandibularisSpeichel,
} from './verdauung-submandibularis-speichel-kern.js';

const ID = 'verdauung-submandibularis-speichel';
const METRIC_KEYS = ['fluss', 'natrium', 'kalium'];

export function applySubmandibularisSpeichelContract(labs) {
  if (labs.some(lab => lab.id === ID)) return;
  labs.push({
    id: ID,
    jsEvaluate: true,
    organTerms: ['unterkieferspeicheldrüse', 'unterkieferspeicheldruese', 'submandibularis'],
    title: 'Unterkieferspeicheldrüse · Speichelfluss',
    focus: 'Glandula submandibularis',
    group: 'Verdauung',
    note: 'Lineare Interpolation zwischen den gemessenen Endpunkten Ruhe und Säurereiz. Der Massenfluss ist ein Gruppenmittel, die Ionenkonzentrationen sind separate Mediane.',
    sources: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8860659/'],
    controls: [{
      label: 'Normierte Stimulationsstärke',
      unit: '',
      min: REIZ_MIN,
      max: REIZ_MAX,
      step: 0.01,
      value: REIZ_MIN,
    }],
    metrics: [
      { label: 'Massenfluss', unit: 'g/min', digits: 4 },
      { label: 'Natrium', unit: 'mmol/L', digits: 3, chartXMetric: 0 },
      { label: 'Kalium', unit: 'mmol/L', digits: 4, chartXMetric: 0 },
    ],
    figureLike: 'digestion-absorption',
    figureRange: [FLUSS_RUHE, FLUSS_SAEUREREIZ],
    chart: true,
    chartXRange: [FLUSS_RUHE, FLUSS_SAEUREREIZ],
    chartNote: 'Lineare Interpolation zwischen den gemessenen Endpunkten Ruhe und Säurereiz. Die Konzentrationskurven entsprechen den Medianen der beiden Endpunkte. Der Natriummedian fällt leicht, während die gepaarte Auswertung einen Anstieg zeigt. Für Kalium war der Unterschied statistisch nicht signifikant.',
    computeMetric: (index, [reiz]) => submandibularisSpeichel(reiz)?.[METRIC_KEYS[index]] ?? Number.NaN,
    resolveInvalidHint: (_inputs, [fluss]) => Number.isFinite(fluss) ? null : 'außerhalb des belegten Bereichs',
  });
}
