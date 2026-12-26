import source from './plexus-chorioideus.json' with { type: 'json' };

const structures = new Map(source.structures.map(part => [part.id, part]));

export function bindChoroidPlexus(entry) {
  const part = structures.get(entry.id);
  if (!part) return entry;
  return {
    ...entry, title: part.title, web: [part.id], credit: source.credit, license: source.license,
    sourceURL: source.source, licenseURL: source.licenseURL, isolateInFigure: true,
    scopeNote: 'Originalnetz des Seitenventrikelplexus. Die Abgrenzung am Foramen interventriculare ist offen.',
  };
}

export async function loadChoroidPlexus(parse, material) {
  const url = new URL('./netze/' + source.file, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw Error('Plexus-Netz fehlt');
  const bytes = await response.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const checksum = Array.from(hash, value => value.toString(16).padStart(2, '0')).join('');
  if (bytes.byteLength !== source.bytes || checksum !== source.sha256) throw Error('Plexus-Netz hat eine abweichende Prüfsumme');
  const {scene} = await parse(bytes, url);
  const seen = new Set();
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    const part = structures.get(mesh.userData.id);
    if (!part || seen.has(part.id) || mesh.geometry.index?.count !== part.triangles * 3) throw Error('Plexus-Netz ist unvollständig');
    seen.add(part.id);
    mesh.material = material;
  });
  if (seen.size !== structures.size) throw Error('Plexus-Netz ist unvollständig');
  return scene;
}
