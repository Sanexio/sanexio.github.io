/**
 * DHTVOR6 sinnesorgane-ziliarkoerper — Rechenkern goldmann_iop (modell.json).
 */
export const ZILIAR_GOLDMANN_LAB_ID = 'sinnesorgane-ziliarkoerper-iop';

export const BOUNDS = {
  F_ul_min: [1.5, 4.0],
  C_ul_min_mmHg: [0.15, 0.35],
  Pv_mmHg: [6, 12],
  CAI_fraction: [0, 1],
  PGA_fraction: [0, 1],
};

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Lehrmodell nach Goldmann (IOP = F/C + Pv) mit modellhafter Wirkung von '
  + 'Carboanhydrasehemmung auf die Bildungsrate und von Prostaglandinanaloga auf die Abflussfazilität. '
  + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

export function areGoldmannInputsValid(inputs) {
  return inRange(inputs[0], ...BOUNDS.F_ul_min)
    && inRange(inputs[1], ...BOUNDS.C_ul_min_mmHg)
    && inRange(inputs[2], ...BOUNDS.Pv_mmHg)
    && inRange(inputs[3], ...BOUNDS.CAI_fraction)
    && inRange(inputs[4], ...BOUNDS.PGA_fraction);
}

/** @returns {null | { IOP_mmHg: number }} */
export function goldmannIopValues(inputs) {
  if (!areGoldmannInputsValid(inputs)) return null;
  const [f0, c0, pv, cai, pga] = inputs;
  const f = f0 * (1 - 0.55 * cai);
  const c = c0 * (1 + 0.35 * pga);
  return { IOP_mmHg: f / c + pv };
}

export function goldmannIopMetric(metricIndex, inputs) {
  const values = goldmannIopValues(inputs);
  if (!values || metricIndex !== 0) return Number.NaN;
  return values.IOP_mmHg;
}