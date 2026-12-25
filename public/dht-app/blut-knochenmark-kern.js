/**
 * DHTVOR9 blut-knochenmark — Rechenkern erythropoese_tag (modell.json).
 */
export const BLUT_KNOCHENMARK_ERY_LAB_ID = 'blut-knochenmark-erythropoese';

export const BOUNDS = {
  erythrocyte_mass_g: [120, 250],
  reticulocyte_fraction: [0.005, 0.025],
  lifespan_days: [100, 120],
};

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE =
  'Didaktisches Lehrmodell: tägliche Neubildung (g) ≈ Retikulozytenfraktion × Erythrozytenmasse; '
  + 'stationärer Umsatz ≈ Masse/Lebensdauer. Keine klinische Blutbilddiagnose, keine Therapie- oder Dosisangabe.';

function inRange(v, min, max) {
  return Number.isFinite(v) && v >= min && v <= max;
}

export function areBlutKnochenmarkInputsValid(inputs) {
  return inRange(inputs[0], ...BOUNDS.erythrocyte_mass_g)
    && inRange(inputs[1], ...BOUNDS.reticulocyte_fraction)
    && inRange(inputs[2], ...BOUNDS.lifespan_days);
}

/** @returns {null | { daily_production_g: number, steady_turnover_g_per_day: number, production_deficit_g: number }} */
export function blutKnochenmarkEryValues(inputs) {
  if (!areBlutKnochenmarkInputsValid(inputs)) return null;
  const [massG, reticFraction, lifespanDays] = inputs;
  const daily_production_g = reticFraction * massG;
  const steady_turnover_g_per_day = massG / lifespanDays;
  const production_deficit_g = steady_turnover_g_per_day - daily_production_g;
  return { daily_production_g, steady_turnover_g_per_day, production_deficit_g };
}

export function blutKnochenmarkEryMetric(metricIndex, inputs) {
  const values = blutKnochenmarkEryValues(inputs);
  if (!values) return Number.NaN;
  if (metricIndex === 0) return values.daily_production_g;
  if (metricIndex === 1) return values.steady_turnover_g_per_day;
  if (metricIndex === 2) return values.production_deficit_g;
  return Number.NaN;
}