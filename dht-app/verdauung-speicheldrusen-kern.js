/**
 * DHTVOR5 verdauung-speicheldrusen — Rechenkern speichel_flow (modell.json).
 */
export const SPEICHEL_FLOW_LAB_ID = 'salivary-flow-parotis-electrolytes';

export const FLOW_ML_MIN_MIN = 0.1;
export const FLOW_ML_MIN_MAX = 7;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Lehrmodell der Parotis: lineare Interpolation der Elektrolyte zwischen Ruhe- und Maximalfluss nach Ganong (26. Aufl., Kap. 25). '
  + 'Kein klinischer Laborersatz, keine individuelle Vorhersage.';

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

/** @returns {null | { Na_mmol_L:number, K_mmol_L:number, HCO3_mmol_L:number, Cl_mmol_L:number, flow_fraction:number }} */
export function speichelFlowValues(flowMlMin) {
  if (!Number.isFinite(flowMlMin) || flowMlMin < FLOW_ML_MIN_MIN || flowMlMin > FLOW_ML_MIN_MAX) return null;
  const f = clamp((flowMlMin - 0.2) / (7 - 0.2), 0, 1);
  const na_rest = 10;
  const na_max = 120;
  const k_rest = 26;
  const k_max = 15;
  const hco3_rest = 10;
  const hco3_max = 60;
  const cl_rest = 10;
  const cl_max = 100;
  return {
    Na_mmol_L: na_rest + f * (na_max - na_rest),
    K_mmol_L: k_rest + f * (k_max - k_rest),
    HCO3_mmol_L: hco3_rest + f * (hco3_max - hco3_rest),
    Cl_mmol_L: cl_rest + f * (cl_max - cl_rest),
    flow_fraction: f,
  };
}

export function speichelFlowMetric(metricIndex, flowMlMin) {
  const values = speichelFlowValues(flowMlMin);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.Na_mmol_L;
    case 1: return values.K_mmol_L;
    case 2: return values.HCO3_mmol_L;
    case 3: return values.Cl_mmol_L;
    case 4: return values.flow_fraction;
    default: return Number.NaN;
  }
}