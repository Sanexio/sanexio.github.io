export const MAGEN_LAB_ID = 'verdauung-magen-saeuresekretion';

export const MAGEN_CONTROLS = [
  { label: 'Netto-Säureausstoß', unit: 'mmol/h', min: 0.12, max: 41.2, step: 0.01, value: 2.4 },
  { label: 'Sammelvolumen je Stunde', unit: 'ml', min: 30, max: 300, step: 1, value: 60 },
];

export function magenValues(values) {
  if (!MAGEN_CONTROLS.every(({ min, max }, index) => {
    const value = values[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [ausstoss, volumen] = values;
  const concentration = 1000 * ausstoss / volumen;
  if (concentration > 160) return null;
  return [concentration, -Math.log10(ausstoss / volumen)];
}
