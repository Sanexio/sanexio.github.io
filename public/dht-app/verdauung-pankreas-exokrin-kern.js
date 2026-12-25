export const CCK_LEVELS = [0, 4.7, 9.3, 18.5, 37, 72];
const AMYLASE = [5.6, 7.6, 9.0, 12.4, 14.7, 14.7];

export function amylaseAbgabe(cck) {
  if (!Number.isFinite(cck) || cck < CCK_LEVELS[0] || cck > CCK_LEVELS.at(-1)) {
    return Number.NaN;
  }

  const upper = CCK_LEVELS.findIndex(level => cck <= level);
  if (cck === CCK_LEVELS[upper]) return AMYLASE[upper];
  const lower = upper - 1;
  const fraction = (cck - CCK_LEVELS[lower]) / (CCK_LEVELS[upper] - CCK_LEVELS[lower]);
  return AMYLASE[lower] + fraction * (AMYLASE[upper] - AMYLASE[lower]);
}
