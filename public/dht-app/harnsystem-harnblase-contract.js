import { BOUNDS, HARNBLASE_LAB_ID, areBladderInputsValid, bladderValues } from './harnsystem-harnblase-kern.js';

export function applyHarnblaseContract(labs) {
  if (labs.some(lab => lab.id === HARNBLASE_LAB_ID)) return;
  labs.push({
    id: HARNBLASE_LAB_ID,
    jsEvaluate: true,
    organTerms: ['harnblase', 'vesica urinaria', 'urinary bladder', 'detrusor', 'miktion'],
    title: 'Harnblase · Füllung, Wanddehnung und Miktion',
    focus: 'Harnblase',
    group: 'Harnsystem',
    note: 'Beim Füllen glätten sich Schleimhautfalten und die Deckzellen flachen ab. Bei der Miktion kontrahiert der Detrusor.',
    notice: 'Das Lehrmodell zeigt die Druckdifferenz zum Start der Füllung bei konstanter Compliance. Der erste Entleerungswunsch ist eine separat gesetzte Volumenmarke.',
    sources: [
      'https://www.ics.org/Publications/ICS%20Standards%202023.pdf#page=222',
      'https://pubmed.ncbi.nlm.nih.gov/11907265/',
    ],
    controls: [
      { label: 'Füllvolumen V', unit: 'mL', min: BOUNDS.V[0], max: BOUNDS.V[1], step: 0.1, inputType: 'number', value: 325 },
      { label: 'Compliance C', unit: 'mL/cm H₂O', min: BOUNDS.C[0], max: BOUNDS.C[1], step: 0.1, inputType: 'number', value: 56.1 },
      { label: 'Erster Entleerungswunsch', unit: 'mL', min: BOUNDS.V_wunsch[0], max: BOUNDS.V_wunsch[1], step: 0.1, inputType: 'number', value: 325 },
    ],
    metrics: [
      { label: 'Druckanstieg', unit: 'cm H₂O', digits: 4 },
      { label: 'Volumenmarke erreicht (0 = nein, 1 = ja)', unit: '', digits: 0 },
    ],
    figureMetric: 0,
    figureRange: [0, 45.3],
    chart: true,
    chartMetrics: [0],
    chartMarkerControl: 2,
    computeMetric(metricIndex, inputs) {
      const values = bladderValues(inputs);
      return [values?.druckanstieg, values?.wunsch_erreicht][metricIndex] ?? Number.NaN;
    },
    resolveInvalidHint: inputs => areBladderInputsValid(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
