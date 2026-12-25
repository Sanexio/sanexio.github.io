/**
 * DHTVOR6 reproduktion-samenblase — Rechenkern ejakulat (modell.json).
 */
export const EJAKULAT_LAB_ID = 'reproduktion-samenblase-ejakulat';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDS = {
  SV_volume_ml: [1.0, 4.0],
  VD_volume_ml: [0.1, 1.0],
  prostate_volume_ml: [0.3, 1.5],
  fructose_mg_dl: [130, 400],
};

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { total_volume_ml: number, SV_fraction: number, fructose_from_SV_mg: number }} */
export function ejakulatValues(inputs) {
  const [sv, vd, prostate, fructoseMgDl] = inputs;
  if (
    !inRange(sv, BOUNDS.SV_volume_ml) ||
    !inRange(vd, BOUNDS.VD_volume_ml) ||
    !inRange(prostate, BOUNDS.prostate_volume_ml) ||
    !inRange(fructoseMgDl, BOUNDS.fructose_mg_dl)
  ) {
    return null;
  }
  const total_volume_ml = sv + vd + prostate;
  if (!(total_volume_ml > 0)) return null;
  const SV_fraction = sv / total_volume_ml;
  const fructose_from_SV_mg = (fructoseMgDl / 100) * sv;
  return { total_volume_ml, SV_fraction, fructose_from_SV_mg };
}

export function ejakulatMetric(metricIndex, inputs) {
  const values = ejakulatValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.total_volume_ml;
    case 1: return values.SV_fraction;
    case 2: return values.fructose_from_SV_mg;
    default: return Number.NaN;
  }
}