/**
 * DHTVOR3 atmung-regionale-ventilation-perfusion — Anzeige- und Navigationsvertrag
 * (V/Q-Rechenkern in twin-math; nur Metadaten und Lesefelder).
 */
export function applyAtmungRegionalVqContract(labs, learning) {
  const lab = labs.find(item => item.id === 'regional-ventilation-perfusion');
  if (lab) {
    lab.title = 'Regionale Ventilation/Perfusion';
    lab.figureMetric = 3;
    const [vSp, vMi, qSp, qMi] = lab.controls;
    vSp.label = 'Ventilationsanteil Spitze';
    vMi.label = 'Ventilationsanteil Mitte';
    qSp.label = 'Perfusionsanteil Spitze';
    qMi.label = 'Perfusionsanteil Mitte';
    lab.metrics[0].label = 'V/Q Spitze';
    lab.metrics[1].label = 'V/Q Mitte';
    lab.metrics[2].label = 'V/Q Basis';
    lab.metrics[3].label = 'V/Q gesamt';
    for (const metric of lab.metrics) metric.unit = '';
  }
}