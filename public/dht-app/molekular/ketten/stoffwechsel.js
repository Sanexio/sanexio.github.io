// Molekulare Rechenfunktionen: Haut, Darm und Abwehr.
// Ein Lauf ist alleiniger Schreiber dieses Moduls. Schlüssel = id der Fachdatei
// dht-app/physiologie-<id>.json, Eingaben = messwerte, Rückgabe = ergebnisse.
export const stoffwechsel = {
  'naehrstoffresorption': ({ glucose, km }) => ({
    uptake: 100 * glucose / (km + glucose),
  }),
  'haut-thermoregulation': ({ methacholine, ec50, rest, peak }) => ({
    sweatRate: rest + (peak - rest) * methacholine / (ec50 + methacholine),
  }),
  'hautbarriere-wundheilung': ({ egf }) => {
    const doses = [1, 10, 50, 100, 200];
    const responses = [1.2, 1.7, 2.2, 2.8, 3.2];
    const upper = doses.findIndex((dose, index) => index > 0 && egf <= dose);
    const lower = upper - 1;
    const fraction = Math.log(egf / doses[lower]) / Math.log(doses[upper] / doses[lower]);
    return { motility: responses[lower] + (responses[upper] - responses[lower]) * fraction };
  },
  'hautbarriere-wasserverlust': ({ thickness, referenceThickness, referenceFlux }) => ({
    waterFlux: referenceFlux * referenceThickness / thickness,
  }),
  'darmmotilitaet': ({ calcium, ec50, hill }) => ({
    chlorideCurrent: 1 / (1 + (ec50 / calcium) ** hill),
  }),
  'lymphatisch': ({ distance, decayLength, nearSignal, farDistance, farSignal }) => {
    const farWeight = Math.exp(-farDistance / decayLength);
    const weight = (Math.exp(-distance / decayLength) - farWeight) / (1 - farWeight);
    return { ccl21Signal: farSignal + (nearSignal - farSignal) * weight };
  },
};
