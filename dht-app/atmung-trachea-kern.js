export const TRACHEA_LAB_ID = 'atmung-trachea-flimmerepithel';

export const FREQUENCY_RANGE = [12.3, 15.5];
export const ADVANCE_RANGE = [0, 34.2];

export function transportSpeed([frequency, advance]) {
  const within = (value, [min, max]) => Number.isFinite(value) && value >= min && value <= max;
  if (!within(frequency, FREQUENCY_RANGE) || !within(advance, ADVANCE_RANGE)) return NaN;
  return 0.06 * frequency * advance;
}
