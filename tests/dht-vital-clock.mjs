import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { phase, vitalClock } from '../public/dht-app/vitalmodell.js';

const settings = JSON.parse(await readFile(new URL('../public/dht-app/vitalkopplung.json', import.meta.url)));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-12, `${actual} ≠ ${expected}`);

const { digestion } = settings;
for (const [initialPulse, pulse] of [[60, 60], [60, 120], [60, 150], [60, 220], [30, 150], [220, 30]]) {
  for (const breath of [settings.defaults.respiratoryRate, 24, 30]) {
    let reference;
    for (const steps of [60, 10, 5, 2]) {
      const clock = vitalClock(settings);
      const initial = clock.advance(initialPulse === 60 ? 0 : 6, initialPulse, breath);
      let frame;
      for (let step = 0; step < steps; step++) frame = clock.advance(1 / steps, pulse, breath);
      close(frame.seconds - initial.seconds, 1);
      reference ??= frame;
      close(frame.heartPhase, reference.heartPhase);
      close(frame.breathPhase, reference.breathPhase);
      close(frame.flowTime, reference.flowTime);
      close(frame.gutSeconds, reference.gutSeconds);
      close(phase(frame.gutSeconds, digestion.stomachPerMinute), phase(reference.gutSeconds, digestion.stomachPerMinute));
    }
  }
}

const { atRest, atLoad, loadHeartRate } = digestion.coupling;
const tau = settings.smoothingSeconds;
// For a rest-to-load step, smoothstep(1 - exp(-t / tau)) = 1 - 3 exp(-2t / tau) + 2 exp(-3t / tau).
const integratedActivity = 1 + 3 * tau / 2 * Math.expm1(-2 / tau) - 2 * tau / 3 * Math.expm1(-3 / tau);
close(vitalClock(settings).advance(1, loadHeartRate, 30).gutSeconds, atRest + (atLoad - atRest) * integratedActivity);

const longFrame = vitalClock(settings).advance(180, loadHeartRate, 30);
// After 90 smoothing time constants the remaining exponentials are negligible.
close(longFrame.gutSeconds, atRest * 180 + (atLoad - atRest) * (180 - 5 * tau / 6));
console.log('Modelluhr: identische Herz-, Atem- und Verdauungsphase nach 1 s bei 60, 10, 5 und 2 Schritten/s.');
