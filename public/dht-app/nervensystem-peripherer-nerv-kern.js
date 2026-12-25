/**
 * DHTVOR9 nervensystem-peripherer-nerv — Rechenkern peripherer_nerv_leitung (modell.json).
 */
export const PERIPHERER_NERV_LAB_ID = 'nervensystem-peripherer-nerv-leitung';

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

/** Bedienfeld: Faserdurchmesser laut Kandidat-modell.json */
export const BOUNDS = {
  diameter_um: [0.5, 20],
};

/** Myelin: Rushton-Lehrnäherung 6 m/s pro µm (1–20 µm). */
export const MYELINATED_DIAMETER_UM = [1, 20];
const MYELIN_M_S_PER_UM = 6;

/**
 * Marklos: Lehrnäherung v ≈ 1·√d m/s, d in µm (GANONG-NERVE / C-Faserbereich 0,2–1,5 µm).
 */
export const UNMYELINATED_DIAMETER_UM = [0.2, 1.5];

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

function myelinatedVelocity(d) {
  if (!inRange(d, MYELINATED_DIAMETER_UM)) return null;
  return MYELIN_M_S_PER_UM * d;
}

function unmyelinatedVelocity(d) {
  if (!inRange(d, UNMYELINATED_DIAMETER_UM)) return null;
  return Math.sqrt(d);
}

/** @returns {null | { velocity_myelinated_m_s: number | null, velocity_unmyelinated_m_s: number | null }} */
export function periphererNervValues(inputs) {
  const [d] = inputs;
  if (!inRange(d, BOUNDS.diameter_um)) return null;
  return {
    velocity_myelinated_m_s: myelinatedVelocity(d),
    velocity_unmyelinated_m_s: unmyelinatedVelocity(d),
  };
}

export function periphererNervMetric(metricIndex, inputs) {
  const values = periphererNervValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0:
      return values.velocity_myelinated_m_s ?? Number.NaN;
    case 1:
      return values.velocity_unmyelinated_m_s ?? Number.NaN;
    default:
      return Number.NaN;
  }
}