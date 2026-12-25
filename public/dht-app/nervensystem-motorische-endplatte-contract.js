import { NMJ_CONDUCTANCE_LAB_ID, PARAMETERS, endplatePotential } from './nervensystem-motorische-endplatte-kern.js';

const metricKeys = ['epp', 'reserve', 'sicherheitsfaktor'];

export function applyNervensystemMotorischeEndplatteContract(labs, learning) {
  const lab = {
    id: NMJ_CONDUCTANCE_LAB_ID,
    jsEvaluate: true,
    organTerms: ['endplatte', 'endplattenpotenzial', 'neuromuskuläre übertragung', 'acetylcholin', 'skelettmuskel', 'quanten'],
    title: 'Motorische Endplatte · Neuromuskuläre Übertragung',
    focus: 'Erregungsübertragung auf die Skelettmuskelfaser',
    figureLike: 'muscle',
    histologyID: 'endplatte-einzelfeld',
    note: 'Ein freigesetztes Acetylcholinquantum trägt im linearen Lehrmodell ein Miniaturpotenzial bei. '
      + 'Das Modell beschreibt die mittlere Amplitude nach einem Einzelreiz. Die feste Modellschwelle von 10 mV ist aus Literaturankern abgeleitet.',
    notice: 'Endplattenpotenzial = Quantengehalt × Miniaturpotenzial. '
      + 'Reserve = Endplattenpotenzial − Modellschwelle. Sicherheitsfaktor = Endplattenpotenzial ÷ Modellschwelle.',
    sources: ['https://pubmed.ncbi.nlm.nih.gov/1351415/', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9208267/'],
    controls: PARAMETERS.map(field => ({ ...field, inputType: 'number' })),
    metrics: [
      { label: 'Endplattenpotenzial', unit: 'mV', digits: 3 },
      { label: 'Reserve zur Modellschwelle', unit: 'mV', digits: 3 },
      { label: 'Sicherheitsfaktor', unit: '', digits: 3 },
    ],
    figureMetric: 0,
    figureRange: [0, 20],
    group: 'Physiologie',
    chart: false,
    computeMetric: (index, inputs) => endplatePotential(inputs)?.[metricKeys[index]] ?? Number.NaN,
    resolveInvalidHint: inputs => endplatePotential(inputs) ? null : 'außerhalb des belegten Bereichs',
  };
  const existing = labs.findIndex(item => item.id === lab.id);
  if (existing < 0) labs.push(lab);
  else labs[existing] = lab;

  learning.questions[lab.id] = [
    {
      prompt: 'Wie entsteht im linearen Modell das Endplattenpotenzial?',
      answer: 'Es ist das Produkt aus Quantengehalt und Amplitude eines Miniaturpotenzials.',
      level: 'Anwendung',
    },
    {
      prompt: 'Wie unterscheiden sich Reserve und Sicherheitsfaktor?',
      answer: 'Die Reserve ist die Differenz zur Modellschwelle in Millivolt. Der Sicherheitsfaktor ist das Verhältnis zur Modellschwelle.',
      level: 'Vertiefung',
    },
  ];
}
