/**
 * DHTVOR9 sinnesorgane-augenlinse — Rechenkern augenlinse_akkommodation (modell.json).
 */
export const AUGENLINSE_AKK_LAB_ID = 'sinnesorgane-augenlinse-akkommodation';

/** Duane-Amplituden (Dioptrien), OpenStax A&P 2e Kap. 16 / pruefen.py */
const DUANE_AGE = [10, 20, 30, 40, 50, 60, 70];
const DUANE_AMP = [14, 11, 8.5, 6, 4.5, 2.5, 1];

export const BOUNDS = {
  age_years: [10, 70],
  object_distance_m: [0.1, 10],
};

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Lehrmodell: Akkommodationsbedarf als 1/Objektabstand (m), verfügbare Amplitude '
  + 'linear interpoliert aus der Duane-Referenzkurve (Alter 10–70 a). '
  + 'Keine klinische Refraktionsdiagnose, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

function lerpAge(age) {
  const clamped = Math.max(DUANE_AGE[0], Math.min(DUANE_AGE[DUANE_AGE.length - 1], age));
  for (let i = 0; i < DUANE_AGE.length - 1; i++) {
    const a0 = DUANE_AGE[i];
    const a1 = DUANE_AGE[i + 1];
    if (clamped >= a0 && clamped <= a1) {
      const t = (clamped - a0) / (a1 - a0);
      return DUANE_AMP[i] + t * (DUANE_AMP[i + 1] - DUANE_AMP[i]);
    }
  }
  return DUANE_AMP[DUANE_AMP.length - 1];
}

export function areAugenlinseInputsValid(inputs) {
  return inRange(inputs[0], ...BOUNDS.age_years)
    && inRange(inputs[1], ...BOUNDS.object_distance_m);
}

/** @returns {null | { amplitude_D: number, demand_D: number, near_point_m: number, margin_D: number }} */
export function augenlinseAkkValues(inputs) {
  if (!areAugenlinseInputsValid(inputs)) return null;
  const [ageYears, objectDistanceM] = inputs;
  const amplitude_D = lerpAge(ageYears);
  const demand_D = 1 / objectDistanceM;
  const near_point_m = 1 / amplitude_D;
  const margin_D = amplitude_D - demand_D;
  return { amplitude_D, demand_D, near_point_m, margin_D };
}

export function augenlinseAkkMetric(metricIndex, inputs) {
  const values = augenlinseAkkValues(inputs);
  if (!values) return Number.NaN;
  if (metricIndex === 0) return values.demand_D;
  if (metricIndex === 1) return values.near_point_m;
  if (metricIndex === 2) return values.margin_D;
  return Number.NaN;
}
