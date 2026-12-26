import { REFLEX_RANGES, stretchReflexLatency, validReflexInputs } from './muskulatur-muskelspindel-kern.js';

const LAB_ID = 'muskulatur-muskelspindel-dehnungsreflex';

export function applyMuskulaturMuskelspindelContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;
  const controls = [
    ['Afferente Strecke', 'm', 0.005, 0.475],
    ['Efferente Strecke', 'm', 0.005, 0.475],
    ['Afferente Leitungsgeschwindigkeit', 'm/s', 1, 62],
    ['Efferente Leitungsgeschwindigkeit', 'm/s', 1, 52],
    ['Synaptische Verzögerung (fest)', 'ms', 0.1, 0.4],
  ].map(([label, unit, step, value], index) => {
    const [min, max] = REFLEX_RANGES[index];
    return { label, unit, min, max, step, value, femaleOnly: false };
  });
  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['muskelspindel', 'dehnungsreflex', 'intrafusale fasern', 'spindelkapsel'],
    title: 'Muskelspindel · Dehnungsreflex',
    focus: 'Skelettmuskel',
    femaleFocus: 'Skelettmuskel',
    group: 'Bewegungsapparat',
    note: 'Dehnung der intrafusalen Fasern aktiviert Ia-Afferenzen. Im Rückenmark erregen sie α-Motoneurone des gedehnten Muskels.',
    notice: 'Das Lehrmodell addiert afferente und efferente Laufzeit und eine feste synaptische Verzögerung. Die einstellbaren Strecken sind didaktische Weglängen.',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC1464738/',
      'https://jnnp.bmj.com/content/jnnp/28/6/496.full.pdf#page=4',
      'https://pubmed.ncbi.nlm.nih.gov/8988288/',
    ],
    controls,
    metrics: [{ label: 'Segmentale Laufzeit', unit: 'ms', digits: 2, femaleOnly: false }],
    figureMetric: 0,
    figureRange: [7, 34],
    chart: false,
    computeMetric: (index, inputs) => index === 0 ? stretchReflexLatency(inputs) : Number.NaN,
    resolveInvalidHint: inputs => validReflexInputs(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
