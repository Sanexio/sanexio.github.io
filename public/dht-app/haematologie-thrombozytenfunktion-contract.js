/**
 * DHTVOR1 haematologie-thrombozytenfunktion — Anzeigevertrag
 * Rechenkern platelet-target-renewal in twin-math; Grenzen gemäß modell.json.
 */
export const PLATELET_TARGET_RENEWAL_LAB_ID = 'platelet-target-renewal';

export function applyHaematologieThrombozytenfunktionContract(labs) {
  const lab = labs.find(item => item.id === PLATELET_TARGET_RENEWAL_LAB_ID);
  if (!lab) return;
  lab.figureMetric = 1;
  const [zeit, lebensdauer, gehemmt0, zahl] = lab.controls;
  if (zeit) {
    zeit.label = 'Zeit seit Beginn ungehemmten Plättchennachschubs';
    zeit.unit = 'd';
    zeit.min = 0;
    zeit.max = 10;
    zeit.step = 1;
    zeit.value = 0;
  }
  if (lebensdauer) {
    lebensdauer.label = 'Angenommene Plättchenlebensdauer';
    lebensdauer.unit = 'd';
    lebensdauer.min = 7;
    lebensdauer.max = 10;
    lebensdauer.step = 1;
    lebensdauer.value = 10;
  }
  if (gehemmt0) {
    gehemmt0.label = 'Anfänglicher Anteil mit gehemmtem Zielsystem';
    gehemmt0.unit = '%';
    gehemmt0.min = 0;
    gehemmt0.max = 100;
    gehemmt0.step = 5;
    gehemmt0.value = 100;
  }
  if (zahl) {
    zahl.label = 'Konstante Thrombozytenkonzentration';
    zahl.unit = 'G/L';
    zahl.min = 150;
    zahl.max = 400;
    zahl.step = 5;
    zahl.value = 250;
  }
  if (lab.metrics[0]) {
    lab.metrics[0].label = 'Anteil mit ungehemmtem Zielsystem';
    lab.metrics[0].unit = '%';
  }
  if (lab.metrics[1]) {
    lab.metrics[1].label = 'Konzentration mit ungehemmtem Zielsystem';
    lab.metrics[1].unit = 'G/L';
  }
  lab.notice =
    'Idealisierte Kohortenbilanz: neue Plättchen werden nicht erneut gehemmt. ' +
    'Ungehemmtes Zielsystem ist weder Gesamtfunktion noch Blutungsrisiko. Keine Dosier- oder Therapieempfehlung.';
}