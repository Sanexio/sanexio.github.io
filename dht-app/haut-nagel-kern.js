/**
 * DHTVOR6 haut-nagel — Rechenkern nagel_wachstum (modell.json).
 */
export const HAUT_NAGEL_LAB_ID = 'haut-nagel-wachstum';

export const GROWTH_MIN = 0.03;
export const GROWTH_MAX = 0.15;
export const PLATE_LEN_MIN = 8;
export const PLATE_LEN_MAX = 25;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Lehrmodell: Erneuerungszeit der Nagelplatte aus Wachstumsrate und Plattenlänge '
  + '(renewal_days = plate_length_mm / growth_mm_day). Finger typischer als Zehen schneller. '
  + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

export function areNagelWachstumInputsValid(inputs) {
  const [growth, plate] = inputs;
  return inRange(growth, GROWTH_MIN, GROWTH_MAX) && inRange(plate, PLATE_LEN_MIN, PLATE_LEN_MAX);
}

/** @returns {null | { renewal_days: number }} */
export function nagelWachstumValues(inputs) {
  if (!areNagelWachstumInputsValid(inputs)) return null;
  const [growth_mm_day, plate_length_mm] = inputs;
  return { renewal_days: plate_length_mm / growth_mm_day };
}

export function nagelWachstumMetric(metricIndex, inputs) {
  const values = nagelWachstumValues(inputs);
  if (!values || metricIndex !== 0) return Number.NaN;
  return values.renewal_days;
}