import { BOUNDS, PURKINJE_LAB_ID, erregungsleitung } from './herz-purkinje-fasern-kern.js';

const parameters = [
  ['l', 'Gleiche Vergleichsstrecke', 'mm', 3],
  ['v_av', 'AV-Knoten-Leitung (Modellannahme)', 'm/s', 0.05],
  ['v_myo', 'Ventrikuläre Arbeitsmyokard-Leitung · Hund', 'm/s', 0.58],
  ['v_p', 'Purkinje-Schichtleitung · Hund', 'm/s', 1.62],
];
const readings = [
  ['t_av', 'Laufzeit im AV-Knoten (Modellannahme)'],
  ['t_myo', 'Laufzeit im Arbeitsmyokard · Hund'],
  ['t_p', 'Laufzeit in der Purkinje-Schicht · Hund'],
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
    notice: 'Hund: Purkinje 1,59–1,67 m/s (Rawling et al. 1985, S. 252–261), '
      + 'Kammermyokard 0,25–0,58 m/s (Roberts et al. 1979, S. 701–712; beide Bereiche aus DHT-Bestand). '
      + 'AV-Knoten: 0,05 m/s ist eine didaktische Modellannahme. '
      + 'Mensch: Durrer et al. 1970, S. 907, maßen im isolierten Herzen intramural 0,464 ± 0,027 m/s '
      + '(ein Herz, transmurale Stimulation in beiden Richtungen) und septal 0,449 bzw. 0,434 m/s (links nach rechts bzw. umgekehrt). '
      + 'Aus zwei Purkinje-Potentialen im linken Septum schätzten sie indirekt etwa 2 m/s (ein Herz). '
      + 'Direkte Werte für AV-Knoten, Schenkel und Purkinje-Netz bleiben offen (Kupersmith et al. 1973: Volltext nicht erreichbar). '
      + 'Abruf 2026-12-24. Laufzeit in ms = Strecke in mm / Geschwindigkeit in m/s.',
    sources: [
      'https://doi.org/10.1161/01.CIR.24.2.506',
      'https://doi.org/10.1161/01.RES.44.5.701',
      'https://doi.org/10.1161/01.RES.57.2.252',
      'https://dspace.library.uu.nl/bitstream/handle/1874/206909/062%20Total%20excitation%20of%20the%20isolated%20human%20heart.pdf',
      'https://pubmed.ncbi.nlm.nih.gov/4696799/',
    ],
    controls: parameters.map(([key, label, unit, value]) => {
      const [min, max] = BOUNDS[key];
      return { label, unit, min, max, step: 0.01, value };
    }),
    metrics: readings.map(([, label]) => ({ label, unit: 'ms', digits: 6 })),
    figureMetric: 2,
    figureRange: [0, 3.2],
    computeMetric: (index, values) => evaluate(values)?.[readings[index][0]] ?? Number.NaN,
    resolveInvalidHint: values => evaluate(values) ? null : 'außerhalb des Modellbereichs',
  });
}
