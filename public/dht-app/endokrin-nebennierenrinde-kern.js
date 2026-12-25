export const CORTISOL_RHYTHM_ID = 'endokrin-nebennierenrinde-cortisol';
export const CORTISOL_CONTROLS = [
  { label: 'Uhrzeit', unit: 'h ab Mitternacht', min: 0, max: 24, step: 1 / 60, value: 8 + 32 / 60 },
  { label: 'Zeit des Morgenmaximums', unit: 'h ab Mitternacht', min: 7 + 59 / 60, max: 9 + 5 / 60, step: 1 / 60, value: 8 + 32 / 60 },
  { label: 'Morgenmaximum', unit: 'µg/dL', min: 11.7, max: 20.6, step: 0.1, value: 15.5 },
  { label: 'Nachtminimum', unit: 'µg/dL', min: 1.5, max: 2.5, step: 0.01, value: 1.75 },
];

export function cortisolRhythm(inputs) {
  if (!CORTISOL_CONTROLS.every(({ min, max }, index) => {
    const value = inputs[index];
    return Number.isFinite(value) && value >= min && value <= max;
  })) return Number.NaN;

  const [time, peakHour, peak, nadir] = inputs;
  const nadirHour = 0.3;
  const mesor = 5.2;
  const noon = mesor + (peak - mesor) * 0.4174757281553398;
  const t = (time - nadirHour + 24) % 24;
  const anchors = [
    [0, nadir],
    [5 + 31 / 60 - nadirHour, mesor],
    [peakHour - nadirHour, peak],
    [12 - nadirHour, noon],
    [19 + 43 / 60 - nadirHour, mesor],
    [24, nadir],
  ];

  // The model's clamped cubic terms are zero before their segment
  // and contribute the full anchor difference after it.
  return anchors.slice(1).reduce((cortisol, [end, target], index) => {
    const [start, initial] = anchors[index];
    const u = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return cortisol + (target - initial) * u ** 2 * (3 - 2 * u);
  }, nadir);
}
