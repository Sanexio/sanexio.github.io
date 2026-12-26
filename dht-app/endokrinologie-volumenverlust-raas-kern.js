/**
 * DHT247W22A endokrinologie-volumenverlust-raas — Rechenkern (modell.json, G49-Korrekturen).
 */
export const RAAS_LEHR_LAB_ID = 'volume-loss-raas-relative-hormone';

export const PLASMA_VOL_REDUKTION_ANKER = 0.155;
export const PRA_FAKTOR_ANKER = 2.87;
export const ALDOSTERON_FAKTOR_ANKER = 1.37;
export const ZIRK_PLASMA_VOL_REL_MIN = 0.845;
export const ZIRK_PLASMA_VOL_REL_MAX = 1;

export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

export const BOUNDARY_NOTICE = 'Anker aus einer Studie an 12 gesunden Männern unter Kipptisch und Unterdruck bis zur Präsynkope – Hormonantwort aus orthostatischem Stress und Volumenverschiebung, kein reiner Volumenverlust. Zwischenwerte linear angenommen; Angiotensin II = Reninaktivität ist Lehrannahme.';

export function isZirkPlasmaVolRelValid(zirk) {
  return Number.isFinite(zirk) && zirk >= ZIRK_PLASMA_VOL_REL_MIN && zirk <= ZIRK_PLASMA_VOL_REL_MAX;
}

/** @returns {null | { volumen_defizit_rel: number, renin_aktivitaet_rel: number, aldosteron_konzentration_rel: number, angiotensin_II_rel: number }} */
export function raasLehrmodellValues(zirkPlasmaVolRel) {
  if (!isZirkPlasmaVolRelValid(zirkPlasmaVolRel)) return null;
  const volumen_defizit_rel = Math.max(0, 1 - zirkPlasmaVolRel);
  const renin_aktivitaet_rel = 1 + (PRA_FAKTOR_ANKER - 1) * volumen_defizit_rel / PLASMA_VOL_REDUKTION_ANKER;
  const aldosteron_konzentration_rel = 1 + (ALDOSTERON_FAKTOR_ANKER - 1) * volumen_defizit_rel / PLASMA_VOL_REDUKTION_ANKER;
  const angiotensin_II_rel = renin_aktivitaet_rel;
  return { volumen_defizit_rel, renin_aktivitaet_rel, aldosteron_konzentration_rel, angiotensin_II_rel };
}

export function raasLehrmodellMetric(metricIndex, zirkPlasmaVolRel) {
  const values = raasLehrmodellValues(zirkPlasmaVolRel);
  if (!values) return Number.NaN;
  switch (metricIndex) {
    case 0: return values.renin_aktivitaet_rel;
    case 1: return values.aldosteron_konzentration_rel;
    case 2: return values.angiotensin_II_rel;
    case 3: return values.volumen_defizit_rel;
    default: return Number.NaN;
  }
}