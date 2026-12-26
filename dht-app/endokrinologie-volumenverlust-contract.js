/**
 * DHTVOR1 endokrinologie-volumenverlust — Anzeige- und Navigationsvertrag
 * (renale Osmol-/Wasserbilanz in twin-math; nur Metadaten und Lesefelder).
 */
export const VOLUME_LOSS_WATER_BALANCE_LAB_ID = 'volume-loss-osmole-water-balance';

/** Publiziertes Bilanzbeispiel, bewusst fixiert (modell.json · osm). */
export const RENAL_OSME_EXCRETION_MOSM_PER_D = 600;

export function applyEndokrinologieVolumenverlustContract(labs) {
  const lab = labs.find(item => item.id === VOLUME_LOSS_WATER_BALANCE_LAB_ID);
  if (!lab) return;
  lab.figureMetric = 0;
  const [uosm] = lab.controls;
  if (uosm) {
    uosm.label = 'Mittlere Urinosmolalität';
    uosm.unit = 'mOsm/kg H₂O';
  }
  if (lab.metrics[0]) {
    lab.metrics[0].label = 'Renal ausgeschiedenes Wasser';
    lab.metrics[0].unit = 'kg H₂O/d';
    lab.metrics[0].digits = 2;
  }
  lab.notice = 'Renale Osmolausscheidung im Rechenkern fixiert bei 600 mOsm/d (publiziertes Bilanzbeispiel). '
    + 'Stationäre Bilanz, kein integriertes Hormonmodell — es werden keine ADH-, Renin- oder Aldosteronkonzentrationen abgeleitet. '
    + 'Qualitativ: Volumenverlust → Barorezeptorentlastung, sympathische und RAAS-Antwort (Renin–Angiotensin–Aldosteron); '
    + 'ADH (Vasopressin) erhöht über V₂/AQP2 die Wasserpermeabilität des Sammelrohrs — bei gleichbleibendem Osmolanfall steigt die Urinosmolalität und sinkt die obligate Wasserausscheidung.';
}