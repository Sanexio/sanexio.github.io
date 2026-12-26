import { PTH_CALCIUM, PTH_CALIBRATIONS, PTH_LAB_ID, pthCalibratedPercent } from './endokrin-nebenschilddruese-kern.js';

export function applyEndokrinNebenschilddrueseContract(labs) {
  if (labs.some(lab => lab.id === PTH_LAB_ID)) return;

  labs.push({
    id: PTH_LAB_ID,
    jsEvaluate: true,
    panelOnly: true,
    organTerms: ['nebenschilddrüse', 'epithelkörperchen', 'parathyreoidea', 'parathormon', 'pth', 'calcium'],
    title: 'Nebenschilddrüse · Calcium und Parathormon',
    focus: 'Nebenschilddrüse',
    group: 'Physiologie',
    note: 'Sinkendes ionisiertes Calcium schwächt die Aktivierung des Calcium-Sensing-Rezeptors. '
      + 'Die Hauptzellen setzen mehr Parathormon (PTH) frei.',
    notice: 'Die fallenden logistischen Lehrkurven zeigen die akute PTH-Freisetzung als Anteil des jeweiligen Gruppenmaximums. '
      + 'Am Calcium-Sollwert liegt die Antwort mittig zwischen den Plateaus.',
    sources: [
      'https://www.medschool.lsuhsc.edu/physiology/docs/PTH2.pdf#page=4',
      'https://www.ncbi.nlm.nih.gov/books/NBK279129/',
    ],
    controls: [PTH_CALCIUM],
    metrics: PTH_CALIBRATIONS.map(({ label }) => ({ label, unit: '% PTHmax', digits: 2 })),
    figureMetric: 0,
    figureRange: [0, 100],
    chart: true,
    chartYLabel: 'Relative PTH-Freisetzung',
    chartYRange: [0, 100],
    chartMarker: index => PTH_CALIBRATIONS[index].midpoint,
    chartNote: 'W67 · Sollwert 1,15 mmol/L, unteres Plateau 8 %, Steilheitsbetrag 475 Prozentpunkte/(mmol/L). '
      + 'W97 · Sollwert 1,33 mmol/L, unteres Plateau 21 %, Steilheitsbetrag 298 Prozentpunkte/(mmol/L). '
      + 'Gestrichelt · Sollwert der gewählten Kurve.',
    computeMetric: (index, [calcium]) => pthCalibratedPercent(calcium, index),
    resolveInvalidHint: (_inputs, values) => Number.isFinite(values[0]) ? null : 'außerhalb des belegten Bereichs',
  });
}
