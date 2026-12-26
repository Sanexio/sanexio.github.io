export const ACTH_CORTISOL_LAB_ID = 'endokrin-adenohypophyse-acth-cortisol';

export const ACTH_CORTISOL_CONTROLS = [
  { label: 'ACTH-unabhängige Cortisolstörung', unit: 'nmol/L', min: -4, max: 4, step: 0.01, value: 0 },
  { label: 'Sollwert freies Cortisol', unit: 'nmol/L', min: 11, max: 12, step: 0.01, value: 11.5 },
  { label: 'ACTH-Basiswert', unit: 'pmol/L', min: 4.02, max: 4.34, step: 0.01, value: 4.18 },
  { label: 'Rückkopplungsfaktor K', unit: 'pmol/nmol', min: 0.08, max: 0.29, step: 0.01, value: 0.2 },
];

export function acthCortisolValues(inputs) {
  const valid = ACTH_CORTISOL_CONTROLS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  });
  if (!valid) return null;

  const [disturbance, setpoint, basalActh, feedback] = inputs;
  const gain = setpoint / basalActh;
  const loopGain = feedback * gain;
  const acth = basalActh - feedback * disturbance / (1 + loopGain);
  const dependentCortisol = gain * acth;
  return [dependentCortisol + disturbance, dependentCortisol, acth, loopGain, gain];
}
