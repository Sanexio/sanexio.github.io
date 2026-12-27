import { endplatePotential } from './nervensystem-motorische-endplatte-kern.js';

// Unitless response around an individual work point, using a teaching gain.
const inverseFeedback = level => 1 / level;

const ph = (co2, bicarbonate, pk, alpha) => pk + Math.log10(bicarbonate / (alpha * co2));

export const physiologyResponses = {
  'baroreflex-stoerantwort': ({ map, reference, hr, resistance, sv, edv }) => {
    const stretch = map / reference;
    const sympathetic = inverseFeedback(stretch);
    const heartRate = hr * sympathetic;
    return {
      stretch, sympathetic, heartRate,
      output: heartRate * sv / 1000,
      ejectionFraction: 100 * sv / edv,
      vascularResistance: resistance * sympathetic,
    };
  },
  alveolarventilation: ({ rate, tidal, dead, referenceRate, co2 }) => {
    const alveolar = (tidal - dead) * rate / 1000;
    return { minuteVolume: rate * tidal / 1000, alveolar, paCO2: co2 * referenceRate / rate };
  },
  nierenstoffbilanz: ({ urineFlow, urineConcentration, plasmaConcentration, gfr }) => ({
    filteredLoad: plasmaConcentration * gfr,
    excretion: urineConcentration * urineFlow,
    clearance: urineConcentration * urineFlow / plasmaConcentration,
  }),
  'metabolische-kompensation': ({ bicarbonate, reference, co2, alpha, pk }) => {
    const delta = bicarbonate - reference;
    const compensatedCO2 = delta < 0 ? Math.min(co2, 1.5 * bicarbonate + 8)
      : Math.min(55, co2 + 0.6 * delta);
    return {
      uncompensatedPH: ph(co2, bicarbonate, pk, alpha),
      compensatedCO2,
      compensatedPH: ph(compensatedCO2, bicarbonate, pk, alpha),
    };
  },
  'respiratorische-kompensation': ({ co2, reference, bicarbonate, alpha, pk }) => {
    const delta = co2 - reference;
    const acute = bicarbonate + (delta < 0 ? 0.2 : 0.1) * delta;
    const chronic = bicarbonate + (delta < 0 ? 0.4 : 0.35) * delta;
    return {
      uncompensatedPH: ph(co2, bicarbonate, pk, alpha),
      acute, chronic,
      acutePH: ph(co2, acute, pk, alpha),
      chronicPH: ph(co2, chronic, pk, alpha),
    };
  },
  'schilddruesenachse-stoerantwort': ({ thyroidLevel }) => {
    const trh = inverseFeedback(thyroidLevel);
    return { trh, tsh: trh };
  },
  cortisolachse: ({ cortisolLevel }) => {
    const crh = inverseFeedback(cortisolLevel);
    return { crh, acth: crh };
  },
  'neuron-aktionspotenzial': ({ stimulus, rest, threshold, peak, quanta, miniature, motorThreshold }) => {
    const fires = stimulus >= threshold;
    const { epp, reserve } = endplatePotential([fires ? quanta : 0, miniature, motorThreshold]);
    return {
      fires: Number(fires),
      epp,
      twitch: Number(reserve >= 0),
      maximum: fires ? peak : Math.max(stimulus, rest),
    };
  },
};
