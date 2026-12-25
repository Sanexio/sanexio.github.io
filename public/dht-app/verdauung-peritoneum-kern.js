export const STARLING_BOUNDS = {
  Kf: [0.074, 0.074],
  Pc: [18, 26],
  Pi: [0, 0],
  pi_c: [18, 26],
  pi_i: [0, 0],
  sigma: [0, 1],
};

export function peritoneumStarlingFlow(inputs) {
  for (const [parameter, [min, max]] of Object.entries(STARLING_BOUNDS)) {
    const value = inputs[parameter];
    if (!Number.isFinite(value) || value < min || value > max) return Number.NaN;
  }

  const { Kf, Pc, Pi, pi_c, pi_i, sigma } = inputs;
  return Kf * ((Pc - Pi) - sigma * (pi_c - pi_i));
}
