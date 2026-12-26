export const DUCTUS_DEFERENS_LAB_ID = 'reproduktion-ductus-deferens-transport';

export const TRANSPORT_CONTROLS = [
  { label: 'Länge des Samenleiters', unit: 'cm', min: 30, max: 50, step: 1, value: 40 },
  { label: 'Geschwindigkeit der Muskelwelle', unit: 'cm/s', min: 0, max: 10, step: 0.1, value: 10 },
  { label: 'Vortrieb (Kopplung)', unit: 'Anteil', min: 0, max: 1, step: 0.05, value: 1 },
];

export function transportValues(inputs) {
  if (!TRANSPORT_CONTROLS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [length, waveSpeed, coupling] = inputs;
  const speed = waveSpeed * coupling;
  return { speed, time: speed > 0 ? length / speed : null };
}
