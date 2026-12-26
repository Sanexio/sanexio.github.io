import {
  AUSSCHIEDUNG,
  GALLEFLUSS_KOEFFIZIENTEN,
  GALLEFLUSS_LAB_ID,
  galleflussWerte,
} from './verdauung-leberlaeppchen-kern.js';

const METRICS = [
  ['gesamt', 'Hepatischer Gallefluss'],
  ['basis', 'Kanalikulärer Basisfluss'],
  ['duktus', 'Duktaler Beitrag'],
  ['abhaengig', 'Gallensäureabhängiger Anteil'],
];

export function applyVerdauungLeberlaeppchenContract(labs) {
  if (labs.some(item => item.id === GALLEFLUSS_LAB_ID)) return;

  const { basis, duktus, steigung } = GALLEFLUSS_KOEFFIZIENTEN;
  const decimal = value => value.toLocaleString('de-DE');
  labs.push({
    id: GALLEFLUSS_LAB_ID,
    figureLike: 'liver-study',
    jsEvaluate: true,
    organTerms: ['leber', 'leberläppchen', 'leberlaeppchen', 'galle', 'gallebildung', 'gallefluss', 'gallensäuren', 'verdauung'],
    title: 'Leber · Gallebildung und Gallefluss',
    focus: 'Kanalikuläre Sekretion und duktaler Beitrag',
    femaleFocus: 'Leber',
    note: 'Leberzellen geben Gallensäuren in die Gallenkanälchen ab. Der Lehrregler variiert ihre Ausscheidungsrate bei fester Zusammensetzung und konstantem duktalem Beitrag.',
    sources: ['https://pubmed.ncbi.nlm.nih.gov/1122919/', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4091928/'],
    controls: [{
      label: 'Gallensäurenausscheidung',
      unit: 'µmol/min',
      min: AUSSCHIEDUNG.min,
      max: AUSSCHIEDUNG.max,
      step: 0.01,
      value: AUSSCHIEDUNG.start,
    }],
    metrics: METRICS.map(([, label]) => ({ label, unit: 'mL/min', digits: 5 })),
    figureMetric: 0,
    figureRange: [0.27, 0.56326],
    group: 'Physiologie',
    chart: false,
    notice: `Gallefluss = ${decimal(basis)} mL/min + ${decimal(duktus)} mL/min + ${decimal(steigung)} µL/µmol × Ausscheidungsrate (in mL/min umgerechnet). Koeffizienten nach Prandi et al. (1975). Der Reglerbereich ist eine Lehrvariation.`,
    computeMetric: (index, [ausscheidung]) => galleflussWerte(ausscheidung)?.[METRICS[index]?.[0]] ?? Number.NaN,
    resolveInvalidHint: (_inputs, [ausscheidung]) => galleflussWerte(ausscheidung) ? null : 'außerhalb des belegten Bereichs',
  });
}
