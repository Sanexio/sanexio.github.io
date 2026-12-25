export const LAB_ID = 'haut-ekkrine-schweissdruese';
export const VOLUMENFLUSS = { min: 0.25, max: 0.82, value: 0.535, step: 0.005 };
export const RESTFUNKTION = { min: 0, max: 1, value: 1, step: 0.01 };

function inRange(value, { min, max }) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function natriumBilanz({ q, restfunktion }) {
  if (!inRange(q, VOLUMENFLUSS) || !inRange(restfunktion, RESTFUNKTION)) return null;

  const primaer_konz = 141;
  const { min, max } = VOLUMENFLUSS;
  const referenz_konz = 19 + (59 - 19) * (q - min) / (max - min);
  const primaerfluss = q * primaer_konz;
  const rueckfluss = restfunktion * q * (primaer_konz - referenz_konz);
  const endfluss = primaerfluss - rueckfluss;
  const endkonz = endfluss / q;
  return { primaer_konz, referenz_konz, primaerfluss, rueckfluss, endfluss, endkonz };
}
