/**
 * DHTVOR5 reproduktion-brustdruese — Lehrversuch und Anzeigevertrag (JS-Rechenkern).
 */
import {
  BOUNDS,
  INVALID_RANGE_HINT,
  LACTATION_REFLEX_LAB_ID,
  lactationReflexMetric,
  lactationReflexValues,
} from './reproduktion-brustdruese-kern.js';

const SOURCES = [
  'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2905226/',
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
  'https://www.ncbi.nlm.nih.gov/books/NBK519024/',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/28-4-mammary-glands',
];

export function applyReproduktionBrustdrueseContract(labs) {
  if (labs.some(item => item.id === LACTATION_REFLEX_LAB_ID)) return;

  const lab = {
    id: LACTATION_REFLEX_LAB_ID,
    jsEvaluate: true,
    requiresFemale: true,
    organTerms: ['brustdrüse', 'brustdruese', 'mammary', 'laktation', 'stillen', 'prolaktin', 'oxytocin', 'milch'],
    title: 'Brustdrüse · Laktationsreflex',
    focus: 'Prolaktin-Synthese und Oxytocin-Ejektion',
    femaleFocus: 'Brustdrüse',
    note: 'Didaktisches Modell für Milchsyntheserate und Ejektionsmenge bei kurzem Oxytocin-Impuls. '
      + 'Keine Hormonspiegel in vivo, keine individuelle Stillberatung.',
    sources: SOURCES,
    controls: [
      {
        label: 'Prolaktin (normiert, Modell)',
        unit: '1',
        min: BOUNDS.prolactin_relative[0],
        max: BOUNDS.prolactin_relative[1],
        step: 0.1,
        value: 1,
        femaleOnly: true,
      },
      {
        label: 'Oxytocin-Impuls (Modell)',
        unit: '1',
        min: BOUNDS.oxytocin_pulse[0],
        max: BOUNDS.oxytocin_pulse[1],
        step: 0.05,
        value: 0,
        femaleOnly: true,
      },
      {
        label: 'Dopaminhemmung des Prolaktins (0–1, Modell)',
        unit: '1',
        min: BOUNDS.dopamine_block[0],
        max: BOUNDS.dopamine_block[1],
        step: 0.05,
        value: 0,
        femaleOnly: true,
      },
      {
        label: 'Alveolarfüllung vor Ejektion',
        unit: 'mL',
        min: BOUNDS.gland_fill_ml[0],
        max: BOUNDS.gland_fill_ml[1],
        step: 1,
        value: 50,
        femaleOnly: true,
      },
    ],
    metrics: [
      { label: 'Modell: Milchsynthese', unit: 'mL/h', digits: 2, femaleOnly: true },
      { label: 'Modell: Milchejektion', unit: 'mL', digits: 2, femaleOnly: true },
    ],
    figureMetric: 0,
    figureLike: 'milk-flow',
    figureRange: [0, 2],
    group: 'Physiologie',
    chart: false,
    comparisonOf: 'lactation-reflex',
    notice:
      'Formeln gemäß DHTVOR5-Modell: Synthese skaliert mit Prolaktin und Dopaminhemmung; '
      + 'Ejektion nur bei Oxytocin über 0,05, begrenzt durch Füllung.',
    computeMetric: (metricIndex, values) => lactationReflexMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!lactationReflexValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  };

  labs.push(lab);
}

export { LACTATION_REFLEX_LAB_ID };