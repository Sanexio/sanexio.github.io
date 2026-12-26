import { INVALID_RANGE_HINT, PARAMETERS, SINUSKNOTEN_LAB_ID, sinusRamp } from './herz-sinusknoten-kern.js';

const metrics = [
  { key: 'heartRate', label: 'Modellierte Herzfrequenz', unit: '1/min', digits: 5 },
  { key: 'diastolicTime', label: 'Zeit bis zur Schwelle', unit: 's', digits: 6 },
];

export function applyHerzSinusknotenContract(labs) {
  if (labs.some(lab => lab.id === SINUSKNOTEN_LAB_ID)) return;

  labs.push({
    id: SINUSKNOTEN_LAB_ID,
    jsEvaluate: true,
    panelOnly: true,
    title: 'Sinusknoten · Schrittmacherpotenzial und Herzfrequenz',
    focus: 'Diastolische Depolarisation bis zur Schwelle',
    organTerms: ['Herz', 'Sinusknoten', 'Schrittmacherzellen', 'HCN4', 'cAMP'],
    group: 'Physiologie',
    controls: PARAMETERS.map(field => ({ ...field, inputType: 'number' })),
    metrics,
    figureRange: [50, 90],
    notice: 'Eine steilere Depolarisation erreicht die Schwelle früher. Bei gleicher Restzeit steigt die Herzfrequenz.',
    note: 'Die Rampenzeit ist der Spannungsabstand bis zur Schwelle geteilt durch die Steigung. '
      + 'Die Frequenz ergibt sich aus 60 geteilt durch die Summe aus Rampen- und Restzeit in Sekunden. '
      + 'Das Modell setzt eine lineare Rampe und eine 1:1-Überleitung voraus. Startpotenzial, Schwelle und Restzeit sind Festwerte.',
    sources: [
      'https://iopscience.iop.org/book/edit/978-0-7503-2064-1/chapter/bk978-0-7503-2064-1ch1',
      'https://pubmed.ncbi.nlm.nih.gov/17823213/',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC3385584/',
    ],
    computeMetric: (index, inputs) => sinusRamp(inputs)?.[metrics[index]?.key] ?? Number.NaN,
    resolveInvalidHint: inputs => sinusRamp(inputs) ? null : INVALID_RANGE_HINT,
    molecularView: { label: 'HCN4/cAMP · Kinetik öffnen', open: async opener => {
      const { openSinusknotenMolecular } = await import('./molekular/physiologie.js');
      return openSinusknotenMolecular(opener, 'Kinetik');
    } },
  });
}
