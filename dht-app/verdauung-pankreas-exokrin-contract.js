import { amylaseAbgabe, CCK_LEVELS } from './verdauung-pankreas-exokrin-kern.js';

const ID = 'verdauung-pankreas-exokrin';

export function applyPankreasExokrinContract(labs) {
  if (labs.some(lab => lab.id === ID)) return;
  labs.push({
    id: ID,
    jsEvaluate: true,
    organTerms: ['pankreas', 'bauchspeicheldrüse', 'amylase', 'azinus', 'enzymsekretion', 'cck'],
    title: 'Pankreas · Amylaseabgabe bei CCK-Stimulation',
    focus: 'Exokrines Pankreas',
    note: 'Kontrollarm mit Kochsalz und konstanter Sekretininfusion. Die Kurve zeigt Amylase aus duodenalen Aspiraten.',
    sources: ['https://www.jci.org/articles/view/114486'],
    group: 'Physiologie',
    controls: [{
      label: 'CCK-8 im Experiment',
      unit: 'pmol/(kg·h)',
      min: CCK_LEVELS[0],
      max: CCK_LEVELS.at(-1),
      inputType: 'number',
      step: 0.1,
      value: CCK_LEVELS[0],
    }],
    metrics: [{ label: 'Amylaseabgabe', unit: 'kKIU / 15 min', digits: 1 }],
    figureRange: [5.6, 14.7],
    chart: true,
    chartSamples: CCK_LEVELS,
    chartNote: 'Kontrollarm mit Kochsalz unter konstanter Sekretininfusion. Plateau im obersten Abschnitt: qualitative Näherung nach dem Ergebnistext. Die übrigen Stützwerte sind gerundet aus Abb. 1 abgelesen.',
    computeMetric: (_metricIndex, [cck]) => amylaseAbgabe(cck),
    resolveInvalidHint: (_inputs, [value]) => Number.isFinite(value) ? null : 'außerhalb des belegten Bereichs',
  });
}
