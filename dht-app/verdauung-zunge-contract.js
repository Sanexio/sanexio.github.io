import { BOUNDS, ZUNGENKRAFT_ID, zungenkraft } from './verdauung-zunge-kern.js';

const evaluate = ([u, P]) => zungenkraft({ P, A: BOUNDS.A[0], u });

export function applyVerdauungZungeContract(labs) {
  if (labs.some(lab => lab.id === ZUNGENKRAFT_ID)) return;

  labs.push({
    id: ZUNGENKRAFT_ID,
    jsEvaluate: true,
    organTerms: ['zunge', 'lingua', 'schlucken', 'schluckdruck', 'gaumen'],
    title: 'Zunge · Kontaktdruck beim Schlucken',
    focus: 'Lokaler Druckkontakt zwischen Zunge und Gaumen',
    note: 'Beim Schlucken drückt die Zunge gegen den Gaumen und schiebt den Bolus nach hinten. '
      + 'Das Modell zeigt einen symmetrischen lokalen Druckpuls auf einer festen Kontaktfläche von 1 cm².',
    sources: [
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC3871479/',
      'https://pubmed.ncbi.nlm.nih.gov/41992604/',
      'https://openstax.org/books/college-physics-2e/pages/11-3-pressure',
    ],
    controls: [
      { label: 'Kontaktfortschritt', unit: '1', min: BOUNDS.u[0], max: BOUNDS.u[1], step: 0.01, value: 0.5 },
      { label: 'Lokaler Spitzendruck', unit: 'kPa', min: BOUNDS.P[0], max: BOUNDS.P[1], step: 0.1, value: 10.6 },
    ],
    metrics: [
      { label: 'Normalkraft auf 1 cm²', unit: 'N', digits: 2 },
      { label: 'Momentaner Kontaktdruck', unit: 'kPa', digits: 2 },
    ],
    figureMetric: 0,
    figureRange: [0, 2.12],
    group: 'Physiologie',
    chart: true,
    chartMetrics: [1, 0],
    notice: 'P aktuell = P Spitze × (1 − |2u − 1|). F = 0,1 × P aktuell × A bei kPa, cm² und N.',
    computeMetric: (index, values) => {
      const result = evaluate(values);
      return (index === 0 ? result?.force : result?.pressure) ?? Number.NaN;
    },
    resolveInvalidHint: inputs => evaluate(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
