/**
 * DHTVOR6 bewegung-bandscheibe — Lehrversuch bandscheibe_tag (JS-Rechenkern).
 */
import {
  BANDSCHEIBE_TAG_LAB_ID,
  HEIGHT_MIN,
  HEIGHT_MAX,
  UPRIGHT_MIN,
  UPRIGHT_MAX,
  PG_MIN,
  PG_MAX,
  LOAD_MIN,
  LOAD_MAX,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  bandscheibeTagMetric,
  areBandscheibeTagInputsValid,
} from './bewegung-bandscheibe-kern.js';

const SOURCES = [
  'https://doi.org/10.1097/01.TO.0000129489.35961.94',
  'https://pubmed.ncbi.nlm.nih.gov/1426101/',
  'https://doi.org/10.1016/S0268-0033(96)00050-2',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-3-the-vertebral-column',
];

export function applyBewegungBandscheibeContract(labs) {
  if (labs.some(item => item.id === BANDSCHEIBE_TAG_LAB_ID)) return;

  labs.push({
    id: BANDSCHEIBE_TAG_LAB_ID,
    jsEvaluate: true,
    organTerms: ['bandscheibe', 'discus', 'nucleus pulposus', 'anulus', 'wirbelsäule', 'intervertebral', 'gallertkern'],
    title: 'Bandscheibe · Quellungsdruck und Tageshöhe',
    focus: 'Bandscheibe und Wirbelsäule',
    femaleFocus: 'Bandscheibe LWS',
    note: 'Schematischer Quellungsdruck, Höhenverlust bei Aufrechtzeit und diffusionsbezogener Ernährungsindex im Nucleus-Modell.',
    sources: SOURCES,
    controls: [
      {
        label: 'Scheibenhöhe morgens im Modell',
        unit: 'mm',
        min: HEIGHT_MIN,
        max: HEIGHT_MAX,
        step: 0.5,
        value: 10,
        femaleOnly: false,
      },
      {
        label: 'Aufrechte Belastungszeit',
        unit: 'h',
        min: UPRIGHT_MIN,
        max: UPRIGHT_MAX,
        step: 1,
        value: 14,
        femaleOnly: false,
      },
      {
        label: 'PG-Anteil im Gallertkern',
        unit: 'relativ',
        min: PG_MIN,
        max: PG_MAX,
        step: 0.05,
        value: 0.85,
        femaleOnly: false,
      },
      {
        label: 'Axiale Kompression tagsüber',
        unit: 'MPa',
        min: LOAD_MIN,
        max: LOAD_MAX,
        step: 0.05,
        value: 0.5,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modellierter Quellungsdruck', unit: 'MPa', digits: 4, femaleOnly: false },
      { label: 'Scheibenhöhe am Abend', unit: 'mm', digits: 3, femaleOnly: false },
      { label: 'Diffusions-Ernährungsindex', unit: '', digits: 4, femaleOnly: false },
    ],
    figureMetric: 1,
    figureLike: 'bewegung-bandscheibe-tag',
    figureRange: [7, 14],
    group: 'Bewegungsapparat',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => bandscheibeTagMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areBandscheibeTagInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { BANDSCHEIBE_TAG_LAB_ID };