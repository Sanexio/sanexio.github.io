import {fitAvatarMasses} from './appearance/avatar-body.js';
import {avatarAge, avatarPack, hairNames, packURL, profileFrom, sliders} from './avatar-profile.js';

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
  const [files, pack, details, pigments, gains, faceFits, bodyGains] = await Promise.all([
    imageFiles().catch(() => new Map()),
    avatarPack(),
    fetch(new URL('bildmerkmale.json', packURL)).then(response =>
      response.ok ? response.json() : {}).catch(() => ({})),
    fetch(new URL('./appearance/faces/pigments.json', import.meta.url)).then(response =>
      response.ok ? response.json() : {}).catch(() => ({})),
    fetch(new URL('./appearance/faces/pigment-gain.json', import.meta.url)).then(response =>
      response.ok ? response.json() : {}).catch(() => ({})),
    fetch(new URL('./appearance/faces/face-fit.json', import.meta.url)).then(response =>
      response.ok ? response.json() : {}).catch(() => ({})),
    fetch(new URL('./appearance/body-gain.json', import.meta.url)).then(response =>
      response.ok ? response.json() : {}).catch(() => ({})),
  ]);
  for (const file of Object.keys(details)) {
    if (imageFile.test(file) && !file.includes('/') && !file.includes('\\')) {
      files.set(file, new URL(encodeURIComponent(file), packURL).href);
    }
  }
  const legacy = new Map(pack.map((entry, order) => [entry.portrait?.file, {entry, order}]));
  const presetOrder = new Map(presets.map((preset, order) => [preset.id, order]));
  return [...files].map(([file, source]) => {
    const previous = legacy.get(file);
    const info = details[file];
    const baseId = info?.gender === 'w' ? 'ada' : info?.gender === 'm' ? 'atlas' : undefined;
    const previousPreset = presets.find(p => p.id === previous?.entry.presetID);
    const preset = (previousPreset && (!baseId || Boolean(previousPreset.female) === (info.gender === 'w'))
      ? previousPreset : presets.find(p => p.id === baseId)) ?? fallback;
    const artworkID = previous?.entry.id ?? file;
    const baseline = profileFrom(preset, artworkID);
    if (info && !info.regler && !previous) {
      if (info.age) baseline.age = Math.min(1, Math.max(0, ((info.age[0] + info.age[1]) / 2 - 5) / 80));
      if (Number.isInteger(info.tone)) baseline.skin = info.tone / 5;
      if (Object.hasOwn(body, info.build)) [baseline.build, baseline.fat, baseline.muscle] = body[info.build];
      if (info.age) baseline.gray = Math.min(1, Math.max(0, (avatarAge(baseline) - 35) / 58));
    }

    if (info?.regler) {
      for (const [key] of sliders) {
        const value = info.regler[key];
        if (Number.isFinite(value) && value >= 0 && value <= 1) baseline[key] = value;
      }
      if (Object.hasOwn(hairNames, info.regler.hair)) baseline.hair = info.regler.hair;
    }

    if (info?.kleidung) baseline.clothing = info.kleidung;
    if (info?.koerperform) baseline.bodyShape = info.koerperform;
    if (info?.bartform) baseline.beardStyle = info.bartform;
    if (info?.bartfarbe) baseline.beardColor = info.bartfarbe;
    if (info?.merkmal) baseline.feature = info.merkmal;
    if (info?.kopfbedeckung) baseline.headwear = info.kopfbedeckung;
    if (info?.haarpigment) baseline.hairPigment = info.haarpigment;
    if (info) {
      const bounds = info.messlinien?.scheitelSohle;
      const chin = bounds && (info.kopfmasse?.kinn - bounds[0]) / (bounds[1] - bounds[0]);
      baseline.bodyMasses = fitAvatarMasses(info.querschnitte, chin);
      baseline.bodyGains = bodyGains[file];
      if (faceFits[file] || info.gesichtsregler) {
        baseline.faceFit = {...faceFits[file], ...info.gesichtsregler};
      }
      baseline.hairFit = {...info.haarlinie, ...info.haarform};
      const head = info.kopfmorph;
      if (Number.isFinite(chin) || head) baseline.headFit = {
        ratio: Number.isFinite(chin) ? chin : undefined,
        width: (head?.headWidth ?? .022) * 2.4 - .053,
        jaw: (head?.jawWidth ?? .018) * 3.2 - .058,
      };
    }
    baseline.referenceFile = file;
    const top = info?.messlinien?.scheitelSohle?.[0] ?? .10;
    const chin = info?.kopfmasse?.kinn ?? .28;
    const center = info?.messpunkte?.haut?.[0] ?? .5;
    baseline.referenceCrop = [Math.max(0, top - .015), Math.max(0, 1 - center - .29),
      Math.max(0, 1 - chin - .018), Math.max(0, center - .29)];
    if (pigments[file]) {
      baseline.pigments = pigments[file];
      baseline.pigmentGain = gains[file];
      baseline.pigmentSliders = {skin: baseline.skin, hairColor: baseline.hairColor,
        eyes: baseline.eyes, gray: baseline.gray};
    }
    baseline.hearingAid = file === 'senior-hoergeraet-m.webp';

    return {
      file, source, baseline,
      title: previous?.entry.name ?? info?.title ?? file.replace(imageFile, '').replaceAll('-', ' '),
      description: info?.title ?? '',
      nichtDargestellt: (info?.nichtDargestellt ?? '').replace(baseline.hearingAid ? ' Hörgerät.' : /$^/, ''),
      filters: {
        age: info?.ageGroup ?? '',
        expression: info?.regler?.expression !== undefined
          ? (baseline.expression < .35 ? 'feminine' : baseline.expression > .65 ? 'masculine' : 'intermediate')
          : info?.gender === 'w' ? 'feminine' : info?.gender === 'm' ? 'masculine' : '',
        build: Object.hasOwn(body, info?.build) ? info.build : '',
      },
      order: previous ? (presetOrder.get(previous.entry.id) ?? presets.length + previous.order) : Infinity,
    };
  }).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'de') || a.file.localeCompare(b.file, 'de'));
}
