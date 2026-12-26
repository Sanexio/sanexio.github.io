/**
 * DHTVOR4 01-verdauung-sekretorische-diarrhoe — Anzeige- und Navigationsvertrag
 * (ORS-Rezepturbilanz in twin-math; nur Metadaten und Lesefelder).
 */
export function applyVerdauungOrsRezepturContract(labs) {
  const lab = labs.find(item => item.id === 'oral-rehydration-solute-balance');
  if (!lab) return;
  lab.figureMetric = 0;
  const [factor, volume] = lab.controls;
  factor.label = 'Konzentrationsfaktor';
  volume.label = 'Ansatzvolumen';
  lab.metrics[0].label = 'Ideale Osmolarität';
  lab.metrics[1].label = 'Natriummenge im Ansatz';
  lab.metrics[2].label = 'Glukosemenge im Ansatz';
  lab.metrics[3].label = 'Formale Ladungssumme im Ansatz';
  lab.notice = 'Lehrgrenzen: Konzentrationsfaktor und Ansatzvolumen jeweils 0,5 bis 2 (didaktische Rechenvarianten, keine klinische Rezepturspanne). '
    + 'Kein kinetisches Resorptionsmodell — angesetzte Menge ist nicht resorbierte Menge. '
    + 'Osmolarität ideal gerechnet (Teilchensumme), nicht gemessene Osmolalität.';
}