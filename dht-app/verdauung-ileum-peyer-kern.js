/**
 * DHTVOR5 verdauung-ileum-peyer — Rechenkern enterohepatisch (modell.json).
 */
export const ENTEROHEPATIC_ILEUM_LAB_ID = 'enterohepatic-ileum-resorption';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDS = {
  bile_pool_g: [3, 5],
  daily_ileal_transit_g: [6, 24],
  ileal_reabsorption_frac: [0.85, 0.99],
  hepatic_synthesis_g_day: [0.3, 0.8],
  b12_dose_ug: [0.5, 10],
  ileum_intact: [0, 1],
};

const B12_CAP_UG = 1.5;

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { fecal_bile_acid_g_day: number, pool_balance_g_day: number, b12_absorbed_ug: number }} */
export function enterohepaticValues(inputs) {
  const [pool, transit, reabs, synthesis, b12Dose, ileumIntactRaw] = inputs;
  const ileumIntact = Math.round(ileumIntactRaw);
  if (
    !inRange(pool, BOUNDS.bile_pool_g) ||
    !inRange(transit, BOUNDS.daily_ileal_transit_g) ||
    !inRange(reabs, BOUNDS.ileal_reabsorption_frac) ||
    !inRange(synthesis, BOUNDS.hepatic_synthesis_g_day) ||
    !inRange(b12Dose, BOUNDS.b12_dose_ug) ||
    !inRange(ileumIntact, BOUNDS.ileum_intact)
  ) {
    return null;
  }
  const fecal_bile_acid_g_day = transit * (1 - reabs);
  const pool_balance_g_day = synthesis - fecal_bile_acid_g_day;
  const b12_cap = ileumIntact === 1 ? B12_CAP_UG : 0;
  const b12_absorbed_ug = Math.min(b12Dose, b12_cap);
  return { fecal_bile_acid_g_day, pool_balance_g_day, b12_absorbed_ug };
}

export function enterohepaticMetric(metricIndex, inputs) {
  const values = enterohepaticValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.fecal_bile_acid_g_day;
    case 1: return values.pool_balance_g_day;
    case 2: return values.b12_absorbed_ug;
    default: return Number.NaN;
  }
}