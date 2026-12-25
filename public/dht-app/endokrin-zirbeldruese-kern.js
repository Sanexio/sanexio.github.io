export const LAB_ID = 'endokrin-zirbeldruese-melatonin';

export const PARAMETERS = [
  { label: 'Uhrzeit', unit: 'h', min: 0, max: 24, step: 0.1, value: 3 },
  { label: 'Uhrzeit des Nachtgipfels', unit: 'h', min: 2, max: 4, step: 0.1, value: 3 },
  { label: 'Nächtlicher Hub', unit: 'pg/ml', min: 0, max: 66, step: 1, value: 61 },
  { label: 'Beleuchtungsstärke', unit: 'lx', min: 0, max: 9100, step: 1, value: 0 },
];

const wrapDay = hours => ((hours % 24) + 24) % 24;

export function melatoninValues(inputs, basis = 4) {
  if (basis !== 4 || PARAMETERS.some(({ min, max }, index) => {
    const value = inputs[index];
    return !Number.isFinite(value) || value < min || value > max;
  })) return null;

  const [zeit, gipfel, hub, licht] = inputs;
  const versatz = wrapDay(zeit - gipfel + 12) - 12;
  const phase = Math.min(1, Math.max(-1, versatz / (versatz < 0 ? 6 : 5)));
  const nachtanteil = (1 + Math.cos(Math.PI * phase)) / 2;
  const dunkel = basis + hub * nachtanteil;
  const suppression = Math.max(0, 0.936 + (-0.0156 - 0.936) / (1 + (licht / 106) ** 3.55));
  const belichtet = wrapDay(zeit - 23) < 6.5;
  return { dunkel, suppression, belichtet, melatonin: belichtet ? dunkel * (1 - suppression) : dunkel };
}
