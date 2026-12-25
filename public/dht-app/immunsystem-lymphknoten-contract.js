/**
 * DHTVOR1 immunsystem-lymphknoten — Anzeige- und Grenzvertrag
 * (Rechenkern lymph-node-marker-flux in twin-math; Metadaten gemäß modell.json).
 */
export const LYMPH_NODE_MARKER_FLUX_LAB_ID = 'lymph-node-marker-flux';

export function applyImmunsystemLymphknotenContract(labs) {
  const lab = labs.find(item => item.id === LYMPH_NODE_MARKER_FLUX_LAB_ID);
  if (!lab) return;
  lab.title = 'Lymphknoten · Marker-Stoffstrom';
  lab.figureMetric = 0;
  const [qOut, qIn, cIn, cOut] = lab.controls;
  if (qOut) {
    qOut.label = 'Summe efferenter Volumenströme';
    qOut.min = 0;
    qOut.max = 10;
    qOut.step = 0.1;
    qOut.value = 1;
  }
  if (qIn) {
    qIn.label = 'Summe afferenter Volumenströme';
    qIn.min = 0.1;
    qIn.max = 10;
    qIn.step = 0.1;
    qIn.value = 1;
  }
  if (cIn) {
    cIn.label = 'Konzentration des zugeführten Markers';
    cIn.min = 0.1;
    cIn.max = 10;
    cIn.step = 0.1;
    cIn.value = 1;
  }
  if (cOut) {
    cOut.label = 'Konzentration desselben Markers im Abfluss';
    cOut.min = 0;
    cOut.max = 10;
    cOut.step = 0.1;
    cOut.value = 0.5;
  }
  if (lab.metrics[0]) lab.metrics[0].label = 'Scheinbare Rückhaltefraktion';
  if (lab.metrics[1]) lab.metrics[1].label = 'Zugeführter Marker-Stoffstrom';
  if (lab.metrics[2]) lab.metrics[2].label = 'Abgeführter Marker-Stoffstrom';
  if (lab.metrics[3]) lab.metrics[3].label = 'Flüssigkeitsdifferenz';
  lab.notice = 'Alle Eingaben sind experimentelle Lehrbedingungen, keine biologischen Normalwerte. Scheinbare Rückhaltung identifiziert weder Antigenbindung noch Zellverkehr.';
}
