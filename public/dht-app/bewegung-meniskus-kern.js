/**
 * DHTVOR6 bewegung-meniskus — Rechenkern meniskus_druck (modell.json).
 */
export const MENISKUS_DRUCK_LAB_ID = 'bewegung-meniskus-druck';

export const FORCE_MIN = 500;
export const FORCE_MAX = 5000;
export const AREA_WITH_MIN = 300;
export const AREA_WITH_MAX = 900;
export const AREA_WITHOUT_MIN = 80;
export const AREA_WITHOUT_MAX = 350;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Kontaktflächenmodell am Knie: p = F/A mit Druck in MPa (1 N/mm² = 1 MPa). '
  + 'Vergleich mit und ohne Meniskus-Flächenannahme. Keine Diagnose, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

export function areMeniskusDruckInputsValid(inputs) {
  const [force, areaWith, areaWithout] = inputs;
  return inRange(force, FORCE_MIN, FORCE_MAX)
    && inRange(areaWith, AREA_WITH_MIN, AREA_WITH_MAX)
    && inRange(areaWithout, AREA_WITHOUT_MIN, AREA_WITHOUT_MAX);
}

/** @returns {null | { pressure_with_MPa:number, pressure_without_MPa:number, pressure_ratio:number }} */
export function meniskusDruckValues(inputs) {
  if (!areMeniskusDruckInputsValid(inputs)) return null;
  const [force, areaWith, areaWithout] = inputs;
  const pressure_with_MPa = force / areaWith;
  const pressure_without_MPa = force / areaWithout;
  return {
    pressure_with_MPa,
    pressure_without_MPa,
    pressure_ratio: pressure_without_MPa / pressure_with_MPa,
  };
}

export function meniskusDruckMetric(metricIndex, inputs) {
  const values = meniskusDruckValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.pressure_with_MPa;
    case 1: return values.pressure_without_MPa;
    case 2: return values.pressure_ratio;
    default: return Number.NaN;
  }
}