import { LAB_ID, VOLUMENFLUSS, PRIMAERKONZENTRATION, HAUTKONZENTRATION, chloridBilanz } from './haut-ekkrine-chlorid-kern.js';
import { LAB_ID as NATRIUM_LAB_ID } from './haut-ekkrine-schweissdruese-kern.js';

const METRIC_KEYS = ['primaerfluss', 'rueckfluss', 'hautfluss'];
const FLUSSEINHEIT = 'pmol/min';

function fromControls([fluss, chlorid_haut]) {
  return chloridBilanz({ fluss, chlorid_primaer: PRIMAERKONZENTRATION, chlorid_haut });
}

export function applyHautEkkrineChloridContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;

  labs.push({
    id: LAB_ID,
    comparisonOf: NATRIUM_LAB_ID,
    jsEvaluate: true,
    organTerms: ['schweißdrüse', 'schweissdruese', 'ekkrin', 'schweißbildung', 'sweat gland'],
    title: 'Ekkrine Schweißdrüse · Chloridbilanz',
    focus: 'Chloridflüsse einer einzelnen Drüse',
    group: 'Physiologie',
    note: 'Das Endstück bildet den Primärschweiß. Im Ausführungsgang wird Chlorid rückresorbiert. Der verbleibende Chloridfluss erreicht die Haut.',
    sources: [
      'https://www.nature.com/articles/pr1982144',
      'https://doi.org/10.1152/ajpcell.1986.251.4.C649',
      'https://www.cff.org/medical-professionals/sweat-test-clinical-care-guidelines',
    ],
    controls: [
      { label: 'Volumenfluss je Drüse', unit: 'nL/min', inputType: 'number', ...VOLUMENFLUSS },
      { label: 'Chloridkonzentration an der Haut', unit: 'mmol/L', inputType: 'number', ...HAUTKONZENTRATION },
    ],
    metrics: [
      { label: 'Cl⁻-Primärfluss', unit: FLUSSEINHEIT, digits: 3 },
      { label: 'Cl⁻-Rückresorption', unit: FLUSSEINHEIT, digits: 3 },
      { label: 'Cl⁻-Hautabfluss', unit: FLUSSEINHEIT, digits: 3 },
    ],
    figureMetric: 1,
    figureRange: [306, 1300],
    chart: false,
    notice: 'Stationäre Bilanz bei gemeinsamem Volumenfluss: Primärfluss = Rückresorption + Hautabfluss. Die feste Primärkonzentration beträgt 150 mmol/L. Lehrbereich: 3,4–10,0 nL/min und 20–60 mmol/L Chlorid an der Haut.',
    computeMetric(index, values) {
      return fromControls(values)?.[METRIC_KEYS[index]] ?? Number.NaN;
    },
    resolveInvalidHint: inputs => fromControls(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
