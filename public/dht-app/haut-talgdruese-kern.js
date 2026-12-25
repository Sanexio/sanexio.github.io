export const LAB_ID = 'haut-talgdruese-sebozytenfluss';
export const ZELLBESTAND = 1000;
export const LIPIDFRACHT = 1;
export const REIFUNGSDAUER = { min: 21, max: 25, value: 23 };
export const SEBUMFAKTOR = { min: 0.17, max: 1, value: 1 };

export function sebozytenfluss({ zellbestand, reifungsdauer, lipidfracht, sebum_faktor }) {
  if (
    zellbestand !== ZELLBESTAND || lipidfracht !== LIPIDFRACHT
    || !inRange(reifungsdauer, REIFUNGSDAUER)
    || !inRange(sebum_faktor, SEBUMFAKTOR)
  ) return null;

  const zellfluss = zellbestand / reifungsdauer;
  return { zellfluss, sebumfluss: zellfluss * lipidfracht * sebum_faktor };
}

function inRange(value, { min, max }) {
  return Number.isFinite(value) && value >= min && value <= max;
}
