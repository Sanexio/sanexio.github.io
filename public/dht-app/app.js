import { lexiconParagraph, readLexicon } from './lexikon-ansicht.js';
import { mountInnervation } from './anatomie/ansicht-innervation.js';
import { mountLayerAnatomy } from './anatomie/ebenen-details.js';
import { pulmonaryColor } from './herz-gefaessfarben.js';
import { rechenketten, mountRechenkette } from './native-rechenketten.js';
import { mountPhysiologyTopic, populatePhysiologyTopics } from './physiologie-fachansicht.js';
// DHT-Browserfassung: lädt die mit dieser Fassung ausgelieferten 3D-Netze.
import * as THREE from 'three';
import { hormoneExamples, reflexDisplay, reflexSequence } from './reflex-und-hormone.js';
import { donorOrigin, femaleDonorLayers, registerFemaleDonors, attachDonorMarkers } from './weibliche-ergaenzung.js';
import { femaleUrinaryDisplay } from './weibliche-harnwege.js';
import { nerveExamples } from './nervenbeispiele.js';
import { mountElbow } from './ellenbogen.js';
import { mountComplaints } from './beschwerden.js';
import { mountFindings } from './befunde.js';
import { mountFindingMarkers } from './befundmarker.js';
import { mountStudy } from './studie.js';
import { liverDisplay } from './leber-galle.js';
import { femaleCircuit, mountFemaleCycle } from './weibliche-physiologie.js';
import { loadNativeFlow, makeNativeFlow } from './native-gefaessfluss.js';
import { femaleDigestiveSequence } from './darmbewegung.js';
import { lymphDisplay } from './lymph-flow.js';
import { tracerDisplay } from './funktionsansichten.js';
import { mountHeartSection, femaleSectionBounds } from './herz-schnitt.js';
import { beatingHeart, heartID, organHeartbeat } from './herz-schlag.js';
import { heartPanel, loadHeartConfig, nativeHeartDisplay } from './herzinnenraum.js';
import { molekulareRechnungen } from './molekulare-rechenketten.js';
import { mountPhysiology, mountMalePulmonary } from './physiologie.js';
import { labs, labAvailableFor, labGeometry, mountLab, populateLabDirectory, populateLabMenu, relatedLabs } from './physiology-lab.js';
import { headAppearance, positionedHair, styleAvatarHair } from './kopfverformung.js';
import { avatarBodyField, avatarPresets, avatarScale, parseProfile, profileIsFemale, referenceURL, setReferenceImage } from './avatar-profile.js';
import { morphAvatarGeometry, restoreAvatarGeometry } from './appearance/avatar-morph.js';
import { mountAvatarEditor } from './avatar-editor.js';
import { avatarBeardShell, applyIris, applySkin, pigment, prepareSkin } from './avatar-surface.js';
import {sportClothing, disposeSportClothing} from './appearance/avatar-clothing.js';
import {shapeHair, shapeScalp} from './appearance/avatar-hair.js';
import {avatarAccessory} from './appearance/avatar-features.js';
import { cloneGewebematerial, createGewebetexturen } from './gewebetexturen.js';
import { makeAtlasDetail } from './atlas-detail.js';
import { loadChoroidPlexus } from './plexus-chorioideus.js';
import choroidSource from './plexus-chorioideus.json' with {type: 'json'};
import { mountEarReference } from './mittelohr-reference.js';
import { supplementFemaleOrganOverview } from './weibliche-organuebersicht.js';
import { loadAnatomy, mountAnatomyPanel } from './anatomie/lerninhalte.js';
import { maleOrganSelection } from './anatomie/bestandsnetze.js';
import {GLTFLoader} from '../dht-test/avatar/vendor/loaders/GLTFLoader.js';
import {OrbitControls} from '../dht-test/avatar/vendor/controls/OrbitControls.js';
import {MeshoptDecoder} from '../dht-test/avatar/vendor/meshopt/meshopt_decoder.js';

const $ = s => document.querySelector(s);
const view = $('#view'), status = $('#status'), nameBox = $('#name'), slider = $('#huelle');
const FEMALE_BASE = new URL('../dht-test/avatar/', import.meta.url);
const DATA = new URL('./netze/', import.meta.url);
const appearanceField = $('#aussehen-wahl');
const appearanceSelect = $('#maennliches-aussehen');
const appearancePreference = 'dht.maleAppearance';
const appearanceAvailable = positionedHair.available !== false;
const femaleHeartDetailAvailable = false; // organatlas/herz-female.glb fehlt in dieser Browserfassung.
const femaleRegisteredHeartSection = true; // BodyParts3D-Schnitt auf den weiblichen Referenzkammern.
const detailUnavailable = 'Dieser Detailbereich ist in dieser Fassung nicht verfügbar';
const unavailableDialog = $('#detail-nicht-verfuegbar');
const showUnavailable = (reason = detailUnavailable) => {
  $('#detail-nicht-verfuegbar-text').textContent = typeof reason === 'string' ? reason : detailUnavailable;
  if (!unavailableDialog.open) unavailableDialog.showModal();
};
const updateEarReference = mountEarReference($('#mittelohr-open'), $('#mittelohr-reference'));
let avatar, editorDraft, editorActive = false;
const readAppearance = () => { try { return localStorage.getItem(appearancePreference); } catch { return undefined; } };

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, stencil: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
view.append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color().setRGB(.88, .94, .92, THREE.SRGBColorSpace);
scene.add(new THREE.HemisphereLight(0xffffff, 0x77706a, 1.7));
const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(1.5, 2, 2.5);
const fill = new THREE.DirectionalLight(0xffffff, .7); fill.position.set(-2, 1, -2);
scene.add(key, fill);
const camera = new THREE.PerspectiveCamera(30, 1, .01, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

function rotateFigure(horizontalSteps, verticalSteps = 0) {
  const offset = camera.position.clone().sub(controls.target);
  const orbit = new THREE.Spherical().setFromVector3(offset);
  if (!orbit.radius) return;
  orbit.theta += horizontalSteps * Math.PI / 4;
  orbit.phi += verticalSteps * Math.PI / 12;
  orbit.makeSafe();
  camera.position.copy(controls.target).add(offset.setFromSpherical(orbit));
  controls.update();
}

function zoomFigure(factor) {
  const offset = camera.position.clone().sub(controls.target);
  const distance = offset.length();
  if (!distance) return;
  offset.setLength(THREE.MathUtils.clamp(distance * factor, camera.near * 2, camera.far * .8));
  camera.position.copy(controls.target).add(offset);
  controls.update();
}

view.addEventListener('keydown', event => {
  if (event.target !== view || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  switch (event.key) {
    case 'ArrowLeft': rotateFigure(-1); break;
    case 'ArrowRight': rotateFigure(1); break;
    case 'ArrowUp': rotateFigure(0, -1); break;
    case 'ArrowDown': rotateFigure(0, 1); break;
    case '+':
    case '=': zoomFigure(1 / 1.2); break;
    case '-': zoomFigure(1.2); break;
    default: return;
  }
  event.preventDefault();
});

const atlasPreference = 'dht-atlas-view';
function restoreAtlasView() {
  try {
    const saved = JSON.parse(localStorage.getItem(atlasPreference));
    if (['m', 'w'].includes(saved?.figur) &&
        [...document.querySelectorAll('button[data-ebene]')].some(b => b.dataset.ebene === saved.ebene)) {
      return saved;
    }
  } catch { /* Standardansicht bei ungültigem Speicherstand. */ }
  return null;
}
const restoredAtlasView = restoreAtlasView();
const state = restoredAtlasView ?? {figur: 'm', ebene: 'haut'};
const bodyPartsLayers = new Set(['bodyparts3d-urinary', 'bodyparts3d-digestive', 'bodyparts3d-larynx', 'bodyparts3d-heart']);
const bodyPartsControls = $('#bodyparts3d-controls');
const bodyPartsSelect = $('#bodyparts3d-structures');
const bodyPartsRoot = new THREE.Group();
scene.add(bodyPartsRoot);
let bodyPartsView;
const femaleSpecimenReasons = new Map();
const failedLayerLoads = new Map();
const layerLoadReason = 'Das 3D-Netz konnte nicht geladen werden.';

async function loadLayerMesh(figure, layer, load, groupOf = value => value) {
  const key = figure + ':' + layer;
  if (failedLayerLoads.has(key)) return null;
  try {
    const value = await load();
    if (!hasLayerMesh(groupOf(value))) throw Error('Leeres 3D-Netz');
    return value;
  } catch {
    failedLayerLoads.set(key, layerLoadReason);
    return null;
  }
}
const organLayers = new Set(['urinary', 'reproductive']);
function layerUnavailableReason(figure, layer) {
  if (failedLayerLoads.has(figure + ':' + layer)) return failedLayerLoads.get(figure + ':' + layer);
  if (figure === 'w' && femaleSpecimenReasons.has(layer)) return femaleSpecimenReasons.get(layer);
  if (figure === 'w' && layer === 'heart-detail' && !femaleHeartDetailAvailable && !femaleRegisteredHeartSection) {
    return 'Das weibliche 3D-Netz für Herzinnenraum und Klappen fehlt in dieser Fassung.';
  }
  if (layer === 'haare' && !appearanceAvailable) return detailUnavailable;
  return '';
}

const findingsOnFigure = $('#befunde-auf-figur');
const findingsHull = '23'; // Bestehender Hüllenregler: 23 % × 0,6 ≈ native Deckkraft 0,14.
let markerMode = false;
let automaticHull = false;
const depth = $('#tiefenstufe');
const depthButtons = ['haut', 'muskel', 'gefaesse', 'nerven', 'organ', 'binde', 'skelett']
  .map(layer => $('#ebenen [data-ebene="' + layer + '"]'));
const handed = $('#linkshaender');
handed.addEventListener('click', () => {
  const left = handed.getAttribute('aria-pressed') !== 'true';
  handed.setAttribute('aria-pressed', String(left));
  view.closest('.buehne').classList.toggle('linkshaendig', left);
});
depth.addEventListener('input', () => depthButtons[Number(depth.value)].click());
mountElbow($('#ellenbogen-oeffnen'), $('#ellenbogen-dialog'));
const figures = {m: new THREE.Group(), w: new THREE.Group()};
scene.add(figures.m, figures.w);
const applyHeadAppearance = headAppearance(figures.m);

const get = async (url, type = 'arrayBuffer', missingMessage = 'Datei fehlt: ' + url.pathname) => {
  const r = await fetch(url, {signal: AbortSignal.timeout(20000)});
  if (!r.ok) throw Error(missingMessage);
  return r[type]();
};
const once = fn => { const cache = new Map(); return k => {
  if (!cache.has(k)) cache.set(k, fn(k).catch(e => { cache.delete(k); throw e; }));
  return cache.get(k);
}; };

const maleEyeIDs = new Set([
  'geoorg-53038effcc4b7367', 'geoorg-04e7effde87681f0',
  'geoorg-9cbf7db002b161b7', 'geoorg-688e45c937305cce',
  'geoorg-417115d34db70a17', 'geoorg-908c59d5b3f87221',
  'geoorg-30c3ff26e1d91639', 'geoorg-939cbc21e227569e',
]);
const femaleEyeIDs = new Set([32, 39, 45, 47, 58, 60, 66, 73].map(id => 'female:node:' + id));
const femaleLensIDs = new Set(['female:node:39', 'female:node:66']);
const femaleInnerEyeIDs = new Set([
  25, 26, 27, 28, 33, 35, 36, 37, 39, 40, 41, 42, 43, 44, 45, 48,
  50, 51, 52, 53, 57, 60, 61, 62, 63, 64, 65, 66, 68, 69, 70, 72,
].map(id => 'female:node:' + id));
const lensID = id => id?.startsWith('TA2:6798:') || femaleLensIDs.has(id);
const eyeInterior = id => lensID(id) || maleEyeIDs.has(id) || femaleEyeIDs.has(id) || femaleInnerEyeIDs.has(id) ||
  /^bodyparts3d:FMA5860[78]:male$/.test(id ?? '');
const earInterior = id => /^(?:female-adapted:)?ohr:TA2:(881|888|895|6964):[LR]$/.test(id ?? '');
const sensoryInterior = id => eyeInterior(id) || earInterior(id);

const structureNames = new Map();
const innervation = mountInnervation(view.closest('.buehne'), id => structureNames.get(id)?.title);
const layerAnatomy = mountLayerAnatomy($('#anatomie-ebenen-details'), () => loadStructureCatalog());
const anatomyRecords = { male: new Map(), female: new Map() };
const meshNames = { male: new Map(), female: new Map() };
const meshSearchTerms = { male: new Map(), female: new Map() };
const meshLabIDs = { male: new Map(), female: new Map() };
const meshExplanations = { male: new Map(), female: new Map() };
let structureLexicon = {};
const loadStructureCatalog = once(async () => {
  const catalog = await get(new URL('./strukturkatalog.json', import.meta.url), 'json', 'Strukturkatalog fehlt.');
  structureLexicon = catalog.lexicon;
  registerFemaleDonors(catalog);
  for (const entry of catalog.male) {
    if (maleEyeIDs.has(entry.id) && !entry.web.length) entry.web = [entry.id];
  }
  for (const entry of catalog.female) {
    if ((femaleEyeIDs.has(entry.id) || femaleInnerEyeIDs.has(entry.id)) && !entry.web.length) entry.web = [entry.id];
    if (femaleLensIDs.has(entry.id)) {
      entry.aliases = [...(entry.aliases ?? []), entry.title, 'Linse'];
      entry.title = entry.title.replace(/^Lens/, 'Augenlinse');
    }
  }
  for (const figure of ['male', 'female']) {
    const byMesh = meshNames[figure];
    const searchTerms = meshSearchTerms[figure];
    const explanations = meshExplanations[figure];
    for (const entry of catalog[figure]) {
      structureNames.set(entry.id, entry);
      if (entry.meshID) structureNames.set(entry.meshID, entry);
      const binding = structureLexicon[entry.id];
      for (const id of entry.web) {
        const part = entry.meshNomenclature?.[id] ??
          (id.startsWith('female-adapted:') ? entry.meshNomenclature?.[id.slice('female-adapted:'.length)] : undefined);
        if ((entry.web.length === 1 || part) && entry.namingStatus !== 'verworfen') {
          const records = anatomyRecords[figure];
          const previousName = records.get(id);
          const record = part ? {...entry, ...part, fma: undefined} : entry;
          if (!previousName || (!previousName.latin && record.latin) ||
              (!previousName.ta2 && record.ta2)) records.set(id, record);
          const terms = searchTerms.get(id) ?? {names: new Set(), latin: new Set()};
          for (const name of [entry.title, ...(entry.names ?? []), ...(entry.aliases ?? [])]) {
            if (name && name !== '-') terms.names.add(name);
          }
          if (entry.latin) terms.latin.add(entry.latin);
          if (entry.ta2Latin) terms.latin.add(entry.ta2Latin);
          if (part?.latin) terms.latin.add(part.latin);
          searchTerms.set(id, terms);
        }
        const previous = explanations.get(id);
        if (!previous || entry.web.length < previous.meshCount) {
          explanations.set(id, { binding, meshCount: entry.web.length });
        } else if (entry.web.length === previous.meshCount && previous.binding?.[1] !== binding?.[1]) {
          // Gleich genaue Katalogzuordnungen mit verschiedenen Texten sind mehrdeutig.
          previous.binding = undefined;
        }
      }
      if (entry.physiology?.length) {
        const links = meshLabIDs[figure];
        for (const id of entry.web) {
          links.set(id, [...new Set([...(links.get(id) ?? []), ...entry.physiology])]);
        }
      }
      const vessel = figure === 'male' && entry.layer === 'gefaesse' &&
        entry.id.startsWith('gefaesse:') && entry.web.length === 1;
      if (!vessel && !entry.side && !entry.namingStatus) continue;
      for (const id of entry.web) {
        const previous = byMesh.get(id);
        if (!previous || entry.web.length <= previous.web.length) byMesh.set(id, entry);
      }
    }
  }
  return catalog;
});

const loadGewebetexturen = once(async () => {
  const [catalog, register] = await Promise.all([
    loadStructureCatalog(),
    get(new URL('./textur-zuordnung.json', import.meta.url), 'json', 'Texturregister fehlt.'),
  ]);
  return createGewebetexturen(catalog, register);
});

const mat = o => new THREE.MeshStandardMaterial({roughness: .93, metalness: 0, side: THREE.DoubleSide, ...o});
const clavicleContrast = shader => {
  // Retain directional shading but compress its contrast on these two meshes.
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    outgoingLight = mix(outgoingLight, vec3(0.455, 0.414, 0.334), 0.74);
    #include <opaque_fragment>
  `);
};
const srgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);

// ---------- Laden (glTF-Binaer) ----------
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const legacyAtlasSource = 'Z-Anatomy · DHT-Quellatlas';
const femaleAtlasSource = 'Kristen Browne; Heidi Schlehlein; HuBMAP; Courtesy of the U.S. National Library of Medicine';
const localMeshSources = {
  'haut.glb': legacyAtlasSource,
  'augen.glb': legacyAtlasSource,
  'muskel.glb': legacyAtlasSource,
  'binde.glb': legacyAtlasSource,
  'female-nerven-lod1.glb': femaleAtlasSource,
  'unterhose.glb': 'DHT · Bekleidungsmodell',
};
const parse = (buffer, base) => new Promise((ok, no) => loader.parse(buffer, base.href, ok, no));
const organParsers = new WeakMap();
const glb = async url => {
  const {scene, asset, parser} = await parse(await get(url), url);
  const file = url.pathname.split('/').at(-1);
  if (file === 'organ.glb') organParsers.set(scene, parser);
  const source = asset?.extras?.source ?? localMeshSources[file] ??
    (/\/bodyparts3d\//.test(url.pathname) ? 'BodyParts3D · DBCLS' : undefined);
  if (source) for (const mesh of meshesOf(scene)) mesh.userData.assetSource = source;
  if (!hasLayerMesh(scene)) throw Error('Leeres 3D-Netz');
  return scene;
};
const meshesOf = scene => { const list = []; scene.traverse(o => { if (o.isMesh) list.push(o); }); return list; };
const hasLayerMesh = group => group && meshesOf(group).some(mesh =>
  mesh.geometry.attributes.position?.count >= 3 && (mesh.geometry.index?.count ?? Infinity) >= 3);

async function applyGewebetexturen(group, figure) {
  try {
    const apply = await loadGewebetexturen();
    await apply(meshesOf(group), figure);
  } catch (error) {
    console.warn('Gewebetexturen nicht verfügbar:', error.message);
  }
}
const femaleFunctionSystems = {
  heart: 'herz',
  breathing: 'atmung',
};
const organCatalog = once(() => get(new URL('./organsysteme.json', import.meta.url), 'json'));
const organSelect = $('#organsystem');
const organControls = $('#organsysteme');
const organChoices = $('#organsysteme-auswahl');
const organSystemLayer = id => id.startsWith('organ:');
const organSystemIDs = layer => organSystemLayer(layer) && layer.length > 'organ:'.length
  ? layer.slice('organ:'.length).split('+') : [];
let selectedOrganMeshes = null;



// Passform der Unterhose wie NativeClothingFit.swift
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fit = (x, y, z) => [x, y - .065 * (1 - smooth(.80, .90, y)), z + .045 * smooth(0, .075, z) * (1 - smooth(.88, .96, y))];
function fitClothing(g) {
  const p = g.attributes.position, n = g.attributes.normal, h = 5e-5;
  const J = new THREE.Matrix3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = fit(x, y, z);
    const c = [fit(x + h, y, z), fit(x, y + h, z), fit(x, y, z + h)].map(q => q.map((w, k) => (w - o[k]) / h));
    J.set(c[0][0], c[1][0], c[2][0], c[0][1], c[1][1], c[2][1], c[0][2], c[1][2], c[2][2]).invert().transpose();
    v.fromBufferAttribute(n, i).applyMatrix3(J);
    if (v.lengthSq() > 1e-12) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    p.setXYZ(i, ...o);
  }
}

// Hautteile, die vollstaendig unter dem Stoff liegen (wie NativeAtlasScene.swift)
const sportSkin = {value: false};
const UNDER_CLOTH = /590d32383494c0fc|5e1fd7bfcd9ec224/;
// Das Haar der Browser-Referenzfigur bleibt als separates Originalnetz erhalten.
const STOCK_SCALP_HAIR = 'geohaut:1c8d9ad40a2e3bc9';

const maleAppearances = once(async () => {
  if (!appearanceAvailable) return [];
  const variants = [
    {id: 'atlas', name: 'Atlas', ageStyle: 35, hair: 'short', morph: {}},
    {id: 'milan', name: 'Milan', ageStyle: 30, hair: 'side', morph: {headWidth: .032}},
    {id: 'noah', name: 'Noah', ageStyle: 26, hair: 'crop', morph: {headWidth: -.025, headHeight: .025}},
    {id: 'leon', name: 'Leon', ageStyle: 42, hair: 'short', morph: {jawWidth: .035}},
    {id: 'viktor', name: 'Viktor', ageStyle: 59, hair: 'receding', morph: {noseProjection: .003}},
    {id: 'oskar', name: 'Oskar', ageStyle: 67, hair: 'bald', morph: {headHeight: -.025}},
  ];
  for (const variant of variants) {
    const option = new Option(variant.name, variant.id);
    option.title = 'Schematische Avataroberfläche';
    appearanceSelect.add(option);
  }
  const saved = readAppearance();
  appearanceSelect.value = variants.find(variant => variant.id === saved)?.id ?? variants[0].id;
  avatar = parseProfile(saved, avatarPresets(variants));
  return variants;
});

function addScalpUnderlay(group, surface) {
  const shape = new THREE.SphereGeometry(1, 36, 24);
  shape.scale(.071, .070, .083).translate(0, 1.627, -.011);
  const material = mat({color: 0x493729});
  prepareSkin(material);
  const underlay = new THREE.Mesh(shape, material);
  underlay.userData.avatarScalp = true;
  group.add(underlay);
  surface.userData.avatarScalp = true;
}

async function buildHair(figure, variant) {
  const scalp = ['bald', 'crop', 'receding'].includes(variant.hair);
  if (scalp && (figure === 'w' || variant.id)) return null;
  const original = (await maleLayer('haut')).userData.stockHair;
  if (!original) throw Error('Kopfhaarnetz fehlt');
  const geometry = original.geometry.clone();
  const points = positionedHair({positions: geometry.attributes.position.array}, variant);
  if (figure === 'w') for (let i = 0; i < points.length; i += 3) {
    points[i] *= .88;
    points[i+1] = .84 * points[i+1] + .25 + (variant.hair === 'side' ? .004 : .014);
    points[i+2] = .98 * points[i+2] + .04;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  const node = new THREE.Mesh(geometry, mat({color: 0x493729, side: variant.id ? THREE.FrontSide : THREE.DoubleSide}));
  node.userData = {label: 'Kopfhaar', id: STOCK_SCALP_HAIR, assetSource: legacyAtlasSource};
  const group = new THREE.Group();
  group.add(node);
  if (scalp) {
    shapeScalp(node);
    prepareSkin(node.material);
    addScalpUnderlay(group, node);
  } else if (!variant.id) {
    const short = ['short', 'side'].includes(variant.hair);
    if (figure === 'm' && short) {
      // The stock mesh meets the atlas scalp opening at the natural hairline.
      for (let i = 1; i < points.length; i += 3) {
        points[i] -= .014 * THREE.MathUtils.smoothstep(points[i], 1.63, 1.744);
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();
      node.userData.stockShort = true;
    } else {
      shapeHair(group, variant.hair, figure === 'w');
      if (figure === 'm') {
        const insert = new THREE.Mesh(original.geometry.clone(), mat({color: 0x493729}));
        shapeScalp(insert);
        prepareSkin(insert.material);
        group.add(insert);
        addScalpUnderlay(group, insert);
      }
    }
  }
  group.visible = false;
  figures[figure].add(group);
  return group;
}

const maleHair = once(async id => buildHair('m', (await maleAppearances()).find(variant => variant.id === id)));
const avatarHair = once(async key => {
  const [figure, hair] = key.split(':');
  return buildHair(figure, {hair});
});

const maleLayer = once(async id => {
  if (organLayers.has(id)) {
    const group = maleOrganSelection(await maleLayer('organ'), id);
    figures.m.add(group);
    return group;
  }
  const group = await glb(new URL(id + '.glb', DATA));
  if (id === 'binde') group.add(await glb(new URL('galea-aponeurotica.glb', DATA)));
  if (id === 'gefaesse') await loadStructureCatalog().catch(() => null);
  const material = id === 'haut' ? mat({color: srgb(.72, .51, .40)})
    : id === 'lymph' ? mat({color: 0x006851, emissive: 0x004738, emissiveIntensity: .65})
    : id === 'unterhose' ? mat({vertexColors: true, roughness: 1})
    : mat({vertexColors: true, roughness: id === 'augen' ? .55 : .85});
  // Haut, die vollstaendig im Stoffbereich liegt, nicht zeichnen (sonst stoesst sie an den Hueften durch)
  if (id === 'haut') material.onBeforeCompile = s => {
    s.uniforms.sportSkin = sportSkin;
    s.vertexShader = 'attribute vec3 hautOriginal; varying vec3 hautP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhautP=hautOriginal;');
    s.fragmentShader = 'uniform bool sportSkin;varying vec3 hautP;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(!sportSkin&&hautP.y>.668&&hautP.y<.928&&abs(hautP.x)<.2)discard;');
  };
  for (const mesh of meshesOf(group)) {
    if (id === 'haut' && mesh.userData.id === STOCK_SCALP_HAIR) group.userData.stockHair = mesh;
    if (id === 'haut' && ((appearanceAvailable && mesh.userData.id === STOCK_SCALP_HAIR) || UNDER_CLOTH.test(mesh.userData.id))) {
      mesh.removeFromParent();
      continue;
    }
    const lungColor = id === 'gefaesse' ? pulmonaryColor(anatomyRecords.male.get(mesh.userData.id)?.ta2) : undefined;
    mesh.material = lungColor === undefined ? material : mat({ color: lungColor, roughness: .85 });
    if (id === 'gefaesse' && !mesh.userData.label) {
      mesh.userData.label = meshNames.male.get(mesh.userData.id)?.title ?? '';
    }
    if (id === 'lymph' && /\b(?:nodus|nodi|noduli|lymphknoten)\b/i.test(mesh.userData.label)) {
      const geometry = mesh.geometry.clone();
      geometry.computeBoundingBox();
      const center = geometry.boundingBox.getCenter(new THREE.Vector3());
      geometry.translate(-center.x, -center.y, -center.z);
      geometry.scale(3.2, 3.2, 3.2);
      geometry.translate(center.x, center.y, center.z);
      mesh.geometry = geometry;
    }
    if (id === 'haut') {
      mesh.geometry.computeBoundingBox();
      mesh.geometry.setAttribute('hautOriginal', mesh.geometry.attributes.position.clone());
      mesh.userData.avatarHeadSurface = mesh.geometry.boundingBox.max.y > 1.49 && !mesh.userData.garment;
    }
    if (id === 'unterhose') {
      fitClothing(mesh.geometry);
      mesh.userData.label = '';
      mesh.userData.garment = true;
      mesh.renderOrder = 2;
    }
  }
  await atlasDetail.addOverview(id, group, material);
  if (id === 'nerven') {
    try {
      const plexus = await loadChoroidPlexus(parse, material);
      for (const mesh of meshesOf(plexus)) mesh.userData.sourceCredit = choroidSource.credit;
      group.add(plexus);
    } catch (error) { console.warn('Nervenebene ohne Plexus-Originalnetze:', error.message); }
  }
  await applyGewebetexturen(group, 'male');
  if (id === 'haut') {
    for (const skin of new Set(meshesOf(group).map(mesh => mesh.material))) prepareSkin(skin);
  }
  figures.m.add(group);
  return group;
});


// ---------- weiblich ----------
const femaleRegister = get(new URL('female-register.json', FEMALE_BASE), 'json').then(r =>
  new Map(r.entries.flatMap(entry => [entry.mesh, entry.id].filter(Boolean).map(key => [key, entry]))));
const unclearName = 'Benennung ungeklärt';
const technicalName = /^(?:unbenannt(?:_|$)|Node[_. -]*\d|(?:skelett|muskel|haut|organ|nerven|binde|lymph|gefaesse)[/-]\d)/i;

async function prepareFemaleCatalog(entries) {
  const register = await femaleRegister;
  return entries.map(entry => {
    const record = register.get(entry.id);
    if (record?.quality === 'verworfen') {
      return { ...entry, title: unclearName, latin: '', aliases: [], names: [], namingReason: record.reason };
    }
    if (entry.title !== '-' || !(record?.names?.de || record?.names?.la)) return entry;
    const { de, la } = record.names;
    return { ...entry, title: de || la, latin: la || '', names: [de, la].filter(Boolean) };
  });
}

function showStructureName(title, id, reason, rawLabel = title, metadata) {
  const figure = state.figur === 'm' ? 'male' : 'female';
  const exact = structureNames.get(id);
  const entry = exact ?? meshNames[figure].get(id);
  const binding = !reason && (exact ? structureLexicon[exact.id] : meshExplanations[figure].get(id)?.binding);
  const namingStatus = reason ? '' : entry?.namingStatus ?? '';
  metadata ??= id && visibleAtlasMeshes().targets.find(mesh => mesh.userData.id === id)?.userData;
  const origin = metadata?.anatomicalDonor || metadata?.donorOrigin || metadata?.sourceCredit ||
    anatomyRecords[figure].get(metadata?.id ?? id)?.credit || metadata?.assetSource ||
    (!metadata && (entry?.donorOrigin || entry?.credit));
  const names = anatomyRecords[figure].get(id);
  if (!reason && (entry?.side || namingStatus || entry?.deSource)) title = entry.title;
  if (!reason && names?.title && (!title || technicalName.test(title))) title = names.title;
  if (technicalName.test(title) || (id && !title)) {
    title = unclearName;
    reason ||= 'Für dieses Netz fehlt eine gesicherte Strukturzuordnung.';
  }
  selectAtlasZoom(id, entry ?? names, title, reason);
  void innervation.select(title && !reason ? entry?.id ?? id : undefined);
  void showTissueProfiles(title && !reason ? id : undefined, entry, names);
  nameBox.textContent = title;
  nameBox.dataset.structureId = id ?? '';
  nameBox.dataset.rawLabel = rawLabel;
  nameBox.hidden = !title;
  if (namingStatus) nameBox.dataset.namingStatus = namingStatus;
  else delete nameBox.dataset.namingStatus;
  if (namingStatus) reason = 'Vorläufige Bezeichnung';
  if (reason) {
    const note = document.createElement('span');
    note.className = 'benennungsgrund';
    note.textContent = reason;
    nameBox.append(note);
  }
  if (!reason || namingStatus) {
    const latin = metadata?.atlasLatin || names?.ta2Latin || names?.latin || entry?.latin;
    const identifiers = [metadata?.atlasFMA || names?.fma || entry?.fma,
      metadata?.atlasTA2 || names?.ta2 || entry?.ta2].filter(Boolean);
    for (const [className, value] of [['struktur-latein', latin], ['struktur-kennungen', identifiers.join(' · ')]]) {
      if (!value) continue;
      const line = document.createElement('span');
      line.className = className;
      line.textContent = value;
      nameBox.append(line);
    }
  }
  if (title && origin) {
    const provenance = document.createElement('span');
    provenance.className = 'struktur-erklaerung struktur-quelle';
    provenance.textContent = origin;
    nameBox.append(provenance);
  }
  if (title && binding?.[1]) {
    const explanation = document.createElement('span');
    explanation.className = 'struktur-erklaerung';
    explanation.textContent = binding[1];
    nameBox.append(explanation);
  }
}

const tissueProfileLinks = $('#struktur-gewebeprofile');
const tissueProfilesByStructure = once(async () => {
  const [{ eintraege }, { histologie }] = await Promise.all([
    get(new URL('./anatomie/kennungs-bruecke.json', import.meta.url), 'json', 'Gewebezuordnungen fehlen.'),
    import('./histologie/bestand.js'),
  ]);
  const profiles = new Map(eintraege.map(({ katalogId, profilbelege }) => [katalogId,
    profilbelege.flatMap(({ datei, fundstelle }) => {
      const match = /^histologie\/([a-z0-9-]+)\.json$/.exec(datei);
      return match ? [{ id: match[1], fundstelle }] : [];
    })]));
  for (const [id, fundstelle, keys] of histologie) {
    for (const key of keys) {
      const linked = profiles.get(key) ?? [];
      if (!linked.some(profile => profile.id === id)) linked.push({ id, fundstelle });
      profiles.set(key, linked);
    }
  }
  return profiles;
});

function tissueButtons(profiles, keys) {
  const links = new Map(keys.flatMap(key => (profiles.get(key) ?? [])
    .map(profile => [profile.id, profile])));
  return [...links.values()].map(profile => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Gewebeprofil: ' + profile.fundstelle;
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', async () => {
      const { openProfile } = await import('./histologie/ansicht.js');
      const dialog = $('#histologie-dialog');
      dialog.addEventListener('close', () => button.focus({ preventScroll: true }), { once: true });
      await openProfile(profile.id);
    });
    return button;
  });
}

let tissueSelection = 0;
async function showTissueProfiles(id, entry, record) {
  const selection = ++tissueSelection;
  tissueProfileLinks.hidden = true;
  tissueProfileLinks.replaceChildren();
  if (!id) return;
  const profiles = await tissueProfilesByStructure().catch(() => null);
  if (!profiles || selection !== tissueSelection) return;
  const keys = [...new Set([...atlasZoomKey(id, entry), ...atlasZoomKey(id, record)])];
  tissueProfileLinks.append(...tissueButtons(profiles, keys));
  tissueProfileLinks.hidden = !tissueProfileLinks.childElementCount;
}

const zoomButton = $('#atlas-zoom');
let atlasZoomCatalog;
const zoomFile = (catalog, name) => catalog.materials[name]?.bytes <= catalog.budget && catalog.materials[name]?.file;
const zoomBindings = once(async () => {
  const {addHistology, loadHistology} = await import('../dht-test/avatar/histology-catalog.js');
  const [catalog, slides] = await Promise.all([
    get(new URL('zoom/catalog.json', FEMALE_BASE), 'json'), loadHistology(),
  ]);
  addHistology(catalog, slides);
  atlasZoomCatalog = catalog;
  return catalog;
});
let atlasZoom;
let zoomSelection;
let zoomGeneration = 0;

function atlasZoomKey(id, entry) {
  const sourceID = id?.replace(/^female-adapted:/, '');
  const sources = [entry?.id, id, sourceID];
  const donorKey = sourceID !== id && anatomyRecords.male.get(sourceID)?.id;
  if (donorKey && atlasZoomCatalog && [2, 3, 4].every(level =>
    [atlasZoomCatalog.bindings[donorKey]?.[level] ?? []].flat().some(name => zoomFile(atlasZoomCatalog, name)))) {
    sources.push(donorKey);
  }
  if (/^FMA\d+$/.test(id)) {
    const figure = state.figur === 'w' ? 'female' : 'male';
    for (const [meshID, record] of anatomyRecords[figure]) {
      if (record.fma === id) sources.push(record.id, meshID);
    }
  }
  const organFile = sources[2]?.match(/^(?:org1|look1)\/([a-z-]+)\.glb$/);
  if (organFile) sources.push('org1:organ:' + organFile[1]);
  const lungLobe = id?.match(/^female-adapted:modelle\/viszera\/TA2-(3284-R|3289-R|3293-R|3300-L|3308-L)\/lod0\.glb$/);
  if (lungLobe) sources.push('TA2:' + lungLobe[1].replace('-', ':'));
  return sources.filter(Boolean);
}

function selectAtlasZoom(id, entry, title, reason) {
  const generation = ++zoomGeneration;
  zoomSelection = undefined;
  zoomButton.hidden = true;
  atlasZoom?.hide();
  const organLayer = state.ebene === 'organ' || organSystemLayer(state.ebene);
  const renalCapsule = state.ebene === 'urinary' && (id === 'female:node:565' || id === 'female:node:596');
  if (!id || reason) return;
  const existingPath = organLayer || renalCapsule || sensoryInterior(id);
  zoomBindings().then(catalog => {
    if (generation !== zoomGeneration) return;
    const {bindings} = catalog;
    const keys = atlasZoomKey(id, entry);
    const localFile = name => zoomFile(catalog, name);
    const key = keys.find(key => [2, 3, 4].some(level => {
      const bound = bindings[key]?.[level];
      return bound && (existingPath || [bound].flat().some(localFile));
    }));
    if (!key) return;
    const earlierFiles = new Set();
    const duplicateMaterials = new Map();
    const levels = Object.fromEntries([2, 3, 4].flatMap(level => {
      const bound = bindings[key][level];
      if (!bound) return [];
      const names = [bound].flat();
      const files = names.map(localFile);
      duplicateMaterials.set(level, new Set(names.filter((_, index) => earlierFiles.has(files[index]))));
      for (const file of files) if (file) earlierFiles.add(file);
      return [[level, files.map(Boolean)]];
    }));
    zoomSelection = {id: key, meshID: id, keys, names: {de: title, la: entry?.latin}, geometry: [id], levels, duplicateMaterials};
    zoomButton.hidden = false;
  }).catch(error => console.warn('Zoomregister nicht verfügbar:', error.message));
}
const mountAtlasZoom = once(async () => {
  const {mountZoom} = await import('../dht-test/avatar/zoom-view.js');
  const zoom = await mountZoom(view.closest('.buehne'), {
    body() {
      if (sensoryInterior(zoomSelection?.meshID)) clearFocus();
      home();
    },
    organ() {
      const id = zoomSelection?.meshID;
      const targets = visibleAtlasMeshes().targets;
      if (sensoryInterior(id)) {
        if (focusCamera) return;
        const eyes = state.figur === 'm' && (lensID(id) || maleEyeIDs.has(id)) ? shell.get('m')?.[2] : null;
        const meshes = (eyes ? meshesOf(eyes) : targets).filter(mesh => mesh.userData.id === id);
        if (!meshes.length) return;
        clearFocus();
        if (eyes && !eyes.visible) {
          focusVisibility.set(eyes, false);
          eyes.visible = true;
        }
        meshes.forEach(highlightMesh);
        frameSensoryFocus();
        return;
      }
      const bounds = new THREE.Box3();
      for (const mesh of targets) {
        if (mesh.userData.id === id) bounds.union(new THREE.Box3().setFromObject(mesh));
      }
      if (!bounds.isEmpty()) frameAtlasBounds(bounds);
    },
  });
  const panel = view.querySelector('#zoom-panel');
  const location = panel.querySelector('#zoom-location');
  new MutationObserver(() => {
    const title = zoomSelection?.names.de;
    const caption = location.textContent;
    if (panel.hidden || !title || !caption || caption.startsWith(title + ' › ')) return;
    const comparison = /^(?:female-adapted:)?ohr:TA2:6870:/.test(zoomSelection.meshID) &&
      panel.dataset.material === 'histologie-dura-mater';
    location.textContent = title + ' › ' + (comparison ? 'Vergleichspräparat · ' : '') + caption;
  }).observe(location, {childList:true});
  const lobuleSize = document.createElement('small');
  lobuleSize.hidden = true;
  lobuleSize.textContent = 'Klassisches Leberläppchen: etwa 0,7–1 mm Durchmesser und etwa 2 mm Länge.';
  const organDetails = document.createElement('details');
  organDetails.id = 'zoom-organ-details';
  organDetails.hidden = true;
  panel.querySelector('#zoom-explanation').after(lobuleSize, organDetails);
  new MutationObserver(() => {
    const { level, material, busy } = panel.dataset;
    organDetails.hidden = panel.hidden || level !== '1' || organDetails.childElementCount < 2;
    if (organDetails.hidden) organDetails.open = false;
    lobuleSize.hidden = panel.hidden || busy !== 'false' || level !== '2' ||
      !['leber', 'liver-ftu'].includes(material);
    const duplicate = !panel.hidden && busy === 'false' &&
      zoomSelection?.duplicateMaterials.get(Number(level))?.has(material);
    panel.toggleAttribute('data-zoom-ohne-bild', !!duplicate);
    if (duplicate) panel.querySelector('#zoom-status').textContent = 'Kein eigenes Bild';
  }).observe(panel, {attributes:true, attributeFilter:['data-level', 'data-material', 'data-busy', 'hidden']});
  return zoom;
});
zoomButton.addEventListener('click', async () => {
  const selection = zoomSelection;
  if (!selection) return;
  try {
    atlasZoom = await mountAtlasZoom();
    if (selection !== zoomSelection) return;
    const details = $('#zoom-organ-details');
    const summary = document.createElement('summary');
    summary.textContent = 'Organbeschreibung und Gewebeprofile';
    details.replaceChildren(summary);
    details.open = false;
    atlasZoom.select(selection);
    const [lexicon, profiles] = await Promise.all([readLexicon(), tissueProfilesByStructure().catch(() => null)]);
    if (zoomSelection !== selection) return;
    const registered = selection.keys.map(key => lexicon.get(key)).find(Boolean);
    const fallback = selection.keys.map(key => structureLexicon[key]?.[1]).find(Boolean);
    const article = lexiconParagraph(registered ?? { text: fallback });
    if (article) details.append(article);
    if (profiles) details.append(...tissueButtons(profiles, selection.keys));
    details.hidden = $('#zoom-panel').hidden || $('#zoom-panel').dataset.level !== '1' ||
      details.childElementCount < 2;
  } catch (error) {
    status.textContent = 'Zoomansicht konnte nicht geladen werden: ' + error.message;
  }
});

// Einträge ohne Materialdatei bleiben als Lücke sichtbar. Bei mehreren
// Varianten öffnet die Stufe die erste belegte und lokal darstellbare.
view.addEventListener('click', event => {
  const panel = event.target.closest('#zoom-panel');
  const button = event.target.closest('button');
  if (!panel || !button || !zoomSelection || panel.dataset.busy === 'true') return;
  const level = Number(panel.dataset.level);
  const levels = Object.keys(zoomSelection.levels).map(Number);
  let target = Number(button.dataset.zoomLevel);
  if (button.id === 'zoom-in') target = levels.find(step => step > level);
  if (button.id === 'zoom-back') target = levels.findLast(step => step < level);
  const variant = Number(button.dataset.zoomVariant);
  if (Number.isInteger(variant)) target = level;
  const playable = zoomSelection.levels[target];
  if (!playable) return;
  const alternative = playable.indexOf(true);
  if (Number.isInteger(variant) ? playable[variant] : playable[0]) return;
  event.stopPropagation();
  if (alternative >= 0 && !Number.isInteger(variant)) {
    void atlasZoom.goTo(target, alternative);
  } else {
    panel.querySelector('#zoom-status').textContent = 'Für diese Auswahl fehlt eine darstellbare Materialdatei.';
  }
}, true);

function garmentShader(g) { return `
varying vec3 garmentP;
float femaleGarment(vec3 p){
 float ax=abs(p.x);
 float low=${g.slipBottom}+${g.slipLegRise}*smoothstep(.035,.145,ax);
 bool slip=ax<.215&&p.y>=low&&p.y<=${g.slipTop};
 float cupTop=${g.braCupTop}-.055*exp(-pow(ax/.036,2.))-.025*smoothstep(.115,.17,ax);
 bool front=p.z>.045;
 bool bra=ax<(.139+.02*smoothstep(1.19,1.30,p.y))&&p.y>=${g.braBottom}&&p.y<=(front?cupTop:${g.braBandTop});
 bool strap=ax>=${g.strapInner}&&ax<=${g.strapOuter}&&p.y>=${g.braBandTop}&&p.y<=${g.strapTop};
 if(!(slip||bra||strap))return 0.;
 return (slip&&p.y>${g.slipTop}-.018)||(bra&&p.y<${g.braBottom}+.014)?2.:1.;
}`; }

async function femaleShell() {
  const [spec, shellScene] = await Promise.all([get(new URL('frauangleich1.json', DATA), 'json'), glb(new URL('weiblich-huelle.glb', DATA))]);
  const parts = new Map(meshesOf(shellScene).map(o => [o.name, o.geometry]));
  const group = new THREE.Group(), gm = spec.garment;
  const body = parts.get('body');
  body.setAttribute('garmentSource', body.attributes.position.clone());
  const skin = mat({color: srgb(.66, .46, .34), roughness: .94});
  skin.onBeforeCompile = s => {
    s.uniforms.sportSkin = sportSkin;
    s.vertexShader = 'attribute vec3 garmentSource;varying vec3 garmentP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngarmentP=garmentSource;');
    s.fragmentShader = 'uniform bool sportSkin;\n' + garmentShader(gm) + '\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(!sportSkin&&femaleGarment(garmentP)>.5)discard;');
  };
  prepareSkin(skin);
  const femaleSkin = new THREE.Mesh(body, skin);
  femaleSkin.userData = {avatarSkin: true, id: 'female:skin', label: 'Haut'};
  group.add(femaleSkin);
  const cloth = parts.get('cloth');
  cloth.setAttribute('garmentSource', cloth.attributes._garmentsource);
  const cm = mat({color: gm.fabric, roughness: gm.roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
  cm.onBeforeCompile = s => {
    s.uniforms.femaleBand = {value: new THREE.Color(gm.band)};
    s.vertexShader = 'attribute vec3 garmentSource;varying vec3 garmentP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngarmentP=garmentSource;');
    s.fragmentShader = garmentShader(gm) + '\nuniform vec3 femaleBand;\n' + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat garmentKind=femaleGarment(garmentP);if(garmentKind<.5)discard;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(garmentKind>1.5)diffuseColor.rgb=femaleBand;');
  };
  const clothMesh = new THREE.Mesh(cloth, cm);
  clothMesh.userData.garment = true;
  clothMesh.renderOrder = 2;
  group.add(clothMesh);
  for (const k of ['eye0', 'eye1']) {
    const eye = new THREE.Mesh(parts.get(k), mat({color: 0x4a3b32, roughness: .5}));
    eye.userData.avatarEye = true;
    group.add(eye);
  }
  figures.w.add(group);
  return group;
}

const detailLayer = once(async key => {
  const [figure, id] = key.split(':');
  const body = figure === 'm' ? 'male' : 'female';
  const url = id === 'heart-detail' ? new URL('organatlas/herz-' + body + '.glb', FEMALE_BASE)
    : new URL('weiblich-hormon.glb', DATA);
  const group = id === 'heart-detail' && (figure === 'm' || femaleRegisteredHeartSection) ? new THREE.Group() : await glb(url);
  for (const mesh of meshesOf(group)) {
    const color = id === 'hormone' ? 0x4d527b : mesh.material.color;
    mesh.material = mat({ color });
  }
  await applyGewebetexturen(group, body);
  figures[figure].add(group);
  return group;
});

const femaleReplacedOrgans = new WeakMap();
const femaleLayerAsset = once(async id => {
  const register = await femaleRegister;
  const file = id === 'nerven' ? 'female-nerven-lod1.glb' : 'weiblich-' + id + '.glb';
  const group = await atlasDetail.loadFemale(id, parse) ?? await glb(new URL(file, DATA));
  const expected = femaleDonorLayers[id];
  for (const mesh of meshesOf(group)) {
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    const old = mesh.material;
    const oxygenated = mesh.userData.oxygenated;
    const palette = expected?.organPalette?.[expected.nativeColors?.[mesh.userData.id]];
    const organColor = palette && new THREE.Color(...palette);
    const lungColor = id === 'gefaesse' ? pulmonaryColor(register.get(mesh.userData.id)?.ta2_id) : undefined;
    const color = lungColor ?? organColor ?? (id === 'lymph' ? 0x006851 : id === 'gefaesse'
      ? oxygenated === undefined ? 0x765868 : oxygenated ? 0xb14a43 : 0x494678
      : id === 'nerven' && !mesh.geometry.attributes.color ? 0xc3a359 : old.color);
    mesh.material = mat({color, vertexColors: lungColor === undefined && !organColor && !!mesh.geometry.attributes.color,
      map: lungColor !== undefined || organColor ? null : old.map,
      ...(organColor ? {roughness: .85} : {}),
      ...(id === 'lymph' ? {emissive: 0x004738, emissiveIntensity: .65} : {})});
    if (id === 'skelett' && /^female-adapted:modelle\/skelett\/TA2-1168-[LR]\/lod0\.glb$/.test(mesh.userData.id)) {
      mesh.material.onBeforeCompile = clavicleContrast;
    }
    const sourceName = mesh.userData.name ?? mesh.parent?.userData.name;
    if (!mesh.userData.id && /^female:node:\d+$/.test(sourceName)) mesh.userData.id = sourceName;
    const records = [mesh.userData.id, sourceName, mesh.name, mesh.parent?.name]
      .map(key => register.get(key)).filter(Boolean);
    const rejected = records.find(entry => entry.quality === 'verworfen');
    const named = records.find(entry => entry.names?.de || entry.names?.la);
    if (!mesh.userData.assetSource && mesh.userData.id?.startsWith('female:node:')) {
      mesh.userData.assetSource = femaleAtlasSource;
    }
    if (mesh.userData.id?.startsWith('female-form:za-')) mesh.userData.assetSource = legacyAtlasSource;
    if (rejected) {
      mesh.userData.label = unclearName;
      mesh.userData.namingReason = rejected.reason;
    } else {
      mesh.userData.label = named?.names.de || named?.names.la || mesh.userData.label || '';
      if (named) {
        mesh.userData.atlasNames = [named.names.de, named.names.la, named.source_label].filter(Boolean);
        mesh.userData.atlasLatin = named.names.la;
        mesh.userData.atlasTA2 = named.ta2_id;
      }
    }
  }
  if (id === 'organ' && femaleRegisteredHeartSection) {
    // Die Organübersicht ersetzt Kammernetze. Der Herzschnitt benötigt
    // für seine Registrierung weiterhin die Grenzen der Originalkammern.
    try {
      group.userData.heartSectionReference = femaleSectionBounds(group)
        .applyMatrix4(group.matrixWorld.clone().invert());
    } catch (error) {
      group.userData.heartSectionReferenceError = error.message;
    }
  }
  if (expected) {
    const nativeMeshes = meshesOf(group);
    const nativeKeys = new Set();
    const adaptedKeys = new Set();
    let adapted = 0;
    let unassigned = 0;
    const donorIDs = new Set();
    const hidden = new Set();
    try {
      const donor = await glb(new URL('weiblich-' + id + '-ergaenzt.glb', DATA));
      const meshes = meshesOf(donor);
      if (meshes.length !== expected.adapted || meshes.some(mesh =>
        mesh.userData.donorOrigin !== donorOrigin ||
        !Object.hasOwn(expected.donorKeys, mesh.userData.id) ||
        (expected.donorKeys[mesh.userData.id] !== null &&
          expected.donorKeys[mesh.userData.id] !==
            (mesh.userData.ontologyid + ':' + (mesh.userData.anatomicalSide || 'M'))))) {
        throw Error('Zuordnung, Anzahl oder Herkunft der Ergänzungsnetze weicht ab.');
      }
      for (const mesh of meshes) {
        if (expected.donorKeys[mesh.userData.id]) donorIDs.add(mesh.userData.id);
      }
      for (const mesh of meshes) {
        const source = mesh.userData.id;
        const key = expected.donorKeys[source];
        if (!key) {
          unassigned++;
          mesh.removeFromParent();
          continue;
        }
        if (donorIDs.has(expected.hiddenDonor?.[source])) {
          mesh.removeFromParent();
          hidden.add('female-adapted:' + source);
          continue;
        }
        adaptedKeys.add(key);
        mesh.userData.id = 'female-adapted:' + source;
        mesh.material = id === 'lymph'
          ? mat({color: 0x006851, emissive: 0x004738, emissiveIntensity: .65})
          : mat({vertexColors: !!mesh.geometry.attributes.color, roughness: .85});
      }
      group.add(donor);
      adapted = meshes.length;
    } catch (error) {
      console.warn('Weibliches Ergänzungsnetz fehlt oder ist fehlerhaft:', id, error.message);
    }
    const replaced = new THREE.Group();
    for (const mesh of nativeMeshes) {
      const key = mesh.userData.id;
      if (donorIDs.has(expected.hiddenNative[key])) {
        if (id === 'organ') replaced.attach(mesh);
        else mesh.removeFromParent();
        hidden.add(key);
      } else {
        for (const identity of expected.nativeKeys[key] ?? []) nativeKeys.add(identity);
      }
    }
    if (replaced.children.length) femaleReplacedOrgans.set(group, replaced);
    const total = new Set([...nativeKeys, ...adaptedKeys]).size;
    group.userData.femaleCoverage = {
      native: nativeKeys.size, adapted: adaptedKeys.size, total, unassigned,
      hidden: [...hidden],
      complete: expected.complete && adapted === expected.adapted && nativeMeshes.length === expected.native,
    };
  }
  await applyGewebetexturen(group, 'female');
  return group;
});

const femaleEyeOrgans = once(async () => {
  const nerves = await femaleLayerAsset('nerven');
  const eyes = new THREE.Group();
  for (const mesh of meshesOf(nerves)) {
    if (femaleEyeIDs.has(mesh.userData.id)) {
      if (femaleLensIDs.has(mesh.userData.id)) {
        mesh.userData.label = anatomyRecords.female.get(mesh.userData.id)?.title ?? mesh.userData.label;
      }
      eyes.attach(mesh);
    }
  }
  return eyes;
});

const femaleSurfaceLayer = once(async id => {
  const group = await glb(new URL('weiblich-' + id + '-ergaenzt.glb', DATA));
  const meshes = meshesOf(group);
  const expected = femaleDonorLayers[id];
  const ids = new Set(meshes.map(mesh => mesh.userData.id));
  if (ids.size !== expected.adapted || meshes.length !== ids.size ||
      [...ids].some(key => !Object.hasOwn(expected.sourceMeshes, key))) {
    throw Error('Registrierte Ebene ist unvollständig: ' + id);
  }
  for (const mesh of meshes) {
    mesh.material = id === 'haare' ? mat({color: 0x493729, side: THREE.FrontSide}) : mat({color: 0xb9a894});
    mesh.userData.id = 'female-adapted:' + mesh.userData.id;
  }
  group.userData.femaleCoverage = {complete:true, total:ids.size, native:0, adapted:ids.size, unassigned:0};
  group.visible = false;
  figures.w.add(group);
  return group;
});

const femaleLayer = once(async id => {
  if (id === 'faszien' || id === 'haare') return femaleSurfaceLayer(id);
  if (id === 'haut') return femaleShell();
  const group = await femaleLayerAsset(id);
  figures.w.add(group);
  return group;
});

const sourceOrganLayer = once(async key => {
  const [figure, file] = key.split(':');
  const group = await glb(new URL(file, DATA));
  for (const mesh of meshesOf(group)) {
    mesh.material = mat({color: mesh.material.color, vertexColors: !!mesh.geometry.attributes.color, roughness: .85});
  }
  await applyGewebetexturen(group, figure === 'm' ? 'male' : 'female');
  return group;
});

const femaleOrganOverviewExtras = once(async () => {
  const [overview, reproductive] = await Promise.all([femaleLayer('organ'), femaleLayer('reproductive')]);
  return supplementFemaleOrganOverview(overview, reproductive, meshesOf(reproductive).map(mesh => mesh.userData.id));
});

const registeredFemaleBileDuct = 'female-adapted:modelle/viszera/TA2-3103-M/lod0.glb';

async function buildOrganSystems(figure, systemIDs) {
  const group = new THREE.Group();
  if (!systemIDs.length) return group;
  const spec = (await organCatalog()).figures[figure];
  const systems = spec.systems.filter(system => systemIDs.includes(system.id));
  if (systems.length !== systemIDs.length) throw Error('Organsystem fehlt: ' + systemIDs.join(', '));
  const roots = await Promise.all(spec.files.map(file =>
    file === 'organ.glb' ? maleLayer('organ') : sourceOrganLayer(figure + ':' + file)));
  const ids = new Set(systems.flatMap(system => system.ids)), found = new Set();
  figures[figure].updateWorldMatrix(true, false);
  const local = figures[figure].matrixWorld.clone().invert();
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    for (const mesh of meshesOf(root)) {
      if (!ids.has(mesh.userData.id)) continue;
      found.add(mesh.userData.id);
      const clone = mesh.clone(false);
      clone.matrix.copy(local).multiply(mesh.matrixWorld);
      clone.matrixAutoUpdate = false;
      group.add(clone);
    }
  }
  // Explicitly registered nets may be detached from the overview scene.
  // Read them from the already loaded asset only for the selected system.
  const detached = new Set(systems.flatMap(system => system.detached ?? []));
  for (const id of detached) {
    if (!ids.has(id) || found.has(id)) continue;
    const parser = organParsers.get(roots[0]);
    const index = parser?.json.nodes.findIndex(node => node.extras?.id === id) ?? -1;
    if (index < 0) continue;
    const original = await parser.getDependency('node', index);
    if (!original.isMesh || !hasLayerMesh(original)) continue;
    const mesh = original.clone(false);
    mesh.material = original.material.clone();
    mesh.material.transparent = true;
    mesh.material.opacity = .26;
    mesh.material.depthWrite = false;
    mesh.renderOrder = 2;
    group.add(mesh);
    found.add(id);
  }
  if (found.size !== ids.size) throw Error('Organsystem unvollständig: ' + systemIDs.join(', '));
  if (figure === 'w' && systemIDs.includes('leber-galle-pankreas')) {
    const organs = await femaleLayerAsset('organ');
    const duct = meshesOf(organs).find(mesh => mesh.userData.id === registeredFemaleBileDuct);
    if (!duct) throw Error('Registrierter Hauptgallengang fehlt.');
    const clone = isolatedMesh(duct);
    clone.matrix.premultiply(local);
    group.add(clone);
  }
  return group;
}

let organMenuFigure;
async function updateOrganMenu(figure, layer, current) {
  if (layer !== 'organ' && !organSystemLayer(layer)) {
    organControls.hidden = true;
    return;
  }
  const {systems} = (await organCatalog()).figures[figure];
  if (!current()) return;
  if (organMenuFigure !== figure) {
    organMenuFigure = figure;
    organSelect.replaceChildren(new Option('Übersicht', 'organ'),
      ...systems.map(system => new Option(system.title, 'organ:' + system.id)));
    organChoices.replaceChildren(...systems.map(system => {
      const field = document.createElement('label');
      const box = document.createElement('input');
      box.dataset.hilfe = 'organ-einzeln';
      box.type = 'checkbox';
      box.value = system.id;
      box.setAttribute('aria-controls', 'view');
      field.append(box, system.title);
      return field;
    }));
  }
  const ids = new Set(organSystemIDs(layer));
  for (const box of organChoices.querySelectorAll('input')) box.checked = ids.has(box.value);
  const extra = organSelect.querySelector('[data-organ-selection]');
  if (extra) extra.remove();
  if (organSystemLayer(layer) && ids.size !== 1) {
    const option = new Option(ids.size ? 'Mehrfachauswahl' : 'Keine Organsysteme', layer);
    option.dataset.organSelection = '';
    organSelect.add(option);
  }
  organSelect.value = layer;
  organControls.hidden = false;
}

async function showOrganSelection(layerID) {
  complaints.cancel();
  physiology.stop(false);
  state.ebene = layerID;
  if (!organSystemLayer(state.ebene)) home();
  const expected = request + 1;
  const layer = await show(true);
  if (!layer || request !== expected || !organSystemLayer(state.ebene)) return;
  frameAtlasBounds(new THREE.Box3().setFromObject(layer));
}

function frameAtlasBounds(bounds, direction = camera.position.clone().sub(controls.target).normalize()) {
  if (bounds.isEmpty()) { home(); return; }
  const center = bounds.getCenter(new THREE.Vector3());
  const diagonal = bounds.getSize(new THREE.Vector3()).length();
  camera.near = THREE.MathUtils.clamp(diagonal / 50, .0001, .01);
  camera.updateProjectionMatrix();
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize();
  const up = new THREE.Vector3().crossVectors(direction, right);
  let distance = camera.near * 2;
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        const corner = new THREE.Vector3(x, y, z).sub(center);
        const extent = Math.max(Math.abs(corner.dot(up)), Math.abs(corner.dot(right)) / camera.aspect);
        distance = Math.max(distance, corner.dot(direction) + Math.max(camera.near * 1.1, 1.12 * extent / half));
      }
    }
  }
  controls.target.copy(center);
  camera.position.copy(center).addScaledVector(direction, distance);
  controls.update();
}

const bodyPartsBase = new URL('bodyparts3d/', DATA);
const physiologyBodyPart = once(file => glb(new URL(file, bodyPartsBase)));
const bodyPartsRegister = once(async () => {
  const register = await get(new URL('register.json', bodyPartsBase), 'json');
  if (register.schema !== 'dht-bodyparts3d-app/1' || register.reference !== 'adult-male') {
    throw Error('BodyParts3D-Register hat ein unerwartetes Format.');
  }
  return register;
});

const specimenNames = part => ({
  de: part.nomenclature?.de || part.de || part.en,
  la: part.nomenclature?.la || part.la,
  ta2: part.nomenclature?.ta2 || part.ta2,
});
const specimenSide = part => /^Left\b/.test(part.en) ? 'L' : /^Right\b/.test(part.en) ? 'R' : 'M';
const femaleSpecimenSources = {
  'bodyparts3d-urinary': ['urinary', 'organ', 'reproductive'],
  'bodyparts3d-digestive': ['organ'],
  'bodyparts3d-larynx': ['organ', 'muskel', 'binde', 'skelett'],
  'bodyparts3d-heart': ['organ', 'gefaesse'],
};
// Seitenzuordnung der beiden weiblichen Harnleiter ist im Namensbeleg registriert.
const femaleUreterFMA = {'female:node:643': 'FMA15571', 'female:node:663': 'FMA15572'};
function isolatedMesh(mesh) {
  mesh.updateWorldMatrix(true, false);
  const copy = mesh.clone(false);
  copy.matrixAutoUpdate = false;
  copy.matrix.copy(mesh.matrixWorld);
  copy.visible = true;
  return copy;
}

const femaleSpecimenMeshes = once(async id => {
  const staged = await Promise.allSettled(femaleSpecimenSources[id].map(femaleLayerAsset));
  const sources = staged.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
  const register = await femaleRegister;
  const seen = new Set();
  return sources.flatMap(source => {
    const replaced = femaleReplacedOrgans.get(source);
    const meshes = [...meshesOf(source), ...(replaced ? meshesOf(replaced) : [])];
    const unique = meshes.filter(mesh => !seen.has(mesh.userData.id));
    for (const mesh of meshes) if (mesh.userData.id) seen.add(mesh.userData.id);
    return unique;
  }).map(mesh => {
    const {id, ontologyid, anatomicalSide} = mesh.userData;
    const record = register.get(id);
    const fma = femaleUreterFMA[id] || (/^FMA:\d+$/.test(ontologyid) ? ontologyid.replace(':', '') : '');
    const ta2 = id?.startsWith('female-adapted:') ? ontologyid
      : record?.quality === 'gesichert' ? record.ta2_id : null;
    return {mesh, fma, ta2, side: anatomicalSide ?? 'M'};
  });
});

const bodyPartsLayer = once(async key => {
  const [figure, id] = key.split(':');
  const { groups, missing: gaps } = await bodyPartsRegister();
  const { parts, colors } = groups[id];
  const isFemale = figure === 'w';
  const registered = new Map();
  if (isFemale) {
    const donor = await glb(new URL('weiblich-' + id + '.glb', DATA));
    for (const mesh of meshesOf(donor)) {
      const fma = mesh.userData.fma_id;
      if (!registered.has(fma)) registered.set(fma, []);
      registered.get(fma).push(mesh);
    }
  }
  const candidates = isFemale && parts.some(part => !registered.has(part.fma))
    ? await femaleSpecimenMeshes(id) : [];
  const concepts = new Map();
  const group = new THREE.Group();
  const missing = (await Promise.all(parts.map(async part => {
    const femaleUrethra = isFemale && part.fma === 'FMA19667';
    const names = femaleUrethra ? {de: 'Weibliche Harnröhre', la: 'Urethra feminina', ta2: 'TA2:3426'}
      : specimenNames(part);
    const title = names.de;
    const material = mat({color: pulmonaryColor(names.ta2 ?? part.ta2 ?? part.fma) ?? colors[part.color], roughness: .85});
    let assets;
    let absent = [];
    if (isFemale) {
      const side = specimenSide(part);
      const uniqueTA2 = parts.filter(other => other.ta2 === part.ta2 && specimenSide(other) === side).length === 1;
      assets = (registered.get(part.fma) ?? candidates.filter(row => femaleUrethra
        ? row.fma === 'FMA19669' || row.ta2 === 'TA2:3426'
        : row.fma === part.fma || (part.ta2 && uniqueTA2 && row.ta2 === part.ta2 && row.side === side))
        .map(({mesh}) => mesh)).map(isolatedMesh);
      if (!assets.length) {
        return part.fma === 'FMA19667' ? null : title;
      }
    } else {
      const loaded = await Promise.allSettled(part.files.map(file => glb(new URL(file, bodyPartsBase))));
      assets = loaded.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
      if (!assets.length) return title;
      absent = part.files.filter((_, i) => loaded[i].status === 'rejected');
    }
    const concept = new THREE.Group();
    const fma = femaleUrethra ? 'FMA19669' : part.fma;
    concept.name = title + ' (' + fma + ')';
    for (const asset of assets) for (const mesh of meshesOf(asset)) {
      mesh.material = material;
      mesh.userData.label = title;
      mesh.userData.id = fma;
      mesh.userData.atlasNames = [names.de, names.la, part.en].filter(Boolean);
      mesh.userData.atlasLatin = names.la;
      mesh.userData.atlasFMA = fma;
      mesh.userData.atlasTA2 = names.ta2;
    }
    concept.add(...assets);
    return {fma, concept, absent: absent.length ? title + ' (' + absent.join(', ') + ')' : ''};
  })));
  const absent = gaps.filter(gap => (figure === 'm' && gap.scope === id) ||
    figure === 'w' && id === 'bodyparts3d-urinary' && gap.id === 'female-urethra' &&
      !missing.some(entry => entry?.fma === 'FMA19669'))
    .map(gap => gap.label + ' (' + gap.reason + ')');
  for (const entry of missing) {
    if (typeof entry === 'string') absent.push(entry);
    else if (entry) {
      concepts.set(entry.fma, entry.concept);
      group.add(entry.concept);
      if (entry.absent) absent.push(entry.absent);
    }
  }
  return {group, concepts, missing: absent, total: parts.length};
});

const prepareFemaleSpecimen = once(async id => {
  try {
    const {concepts, missing, total} = await bodyPartsLayer('w:' + id);
    if (2 * concepts.size < total) {
      femaleSpecimenReasons.set(id,
        `Nur ${concepts.size} von ${total} Strukturen verfügbar. Fehlende Strukturen: ${missing.join('; ')}.`);
    }
  } catch {
    failedLayerLoads.set('w:' + id, layerLoadReason);
  }
});

// HEAD erkennt fehlende Oberflächendateien ohne Transfer oder Dekodierung.
const probeFemaleSurfaces = once(async () => {
  await Promise.all(['faszien', 'haare'].map(async id => {
    try {
      const url = new URL('weiblich-' + id + '-ergaenzt.glb', DATA);
      const response = await fetch(url, {method: 'HEAD', signal: AbortSignal.timeout(2500)});
      if (response.status === 404 || response.status === 410) failedLayerLoads.set('w:' + id, layerLoadReason);
    } catch { /* Die reguläre Ladeprüfung entscheidet, falls HEAD scheitert. */ }
  }));
});

function femaleMeshStatus(meshes) {
  const assigned = meshes.filter(mesh => mesh.visible && mesh.userData.id && !mesh.userData.namingReason);
  const adapted = assigned.filter(mesh => mesh.userData.donorOrigin).length;
  return `${assigned.length} zugeordnete Strukturen (${assigned.length - adapted} aus weiblichem Datensatz, ${adapted} ergänzt)`;
}

function frameBodyParts(front = false) {
  const bounds = new THREE.Box3();
  const meshes = [];
  for (const [fma, concept] of bodyPartsView.concepts) {
    concept.visible = !bodyPartsSelect.value || fma === bodyPartsSelect.value;
    if (concept.visible) {
      bounds.union(new THREE.Box3().setFromObject(concept));
      meshes.push(...meshesOf(concept));
    }
  }
  frameAtlasBounds(bounds, front ? new THREE.Vector3(0, 0, 1) : undefined);
  if (bodyPartsSelect.value && !bounds.isEmpty()) frameSparseLayer([]);
  view.dataset.layerMeshes = String(meshes.length);
  view.dataset.layerTextures = '0';
  const provenance = bodyPartsView.provenanceCoverage;
  status.textContent = 'BodyParts3D · ' + (state.figur === 'w' ? 'weibliche' : 'männliche') + ' Referenz · ' + meshes.length + ' Teilnetze'
    + (state.figur === 'w' ? ' · ' + femaleMeshStatus(meshes) : '')
    + (provenance?.unassigned ? ` · ${provenance.unassigned} mangels belegter Kennung ausgeblendet` : '');
  showStructureName('');
}

bodyPartsSelect.addEventListener('change', () => {
  if (bodyPartsView) frameBodyParts();
});

function showCheckedOrganSystems() {
  const ids = [...organChoices.querySelectorAll('input:checked')].map(box => box.value);
  showOrganSelection('organ:' + ids.join('+'));
}
organSelect.addEventListener('change', () => showOrganSelection(organSelect.value));
organChoices.addEventListener('change', showCheckedOrganSystems);
$('#organsysteme-alle').addEventListener('click', () => {
  for (const box of organChoices.querySelectorAll('input')) box.checked = true;
  showCheckedOrganSystems();
});

// ---------- Anzeige ----------
const sportswear = new Map();
const shell = new Map();   // figur -> Huellgruppen
async function hull(figur) {
  if (!shell.has(figur)) {
    const layers = figur === 'm' ? ['haut', 'unterhose', 'augen'] : ['haut'];
    const load = figur === 'm' ? maleLayer : femaleLayer;
    shell.set(figur, await Promise.all(layers.map(async id => {
      const group = await loadLayerMesh(figur, id, () => load(id));
      return group ?? new THREE.Group();
    })));
  }
  return shell.get(figur);
}

const outlineLayers = new Set(['organ', 'binde', 'nerven', 'gefaesse', 'lymph', 'faszien', 'urinary', 'reproductive']);
const outlineSkin = mat({color: 0xb7b5af, side: THREE.FrontSide, transparent: true, depthWrite: false});
const hairViewSkin = mat({color: 0xe6ccba, side: THREE.FrontSide});
const hairViewBeardSkin = mat({color: 0xe6ccba, side: THREE.FrontSide});
prepareSkin(hairViewBeardSkin);
const hairViewHair = mat({color: 0x493729, side: THREE.DoubleSide});
const hairViewSclera = mat({color: 0xe0dcd2});
const hairViewIris = mat({color: 0x635246});
const hairFeature = mesh => /^(?:Pili supercilii|Cilia|Barba)$/.test(mesh.userData.label);

function restoreHullMaterial(mesh) {
  if (mesh.userData.regularHullMaterial) {
    mesh.material = mesh.userData.regularHullMaterial;
    delete mesh.userData.regularHullMaterial;
  }
}

function applyHull(hairProfile, hairColor) {
  const specimen = bodyPartsLayers.has(state.ebene);
  if (specimen && state.figur !== 'w') return;
  const groups = shell.get(state.figur);
  if (!groups) return;
  const hair = state.ebene === 'haare';
  const full = state.ebene === 'haut' || hair;
  const outline = specimen || state.ebene === 'binde' || !labSelector.value &&
    (outlineLayers.has(state.ebene) || organSystemLayer(state.ebene));
  const a = full ? 1 : state.ebene === 'heart-detail' ? 0
    : specimen ? .23 : Math.max(outline ? .23 : 0, slider.value / 100);
  for (const [index, group] of groups.entries()) {
    group.visible = outline ? index === 0 : a > 0 || markerMode;
    for (const mesh of meshesOf(group)) {
      restoreHullMaterial(mesh);
      if (mesh.userData.garment) {
        mesh.visible = !outline && !sportSkin.value;
        continue;
      }
      if (mesh.userData.avatarEye) mesh.visible = !outline;
      if (outline) {
        if (mesh.userData.avatarEye) continue;
        mesh.userData.regularHullMaterial = mesh.material;
        mesh.material = outlineSkin;
        outlineSkin.opacity = a * .6;
        mesh.renderOrder = 3;
        continue;
      }
      if (hair && !mesh.userData.avatarEye) {
        mesh.userData.regularHullMaterial = mesh.material;
        if (index === 2) {
          const label = mesh.userData.label;
          mesh.visible = label === 'Iris' || label === 'Sclera';
          mesh.material = label === 'Iris' ? hairViewIris : hairViewSclera;
        } else if (hairFeature(mesh)) mesh.material = hairViewHair;
        else if (hairProfile?.beard > 0) {
          mesh.material = hairViewBeardSkin;
          applySkin(mesh, figures.m, hairProfile, false, hairColor);
        } else mesh.material = hairViewSkin;
      }
      const m = mesh.material;
      const transparent = a < 1;
      if (m.transparent !== transparent) {
        m.transparent = transparent;
        m.needsUpdate = true;
      }
      m.opacity = a * (full ? 1 : .6);
      m.depthWrite = !transparent;
      mesh.renderOrder = full ? 0 : 3;
    }
  }
}

function femaleHairFeatures(group, skinGroup) {
  if (group.userData.faceHair) return;
  const skin = meshesOf(skinGroup).find(mesh => mesh.userData.avatarSkin);
  skin.updateWorldMatrix(true, false);
  const ray = new THREE.Raycaster();
  const project = (x, y) => {
    ray.set(new THREE.Vector3(x, y, 1), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(skin, false)[0];
    return hit && group.worldToLocal(hit.point.add(new THREE.Vector3(0, 0, .0005)));
  };
  for (const eye of meshesOf(skinGroup).filter(mesh => mesh.userData.avatarEye)) {
    const center = new THREE.Box3().setFromObject(eye).getCenter(new THREE.Vector3());
    for (const [label, latin, offset, width, arc, radius] of [
      ['Augenbraue', 'Supercilium', .021, .020, .004, .0012],
      ['Wimpern', 'Cilia', .003, .012, .003, .0006],
    ]) {
      const points = Array.from({length: 13}, (_, index) => {
        const t = index / 6 - 1;
        return project(center.x + width * t, center.y + offset + arc * (1 - t * t));
      }).filter(Boolean);
      if (points.length < 2) continue;
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, radius, 5, false), hairViewHair);
      const side = center.x < 0 ? 'rechts' : 'links';
      mesh.userData = {label: label + ' ' + side, id: 'hair:' + latin + ':' + side,
        atlasNames: [label, latin], atlasLatin: latin, assetSource: 'DHT · prozedurales Haarmodell'};
      group.add(mesh);
    }
  }
  group.userData.faceHair = true;
}

function setMarkerMode(enabled) {
  markerMode = enabled;
  findingsOnFigure.setAttribute('aria-pressed', String(enabled));
  if (enabled && Number(slider.value) === 0) {
    slider.value = findingsHull;
    automaticHull = true;
  }
  if (!enabled) {
    if (automaticHull) slider.value = 0;
    automaticHull = false;
  }
}

let request = 0;
const focus = new Map();
const focusVisibility = new Map();
const focusContextMaterials = new Map();
let focusCamera;
const atlasDetail = makeAtlasDetail({view});
function clearFocus() {
  organHeart.select();
  for (const [mesh, material] of focus) {
    mesh.material.dispose();
    mesh.material = material;
  }
  focus.clear();
  for (const [mesh, material] of focusContextMaterials) {
    mesh.material.dispose();
    mesh.material = material;
  }
  focusContextMaterials.clear();
  for (const [mesh, wasVisible] of focusVisibility) mesh.visible = wasVisible;
  focusVisibility.clear();
  if (focusCamera) {
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    // Consume any pending orbit movement before restoring the saved framing.
    controls.update();
    camera.position.copy(focusCamera.position);
    controls.target.copy(focusCamera.target);
    camera.near = focusCamera.near;
    camera.zoom = focusCamera.zoom;
    camera.updateProjectionMatrix();
    focusCamera = undefined;
    controls.update();
    controls.enableDamping = damping;
  }
}

function frameSensoryFocus() {
  const bounds = new THREE.Box3();
  for (const mesh of focus.keys()) bounds.expandByObject(mesh);
  if (bounds.isEmpty()) return;
  focusCamera = {
    position: camera.position.clone(), target: controls.target.clone(),
    near: camera.near, zoom: camera.zoom,
  };
  const selected = focus.keys().next().value;
  const eyes = state.figur === 'm' ? shell.get('m')?.[2] : selected.parent;
  const center = bounds.getCenter(new THREE.Vector3());
  const context = new Set();
  if (lensID(selected.userData.id) && eyes) {
    for (const mesh of meshesOf(eyes)) {
      if (focus.has(mesh) || !/^(?:Sclera|Iris)\b/i.test(mesh.userData.label)) continue;
      const eyeBounds = new THREE.Box3().setFromObject(mesh);
      if (eyeBounds.getCenter(new THREE.Vector3()).distanceTo(center) > .027) continue;
      if (!eyes.visible && state.figur === 'm') {
        focusVisibility.set(eyes, false);
        eyes.visible = true;
      }
      context.add(mesh);
      focusContextMaterials.set(mesh, mesh.material);
      mesh.material = mat({color: mesh.material.color, transparent: true, opacity: .16, depthWrite: false});
      bounds.union(eyeBounds);
    }
  }
  for (const mesh of meshesOf(figures[state.figur])) {
    if (focus.has(mesh) || context.has(mesh) || !mesh.visible) continue;
    focusVisibility.set(mesh, true);
    mesh.visible = false;
  }
  const boundary = selected.userData.atlasTA2 === 'TA2:6780' ||
    anatomyRecords.female.get(selected.userData.id)?.aliases?.includes('TA2:6780');
  // The serrated edge is a thin ring. An oblique view reveals its individual teeth.
  const wide = camera.aspect >= 1;
  const yaw = boundary && !wide ? THREE.MathUtils.degToRad(55) : 0;
  const pitch = boundary && wide ? THREE.MathUtils.degToRad(60) : 0;
  const direction = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch),
  );
  frameAtlasBounds(bounds, direction);
  // Keep the viewpoint outside the skin and magnify with the projection.
  const distance = camera.position.distanceTo(controls.target);
  const skin = shell.get(state.figur)?.[0];
  const hullBounds = skin && new THREE.Box3().setFromObject(skin);
  const exit = hullBounds && new THREE.Ray(controls.target, direction).intersectBox(hullBounds, new THREE.Vector3());
  const outside = Math.max(.25, distance, exit ? exit.distanceTo(controls.target) + .015 : 0);
  camera.position.copy(controls.target).addScaledVector(direction, outside);
  camera.zoom *= outside / distance * (boundary && wide ? 1.22 : 1);
  camera.updateProjectionMatrix();
  controls.update();
}

function highlightMesh(mesh) {
  focus.set(mesh, mesh.material);
  mesh.material = cloneGewebematerial(mesh.material);
  mesh.material.emissive.set(0x117d77);
  mesh.material.emissiveIntensity = .75;
}

function highlightOrgans(group, label, id) {
  group.traverse(mesh => {
    if (!mesh.isMesh || (id ? mesh.userData.id !== id : mesh.userData.label !== label)) return;
    highlightMesh(mesh);
  });
  const heart = state.figur === 'm' && [...focus.keys()].find(mesh => mesh.userData.id === heartID);
  if (heart) organHeart.select(group, heart).catch(console.error);
  nameBox.textContent = label;
  nameBox.hidden = !focus.size;
  return focus.size > 0;
}

async function focusStudyOrgan(id, label) {
  physiology.stop(false);
  clearFocus();
  nameBox.hidden = true;
  if (id === 'all') return false;
  complaints.cancel();
  state.ebene = 'organ';
  const expected = request + 1;
  const layer = await show();
  return layer && expected === request ? highlightOrgans(layer, label) : false;
}
const study = mountStudy(focusStudyOrgan);
function neighboringOrgans() {
  const mesh = focus.keys().next().value;
  if (!mesh?.parent) return [];
  const center = item => new THREE.Box3().setFromObject(item).getCenter(new THREE.Vector3());
  const origin = center(mesh);
  const known = new Map();
  const layer = figures[state.figur].children.find(node => node.visible && !shell.get(state.figur)?.includes(node) && node !== complaints.roots[state.figur]);
  layer?.traverse(item => {
    const label = item.userData.label;
    if (!item.isMesh || !label || label === mesh.userData.label) return;
    const distance = center(item).distanceToSquared(origin);
    if (!known.has(label) || known.get(label) > distance) known.set(label, distance);
  });
  return [...known].sort((a, b) => a[1] - b[1]).slice(0, 4).map(([label]) => label);
}

async function loadAtlasFocusAsset(entry, figure) {
  const url = new URL('./netze/' + entry.focusAsset, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw Error(`Originalnetz fehlt (${response.status}).`);
  const bytes = await response.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const checksum = Array.from(hash, value => value.toString(16).padStart(2, '0')).join('');
  if (bytes.byteLength !== entry.bytes || checksum !== entry.sha256) throw Error('Prüfsumme des Originalnetzes weicht ab.');
  const {scene} = await parse(bytes, url);
  const [mesh, ...rest] = meshesOf(scene);
  if (!mesh || rest.length || mesh.geometry.index?.count !== entry.triangles * 3) throw Error('Originalnetz ist unvollständig.');
  if (entry.doubleSided) mesh.material.side = THREE.DoubleSide;
  mesh.userData.id = entry.id;
  mesh.userData.label = entry.title;
  await applyGewebetexturen(scene, figure);
  mesh.visible = false;
  return mesh;
}

async function showAtlasStructure(entry, figure) {
  if (figure !== (state.figur === 'm' ? 'male' : 'female')) return null;
  const layerID = figure === 'male' && organLayers.has(entry.layer) ? 'organ' : entry.layer;
  const supported = new Set([
    'haut', 'muskel', 'skelett', 'organ', 'binde', 'nerven', 'gefaesse', 'lymph',
    'faszien', 'urinary', 'reproductive',
  ]);
  if (!supported.has(layerID) && !(figure === 'female' && layerID === 'haare')) return null;
  physiology.stop(false);
  complaints.cancel();
  state.ebene = layerID;
  const expected = request + 1;
  const layer = await show(figure === 'female' && layerID === 'organ' && femaleOverviewVisible);
  if (expected !== request) return null;
  const meshIDs = new Set(entry.web);
  const hullGroups = shell.get(state.figur);
  const eyes = figure === 'male' && layerID === 'organ' ? hullGroups?.[2] : null;
  const eyeFocus = eyes && meshesOf(eyes).some(mesh => meshIDs.has(mesh.userData.id));
  const group = eyeFocus ? eyes : layer ?? hullGroups?.[0];
  if (eyeFocus && !eyes.visible) {
    focusVisibility.set(eyes, false);
    eyes.visible = true;
  }
  if (group && entry.focusAsset && !meshesOf(group).some(mesh => mesh.userData.id === entry.id)) {
    let mesh;
    try { mesh = await loadAtlasFocusAsset(entry, figure); }
    catch (error) {
      if (expected === request) status.textContent = 'Das Originalnetz konnte nicht geladen werden.';
      console.warn('Originalnetz:', error.message);
      return null;
    }
    if (expected !== request) {
      mesh.geometry.dispose();
      mesh.material.dispose();
      return null;
    }
    group.add(mesh);
  }
  const related = [];
  let center;
  group?.traverse(mesh => {
    if (!mesh.isMesh || !mesh.userData.id) return;
    const bounds = new THREE.Box3().setFromObject(mesh);
    const position = bounds.getCenter(new THREE.Vector3());
    if (meshIDs.has(mesh.userData.id)) {
      if (!mesh.visible && entry.focusAsset) {
        focusVisibility.set(mesh, false);
        mesh.visible = true;
      }
      focus.set(mesh, mesh.material);
      mesh.material = cloneGewebematerial(mesh.material);
      if (eyeFocus) mesh.material.opacity = 1;
      if (!entry.useSourceColors) {
        mesh.material.emissive.set(0x117d77);
        mesh.material.emissiveIntensity = .75;
      }
      center ??= position;
    } else {
      related.push({ id: mesh.userData.id, position });
    }
  });
  if (!center) return null;
  if (entry.web.some(sensoryInterior)) {
    frameSensoryFocus();
  } else if (entry.isolateInFigure) {
    focusCamera = {
      position: camera.position.clone(), target: controls.target.clone(),
      near: camera.near, zoom: camera.zoom,
    };
    for (const mesh of meshesOf(figures[state.figur])) {
      if (focus.has(mesh) || !mesh.visible) continue;
      focusVisibility.set(mesh, mesh.visible);
      mesh.visible = false;
    }
    const bounds = new THREE.Box3();
    for (const mesh of focus.keys()) bounds.expandByObject(mesh);
    frameAtlasBounds(bounds);
  }
  const metadata = focus.keys().next().value?.userData;
  const record = figure === 'female' && entry.focusAsset ? (await femaleRegister).get(entry.id) : undefined;
  if (expected !== request) return null;
  const verified = record?.quality === 'gesichert' && record.mapping_scope === 'named_concept' &&
    record.names?.de === entry.title;
  const nomenclature = verified ? {
    ...metadata,
    atlasLatin: metadata?.atlasLatin || entry.ta2Latin || entry.latin || record.names.la,
    atlasTA2: metadata?.atlasTA2 || entry.ta2 || record.ta2_id,
  } : metadata;
  showStructureName(entry.title, entry.id, verified ? undefined : entry.namingReason, entry.title, nomenclature);
  showOrganLabs(entry.title, entry.id);
  return related.sort((a, b) => a.position.distanceToSquared(center) - b.position.distanceToSquared(center))
    .map(item => item.id);
}

const openFindingMarker = (...args) => findings.openMarker(...args);
const findingMarkers = mountFindingMarkers(view, openFindingMarker);
const donorFindingMarkers = mountFindingMarkers(view, openFindingMarker);
const findings = mountFindings(focusStudyOrgan, () => complaints.entries(), neighboringOrgans,
  id => complaints.show(id), { figure: () => state.figur === 'm' ? 'male' : 'female',
    show: showAtlasStructure, prepareFemaleCatalog, loadStructureCatalog,
    entry: id => structureNames.get(id),
    experiments: (entry, figure) => relatedLabs('', figure === 'male' ? 'm' : 'w', entry.physiology),
    openLab: openAnatomyLab }, cards => {
  findingMarkers.set(cards);
  donorFindingMarkers.set(cards);
});
const complaints = mountComplaints({
  stage: view,
  figures,
  selectedFigure: () => state.figur,
  onChange: () => findings.complaintsChanged(),
  async showBody(figure, point) {
    physiology.stop(false);
    const switched = state.figur !== figure;
    state.figur = figure;
    if (switched) findings.figureChanged();
    state.ebene = 'haut';
    const expected = request + 1;
    await show();
    if (expected !== request || !point || document.body.dataset.ready !== figure + '-haut') return;
    controls.target.copy(point.position);
    camera.position.copy(point.position).addScaledVector(point.normal, .55);
    controls.update();
    view.scrollIntoView({ block: 'center' });
  },
});
for (const figure of ['m', 'w']) figures[figure].add(complaints.roots[figure]);
let femaleOverviewVisible = false;

const anatomyPanel = mountAnatomyPanel($('#anatomie-lerninhalt'), revealAnatomy);
const anatomyTopics = {
  'w-organ': 'weibliche-organuebersicht',
  'w-reproductive': 'weibliche-organuebersicht',
  'w-urinary': 'weibliche-harnwege',
  'm-haare': 'kopfverformung',
};

async function revealAnatomy(topic, layer, ids, selected) {
  complaints.cancel();
  physiology.stop(false);
  state.ebene = layer;
  const expected = request + 1;
  const group = await show(true, {topic, selected});
  if (!group || request !== expected) return;
  const bounds = new THREE.Box3();
  group.updateWorldMatrix(true, true);
  group.traverse(mesh => {
    if (!mesh.isMesh || !ids.includes(mesh.userData.id)) return;
    bounds.union(new THREE.Box3().setFromObject(mesh));
    focus.set(mesh, mesh.material);
    mesh.material = cloneGewebematerial(mesh.material);
    mesh.material.emissive.set(0x117d77);
    mesh.material.emissiveIntensity = .75;
  });
  const found = !bounds.isEmpty();
  if (bounds.isEmpty() && layer !== 'haut') bounds.setFromObject(group);
  if (!bounds.isEmpty()) {
    const direction = topic === 'atlas-detail' && selected === 'atlas-c1' && found
      ? new THREE.Vector3(.26, .76, .60).normalize() : undefined;
    frameAtlasBounds(bounds, direction);
  }
  if (group === shell.get(state.figur)?.[0] || layer === 'haare') return;
  if (!found) return;
  // Isolieren wie bei der vorhandenen Strukturfokussierung.
  group.traverse(mesh => {
    if (!mesh.isMesh || focus.has(mesh)) return;
    focusVisibility.set(mesh, mesh.visible);
    mesh.visible = false;
  });
}

async function show(manualAnatomy = false, lesson, visionLab = false, recovering = false) {
  const mine = ++request;
  const previous = document.body.dataset.ready?.split(/-(.*)/);
  status.textContent = (state.figur === 'w' ? 'Weibliche' : 'Männliche') + ' Figur wird geladen …';
  for (const button of document.querySelectorAll('[data-figur]')) {
    button.setAttribute('aria-pressed', button.dataset.figur === state.figur);
  }
  if (state.figur === 'w') {
    // Die Hülle unabhängig von den Verfügbarkeitsprüfungen für das Menü laden.
    await Promise.all([
      hull('w'), loadStructureCatalog().catch(() => null), probeFemaleSurfaces(),
      ...[...bodyPartsLayers].map(prepareFemaleSpecimen),
    ]);
  }
  if (mine !== request) return;
  const requestedLayer = state.ebene;
  if (layerUnavailableReason(state.figur, state.ebene)) state.ebene = 'haut';
  if (state.ebene === 'haut' && layerUnavailableReason(state.figur, 'haut')) state.ebene = 'skelett';
  const {figur, ebene} = state;
  if (manualAnatomy && !lesson && !recovering && requestedLayer === ebene) {
    try { localStorage.setItem(atlasPreference, JSON.stringify(state)); } catch { /* Sitzungsauswahl bleibt aktiv. */ }
  }
  const active = editorActive ? editorDraft : avatar;
  const profile = active && (figur === 'w') === profileIsFemale(active) ? active : undefined;
  atlasDetail.setView(null);
  innervation.clear();
  void showTissueProfiles();
  void layerAnatomy.show(ebene, figur);
  if (ebene !== 'organ' && markerMode) setMarkerMode(false);
  clearFocus();
  selectAtlasZoom();
  nameBox.hidden = true;
  delete nameBox.dataset.structureId;
  showOrganLabs();
  for (const control of document.querySelectorAll('[data-female-lab], [data-male-lab]')) {
    control.hidden = control.disabled = (figur !== 'w' && control.hasAttribute('data-female-lab')) ||
      (figur !== 'm' && control.hasAttribute('data-male-lab'));
  }
  for (const [option, label, layer] of detailOptions) {
    const reason = layerUnavailableReason(figur, layer);
    option.disabled = !!reason;
    option.textContent = reason ? label + ' · ' + reason : label;
  }
  appearanceField.hidden = figur !== 'm' || !appearanceAvailable;
  refreshLabDirectory();
  const layerButtons = document.querySelectorAll('[data-ebene]');
  function markLayerReady() {
    for (const b of layerButtons) {
      b.setAttribute('aria-pressed', b.dataset.ebene === ebene ||
        (b.dataset.ebene === 'organ' && organSystemLayer(ebene)));
    }
    document.body.dataset.ready = `${figur}-${ebene}`;
    atlasSearch.disabled = !!labSelector.value;
  }
  for (const b of layerButtons) {
    const reason = layerUnavailableReason(figur, b.dataset.ebene);
    b.disabled = !!reason;
    b.title = reason;
    const note = b.querySelector('.ebenengrund');
    if (note) {
      note.textContent = reason.split(' Fehlende Strukturen:')[0];
      note.hidden = !reason;
    }
  }
  updateEarReference(figur === 'w' && ebene === 'skelett');
  const depthIndex = depthButtons.findIndex(button => button.dataset.ebene === (organSystemLayer(ebene) ? 'organ' : ebene));
  if (depthIndex >= 0) {
    depth.value = depthIndex;
    depth.setAttribute('aria-valuetext', depthButtons[depthIndex].textContent);
  }
  async function recoverUnavailable() {
    if (mine !== request) return;
    if (recovering && layerUnavailableReason(figur, 'haut') && layerUnavailableReason(figur, 'skelett')) {
      status.textContent = layerLoadReason;
      return;
    }
    state.ebene = previous?.[0] === figur && !layerUnavailableReason(figur, previous[1])
      ? previous[1] : 'haut';
    await show(manualAnatomy, undefined, false, true);
  }
  const source = bodyPartsLayers.has(ebene);
  if (!source && bodyPartsRoot.children.length) home();
  bodyPartsView = undefined;
  bodyPartsRoot.clear();
  bodyPartsControls.hidden = true;
  $('#bodyparts3d-note').hidden = !source;
  $('#ganz').textContent = source ? 'Ganzes Präparat' : 'Ganze Figur';
  slider.disabled = source || ebene === 'haare' || ebene === 'haut' || ebene === 'heart-detail';
  document.body.dataset.ready = '';
  resetAtlasSearch();
  try {
    if (source) {
      figures.m.visible = figures.w.visible = false;
      organControls.hidden = true;
      anatomyPanel.hide();
      view.dataset.femaleOrganOverviewExtra = '0';
      femaleOverviewVisible = false;
      const specimen = figur === 'w' ? await bodyPartsLayer(figur + ':' + ebene)
        : await loadLayerMesh(figur, ebene, () => bodyPartsLayer(figur + ':' + ebene), value => value.group);
      if (mine !== request) return;
      if (!specimen) return recoverUnavailable();
      if (figur === 'w') {
        const register = await bodyPartsRegister();
        if (mine !== request) return;
        const proof = register.nodeProvenance?.[`weiblich-${ebene}.glb`];
        if (proof) specimen.provenanceCoverage = {
          total: new Set(Object.values(proof.nodes).map(row => row.fma || row.ta2)).size,
          unassigned: Object.keys(proof.unassigned).length,
        };
      }
      bodyPartsView = specimen;
      $('#bodyparts3d-note').textContent = specimen.missing.length
        ? 'Fehlende Strukturen: ' + specimen.missing.join('; ') + '.'
        : 'Alle Strukturen aus dem Präparatregister sind verfügbar.';
      bodyPartsRoot.add(specimen.group);
      if (figur === 'w') {
        const groups = await hull(figur);
        if (mine !== request) return;
        figures.w.scale.setScalar(1);
        for (const group of groups) group.traverse(restoreAvatarGeometry);
        for (const group of figures.w.children) group.visible = groups.includes(group);
        figures.w.visible = true;
        applyHull();
      }
      bodyPartsSelect.replaceChildren(new Option('Alle Teilnetze', ''),
        ...Array.from(specimen.concepts, ([fma, concept]) => new Option(concept.name, fma)));
      bodyPartsControls.hidden = false;
      frameBodyParts(true);
      markLayerReady();
      return specimen.group;
    }
    const [shellGroups] = await Promise.all([hull(figur), loadStructureCatalog().catch(() => null)]);
    if (ebene === 'haut' && layerUnavailableReason(figur, ebene)) return recoverUnavailable();
    const variants = figur === 'm' ? await maleAppearances() : null;
    const variant = variants?.find(candidate => candidate.id === (profile ? 'atlas' : appearanceSelect.value));
    const showHair = appearanceAvailable && (ebene === 'haut' || ebene === 'haare');
    const hair = !showHair ? null : ebene === 'haare'
      ? await loadLayerMesh(figur, ebene, () => figur === 'w' ? femaleSurfaceLayer('haare') : maleHair('atlas'))
      : await (profile ? avatarHair(figur + ':' + profile.hair) : variant ? maleHair(variant.id) : Promise.resolve(null))
        .catch(() => null);
    if (ebene === 'haare' && !hair) return recoverUnavailable();
    const detail = ['heart-detail', 'hormone'].includes(ebene);
    const selectedOrgans = ebene === 'male-kidney' ? ['harnorgane']
      : ebene === 'liver-detail' ? ['leber-galle-pankreas']
      : organSystemLayer(ebene) ? organSystemIDs(ebene) : null;
    const eyeOrgans = figur === 'w' && (ebene === 'organ' || ebene === 'nerven')
      ? await femaleEyeOrgans().catch(() => null) : null;
    const layer = ebene === 'haare' ? hair : ebene === 'haut' ? null
      : ebene === 'heart-detail' && (figur === 'm' || femaleRegisteredHeartSection)
        ? await detailLayer(figur + ':' + ebene)
        : selectedOrgans?.length === 0 ? await buildOrganSystems(figur, selectedOrgans)
        : await loadLayerMesh(figur, ebene, () => detail ? detailLayer(figur + ':' + ebene)
          : selectedOrgans ? buildOrganSystems(figur, selectedOrgans)
          : (figur === 'm' ? maleLayer : femaleLayer)(ebene));
    if (mine !== request) return;
    if (ebene !== 'haut' && !layer) return recoverUnavailable();
    const topic = lesson?.topic ?? anatomyTopics[figur + '-' + ebene];
    const course = topic ? await loadAnatomy(topic) : null;
    if (mine !== request) return;
    const extra = supplementFemaleOrganOverview.available !== false && manualAnatomy && figur === 'w' && ebene === 'organ' && !markerMode && !complaints.active()
      ? await femaleOrganOverviewExtras().catch(error => {
        console.warn('Weibliche Organübersicht bleibt im bisherigen Umfang:', error.message);
        return null;
      }) : null;
    if (mine !== request) return;
    await updateOrganMenu(figur, ebene, () => mine === request);
    if (mine !== request) return;
    if (eyeOrgans) {
      if (ebene === 'organ' || visionLab) layer.add(eyeOrgans);
      else if (eyeOrgans.parent === layer) layer.remove(eyeOrgans);
    }
    selectedOrganMeshes?.traverse(restoreAvatarGeometry);
    selectedOrganMeshes?.removeFromParent();
    selectedOrganMeshes = selectedOrgans ? layer : null;
    if (selectedOrganMeshes) figures[figur].add(selectedOrganMeshes);
    figures.m.visible = figur === 'm'; figures.w.visible = figur === 'w';
    const morphGroups = [...shellGroups, ebene === 'haare' ? null : layer];
    const avatarGroups = [...morphGroups, hair, extra];
    for (const group of avatarGroups) group?.traverse(restoreAvatarGeometry);
    if (ebene === 'haare' && figur === 'w' && !hair.userData.faceHair) {
      figures.w.scale.setScalar(1);
      femaleHairFeatures(hair, shellGroups[0]);
    }
    if (variant && profile) applyHeadAppearance(morphGroups, {id: 'atlas'});
    figures[figur].scale.setScalar(avatarScale(profile));
    const sport = ebene === 'haut' && profile && (profile.clothing || profile.age < .163);
    sportSkin.value = !!sport;
    const oldClothing = sportswear.get(figur);
    if (oldClothing) {
      oldClothing.traverse(restoreAvatarGeometry);
      disposeSportClothing(oldClothing);
      sportswear.delete(figur);
    }
    for (const group of shellGroups) for (const mesh of meshesOf(group)) {
      restoreHullMaterial(mesh);
      if (mesh.userData.garment) mesh.visible = !sport;
    }
    const t = profile?.hairColor ?? .4;
    const hairColor = pigment(profile, 'hair',
      srgb(.18 + .76*t, .15 + .58*t, .14 + .43*t).lerp(srgb(.96,.94,.90), profile?.gray ?? 0));
    const irisColor = profile && pigment(profile, 'iris',
      srgb(.31-.23*profile.eyes,.17+.16*profile.eyes,.10+.34*profile.eyes));
    if (profile && hair && ebene === 'haut') {
      const first = hair.children[0];
      if (!first.userData.avatarScalp) {
        const covered = profile.hair === 'hijab' || profile.hair === 'turban';
        first.material.color.copy(hairColor);
        if (covered) first.material.color.set(profile.headwear ?? '#686a6b');
        if (first.userData.stockShort) {
          styleAvatarHair(first, profile);
          const darkHair = 1 - THREE.MathUtils.smoothstep(
            Math.max(hairColor.r, hairColor.g, hairColor.b), .002, .018);
          first.material.metalness = darkHair * .72;
          first.material.color.lerp(pigment(profile, 'skin', srgb(.64,.42,.30)),
            (1 - profile.density) * (.28 - .22 * darkHair));
        } else styleAvatarHair(first, covered ? {...profile, density: .85, curl: 0} : profile);
      }
      for (const piece of hair.children) {
        if (piece.userData.avatarScalp) applySkin(piece, figures[figur], profile, false, hairColor);
        else if (piece !== first) piece.visible = profile.density > 0;
      }
    }
    if (shellGroups[0]) for (const mesh of meshesOf(shellGroups[0])) {
      if (figur === 'm' || mesh.userData.avatarSkin) applySkin(mesh, figures[figur], profile, sport, hairColor);
      else if (mesh.userData.avatarEye) applyIris(mesh, ebene === 'haare' ? hairViewIris.color : irisColor);
    }
    if (variant && !profile) applyHeadAppearance(morphGroups, variant);
    if (figur === 'm') for (const mesh of meshesOf(shellGroups[2])) {
      // The anatomical cornea and anterior segment are opaque in the atlas.
      // Keep them in anatomical views and expose the iris in the avatar.
      const iris = /iris/i.test(mesh.name + mesh.userData.label);
      const opaque = ['Cornea', 'Segmentum anterius bulbi oculi'].includes(mesh.userData.label);
      mesh.visible = !opaque || !profile || ebene !== 'haut';
      if (profile && ebene === 'haut' && mesh.userData.label === 'Sclera') {
        mesh.userData.avatarSclera ??= mesh.material.clone();
        mesh.userData.atlasSclera ??= mesh.material;
        mesh.material = mesh.userData.avatarSclera;
        mesh.material.vertexColors = false;
        mesh.material.color.set('#ddd6ca');
      } else if (mesh.userData.atlasSclera) mesh.material = mesh.userData.atlasSclera;
      if (iris) {
        if (profile) {
          if (!mesh.userData.avatarOriginalIris) {
            mesh.userData.avatarOriginalIris = mesh.material;
            mesh.userData.avatarIris = mesh.material.clone();
            mesh.userData.avatarIris.vertexColors = false;
          }
          mesh.material = mesh.userData.avatarIris;
          mesh.material.color.copy(irisColor);
          mesh.material.metalness = 1 - THREE.MathUtils.smoothstep(
            Math.max(irisColor.r, irisColor.g, irisColor.b), .002, .018);
        } else if (mesh.userData.avatarOriginalIris) mesh.material = mesh.userData.avatarOriginalIris;
      }
    }
    const beardShell = figur === 'm' && ebene === 'haut' && shellGroups[0]
      ? avatarBeardShell(shellGroups[0], figures[figur], profile, hairColor) : null;
    if (beardShell) {
      beardShell.traverse(restoreAvatarGeometry);
      avatarGroups.push(beardShell);
    }
    let outfit;
    if (sport) {
      const skins = meshesOf(shellGroups[0]).filter(mesh => figur === 'm' || mesh.userData.avatarSkin);
      outfit = sportClothing(skins, profile, figur === 'w');
      sportswear.set(figur, outfit);
      figures[figur].add(outfit);
      avatarGroups.push(outfit);
    }
    if (extra && !extra.parent) figures.w.add(extra);
    if (profile) {
      const root = figures[figur];
      root.updateWorldMatrix(true, true);
      // Platzhalter bleiben im Atlasregister. Nur ihre singuläre Matrix
      // ist für die Verformung nicht invertierbar.
      const deformable = avatarGroups.filter(Boolean).flatMap(meshesOf).filter(mesh => {
        const determinant = mesh.matrixWorld.determinant();
        return Number.isFinite(determinant) && determinant !== 0;
      });
      morphAvatarGeometry([{traverse: visit => deformable.forEach(visit)}], root, profile);
    }
    const accessory = avatarAccessory(figures[figur], ebene === 'haut' ? profile : null);
    const keep = new Set([...shellGroups, layer, hair, extra, outfit, beardShell, accessory, complaints.roots[figur]]);
    for (const g of figures[figur].children) g.visible = keep.has(g);
    femaleOverviewVisible = !!extra;
    view.dataset.femaleOrganOverviewExtra = String(extra?.userData.additionalOrganIDs ?? 0);
    if (ebene === 'organ') {
      findingMarkers.attach(figur, layer);
      if (figur === 'w') attachDonorMarkers(donorFindingMarkers, layer);
    }
    const hairProfile = ebene === 'haare' && figur === 'm' && profile?.beard > 0
      ? {...profile, density: 0, age: 0, skin: .5, pigments: {skin: '#e6ccba'},
        pigmentGain: undefined, pigmentSliders: undefined}
      : undefined;
    applyHull(hairProfile, hairColor);
    const layerMeshCount = meshesOf(layer ?? shellGroups[0]).length;
    const coverage = figur === 'w' && layer?.userData.femaleCoverage;
    const partial = layer && ebene !== 'haare' && !labSelector.value && !coverage?.complete
      ? figur === 'w' ? 'Weibliche Teilansicht – nicht alle Strukturen sind vorhanden.'
        : 'Männliche Teilansicht – nicht alle Strukturen sind vorhanden.'
      : '';
    const provenance = figur === 'w' && femaleDonorLayers[ebene]?.provenanceCoverage;
    const unassigned = provenance?.unassigned ?? coverage?.unassigned ?? 0;
    const femaleStatus = figur === 'w'
      ? 'Weibliche Figur: ' + femaleMeshStatus(visibleAtlasMeshes().targets) + '.' : '';
    status.textContent = figur === 'w' && ebene === 'lymph' ? [partial, layerMeshCount + ' Lymphnetze verfügbar.', femaleStatus].filter(Boolean).join(' ')
      : figur === 'w' ? [
        femaleStatus,
        unassigned ? `${unassigned} Netze mangels belegter FMA-/TA2-Kennung ausgeblendet.` : '',
        ebene === 'organ' && supplementFemaleOrganOverview.available === false
          ? 'Ergänzende Organübersicht: ' + detailUnavailable : '',
        partial,
      ].filter(Boolean).join(' ')
      : ebene === 'haare' && !hair ? 'Bei dieser Aussehensvariante ist kein Kopfhaar ausgewählt.' : partial;
    atlasDetail.setView(figures[figur], selectedOrgans ? 'organ' : ebene, layer, variant);
    if (course) anatomyPanel.show(topic, course, figur, lesson?.selected);
    else anatomyPanel.hide();
    view.dataset.layerMeshes = String(layerMeshCount);
    view.dataset.layerTextures = String(meshesOf(layer ?? shellGroups[0])
      .filter(mesh => mesh.userData.gewebetextur).length);
    if (manualAnatomy && !lesson && !markerMode && !labSelector.value) {
      frameAtlasLayer(layer ?? shellGroups[0], ebene);
    }
    markLayerReady();
    return lesson && ebene === 'haut' ? shellGroups[0] : layer;
  } catch (e) {
    if (mine !== request) return;
    console.error(e);
    status.textContent = 'Diese Ansicht konnte nicht geladen werden.';
  }
}

function frameAtlasLayer(group, layer) {
  const bounds = new THREE.Box3();
  group.updateWorldMatrix(true, true);
  group.traverseVisible(mesh => {
    if (mesh.isMesh && !mesh.userData.garment) bounds.union(new THREE.Box3().setFromObject(mesh));
  });
  if (layer === 'lymph' || layer === 'binde') {
    // Die dünn verteilten Knoten bleiben im Bezug zur ganzen Figur.
    const skin = shell.get(state.figur)?.[0];
    if (skin) bounds.union(new THREE.Box3().setFromObject(skin));
  }
  if (layer === 'haare' && camera.aspect < 1) {
    const skin = shell.get(state.figur)?.[0];
    if (skin) bounds.union(new THREE.Box3().setFromObject(skin));
  } else if (layer === 'haare' && !bounds.isEmpty()) {
    // Der Bildausschnitt reicht von der Kopfbehaarung bis ins Gesicht.
    const size = bounds.getSize(new THREE.Vector3());
    bounds.min.y -= size.y;
    bounds.max.z += .025;
    // Auch nach einer Vierteldrehung bleibt die Nasenspitze im Telefonbild.
    const extraWidth = Math.max(0, (size.z + .025 - size.x) / 2);
    bounds.min.x -= extraWidth;
    bounds.max.x += extraWidth;
  }
  frameAtlasBounds(bounds, new THREE.Vector3(0, 0, 1));
}

function frameSparseLayer(hullGroups) {
  // Bei weit verteilten, dünnen Strukturen auf den am stärksten belegten
  // Ausschnitt einzoomen. Die Hülle beeinflusst die Motivauswahl nicht.
  const visible = hullGroups.map(group => group.visible);
  for (const group of hullGroups) group.visible = false;
  const thumbnail = document.createElement('canvas');
  thumbnail.width = thumbnail.height = 64;
  const context = thumbnail.getContext('2d', { willReadFrequently: true });
  const background = scene.background.getRGB(new THREE.Color(), THREE.SRGBColorSpace);
  let best = { count: 0, target: controls.target.clone(), position: camera.position.clone() };
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      renderer.render(scene, camera);
      context.drawImage(renderer.domElement, 0, 0, 64, 64);
      const pixels = context.getImageData(0, 0, 64, 64).data;
      const tiles = Array.from({ length: 16 }, () => ({ count: 0, x: 0, y: 0 }));
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const difference = Math.abs(pixels[i] - background.r * 255) +
          Math.abs(pixels[i + 1] - background.g * 255) + Math.abs(pixels[i + 2] - background.b * 255);
        if (difference <= 22) continue;
        const x = (i / 4) % 64, y = Math.floor(i / 256);
        const tile = tiles[Math.floor(y / 16) * 4 + Math.floor(x / 16)];
        tile.count++;
        tile.x += x;
        tile.y += y;
        count++;
      }
      if (count > best.count) best = { count, target: controls.target.clone(), position: camera.position.clone() };
      if (count / 4096 >= .032 || !count) break;
      const tile = tiles.reduce((a, b) => a.count >= b.count ? a : b);
      const offset = camera.position.clone().sub(controls.target);
      const halfHeight = offset.length() * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      controls.target.x += (tile.x / tile.count / 32 - 1) * halfHeight * camera.aspect;
      controls.target.y += (1 - tile.y / tile.count / 32) * halfHeight;
      camera.position.copy(controls.target).addScaledVector(offset, .72);
      controls.update();
    }
  } finally {
    controls.target.copy(best.target);
    camera.position.copy(best.position);
    controls.update();
    hullGroups.forEach((group, index) => { group.visible = visible[index]; });
    renderer.render(scene, camera);
  }
}

function home() {
  camera.near = .01;
  camera.updateProjectionMatrix();
  controls.target.set(0, .88, 0);
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.position.set(0, .88, Math.max(.98 / half, .48 / (half * camera.aspect)));
  controls.update();
}
let anatomyView;
const organLab = $('#organ-lab');
function showOrganLabs(structure = '', id) {
  const figure = state.figur === 'm' ? 'male' : 'female';
  const linkedIDs = structureNames.get(id)?.physiology ?? meshLabIDs[figure].get(id);
  const experiments = relatedLabs(structure, state.figur, linkedIDs);
  organLab.replaceChildren(new Option('Lehrversuch zum Organ öffnen', ''));
  for (const experiment of experiments) organLab.add(new Option(experiment.title, `lab-${experiment.id}`));
  organLab.hidden = experiments.length === 0;
}
organLab.addEventListener('change', () => {
  if (!organLab.value) return;
  openAnatomyLab(organLab.value.slice(4), organLab);
});
function openAnatomyLab(id, opener) {
  $('#physiologie').open = true;
  openLab(id, undefined, opener);
}
const cardiacPanel = heartPanel($('#herz-lehrmodell'));
const heartSectionPanel = mountHeartSection(cardiacPanel.element, view);
let activeHeartDetail;
const rawHeartAssets = once(async () => {
  const groups = await Promise.all(['organ', 'gefaesse'].map(name => glb(new URL(name + '.glb', DATA))));
  for (const group of groups) group.updateWorldMatrix(true, true);
  return groups;
});
cardiacPanel.mountHeart = async (layer, config) => {
  const [organ, vascular] = await rawHeartAssets();
  layer.updateWorldMatrix(true, true);
  const figure = state.figur;
  const body = shell.get(figure)?.[0];
  let femaleBounds = null;
  if (figure === 'w') {
    const organLayer = await femaleLayerAsset('organ');
    const reference = organLayer.userData.heartSectionReference;
    if (!reference) throw new Error(organLayer.userData.heartSectionReferenceError);
    organLayer.updateWorldMatrix(true, false);
    femaleBounds = reference.clone().applyMatrix4(organLayer.matrixWorld);
  }
  body?.updateWorldMatrix(true, true);
  return { beat: beatingHeart(layer, organ, vascular, config), sectionPanel: heartSectionPanel, body, femaleBounds };
};
const organHeartControls = document.createElement('div');
organHeartControls.hidden = true;
organHeartControls.className = 'herz-organ-takt';
organHeartControls.innerHTML = '<button data-hilfe="herz-pause" type="button">Pausieren</button> <label>Herzfrequenz <input data-hilfe="herz-frequenz" type="range" min="30" max="220" value="60"> <output>60 / min</output></label>';
nameBox.after(organHeartControls);
const organHeart = organHeartbeat(organHeartControls, once(async () => {
  const [vascular, config, rates] = await Promise.all([
    rawHeartAssets().then(([, vascular]) => vascular), loadHeartConfig(), fetch(new URL('./vitalherzphasen.json', import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Zyklusdaten nicht erreichbar');
      return response.json();
    }),
  ]);
  return { vascular, config, rates: rates.rates };
}));
const labSelector = $('#physio-ablauf');
const detailOptions = [['heart-detail', 'heart-detail']].map(([mode, layer]) => {
  const option = labSelector.querySelector(`[value="${mode}"]`);
  return [option, option.textContent, layer];
});
populatePhysiologyTopics(labSelector);
populateLabMenu(labSelector);
function openLab(id, pathID, opener) {
  const previousFocus = document.activeElement;
  const focusMayBeRemoved = previousFocus === organLab || $('#physio-lab-panel').contains(previousFocus);
  labSelector.value = 'lab-' + id;
  labSelector.dispatchEvent(new CustomEvent('change', {
    bubbles: true,
    detail: { pathID, opener, previousFocus, focusMayBeRemoved },
  }));
}
const refreshLabDirectory = populateLabDirectory($('#lab-directory'), () => state.figur, openLab);
for (const mode of ['pulswelle', 'gefaessfluss', 'zyklus', ...rechenketten]) {
  const button = $('#physio-' + mode + '-open');
  button?.addEventListener('click', () => {
    labSelector.value = mode;
    labSelector.dispatchEvent(new Event('change'));
  });
}
function maleSystemicFlow(binding, animation) {
  const tracks = [];
  for (const mesh of binding.targets) {
    const record = anatomyRecords.male.get(mesh.userData.id) ?? meshNames.male.get(mesh.userData.id);
    if (!record?.ta2 || pulmonaryColor(record.ta2) !== undefined) continue;
    const latin = record.latin || record.ta2Latin || '';
    const arterial = /^(?:arteria(?:e)?|aorta)\b/i.test(latin);
    const venous = /^ven(?:a|ae)\b/i.test(latin);
    if (!arterial && !venous) continue;
    const source = mesh.material;
    const material = cloneGewebematerial(source);
    material.emissive.set(arterial ? 0xb63b37 : 0x355d9a);
    mesh.material = material;
    tracks.push({mesh, source, material, arterial});
  }
  if (!tracks.length) return animation;
  const {update, close} = animation;
  return {
    ...animation,
    spatialTargets: tracks.length,
    caption: `Körperkreislauf · schematische Helligkeitsänderung an ${tracks.length} belegten Gefäßen. ` +
      `${binding.targets.length - tracks.length} Gefäßnetze ohne Animation.`,
    update(frame, meal, paused) {
      const beat = (1 + Math.cos(2 * Math.PI * frame.heartPhase)) / 2;
      if (!paused) for (const {material, arterial} of tracks) {
        material.emissiveIntensity = arterial ? .18 + .72 * beat : .24 + .38 * (1 - beat);
      }
      return update(frame, meal, paused);
    },
    close() {
      for (const {mesh, source, material} of tracks) {
        mesh.material = source;
        material.dispose();
      }
      close();
    },
  };
}

const physioStatus = $('#physio-status');
const presentSpatialStatus = () => {
  if (physioStatus.dataset.targets !== '0') return;
  const legacy = 'Für diesen Ablauf ist in der gewählten Figur kein räumliches Ziel hinterlegt.';
  const missing = 'Für diesen Schritt liegt kein 3D-Netz vor';
  const caption = physioStatus.textContent.replace(legacy, '').trim();
  const next = caption.includes(missing) ? caption : [caption, missing].filter(Boolean).join(' ');
  if (next !== physioStatus.textContent) physioStatus.textContent = next;
};
new MutationObserver(presentSpatialStatus).observe(physioStatus, {
  childList: true, attributes: true, attributeFilter: ['data-targets'],
});

labSelector.addEventListener('change', () => {
  if (!labSelector.value) return;
  zoomBindings().then(({materials}) => {
    const markDuplicateImages = () => {
      for (const card of document.querySelectorAll('.physio-mechanismus')) {
        const files = new Set();
        for (const row of card.querySelectorAll('[data-stufe]')) {
          const button = row.querySelector('button[data-material]');
          const file = materials[button?.dataset.material]?.file;
          const duplicate = !!file && files.has(file);
          let note = row.querySelector('.zoom-ohne-bild');
          if (duplicate && !note) {
            note = document.createElement('span');
            note.className = 'zoom-ohne-bild';
            note.textContent = 'Kein eigenes Bild';
            row.querySelector('dd').append(note);
          }
          if (note) note.hidden = !duplicate;
          if (button) button.hidden = duplicate;
          if (file) files.add(file);
        }
      }
    };
    markDuplicateImages();
    if (!observeMechanismZoom) {
      observeMechanismZoom = new MutationObserver(records => {
        if (records.some(record => record.type === 'attributes' ||
          [...record.addedNodes].some(node => node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.physio-mechanismus') || node.querySelector('.physio-mechanismus'))))) {
          markDuplicateImages();
        }
      });
      observeMechanismZoom.observe($('#physiologie'), {subtree:true, childList:true,
        attributes:true, attributeFilter:['data-material']});
    }
  }).catch(console.warn);
});
let observeMechanismZoom;

async function showPhysiologyTargets(model, mode, figure, targetIDs) {
  const modelTargets = mode === 'laktation'
    ? ['Brustdrüse', 'Milchgänge'].flatMap(key => model.strukturverweise?.[key] ?? [])
    : Object.values(model.strukturverweise ?? {}).flat();
  const references = new Set(targetIDs ?? modelTargets);
  if (!references.size) return 0;
  const viewState = anatomyView;
  const catalog = await loadStructureCatalog();
  const active = () => viewState && anatomyView === viewState && state.figur === figure && labSelector.value === mode;
  if (!active()) return null;

  if (figure === 'm') {
    const retinalParts = ['FMA58608', 'FMA58607'].filter(fma => references.has('bodyparts3d:' + fma + ':male'));
    if (retinalParts.length) {
      const { groups } = await bodyPartsRegister();
      const files = groups['bodyparts3d-neuro'].parts
        .filter(part => retinalParts.includes(part.fma)).flatMap(part => part.files);
      const nodes = await Promise.allSettled(files.map(physiologyBodyPart));
      if (!active()) return null;
      const meshes = nodes.flatMap(node => node.status === 'fulfilled' ? meshesOf(node.value) : []);
      if (meshes.length) {
        clearFocus();
        anatomyView.temporaryOrgans?.removeFromParent();
        const selection = new THREE.Group();
        selection.add(...meshes.map(isolatedMesh));
        scene.add(selection);
        figures.m.visible = false;
        anatomyView.temporaryOrgans = selection;
        anatomyView.previousOrgans = figures.m;
        framePhysiologyBounds(new THREE.Box3().setFromObject(selection));
        return meshes.length;
      }
    }
  }

  const byLayer = new Map();
  if (figure === 'w') {
    for (const entry of catalog.male) {
      if (references.has(entry.id)) {
        for (const id of entry.web) references.add('female-adapted:' + id);
      }
    }
    for (const data of Object.values(femaleDonorLayers)) {
      for (const reference of references) {
        const replacement = data.hiddenNative?.[reference];
        if (replacement) references.add('female-adapted:' + replacement);
      }
    }
  }
  for (const entry of catalog[figure === 'm' ? 'male' : 'female']) {
    const layer = figure === 'm' && organLayers.has(entry.layer) ? 'organ' : entry.layer;
    if (layerUnavailableReason(figure, layer)) continue;
    const ids = references.has(entry.id) ? [entry.id, ...entry.web] : entry.web.filter(id => references.has(id));
    if (!ids.length) continue;
    if (!byLayer.has(layer)) byLayer.set(layer, new Set());
    for (const id of ids) byLayer.get(layer).add(id);
  }

  for (const [layer, ids] of [...byLayer].sort((a, b) => b[1].size - a[1].size)) {
    const matches = mesh => ids.has(mesh.userData.id) || ids.has(mesh.name);
    if (!anatomyView.temporaryOrgans && document.body.dataset.ready === `${figure}-${layer}`) {
      const { groups, targets } = visibleAtlasMeshes();
      const current = targets.filter(matches);
      const needsOriginal = groups.some(group => {
        const original = femaleReplacedOrgans.get(group);
        return original && meshesOf(original).some(matches);
      });
      if (current.length && !needsOriginal) {
        clearFocus();
        return markPhysiologyMeshes(current);
      }
    }
    if (anatomyView.temporaryOrgans) {
      anatomyView.temporaryOrgans.removeFromParent();
      anatomyView.previousOrgans.visible = true;
      delete anatomyView.temporaryOrgans;
      delete anatomyView.previousOrgans;
    }
    const expected = request + 1;
    state.ebene = layer;
    const displayed = await show();
    if (!active()) return null;
    if (expected !== request || document.body.dataset.ready !== `${figure}-${layer}`) continue;
    let meshes = visibleAtlasMeshes().targets.filter(matches);
    const original = femaleReplacedOrgans.get(displayed);
    const retained = original ? meshesOf(original).filter(matches) : [];
    if (retained.length) {
      // Die Originalnetze können für einen Ablauf registriert sein, auch wenn
      // die Organübersicht an ihrer Stelle ergänzte Netze zeigt.
      const selection = new THREE.Group();
      meshes = [...meshes, ...retained].map(isolatedMesh);
      selection.add(...meshes);
      displayed.visible = false;
      scene.add(selection);
      anatomyView.temporaryOrgans = selection;
      anatomyView.previousOrgans = displayed;
    }
    if (meshes.length) return markPhysiologyMeshes(meshes);
  }
  return 0;
}

function markPhysiologyMeshes(meshes) {
  const bounds = new THREE.Box3();
  for (const mesh of meshes) {
    highlightMesh(mesh);
    bounds.expandByObject(mesh);
  }
  framePhysiologyBounds(bounds);
  return meshes.length;
}

function trackPhysiologyTargets(animation, targets) {
  if (!targets) return animation;
  const close = animation.close;
  return { ...animation, targets, close() { clearFocus(); close?.(); } };
}

const physiology = mountPhysiology({
  scene,
  openStructure: ids => findings.openStructure(ids),
  frameTargets(bounds, replace = true) {
    if (replace || !anatomyView?.bounds) framePhysiologyBounds(bounds);
  },
  selectTargets(mode, model, ids) {
    return showPhysiologyTargets(model, mode, state.figur, ids);
  },
  async open(mode, data, activation) {
    const { pathID, opener = labSelector } = activation ?? {};
    complaints.cancel();
    const figure = state.figur;
    const views = data.views;
    const vascular = ['circulation', 'pulmonary', 'pulswelle', 'gefaessfluss'].includes(mode);
    const unavailableReason = layerUnavailableReason(figure, mode);
    if (unavailableReason) return { unavailable: unavailableReason, notify: () => showUnavailable(unavailableReason) };
    if ((mode === 'nerve-examples' && nerveExamples.available === false) ||
        (figure === 'w' && mode === 'kidney' && femaleUrinaryDisplay.available === false)) {
      return { unavailable: detailUnavailable, notify: showUnavailable };
    }
    if (mode === 'nerve-examples') {
      anatomyView ||= {layer: state.ebene, position: camera.position.clone(), target: controls.target.clone(), femaleOverviewVisible};
      state.ebene = 'nerven';
      await show(false, {topic: 'nervenbeispiele'});
      const panel = $('#nerven-beispiele');
      const course = await loadAnatomy('nervenbeispiele');
      return {
        animation: { ...nerveExamples(panel, {
          ...course,
          selectStructure: id => anatomyPanel.show('nervenbeispiele', course, figure, id),
        }), targets: 0 },
        panel,
      };
    }
    if (mode === 'hormone-examples') {
      await show();
      const panel = $('#hormon-beispiele');
      const controls = { hr: $('#puls'), rr: $('#atem'), urine: $('#harn-rate') };
      const animation = hormoneExamples(panel, controls, figure === 'w', () => $('#physio-zyklus-open').click());
      animation.targets = 0;
      return { animation, panel };
    }
    if (figure === 'w' && mode === 'reflex') {
      await show();
      const panel = $('#reflex-schema');
      return {panel, animation: reflexSequence(panel, () => {
        const closingFromPanel = panel.contains(document.activeElement);
        labSelector.value = '';
        labSelector.dispatchEvent(new Event('change'));
        if (closingFromPanel) labSelector.focus();
      })};
    }
    if ((figure === 'w' && mode === 'nerve') ||
        (figure === 'm' && mode === 'hormone')) {
      await show();
      return null;
    }
    const reason = nameBox.querySelector('.benennungsgrund');
    anatomyView ||= { layer: state.ebene, position: camera.position.clone(), target: controls.target.clone(),
      femaleOverviewVisible, structure: nameBox.hidden ? null : {
        title: nameBox.firstChild?.textContent ?? '', id: nameBox.dataset.structureId, reason: reason?.textContent,
        rawLabel: nameBox.dataset.rawLabel,
      } };
    if (figure === 'm' && mode === 'pulmonary') {
      const expected = request;
      const { concepts } = await bodyPartsLayer('m:bodyparts3d-heart');
      if (request !== expected || state.figur !== figure || labSelector.value !== mode) return null;
      const arteries = ['FMA8612', 'FMA50872', 'FMA50873'];
      const veins = ['FMA49911', 'FMA49913', 'FMA49914', 'FMA49916'];
      const panel = $('#physio-card-pulmonary-male');
      const animation = mountMalePulmonary({ scene, concepts, arteries, veins, panel, data });
      const reference = bodyPartsView?.group ?? figures.m;
      const visible = reference.visible;
      const { shown, close } = animation;
      let active = false;
      animation.shown = () => {
        active = true;
        reference.visible = false;
        shown();
        framePhysiologyBounds(animation.bounds);
      };
      animation.close = () => {
        if (active) reference.visible = visible;
        close();
      };
      return { animation, panel, figure };
    }
    if (rechenketten.includes(mode)) {
      let targets = data.initialTargetIDs
        ? await showPhysiologyTargets(data.rechenkette, mode, figure, data.initialTargetIDs) : 0;
      if (targets === 0) targets = await showPhysiologyTargets(data.rechenkette, mode, figure);
      if (targets === null) return null;
      const panel = $('#physio-card-' + mode) ?? $('#physio-fachmodell');
      const animation = trackPhysiologyTargets(mountRechenkette(panel, data.rechenkette), targets);
      panel.dataset.rechenkette = data.rechenkette.id;
      return { animation, panel };
    }
    if (mode === 'zyklus') {
      const targets = await showPhysiologyTargets(data.phys1.cycle, mode, figure);
      if (targets === null) return null;
      const panel = $('#physio-card-zyklus');
      return { animation: trackPhysiologyTargets(mountFemaleCycle(panel, data.phys1.cycle), targets), panel };
    }
    if (data.fachmodell) {
      if (data.fachmodell.organsysteme?.includes('geschlecht')) {
        if (state.figur !== figure || labSelector.selectedOptions[0]?.disabled) return null;
      }
      const stepIDs = data.initialTargetIDs;
      let targets = stepIDs ? await showPhysiologyTargets(data.fachmodell, mode, figure, stepIDs) : 0;
      if (targets === 0) targets = await showPhysiologyTargets(data.fachmodell, mode, figure);
      if (targets === null) return null;
      const panel = $('#physio-fachmodell');
      const { id, molekularkette } = data.fachmodell;
      if (molekularkette && !molekularkette.regler && !Object.hasOwn(molekulareRechnungen, id)) {
        // Der gemeinsame Renderer benötigt auch für feste Arbeitspunkte eine Ergebnisfunktion.
        const arbeitspunkte = Object.fromEntries(
          molekularkette.ergebnisse.map(({ id: ergebnis, beispiel }) => [ergebnis, beispiel]));
        molekulareRechnungen[id] = () => arbeitspunkte;
      }
      return { animation: trackPhysiologyTargets(mountPhysiologyTopic(panel, data.fachmodell), targets), panel };
    }
    if (mode.startsWith('lab-')) {
      const lab = labs.find(item => mode === 'lab-' + item.id);
      if (!lab || !labAvailableFor(lab, figure)) return null;
      let targets = [];
      let context = [];
      let kidneyLayer;
      let detailedHeart;
      const focusID = lab.figureLike ?? lab.id;
      const spec = labGeometry[focusID];
      if (!lab.panelOnly && spec && !(figure === 'w' && spec.maleOnly)) {
        const expected = request + 1;
        state.ebene = focusID === 'cardiac-cycle' ? 'heart-detail'
          : ['water', 'chronic-kidney-disease'].includes(focusID) && figure === 'm' ? 'male-kidney'
          : figure === 'w' && spec.femaleLayer ? spec.femaleLayer : spec.layer;
        const layer = await show(false, undefined, figure === 'w' && focusID === 'vision');
        kidneyLayer = figure === 'w' && ['baroreflex', 'raas'].includes(focusID) ? await femaleLayer('urinary') : null;
        if (expected !== request || state.figur !== figure) return null;
        if (focusID === 'cardiac-cycle' && layer) {
          const [[organ, vessels], config] = await Promise.all([rawHeartAssets(), loadHeartConfig()]);
          if (expected !== request || state.figur !== figure || labSelector.value !== mode) return null;
          layer.updateWorldMatrix(true, false);
          detailedHeart = beatingHeart(layer, organ, vessels, config);
        }
        const groups = spec.layer === 'haut' ? [shell.get(figure)?.[0]].filter(Boolean) : [layer].filter(Boolean);
        const meshes = groups.flatMap(meshesOf).filter(mesh => mesh.visible && mesh.material?.clone && !mesh.userData.garment);
        const terms = figure === 'w' ? spec.femaleTerms ?? spec.terms : spec.terms;
        const matches = text => !/impress/i.test(text) && (!terms || terms.test(text));
        targets = detailedHeart ? [detailedHeart.wall, ...detailedHeart.vessels]
          : meshes.filter(mesh => matches([mesh.name, mesh.userData.label, mesh.userData.id].join(' ')));
        context = terms ? meshes.filter(mesh => !targets.includes(mesh)) : [];
        if (kidneyLayer) {
          const kidneyIDs = new Set(['female:node:565', 'female:node:594', 'female:node:596', 'female:node:599']);
          for (const mesh of meshesOf(kidneyLayer).filter(mesh => mesh.visible && mesh.material?.clone)) {
            (kidneyIDs.has(mesh.userData.id) ? targets : context).push(mesh);
          }
          kidneyLayer.visible = true;
        }
        if (targets.length) {
          framePhysiologyBounds(targets.reduce((box, mesh) => box.expandByObject(mesh), new THREE.Box3()));
        } else {
          context = [];
        }
      }
      const panel = $('#physio-lab-panel');
      const animation = mountLab({ lab, panel, figure, targets, context, badge: $('#physio-lab-badge'),
        openLab: (id, nextPath) => openLab(id, nextPath, opener), pathID,
        shouldFocusTitle() {
          const focused = document.activeElement;
          return activation && (focused === activation.previousFocus ||
            (activation.focusMayBeRemoved && focused === document.body));
        },
        async closeView() {
          const closingControl = document.activeElement;
          await physiology.stop(true);
          if (labSelector.value || ![document.body, closingControl].includes(document.activeElement)) return;
          if (opener.isConnected && opener.getClientRects().length) opener.focus();
          else $('#physiologie > summary').focus();
        },
      });
      if (focusID === 'chronic-kidney-disease') {
        for (const mesh of targets) {
          mesh.material.color.setHex(0xa26250);
          mesh.material.emissive?.setHex(0x482522);
        }
      }
      if (!targets.length) animation.caption += ' · Für diesen Schritt liegt kein 3D-Netz vor';
      if (kidneyLayer || detailedHeart) {
        const close = animation.close;
        animation.close = () => {
          close();
          if (kidneyLayer) kidneyLayer.visible = false;
          detailedHeart?.close();
        };
      }
      return { animation, panel };
    }
    state.ebene = ['heart', 'heart-detail'].includes(mode) ? 'heart-detail'
      : mode === 'hormone' ? mode : ['nerve','reflex'].includes(mode) ? 'nerven'
      : vascular ? 'gefaesse' : mode === 'lymph' ? 'lymph'
      : mode === 'liver' ? 'liver-detail'
      : mode === 'kidney' ? (figure === 'm' ? 'male-kidney' : 'urinary') : 'organ';
    const layer = await show();
    if (!layer) return null;
    const fitDetail = framePhysiologyBounds;
    if (figure === 'w' && mode === 'kidney') {
      const requested = request;
      const data = await loadAnatomy('weibliche-harnwege');
      if (requested !== request) return null;
      const animation = femaleUrinaryDisplay(layer, data,
        {rate: $('#harn-rate'), empty: $('#harn-entleeren')});
      if (!animation.bounds.isEmpty()) fitDetail(animation.bounds);
      return { animation, figure };
    }
    if (figure === 'w' && mode !== 'heart' && Object.hasOwn(femaleFunctionSystems, mode)) {
      const requested = request;
      const [catalog, register] = await Promise.all([organCatalog(), femaleRegister]);
      if (requested !== request) return null;
      const system = catalog.figures.w.systems.find(row => row.id === femaleFunctionSystems[mode]);
      const femaleIDs = new Set((system?.ids ?? []).filter(id => register.get(id)?.quality === 'gesichert'));
      if (mode === 'heart' || mode === 'breathing') {
        const {hiddenNative} = femaleDonorLayers.organ;
        for (const id of [...femaleIDs]) {
          const replacement = hiddenNative[id];
          if (replacement) femaleIDs.add('female-adapted:' + replacement);
        }
      }
      const box = new THREE.Box3();
      for (const mesh of meshesOf(layer)) {
        if (mesh.visible && femaleIDs.has(mesh.userData.id)) box.union(new THREE.Box3().setFromObject(mesh));
      }
      if (!box.isEmpty()) fitDetail(box);
      return { layer, figure, femaleIDs };
    }
    if (mode === 'heart-detail' || mode === 'heart') {
      const selector = $('#herz-struktur');
      selector.value = 'all';
      const animation = await nativeHeartDisplay(layer, data.cardiacRates, selector, cardiacPanel);
      if (state.figur !== figure || state.ebene !== 'heart-detail') {
        animation.close();
        return null;
      }
      const box = animation.bounds ?? new THREE.Box3();
      for (const mesh of meshesOf(layer)) if (mesh.visible) box.union(new THREE.Box3().setFromObject(mesh));
      if (!box.isEmpty()) fitDetail(box);
      if (mode === 'heart') return { animation: { ...animation, caption: 'Herzschlag · genaues Herzmodell' } };
      activeHeartDetail = animation;
      const close = animation.close;
      animation.close = () => {
        if (activeHeartDetail === animation) activeHeartDetail = undefined;
        close();
      };
      return { animation, panel: cardiacPanel.element };
    }
    if (mode === 'reflex') {
      const requested = request;
      const extra = await Promise.all(['muskel','skelett'].map(maleLayer));
      if (requested !== request) return null;
      const animation = reflexDisplay([layer,...extra],scene);
      if (!animation) throw new Error('Die belegten Reflexstrukturen sind nicht vollständig.');
      for (const group of [layer,...extra]) group.visible = false;
      fitDetail(animation.bounds);
      return { animation };
    }
    if (mode === 'nerve' || mode === 'hormone') {
      const animation = tracerDisplay(layer, scene, mode);
      fitDetail(animation.bounds);
      return { animation };
    }
    if (vascular) {
      const panel = $('#physio-card-' + mode);
      const binding = loadNativeFlow(layer, mode === 'pulmonary');
      let animation = mode === 'pulmonary' ? femaleCircuit(layer, mode, data)
        : makeNativeFlow({ binding, data, mode, panel });
      if (mode === 'circulation' && figure === 'm') animation = maleSystemicFlow(binding, animation);
      const aorta = mode !== 'pulswelle' ? [] : binding.targets.filter(mesh =>
        ['female:node:835', 'female:node:836'].includes(mesh.userData.id));
      const box = new THREE.Box3();
      for (const mesh of aorta?.length ? aorta : binding.targets) {
        box.union(new THREE.Box3().setFromObject(mesh));
      }
      if (!box.isEmpty()) {
        if (mode === 'pulswelle') animation.shown = () => { resize(); fitDetail(box); };
        else fitDetail(box);
      }
      return { animation, panel };
    }
    if (mode === 'lymph') {
      const panel = $('#lymph-bedienung');
      const animation = lymphDisplay(layer, figure, panel);
      fitDetail(new THREE.Box3().setFromObject(layer));
      return { animation, panel };
    }
    if (mode === 'liver') {
      const panel = $('#leber-bedienung');
      const duct = figure === 'w' ? meshesOf(layer).find(mesh => mesh.userData.id === registeredFemaleBileDuct) : null;
      // Bind the registered duct to the existing female animation slot.
      const ductId = duct?.userData.id;
      if (duct) duct.userData.id = 'female:node:516';
      let animation;
      try {
        animation = liverDisplay(layer, figure, panel);
      } finally {
        if (duct) duct.userData.id = ductId;
      }
      if (!animation.bounds.isEmpty()) fitDetail(animation.bounds);
      return { animation, panel };
    }
    if (figure === 'w' && mode === 'digestion') {
      const organs = new THREE.Group();
      const original = femaleReplacedOrgans.get(layer);
      const candidates = [...meshesOf(layer), ...(original ? meshesOf(original) : [])];
      const included = new Set(femaleDigestiveSequence(data.motion.digestion).map(row => row.file));
      for (const mesh of candidates) {
        if (included.has(mesh.userData.id)) organs.add(isolatedMesh(mesh));
      }
      layer.visible = false;
      scene.add(organs);
      anatomyView.temporaryOrgans = organs;
      anatomyView.previousOrgans = layer;
      const box = new THREE.Box3().setFromObject(organs);
      if (!box.isEmpty()) fitDetail(box);
      return {layer: organs, figure};
    }
    if (mode === 'digestion' || mode === 'kidney' && figure === 'm') {
      const files = mode === 'kidney' ? data.urinary.structures.map(row => row.file)
        : data.digest.structures.map(row => row.file);
      const included = new Set(files);
      const box = new THREE.Box3();
      for (const mesh of meshesOf(layer)) {
        if (included.has(mesh.userData.id)) box.union(new THREE.Box3().setFromObject(mesh));
      }
      if (!box.isEmpty()) {
        fitDetail(box);
        return { layer, figure };
      }
    }
    const spec = views[mode === 'pulmonary' ? 'breathing' : mode];
    if (spec) {
      controls.target.fromArray(spec.target);
      const distance = spec.distance / Math.min(1, camera.aspect);
      camera.position.copy(controls.target).add(new THREE.Vector3(Math.sin(spec.angle) * distance, 0, Math.cos(spec.angle) * distance));
      controls.update();
    } else {
      home();
    }
    return {layer, figure};
  },
  restore(restoreLayer) {
    if (!anatomyView) return;
    if (anatomyView.temporaryOrgans) {
      anatomyView.temporaryOrgans.removeFromParent();
      anatomyView.previousOrgans.visible = true;
    }
    state.ebene = anatomyView.layer;
    camera.position.copy(anatomyView.position);
    controls.target.copy(anatomyView.target);
    controls.update();
    const { femaleOverviewVisible: restoreManualAnatomy, structure } = anatomyView;
    anatomyView = null;
    if (restoreLayer) {
      const expected = request + 1;
      return show(restoreManualAnatomy).then(layer => {
        if (request !== expected || !structure) return;
        showStructureName(structure.title, structure.id, structure.reason, structure.rawLabel);
        if (layer && state.ebene === 'organ') highlightOrgans(layer, structure.rawLabel, structure.id);
        showOrganLabs(structure.rawLabel, structure.id);
      });
    }
  },
});

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  const changed = camera.aspect !== w / h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (changed && anatomyView?.bounds) fitPhysiologyCamera(anatomyView.bounds);
}

function framePhysiologyBounds(bounds) {
  if (bounds.isEmpty() || !anatomyView) return;
  resize();
  anatomyView.bounds = bounds.clone();
  fitPhysiologyCamera(bounds);
}

function fitPhysiologyCamera(bounds) {
  const corners = [];
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) corners.push(new THREE.Vector3(x, y, z));
    }
  }
  let bestHeight = 0, bestPosition, bestTarget;
  for (const [azimuth, elevation] of [[0, 0], [30, 0], [-30, 0], [60, 0], [-60, 0],
    [80, 0], [-80, 0], [0, 35], [0, -35], [45, 50], [-45, 50], [80, 50], [-80, 50], [0, 70]]) {
    const yaw = THREE.MathUtils.degToRad(azimuth), pitch = THREE.MathUtils.degToRad(elevation);
    frameAtlasBounds(bounds, new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)));
    camera.updateMatrixWorld();
    const vertical = corners.map(point => point.clone().project(camera).y);
    const height = (Math.max(...vertical) - Math.min(...vertical)) / 2;
    if (height >= .52) return;
    if (height > bestHeight) {
      bestHeight = height;
      bestPosition = camera.position.clone();
      bestTarget = controls.target.clone();
    }
  }
  if (bestPosition) {
    camera.position.copy(bestPosition);
    controls.target.copy(bestTarget);
    controls.update();
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.figur) {
    physiology.stop(false);
    state.figur = b.dataset.figur;
    if (organSystemLayer(state.ebene)) {
      state.ebene = 'organ';
      home();
    }
    findings.figureChanged();

    show(true);
  }
  else if (b.dataset.ebene) {
    if (layerUnavailableReason(state.figur, b.dataset.ebene)) return;
    complaints.cancel();
    physiology.stop(false);
    if (organSystemLayer(state.ebene)) home();
    state.ebene = b.dataset.ebene;
    show(true);
  }
  else if (b.dataset.dreh) {
    rotateFigure(Number(b.dataset.dreh));
  } else if (b.id === 'ganz') {
    if (focusVisibility.size) clearFocus();
    if (bodyPartsView) {
      bodyPartsSelect.value = '';
      frameBodyParts(true);
    } else if (!bodyPartsLayers.has(state.ebene)) {
      home();
    }
  }
});
appearanceSelect.addEventListener('change', () => {
  if (state.figur !== 'm') return;
  physiology.stop(false);
  complaints.cancel();
  avatar = undefined;
  try { localStorage.setItem(appearancePreference, appearanceSelect.value); } catch { /* Sitzungsauswahl bleibt aktiv. */ }
  show();
});
slider.addEventListener('input', () => {
  automaticHull = false;
  applyHull();
});
findingsOnFigure.addEventListener('click', async () => {
  if (markerMode) {
    setMarkerMode(false);
    applyHull();
    return;
  }
  physiology.stop(false);
  complaints.cancel();
  state.ebene = 'organ';
  setMarkerMode(true);
  const expected = request + 1;
  if (await show() && request === expected) {
    view.focus({ preventScroll: true });
    view.scrollIntoView({ block: 'center' });
  }
});

function visibleAtlasMeshes(includeFocusHidden = false) {
  const shown = node => {
    for (; node; node = node.parent) {
      const shownBeforeFocus = includeFocusHidden ? focusVisibility.get(node) : undefined;
      if (!(shownBeforeFocus ?? node.visible)) return false;
    }
    return true;
  };
  const hull = new Set(shell.get(state.figur) || []);
  const targets = [];
  const markerRoot = complaints.roots[state.figur];
  const groups = bodyPartsView ? [bodyPartsView.group]
    : figures[state.figur].children.filter(g => g !== markerRoot && (state.ebene === 'haut' || !hull.has(g)));
  if (state.ebene === 'haare' && state.figur === 'm') {
    targets.push(...meshesOf(shell.get('m')[0]).filter(mesh => hairFeature(mesh) && shown(mesh)));
  }
  groups.forEach(g => g.traverse(o => {
    if (o.isMesh && !o.userData.nonSelectable && shown(o)) targets.push(o);
  }));
  for (const mesh of focus.keys()) {
    if (sensoryInterior(mesh.userData.id) && shown(mesh) && !targets.includes(mesh)) targets.push(mesh);
  }
  return {groups, targets};
}

const atlasSearch = $('#atlas-suche');
const atlasSearchStatus = $('#atlas-suchstatus');
document.querySelector('label[for=atlas-suche]').textContent = 'Struktur suchen';
const atlasSearchResults = $('#atlas-suchergebnisse');
const atlasAbbreviations = {
  m: 'musculus', mm: 'musculi', a: 'arteria', aa: 'arteriae',
  v: 'vena', vv: 'venae', n: 'nervus', nn: 'nervi', lig: 'ligamentum', ligg: 'ligamenta',
};
const atlasSides = {
  links: 'L', linke: 'L', linker: 'L', linkes: 'L', sinister: 'L', sinistra: 'L', sinistrum: 'L', li: 'L', left: 'L', l: 'L',
  rechts: 'R', rechte: 'R', rechter: 'R', rechtes: 'R', dexter: 'R', dextra: 'R', dextrum: 'R', re: 'R', right: 'R', r: 'R',
};
const atlasShortNames = new Map([
  ['musculus biceps brachii', ['Bizeps', 'biceps']],
  ['musculus triceps brachii', ['Trizeps', 'triceps']],
  ['musculus quadriceps femoris', ['Quadrizeps', 'quadriceps']],
]);
const normalizeAtlasQuery = text => text.normalize('NFC').toLocaleLowerCase('de')
  .replace(/[äöü]/g, vowel => ({ä: 'ae', ö: 'oe', ü: 'ue'})[vowel])
  .replace(/ß/g, 'ss').normalize('NFD').replace(/\p{Mark}/gu, '')
  .replace(/\b(mm?|aa?|vv?|nn?|ligg?)\.(?=\s|\p{L}|$)/gu, (_, abbreviation) => atlasAbbreviations[abbreviation] + ' ')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function atlasSearchTerm(text) {
  const words = normalizeAtlasQuery(text).split(' ');
  const side = words.map(word => Object.hasOwn(atlasSides, word) ? atlasSides[word] : undefined).find(Boolean);
  return { term: words.filter(word => !Object.hasOwn(atlasSides, word)).join(' '), side };
}

function resetAtlasSearch() {
  atlasSearch.disabled = true;
  atlasSearch.value = '';
  atlasSearchStatus.hidden = atlasSearchResults.hidden = true;
  atlasSearchResults.replaceChildren();
}

const atlasSpecimenSearch = new Map();
bodyPartsRegister().then(({groups}) => {
  for (const layer of bodyPartsLayers) atlasSpecimenSearch.set(layer, groups[layer].parts);
}).catch(() => undefined);
const atlasVariantCache = new Map();
function atlasVariant(text) {
  if (!atlasVariantCache.has(text)) {
    const variant = atlasSearchTerm(text);
    atlasVariantCache.set(text, {...variant, compact: variant.term.replaceAll(' ', '')});
  }
  return atlasVariantCache.get(text);
}

// Only indexed proteins with an existing atlas–molecule binding are searchable.
const atlasProteinAliases = once(async () => {
  const {bindings, materials, budget} = await zoomBindings();
  return new Map(Object.entries(bindings).flatMap(([id, levels]) => {
    const proteins = [levels[4] ?? []].flat().map(material => materials[material])
      .filter(spec => spec?.bytes <= budget && (spec.uniprot || spec.hgnc_symbol));
    return proteins.length ? [[id, proteins]] : [];
  }));
});

function searchAtlas(query, proteinsByStructure) {
  const compact = query.term.replaceAll(' ', '');
  const figure = state.figur === 'm' ? 'male' : 'female';
  const matches = new Map();
  function add(id, title, label, entry, atlasNames, atlasLatin, layer) {
    if (!title || title === unclearName || technicalName.test(title) || matches.has(id)) return;
    const terms = meshSearchTerms[figure].get(id);
    const latin = atlasLatin || entry?.latin || terms?.latin.values().next().value;
    const names = [title, label, entry?.title, latin, entry?.ta2Latin, entry?.en, ...(entry?.names ?? []),
      ...(entry?.aliases ?? []), ...(atlasNames ?? []), ...(terms?.names ?? []), ...(terms?.latin ?? [])];
    const protein = proteinsByStructure && atlasZoomKey(id, entry)
      .flatMap(key => proteinsByStructure.get(key) ?? []).find(spec =>
        [spec.title, spec.hgnc_symbol, spec.uniprot].filter(Boolean)
          .some(name => atlasVariant(name).compact.includes(compact)));
    if (protein) names.push(protein.title, protein.hgnc_symbol, protein.uniprot);
    const variants = names.filter(Boolean).flatMap(name => {
      const variant = atlasVariant(name);
      const shortNames = atlasShortNames.get(variant.term);
      return shortNames ? [variant, ...shortNames.map(atlasVariant)] : [variant];
    });
    const side = entry?.side || variants.find(variant => variant.side)?.side;
    if (query.side && side !== query.side) return;
    const rank = variants.some(variant => variant.term === query.term) ? 2
      : variants.some(variant => variant.compact.includes(compact)) ? 1 : 0;
    if (rank) matches.set(id, {id, title, layer, rank, protein: protein?.title});
  }
  for (const mesh of visibleAtlasMeshes(true).targets) {
    const {id, label, namingReason, atlasNames, atlasLatin} = mesh.userData;
    if (!id || namingReason) continue;
    const entry = structureNames.get(id) ?? meshNames[figure].get(id);
    const names = anatomyRecords[figure].get(id) ?? entry;
    const title = entry?.side || entry?.namingStatus || entry?.deSource ? entry.title : label || names?.title;
    add(id, title, label, names, atlasNames, atlasLatin);
  }
  for (const [id, entry] of anatomyRecords[figure]) {
    const layer = figure === 'male' && organLayers.has(entry.layer) ? 'organ' : entry.layer;
    if ((layer === state.ebene && !sensoryInterior(id)) || layerUnavailableReason(state.figur, layer)) continue;
    add(id, entry.title, null, entry, null, null, layer);
  }
  for (const layer of bodyPartsLayers) {
    if (layer === state.ebene || layerUnavailableReason(state.figur, layer)) continue;
    if (state.figur === 'w') continue;
    for (const part of atlasSpecimenSearch.get(layer) ?? []) {
      const names = specimenNames(part);
      add(part.fma, names.de, null, null, [names.de, names.la, part.en], names.la, layer);
    }
  }
  return [...matches.values()].sort((a, b) => Number(!!a.layer) - Number(!!b.layer) || b.rank - a.rank);
}

let atlasSearchRevision = 0;
atlasSearch.addEventListener('input', () => {
  const revision = ++atlasSearchRevision;
  atlasSearchResults.replaceChildren();
  const raw = atlasSearch.value;
  const query = atlasSearchTerm(raw);
  atlasSearchStatus.hidden = atlasSearchResults.hidden = !query.term;
  if (!query.term) return;
  const matches = searchAtlas(query);
  showAtlasResults(matches);
  if (!matches.length && query.term.length >= 3) {
    const {figur, ebene} = state;
    void atlasProteinAliases().then(index => {
      if (revision !== atlasSearchRevision || atlasSearch.value !== raw || atlasSearch.disabled ||
          state.figur !== figur || state.ebene !== ebene) return;
      showAtlasResults(searchAtlas(query, index));
    }).catch(error => console.warn('Proteinregister nicht verfügbar:', error.message));
  }
});

function showAtlasResults(matches) {
  atlasSearchResults.replaceChildren();
  atlasSearchStatus.textContent = matches.length ? `${matches.length} Treffer` : 'Keine passende Struktur gefunden.';
  for (const {id, title, layer, protein} of matches) {
    const button = document.createElement('button');
    button.dataset.hilfe = 'atlas-treffer';
    button.type = 'button';
    button.textContent = protein ? protein + ' · ' + title : title;
    button.dataset.structureId = id;
    button.addEventListener('click', async () => {
      const figure = state.figur === 'm' ? 'male' : 'female';
      const entry = anatomyRecords[figure].get(id);
      const displayed = visibleAtlasMeshes(true).targets.some(mesh => mesh.userData.id === id);
      if (!displayed && entry && (sensoryInterior(id) || (layer && entry.focusAsset))) {
        if (await showAtlasStructure(entry, figure)) {
          view.scrollIntoView({block: 'center'});
          return;
        }
        if (state.figur !== (figure === 'male' ? 'm' : 'w')) return;
      }
      if (layer && !displayed) {
        physiology.stop(false);
        complaints.cancel();
        state.ebene = layer;
        const expected = request + 1;
        await show(true);
        if (request !== expected) return;
      }
      clearFocus();
      const meshes = visibleAtlasMeshes().targets.filter(mesh => mesh.userData.id === id);
      if (!meshes.length) {
        showStructureName(title, id, undefined, title, {atlasLatin: entry?.latin});
        const note = document.createElement('span');
        note.className = 'benennungsgrund';
        note.textContent = 'Für diese Struktur ist in dieser Ansicht kein Netz verfügbar.';
        nameBox.append(note);
        nameBox.scrollIntoView({block: 'nearest'});
        return;
      }
      meshes.forEach(highlightMesh);
      if (sensoryInterior(id)) frameSensoryFocus();
      const data = meshes[0].userData;
      showStructureName(data.label, id, data.namingReason, data.label, data);
      showOrganLabs(data.label, id);
      view.scrollIntoView({block: 'center'});
    });
    atlasSearchResults.append(button);
  }
}

// Antippen zeigt die Struktur und ihren Lexikontext.
let down = null;
renderer.domElement.addEventListener('pointerdown', e => {
  down = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
});
renderer.domElement.addEventListener('pointercancel', () => { down = null; });
renderer.domElement.addEventListener('pointerup', e => {
  const start = down;
  down = null;
  if (!e.isPrimary || $('#physio-ablauf').value || !start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) return;
  if (document.body.dataset.ready !== state.figur + '-' + state.ebene) return;
  const r = renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  const { groups, targets } = visibleAtlasMeshes();
  const hit = ray.intersectObjects(targets, false)[0];
  if (complaints.active()) {
    complaints.add(hit);
    return;
  }
  const { label = '', id, namingReason } = hit?.object.userData ?? {};
  if (hit && sensoryInterior(id) && focusCamera && focus.has(hit.object)) {
    showStructureName(label, id, namingReason, label, hit.object.userData);
    return;
  }
  clearFocus();
  if (state.ebene === 'organ' && label) {
    const group = groups.find(node => node.visible);
    if (group) highlightOrgans(group, label, id);
    study.selectOrgan(label);
    findings.selectOrgan(label);
  } else if (hit && label) {
    highlightMesh(hit.object);
  }
  if (hit) showStructureName(label, id, namingReason, label, hit.object.userData);
  else showStructureName(label, id, namingReason);
  showOrganLabs(label, id);
});

new ResizeObserver(resize).observe(view);
resize(); home();
renderer.setAnimationLoop(now => {
  physiology.tick(now);
  organHeart.tick(now);
  controls.update();
  atlasDetail.update(now, !$('#physio-ablauf').value && !complaints.active() && !markerMode && !focusVisibility.size);
  complaints.update(camera, state.ebene === 'haut');
  const showMarkers = markerMode && document.body.dataset.ready === state.figur + '-organ' &&
    !$('#physio-ablauf').value && !complaints.active();
  findingMarkers.update(camera, showMarkers);
  donorFindingMarkers.update(camera, showMarkers && state.figur === 'w');
  if (!activeHeartDetail?.renderSection?.(renderer)) renderer.render(scene, camera);
});
const initialVariants = await maleAppearances();
if (avatar && !restoredAtlasView) state.figur = profileIsFemale(avatar) ? 'w' : 'm';
const avatarHeader = document.createElement('figure');
avatarHeader.className = 'avatar-header-reference';
const avatarHeaderImage = document.createElement('img');
avatarHeaderImage.alt = 'Porträt der gewählten Karte';
const avatarHeaderCaption = document.createElement('figcaption');
avatarHeaderCaption.textContent = 'Vorlage';
avatarHeader.append(avatarHeaderImage, avatarHeaderCaption);
view.parentElement.append(avatarHeader);
function refreshAvatarHeader() {
  const url = referenceURL(avatar);
  avatarHeader.hidden = !url;
  setReferenceImage(avatarHeaderImage, avatar, url);
}
refreshAvatarHeader();
const atlasFigureChoice = $('#avatar-atlas-figure');
const avatarDialog = $('#avatar-editor');
let atlasFigure;
atlasFigureChoice.addEventListener('click', event => {
  const figure = event.target.closest('button')?.dataset.atlasFigure;
  if (!figure || !avatarDialog.open) return;
  atlasFigure = figure;
  avatarDialog.close();
});
const avatarEditor = appearanceAvailable && mountAvatarEditor({
  variants: initialVariants, current: () => avatar,
  begin: () => ({figur: state.figur, ebene: state.ebene, preset: state.figur === 'w' ? 'ada' : appearanceSelect.value}),
  async preview(profile) {
    editorActive = true;
    editorDraft = profile;
    state.figur = profileIsFemale(profile) ? 'w' : 'm';
    state.ebene = 'haut';
    await show();
    if (editorActive && editorDraft === profile) {
      controls.target.set(0, profile.feature === 'wheelchair' ? .65 : .94, 0);
      const crown = avatarBodyField(profile)(0, 1.77, 0)[1] * avatarScale(profile);
      const distance = Math.max(4.65, (crown - controls.target.y) / .225);
      camera.position.set(0, controls.target.y, distance);
      controls.update();
      renderer.render(scene, camera);
    }
    if (document.body.dataset.ready !== state.figur + '-haut') throw Error('Vorschau nicht verfügbar');
    // A fixed-aspect source keeps both crops inside the same render on phones.
    const source = document.createElement('canvas');
    source.width = 672;
    source.height = 720;
    const portraitCamera = camera.clone();
    portraitCamera.aspect = source.width / source.height;
    portraitCamera.updateProjectionMatrix();
    const previousSize = renderer.getSize(new THREE.Vector2());
    const pixelRatio = renderer.getPixelRatio();
    try {
      renderer.setSize(source.width / pixelRatio, source.height / pixelRatio, false);
      renderer.render(scene, portraitCamera);
      source.getContext('2d').drawImage(renderer.domElement, 0, 0);
    } finally {
      renderer.setSize(previousSize.x, previousSize.y, false);
      renderer.render(scene, camera);
    }
    const field = avatarBodyField(profile), scale = avatarScale(profile);
    const center = new THREE.Vector3(...field(0, 1.627, .10)).multiplyScalar(scale).project(portraitCamera);
    const edge = new THREE.Vector3(...field(.22, 1.79, .10)).multiplyScalar(scale).project(portraitCamera);
    const chin = new THREE.Vector3(...field(0, 1.50, .081)).multiplyScalar(scale).project(portraitCamera);
    // Atlas landmarks guide the body-only measurement when an arm touches the torso.
    const female = profileIsFemale(profile);
    const guides = (female ? [[.158, 1.315, .028], [.168, .878, .025]]
      : [[.183, 1.33, .033], [.160, .878, .024]]).map(point => {
      const rim = new THREE.Vector3(...field(...point)).multiplyScalar(scale).project(portraitCamera);
      return [(1 + rim.x) * source.width / 2, (1 - rim.y) * source.height / 2];
    });
    const rulerStart = new THREE.Vector3(0, 0, 0).project(portraitCamera);
    const rulerEnd = new THREE.Vector3(0, 1, 0).project(portraitCamera);
    return {
      source,
      x: (1 + center.x) * source.width / 2,
      y: (1 - center.y) * source.height / 2,
      width: (edge.x - center.x) * source.width,
      chinY: (1 - chin.y) * source.height / 2,
      guides,
      pixelsPerMetre: (rulerEnd.y - rulerStart.y) * source.height / 2,
      height: (edge.y - center.y) * source.height,
    };
  },
  async finish(profile, previous) {
    const chosenFigure = atlasFigure;
    atlasFigure = undefined;
    atlasFigureChoice.hidden = true;
    editorActive = false;
    editorDraft = undefined;
    let stored = true;
    if (profile) {
      avatar = profile;
      refreshAvatarHeader();
      try { localStorage.setItem(appearancePreference, 'avatar/2:' + JSON.stringify(avatar)); }
      catch { stored = false; }
      state.figur = profileIsFemale(avatar) ? 'w' : 'm';
      state.ebene = 'haut';
      try { localStorage.setItem(atlasPreference, JSON.stringify(state)); } catch { /* Sitzungsauswahl bleibt aktiv. */ }
      findings.figureChanged();
    } else {
      Object.assign(state, {figur: chosenFigure ?? previous.figur, ebene: previous.ebene});
      if (chosenFigure) findings.figureChanged();
      if (!readAppearance()) {
        try { localStorage.setItem(appearancePreference, initialVariants[0].id); }
        catch { stored = false; }
      }
    }
    await show(Boolean(chosenFigure));
    if (!stored) status.textContent = 'Die Auswahl gilt für diese Sitzung. Der lokale Speicher ist nicht verfügbar.';
  },
});
if (!appearanceAvailable) {
  $('#open-avatar-editor').textContent = 'Avatar-Details nicht verfügbar';
  $('#open-avatar-editor').addEventListener('click', showUnavailable);
}
if (atlasDetail.available === false) {
  const button = $('#atlas-details-fehlen');
  button.hidden = false;
  button.addEventListener('click', showUnavailable);
} else {
  const button = $('#atlas-details-fehlen');
  button.hidden = false;
  button.textContent = 'Atlasdetails';
  button.removeAttribute('aria-haspopup');
  button.setAttribute('aria-controls', 'view anatomie-lerninhalt');
  button.addEventListener('click', () => revealAnatomy('atlas-detail', 'skelett', [
    state.figur === 'm' ? 'modelle/skelett/TA2-1038-M/lod0.glb' : 'female:node:1066',
  ], 'atlas-c1'));
}
// Figurabhängige Menüeinträge stehen bereits vor der Auswahl zur Verfügung.
for (const mode of ['zyklus', 'befruchtung', 'geburt', 'laktation']) {
  labSelector.querySelector(`[value="${mode}"]`).dataset.femaleLab = 'true';
}
labSelector.querySelector('[value="spermatogenese"]').dataset.maleLab = 'true';
$('#physio-zyklus-open').dataset.femaleLab = 'true';
for (const button of document.querySelectorAll('[data-figur]')) button.disabled = false;
void show(true);
if (avatarEditor && !readAppearance()) {
  atlasFigureChoice.hidden = false;
  avatarEditor.open();
}
