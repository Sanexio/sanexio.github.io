export const HARNBLASE_LAB_ID = 'harnsystem-harnblase-fuellung';

export const BOUNDS = {
  V: [0, 453],
  C: [10, 93.4],
  V_wunsch: [185, 453],
};

export function areBladderInputsValid([V, C, wish]) {
  return [V, C, wish].every((value, index) => {
    const [min, max] = Object.values(BOUNDS)[index];
    return Number.isFinite(value) && value >= min && value <= max;
  });
}

export function bladderValues(inputs) {
  if (!areBladderInputsValid(inputs)) return null;
  const [V, C, wish] = inputs;
  return { druckanstieg: V / C, wunsch_erreicht: Number(V >= wish) };
}
