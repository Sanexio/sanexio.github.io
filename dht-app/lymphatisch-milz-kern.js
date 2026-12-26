export const MILZ_LAB_ID = 'lymphatisch-milz-erythrozytenumsatz';

export const MILZ_CONTROLS = [
  { label: 'Erythrozytenkonzentration', unit: '10¹² Zellen/l', min: 4.1, max: 5.9, step: 0.1, value: 5 },
  { label: 'Zirkulierendes Blutvolumen', unit: 'l', min: 4, max: 6, step: 0.1, value: 5 },
  { label: 'Mittlere Lebensdauer', unit: 'Tage', min: 14, max: 130, step: 1, value: 120 },
];

export function milzValues(values) {
  if (!MILZ_CONTROLS.every(({ min, max }, index) => {
    const value = values[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [konzentration, volumen, lebensdauer] = values;
  const bestand = konzentration * volumen * 1e12;
  return { bestand, abbau_pro_tag: bestand / lebensdauer };
}
