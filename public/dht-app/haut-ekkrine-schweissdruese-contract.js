import { LAB_ID, VOLUMENFLUSS, RESTFUNKTION, natriumBilanz } from './haut-ekkrine-schweissdruese-kern.js';

const FLUSSEINHEIT = 'nmol/(cm²·min)';
const METRIC_KEYS = ['primaerfluss', 'rueckfluss', 'endfluss', 'endkonz'];

function fromControls([q, restfunktion]) {
  return natriumBilanz({ q, restfunktion });
}

export function applyHautEkkrineSchweissdrueseContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;

  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['schweißdrüse', 'schweissdruese', 'ekkrin', 'schweißbildung', 'sweat gland'],
    title: 'Ekkrine Schweißdrüse · Schweißbildung und NaCl-Rückresorption',
    focus: 'Natriumbilanz je Unterarm-Hautfläche',
    group: 'Physiologie',
    note: 'Das sekretorische Endstück bildet Primärschweiß. Der Ausführungsgang resorbiert Natrium und Chlorid bei geringer Wasserdurchlässigkeit.',
    sources: ['https://doi.org/10.1152/japplphysiol.90503.2008', 'https://doi.org/10.1038/301421a0'],
    controls: [
      { label: 'Schweiß-Volumenfluss', unit: 'µL/(cm²·min)', inputType: 'number', ...VOLUMENFLUSS },
      { label: 'Anteil der Referenzrückresorption', unit: '1', inputType: 'number', ...RESTFUNKTION },
    ],
    metrics: [
      { label: 'Na⁺-Primärfluss', unit: FLUSSEINHEIT, digits: 3 },
      { label: 'Na⁺-Rückresorption', unit: FLUSSEINHEIT, digits: 3 },
      { label: 'Na⁺-Endfluss', unit: FLUSSEINHEIT, digits: 3 },
      { label: 'Na⁺-Endkonzentration', unit: 'mmol/L', digits: 3 },
    ],
    figureMetric: 3,
    figureRange: [19, 141],
    chart: false,
    notice: 'Stationäres Modell für 0,25–0,82 µL/(cm²·min). Primärkonzentration 141 mmol/L. Die Referenz-Endkonzentration steigt linear von 19 auf 59 mmol/L. Die Rückresorption ist der eingestellte Anteil am Produkt aus Volumenfluss und Konzentrationsdifferenz. Der Endfluss ergibt sich aus der Differenz von Primärfluss und Rückresorption. Endkonzentration = Endfluss ÷ Volumenfluss. Natrium dient als NaCl-Äquivalent. Chlorid wird nicht separat berechnet.',
    computeMetric(index, values) {
      return fromControls(values)?.[METRIC_KEYS[index]] ?? Number.NaN;
    },
    resolveInvalidHint: inputs => fromControls(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
