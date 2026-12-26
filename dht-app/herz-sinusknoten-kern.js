export const SINUSKNOTEN_LAB_ID = 'herz-sinusknoten-rampe';
export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const PARAMETERS = [
  { label: 'Maximales diastolisches Potenzial', unit: 'mV', min: -60, max: -60, value: -60 },
  { label: 'Schwellenpotenzial', unit: 'mV', min: -40, max: -40, value: -40 },
  { label: 'Diastolische Depolarisationssteigung', unit: 'mV/s',
    min: 20.5761316872428, max: 45.59270516717326, value: 33.333333333333336 },
  { label: 'Restzeit des Zyklus', unit: 's', min: 0.228, max: 0.228, value: 0.228 },
];

export function sinusRamp(inputs) {
  if (inputs.length !== PARAMETERS.length || !PARAMETERS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [mdp, threshold, slope, restTime] = inputs;
  const diastolicTime = (threshold - mdp) / slope;
  return { diastolicTime, heartRate: 60 / (diastolicTime + restTime) };
}
