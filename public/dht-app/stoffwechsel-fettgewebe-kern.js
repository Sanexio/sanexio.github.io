/**
 * DHTVOR5 stoffwechsel-fettgewebe — Rechenkern thermogenese_ucp (modell.json).
 */
export const THERMOGENESE_UCP_LAB_ID = 'stoffwechsel-thermogenese-ucp';

export const BASAL_MIN = 60;
export const BASAL_MAX = 120;
export const UCP_CAP_MIN = 0;
export const UCP_CAP_MAX = 200;
export const BETA3_MIN = 0;
export const BETA3_MAX = 1;
export const T_AMB_MIN = -10;
export const T_AMB_MAX = 35;
export const T_COMF_MIN = 20;
export const T_COMF_MAX = 37;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Lehrmodell nach Cannon/Nicholls: UCP1-Leistung skaliert β3-Aktivierung und Kälteabfall relativ zur Thermoneutralzone. '
  + 'Keine Indirekte Kalorimetrie, keine individuelle Energiebilanz, keine Therapie- oder Dosisangabe.';

function clamp01(x) {
  return Math.min(1, Math.max(0, x));
}

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

export function areThermogeneseInputsValid(inputs) {
  const [basal, ucpCap, beta3, tAmb, tComf] = inputs;
  return inRange(basal, BASAL_MIN, BASAL_MAX)
    && inRange(ucpCap, UCP_CAP_MIN, UCP_CAP_MAX)
    && inRange(beta3, BETA3_MIN, BETA3_MAX)
    && inRange(tAmb, T_AMB_MIN, T_AMB_MAX)
    && inRange(tComf, T_COMF_MIN, T_COMF_MAX);
}

/** @returns {null | { heat_production_W: number }} */
export function thermogeneseUcpValues(inputs) {
  if (!areThermogeneseInputsValid(inputs)) return null;
  const [basal, ucpCap, beta3, tAmb, tComf] = inputs;
  const delta = Math.max(0, (tComf - tAmb) / 10);
  const heat = basal + ucpCap * clamp01(beta3) * delta;
  return { heat_production_W: heat };
}

export function thermogeneseUcpMetric(metricIndex, inputs) {
  const values = thermogeneseUcpValues(inputs);
  if (!values || metricIndex !== 0) return Number.NaN;
  return values.heat_production_W;
}