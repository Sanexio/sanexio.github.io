async function loadManifest(file, pin, reason, originalSHA256, signal) {
  const empty = {entries: [], packageByID: new Map(), packages: new Map()};
  try {
    const response = await fetch(new URL(file, import.meta.url), {signal});
    if (!response.ok) return empty;
    const bytes = await response.arrayBuffer();
    const checksum = await crypto.subtle.digest('SHA-256', bytes);
    if (Array.from(new Uint8Array(checksum), value => value.toString(16).padStart(2, '0')).join('') !== pin) return empty;
    const manifest = JSON.parse(new TextDecoder().decode(bytes));
    if (manifest.schema !== 1 || manifest.baseSHA256 !== originalSHA256) return empty;
    const packages = new Map(), packageByID = new Map();
    for (const resource of manifest.packages) {
      const spec = {...resource, file: `assets/${resource.file}`};
      packages.set(spec.file, spec);
      for (const id of spec.ids) packageByID.set(id, spec.file);
    }
    if (packageByID.size !== manifest.entries.length || manifest.entries.some(entry => !packageByID.has(entry.id))) return empty;
    const entries = manifest.entries.map(entry => ({
      id: entry.id, quality: 'gesichert', mesh: entry.id, names: {de: entry.title, la: entry.attestedLatin},
      source_label: entry.title, license: entry.license, attribution: entry.attribution,
      detailLayer: entry.layer === 'organ' ? 'organ' : 'binde',
      reason: `${reason} ${entry.license === 'CC-BY-4.0' ? 'CC BY 4.0' : entry.license}.`,
      source_node_index: entry.id,
    }));
    return {entries, packageByID, packages};
  } catch {
    return empty;
  }
}

const connectiveSources = [
    ['./weibliche-bandscheiben.json', 'cf2c9fe12c3c7e35a6eaab938666bb5fa7103dfb63302045b643515f2020c251',
      'Originalnetz des Human Reference Atlas, Version 1.10. Lage an den unveränderten Wirbeln geprüft.'],
    ['./weibliche-menisken.json', '1502d42fb0c92bf905819f6271947b3cea78f8edf88a4b17207e4ff50e642678',
      'Zusammenhängendes Originalnetz aus dem HRA-Kniemodell. Lage am benannten Oberschenkelkondylus geprüft.'],
];

export async function loadFemaleDetailPackages(originalSHA256, signal) {
  const sources = [...connectiveSources,
    ['./weibliche-lebersegmente-elastisch.json', 'c7c7868e0388b2bb9553b788bbacce7c4076fa5bb25d677b30069c6a5795f921',
      'Originalnetze derselben weiblichen HRA-Vorlage · an Figur angepasst (elastisch).'],
  ];
  const parts = await Promise.all(sources.map(([file, pin, reason]) => loadManifest(file, pin, reason, originalSHA256, signal)));
  return {entries: parts.flatMap(part => part.entries), packageByID: new Map(parts.flatMap(part => [...part.packageByID])),
    packages: new Map(parts.flatMap(part => [...part.packages]))};
}
