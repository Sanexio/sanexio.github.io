export const OSTEON_LAB_ID = 'bewegung-osteon';

export const OSTEON_CONTROLS = [
  { label: 'Weg zum Havers-Kanal', unit: 'µm', min: 38.5, max: 125.1, step: 0.1, value: 50 },
  { label: 'Diffusionskoeffizient (Fluorescein, Maus)', unit: 'µm²/s', min: 270, max: 390, step: 1, value: 330 },
  { label: 'Jahresumbau der Kompakta', unit: '%/Jahr', min: 2, max: 4, step: 0.1, value: 3 },
  { label: 'Jahresumbau der Spongiosa', unit: '%/Jahr', min: 10, max: 25, step: 0.1, value: 17.5 },
];

export function osteonValues(values) {
  if (!OSTEON_CONTROLS.every(({ min, max }, index) => {
    const value = values[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [weg, diffusion, kompakta, spongiosa] = values;
  return [weg ** 2 / (2 * diffusion), spongiosa / kompakta, kompakta, spongiosa];
}
