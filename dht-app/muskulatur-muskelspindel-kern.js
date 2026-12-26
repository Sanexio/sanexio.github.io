export const REFLEX_RANGES = [
  [0.25, 0.7],
  [0.25, 0.7],
  [45, 75],
  [40, 69],
  [0.4, 0.4],
];

export function validReflexInputs(inputs) {
  return REFLEX_RANGES.every(([min, max], index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  });
}

export function stretchReflexLatency(inputs) {
  if (!validReflexInputs(inputs)) return Number.NaN;
  const [afferentLength, efferentLength, afferentSpeed, efferentSpeed, synapticDelay] = inputs;
  return 1000 * (afferentLength / afferentSpeed + efferentLength / efferentSpeed) + synapticDelay;
}
