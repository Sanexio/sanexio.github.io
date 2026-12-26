import { mol11Calculations, mol13Calculations } from './molekular/kinetik.js';

const linear = mol11Calculations['frank-starling'];
const threshold = mol13Calculations['keratin-ortskurve'];
const above = (value, limit) => value === limit ? 0 : threshold({ z: value, grenze: limit });

export const homoeostaseBerechnen = {
  atemmechanik: ({ tidal, dead, compliance, resistance }) => ({
    tau: resistance * compliance,
    pressure: tidal / 1000 / compliance,
    alveolar: linear({ L: tidal, Llo: 0, Lhi: dead, Flo: -dead, Fhi: 0 }),
  }),
  wasserhaushalt: ({ osm, avpThreshold, thirstThreshold, slope }) => ({
    thirst: threshold({ z: osm, grenze: thirstThreshold }),
    avp: slope * Math.max(0, osm - avpThreshold),
  }),
  temperaturregelung: ({ core, target, evaporation, latentHeat }) => ({
    difference: target - core,
    conservation: above(target, core),
    evaporativeLoss: evaporation * latentHeat,
    cooling: above(core, target),
  }),
  'kalzium-phosphat': ({ calcium, reference, phosphorus, phosphorusLow, phosphorusHigh }) => {
    const low = above(reference, calcium);
    const high = above(calcium, reference);
    return {
      calcitriol: low,
      phosphaturia: low,
      calcitonin: high,
      phosphorusPosition: 100 * (phosphorus - phosphorusLow) / (phosphorusHigh - phosphorusLow),
      pth: low - high,
    };
  },
};
