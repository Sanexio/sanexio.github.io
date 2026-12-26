export const ZUNGENKRAFT_ID = 'verdauung-zunge-schluckdruck';

export const BOUNDS = {
  P: [6, 21.2],
  A: [1, 1],
  u: [0, 1],
};

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function zungenkraft({ P, A, u }) {
  if (!inRange(P, BOUNDS.P) || !inRange(A, BOUNDS.A) || !inRange(u, BOUNDS.u)) return null;

  const pressure = P * (1 - Math.abs(2 * u - 1));
  return { pressure, force: 0.1 * pressure * A };
}
