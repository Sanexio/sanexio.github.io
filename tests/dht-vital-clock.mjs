import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { vitalClock } from '../public/dht-app/vitalmodell.js';

const settings = JSON.parse(await readFile(new URL('../public/dht-app/vitalkopplung.json', import.meta.url)));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-12, `${actual} ≠ ${expected}`);

for (const pulse of [settings.defaults.heartRate, 120]) {
  for (const breath of [settings.defaults.respiratoryRate, 24]) {
    let reference;
    for (const steps of [60, 10, 5, 2]) {
      const clock = vitalClock(settings);
      let frame;
      for (let step = 0; step < steps; step++) frame = clock.advance(1 / steps, pulse, breath);
      close(frame.seconds, 1);
      reference ??= frame;
      close(frame.heartPhase, reference.heartPhase);
      close(frame.breathPhase, reference.breathPhase);
      close(frame.flowTime, reference.flowTime);
    }
  }
}
console.log('Modelluhr: identische Herz- und Atemphase nach 1 s bei 60, 10, 5 und 2 Schritten/s.');
