import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import model from './stoffmodell.json' with { type: 'json' };

const base = '06def79cb7bf3dc9e8c14852772c088a03f2a01e';
const cwd = new URL('../../', import.meta.url);
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });
git('merge-base', '--is-ancestor', base, 'HEAD');
const original = JSON.parse(git('show', `${base}:dht-app/stoffmodell/stoffmodell.json`));
const groups = data => data.zellbezug.rechengruppen;
const names = data => Object.entries(groups(data)).flatMap(([group, rows]) =>
  rows.map(row => [group, row.groesse]));
assert.deepEqual(names(model), names(original));
const values = data => Object.entries(data.parameters).map(([id, row]) => [id, row.value, row.unit]);
assert.deepEqual(values(model), values(original));

const count = data => Object.values(groups(data)).flat().filter(row => row.zellen.length).length;
const catalog = new Map();
for (const [group, rows] of Object.entries(groups(model))) {
  for (const [index, row] of rows.entries()) {
    const name = `${group} · ${row.groesse}`;
    const before = groups(original)[group][index];
    assert.ok(row.bezug?.trim(), `${name}: Begründung fehlt`);
    if (before.zellen.length || row.humanEvidence) {
      assert.ok(row.zellen.length, `${name}: Zellbezug fehlt`);
    }
    if (!row.zellen.length) {
      assert.ok(['zellpaket_fehlt', 'keine_einzelne_leitzelle'].includes(row.status), name);
    }
    if (row.status === 'zellpaket_fehlt') assert.ok(row.fehlendeZelle?.trim(), name);
    if (!before.zellen.length && row.zellen.length) {
      const source = model.sources[row.humanEvidence];
      assert.ok(source?.species === 'Mensch' && /\b\d{4}\b/.test(source.work)
        && /^https:\/\//.test(source.url) && source.locator?.trim(), `${name}: Humanbeleg fehlt`);
    }
    for (const ref of row.zellen) {
      if (!catalog.has(ref.paket)) {
        const packageUrl = new URL(`../molekular/${ref.paket}.json`, import.meta.url);
        catalog.set(ref.paket, JSON.parse(readFileSync(packageUrl, 'utf8')));
      }
      const pkg = catalog.get(ref.paket);
      const cell = pkg.zelltypen.find(candidate => candidate.id === ref.zelle);
      assert.ok(cell, `${name}: ${ref.paket}/${ref.zelle} fehlt`);
      for (const gene of ref.genkennungen) {
        assert.ok(cell.molekuel_ids.includes(gene) &&
          pkg.molekuele.some(molecule => molecule.id === gene && molecule.hgnc_symbol),
        `${name}: Gen ${gene} fehlt`);
      }
    }
  }
}
console.log(`${count(original)} → ${count(model)} von ${names(model).length} mit Zellbezug. ${Object.keys(model.parameters).length} Parameter.`);
