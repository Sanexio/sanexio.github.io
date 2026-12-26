/**
 * DHTVOR9 reproduktion-tuba-uterina — Rechenkern tuba_transport (modell.json).
 */
export const TUBA_TRANSPORT_LAB_ID = 'reproduktion-tuba-uterina-transport';

export const BOUNDS = {
  cilia_freq_hz: [6, 20],
  segment_length_m: [0.05, 0.18],
  stroke_um: [4, 10],
  efficiency: [0.1, 0.6],
};

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** @returns {null | { transport_speed_m_s: number, transport_time_h: number }} */
export function tubaTransportValues(inputs) {
  const [freqHz, segmentM, strokeUm, efficiency] = inputs;
  if (!inRange(freqHz, BOUNDS.cilia_freq_hz)
    || !inRange(segmentM, BOUNDS.segment_length_m)
    || !inRange(strokeUm, BOUNDS.stroke_um)
    || !inRange(efficiency, BOUNDS.efficiency)) {
    return null;
  }
  const strokeM = strokeUm * 1e-6;
  const transport_speed_m_s = freqHz * strokeM * efficiency;
  const transport_time_h = segmentM / transport_speed_m_s / 3600;
  return { transport_speed_m_s, transport_time_h };
}

export function tubaTransportMetric(metricIndex, inputs) {
  const values = tubaTransportValues(inputs);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.transport_time_h;
    case 1: return values.transport_speed_m_s;
    default: return Number.NaN;
  }
}