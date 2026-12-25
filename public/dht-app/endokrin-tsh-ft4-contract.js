import { freeThyroxine, TSH_RANGE } from './endokrin-tsh-ft4-kern.js';

export function applyTshFt4Contract(labs) {
  labs.push({
    id: 'endokrin-schilddruesenfollikel-tsh-ft4',
    jsEvaluate: true,
    organTerms: ['Schilddrüse', 'Schilddrüsenfollikel', 'thyroid gland', 'glandula thyreoidea', 'TSH', 'fT4'],
    title: 'Schilddrüse · Regelkreis TSH und freies T4',
    focus: 'Schilddrüse',
    note: 'TSH regt die Schilddrüse zur Hormonbildung an. Freies T4 hemmt über die negative Rückkopplung die TSH-Freisetzung. '
      + 'Die abfallende Kennlinie zeigt die empirische Beziehung in einer Population im Gleichgewicht (Fitzgerald und Bean, 2016, Methods und Abb. 1).',
    sources: [
      'https://doi.org/10.1155/2016/6351473',
      'https://endocrinology.testcatalog.org/show/FRT4',
      'https://www.mayocliniclabs.com/test-catalog/Overview/8939',
    ],
    controls: [{
      label: 'TSH', unit: 'mIU/L', inputType: 'number',
      min: TSH_RANGE[0], max: TSH_RANGE[1], step: 0.01, value: 1.452347702903119,
    }],
    metrics: [{ label: 'Freies T4', unit: 'pmol/L', digits: 2 }],
    group: 'Physiologie',
    chart: true,
    chartYRange: [12, 27],
    figureRange: [13, 26],
    histologyID: 'schilddruesenfollikel',
    notice: 'Mayo Clinic Laboratories, Referenzintervalle ab 20 Jahren: TSH 0,3–4,2 mIU/L und freies T4 0,9–1,7 ng/dL (ca. 11,6–21,9 pmol/L). '
      + 'Der Lehrbereich der Kennlinie umfasst 13–26 pmol/L.',
    computeMetric: (_index, [tsh]) => freeThyroxine(tsh) ?? Number.NaN,
    resolveInvalidHint: ([tsh]) => freeThyroxine(tsh) === null ? 'außerhalb des belegten Bereichs' : null,
  });
}
