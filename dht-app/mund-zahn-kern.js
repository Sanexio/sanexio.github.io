/**
 * DHTVOR5 mund-zahn — Rechenkern stephan_ph (modell.json).
 */
export const STEPHAN_PH_LAB_ID = 'stephan-ph-zahn-demineralisation';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDS = {
  sucrose_g: [0, 10],
  buffer_capacity_mM: [10, 60],
  fluoride_ppm: [0, 1500],
};

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

/** @returns {null | { min_pH: number, minutes_below_critical_pH_5_5: number }} */
export function stephanPhValues(inputs) {
  const [sucroseG, bufferMm, fluoridePpm] = inputs;
  if (
    !inRange(sucroseG, BOUNDS.sucrose_g) ||
    !inRange(bufferMm, BOUNDS.buffer_capacity_mM) ||
    !inRange(fluoridePpm, BOUNDS.fluoride_ppm)
  ) {
    return null;
  }
  const sucrose = Math.max(0, sucroseG);
  const buf = Math.max(1, bufferMm);
  const fPpm = Math.max(0, fluoridePpm);
  const acidDrop = (1.4 * Math.sqrt(sucrose)) / Math.sqrt(buf / 20);
  const fBonus = 0.25 * Math.log10(fPpm + 1);
  const min_pH = clamp(7 - acidDrop + fBonus, 4, 7);
  const crit = 5.5;
  const minutes_below_critical_pH_5_5 = Math.max(0, 25 * Math.max(0, crit - min_pH));
  return { min_pH, minutes_below_critical_pH_5_5 };
}

export function stephanPhMetric(metricIndex, inputs) {
  const values = stephanPhValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.min_pH;
    case 1: return values.minutes_below_critical_pH_5_5;
    default: return Number.NaN;
  }
}