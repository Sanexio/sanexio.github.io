const REFERENCE_BPM = 70;
const REFERENCE_PERIOD = 60 / REFERENCE_BPM;
const END_DIASTOLIC_VOLUME = 120;
const END_SYSTOLIC_VOLUME = 48;
const STROKE_VOLUME = END_DIASTOLIC_VOLUME - END_SYSTOLIC_VOLUME;
const ATRIAL_KICK_VOLUME = 0.2 * STROKE_VOLUME;
const ATRIAL_MINIMUM_VOLUME = 35;
const ATRIAL_MAXIMUM_VOLUME = 65;

const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
const smoothStep = (x) => x * x * (3 - 2 * x);
const earlyFilling = (x) => x * x * (6 - 8 * x + 3 * x * x);

// Wiggers-style teaching model parameterized by the HERZPUMPE1 acceptance targets.
// The intervals and chamber cavity volumes are schematic, not measured on the Twin.
// Cavity ejection fraction (120 to 48 mL) does not determine outer surface scaling.
export function cardiacTiming(bpm = REFERENCE_BPM) {
  bpm = clamp(Number.isFinite(bpm) ? bpm : REFERENCE_BPM, 40, 180);
  const period = 60 / bpm;
  const rateScale = Math.sqrt(period / REFERENCE_PERIOD);
  const pOnset = 0;
  const qrs = clamp(0.160 * rateScale, 0.120, 0.200);
  const atrialStart = 0.030 * rateScale;
  const referenceSystole = REFERENCE_PERIOD / 3;
  const referenceRelaxation = 0.080;

  // At high rates, shorten the ventricular intervals to preserve early filling.
  const ventricularScale = Math.min(
    rateScale,
    (period * 0.8 - qrs) / (referenceSystole + referenceRelaxation),
  );
  const avClose = qrs;
  const slOpen = avClose + 0.050 * ventricularScale;
  const slClose = avClose + referenceSystole * ventricularScale;
  const avOpen = slClose + referenceRelaxation * ventricularScale;
  const events = { pOnset, qrs, avClose, slOpen, slClose, avOpen, atrialStart };
  const fractions = [
    qrs / period,
    (slOpen - avClose) / period,
    (slClose - slOpen) / period,
    (avOpen - slClose) / period,
    (period - avOpen) / period,
  ];
  return { bpm, period, events, fractions };
}

// Phase begins at P onset. It wraps every beat, including for negative inputs.
export function sampleCardiacCycle(phase, bpm) {
  const timing = cardiacTiming(bpm);
  const { period, events } = timing;
  const { qrs, slOpen, slClose, avOpen, atrialStart } = events;
  const remainder = Number.isFinite(phase) ? phase % 1 : 0;
  const wrapped = remainder < 0 ? 1 + remainder : remainder;
  phase = wrapped === 1 ? 0 : wrapped || 0;
  const time = phase * period;
  // Compare in phase coordinates so callers can sample exact event boundaries.
  const av = Number(phase < qrs / period || phase >= avOpen / period);
  const sl = Number(phase >= slOpen / period && phase < slClose / period);
  let ventricularVolume;
  let atrialVolume;
  let atrial = 0;

  if (!av) {
    const ejected = smoothStep(clamp((time - slOpen) / (slClose - slOpen), 0, 1));
    ventricularVolume = END_DIASTOLIC_VOLUME - STROKE_VOLUME * ejected;
    const reservoirFill = smoothStep(clamp((time - qrs) / (avOpen - qrs), 0, 1));
    atrialVolume = ATRIAL_MINIMUM_VOLUME +
      (ATRIAL_MAXIMUM_VOLUME - ATRIAL_MINIMUM_VOLUME) * reservoirFill;
  } else if (phase >= atrialStart / period && phase < qrs / period) {
    const progress = clamp((time - atrialStart) / (qrs - atrialStart), 0, 1);
    const transferred = ATRIAL_KICK_VOLUME * smoothStep(progress);
    ventricularVolume = END_DIASTOLIC_VOLUME - ATRIAL_KICK_VOLUME + transferred;
    atrialVolume = ATRIAL_MINIMUM_VOLUME + ATRIAL_KICK_VOLUME - transferred;
    atrial = 4 * progress * (1 - progress);
  } else {
    // Passive AV flow continues through P onset, up to atrial contraction.
    const elapsed = time - avOpen + (time < atrialStart ? period : 0);
    const fill = earlyFilling(clamp(elapsed / (period - avOpen + atrialStart), 0, 1));
    ventricularVolume = END_SYSTOLIC_VOLUME + (STROKE_VOLUME - ATRIAL_KICK_VOLUME) * fill;
    atrialVolume = ATRIAL_MAXIMUM_VOLUME -
      (ATRIAL_MAXIMUM_VOLUME - ATRIAL_MINIMUM_VOLUME - ATRIAL_KICK_VOLUME) * fill;
  }

  // Distinct teaching chamber capacities with equal 72 mL stroke volumes balance the circuits.
  // Offsets do not claim independent anatomical cavity measurements.
  const volumes = { LA: atrialVolume, RA: atrialVolume + 5, LV: ventricularVolume, RV: ventricularVolume + 10 };
  const ventricular = (END_DIASTOLIC_VOLUME - ventricularVolume) / STROKE_VOLUME;
  const phaseName = time < atrialStart ? 'Sinusknoten / P' : time < qrs ? 'Vorhofkontraktion / AV-Überleitung' : time < slOpen ? 'Isovolumetrische Kontraktion / QRS' : time < slClose ? 'Austreibung' : time < avOpen ? 'Isovolumetrische Relaxation' : 'Kammerfüllung';
  return { ...timing, phase, time, volumes, av, sl, atrial, ventricular, phaseName };
}
