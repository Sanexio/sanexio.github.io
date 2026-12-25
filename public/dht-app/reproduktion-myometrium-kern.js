export const TENSION_RANGE = [159.78, 389.61];
export const RADIUS_RANGE = [0.08, 0.102];

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function validLaplaceInputs([tension, radius]) {
  return inRange(tension, TENSION_RANGE) && inRange(radius, RADIUS_RANGE);
}

export function laplacePressure(inputs) {
  if (!validLaplaceInputs(inputs)) return Number.NaN;
  const [tension, radius] = inputs;
  return (2 * tension / radius) / 133.3224;
}
