export const LAB_ID = 'renal-juxtaglomerulaerer-apparat';
export const PRESSURE_RANGE = [66, 160];
export const FRACTION_RANGE = [0, 1];
export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function renalAutoregulation([pressure = 100, activeFraction = 1] = []) {
  if (!inRange(pressure, PRESSURE_RANGE) || !inRange(activeFraction, FRACTION_RANGE)) return null;

  const reninDelta = activeFraction * 0.34 * Math.max(0, 95 - pressure);
  const gfrRelative = 100 * Math.min(1, Math.max(0, (pressure - 40) / (80.5 - 40)));
  return { renin_delta: reninDelta, gfr_rel: gfrRelative };
}
