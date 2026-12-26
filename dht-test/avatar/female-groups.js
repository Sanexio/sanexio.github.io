const SOURCES = [
  {file:'weibliche-lungenlappen.json', pin:'9c0e0de0504c0e96e5a41febfcffa9574f6b67f8da6a0df6a5853b834b0e34af', layer:'organ'},
  {file:'weibliche-hirnstrukturen.json', pin:'1ea10f4dfd17771f9476f8416ded0618c5b1432bdf9658d0411d78fe55631117', layer:'nerven'},
  {file:'weibliche-nierenstrukturen.json', pin:'5e64a27d3ed8e0524eb690539c353ad62d8f87e313b276ed243d781bdee293ae', layer:'organ'},
  {file:'weibliche-lebersegmente.json', pin:'aac76965d142eb86669ea60ddedd7d07c3df359eaa18734641d32d9254f3bd69', layer:'organ'},
];

async function loadVerifiedManifest(source, originalSHA256, signal) {
  const response = await fetch(new URL(source.file, import.meta.url), {signal});
  if (!response.ok) return null;
  const bytes = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') !== source.pin) return null;
  const manifest = JSON.parse(new TextDecoder().decode(bytes));
  return manifest.schema === 1 && manifest.originalSHA256 === originalSHA256 ? manifest : null;
}

function describeGroup(row, layer, reason) {
  return {
    ...row, layer, mesh: row.sourceName ?? row.sourceNames.join(', '), source_node_index: row.sourceNode,
    names: {de:row.title, la:row.latin}, quality:'gesichert', reason,
  };
}

async function loadGroupSource(source, originalSHA256, eligibleMeshes, signal) {
  const manifest = await loadVerifiedManifest(source, originalSHA256, signal);
  const groups = manifest?.groups ?? manifest?.lobes ?? [];
  if (!groups.every(row => row.segments.every(id => eligibleMeshes.get(id) === 'organ'))) return [];
  return groups.map(row => describeGroup(row, source.layer, manifest.description));
}

export async function loadFemaleGroups(originalSHA256, eligibleMeshes, signal) {
  const groups = await Promise.all(SOURCES.map(source =>
    loadGroupSource(source, originalSHA256, eligibleMeshes, signal).catch(() => [])));
  return groups.flat();
}

export async function loadFemaleOriginalDetails(originalSHA256, eligibleMeshes, registeredIDs, signal) {
  const source = {file: 'weibliche-originaldetails.json', pin: 'ed9338ada8523476449b096b723b439dd26fce960323c9b66f9604982f21480b'};
  const empty = {groups: [], packages: new Map(), packageByID: new Map()};
  try {
    const manifest = await loadVerifiedManifest(source, originalSHA256, signal);
    if (!manifest) return empty;
    const groups = manifest.groups;
    const members = new Set(groups.flatMap(group => group.segments));
    const packages = new Map(), packageByID = new Map();
    for (const resource of manifest.packages) {
      const file = 'assets/' + resource.file;
      packages.set(file, {...resource, file});
      for (const id of resource.ids) {
        if (eligibleMeshes.has(id) || packageByID.has(id) || !members.has(id)) return empty;
        packageByID.set(id, file);
      }
    }
    for (const id of members) {
      if (!registeredIDs.has(id) || (!eligibleMeshes.has(id) && !packageByID.has(id))) return empty;
    }
    return {groups: groups.map(row => ({...describeGroup(row, row.webLayer, manifest.description), isolated: true})),
      packages, packageByID};
  } catch {
    return empty;
  }
}
