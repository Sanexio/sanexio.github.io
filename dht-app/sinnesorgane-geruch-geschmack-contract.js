/**
 * DHTVOR2 sinnesorgane-geruch-geschmack — Anzeigevertrag
 * (Rechenkerne olfactory-liquid-threshold-dilution und taste-strip-concentration-and-score in twin-math).
 */
export const OLFACTORY_DILUTION_LAB_ID = 'olfactory-liquid-threshold-dilution';
export const TASTE_STRIP_LAB_ID = 'taste-strip-concentration-and-score';

export function applySinnesorganeGeruchGeschmackContract(labs) {
  const odor = labs.find(item => item.id === OLFACTORY_DILUTION_LAB_ID);
  if (odor) {
    odor.title = 'Definierte Reizreihen und protokollgebundene Testklassifikation';
    odor.figureMetric = 0;
    const [stepCtrl] = odor.controls;
    if (stepCtrl) {
      stepCtrl.label = 'Riech-Stufe (Butanol-Reihe)';
      stepCtrl.unit = 'Stufe';
      stepCtrl.min = 1;
      stepCtrl.max = 16;
      stepCtrl.step = 1;
      stepCtrl.value = 1;
    }
    if (odor.metrics[0]) {
      odor.metrics[0].label = 'Nominale Flüssigkonzentration';
      odor.metrics[0].unit = '% v/v';
      odor.metrics[0].digits = 5;
    }
    if (odor.metrics[1]) {
      odor.metrics[1].label = 'Nominale Flüssigkonzentration';
      odor.metrics[1].unit = 'ppm v/v';
      odor.metrics[1].digits = 2;
    }
    odor.notice =
      'Geometrische 1:2-Verdünnung ab 4 % v/v Butanol in wässriger Phase (Stufen 1–16). ' +
      'Flüssigkeits-ppm, keine Luftphase. Keine Expositionsanleitung, keine Diagnose.';
  }

  const taste = labs.find(item => item.id === TASTE_STRIP_LAB_ID);
  if (taste) {
    taste.figureMetric = 0;
    const [tasteStep, scoreCtrl] = taste.controls;
    if (tasteStep) {
      tasteStep.label = 'Saccharose-Herstellungsstufe';
      tasteStep.unit = 'Stufe';
      tasteStep.min = 1;
      tasteStep.max = 4;
      tasteStep.step = 1;
      tasteStep.value = 1;
    }
    if (scoreCtrl) {
      scoreCtrl.label = 'Taste-Strip-Gesamtscore';
      scoreCtrl.unit = 'Punkte';
      scoreCtrl.min = 0;
      scoreCtrl.max = 16;
      scoreCtrl.step = 1;
      scoreCtrl.value = 16;
    }
    if (taste.metrics[0]) {
      taste.metrics[0].label = 'Saccharose (Herstellungslösung)';
      taste.metrics[0].unit = 'g/L';
      taste.metrics[0].digits = 0;
    }
    if (taste.metrics[1]) {
      taste.metrics[1].label = 'Testscore';
      taste.metrics[1].unit = 'Punkte';
      taste.metrics[1].digits = 0;
    }
    if (taste.metrics[2]) {
      taste.metrics[2].label = 'Testwert unter Referenzbereich';
      taste.metrics[2].unit = '';
      taste.metrics[2].digits = 0;
    }
    taste.notice =
      'Saccharosereihe 0,4–0,05 g/mL und unabhängiger 16-Punkte-Identifikationsscore. ' +
      'Score unter Referenzbereich wird als Testwert unter Referenzbereich gekennzeichnet; keine Diagnosebezeichnung.';
  }
}