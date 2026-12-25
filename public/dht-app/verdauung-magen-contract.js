import { MAGEN_CONTROLS, MAGEN_LAB_ID, magenValues } from './verdauung-magen-kern.js';

export function applyVerdauungMagenContract(labs) {
  if (labs.some(lab => lab.id === MAGEN_LAB_ID)) return;

  labs.push({
    id: MAGEN_LAB_ID,
    jsEvaluate: true,
    organTerms: ['magen', 'stomach', 'corpusdrüsen', 'belegzellen', 'säuresekretion'],
    title: 'Magen · Belegzellen und Säuresekretion',
    focus: 'Magen',
    femaleFocus: 'Magen',
    group: 'Physiologie',
    note: 'Die Protonenpumpe der Belegzellen tauscht Protonen gegen Kalium aus. Das Lehrmodell setzt netto titrierbare Säure näherungsweise mit freien Protonen gleich.',
    notice: 'H⁺ (mmol/l) = 1000 × Säureausstoß ÷ Sammelvolumen. pH = −log₁₀(H⁺ in mol/l).',
    sources: [
      'https://www.jci.org/articles/view/110969',
      'https://pubmed.ncbi.nlm.nih.gov/11388095/',
    ],
    controls: MAGEN_CONTROLS,
    metrics: [
      { label: 'H⁺-Konzentration', unit: 'mmol/l', digits: 4 },
      { label: 'Modell-pH', unit: '', digits: 5 },
    ],
    figureMetric: 0,
    figureRange: [0, 160],
    chart: false,
    computeMetric: (index, values) => magenValues(values)?.[index] ?? Number.NaN,
    resolveInvalidHint: (_inputs, values) => Number.isFinite(values[0]) ? null : 'außerhalb des belegten Bereichs',
  });
}
