export const PURKINJE_LAB_ID = 'herz-purkinje-fasern';

export const BOUNDS = {
  l: [2, 5],
  v_av: [0.05, 0.05],
  v_myo: [0.25, 0.58],
  v_p: [1.59, 1.67],
};

export function erregungsleitung(eingaben) {
  for (const [parameter, [min, max]] of Object.entries(BOUNDS)) {
    const value = eingaben[parameter];
    if (!Number.isFinite(value) || value < min || value > max) return null;
  }

  const { l, v_av, v_myo, v_p } = eingaben;
  // mm / (m/s) ergibt durch die beiden Faktoren 1000 direkt ms.
  return { t_av: l / v_av, t_myo: l / v_myo, t_p: l / v_p };
}
