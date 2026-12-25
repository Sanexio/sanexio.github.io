export const LAB_ID = 'haut-ekkrine-chlorid';
export const VOLUMENFLUSS = { min: 3.4, max: 10, value: 6.7, step: 0.1 };
export const PRIMAERKONZENTRATION = 150;
export const HAUTKONZENTRATION = { min: 20, max: 60, value: 29, step: 1 };

function inRange(value, { min, max }) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function chloridBilanz({
  fluss, chlorid_primaer, chlorid_haut,
}) {
  if (!inRange(fluss, VOLUMENFLUSS) || chlorid_primaer !== PRIMAERKONZENTRATION ||
      !inRange(chlorid_haut, HAUTKONZENTRATION)) return null;

  return {
    primaerfluss: fluss * chlorid_primaer,
    rueckfluss: fluss * (chlorid_primaer - chlorid_haut),
    hautfluss: fluss * chlorid_haut,
  };
}
