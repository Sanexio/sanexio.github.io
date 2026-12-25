export const TIME_RANGE = [0, 28];
export const SECRETION_RANGE = [0, 1];

const k4 = Math.LN2 / 7;
const k3 = Math.LN2 / 0.8;
const peripheralFraction = 0.8;
const baselineT4 = 90;
const baselineT3 = 25;

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function thyroidValues([time, secretion]) {
  if (!inRange(time, TIME_RANGE) || !inRange(secretion, SECRETION_RANGE)) return null;

  const r4 = Math.exp(-k4 * time);
  const r3 = Math.exp(-k3 * time);
  const t4 = secretion + (1 - secretion) * r4;
  const t3 = secretion + (1 - secretion) *
    (r3 + peripheralFraction * k3 * (r4 - r3) / (k3 - k4));

  return [
    100 * t4,
    100 * t3,
    secretion * baselineT4,
    secretion * ((1 - peripheralFraction) * baselineT3),
    peripheralFraction * t4 * baselineT3,
  ];
}
