export const MEISSNER_BOUNDS = {
  t: [0, 1],
  dauer: [0.1, 0.5],
  amplitude: [0, 1],
  g: [0, 1],
};

export function meissnerRamp(values) {
  const valid = Object.values(MEISSNER_BOUNDS).every(([min, max], index) => {
    const value = values[index];
    return Number.isFinite(value) && value >= min && value <= max;
  });
  if (!valid) return null;

  const [time, duration, amplitude, gain] = values;
  const u = Math.min(time / duration, 1);
  const referenceRatio = 0.2 / duration;
  const druck = amplitude * u ** 3 * (10 - 15 * u + 6 * u ** 2);
  return {
    u,
    druck,
    meissner: gain * amplitude * 30 * u ** 2 * (1 - u) ** 2 * referenceRatio,
    pacini_w52: gain * amplitude * Math.abs(60 * u * (1 - u) * (1 - 2 * u)) * referenceRatio ** 2,
    merkel: gain * druck,
  };
}
