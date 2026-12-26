// Molekulare Rechenfunktionen: Sinne und Schmerz.
// Ein Lauf ist alleiniger Schreiber dieses Moduls. Schlüssel = id der Fachdatei
// dht-app/physiologie-<id>.json, Eingaben = messwerte, Rückgabe = ergebnisse.
export const sinne = {
  sehen: ({ cgmp, half, hill }) => {
    const ligand = cgmp ** hill;
    return { opening: ligand / (half ** hill + ligand) };
  },
  hoeren: ({ conductance, drive }) => ({ current: conductance * drive / 1000 }),
  'riechen-schmecken': ({ camp, half, hill }) => {
    const ligand = camp ** hill;
    return { fraction: ligand / (half ** hill + ligand) };
  },
  schmerzleitung: ({ capsaicin, half, hill }) => {
    const ligand = capsaicin ** hill;
    return { fraction: ligand / (half ** hill + ligand) };
  },
  gleichgewicht: ({ conductance, drive }) => ({ current: conductance * drive / 1000 }),
  beruehrung: ({ time, peak, steady, tau }) => ({ current: steady + (peak - steady) * Math.exp(-time / tau) }),
  propriozeption: ({ time, tau }) => ({ fraction: Math.exp(-time / tau) }),
  'haut-mechanorezeptoren': ({ offset, width }) => ({ fraction: 1 / (1 + Math.exp(-2 * Math.log(9) * offset / width)) }),
};
