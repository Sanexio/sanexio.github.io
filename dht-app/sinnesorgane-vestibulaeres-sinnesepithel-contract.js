/**
 * DHTVOR2 sinnesorgane-vestibulaeres-sinnesepithel — Anzeigevertrag
 * (Rechenkern otolith-signed-projection-transfer in twin-math; modell.json).
 */
export const OTOITH_PROJECTION_LAB_ID = 'otolith-signed-projection-transfer';

export function applySinnesorganeVestibulaeresSinnesepithelContract(labs) {
  const lab = labs.find(item => item.id === OTOITH_PROJECTION_LAB_ID);
  if (!lab) return;
  lab.title = 'Maculare gravito-inertiale Projektion';
  lab.figureMetric = 2;
  const [thetaCtrl, aCtrl, intactCtrl] = lab.controls;
  if (thetaCtrl) {
    thetaCtrl.label = 'Kopfneigung θ';
    thetaCtrl.unit = '°';
    thetaCtrl.min = -90;
    thetaCtrl.max = 90;
    thetaCtrl.step = 1;
    thetaCtrl.value = 0;
    delete thetaCtrl.choices;
  }
  if (aCtrl) {
    aCtrl.label = 'Kopf-Beschleunigung entlang der Achse';
    aCtrl.unit = 'm/s²';
    aCtrl.min = -9.80665;
    aCtrl.max = 9.80665;
    aCtrl.step = 0.00005;
    aCtrl.value = 0;
  }
  if (intactCtrl) {
    intactCtrl.label = 'Periphere Übertragung';
    intactCtrl.unit = '';
    intactCtrl.min = 0;
    intactCtrl.max = 1;
    intactCtrl.step = 1;
    intactCtrl.value = 1;
    intactCtrl.choices = ['Ausgefallen', 'Intakt'];
  }
  if (lab.metrics[0]) {
    lab.metrics[0].label = 'Gravito-inertiale Reizkomponente';
    lab.metrics[0].unit = 'm/s²';
    lab.metrics[0].digits = 6;
  }
  if (lab.metrics[1]) {
    lab.metrics[1].label = 'Schwerkraftanteil auf der Achse';
    lab.metrics[1].unit = 'm/s²';
    lab.metrics[1].digits = 6;
  }
  if (lab.metrics[2]) {
    lab.metrics[2].label = 'Normierter Übertragungsindex';
    lab.metrics[2].unit = '';
    lab.metrics[2].digits = 6;
  }
  lab.notice =
    'Didaktischer Maculareiz (g = 9,80665 m/s² fest). Kein klinischer Grenzwert, keine Diagnose. ' +
    'Lehrgrenzen: θ −90…90°, a_head ±9,80665 m/s², intakt binär 0/1.';
}
