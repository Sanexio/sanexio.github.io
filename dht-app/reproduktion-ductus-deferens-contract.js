import {
  DUCTUS_DEFERENS_LAB_ID,
  TRANSPORT_CONTROLS,
  transportValues,
} from './reproduktion-ductus-deferens-kern.js';

export function applyDuctusDeferensContract(labs) {
  if (labs.some(lab => lab.id === DUCTUS_DEFERENS_LAB_ID)) return;

  labs.push({
    id: DUCTUS_DEFERENS_LAB_ID,
    jsEvaluate: true,
    organTerms: ['Samenleiter', 'Ductus deferens', 'Spermientransport', 'Muskelwelle'],
    title: 'Ductus deferens · Spermientransport',
    focus: 'Samenleiter',
    note: 'Das Lehrmodell beschreibt den Transport eines Bolus durch eine Muskelwelle. '
      + 'Die Länge stammt aus der Humananatomie, die Wellengeschwindigkeit aus einer Rhesus-Modellreferenz. '
      + 'Die Kopplung ist ein Lehrparameter. Die berechnete Zeit ist eine Modellgröße.',
    sources: [
      'https://doi.org/10.1111/andr.12282',
      'https://doi.org/10.1007/BF02477128',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC1908910/',
    ],
    controls: TRANSPORT_CONTROLS.map(control => ({ ...control, inputType: 'number' })),
    metrics: [
      { label: 'Effektive Geschwindigkeit', unit: 'cm/s', digits: 2 },
      { label: 'Transportzeit', unit: 's', digits: 2 },
    ],
    figureMetric: 0,
    figureRange: [0, 10],
    group: 'Physiologie',
    chart: false,
    notice: 'Effektive Geschwindigkeit = Wellengeschwindigkeit × Kopplung. '
      + 'Transportzeit = Länge ÷ effektive Geschwindigkeit.',
    computeMetric(index, inputs) {
      const result = transportValues(inputs);
      return (index === 0 ? result?.speed : index === 1 ? result?.time : null) ?? Number.NaN;
    },
    resolveInvalidHint(inputs) {
      const result = transportValues(inputs);
      if (!result) return 'außerhalb des belegten Bereichs';
      return result.time === null ? 'Stillstand: keine endliche Transportzeit.' : null;
    },
  });
}
