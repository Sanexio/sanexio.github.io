export const JEJUNUM_LAB_ID = 'verdauung-jejunum-oberflaeche';
export const JEJUNUM_BASIS = 1;

export const JEJUNUM_CONTROLS = [
  { label: 'Ringfalten', unit: 'Faktor', min: 1, max: 1.57, value: 1.57, inputType: 'number' },
  { label: 'Zotten', unit: 'Faktor', min: 1, max: 8.6, value: 8.6, inputType: 'number' },
  { label: 'Mikrovilli', unit: 'Faktor', min: 1, max: 14.1, value: 14.1, inputType: 'number' },
  { label: 'Normierte Enzymaktivität', unit: 'Anteil', min: 0, max: 1, value: 1, inputType: 'number' },
];

export function jejunumValues(basis, factors) {
  if (basis !== JEJUNUM_BASIS || !JEJUNUM_CONTROLS.every(({ min, max }, index) => {
    const value = factors[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return null;

  const [falten, zotten, mikrovilli, aktivitaet] = factors;
  const faltenflaeche = basis * falten;
  const zottenflaeche = faltenflaeche * zotten;
  const membranflaeche = zottenflaeche * mikrovilli;
  return [faltenflaeche, zottenflaeche, membranflaeche, membranflaeche / basis * aktivitaet];
}
