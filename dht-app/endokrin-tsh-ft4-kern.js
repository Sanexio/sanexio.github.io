export const TSH_RANGE = [0.05243456036941314, 3.3540308530661624];

export function freeThyroxine(tsh) {
  const [min, max] = TSH_RANGE;
  if (!Number.isFinite(tsh) || tsh < min || tsh > max) return null;
  return 20.6 + 3.0 * Math.log(5.3 / (Math.log(tsh) + 3.7) - 1);
}
