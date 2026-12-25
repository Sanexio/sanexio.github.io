export const KLEINHIRNRINDE_LAB_ID = 'nervensystem-kleinhirnrinde';

export const ANPASSUNG_CONTROLS = [
  { label: 'Wiederholungen', unit: '', min: 0, max: 10, step: 1, value: 0 },
  { label: 'Anfangsfehler', unit: '°', min: 0, max: 20, step: 'any', value: 20 },
  { label: 'Fehlersensitivität', unit: 'Anteil pro Versuch', min: 0.04, max: 0.2, step: 'any', value: 0.2 },
];

export function anpassungValues(inputs) {
  const [repetitions, initialError, sensitivity] = inputs;
  if (!Number.isInteger(repetitions) || !ANPASSUNG_CONTROLS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const remainingError = initialError * (1 - sensitivity) ** repetitions;
  return [remainingError, initialError - remainingError];
}
