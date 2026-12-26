import { adrenalMetrics, LAB_ID, PARAMETERS } from './endokrin-nebennierenmark-kern.js';

export function applyNebennierenmarkContract(labs) {
  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['nebenniere', 'nebennierenmark', 'adrenalin', 'suprarenal', 'sinusknoten'],
    title: 'Nebennierenmark · Adrenalin und Herzfrequenz',
    focus: 'Nebennierenmark und Sinusknoten',
    femaleFocus: 'Nebennierenmark und Sinusknoten',
    group: 'Endokrinologie',
    note: 'Chromaffine Zellen setzen nach sympathischer Aktivierung Adrenalin in die Sinusoide frei. Am Sinusknoten erhöhen β₁-Rezeptoren das cAMP-Signal. Dadurch beschleunigt sich die diastolische Depolarisation der Schrittmacherzellen.',
    notice: 'Die sättigende Lehrkurve verwendet einen festen Ausgangspunkt von 40 pg/ml und einen Halbwertsüberschuss von 273 pg/ml. Sie beruht auf Gruppenmitteln aus der Studie von Clutter et al.',
    sources: ['https://doi.org/10.1172/JCI109840', 'https://doi.org/10.1038/351145a0'],
    controls: PARAMETERS,
    metrics: [
      { label: 'Modellierte Herzfrequenz', unit: 'Schläge/min', digits: 2 },
      { label: 'Asymptote der Herzfrequenz', unit: 'Schläge/min', digits: 2 },
      { label: 'Konzentration bei halbem Anstieg', unit: 'pg/ml', digits: 0 },
    ],
    figureMetric: 0,
    figureRange: [61, 94.9],
    chart: true,
    chartMetrics: [0],
    computeMetric: (index, inputs) => adrenalMetrics(inputs)?.[index] ?? Number.NaN,
    resolveInvalidHint: inputs => adrenalMetrics(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
