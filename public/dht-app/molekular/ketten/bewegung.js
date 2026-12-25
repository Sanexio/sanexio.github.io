// Molekulare Rechenfunktionen: Muskel, Knochen und Nervensystem.
// Ein Lauf ist alleiniger Schreiber dieses Moduls. Schlüssel = id der Fachdatei
// dht-app/physiologie-<id>.json, Eingaben = messwerte, Rückgabe = ergebnisse.
export const bewegung = {
  skelettmuskelkontraktion: ({ pCa, half, hill }) => ({
    relativeForce: 100 / (1 + 10 ** (hill * (pCa - half))),
  }),
  'muskel-energie': ({ k, rest, depleted }) => ({
    initial: k * rest * depleted / 100,
  }),
  muskelfasertypen: ({ vSlow, aSlow, vFast, aFast }) => {
    const optimalSpeed = (maxSpeed, curvature) =>
      maxSpeed * (Math.sqrt(curvature * (1 + curvature)) - curvature);
    return { slow: optimalSpeed(vSlow, aSlow), fast: optimalSpeed(vFast, aFast) };
  },
  knochenumbau: ({ clockHour, mesor, amplitude, peakHour }) => ({
    ctx: mesor + amplitude * Math.cos(2 * Math.PI * (clockHour - peakHour) / 24),
  }),
  gehirn: ({ magnesium, voltage }) => ({
    conductance: 1 / (1 + magnesium / 3.57 * Math.exp(-0.062 * voltage)),
    halfVoltage: Math.log(magnesium / 3.57) / 0.062,
  }),
  knochenfestigkeit: ({ mineral }) => ({
    strength: 12 * (77 / 12) ** ((mineral - 0.3) / (46.5 - 0.3)),
  }),
  'gelenkmechanik-knie': ({ salt, fixedCharge, chargeFactor, temperature }) => {
    const charge = chargeFactor * fixedCharge;
    const concentrationSum = Math.hypot(charge, 2 * salt);
    const anions = (concentrationSum - charge) / 2;
    const ratio = charge / anions;
    const osmoticCoefficient = 1 - chargeFactor / 2 * ratio / (ratio + 2);
    return {
      pressure: 8.3145 * temperature * osmoticCoefficient * (concentrationSum - 2 * salt) / 1e6,
    };
  },
};
