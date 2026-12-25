export const NETZHAUT_LAB_ID = 'sinnesorgane-netzhaut-dunkeladaptation';
export const BOUNDS = [[0, 45], [10, 12], [0.16, 0.24]];

export function dunkeladaptation([zeit, knick, s2]) {
  const values = [zeit, knick, s2];
  if (!BOUNDS.every(([min, max], i) => Number.isFinite(values[i]) && values[i] >= min && values[i] <= max)) {
    return null;
  }

  const zapfen = 3.6 + Math.max(0, 1 - zeit / 4);
  const staebchen = Math.max(0, 3.6 + s2 * (knick - Math.min(zeit, 21)) - 0.055 * Math.max(0, zeit - 21));
  return { zapfen, staebchen, reizschwelle: Math.min(zapfen, staebchen) };
}
