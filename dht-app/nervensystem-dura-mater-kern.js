export const DURA_LAB_ID = 'nervensystem-dura-mater';
export const RESISTANCE = [4.81, 18];
export const PRODUCTION = [0.27, 0.57];
export const SINUS_PRESSURE = [5.25, 10.125];

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function liquorPressure([resistance, production, sinusPressure]) {
  if (!inRange(resistance, RESISTANCE)
      || !inRange(production, PRODUCTION)
      || !inRange(sinusPressure, SINUS_PRESSURE)) return null;

  const gradient = production * resistance;
  const liquordruck = sinusPressure + gradient;
  const Q_resorption = (liquordruck - sinusPressure) / resistance;
  return { liquordruck, gradient, Q_resorption };
}
