import { CORPUS_LUTEUM_LAB_ID, DAY_RANGE, progesteroneAtDay } from './reproduktion-corpus-luteum-kern.js';

export function applyCorpusLuteumContract(labs) {
  if (labs.some(lab => lab.id === CORPUS_LUTEUM_LAB_ID)) return;
  labs.push({
    id: CORPUS_LUTEUM_LAB_ID,
    jsEvaluate: true,
    requiresFemale: true,
    organTerms: ['gelbkörper', 'gelbkoerper', 'corpus luteum', 'lutealphase', 'progesteron'],
    title: 'Gelbkörper · Progesteron in der Lutealphase',
    focus: 'Lutealphase und Progesteron',
    femaleFocus: 'Gelbkörper',
    group: 'Physiologie',
    note: 'Die menschliche Lehrkurve verwendet Tagesmediane nach dem LH-Gipfel als Bezugspunkt für die Ovulation.',
    notice: 'Zwischen den Stützstellen wird linear interpoliert. Das Plateau an Tag 6–8 ist der gerundete Mittelwert der drei Tagesmediane. Das Modell glättet kurzfristige Schwankungen.',
    sources: [
      'https://doi.org/10.1515/CCLM.2006.160',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC8042396/',
    ],
    controls: [
      { label: 'Tag nach Ovulation (angenähert)', unit: 'd', min: DAY_RANGE[0], max: DAY_RANGE[1], step: 0.1, inputType: 'number', digits: 1, value: 7 },
    ],
    metrics: [{ label: 'Progesteron', unit: 'nmol/L', digits: 3 }],
    figureMetric: 0,
    figureRange: [0, 40],
    chart: true,
    computeMetric: (_index, [day]) => progesteroneAtDay(day) ?? Number.NaN,
    resolveInvalidHint: ([day]) => progesteroneAtDay(day) === null ? 'außerhalb des belegten Bereichs' : null,
  });
}
