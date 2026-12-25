export const GLOMUS_LAB_ID = 'atmung-glomus-caroticum';
export const PRESSURE_RANGE = [50, 100];
export const RESPONSE_RANGE = [0, 1];
export const GLOMUS_COEFFICIENTS = Object.freeze({
  a: 100.45780830297578,
  c: 29.366977100416374,
  b: -0.6821498794337736,
});

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function glomusResponse({
  p, g, a = GLOMUS_COEFFICIENTS.a, c = GLOMUS_COEFFICIENTS.c, b = GLOMUS_COEFFICIENTS.b,
}) {
  if (!inRange(p, PRESSURE_RANGE) || !inRange(g, RESPONSE_RANGE)
    || a !== GLOMUS_COEFFICIENTS.a || c !== GLOMUS_COEFFICIENTS.c || b !== GLOMUS_COEFFICIENTS.b) {
    return null;
  }
  const basis = b + a / (100 - c);
  const entladung = basis + g * (b + a / (p - c) - basis);
  return { basis, entladung, relativ: entladung / basis };
}
