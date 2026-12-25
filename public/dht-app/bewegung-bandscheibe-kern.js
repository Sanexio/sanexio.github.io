/**
 * DHTVOR6 bewegung-bandscheibe — Rechenkern bandscheibe_tag (modell.json).
 */
export const BANDSCHEIBE_TAG_LAB_ID = 'bewegung-bandscheibe-tag';

export const HEIGHT_MIN = 7;
export const HEIGHT_MAX = 14;
export const UPRIGHT_MIN = 0;
export const UPRIGHT_MAX = 18;
export const PG_MIN = 0.3;
export const PG_MAX = 1;
export const LOAD_MIN = 0.2;
export const LOAD_MAX = 1.2;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Tagesmodell einer einzelnen Bandscheibe: Quellungsdruck, schematischer Höhenverlust bei Aufrechtstellung '
  + 'und ein diffusionsbezogener Ernährungsindex aus dem PG-Anteil. Keine individuelle Vorhersage, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

function clampPg(pg) {
  return Math.max(PG_MIN, Math.min(PG_MAX, pg));
}

export function areBandscheibeTagInputsValid(inputs) {
  const [h, hours, pg, load] = inputs;
  return inRange(h, HEIGHT_MIN, HEIGHT_MAX)
    && inRange(hours, UPRIGHT_MIN, UPRIGHT_MAX)
    && inRange(pg, PG_MIN, PG_MAX)
    && inRange(load, LOAD_MIN, LOAD_MAX);
}

/** @returns {null | { swelling_pressure_MPa:number, height_evening_mm:number, diffusion_nutrition_index:number }} */
export function bandscheibeTagValues(inputs) {
  if (!areBandscheibeTagInputsValid(inputs)) return null;
  const [h0, hours, pgRaw, load] = inputs;
  const pg = clampPg(pgRaw);
  const pSwell = 0.05 + 0.25 * pg + 0.02 * load;
  const lossRate = 0.04 * load / pg;
  const hEve = h0 - hours * lossRate;
  const diffIdx = pg / (1 + 0.1 * hours);
  return {
    swelling_pressure_MPa: pSwell,
    height_evening_mm: hEve,
    diffusion_nutrition_index: diffIdx,
  };
}

export function bandscheibeTagMetric(metricIndex, inputs) {
  const values = bandscheibeTagValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.swelling_pressure_MPa;
    case 1: return values.height_evening_mm;
    case 2: return values.diffusion_nutrition_index;
    default: return Number.NaN;
  }
}