/**
 * DHTVOR9 bewegung-synovialmembran — Rechenkern synovia_schmierung (modell.json).
 */
export const SYNOVIA_SCHMIERUNG_LAB_ID = 'bewegung-synovialmembran-schmierung';

export const BOUNDS = {
  HA_g_per_L: [0.5, 4.0],
  shear_rate_per_s: [0.1, 500],
  gap_thickness_um: [1, 10],
  joint_volume_ml: [1, 5],
};

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { viscosity_mPa_s: number, effective_film_um: number, synovial_volume_ml: number }} */
export function synoviaSchmierungValues(inputs) {
  const [ha, shear, gapUm, vol] = inputs;
  if (!inRange(ha, BOUNDS.HA_g_per_L)
    || !inRange(shear, BOUNDS.shear_rate_per_s)
    || !inRange(gapUm, BOUNDS.gap_thickness_um)
    || !inRange(vol, BOUNDS.joint_volume_ml)) {
    return null;
  }
  const etaPas = 0.001 + 0.04 * ha * ha;
  const etaMpas = etaPas * 1000;
  const viscosity_mPa_s = etaMpas / (1 + shear / 50);
  const effective_film_um = gapUm * (1 + 0.15 * (2 - ha) / 2);
  return { viscosity_mPa_s, effective_film_um, synovial_volume_ml: vol };
}

export function synoviaSchmierungMetric(metricIndex, inputs) {
  const values = synoviaSchmierungValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.viscosity_mPa_s;
    case 1: return values.effective_film_um;
    default: return Number.NaN;
  }
}