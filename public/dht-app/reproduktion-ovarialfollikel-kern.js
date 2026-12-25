export const OVARIALFOLLIKEL_LAB_ID = 'reproduktion-ovarialfollikel';
export const DAY_RANGE = [-12, 0];
export const AROMATASE_RANGE = [0, 1];

const clampFraction = value => Math.min(1, Math.max(0, value));

export function estradiolAtDay(tag, aromatase) {
  if (!Number.isFinite(tag) || tag < DAY_RANGE[0] || tag > DAY_RANGE[1] ||
      !Number.isFinite(aromatase) || aromatase < AROMATASE_RANGE[0] || aromatase > AROMATASE_RANGE[1]) {
    return null;
  }
  const basis = 125;
  const anstieg = 100 * clampFraction((tag + 12) / 6)
    + 325 * clampFraction((tag + 6) / 3)
    + 350 * clampFraction((tag + 3) / 2)
    - 25 * clampFraction(tag + 1);
  return { basis, anstieg, estradiol: basis + aromatase * anstieg };
}
