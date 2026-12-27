import assert from 'node:assert/strict';
import model from './stoffmodell.json' with { type: 'json' };
import { stoffHerkunft } from './stoff-herkunft.js';

const entries = stoffHerkunft();
assert.ok(entries.length > 0, 'Herkunftsangaben fehlen');
for (const entry of entries) {
  assert.ok(entry.label && entry.detail && entry.scope, 'Herkunftsangabe unvollständig');
}

if (process.argv.includes('--gegenprobe')) {
  const copy = structuredClone(model);
  const study = copy.reflexEvidence.animal[0];
  delete study.species;
  try {
    stoffHerkunft(copy);
  } catch (error) {
    if (!error.message.startsWith(study.label + ':')) throw error;
    console.error(error.message);
    process.exit(1);
  }
  throw new Error('Gegenprobe unerwartet grün');
}

console.log(`${entries.length} Stoffmodell-Herkunftsangaben geprüft.`);
