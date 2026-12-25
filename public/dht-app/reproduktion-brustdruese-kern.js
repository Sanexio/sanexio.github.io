/**
 * DHTVOR5 reproduktion-brustdruese — Rechenkern lactation_reflex (modell.json).
 */
export const LACTATION_REFLEX_LAB_ID = 'lactation-reflex-brustdruese';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDS = {
  prolactin_relative: [0, 3],
  oxytocin_pulse: [0, 1],
  dopamine_block: [0, 1],
  gland_fill_ml: [0, 500],
};

const OXYTOCIN_EJECTION_THRESH = 0.05;
const SYNTHESIS_SCALE = 8;
const DOPAMINE_SUPPRESSION = 0.85;
const EJECTION_COEFF = 40;

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { milk_synthesis_ml_h: number, milk_ejection_ml: number }} */
export function lactationReflexValues(inputs) {
  const [prolactin, oxytocin, dopamineBlock, fillMl] = inputs;
  if (
    !inRange(prolactin, BOUNDS.prolactin_relative) ||
    !inRange(oxytocin, BOUNDS.oxytocin_pulse) ||
    !inRange(dopamineBlock, BOUNDS.dopamine_block) ||
    !inRange(fillMl, BOUNDS.gland_fill_ml)
  ) {
    return null;
  }
  const milk_synthesis_ml_h = SYNTHESIS_SCALE * prolactin * (1 - DOPAMINE_SUPPRESSION * dopamineBlock);
  const milk_ejection_ml = oxytocin > OXYTOCIN_EJECTION_THRESH
    ? Math.min(fillMl, EJECTION_COEFF * oxytocin)
    : 0;
  return { milk_synthesis_ml_h, milk_ejection_ml };
}

export function lactationReflexMetric(metricIndex, inputs) {
  const values = lactationReflexValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.milk_synthesis_ml_h;
    case 1: return values.milk_ejection_ml;
    default: return Number.NaN;
  }
}