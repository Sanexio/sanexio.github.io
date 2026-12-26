export const NMJ_CONDUCTANCE_LAB_ID = 'endplate-quantal-driving-force';

export const PARAMETERS = [
  { label: 'Quantengehalt', unit: 'Quanten/Impuls', min: 0, max: 20, step: 'any', value: 20 },
  { label: 'Miniaturpotenzial', unit: 'mV', min: 0.5, max: 1, step: 'any', value: 1 },
  { label: 'Modellschwelle', unit: 'mV', min: 10, max: 10, step: 'any', value: 10 },
];

export function endplatePotential(inputs) {
  if (!PARAMETERS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && min <= value && value <= max;
  })) return null;

  const [m, q, threshold] = inputs;
  const epp = m * q;
  return { epp, reserve: epp - threshold, sicherheitsfaktor: epp / threshold };
}
