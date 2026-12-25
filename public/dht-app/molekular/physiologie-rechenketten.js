import { calculate } from '../native-rechenketten.js';
import { gefaessfluss, pulswelle } from './ketten/kreislauf.js';
import { zyklus } from './ketten/hormone.js';

// Rechenfunktionen und zusätzliche Fachmenü-Einträge für die belegten Molekularketten.
export const molekulareFachmodelle = {
  gefaessfluss: {
    menue: null,
    berechnen: gefaessfluss,
  },
  pulswelle: {
    menue: null,
    berechnen: pulswelle,
  },
  zyklus: {
    menue: null,
    berechnen: zyklus,
  },
  'proximaler-glukosetransport': {
    menue: "SGLT2-Sättigung im proximalen Tubulus",
    berechnen: calculate['proximaler-glukosetransport'],
  },
  'renale-glukosebilanz': {
    menue: "Transportmaximum und Glukosurie",
    berechnen: calculate['renale-glukosebilanz'],
  },
  'sammelrohr-vasopressin': {
    menue: "V₂-Rezeptor und Wasserrückgewinnung",
    berechnen: ({ plasmaAvp, ...ddavp }) => {
      const avpPgPerMl = plasmaAvp * 1084.2 / 1000;
      return {
        endogenousOsm: 250 * (avpPgPerMl - 0.25),
        ...calculate['sammelrohr-vasopressin'](ddavp),
      };
    },
  },
  'ventrikulaere-erregung': {
    menue: "Erregungsablauf und Repolarisation der Herzkammer",
    berechnen: calculate['ventrikulaere-erregung'],
  },
  'ventrikulaerer-kalziumtransport': {
    menue: "Kalziumfreisetzung und Rückführung im Ventrikel",
    berechnen: calculate['ventrikulaerer-kalziumtransport'],
  },
};
