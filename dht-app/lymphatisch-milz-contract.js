import { MILZ_CONTROLS, MILZ_LAB_ID, milzValues } from './lymphatisch-milz-kern.js';

export function applyLymphatischMilzContract(labs) {
  if (labs.some(lab => lab.id === MILZ_LAB_ID)) return;

  labs.push({
    id: MILZ_LAB_ID,
    jsEvaluate: true,
    organTerms: ['milz', 'lien', 'spleen', 'pulpa', 'erythrozyten', 'erythrozytenabbau'],
    title: 'Milz · Erythrozytenumsatz',
    focus: 'Milz',
    group: 'Physiologie',
    note: 'In der roten Pulpa müssen sich Erythrozyten beim Eintritt in die Sinus verformen. '
      + 'Makrophagen entfernen zurückgehaltene alternde Zellen. Auch andere Organe tragen zum Abbau bei.',
    notice: 'Bestand = Konzentration × Blutvolumen. '
      + 'Im Gleichgewicht entspricht der systemische Abbau pro Tag dem Bestand geteilt durch die mittlere Lebensdauer.',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC8006275/',
      'https://pubmed.ncbi.nlm.nih.gov/21936146/',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC4122272/',
    ],
    controls: MILZ_CONTROLS,
    metrics: [
      { label: 'Zirkulierender Bestand', unit: 'Billionen Zellen', digits: 2 },
      { label: 'Systemischer Abbau', unit: 'Milliarden Zellen/Tag', digits: 3 },
    ],
    figureMetric: 1,
    figureRange: [126, 2530],
    chart: false,
    computeMetric: (index, inputs) => {
      const values = milzValues(inputs);
      if (!values) return Number.NaN;
      return index === 0 ? values.bestand / 1e12 : values.abbau_pro_tag / 1e9;
    },
    resolveInvalidHint: (_inputs, values) => Number.isFinite(values[0]) ? null : 'außerhalb des belegten Bereichs',
  });
}
