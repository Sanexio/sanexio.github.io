import manifest from './weibliche-ergaenzung.json' with {type: 'json'};

const adaptation = ', an die weibliche Körperform angepasst';
export const donorOrigin = 'BodyParts3D (männlicher Spender)' + adaptation;
export const femaleDonorLayers = manifest;

export function registerFemaleDonors(catalog) {
  const sources = new Map([...catalog.male]
    .sort((a, b) => b.web.length - a.web.length)
    .flatMap(entry => entry.web.map(id => [id, entry])));
  for (const [layer, { donors, archiveDonors }] of Object.entries(manifest)) {
    for (const [sourceID, fallbackTitle] of Object.entries(donors)) {
      const source = sources.get(sourceID);
      const id = 'female-adapted:' + sourceID;
      const archivedOrigin = archiveDonors?.[sourceID];
      const cardOrigin = archivedOrigin ? archivedOrigin.split(',')[0] + adaptation : donorOrigin;
      catalog.female.push({
        ...source,
        id, layer,
        title: source?.title || fallbackTitle,
        names: source?.names ?? [fallbackTitle],
        aliases: source?.aliases ?? [],
        web: [id],
        donorOrigin: cardOrigin,
        credit: [cardOrigin, source?.credit].filter(Boolean).join(' · '),
      });
      if (catalog.lexicon[source?.id]) catalog.lexicon[id] = catalog.lexicon[source.id];
    }
  }
}

// Existing finding anchors reference donor mesh IDs. Adapt them for indexing
// only; picking and anatomy search continue to use the female catalogue IDs.
export function attachDonorMarkers(markers, layer) {
  const meshes = [];
  const prefix = 'female-adapted:';
  layer.traverse(mesh => {
    const id = mesh.userData.id;
    if (mesh.isMesh && mesh.userData.donorOrigin === donorOrigin && id?.startsWith(prefix)) {
      meshes.push([mesh, id]);
    }
  });
  for (const [mesh, id] of meshes) mesh.userData.id = id.slice(prefix.length);
  try {
    markers.attach('m', layer);
  } finally {
    for (const [mesh, id] of meshes) mesh.userData.id = id;
  }
}
