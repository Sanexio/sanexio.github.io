/**
 * DHTVOR1 endokrinologie-volumenverlust — reine Bilanz osm/uosm → kg H₂O/d (modell.json).
 */
export {
  VOLUME_LOSS_WATER_BALANCE_LAB_ID,
  RENAL_OSME_EXCRETION_MOSM_PER_D,
} from './endokrinologie-volumenverlust-contract.js';

export const UOSM_MIN = 50;
export const UOSM_MAX = 1200;

/** wasser_kg_d = osm / uosm */
export function volumeLossWaterKgPerDay(uosm, osm = 600) {
  if (!Number.isFinite(uosm) || !Number.isFinite(osm) || osm <= 0) return Number.NaN;
  if (uosm < UOSM_MIN || uosm > UOSM_MAX) return Number.NaN;
  return osm / uosm;
}