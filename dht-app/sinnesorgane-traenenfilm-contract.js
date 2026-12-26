/**
 * DHTVOR5 sinnesorgane-traenenfilm — Lehrversuch traenen_osm (JS-Rechenkern).
 */
import {
  TRAENEN_OSM_LAB_ID,
  LIPID_MIN,
  LIPID_MAX,
  AQ_MIN,
  AQ_MAX,
  EVAP_MIN,
  EVAP_MAX,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  traenenOsmMetric,
  areTraenenOsmInputsValid,
} from './sinnesorgane-traenenfilm-kern.js';

const SOURCES = [
  'https://doi.org/10.1097/IXO.0000000000000316',
  'https://doi.org/10.1097/IXO.0000000000000313',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-sensory-perception',
];

export function applySinnesorganeTraenenfilmContract(labs) {
  if (labs.some(item => item.id === TRAENEN_OSM_LAB_ID)) return;

  labs.push({
    id: TRAENEN_OSM_LAB_ID,
    jsEvaluate: true,
    organTerms: ['tränendrüse', 'traenendruese', 'lacrimal', 'tränenfilm', 'meibom', 'lidrand', 'auge', 'tear'],
    title: 'Tränenfilm · Osmolarität im Lehrmodell',
    focus: 'Tränendrüse, Lidrand und Tränenfilm',
    femaleFocus: 'Tränenfilm und Bindehaut',
    note: 'Osmolaritätsnäherung aus Lipidqualität, relativem Tränenfluss und Verdunstung.',
    sources: SOURCES,
    controls: [
      {
        label: 'Lipidschicht-Qualität im Modell',
        unit: 'relativ',
        min: LIPID_MIN,
        max: LIPID_MAX,
        step: 0.05,
        value: 1,
        femaleOnly: false,
      },
      {
        label: 'Aquöser Fluss relativ zur Referenz',
        unit: 'relativ',
        min: AQ_MIN,
        max: AQ_MAX,
        step: 0.05,
        value: 1,
        femaleOnly: false,
      },
      {
        label: 'Verdunstung relativ zur Referenz',
        unit: 'relativ',
        min: EVAP_MIN,
        max: EVAP_MAX,
        step: 0.05,
        value: 1,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modellierte Tränenosmolarität', unit: 'mOsm/L', digits: 1, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'sinnesorgane-traenen-osm',
    figureRange: [285, 330],
    group: 'Sinnesorgane',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => traenenOsmMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areTraenenOsmInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { TRAENEN_OSM_LAB_ID };
