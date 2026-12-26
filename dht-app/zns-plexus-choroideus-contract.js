import { BILDUNGSRATE, GESAMTVOLUMEN, PLEXUS_LAB_ID, liquorUmsatz } from './zns-plexus-choroideus-kern.js';

const metricKeys = ['tagesbildung', 'umsatz'];

export function applyPlexusLiquorContract(labs) {
  if (labs.some(lab => lab.id === PLEXUS_LAB_ID)) return;
  labs.push({
    id: PLEXUS_LAB_ID,
    jsEvaluate: true,
    organTerms: ['plexus choroideus', 'plexus chorioideus', 'liquorbildung', 'liquorumsatz'],
    title: 'Plexus choroideus · Liquorbildung',
    focus: 'Bildung und Volumenumsatz des Liquors',
    group: 'Physiologie',
    note: 'Fenestrierte Kapillaren ermöglichen den Stoffaustausch zwischen Blut und Zottenstroma. '
      + 'Dichte Zellkontakte des Plexusepithels bilden die Blut-Liquor-Schranke. Der Ionentransport zum Ventrikel ist mit Wassertransport gekoppelt.',
    notice: 'Tagesbildung = Bildungsrate × 1440 min/Tag. Volumenumsatz = Tagesbildung ÷ Gesamtliquorvolumen. '
      + 'Das Modell setzt ein stationäres kraniospinales Gesamtvolumen voraus. Die Reglergrenzen sind Lehrgrenzen.',
    sources: [
      'https://doi.org/10.1152/physrev.00004.2013',
      'https://pubmed.ncbi.nlm.nih.gov/11723260/',
      'https://doi.org/10.1016/j.clinimag.2017.02.007',
    ],
    controls: [
      { label: 'Gesamte Liquorbildungsrate', unit: 'mL/min', min: BILDUNGSRATE[0], max: BILDUNGSRATE[1], step: 'any', digits: 5, value: 500 / 1440 },
      { label: 'Gesamtliquorvolumen', unit: 'mL', min: GESAMTVOLUMEN[0], max: GESAMTVOLUMEN[1], step: 1, value: 150 },
    ],
    metrics: [
      { label: 'Tägliche Liquorbildung', unit: 'mL/Tag', digits: 2 },
      { label: 'Volumenumsatz', unit: '1/Tag', digits: 5 },
    ],
    figureMetric: 0,
    figureRange: [288, 600],
    chart: false,
    computeMetric: (index, inputs) => liquorUmsatz(...inputs)?.[metricKeys[index]] ?? Number.NaN,
    resolveInvalidHint: inputs => liquorUmsatz(...inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
