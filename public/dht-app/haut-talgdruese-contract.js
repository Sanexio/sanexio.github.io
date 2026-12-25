import {
  LAB_ID, ZELLBESTAND, LIPIDFRACHT, REIFUNGSDAUER, SEBUMFAKTOR, sebozytenfluss,
} from './haut-talgdruese-kern.js';

function fromControls([reifungsdauer, sebum_faktor]) {
  return sebozytenfluss({
    zellbestand: ZELLBESTAND,
    lipidfracht: LIPIDFRACHT,
    reifungsdauer,
    sebum_faktor,
  });
}

export function applyHautTalgdrueseContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;

  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['talgdrüse', 'talgdruese', 'haarfollikel', 'sebozyten', 'sebum', 'holokrin'],
    title: 'Talgdrüse · Holokrine Sekretion und Zellumsatz',
    focus: 'Stationärer Sebozytenfluss',
    group: 'Physiologie',
    note: 'Am Läppchenrand entstehen neue Sebozyten. Sie reifen zur Mitte, sammeln Lipide und geben bei ihrem Zerfall den Zellinhalt als Sebum ab.',
    sources: [
      'https://medicaljournalssweden.se/actadv/article/download/17659/21509',
      'https://pubmed.ncbi.nlm.nih.gov/8129409/',
      'https://pubmed.ncbi.nlm.nih.gov/25622357/',
    ],
    controls: [
      { label: 'Reifungsdauer', unit: 'Tage', inputType: 'number', ...REIFUNGSDAUER },
      { label: 'Relativer Sebumfaktor', unit: '1', inputType: 'number', ...SEBUMFAKTOR },
    ],
    metrics: [
      { label: 'Zellfluss', unit: 'Zellen/Tag', digits: 3 },
      { label: 'Sebumfluss', unit: 'Lipidfrachten/Tag', digits: 3 },
    ],
    figureMetric: 0,
    figureRange: [40, 1000 / 21],
    chart: false,
    notice: 'Modellbereich: 21–25 Tage Reifungsdauer und Sebumfaktor 0,17–1. Pro Reifungspool mit 1.000 Zellen und einer Norm-Lipidfracht je reifer Zelle. Zellfluss = Zellbestand ÷ Reifungsdauer. Sebumfluss = Zellfluss × Lipidfracht × Sebumfaktor. Die Lipidfracht ist eine relative Einheit.',
    computeMetric(index, values) {
      const flow = fromControls(values);
      return flow?.[['zellfluss', 'sebumfluss'][index]] ?? Number.NaN;
    },
    resolveInvalidHint: inputs => fromControls(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
