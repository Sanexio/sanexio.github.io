import { Group } from '../../dht-test/avatar/vendor/three.module.js';

// Die IDs entsprechen nodes[].extras.id in netze/organ.glb und male[].web im
// strukturkatalog.json. Die Nieren besitzen eigene HRA-Netze ohne TA2-Dateipfad.
const single = number => 'modelle/viszera/TA2-' + number + '-M/lod0.glb';
const pair = number => ['L', 'R'].map(side => 'modelle/viszera/TA2-' + number + '-' + side + '/lod0.glb');
const organIDs = new Map([
  ['urinary', [
    'look1/kidney-left.glb', 'look1/kidney-right.glb', ...pair(3394), // Nieren und Harnleiter
    single(3401), single(3425), // Harnblase und Harnröhre
  ]],
  ['reproductive', [
    ...pair(3576), ...pair(3603), ...pair(3621), // Hoden, Nebenhoden, Samenleiter
    ...pair(3631), ...pair(3636), single(3637), // Samenblasen, Spritzkanäle, Prostata
    single(3668), single(3678), single(3681), // Glans und Schwellkörper
  ]],
]);

// Die Gruppe wird als Geschwister der Organübersicht eingehängt. Material,
// Geometrie, Kennung und räumliche Lage stammen unverändert aus der Übersicht.
export function maleOrganSelection(overview, layer) {
  const ids = organIDs.get(layer);
  if (!ids) throw new RangeError('Unbekannte Organebene: ' + layer);
  overview.updateWorldMatrix(true, true);
  const found = new Map();
  overview.traverse(mesh => {
    const id = mesh.userData.id;
    if (!mesh.isMesh || !ids.includes(id)) return;
    if (found.has(id)) throw Error('Mehrdeutige Organstruktur: ' + id);
    found.set(id, mesh);
  });
  const result = new Group();
  for (const id of ids) {
    const mesh = found.get(id);
    if (!mesh?.geometry.attributes.position?.count) throw Error('Organstruktur fehlt: ' + id);
    const copy = mesh.clone(false);
    // Nur unterhalb der Figur verketten, damit ihre Skalierung genau einmal wirkt.
    for (let parent = mesh.parent; parent !== overview.parent; parent = parent.parent) {
      copy.matrix.premultiply(parent.matrix);
    }
    copy.matrixAutoUpdate = false;
    result.add(copy);
  }
  return result;
}
