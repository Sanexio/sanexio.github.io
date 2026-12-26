import { BOUNDS, NETZHAUT_LAB_ID, dunkeladaptation } from './sinnesorgane-netzhaut-kern.js';

const METRICS = ['zapfen', 'staebchen', 'reizschwelle'];

export function applySinnesorganeNetzhautContract(labs) {
  if (labs.some(lab => lab.id === NETZHAUT_LAB_ID)) return;

  const controls = [
    { label: 'Zeit im Dunkeln', unit: 'min', step: 0.1, value: 0 },
    { label: 'Knick der Adaptationskurve', unit: 'min', step: 0.1, value: 11 },
    { label: 'Abfallrate der Stäbchenschwelle (S2)', unit: 'log₁₀/min', step: 0.01, value: 0.24 },
  ].map((control, index) => ({ ...control, min: BOUNDS[index][0], max: BOUNDS[index][1] }));

  labs.push({
    id: NETZHAUT_LAB_ID,
    jsEvaluate: true,
    organTerms: ['auge', 'netzhaut', 'retina', 'stäbchen', 'zapfen', 'dunkeladaptation'],
    title: 'Netzhaut · Dunkeladaptation',
    focus: 'Zapfen- und Stäbchenschwelle im Dunkeln',
    note: 'Die Schwellen geben den log₁₀-Abstand zur vollständig dunkeladaptierten Stäbchenschwelle an.',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC4763127/',
      'https://doi.org/10.1016/j.preteyeres.2004.03.001',
      'https://pubmed.ncbi.nlm.nih.gov/18172075/',
    ],
    controls,
    metrics: ['Zapfenschwelle', 'Stäbchenschwelle', 'Reizschwelle'].map(label => ({
      label, unit: 'log₁₀', digits: 3,
    })),
    figureMetric: 2,
    figureRange: [0, 4.6],
    group: 'Physiologie',
    chart: false,
    notice: 'Die niedrigere der beiden Schwellen bestimmt die Reizschwelle im Lehrmodell.',
    computeMetric: (index, values) => dunkeladaptation(values)?.[METRICS[index]] ?? Number.NaN,
    resolveInvalidHint: inputs => dunkeladaptation(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
