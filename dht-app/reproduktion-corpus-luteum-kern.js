export const CORPUS_LUTEUM_LAB_ID = 'reproduktion-corpus-luteum';
export const DAY_RANGE = [0, 14];

const points = [
  [0, 2.54], [1, 4.93], [2, 12.72], [3, 20.51], [4, 30.85],
  [5, 34.03], [6, 38.267], [8, 38.267], [10, 32.75],
  [11, 14.47], [12, 13.04], [13, 5.25], [14, 4.13],
];

export function progesteroneAtDay(day) {
  const [min, max] = DAY_RANGE;
  if (!Number.isFinite(day) || day < min || day > max) return null;
  const right = points.findIndex(([time]) => time >= day);
  const [endDay, endValue] = points[right];
  if (day === endDay) return endValue;
  const [startDay, startValue] = points[right - 1];
  return startValue + (endValue - startValue) * (day - startDay) / (endDay - startDay);
}
