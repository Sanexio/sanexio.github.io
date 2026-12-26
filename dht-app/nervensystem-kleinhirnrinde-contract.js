import {
  ANPASSUNG_CONTROLS,
  KLEINHIRNRINDE_LAB_ID,
  anpassungValues,
} from './nervensystem-kleinhirnrinde-kern.js';

export function applyKleinhirnrindeContract(labs) {
  if (labs.some(lab => lab.id === KLEINHIRNRINDE_LAB_ID)) return;

  labs.push({
    id: KLEINHIRNRINDE_LAB_ID,
    jsEvaluate: true,
    organTerms: ['Kleinhirnrinde', 'Kleinhirn', 'Cerebellum', 'Purkinje-Zellen', 'Fehlersignal', 'Koordination'],
    title: 'Kleinhirnrinde · Koordination und Fehlersignal',
    focus: 'Kleinhirn',
    group: 'Physiologie',
    note: 'Beim wiederholten Greifen unter einer konstanten visuellen Rotation liefert die Abweichung ein Fehlersignal. Das Lehrmodell korrigiert je Versuch einen festen Anteil des aktuellen Restfehlers.',
    notice: 'Frühe Anpassung mit kontinuierlicher Rückmeldung und vollständigem Erhalt zwischen Versuchen. Für einen Vergleich die Fehlersensitivität bei gleichem Anfangsfehler und gleicher Versuchszahl ändern.',
    sources: ['https://doi.org/10.1152/jn.00266.2007'],
    controls: ANPASSUNG_CONTROLS.map(control => ({ ...control, inputType: 'number' })),
    metrics: [
      { label: 'Restfehler', unit: '°', digits: 4 },
      { label: 'Anpassung', unit: '°', digits: 4 },
    ],
    figureMetric: 0,
    figureRange: [0, 20],
    chart: true,
    chartYRange: [0, 20],
    computeMetric: (index, inputs) => anpassungValues(inputs)?.[index] ?? Number.NaN,
    resolveInvalidHint: inputs => anpassungValues(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
