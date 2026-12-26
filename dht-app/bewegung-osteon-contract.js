import { OSTEON_CONTROLS, OSTEON_LAB_ID, osteonValues } from './bewegung-osteon-kern.js';

export function applyBewegungOsteonContract(labs) {
  if (labs.some(lab => lab.id === OSTEON_LAB_ID)) return;

  labs.push({
    id: OSTEON_LAB_ID,
    jsEvaluate: true,
    organTerms: ['knochen', 'osteon', 'havers-kanal', 'kompakta', 'spongiosa', 'skelett', 'knochenumbau'],
    title: 'Osteon · Kompakta und Knochenumbau',
    focus: 'Knochen',
    group: 'Physiologie',
    note: 'Eindimensionale Diffusions-Zeitskala aus menschlichen Weglängen und Fluorescein-Diffusion in der Maus. '
      + 'Gefäßwand, Sauerstoffverbrauch, Strömung und Alterseffekte bleiben unberücksichtigt.',
    notice: 'Diffusions-Zeitskala = Weg² ÷ (2 × Diffusionskoeffizient). '
      + 'Der Jahresumbau wird separat betrachtet. Verhältnis = Spongiosa ÷ Kompakta.',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC7203595/',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC1187997/',
      'https://www.icrp.org/publication.asp?id=ICRP+Publication+89',
    ],
    controls: OSTEON_CONTROLS,
    metrics: [
      { label: 'Diffusions-Zeitskala', unit: 's', digits: 2 },
      { label: 'Verhältnis Spongiosa zu Kompakta', unit: '1', digits: 2 },
      { label: 'Kompakta in einem Jahr', unit: '%', digits: 2 },
      { label: 'Spongiosa in einem Jahr', unit: '%', digits: 2 },
    ],
    figureMetric: 0,
    figureRange: [1, 30],
    chart: false,
    computeMetric: (index, values) => osteonValues(values)?.[index] ?? Number.NaN,
    resolveInvalidHint: (_inputs, values) => Number.isFinite(values[0]) ? null : 'außerhalb des belegten Bereichs',
  });
}
