/**
 * DHTVOR6 sinnesorgane-ziliarkoerper — Lehrversuch goldmann_iop (JS-Rechenkern).
 */
import {
  BOUNDS,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  ZILIAR_GOLDMANN_LAB_ID,
  areGoldmannInputsValid,
  goldmannIopMetric,
} from './sinnesorgane-ziliarkoerper-kern.js';

const SOURCES = [
  'https://doi.org/10.1159/000302721',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/16-1-vision',
  'https://doi.org/10.1016/j.exer.2009.03.015',
  'https://doi.org/10.1016/j.survophthal.2020.09.004',
];

export function applySinnesorganeZiliarkoerperContract(labs) {
  if (labs.some(item => item.id === ZILIAR_GOLDMANN_LAB_ID)) return;

  labs.push({
    id: ZILIAR_GOLDMANN_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'ziliarkörper',
      'ziliarkoerper',
      'kammerwinkel',
      'trabekel',
      'schlemm',
      'kammerwasser',
      'augendruck',
      'auge',
      'ciliary',
      'aqueous',
    ],
    title: 'Ziliarkörper · Kammerwasser und Augeninnendruck',
    focus: 'Ziliarkörper und Kammerwinkel',
    femaleFocus: 'Auge und Kammerwasser',
    note: 'Goldmann-Gleichung im Lehrmodell; CAI- und PGA-Anteile skalieren F bzw. C.',
    sources: SOURCES,
    controls: [
      {
        label: 'Kammerwasserproduktion F',
        unit: 'µl/min',
        min: BOUNDS.F_ul_min[0],
        max: BOUNDS.F_ul_min[1],
        step: 0.1,
        value: 2.5,
        femaleOnly: false,
      },
      {
        label: 'Abflussfazilität C',
        unit: 'µl/(min·mmHg)',
        min: BOUNDS.C_ul_min_mmHg[0],
        max: BOUNDS.C_ul_min_mmHg[1],
        step: 0.01,
        value: 0.25,
        femaleOnly: false,
      },
      {
        label: 'Episkeraler Venendruck Pv',
        unit: 'mmHg',
        min: BOUNDS.Pv_mmHg[0],
        max: BOUNDS.Pv_mmHg[1],
        step: 0.5,
        value: 8,
        femaleOnly: false,
      },
      {
        label: 'CAI-Anteil im Modell',
        unit: 'relativ',
        min: BOUNDS.CAI_fraction[0],
        max: BOUNDS.CAI_fraction[1],
        step: 0.05,
        value: 0,
        femaleOnly: false,
      },
      {
        label: 'PGA-Anteil im Modell',
        unit: 'relativ',
        min: BOUNDS.PGA_fraction[0],
        max: BOUNDS.PGA_fraction[1],
        step: 0.05,
        value: 0,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modellierter Augeninnendruck IOP', unit: 'mmHg', digits: 2, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'sinnesorgane-ziliarkoerper-iop',
    figureRange: [10, 24],
    group: 'Sinnesorgane',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => goldmannIopMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areGoldmannInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { ZILIAR_GOLDMANN_LAB_ID };