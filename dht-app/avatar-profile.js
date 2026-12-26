export const sliders = [
  ['height', 'Körperhöhe'], ['build', 'Körperbau'], ['shoulders', 'Schulterbreite'],
  ['hips', 'Hüftbreite'], ['face', 'Gesichtsform'], ['skin', 'Hautton'],
  ['hairColor', 'Haarfarbe'], ['eyes', 'Augenfarbe'], ['beard', 'Bart'], ['age', 'Alter'],
  ['fat', 'Körperfülle'], ['fatDistribution', 'Fettverteilung'], ['muscle', 'Muskelanteil'],
  ['expression', 'Geschlechtsausdruck'], ['curl', 'Haarstruktur'], ['density', 'Haardichte'], ['gray', 'Ergrauen'],
];

const addedKeys = sliders.slice(10).map(([key]) => key);
const unit = value => Math.min(1, Math.max(0, value));
export const avatarAge = profile => 5 + 80 * profile.age;
const childhood = profile => unit((18 - avatarAge(profile)) / 13);
export function avatarHeight(profile) {
  const child = childhood(profile);
  const low = 145 - 45 * child, high = 205 - 75 * child;
  return low + (high - low) * profile.height;
}

export function sliderValue(key, profile) {
  if (key === 'age') return Math.round(avatarAge(profile)) + ' Jahre';
  if (key === 'height') return Math.round(avatarHeight(profile)) + ' cm';
  return Math.round(profile[key] * 100) + ' %';
}

export const hairNames = {
  short: 'Kurz', side: 'Seitenscheitel', crop: 'Sehr kurz', receding: 'Hoher Haaransatz', bald: 'Glatze',
};

export const femalePresets = [
  {id: 'ada', name: 'Ada', description: 'Weiche Kontur, helle Haut', female: true, hair: 'side', defaults: [.26,.30,.43,.35]},
  {id: 'mara', name: 'Mara', description: 'Markante Kontur, dunkle Haut', female: true, hair: 'crop', defaults: [.79,.47,.58,.65]},
  {id: 'tessa', name: 'Tessa', description: 'Reife Kontur, mittlerer Hautton', female: true, hair: 'short', defaults: [.53,.78,.52,.52]},
];

// Named defaults use the current 0–1 slider scales, including age (5–85 years).
const morphPresets = [
  {id: 'lina', name: 'Lina', description: 'Sehr helle Haut, glattes Haar', female: true, hair: 'side', defaults: {
    skin: 0, age: .26, height: .44, build: .27, face: .20, expression: .24,
    curl: 0, density: .88, hairColor: .8, eyes: .8,
  }},
  {id: 'mika', name: 'Mika', description: 'Kindliche Kontur, stark gelocktes Haar', hair: 'crop', defaults: {
    skin: .84, age: .08, height: 1, build: .22, face: .28, expression: .52,
    curl: 1, density: .94, hairColor: .12, eyes: .2,
  }},
  {id: 'vera', name: 'Vera', description: 'Breite Silhouette, lockiges Haar', female: true, hair: 'short', defaults: {
    skin: .48, age: .63, height: .65, build: .88, face: .64, expression: .3,
    curl: .58, density: .73, fat: .95, fatDistribution: .4, muscle: .42, shoulders: .68, hips: .84,
  }},
  {id: 'leo', name: 'Leo', description: 'Sehr groß, breiter Körperrahmen', hair: 'side', defaults: {
    skin: .14, age: .35, height: 1, build: 1, face: .74, expression: .9,
    curl: .19, density: .71, muscle: .87, fat: .43, shoulders: .86, hips: .63, beard: .42,
  }},
  {id: 'kim', name: 'Kim', description: 'Kindliche Kontur, welliges Haar', female: true, hair: 'short', defaults: {
    skin: .29, age: .04, height: .70, build: .40, face: .22, expression: .42,
    curl: .41, density: .85, hairColor: .57, eyes: .61,
  }},
  {id: 'emil', name: 'Emil', description: 'Schmale Kontur, silbergraue Locken', hair: 'receding', defaults: {
    skin: .67, age: .93, height: .18, build: .32, face: .55, expression: .73,
    curl: .65, density: .31, gray: .97, muscle: .26, fat: .29, beard: .24,
  }},
  {id: 'mira', name: 'Mira', description: 'Sehr dunkle Haut, dichte Locken', female: true, hair: 'crop', defaults: {
    skin: 1, age: .38, height: 1, build: .62, face: .72, expression: .28,
    curl: .85, density: 1, eyes: .11, muscle: .73, fat: .32, shoulders: .63,
  }},
  {id: 'liv', name: 'Liv', description: 'Klein, fein gelocktes Haar', female: true, hair: 'short', defaults: {
    skin: .75, age: 0, height: 0, build: .15, face: .18, expression: .14,
    curl: .97, density: .84, hairColor: .17, eyes: .32, fat: .31,
  }},
  {id: 'robin', name: 'Robin', description: 'Kräftige Mitte, welliges Haar', hair: 'short', defaults: {
    skin: .52, age: .58, height: .75, build: .93, face: .62, expression: .56,
    curl: .33, density: .65, fat: .88, fatDistribution: .84, muscle: .46, shoulders: .70, hips: .72,
  }},
  {id: 'ella', name: 'Ella', description: 'Feine Kontur, weißes Haar', female: true, hair: 'side', defaults: {
    skin: .22, age: 1, height: 0, build: .38, face: .37, expression: .18,
    curl: .36, density: .50, gray: 1, eyes: .62, muscle: .21, fat: .38,
  }},
  {id: 'ari', name: 'Ari', description: 'Dunkle Haut, kräftige Schultern', female: true, hair: 'crop', defaults: {
    skin: .92, age: .46, height: .50, build: .70, face: .51, expression: .50,
    curl: .78, density: .76, fat: .44, muscle: .76, shoulders: .93, hips: .39,
  }},
  {id: 'lou', name: 'Lou', description: 'Schmale Schultern, welliges Haar', hair: 'side', defaults: {
    skin: .39, age: .23, height: .27, build: .42, face: .32, expression: .46,
    curl: .45, density: .83, hairColor: .65, eyes: .74, shoulders: .24, hips: .62, muscle: .40,
  }},
  {id: 'toni', name: 'Toni', description: 'Glattes Haar, markante Kinnlinie', female: true, hair: 'crop', defaults: {
    skin: .09, age: .14, height: .58, build: .56, face: .79, expression: .58,
    curl: .08, density: .93, hairColor: .32, eyes: .56, muscle: .62,
  }},
  {id: 'alex', name: 'Alex', description: 'Graue Locken, breite Hüften', female: true, hair: 'short', defaults: {
    skin: .60, age: .78, height: .25, build: .50, face: .45, expression: .45,
    curl: .68, density: .63, gray: .80, fat: .61, fatDistribution: .16, hips: .91, shoulders: .42,
  }},
  {id: 'sam', name: 'Sam', description: 'Schlanke Silhouette, lichte weiße Haare', hair: 'crop', defaults: {
    skin: .03, age: 1, height: 0, build: .10, face: .49, expression: .54,
    curl: 0, density: .18, gray: 1, muscle: .17, fat: .15, shoulders: .31,
  }},
];

const femalePresetIDs = new Set([...femalePresets, ...morphPresets]
  .filter(preset => preset.female).map(preset => preset.id));

export function avatarPresets(variants) {
  return variants.map((figure, i) => ({...figure, defaults: [
    [.40,.69,.27,.57,.48,.74][i], (figure.ageStyle - 18) / 57, [.44,.67,.22,.39,.52,.75][i],
    [.32,.73,.13,.42,.51,.63][i],
  ]})).concat(femalePresets, morphPresets);
}

// Additional portraits use existing female presets with their own initial morph values.
const artworkDefaults = {
  figur10: {age: .74, build: .78},
  figur11: {age: .07, build: .27},
  figur12: {age: 1, build: .40},
};

function legacyDefaults([skin, age, build, face], artworkID) {
  const defaults = {skin, age, build, face, ...artworkDefaults[artworkID]};
  return {...defaults, age: (13 + defaults.age * 57) / 80};
}

export function profileFrom(preset, artworkID) {
  const {skin, age, build, face, ...morph} = Array.isArray(preset.defaults)
    ? legacyDefaults(preset.defaults, artworkID) : preset.defaults;
  const profile = {presetID: preset.id, height: .5, build, shoulders: .5, hips: .5,
    face, skin, hair: preset.hair, hairColor: .4, eyes: .48, beard: 0, age};
  if (artworkID) profile.artworkID = artworkID;
  return {...profile, ...addedDefaults(profile, preset), ...morph};
}

function addedDefaults(profile, preset) {
  return {
    fat: .25 + .45 * profile.build, fatDistribution: .5, muscle: .3 + .3 * profile.build,
    expression: preset.female ? .25 : .75, curl: preset.id === 'mara' ? .8 : .3,
    density: preset.hair === 'receding' ? .35 : preset.hair === 'bald' ? 0 : .8,
    gray: unit((avatarAge(profile) - 35) / 58),
  };
}

export function parseProfile(saved, presets) {
  const legacy = saved?.startsWith('avatar/1:');
  if (!legacy && !saved?.startsWith('avatar/2:')) return undefined;
  try {
    const value = JSON.parse(saved.slice(9));
    const preset = presets.find(p => p.id === value?.presetID);
    const valid = key => Number.isFinite(value[key]) && value[key] >= 0 && value[key] <= 1;
    if (!preset || !Object.hasOwn(hairNames, value.hair) ||
      !sliders.slice(0, 10).every(([key]) => valid(key)) ||
      (value.artworkID !== undefined && (typeof value.artworkID !== 'string' ||
        !/^[^/\\\u0000-\u001f]{1,255}$/u.test(value.artworkID)))) return undefined;
    if (legacy) {
      value.age = (13 + value.age * 57) / 80;
      value.height = (12.5 + 35 * value.height) / 60;
      return {...value, ...addedDefaults(value, preset)};
    }
    return addedKeys.every(valid) ? value : undefined;
  } catch { return undefined; }
}

export const profileIsFemale = profile => femalePresetIDs.has(profile?.presetID);
export const avatarScale = profile => profile ? avatarHeight(profile) / 175 : 1;

// A shared, bounded field in atlas coordinates keeps adjacent surfaces aligned.
export function avatarBodyField(profile) {
  const child = childhood(profile);
  const adult = 1 - child;
  const older = unit((avatarAge(profile) - 45) / 40);
  const female = profileIsFemale(profile);
  const expression = profile.expression - (female ? .25 : .75);
  const fat = (.10 + .62 * profile.fat) * (1 - .25 * child);
  const sexBias = female ? .06 : .20;
  const central = unit(.17 + .53 * profile.fatDistribution + sexBias * adult + .14 * older);
  const contourWeight = .25 + .75 * adult;
  const muscle = (profile.muscle - .5) * contourWeight;
  const stature = profile.height - .5;
  const band = (center, width, value) => {
    const t = unit(1 - Math.abs(value - center) / width);
    return t * t * (3 - 2 * t);
  };
  return (x, y, z) => {
    const trunk = band(1.05, .28, y) * band(0, .28, x);
    const pelvis = band(.87, .22, y) * band(0, .32, x);
    const shoulder = band(1.34, .18, y) * band(.17, .18, Math.abs(x));
    const limb = band(.62, .32, y) * band(.11, .13, Math.abs(x));
    const upperArm = band(1.15, .20, y) * band(.22, .10, Math.abs(x));
    const jaw = band(1.54, .06, y) * band(.044, .044, Math.abs(x));
    const breadth = fat * (.32 * central * trunk + .28 * (1 - central) * (pelvis + limb))
      + muscle * (.28 * shoulder + .32 * limb + .30 * upperArm)
      + contourWeight * expression * (.21 * shoulder - .16 * pelvis + .10 * jaw);
    const depth = fat * (.65 * central * trunk + .44 * (1 - central) * pelvis)
      + muscle * (.30 * shoulder + .24 * limb + .30 * upperArm);
    const head = unit((y - 1.43) / .16);
    const leg = unit(y / .88), trunkLength = unit((y - .88) / .58);
    const distalArm = band(.87, .31, y) * band(.26, .10, Math.abs(x));
    const proportions = (leg - trunkLength) * (.028 * stature - .13 * child)
      + child * (Math.max(0, y - 1.46) * .14 + .058 * distalArm);
    const chest = female
      ? child * .65 * band(1.23, .17, y) * band(0, .23, x) * Math.max(0, z - .05)
      : 0;
    return [
      x * (1 + breadth + child * (.14 * head - .12 * shoulder)),
      y + proportions,
      z * (1 + depth + child * .11 * head) - chest,
    ];
  };
}
export function shellPoint(x, y, z, profile, female = false) {
  const band = (center, radius, value) => {
    const t = Math.max(0, 1 - Math.abs((value - center) / radius));
    return t * t * (3 - 2 * t);
  };
  const smooth = (low, high, value) => {
    const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
    return t * t * (3 - 2 * t);
  };
  const ax = Math.abs(x);
  const torso = band(1.105, .17, y) * (1 - smooth(.153,.174,ax));
  const shoulder = band(1.335, .105, y) * band(.155, .20, ax);
  const hip = Math.max(band(.95, .035, y), band(.64, .10, y)) * band(.115, .12, ax);
  const jawMask = female ? smooth(.023,.037,ax)*smooth(.062,.084,z) : 1;
  const jaw = band(1.522, .045, y)*band(.046, .05, ax)*jawMask;
  const chest = smooth(1.12,1.16,y) * (1-smooth(1.41,1.45,y)) * (1-smooth(.17,.22,ax));
  const waist = smooth(.75,.78,y) * (1-smooth(.955,.982,y)) * (1-smooth(.215,.25,ax));
  const guard = female ? (1-Math.max(chest,waist))*smooth(.013,.05,z) : 1;
  const width = guard * (profile.build * torso * .045 + profile.shoulders * shoulder * .075 + profile.hips * hip * .07)
    + profile.face * jaw * .07;
  return [x * (1 + width), y, z * (1 + guard * profile.build * torso * .06)];
}

export const packURL = new URL('./appearance/AvatarKit/', import.meta.url);
let pack;
export function avatarPack() {
  pack ??= fetch(new URL('manifest.json', packURL)).then(async response => {
    if (!response.ok) return [];
    const value = await response.json();
    return value.version === 1 && Array.isArray(value.characters) ? value.characters.filter(entry =>
      /^[a-z0-9-]{1,48}$/.test(entry.id) && typeof entry.name === 'string') : [];
  }).catch(() => []);
  return pack;
}

export async function packImage(resource) {
  if (!resource || !/^[a-z0-9-]{1,48}\.png$/.test(resource.file)) return undefined;
  const response = await fetch(new URL(resource.file, packURL));
  if (!response.ok) return undefined;
  const bytes = await response.arrayBuffer();
  const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  return sha === resource.sha256 ? new Blob([bytes], {type:'image/png'}) : undefined;
}
