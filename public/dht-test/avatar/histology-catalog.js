const ROOT = new URL('./histologie/', import.meta.url);
const MANIFEST_SHA256 = 'e9074f76a7aef27bd6c2c82d4512dafff26253d57d183142b0504a9163e65491';
let manifestRequest;

export function loadHistology() {
  if (!manifestRequest) {
    manifestRequest = readHistology().catch(error => {
      manifestRequest = undefined;
      throw error;
    });
  }
  return manifestRequest;
}

async function readHistology() {
  const response = await fetch(new URL('manifest.json', ROOT));
  if (!response.ok) throw new Error('Das Histologie-Paket konnte nicht geladen werden.');
  const bytes = await response.arrayBuffer();
  if (await sha256(bytes) !== MANIFEST_SHA256) throw new Error('Die Quellenbindung des Histologie-Pakets stimmt nicht.');
  return JSON.parse(new TextDecoder().decode(bytes)).slides;
}

async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function readHistologyImage(slide, signal) {
  const { file, byteCount, sha256: expectedHash } = slide.raster ?? slide;
  const response = await fetch(new URL(file, ROOT), { signal });
  if (!response.ok) throw new Error('Das Gewebebild konnte nicht geladen werden.');
  const image = await response.blob();
  if (image.size !== byteCount || await sha256(await image.arrayBuffer()) !== expectedHash) {
    throw new Error('Die Quellenbindung des Gewebebilds stimmt nicht.');
  }
  return image;
}

export function addHistology(catalog, slides) {
  for (const slide of slides) {
    if (slide.bildtyp === 'montage' || slide.byteCount > catalog.budget) continue;
    const key = `histologie-${slide.id}`;
    catalog.materials[key] = {
      file: new URL(slide.file, ROOT).href,
      bytes: slide.byteCount,
      sha256: slide.sha256,
      kind: 'image',
      ...(slide.raster ? { raster: slide.raster } : {}),
      bildtyp: slide.bildtyp,
      prep_origin: slide.prep_origin,
      title: slide.title,
      ...(slide.organTitle ? { organTitle: slide.organTitle } : {}),
      sentence: slide.caption,
      credit: slide.credit,
      ...(slide.spezies ? { spezies: slide.spezies } : {}),
      license: slide.license,
      licenseURL: slide.licenseURL,
      sourceURL: slide.sourceURL,
      limits: slide.changes,
      framing: slide.framing,
      variantLabel: slide.variantLabel ?? (slide.presentation === 'section' ? slide.title
        : slide.parentSlide || slide.presentation === 'scheme' ? `Schema · ${slide.title}` : 'Histologieschnitt'),
    };
    const references = slide.id === 'haut'
      ? [...slide.nativeEntryIDs, 'histologie:haut']
      : slide.parentSlide === 'haut' && slide.presentation === 'section'
        ? ['histologie:haut']
        : slide.nativeEntryIDs;
    for (const id of references) {
      const levels = catalog.bindings[id] ||= {};
      const previous = levels[2];
      const existing = Array.isArray(previous) ? previous : previous ? [previous] : [];
      levels[2] = slide.id === 'nervenbuendel' ? [key, ...existing] : [...existing, key];
    }
  }
}
