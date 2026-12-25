/**
 * DHTVOR6 reproduktion-vagina — Rechenkern vagina_ph (modell.json).
 */
export const VAGINA_PH_LAB_ID = 'reproduktion-vagina-ph';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDS = {
  glycogen_index: [0, 1],
  lactobacillus_index: [0, 1],
};

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { vaginal_pH: number, lactate_mM: number }} */
export function vaginaPhValues(inputs) {
  const [gly, lacto] = inputs;
  if (!inRange(gly, BOUNDS.glycogen_index) || !inRange(lacto, BOUNDS.lactobacillus_index)) {
    return null;
  }
  const lactate_mM = 10 + 80 * gly * lacto;
  const vaginal_pH = 6.5 - 2.5 * gly * lacto - 0.5 * (1 - lacto);
  return { vaginal_pH, lactate_mM };
}

export function vaginaPhMetric(metricIndex, inputs) {
  const values = vaginaPhValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.vaginal_pH;
    case 1: return values.lactate_mM;
    default: return Number.NaN;
  }
}