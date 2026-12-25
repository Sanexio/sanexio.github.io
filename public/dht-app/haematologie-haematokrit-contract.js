/**
 * DHTVOR1 haematologie-haematokrit — Anzeige- und Navigationsvertrag
 * (Hämatokrit-Rechenkern in twin-math; Metadaten und Lesefelder gemäß modell.json).
 */
export const HEMATOKRIT_PLASMA_LAB_ID = 'hematocrit-plasma-cell-volume';

export function applyHaematologieHaematokritContract(labs) {
  const lab = labs.find(item => item.id === HEMATOKRIT_PLASMA_LAB_ID);
  if (!lab) return;
  lab.title = 'Hämatokrit';
  lab.figureMetric = 0;
  const [deltaPlasma, eryLoss] = lab.controls;
  if (deltaPlasma) {
    deltaPlasma.label = 'Änderung des intravasalen Plasmavolumens';
    deltaPlasma.min = -1;
    deltaPlasma.max = 1;
    deltaPlasma.step = 0.05;
    deltaPlasma.value = 0;
  }
  if (eryLoss) {
    eryLoss.label = 'Entferntes Erythrozytenvolumen';
    eryLoss.min = 0;
    eryLoss.max = 1;
    eryLoss.step = 0.05;
    eryLoss.value = 0;
  }
  lab.notice = 'Intravasale Nettobilanz ist keine Infusionsdosis. Der venöse Laborhämatokrit ist kein exakter Ganzkörperwert.';
}