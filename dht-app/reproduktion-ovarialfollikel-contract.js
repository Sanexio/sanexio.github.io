import { AROMATASE_RANGE, DAY_RANGE, OVARIALFOLLIKEL_LAB_ID, estradiolAtDay } from './reproduktion-ovarialfollikel-kern.js';

export function applyOvarialfollikelContract(labs) {
  if (labs.some(lab => lab.id === OVARIALFOLLIKEL_LAB_ID)) return;
  labs.push({
    id: OVARIALFOLLIKEL_LAB_ID,
    jsEvaluate: true,
    requiresFemale: true,
    organTerms: ['eierstock', 'ovarium', 'ovary', 'ovarialfollikel', 'follikelreifung', 'follikelphase', 'östradiol', 'oestradiol', 'estradiol'],
    title: 'Ovarialfollikel · Östradiol bis zum LH-Gipfel',
    focus: 'Follikelreifung und Östradiol',
    femaleFocus: 'Ovarialfollikel',
    group: 'Physiologie',
    note: 'Die Lehrkurve verbindet gerundete Mittelwerte der Follikelphase. Mit der Follikelreifung steigt Östradiol an. Tag 0 ist der beobachtete LH-Gipfel.',
    notice: 'Zwischen den Stützstellen verläuft die Kurve linear. Der Aromatase-Anteil skaliert den Anstieg über dem frühen Anker von 125 pmol/L.',
    sources: ['https://doi.org/10.1016/j.cca.2019.04.062'],
    controls: [
      { label: 'Tag relativ zum LH-Gipfel', unit: 'd', min: DAY_RANGE[0], max: DAY_RANGE[1], step: 0.1, inputType: 'number', digits: 1, value: -3 },
      { label: 'Aromatase-Aktivität', unit: 'Anteil', min: AROMATASE_RANGE[0], max: AROMATASE_RANGE[1], step: 0.01, inputType: 'number', digits: 2, value: 1 },
    ],
    metrics: [{ label: 'Östradiol', unit: 'pmol/L', digits: 2 }],
    figureMetric: 0,
    figureRange: [0, 900],
    chart: true,
    computeMetric: (_index, values) => estradiolAtDay(...values)?.estradiol ?? Number.NaN,
    resolveInvalidHint: values => estradiolAtDay(...values) === null ? 'außerhalb des belegten Bereichs' : null,
  });
}
