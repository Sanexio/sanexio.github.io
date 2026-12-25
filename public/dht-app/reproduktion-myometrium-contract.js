import {
  laplacePressure, validLaplaceInputs, TENSION_RANGE, RADIUS_RANGE,
} from './reproduktion-myometrium-kern.js';

export const MYOMETRIUM_LAB_ID = 'reproduktion-myometrium-laplace';

export function applyReproduktionMyometriumContract(labs) {
  if (labs.some(lab => lab.id === MYOMETRIUM_LAB_ID)) return;
  labs.push({
    id: MYOMETRIUM_LAB_ID,
    requiresFemale: true,
    jsEvaluate: true,
    organTerms: ['myometrium', 'uterus', 'gebärmutter', 'wehen', 'laplace'],
    title: 'Myometrium · Wehen und Laplace-Wandspannung',
    femaleFocus: 'Gebärmutter',
    group: 'Reproduktion',
    note: 'In glatten Muskelzellen ermöglicht Calcium über Calmodulin und die Myosin-Leichtketten-Kinase die Kraftentwicklung. Mehr aktive Spannung erhöht bei gleichem Radius die Druckamplitude.',
    notice: 'Lehrmodell einer Kugelschale mit gleicher Membranspannung in beiden Hauptkrümmungsrichtungen. T ist Wandstress mal Wanddicke. ΔP = (2·T/r) / 133,3224 in mmHg und gibt den Druckanstieg über dem Ruhewert an. Oxytocinrezeptor-Aktivierung verstärkt die Kontraktion, Calciumkanalblockade schwächt sie.',
    sources: [
      'https://doi.org/10.1371/journal.pcbi.1003850',
      'https://pubmed.ncbi.nlm.nih.gov/1171089/',
      'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC6312452/',
      'https://pubmed.ncbi.nlm.nih.gov/1984207/',
    ],
    controls: [
      { label: 'Aktive zusätzliche Membranspannung T', unit: 'N/m', min: TENSION_RANGE[0], max: TENSION_RANGE[1], step: 0.01, value: 274.7, femaleOnly: false },
      { label: 'Effektiver Kugelradius r', unit: 'm', min: RADIUS_RANGE[0], max: RADIUS_RANGE[1], step: 0.001, value: 0.102, femaleOnly: false },
    ],
    metrics: [{ label: 'Modellierte Druckamplitude', unit: 'mmHg', digits: 2, femaleOnly: false }],
    figureMetric: 0,
    figureRange: [23, 74],
    chart: false,
    computeMetric: (index, inputs) => index === 0 ? laplacePressure(inputs) : Number.NaN,
    resolveInvalidHint: inputs => validLaplaceInputs(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
