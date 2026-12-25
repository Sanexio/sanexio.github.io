import {avatarAge, avatarPack, packURL, profileFrom} from './avatar-profile.js';

const imageFile = /\.(?:avif|gif|jpe?g|png|webp)$/i;
const body = {
  slim: [.24, .20, .33],
  athletic: [.54, .29, .79],
  middle: [.50, .48, .50],
  broad: [.71, .66, .52],
  full: [.79, .84, .45],
};

async function imageFiles() {
  const response = await fetch(new URL('bilddateien.json', packURL));
  if (!response.ok) throw Error('Figurenverzeichnis nicht erreichbar');
  const files = await response.json();
  return new Map(files.map(file => [file, new URL(encodeURIComponent(file), packURL).href]));
}

export async function avatarCards(presets, fallback) {
  const [files, pack, details] = await Promise.all([
    imageFiles(),
    avatarPack(),
    fetch(new URL('bildmerkmale.json', packURL)).then(response =>
      response.ok ? response.json() : {}).catch(() => ({})),
  ]);
  const legacy = new Map(pack.map((entry, order) => [entry.portrait?.file, {entry, order}]));
  const presetOrder = new Map(presets.map((preset, order) => [preset.id, order]));
  return [...files].map(([file, source]) => {
    const previous = legacy.get(file);
    const info = details[file];
    const baseId = info?.gender === 'w' ? 'ada' : info?.gender === 'm' ? 'atlas' : undefined;
    const preset = presets.find(p => p.id === (previous?.entry.presetID ?? baseId)) ?? fallback;
    const artworkID = previous?.entry.id ?? file;
    const baseline = profileFrom(preset, artworkID);
    if (!previous && info) {
      if (info.age) baseline.age = Math.min(1, Math.max(0, ((info.age[0] + info.age[1]) / 2 - 5) / 80));
      if (Number.isInteger(info.tone)) baseline.skin = info.tone / 5;
      if (Object.hasOwn(body, info.build)) [baseline.build, baseline.fat, baseline.muscle] = body[info.build];
      if (info.age) baseline.gray = Math.min(1, Math.max(0, (avatarAge(baseline) - 35) / 58));
    }

    return {
      file, source, baseline,
      title: previous?.entry.name ?? info?.title ?? file.replace(imageFile, '').replaceAll('-', ' '),
      description: info?.title ?? '',
      filters: {
        age: info?.ageGroup ?? '',
        expression: info?.gender === 'w' ? 'feminine' : info?.gender === 'm' ? 'masculine' : '',
        build: Object.hasOwn(body, info?.build) ? info.build : '',
      },
      order: previous ? (presetOrder.get(previous.entry.id) ?? presets.length + previous.order) : Infinity,
    };
  }).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'de') || a.file.localeCompare(b.file, 'de'));
}
