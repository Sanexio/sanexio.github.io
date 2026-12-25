import { GLUCOSE_RANGE, insulinSecretion } from './endokrin-langerhans-insel-kern.js';

export function applyLangerhansInselContract(labs) {
  labs.push({
    id: 'endokrin-langerhans-insel',
    jsEvaluate: true,
    organTerms: ['Langerhans-Insel', 'Pankreas', 'Bauchspeicheldrüse', 'Insulinsekretion'],
    title: 'Langerhans-Insel · glukoseabhängige Insulinsekretion',
    focus: 'Glukoseantwort humaner Inseln',
    note: 'Empirische Hill-Kurve für die mittlere Sekretionsrate humaner Inseln in der Perifusion ex vivo. IEQ bezeichnet ein Inseläquivalent.',
    sources: ['https://doi.org/10.3389/fendo.2019.00680'],
    controls: [{
      label: 'Glukose', unit: 'mmol/L',
      min: GLUCOSE_RANGE[0], max: GLUCOSE_RANGE[1], step: 0.1, value: 5,
    }],
    metrics: [
      { label: 'Insulinsekretion', unit: 'pg/(min·IEQ)', digits: 3 },
      { label: 'Anteil am G30-Wert', unit: '%', digits: 2 },
    ],
    group: 'Physiologie',
    chart: true,
    chartMetrics: [0],
    chartYRange: [0, 9],
    notice: 'Hill-Mittelpunkt bei 7,9 mmol/L, Hill-Exponent 3,2, Referenzrate bei 30 mmol/L von 8,3 pg/(min·IEQ).',
    computeMetric: (index, [glucose]) => {
      const values = insulinSecretion(glucose);
      return (index === 0 ? values?.sekretion : values?.prozent_g30) ?? Number.NaN;
    },
    resolveInvalidHint: (_inputs, [glucose]) =>
      insulinSecretion(glucose) ? null : 'außerhalb des belegten Bereichs',
  });
}
