export const NABELSCHNUR_LAB_ID = 'entwicklung-nabelschnur-durchfluss';

export const FLOW_BOUNDS = {
  area: [6.4, 58.5],
  speed: [4.06, 8],
};

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

// mm² → cm², cm³/s → mL/min (DHTVOR10, modell.json).
export function umbilicalVenousFlow([area, speed]) {
  if (!inRange(area, FLOW_BOUNDS.area) || !inRange(speed, FLOW_BOUNDS.speed)) {
    return Number.NaN;
  }
  return 60 * speed * (area / 100);
}
