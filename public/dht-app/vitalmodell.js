import restingHeart from './physiologie-herzzeitvolumen.json' with { type: 'json' };

const resting = Object.fromEntries(restingHeart.messwerte.map(row => [row.id, row.normalwert]));
export const restMap = resting.map;
export const restingCardiacOutput = resting.hr * (resting.edv - resting.esv) / 1000;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const valid = (value, range, fallback) => Number.isFinite(value) ? clamp(value, ...range) : fallback;
const blend = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

export function phase(seconds, perMinute, offset = 0) {
  if (!Number.isFinite(seconds) || !Number.isFinite(perMinute) || perMinute <= 0 || !Number.isFinite(offset)) return 0;
  const cycles = seconds * perMinute / 60 + offset;
  if (Math.abs(cycles - Math.round(cycles)) < 1e-12) return 0;
  return Number.isFinite(cycles) ? cycles - Math.floor(cycles) : 0;
}

function integrateGut(elapsed, startPulse, endPulse, targetPulse, tau, activity) {
  const { restHeartRate, loadHeartRate, atRest, atLoad } = activity;
  const range = loadHeartRate - restHeartRate;
  const target = (targetPulse - restHeartRate) / range;
  const difference = (startPulse - targetPulse) / range;
  const breaks = [{ time: 0, pulse: startPulse }, { time: elapsed, pulse: endPulse }];
  for (const threshold of [restHeartRate, loadHeartRate]) {
    if (threshold > Math.min(startPulse, endPulse) && threshold < Math.max(startPulse, endPulse)) {
      const time = -tau * Math.log1p((threshold - startPulse) / (startPulse - targetPulse));
      breaks.push({ time, pulse: threshold });
    }
  }
  breaks.sort((a, b) => a.time - b.time);

  let integratedActivity = 0;
  for (let i = 1; i < breaks.length; i++) {
    const start = breaks[i - 1];
    const end = breaks[i];
    const duration = end.time - start.time;
    if (Math.min(start.pulse, end.pulse) >= loadHeartRate) {
      integratedActivity += duration;
    } else if (Math.max(start.pulse, end.pulse) > restHeartRate) {
      // Expand smoothstep(target + delta * exp(-t / tau)) and integrate each exponential.
      const delta = difference * Math.exp(-start.time / tau);
      const integral = order => -tau / order * Math.expm1(-order * duration / tau);
      integratedActivity += target * target * (3 - 2 * target) * duration;
      integratedActivity += 6 * target * (1 - target) * delta * integral(1);
      integratedActivity += 3 * (1 - 2 * target) * delta ** 2 * integral(2);
      integratedActivity -= 2 * delta ** 3 * integral(3);
    }
  }
  return atRest * elapsed + (atLoad - atRest) * integratedActivity;
}

export function vitalClock(settings) {
  const { defaults, limits, breathing, cardiac, digestion, smoothingSeconds } = settings;
  let heartRate, respiratoryRate, depth, gut, seconds, heartCycles, breaths, gutSeconds;
  function reset() {
    ({ heartRate, respiratoryRate } = defaults);
    depth = breathing.depthAtRest;
    gut = digestion.coupling.atRest;
    seconds = heartCycles = breaths = gutSeconds = 0;
  }
  reset();

  function advance(dt, targetPulse, targetBreath) {
    const elapsed = Number.isFinite(dt) ? Math.max(dt, 0) : 0;
    const alpha = -Math.expm1(-elapsed / smoothingSeconds);
    const pulse = valid(targetPulse, limits.heartRate, heartRate);
    const breath = valid(targetBreath, limits.respiratoryRate, respiratoryRate);
    // Integrate the smoothed rates over the frame, using the same exponential as the rate update.
    const integratedSmoothing = smoothingSeconds * alpha;
    heartCycles += (pulse * elapsed + (heartRate - pulse) * integratedSmoothing) / 60;
    breaths += (breath * elapsed + (respiratoryRate - breath) * integratedSmoothing) / 60;
    const previousHeartRate = heartRate;
    heartRate += alpha * (pulse - heartRate);
    respiratoryRate += alpha * (breath - respiratoryRate);
    const activity = digestion.coupling;
    depth = breathing.depthAtRest + blend((respiratoryRate - breathing.restRate) / (breathing.loadRate - breathing.restRate)) *
      (breathing.depthAtLoad - breathing.depthAtRest);
    gut = clamp(activity.atRest + blend((heartRate - activity.restHeartRate) / (activity.loadHeartRate - activity.restHeartRate)) *
      (activity.atLoad - activity.atRest), activity.min, activity.max);
    seconds += elapsed;
    gutSeconds += integrateGut(elapsed, previousHeartRate, heartRate, pulse, smoothingSeconds, activity);
    return {
      seconds, heartRate, respiratoryRate, depth, gut, gutSeconds,
      heartPhase: phase(0, 60, heartCycles),
      breathPhase: phase(0, 60, breaths),
      flowTime: heartCycles * 60 / cardiac.referenceHeartRate,
      output: Math.min(heartRate, cardiac.fillingLimitHeartRate) * restingCardiacOutput / resting.hr,
    };
  }
  return { advance, reset };
}

export function cardiacFrame(rows, bpm, p) {
  const index = clamp((bpm - rows[0].bpm) / (rows[1].bpm - rows[0].bpm), 0, rows.length - 1);
  const a = rows[Math.floor(index)];
  const b = rows[Math.ceil(index)];
  const t = index - Math.floor(index);
  function at(row) {
    let lo = 0, hi = row.samples.length - 1;
    while (hi - lo > 1) {
      const i = (hi + lo) >> 1;
      if (row.samples[i][0] <= p) lo = i;
      else hi = i;
    }
    const a = row.samples[lo], b = row.samples[hi];
    const weight = (p - a[0]) / (b[0] - a[0]);
    return a.slice(1).map((value, i) => value + (b[i + 1] - value) * weight);
  }
  const lo = at(a), hi = at(b);
  const values = lo.map((value, i) => value + (hi[i] - value) * t);
  const events = a.events.map((value, i) => value + (b.events[i] - value) * t);
  const period = 60 / bpm;
  const elapsed = p * period;
  const [atrialStart, qrs, open, close, av] = events;
  const atrialOpen = elapsed < qrs || elapsed >= av;
  const semilunarOpen = elapsed >= open && elapsed < close;
  const volumeSamples = values.slice(2);
  return {
    bpm, phase: p, period,
    events: { atrialStart, qrs, avClose: qrs, slOpen: open, slClose: close, avOpen: av },
    av: Number(atrialOpen),
    sl: Number(semilunarOpen),
    ventricular: values[1],
    teachingVolumes: Object.fromEntries(['LA', 'RA', 'LV', 'RV'].map((id, i) => [id, volumeSamples[i]])),
    force: values[1],
    volumes: values.slice(2),
    atrialOpen: elapsed < qrs || elapsed >= av,
    semilunarOpen: elapsed >= open && elapsed < close,
    label: elapsed < qrs || elapsed >= av ? 'Füllung' : elapsed < open ? 'Anspannung' : elapsed < close ? 'Auswurf' : 'Entspannung',
  };
}
