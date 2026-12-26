import { CORTISOL_CONTROLS, CORTISOL_RHYTHM_ID, cortisolRhythm } from './endokrin-nebennierenrinde-kern.js';

export function applyNebennierenrindeContract(labs) {
  labs.push({
    id: CORTISOL_RHYTHM_ID,
    jsEvaluate: true,
    organTerms: ['nebenniere', 'nebennierenrinde', 'suprarenal', 'adrenal', 'cortisol'],
    title: 'Nebenniere · Cortisol-Tagesrhythmus',
    focus: 'Cortisol aus der Zona fasciculata im Tagesverlauf',
    femaleFocus: 'Nierenregion als Orientierung zur Nebennierenlage',
    group: 'Endokrinologie',
    relatedLabIDs: ['cortisol'],
    histologyID: 'nebenniere-rindenzonen',
    controls: CORTISOL_CONTROLS.map(control => ({ ...control, inputType: 'number' })),
    metrics: [{ label: 'Cortisol', unit: 'µg/dL', digits: 2 }],
    figureRange: [1.5, 20.6],
    chart: true,
    note: 'Die Kurve verbindet Nachtminimum, morgendlichen Anstieg, Maximum, Mittagsanker und abendlichen Abfall.',
    notice: 'Interpoliertes Lehrmodell. Der Mittagsanker stammt aus der publizierten Kurve. Einzelne Cortisolpulse und Schlafverschiebungen sind ausgeklammert.',
    sources: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC2684472/'],
    computeMetric: (_index, inputs) => cortisolRhythm(inputs),
    resolveInvalidHint: inputs => Number.isFinite(cortisolRhythm(inputs)) ? null : 'außerhalb des belegten Bereichs',
  });
}
