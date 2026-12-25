// Molekulare Rechenfunktionen: Hormone, Fortpflanzung und Schlaf.
// Ein Lauf ist alleiniger Schreiber dieses Moduls. Schlüssel = id der Fachdatei
// dht-app/physiologie-<id>.json, Eingaben = messwerte, Rückgabe = ergebnisse.
// Feste Zykluskarte: Registrierung über die molekularen Fachmodelle.
export function zyklus({ progesterone, clearance, molarMass }) {
  return { production: progesterone * clearance * molarMass / 1e6 };
}

export const hormone = {
  'schilddruesenachse': ({ tsh, ec50 }) => ({ response: 100 * tsh / (ec50 + tsh) }),
  'nebennierenachse': ({ acth, ec50, slope, basal, efficacy }) => ({ secretion: basal + efficacy / (1 + Math.exp(-slope * (acth - ec50))) }),
  spermatogenese: ({ fsh, doseLow, doseMid, doseHigh, campLow, campMid, campHigh, campBasal }) => {
    if (fsh <= doseLow) {
      return { camp: campBasal + (campLow - campBasal) * fsh / doseLow };
    }
    if (fsh <= doseMid) {
      return { camp: campLow + (campMid - campLow) * (fsh - doseLow) / (doseMid - doseLow) };
    }
    return { camp: campMid + (campHigh - campMid) * (fsh - doseMid) / (doseHigh - doseMid) };
  },
  'laktation': ({ prl, kd, capacity }) => ({ bound: capacity * prl / (kd + prl) }),
  'geburt': ({ oxytocin, kd, capacity }) => ({ bound: capacity * oxytocin / (kd + oxytocin) }),
  'miktion': ({ agonist, ec50 }) => ({ contraction: 100 * agonist / (ec50 + agonist) }),
  'schlaf-wach-regulation': ({ plasmaMelatonin, melatoninMolarMass, melatonin, pec50, maximum }) => {
    const ec50 = 10 ** (9 - pec50);
    const inhibitionAt = concentration => maximum * concentration / (concentration + ec50);
    return {
      plasmaInhibition: inhibitionAt(plasmaMelatonin / melatoninMolarMass),
      inhibition: inhibitionAt(melatonin),
    };
  },
  temperaturregelung: ({ skinTemperature, referenceTemperature, referenceFlux, doublingInterval }) => ({
    waterFlux: referenceFlux * 2 ** ((skinTemperature - referenceTemperature) / doublingInterval),
  }),
};
