/**
 * DHTVOR5 mund-zahn — Lehrversuch Stephan-pH (JS-Rechenkern).
 */
import {
  BOUNDS,
  INVALID_RANGE_HINT,
  STEPHAN_PH_LAB_ID,
  stephanPhMetric,
  stephanPhValues,
} from './mund-zahn-kern.js';

const SOURCES = [
  'https://doi.org/10.1177/00220345440230060201',
  'https://www.cdc.gov/fluoridation/about/about-community-water-fluoridation.html',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus',
];

export function applyMundZahnContract(labs) {
  if (labs.some(item => item.id === STEPHAN_PH_LAB_ID)) return;

  labs.push({
    id: STEPHAN_PH_LAB_ID,
    jsEvaluate: true,
    organTerms: ['zahn', 'schmelz', 'dentin', 'pulpa', 'mund', 'plaque', 'speichel', 'karies', 'demineral'],
    title: 'Zahn · Stephan-Kurvenmodell',
    focus: 'Mund und Zähne',
    femaleFocus: 'Mund und Zähne',
    note: 'Didaktisches pH-Minima-Modell nach Zuckerchallenge, Speichelpuffer und topischem Fluorid in der Plaqueschicht. '
      + 'Keine klinische Risikobewertung, keine individuelle Zahnpflegeempfehlung.',
    sources: SOURCES,
    controls: [
      {
        label: 'Saccharose-Challenge im Modell',
        unit: 'g',
        min: BOUNDS.sucrose_g[0],
        max: BOUNDS.sucrose_g[1],
        step: 0.5,
        value: 0,
        femaleOnly: false,
      },
      {
        label: 'Speichelpufferkapazität',
        unit: 'mM',
        min: BOUNDS.buffer_capacity_mM[0],
        max: BOUNDS.buffer_capacity_mM[1],
        step: 1,
        value: 30,
        femaleOnly: false,
      },
      {
        label: 'Topisches Fluorid (Modellphase)',
        unit: 'ppm',
        min: BOUNDS.fluoride_ppm[0],
        max: BOUNDS.fluoride_ppm[1],
        step: 50,
        value: 0,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modell: minimaler Plaque-pH', unit: 'pH', digits: 2, femaleOnly: false },
      { label: 'Modell: Minuten unter pH 5,5', unit: 'min', digits: 2, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'oral-ph',
    figureRange: [4, 7],
    group: 'Physiologie',
    chart: false,
    notice:
      'Formel gemäß DHTVOR5-Modell: Säureabfall skaliert mit √(Saccharose)/√(Puffer); '
      + 'Fluorid hebt das Minimum über 0,25·log10(F+1). Kritische Schwelle 5,5 nur als Lehrmarke.',
    computeMetric: (metricIndex, values) => stephanPhMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!stephanPhValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { STEPHAN_PH_LAB_ID };