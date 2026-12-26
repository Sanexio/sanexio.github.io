import {
  FLOW_BOUNDS,
  NABELSCHNUR_LAB_ID,
  umbilicalVenousFlow,
} from './entwicklung-nabelschnur-kern.js';

export function applyEntwicklungNabelschnurContract(labs) {
  if (labs.some(lab => lab.id === NABELSCHNUR_LAB_ID)) return;
  labs.push({
    id: NABELSCHNUR_LAB_ID,
    jsEvaluate: true,
    organTerms: ['nabelschnur', 'nabelvene', 'nabelarterie', 'wharton-sulze', 'umbilikalvene'],
    title: 'Nabelschnur · Durchfluss in der Nabelvene',
    focus: 'Nabelschnur und plazentarer Kreislauf',
    group: 'Physiologie',
    note: 'Die Nabelvene führt Blut von der Plazenta zum Fetus. Zwei Nabelarterien führen es zurück zur Plazenta. Die gelatinöse Wharton-Sulze umgibt die Gefäße.',
    sources: [
      'https://repub.eur.nl/pub/51333/030625_Boito-Simona-Maria-Elena.pdf#page=61',
      'https://openstax.org/books/anatomy-and-physiology-2e/pages/28-2-embryonic-development',
    ],
    controls: [
      { label: 'Luminale Querschnittsfläche', unit: 'mm²', min: FLOW_BOUNDS.area[0], max: FLOW_BOUNDS.area[1], step: 0.1, value: 51.4 },
      { label: 'Querschnittsgemittelte Geschwindigkeit', unit: 'cm/s', min: FLOW_BOUNDS.speed[0], max: FLOW_BOUNDS.speed[1], step: 0.01, value: 7.13 },
    ],
    metrics: [{ label: 'Volumenstrom der Nabelvene', unit: 'mL/min', digits: 4 }],
    figureMetric: 0,
    figureRange: [0, 60 * FLOW_BOUNDS.speed[1] * (FLOW_BOUNDS.area[1] / 100)],
    chart: false,
    notice: 'Q = 60 × v × (A / 100). A in mm², v in cm/s, Q in mL/min. Die Eingabegrenzen bilden publizierte Messwerte der freien Nabelschnurschlinge ab.',
    computeMetric: (index, values) => index === 0 ? umbilicalVenousFlow(values) : Number.NaN,
    resolveInvalidHint: (_inputs, values) =>
      Number.isFinite(umbilicalVenousFlow(values)) ? null : 'außerhalb des belegten Bereichs',
  });
}
