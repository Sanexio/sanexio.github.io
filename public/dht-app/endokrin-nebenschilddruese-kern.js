export const PTH_LAB_ID = 'endokrin-nebenschilddruese';

export const PTH_CONTROLS = [
  { label: 'Ionisiertes Calcium', unit: 'mmol/l', min: 1, max: 1.6, step: 0.01, value: 1.21 },
  { label: 'Calcium-Sollwert', unit: 'mmol/l', min: 1.1, max: 1.33, step: 0.01, value: 1.15 },
  { label: 'Betrag der Steilheit', unit: 'Prozentpunkte/(mmol/l)', min: 298, max: 475, step: 1, value: 475 },
  { label: 'Unteres PTH-Plateau', unit: '% PTHmax', min: 8, max: 21, step: 1, value: 8 },
];

export function pthPercent(values) {
  if (!PTH_CONTROLS.every(({ min, max }, index) => {
    const value = values[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return Number.NaN;

  const [calcium, midpoint, slope, minimum] = values;
  const span = 100 - minimum;
  return minimum + span / (1 + Math.exp(4 * slope * (calcium - midpoint) / span));
}

export const PTH_CALCIUM = {
  label: 'Ionisiertes Serumcalcium', unit: 'mmol/L',
  min: 1.04, max: 1.56, step: 0.0052, value: 1.2116,
};

export const PTH_CALIBRATIONS = [
  { label: 'W67 · Kontrolle', midpoint: 1.15, slope: 475, minimum: 8 },
  { label: 'W97 · Rechtsverschobener Vergleich', midpoint: 1.33, slope: 298, minimum: 21 },
];

export function pthCalibratedPercent(calcium, calibration) {
  if (!Number.isFinite(calcium) || calcium < PTH_CALCIUM.min || calcium > PTH_CALCIUM.max) {
    return Number.NaN;
  }
  const { midpoint, slope, minimum } = PTH_CALIBRATIONS[calibration];
  return pthPercent([calcium, midpoint, slope, minimum]);
}
