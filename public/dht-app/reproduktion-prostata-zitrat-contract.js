import { PROSTATA_ZITRAT_LAB_ID, REZEPTOR_KD, TESTOSTERON_RANGE, zitratAnteil } from './reproduktion-prostata-zitrat-kern.js';

export function applyProstataZitratContract(labs) {
  if (labs.some(lab => lab.id === PROSTATA_ZITRAT_LAB_ID)) return;
  labs.push({
    id: PROSTATA_ZITRAT_LAB_ID,
    jsEvaluate: true,
    organTerms: ['prostata', 'prostate', 'zitrat', 'citrat'],
    title: 'Prostata · Sekretbildung und Zitrat',
    focus: 'Androgenabhängige Zitratbildung',
    group: 'Physiologie',
    note: 'Sekretzellen der Prostata geben Zitrat in das Drüsenlumen ab. In einer Organkultur der Rattenprostata stieg die Zitratanreicherung mit der Testosteronkonzentration.',
    notice: 'Hypothetische Lehrkurve: Der normierte Konzentrationsanstieg T/(K_d + T) wird proportional zur Rezeptorbelegung angenommen. K_d = 0,231 nM stammt aus einem Ratten-Rezeptorassay. Der Lehrbereich reicht von K_d/4 bis 4 × K_d.',
    sources: ['https://pubmed.ncbi.nlm.nih.gov/184085/', 'https://pubmed.ncbi.nlm.nih.gov/6708548/'],
    controls: [
      { label: 'Freies Testosteron', unit: 'nM', min: TESTOSTERON_RANGE[0], max: TESTOSTERON_RANGE[1], step: 0.00001, inputType: 'number', digits: 5, value: REZEPTOR_KD },
    ],
    metrics: [{ label: 'Normierter Zitratkonzentrationsanstieg', unit: '', digits: 2 }],
    figureRange: [0, 1],
    chart: true,
    chartYRange: [0, 1],
    computeMetric: (_index, [testosteron]) => zitratAnteil(testosteron) ?? Number.NaN,
    resolveInvalidHint: ([testosteron]) => zitratAnteil(testosteron) === null ? 'außerhalb des belegten Bereichs' : null,
  });
}
