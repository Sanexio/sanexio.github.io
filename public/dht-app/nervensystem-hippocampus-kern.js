export const HIPPOCAMPUS_LTP_ID = 'nervensystem-hippocampus-ltp';
export const BASELINE = 100;
export const MAX_NACHHER = 141.9;

export function ltpVerstaerkung([vorher, nachher]) {
  if (vorher !== BASELINE || !Number.isFinite(nachher) || nachher < BASELINE || nachher > MAX_NACHHER) {
    return Number.NaN;
  }
  return 100 * (nachher / vorher - 1);
}
