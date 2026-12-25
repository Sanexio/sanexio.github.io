export const LAB_ID = 'bewegungsapparat-elastischer-knorpel';
export const BOUNDS = [[0.74, 2.78], [1, 1], [1, 1], [0, 0.05]];
export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export function validHookeInputs(inputs) {
  return BOUNDS.every(([min, max], index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  });
}

export function hookeMetric(metric, inputs) {
  if (!validHookeInputs(inputs)) return Number.NaN;
  const [modulus, area, thickness, displacement] = inputs;
  const stiffness = modulus * area / thickness;
  const force = stiffness * displacement;
  return [force, force === 0 ? 0 : -force][metric] ?? Number.NaN;
}
