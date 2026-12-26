import { JEJUNUM_BASIS, JEJUNUM_CONTROLS, JEJUNUM_LAB_ID, jejunumValues } from './verdauung-jejunum-kern.js';

export function applyVerdauungJejunumContract(labs) {
  if (labs.some(lab => lab.id === JEJUNUM_LAB_ID)) return;

  labs.push({
    id: JEJUNUM_LAB_ID,
    jsEvaluate: true,
    panelOnly: true,
    organTerms: ['jejunum', 'leerdarm', 'ringfalten', 'zotten', 'mikrovilli', 'resorption'],
    title: 'Jejunum · Oberflächenvergrößerung und Resorption',
    focus: 'Jejunum',
    femaleFocus: 'Jejunum',
    group: 'Physiologie',
    note: 'Ringfalten, Zotten und Mikrovilli vergrößern die Kontaktfläche zum Darmlumen. Der dimensionslose Kapazitätsindex verbindet den geometrischen Flächengewinn mit einer normierten Enzymaktivität.',
    notice: 'Bezugsfläche 1 cm². Die Flächenfaktoren werden nacheinander multipliziert. Der Kapazitätsindex ist ein Modellwert; die Glukoseaufnahme hängt zusätzlich von Transportern wie SGLT1 ab.',
    sources: [
      'https://pure.manchester.ac.uk/ws/portalfiles/portal/54584331/FULL_TEXT.PDF#page=125',
      'https://pubmed.ncbi.nlm.nih.gov/24694282/',
      'https://doi.org/10.1038/350354a0',
    ],
    controls: JEJUNUM_CONTROLS,
    metrics: [
      { label: 'Faltenfläche', unit: 'cm²', digits: 4 },
      { label: 'Zottenfläche', unit: 'cm²', digits: 4 },
      { label: 'Membranfläche', unit: 'cm²', digits: 4 },
      { label: 'Kapazitätsindex', unit: '', digits: 4 },
    ],
    figureMetric: 2,
    figureRange: [1, 190.3782],
    chart: false,
    computeMetric: (index, values) => jejunumValues(JEJUNUM_BASIS, values)?.[index] ?? Number.NaN,
    resolveInvalidHint: (_inputs, values) => Number.isFinite(values[0]) ? null : 'außerhalb des belegten Bereichs',
  });
}
