export const PLEXUS_LAB_ID = 'zns-plexus-choroideus';
export const BILDUNGSRATE = [0.2, 0.4166666666666667];
export const GESAMTVOLUMEN = [150, 263];

export function liquorUmsatz(q, v) {
  if (!Number.isFinite(q) || q < BILDUNGSRATE[0] || q > BILDUNGSRATE[1] ||
      !Number.isFinite(v) || v < GESAMTVOLUMEN[0] || v > GESAMTVOLUMEN[1]) return null;

  const tagesbildung = 1440 * q;
  return { tagesbildung, umsatz: tagesbildung / v };
}
