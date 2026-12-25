export const GALLEFLUSS_LAB_ID = 'verdauung-leberlaeppchen';
export const AUSSCHIEDUNG = { min: 0, max: 26.66, start: 13.33 };

// Prandi et al. (1975), PMID 1122919. Flüsse in mL/min, Steigung in µL/µmol.
export const GALLEFLUSS_KOEFFIZIENTEN = { basis: 0.16, duktus: 0.11, steigung: 11 };

export function galleflussWerte(ausscheidung) {
  if (!Number.isFinite(ausscheidung) || ausscheidung < AUSSCHIEDUNG.min || ausscheidung > AUSSCHIEDUNG.max) {
    return null;
  }

  const { basis, duktus, steigung } = GALLEFLUSS_KOEFFIZIENTEN;
  const abhaengig = steigung * ausscheidung / 1000;
  return { basis, duktus, abhaengig, gesamt: basis + duktus + abhaengig };
}
