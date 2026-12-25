/**
 * DHTVOR3 herz-gefaesse-venoeser-rueckstrom — Hydrostatik (Höhe → Druck), modell.json.
 */
export const VENOUS_HYDROSTATIC_LAB_ID = 'venous-hydrostatic-column';

export const RHO_KG_M3 = 1060;
export const G_M_S2 = 9.80665;
export const PA_PER_MMHG = 133.3224;
export const H_MIN_M = 0;
export const H_MAX_M = 1.5;

/** ΔP [mmHg] = ρ g h / (Pa/mmHg) */
export function venousHydrostaticMmHg(h) {
  return (RHO_KG_M3 * G_M_S2 * h) / PA_PER_MMHG;
}

export function venousHydrostaticHeightValid(h) {
  return Number.isFinite(h) && h >= H_MIN_M && h <= H_MAX_M;
}

export function venousHydrostaticMetric(h, metricIndex) {
  if (metricIndex !== 0 || !venousHydrostaticHeightValid(h)) return Number.NaN;
  return venousHydrostaticMmHg(h);
}
