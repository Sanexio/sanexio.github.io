export const GLUCOSE_RANGE = [3, 30];

function hill(glucose) {
  return 1 / (1 + (7.9 / glucose) ** 3.2);
}

const referenceHill = hill(30);

export function insulinSecretion(glucose) {
  const [min, max] = GLUCOSE_RANGE;
  if (!Number.isFinite(glucose) || glucose < min || glucose > max) return null;
  const fraction = hill(glucose) / referenceHill;
  return { sekretion: 8.3 * fraction, prozent_g30: 100 * fraction };
}
