/**
 * DHTVOR9 verdauung-gallenblase — Rechenkern gallenblase_konz (modell.json).
 */
export const GALLENBLASE_KONZ_LAB_ID = 'verdauung-gallenblase-konz';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDS = {
  bile_into_gallbladder_ml: [100, 600],
  concentration_factor: [5, 10],
  CCK_drive_fraction: [0, 1],
};

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { stored_volume_ml: number, ejected_volume_ml: number }} */
export function gallenblaseKonzValues(inputs) {
  const [bileMl, factor, cck] = inputs;
  if (
    !inRange(bileMl, BOUNDS.bile_into_gallbladder_ml) ||
    !inRange(factor, BOUNDS.concentration_factor) ||
    !inRange(cck, BOUNDS.CCK_drive_fraction)
  ) {
    return null;
  }
  const stored_volume_ml = bileMl / factor;
  const ejection_fraction = 0.15 + 0.6 * cck;
  const ejected_volume_ml = stored_volume_ml * ejection_fraction;
  return { stored_volume_ml, ejected_volume_ml };
}

export function gallenblaseKonzMetric(metricIndex, inputs) {
  const values = gallenblaseKonzValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.stored_volume_ml;
    case 1: return values.ejected_volume_ml;
    default: return Number.NaN;
  }
}