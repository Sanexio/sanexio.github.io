/**
 * DHTVOR5 sinnesorgane-traenenfilm — Rechenkern traenen_osm (modell.json).
 */
export const TRAENEN_OSM_LAB_ID = 'sinnesorgane-traenen-osm';

export const LIPID_MIN = 0;
export const LIPID_MAX = 1;
export const AQ_MIN = 0.3;
export const AQ_MAX = 2;
export const EVAP_MIN = 0.5;
export const EVAP_MAX = 2;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Lehrmodell zum Dreischicht-Tränenfilm: Lipidqualität, relativer aquöser Fluss und Verdunstung '
  + 'skalieren eine Osmolaritätsnäherung. Keine klinische Einordnung, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

export function areTraenenOsmInputsValid(inputs) {
  const [lipid, aq, evap] = inputs;
  return inRange(lipid, LIPID_MIN, LIPID_MAX)
    && inRange(aq, AQ_MIN, AQ_MAX)
    && inRange(evap, EVAP_MIN, EVAP_MAX);
}

/** @returns {null | { tear_osmolarity_mOsm_L: number }} */
export function traenenOsmValues(inputs) {
  if (!areTraenenOsmInputsValid(inputs)) return null;
  const [lipid, aq, evap] = inputs;
  const osm = 290 + 45 * (1 - lipid) + 20 * (evap - 1) - 12 * (aq - 1);
  return { tear_osmolarity_mOsm_L: osm };
}

export function traenenOsmMetric(metricIndex, inputs) {
  const values = traenenOsmValues(inputs);
  if (!values || metricIndex !== 0) return Number.NaN;
  return values.tear_osmolarity_mOsm_L;
}
