export const LIPPE_ZWEIPUNKT_ID = 'lippe_zweipunkt';

export const BOUNDS = {
  d: [0, 61],
  schwelle_lippe: [3.7, 4],
  schwelle_finger: [2.3, 2.5],
  schwelle_ruecken: [34, 54],
};

export function lippeZweipunkt(eingaben) {
  for (const [parameter, [min, max]] of Object.entries(BOUNDS)) {
    const value = eingaben[parameter];
    if (!Number.isFinite(value) || value < min || value > max) return null;
  }

  const { d, schwelle_lippe, schwelle_finger, schwelle_ruecken } = eingaben;
  const lippe = Number(d >= schwelle_lippe);
  const finger = Number(d >= schwelle_finger);
  const ruecken = Number(d >= schwelle_ruecken);
  return { N: lippe + finger + ruecken, lippe, finger, ruecken };
}
