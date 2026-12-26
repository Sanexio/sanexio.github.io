export const PACINI_BOUNDS = { tau: [3, 5], t: [0, 10] };

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

// Normierte Sprungantwort des Hochpasses H(s) = τs / (1 + τs).
export function paciniStepResponse([tau, time]) {
  if (!inRange(tau, PACINI_BOUNDS.tau) || !inRange(time, PACINI_BOUNDS.t)) {
    return Number.NaN;
  }
  return Math.exp(-time / tau);
}
