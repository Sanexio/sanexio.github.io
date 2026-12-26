import { BOUNDS, INVALID_RANGE_HINT, LAB_ID, hookeMetric, validHookeInputs } from './bewegungsapparat-elastischer-knorpel-kern.js';

export function applyElastischerKnorpelContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;

  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['elastischer knorpel', 'ohrmuschel', 'auricula'],
    title: 'Elastischer Knorpel · Rückstellkraft der Ohrmuschel',
    focus: 'Ohrmuschel',
    femaleFocus: 'Ohrmuschel',
    group: 'Bewegungsapparat',
    note: 'Elastische Fasern unterstützen die Formrückkehr der Ohrmuschel. Der Versuch bildet eine kleine axiale Kompression mit fester Einheitsgeometrie ab.',
    notice: 'Lineares Lehrmodell mit k = E·A/L und F = k·x. Die Rückstellkraft −F wirkt entgegen der Kompression. Querschnitt und Dicke betragen jeweils 1 mm² bzw. 1 mm.',
    sources: [
      'https://doi.org/10.1007/s10439-016-1688-1',
      'https://openstax.org/books/college-physics-2e/pages/5-3-elasticity-stress-and-strain',
    ],
    controls: [
      { label: 'Kompressionsmodul E', unit: 'MPa', step: 0.01, value: 1.66 },
      { label: 'Querschnitt A', unit: 'mm²', step: 1, value: 1 },
      { label: 'Unbelastete Dicke L', unit: 'mm', step: 1, value: 1 },
      { label: 'Kompressionsweg x', unit: 'mm', step: 0.001, value: 0 },
    ].map((control, index) => {
      const [min, max] = BOUNDS[index];
      return { ...control, min, max, femaleOnly: false };
    }),
    metrics: [
      { label: 'Druckkraft F', unit: 'N', digits: 4, femaleOnly: false },
      { label: 'Rückstellkraft −F', unit: 'N', digits: 4, femaleOnly: false },
    ],
    figureMetric: 0,
    figureRange: [0, 0.139],
    chart: false,
    computeMetric: hookeMetric,
    resolveInvalidHint: inputs => validHookeInputs(inputs) ? null : INVALID_RANGE_HINT,
  });
}
