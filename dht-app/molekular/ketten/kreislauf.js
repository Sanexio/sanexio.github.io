// Effektiver systemischer Widerstand bei konstanter Viskosität und Gefäßlänge.
export function gefaessfluss({ map, rap, resistance, radiusRatio }) {
  const effectiveResistance = resistance / radiusRatio ** 4;
  return { flow: 80 * (map - rap) / effectiveResistance };
}

// Diastolische Entladung nach Klappenschluss bei vernachlässigtem Abstromdruck.
export function pulswelle({ initialPressure, elapsed, timeConstant }) {
  return { endPressure: initialPressure * Math.exp(-elapsed / timeConstant) };
}
