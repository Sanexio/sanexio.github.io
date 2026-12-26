/**
 * DHT247W22A endokrinologie-volumenverlust-raas — Lehrversuch und Anzeigevertrag (JS-Rechenkern).
 */
import {
  RAAS_LEHR_LAB_ID,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  ZIRK_PLASMA_VOL_REL_MIN,
  ZIRK_PLASMA_VOL_REL_MAX,
  raasLehrmodellMetric,
} from './endokrinologie-volumenverlust-raas-kern.js';

const HINGHO_DOI = 'https://doi.org/10.1111/j.1365-2362.2011.02523.x';

export function applyEndokrinologieVolumenverlustRaasContract(labs) {
  if (labs.some(item => item.id === RAAS_LEHR_LAB_ID)) return;

  const lab = {
    id: RAAS_LEHR_LAB_ID,
    jsEvaluate: true,
    organTerms: ['raas', 'renin', 'aldosteron', 'angiotensin', 'volumenverlust', 'hypovolämie', 'plasmavolumen', 'füllung'],
    title: 'RAAS-Lehrmodell',
    focus: 'Niere, Nebennierenrinde und Kreislauf',
    femaleFocus: 'Niere und Kreislauf',
    note: 'Dimensionslose Faktoren gegen Referenz 1 — kein Laborersatz, keine Kopplung an die W10-Wasserbilanz. '
      + 'Lineare Lehrinterpolation zwischen Ruhe und dem HINGHO-Anker bei −15,5 % zirkulierendem Plasmavolumen.',
    sources: [
      'https://www.ncbi.nlm.nih.gov/books/NBK470410/',
      'https://pubmed.ncbi.nlm.nih.gov/1802634/',
      HINGHO_DOI,
    ],
    controls: [{
      label: 'Zirkulierendes Plasmavolumen relativ zum Referenzruhezustand',
      unit: 'relativ',
      min: ZIRK_PLASMA_VOL_REL_MIN,
      max: ZIRK_PLASMA_VOL_REL_MAX,
      step: 0.005,
      value: 1,
      femaleOnly: false,
    }],
    metrics: [
      { label: 'Relative Plasmareninaktivität', unit: 'relativ', digits: 3, femaleOnly: false },
      { label: 'Relative Aldosteronkonzentration', unit: 'relativ', digits: 3, femaleOnly: false },
      { label: 'Relative Angiotensin-II-Aktivität', unit: 'relativ', digits: 3, femaleOnly: false },
      { label: 'Volumendefizit relativ zur Referenz', unit: 'relativ', digits: 3, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'raas',
    figureRange: [1, 2.87],
    group: 'Physiologie',
    chart: false,
    comparisonOf: 'volume-loss-osmole-water-balance',
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => raasLehrmodellMetric(metricIndex, values[0]),
    resolveInvalidHint: (inputs, values) => {
      if (!Number.isFinite(values[0])) return INVALID_RANGE_HINT;
      return null;
    },
  };

  labs.push(lab);
}

export { RAAS_LEHR_LAB_ID };