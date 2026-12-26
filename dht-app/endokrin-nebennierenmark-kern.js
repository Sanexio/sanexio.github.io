export const LAB_ID = 'endokrin-nebennierenmark';

export const PARAMETERS = [
  { label: 'Adrenalin im Plasma', unit: 'pg/ml', min: 24, max: 1020, step: 1, value: 40 },
  { label: 'Basale Herzfrequenz', unit: 'Schläge/min', min: 61, max: 68, step: 0.1, value: 64.2 },
  { label: 'Maximaler Frequenzanstieg', unit: 'Schläge/min', min: 0, max: 26.9, step: 0.1, value: 26.9 },
];

const BASELINE_CONCENTRATION = 40;
const HALF_EFFECT_EXCESS = 273;

export function adrenalMetrics(inputs) {
  if (!PARAMETERS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [concentration, restingRate, amplitude] = inputs;
  const excess = Math.max(0, concentration - BASELINE_CONCENTRATION);
  return [
    restingRate + amplitude * excess / (HALF_EFFECT_EXCESS + excess),
    restingRate + amplitude,
    BASELINE_CONCENTRATION + HALF_EFFECT_EXCESS,
  ];
}
