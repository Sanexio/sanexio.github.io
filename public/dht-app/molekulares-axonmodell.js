// Humanes Ranvier-Knotenmodell nach Reid, Kapitel 7, Tabelle 1 und
// Gleichungen 3–9, 25–28, 34–37 und 44–49. Integration mit Runge–Kutta 4.
const expRate = (offset, scale) => offset === 0 ? scale : offset / -Math.expm1(-offset / scale);
const gasConstant = 8.31446261815324; // J/(mol·K), NIST CODATA
const faraday = 96485.33212331002; // C/mol, NIST CODATA

function gateRates(voltage, temperature) {
  const activation = 2.2 ** ((temperature - 20) / 10);
  const inactivation = 2.9 ** ((temperature - 20) / 10);
  return [
    [activation * 1.86 * expRate(voltage + 18.4, 10.3),
      activation * 0.086 * expRate(-voltage - 22.7, 9.16)],
    [inactivation * 0.0336 * expRate(-voltage - 111, 11),
      inactivation * 2.30 / (1 + Math.exp((-28.8 - voltage) / 13.4))],
    [activation * 0.00798 * expRate(voltage + 93.2, 1.10),
      activation * 0.0142 * expRate(-voltage - 76, 10.5)],
    [activation * 0.00122 * expRate(voltage + 12.5, 23.6),
      activation * 0.000739 * expRate(-voltage - 80.1, 21.8)],
  ];
}

const advance = (state, derivative, time) => state.map((value, i) => value + time * derivative[i]);

export function simulateAxon({
  pNa, naOut, naIn, kOut, kIn, gFast, gSlow, gLeak, capacitance, eLeak,
  holdingVoltage, releaseVoltage, temperature, duration,
}, maxStep = 0.001) {
  const thermalVolts = gasConstant * (temperature + 273.15) / faraday;
  const eK = 1000 * thermalVolts * Math.log(kOut / kIn);
  // cm³/s → m³/s and A → pA. mmol/L equals mol/m³.
  const sodiumScale = 1e6 * pNa * faraday;
  function derivative(state) {
    const [v, m, h, n, s] = state;
    const x = v / (1000 * thermalVolts);
    const iNa = -sodiumScale * m ** 3 * h * expRate(-x, 1) * (naOut - naIn * Math.exp(x));
    const iK = (gFast * n ** 4 + gSlow * s) * (v - eK);
    const iLeak = gLeak * (v - eLeak);
    const voltageRate = -(iNa + iK + iLeak) / capacitance;
    const gates = gateRates(v, temperature).map(([alpha, beta], i) => {
      const open = state[i + 1];
      return alpha * (1 - open) - beta * open;
    });
    return [voltageRate, ...gates];
  }

  const equilibrium = gateRates(holdingVoltage, temperature).map(([alpha, beta]) => alpha / (alpha + beta));
  let state = [releaseVoltage, ...equilibrium];
  const steps = Math.ceil(duration / maxStep);
  const step = duration / steps;
  const voltage = [releaseVoltage];
  let peak = releaseVoltage;
  for (let i = 0; i < steps; i++) {
    const first = derivative(state);
    const second = derivative(advance(state, first, step / 2));
    const third = derivative(advance(state, second, step / 2));
    const fourth = derivative(advance(state, third, step));
    state = state.map((value, j) => value + step *
      (first[j] + 2 * second[j] + 2 * third[j] + fourth[j]) / 6);
    voltage.push(state[0]);
    peak = Math.max(peak, state[0]);
  }
  return { peak, amplitude: peak - holdingVoltage, zeitkurve: { voltage, step } };
}
