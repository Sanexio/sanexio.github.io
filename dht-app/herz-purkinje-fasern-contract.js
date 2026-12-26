import { BOUNDS, PURKINJE_LAB_ID, erregungsleitung } from './herz-purkinje-fasern-kern.js';

const parameters = [
  ['l', 'Gleiche Vergleichsstrecke', 'mm', 3],
  ['v_av', 'Lokale AV-Knoten-Leitung (Festwert)', 'm/s', 0.05],
  ['v_myo', 'Ventrikuläre Arbeitsmyokard-Leitung', 'm/s', 0.58],
  ['v_p', 'Purkinje-Schichtleitung', 'm/s', 1.62],
];
const readings = [
  ['t_av', 'Laufzeit im AV-Knoten'],
  ['t_myo', 'Laufzeit im Arbeitsmyokard'],
  ['t_p', 'Laufzeit in der Purkinje-Schicht'],
];

function evaluate(values) {
  return erregungsleitung(Object.fromEntries(parameters.map(([key], i) => [key, values[i]])));
}

export function applyHerzPurkinjeFasernContract(labs) {
  if (labs.some(lab => lab.id === PURKINJE_LAB_ID)) return;

  labs.push({
    id: PURKINJE_LAB_ID,
    jsEvaluate: true,
    figureLike: 'cardiac-cycle',

    organTerms: ['herz', 'heart', 'purkinje', 'erregungsleitung', 'av-knoten', 'arbeitsmyokard'],
    title: 'Purkinje-Fasern · Erregungsleitung',
    focus: 'Laufzeit auf gleich langen Modellstrecken im Herzen',
    group: 'Physiologie',
    note: 'Drei Gewebe leiten die Erregung über dieselbe didaktisch gewählte Strecke. '
      + 'Die Strecken stehen als Alternativen nebeneinander.',
    notice: 'Pro Gewebe gilt Laufzeit = Strecke / Geschwindigkeit. Mit mm und m/s ergibt sich die Laufzeit in ms.',
    sources: [
      'https://doi.org/10.1161/01.CIR.24.2.506',
      'https://doi.org/10.1161/01.RES.44.5.701',
      'https://doi.org/10.1161/01.RES.57.2.252',
    ],
    controls: parameters.map(([key, label, unit, value]) => {
      const [min, max] = BOUNDS[key];
      return { label, unit, min, max, step: 0.01, value };
    }),
    metrics: readings.map(([, label]) => ({ label, unit: 'ms', digits: 6 })),
    figureMetric: 2,
    figureRange: [0, 3.2],
    computeMetric: (index, values) => evaluate(values)?.[readings[index][0]] ?? Number.NaN,
    resolveInvalidHint: values => evaluate(values) ? null : 'außerhalb des belegten Bereichs',
  });
}
