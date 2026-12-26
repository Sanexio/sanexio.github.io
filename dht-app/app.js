import { rechenketten, mountRechenkette } from './native-rechenketten.js';
import { mountPhysiologyTopic, populatePhysiologyTopics } from './physiologie-fachansicht.js';
// DHT-Browserfassung: lädt die mit dieser Fassung ausgelieferten 3D-Netze.
import * as THREE from 'three';
import { hormoneExamples, reflexDisplay, reflexSequence } from './reflex-und-hormone.js';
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
import { lymphDisplay } from './lymph-flow.js';
import { heartDisplay, tracerDisplay } from './funktionsansichten.js';
import { heartPanel, loadHeartConfig, nativeHeartDisplay } from './herzinnenraum.js';
import { mountPhysiology } from './physiologie.js';
import { labs, labAvailableFor, labGeometry, mountLab, populateLabDirectory, populateLabMenu, relatedLabs } from './physiology-lab.js';
import { headAppearance, positionedHair, styleAvatarHair } from './kopfverformung.js';
import { avatarBodyField, avatarPresets, avatarScale, parseProfile, profileIsFemale } from './avatar-profile.js';
import { morphAvatarGeometry, restoreAvatarGeometry } from './appearance/avatar-morph.js';
import { mountAvatarEditor } from './avatar-editor.js';
import { applySkin, prepareSkin } from './avatar-surface.js';
import { cloneGewebematerial, createGewebetexturen } from './gewebetexturen.js';
import { makeAtlasDetail } from './atlas-detail.js';
import { loadChoroidPlexus } from './plexus-chorioideus.js';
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
const detailUnavailable = 'Dieser Detailbereich ist in dieser Fassung nicht verfügbar';
const unavailableDialog = $('#detail-nicht-verfuegbar');
const showUnavailable = (reason = detailUnavailable) => {
  $('#detail-nicht-verfuegbar-text').textContent = typeof reason === 'string' ? reason : detailUnavailable;
  if (!unavailableDialog.open) unavailableDialog.showModal();
};
const updateEarReference = mountEarReference($('#mittelohr-open'), $('#mittelohr-reference'));
let avatar, editorDraft, editorActive = false;
const readAppearance = () => { try { return localStorage.getItem(appearancePreference); } catch { return undefined; } };

const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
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

const state = {figur: 'm', ebene: 'haut'};
const bodyPartsLayers = new Set(['bodyparts3d-urinary', 'bodyparts3d-digestive', 'bodyparts3d-larynx', 'bodyparts3d-heart']);
const bodyPartsControls = $('#bodyparts3d-controls');
const bodyPartsSelect = $('#bodyparts3d-structures');
const bodyPartsRoot = new THREE.Group();
scene.add(bodyPartsRoot);
let bodyPartsView;
const maleOnlyLayers = new Set(['faszien', 'haare']);
const organLayers = new Set(['urinary', 'reproductive']);
function layerUnavailableReason(figure, layer) {
  if (figure === 'w' && bodyPartsLayers.has(layer)) return 'BodyParts3D bildet einen männlichen Körper ab.';
  if (figure === 'w' && layer === 'heart-detail' && !femaleHeartDetailAvailable) {
    return 'Das weibliche 3D-Netz für Herzinnenraum und Klappen fehlt in dieser Fassung.';
  }
  if (figure === 'w' && layer === 'liver') {
    return 'Für den weiblichen Gallenfluss fehlen die benötigten Gallengangnetze.';
  }
  if (figure === 'w' && maleOnlyLayers.has(layer)) return 'Keine eigene Ebene für die weibliche Referenzfigur';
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
  const r = await fetch(url);
  if (!r.ok) throw Error(missingMessage);
  return r[type]();
};
const once = fn => { const cache = new Map(); return k => {
  if (!cache.has(k)) cache.set(k, fn(k).catch(e => { cache.delete(k); throw e; }));
  return cache.get(k);
}; };

const structureNames = new Map();
const meshNames = { male: new Map(), female: new Map() };
const meshLabIDs = { male: new Map(), female: new Map() };
const meshExplanations = { male: new Map(), female: new Map() };
let structureLexicon = {};
const loadStructureCatalog = once(async () => {
  const catalog = await get(new URL('./strukturkatalog.json', import.meta.url), 'json', 'Strukturkatalog fehlt.');
  structureLexicon = catalog.lexicon;
  for (const figure of ['male', 'female']) {
    const byMesh = meshNames[figure];
    const explanations = meshExplanations[figure];
    for (const entry of catalog[figure]) {
      structureNames.set(entry.id, entry);
      const binding = structureLexicon[entry.id];
      for (const id of entry.web) {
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
      if (!entry.side && !entry.namingStatus) continue;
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
const srgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);

// ---------- Laden (glTF-Binaer) ----------
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse = (buffer, base) => new Promise((ok, no) => loader.parse(buffer, base.href, ok, no));
const glb = async url => (await parse(await get(url), url)).scene;
const meshesOf = scene => { const list = []; scene.traverse(o => { if (o.isMesh) list.push(o); }); return list; };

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
  digestion: 'verdauung',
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

async function buildHair(figure, variant) {
  if (variant.hair === 'bald') return null;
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
  const node = new THREE.Mesh(geometry, mat({color: 0x493729}));
  node.userData = {label: 'Kopfhaar', id: STOCK_SCALP_HAIR};
  const group = new THREE.Group();
  group.add(node);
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
  const material = id === 'haut' ? mat({color: srgb(.72, .51, .40)})
    : id === 'lymph' ? mat({color: 0x006851, emissive: 0x004738, emissiveIntensity: .65})
    : id === 'unterhose' ? mat({vertexColors: true, roughness: 1})
    : mat({vertexColors: true, roughness: id === 'augen' ? .55 : .85});
  // Haut, die vollstaendig im Stoffbereich liegt, nicht zeichnen (sonst stoesst sie an den Hueften durch)
  if (id === 'haut') material.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 hautOriginal; varying vec3 hautP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhautP=hautOriginal;');
    s.fragmentShader = 'varying vec3 hautP;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(hautP.y>.668&&hautP.y<.928&&abs(hautP.x)<.2)discard;');
  };
  for (const mesh of meshesOf(group)) {
    if (id === 'haut' && mesh.userData.id === STOCK_SCALP_HAIR) group.userData.stockHair = mesh;
    if (id === 'haut' && ((appearanceAvailable && mesh.userData.id === STOCK_SCALP_HAIR) || UNDER_CLOTH.test(mesh.userData.id))) {
      mesh.removeFromParent();
      continue;
    }
    mesh.material = material;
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
    try { group.add(await loadChoroidPlexus(parse, material)); }
    catch (error) { console.warn('Nervenebene ohne Plexus-Originalnetze:', error.message); }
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

function showStructureName(title, id, reason, rawLabel = title) {
  const figure = state.figur === 'm' ? 'male' : 'female';
  const exact = structureNames.get(id);
  const entry = exact ?? meshNames[figure].get(id);
  const binding = !reason && (exact ? structureLexicon[exact.id] : meshExplanations[figure].get(id)?.binding);
  const namingStatus = reason ? '' : entry?.namingStatus ?? '';
  if (!reason && (entry?.side || namingStatus)) title = entry.title;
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
  if (title && binding?.[1]) {
    const explanation = document.createElement('span');
    explanation.className = 'struktur-erklaerung';
    explanation.textContent = binding[1];
    nameBox.append(explanation);
  }
}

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
    s.vertexShader = 'attribute vec3 garmentSource;varying vec3 garmentP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngarmentP=garmentSource;');
    s.fragmentShader = garmentShader(gm) + '\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(femaleGarment(garmentP)>.5)discard;');
  };
  prepareSkin(skin);
  const femaleSkin = new THREE.Mesh(body, skin);
  femaleSkin.userData.avatarSkin = true;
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
  for (const k of ['eye0', 'eye1']) group.add(new THREE.Mesh(parts.get(k), mat({color: 0x4a3b32, roughness: .5})));
  figures.w.add(group);
  return group;
}

const detailLayer = once(async key => {
  const [figure, id] = key.split(':');
  const body = figure === 'm' ? 'male' : 'female';
  const url = id === 'heart-detail' ? new URL('organatlas/herz-' + body + '.glb', FEMALE_BASE)
    : new URL('weiblich-hormon.glb', DATA);
  const group = figure === 'm' && id === 'heart-detail' ? new THREE.Group() : await glb(url);
  for (const mesh of meshesOf(group)) {
    const color = id === 'hormone' ? 0x4d527b : mesh.material.color;
    mesh.material = mat({ color });
  }
  await applyGewebetexturen(group, body);
  figures[figure].add(group);
  return group;
});

const femaleLayerAsset = once(async id => {
  const register = await femaleRegister;
  const file = id === 'nerven' ? 'female-nerven-lod1.glb' : 'weiblich-' + id + '.glb';
  const group = await atlasDetail.loadFemale(id, parse) ?? await glb(new URL(file, DATA));
  for (const mesh of meshesOf(group)) {
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    const old = mesh.material;
    const oxygenated = mesh.userData.oxygenated;
    const color = id === 'lymph' ? 0x677c50 : id === 'gefaesse'
      ? oxygenated === undefined ? 0x765868 : oxygenated ? 0xb14a43 : 0x494678
      : old.color;
    mesh.material = mat({color, vertexColors: !!mesh.geometry.attributes.color, map: old.map});
    const sourceName = mesh.userData.name ?? mesh.parent?.userData.name;
    if (!mesh.userData.id && /^female:node:\d+$/.test(sourceName)) mesh.userData.id = sourceName;
    const records = [mesh.userData.id, sourceName, mesh.name, mesh.parent?.name]
      .map(key => register.get(key)).filter(Boolean);
    const rejected = records.find(entry => entry.quality === 'verworfen');
    const named = records.find(entry => entry.names?.de || entry.names?.la);
    if (rejected) {
      mesh.userData.label = unclearName;
      mesh.userData.namingReason = rejected.reason;
    } else {
      mesh.userData.label = named?.names.de || named?.names.la || mesh.userData.label || '';
    }
  }
  await applyGewebetexturen(group, 'female');
  return group;
});

const femaleEyeOrgans = once(async () => {
  const nerves = await femaleLayerAsset('nerven');
  const eyeIDs = new Set([32, 39, 45, 47, 58, 60, 66, 73].map(id => 'female:node:' + id));
  const eyes = new THREE.Group();
  for (const mesh of meshesOf(nerves)) {
    if (eyeIDs.has(mesh.userData.id)) eyes.attach(mesh);
  }
  return eyes;
});

const femaleLayer = once(async id => {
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
  if (found.size !== ids.size) throw Error('Organsystem unvollständig: ' + systemIDs.join(', '));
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
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const vertical = THREE.MathUtils.degToRad(camera.fov) / 2;
  const angle = Math.min(vertical, Math.atan(Math.tan(vertical) * camera.aspect));
  const distance = Math.max(.10, 1.15 * sphere.radius / Math.sin(angle));
  controls.target.copy(sphere.center);
  camera.position.copy(sphere.center).addScaledVector(direction, distance);
  controls.update();
}

const bodyPartsBase = new URL('bodyparts3d/', DATA);
const bodyPartsRegister = once(async () => {
  const register = await get(new URL('register.json', bodyPartsBase), 'json');
  if (register.schema !== 'dht-bodyparts3d-app/1' || register.reference !== 'adult-male') {
    throw Error('BodyParts3D-Register hat ein unerwartetes Format.');
  }
  return register;
});

const bodyPartsLayer = once(async id => {
  const { groups } = await bodyPartsRegister();
  const { parts, colors } = groups[id];
  const concepts = new Map();
  const group = new THREE.Group();
  for (const part of parts) {
    if (!concepts.has(part.fma)) {
      const title = part.de && part.la ? part.de + ' · ' + part.la : part.en;
      const concept = new THREE.Group();
      concept.name = title + ' (' + part.fma + ')';
      concepts.set(part.fma, concept);
      group.add(concept);
    }
  }
  await Promise.all(parts.map(async part => {
    const concept = concepts.get(part.fma);
    const material = mat({color: colors[part.color], roughness: .85});
    const assets = await Promise.all(part.files.map(file => glb(new URL(file, bodyPartsBase))));
    for (const asset of assets) {
      for (const mesh of meshesOf(asset)) {
        mesh.material = material;
        mesh.userData.label = concept.name;
        mesh.userData.id = part.fma;
      }
    }
    concept.add(...assets);
  }));
  return { group, concepts };
});

function frameBodyParts(front = false) {
  const bounds = new THREE.Box3();
  let count = 0;
  for (const [fma, concept] of bodyPartsView.concepts) {
    concept.visible = !bodyPartsSelect.value || fma === bodyPartsSelect.value;
    if (concept.visible) {
      bounds.union(new THREE.Box3().setFromObject(concept));
      count += meshesOf(concept).length;
    }
  }
  frameAtlasBounds(bounds, front ? new THREE.Vector3(0, 0, 1) : undefined);
  view.dataset.layerMeshes = String(count);
  view.dataset.layerTextures = '0';
  status.textContent = 'BodyParts3D · männliche Referenz · ' + count + ' Teilnetze';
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
const shell = new Map();   // figur -> Huellgruppen
async function hull(figur) {
  if (!shell.has(figur)) shell.set(figur, figur === 'm'
    ? await Promise.all(['haut', 'unterhose', 'augen'].map(maleLayer))
    : [await femaleLayer('haut')]);
  return shell.get(figur);
}

function applyHull() {
  if (bodyPartsLayers.has(state.ebene)) return;
  const groups = shell.get(state.figur);
  if (!groups) return;
  const full = state.ebene === 'haut', a = full ? 1 : state.ebene === 'heart-detail' ? 0 : slider.value / 100;
  for (const g of groups) {
    g.visible = a > 0 || markerMode;
    g.traverse(o => {
      if (!o.isMesh || o.userData.garment) return;
      const m = o.material;
      const transparent = a < 1;
      if (m.transparent !== transparent) {
        m.transparent = transparent;
        m.needsUpdate = true;
      }
      m.opacity = a * (full ? 1 : .6);
      m.depthWrite = !transparent;
      o.renderOrder = full ? 0 : 3;
    });
  }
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
let focusCamera;
const atlasDetail = makeAtlasDetail({view});
function clearFocus() {
  for (const [mesh, material] of focus) {
    mesh.material.dispose();
    mesh.material = material;
  }
  focus.clear();
  for (const [mesh, wasVisible] of focusVisibility) mesh.visible = wasVisible;
  focusVisibility.clear();
  if (focusCamera) {
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    // Consume any pending orbit movement before restoring the saved framing.
    controls.update();
    camera.position.copy(focusCamera.position);
    controls.target.copy(focusCamera.target);
    focusCamera = undefined;
    controls.update();
    controls.enableDamping = damping;
  }
}

function highlightOrgans(group, label) {
  group.traverse(mesh => {
    if (!mesh.isMesh || mesh.userData.label !== label) return;
    focus.set(mesh, mesh.material);
    mesh.material = cloneGewebematerial(mesh.material);
    mesh.material.emissive.set(0x117d77);
    mesh.material.emissiveIntensity = .75;
  });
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
  if (!supported.has(layerID)) return null;
  physiology.stop(false);
  complaints.cancel();
  state.ebene = layerID;
  const expected = request + 1;
  const layer = await show();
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
  if (entry.isolateInFigure) {
    focusCamera = {position: camera.position.clone(), target: controls.target.clone()};
    for (const mesh of meshesOf(figures[state.figur])) {
      if (focus.has(mesh) || !mesh.visible) continue;
      focusVisibility.set(mesh, mesh.visible);
      mesh.visible = false;
    }
    const bounds = new THREE.Box3();
    for (const mesh of focus.keys()) bounds.expandByObject(mesh);
    frameAtlasBounds(bounds);
  }
  showStructureName(entry.title, entry.id, entry.namingReason);
  showOrganLabs(entry.title, entry.id);
  return related.sort((a, b) => a.position.distanceToSquared(center) - b.position.distanceToSquared(center))
    .map(item => item.id);
}

const findingMarkers = mountFindingMarkers(view, (...args) => findings.openMarker(...args));
const findings = mountFindings(focusStudyOrgan, () => complaints.entries(), neighboringOrgans,
  id => complaints.show(id), { figure: () => state.figur === 'm' ? 'male' : 'female',
    show: showAtlasStructure, prepareFemaleCatalog, loadStructureCatalog,
    entry: id => structureNames.get(id),
    experiments: (entry, figure) => relatedLabs('', figure === 'male' ? 'm' : 'w', entry.physiology),
    openLab: openAnatomyLab }, findingMarkers.set);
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

async function show(manualAnatomy = false, lesson, visionLab = false) {
  if (state.figur === 'w' && bodyPartsLayers.has(state.ebene)) {
    state.ebene = state.ebene === 'bodyparts3d-urinary' ? 'urinary' : 'organ';
  }
  if (layerUnavailableReason(state.figur, state.ebene)) state.ebene = 'haut';
  const mine = ++request, {figur, ebene} = state;
  const active = editorActive ? editorDraft : avatar;
  const profile = active && (figur === 'w') === profileIsFemale(active) ? active : undefined;
  atlasDetail.setView(null);
  if (ebene !== 'organ' && markerMode) setMarkerMode(false);
  clearFocus();
  nameBox.hidden = true;
  delete nameBox.dataset.structureId;
  showOrganLabs();
  for (const control of document.querySelectorAll('[data-female-lab], [data-male-lab]')) {
    control.hidden = control.disabled = (figur !== 'w' && control.hasAttribute('data-female-lab')) ||
      (figur !== 'm' && control.hasAttribute('data-male-lab'));
  }
  for (const [option, label, layer] of detailOptions) {
    option.textContent = layerUnavailableReason(figur, layer)
      ? label + ' · weibliches 3D-Netz fehlt' : label;
  }
  status.textContent = 'Wird geladen …';
  appearanceField.hidden = figur !== 'm' || !appearanceAvailable;
  refreshLabDirectory();
  for (const b of document.querySelectorAll('[data-figur]')) b.setAttribute('aria-pressed', b.dataset.figur === figur);
  for (const b of document.querySelectorAll('[data-ebene]')) {
    b.setAttribute('aria-pressed', b.dataset.ebene === ebene || (b.dataset.ebene === 'organ' && organSystemLayer(ebene)));
    const reason = layerUnavailableReason(figur, b.dataset.ebene);
    b.disabled = !!reason;
    b.title = reason;
    const note = b.querySelector('.ebenengrund');
    if (note) {
      note.textContent = reason;
      note.hidden = !reason;
    }
  }
  updateEarReference(figur === 'w' && ebene === 'skelett');
  const depthIndex = depthButtons.findIndex(button => button.dataset.ebene === (organSystemLayer(ebene) ? 'organ' : ebene));
  if (depthIndex >= 0) {
    depth.value = depthIndex;
    depth.setAttribute('aria-valuetext', depthButtons[depthIndex].textContent);
  }
  const source = bodyPartsLayers.has(ebene);
  if (!source && bodyPartsRoot.children.length) home();
  bodyPartsView = undefined;
  bodyPartsRoot.clear();
  bodyPartsControls.hidden = true;
  $('#bodyparts3d-note').hidden = !source;
  $('#ganz').textContent = source ? 'Ganzes Präparat' : 'Ganze Figur';
  slider.disabled = source || ebene === 'haut' || ebene === 'heart-detail';
  document.body.dataset.ready = '';
  try {
    if (source) {
      figures.m.visible = figures.w.visible = false;
      organControls.hidden = true;
      anatomyPanel.hide();
      view.dataset.femaleOrganOverviewExtra = '0';
      femaleOverviewVisible = false;
      const specimen = await bodyPartsLayer(ebene);
      if (mine !== request) return;
      bodyPartsView = specimen;
      bodyPartsRoot.add(specimen.group);
      bodyPartsSelect.replaceChildren(new Option('Alle Teilnetze', ''),
        ...Array.from(specimen.concepts, ([fma, concept]) => new Option(concept.name, fma)));
      bodyPartsControls.hidden = false;
      frameBodyParts(true);
      document.body.dataset.ready = `${figur}-${ebene}`;
      return specimen.group;
    }
    const [shellGroups] = await Promise.all([hull(figur), loadStructureCatalog().catch(() => null)]);
    const variants = figur === 'm' ? await maleAppearances() : null;
    const variant = variants?.find(candidate => candidate.id === (profile ? 'atlas' : appearanceSelect.value));
    const showHair = appearanceAvailable && (ebene === 'haut' || ebene === 'haare');
    const hair = !showHair ? null : ebene === 'haare' ? await maleHair('atlas')
      : profile ? await avatarHair(figur + ':' + (profile.hair === 'bald' ? 'crop' : profile.hair)) : variant ? await maleHair(variant.id) : null;
    const detail = ['heart-detail', 'hormone'].includes(ebene);
    const selectedOrgans = ebene === 'male-kidney' ? ['harnorgane']
      : ebene === 'liver-detail' ? ['leber-galle-pankreas']
      : organSystemLayer(ebene) ? organSystemIDs(ebene) : null;
    const eyeOrgans = figur === 'w' && (ebene === 'organ' || ebene === 'nerven')
      ? await femaleEyeOrgans() : null;
    const layer = ebene === 'haare' ? hair : ebene === 'haut' ? null
      : detail ? await detailLayer(figur + ':' + ebene)
      : selectedOrgans ? await buildOrganSystems(figur, selectedOrgans)
      : await (figur === 'm' ? maleLayer : femaleLayer)(ebene);
    if (mine !== request) return;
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
    if (variant && profile) applyHeadAppearance(morphGroups, {id: 'atlas'});
    figures[figur].scale.setScalar(avatarScale(profile));
    if (profile && hair && ebene === 'haut') {
      const t = profile.hairColor, gray = profile.gray;
      const base = srgb(.18+.76*t,.15+.58*t,.14+.43*t);
      hair.children[0].material.color.copy(base.lerp(srgb(.80, .81, .83), gray));
      styleAvatarHair(hair.children[0], profile);
    }
    if (shellGroups[0]) for (const mesh of meshesOf(shellGroups[0])) {
      if (figur === 'm' || mesh.userData.avatarSkin) applySkin(mesh, figures[figur], profile, figur === 'w');
      else if (!mesh.userData.garment && figur === 'w') {
        mesh.material.color.copy(profile ? srgb(.31-.23*profile.eyes,.17+.16*profile.eyes,.10+.34*profile.eyes) : new THREE.Color(0x4a3b32));
      }
    }
    if (variant && !profile) applyHeadAppearance(morphGroups, variant);
    if (figur === 'm') for (const mesh of meshesOf(shellGroups[2])) {
      // The anatomical cornea and anterior segment are opaque in the atlas.
      // Keep them in anatomical views and expose the iris in the avatar.
      if (['Cornea', 'Segmentum anterius bulbi oculi'].includes(mesh.userData.label)) {
        mesh.visible = !profile || ebene !== 'haut';
      }
      if (/iris/i.test(mesh.name + mesh.userData.label)) {
        if (profile) {
          if (!mesh.userData.avatarOriginalIris) {
            mesh.userData.avatarOriginalIris = mesh.material;
            mesh.userData.avatarIris = mesh.material.clone();
            mesh.userData.avatarIris.vertexColors = false;
          }
          mesh.material = mesh.userData.avatarIris;
          mesh.material.color.copy(srgb(.31-.23*profile.eyes,.17+.16*profile.eyes,.10+.34*profile.eyes));
        } else if (mesh.userData.avatarOriginalIris) mesh.material = mesh.userData.avatarOriginalIris;
      }
    }
    if (extra && !extra.parent) figures.w.add(extra);
    if (profile) morphAvatarGeometry(avatarGroups, figures[figur], profile);
    const keep = new Set([...shellGroups, layer, hair, extra, complaints.roots[figur]]);
    for (const g of figures[figur].children) g.visible = keep.has(g);
    femaleOverviewVisible = !!extra;
    view.dataset.femaleOrganOverviewExtra = String(extra?.userData.additionalOrganIDs ?? 0);
    if (ebene === 'organ') findingMarkers.attach(figur, layer);
    applyHull();
    const layerMeshCount = meshesOf(layer ?? shellGroups[0]).length;
    const partial = layer && ebene !== 'haare' && !labSelector.value
      ? figur === 'w' ? 'Weibliche Teilansicht – nicht alle Strukturen sind vorhanden.'
        : 'Männliche Teilansicht – nicht alle Strukturen sind vorhanden.'
      : '';
    status.textContent = figur === 'w' && ebene === 'organ' && supplementFemaleOrganOverview.available === false
      ? 'Ergänzende Organübersicht: ' + detailUnavailable
      : figur === 'w' && ebene === 'lymph' ? [partial, layerMeshCount + ' Lymphnetze verfügbar.'].filter(Boolean).join(' ')
      : ebene === 'haare' && !hair ? 'Bei dieser Aussehensvariante ist kein Kopfhaar ausgewählt.' : partial;
    atlasDetail.setView(figures[figur], selectedOrgans ? 'organ' : ebene, layer, variant);
    if (course) anatomyPanel.show(topic, course, figur, lesson?.selected);
    else anatomyPanel.hide();
    view.dataset.layerMeshes = String(layerMeshCount);
    view.dataset.layerTextures = String(meshesOf(layer ?? shellGroups[0])
      .filter(mesh => mesh.userData.gewebetextur).length);
    document.body.dataset.ready = `${figur}-${ebene}`;
    return lesson && ebene === 'haut' ? shellGroups[0] : layer;
  } catch (e) {
    if (mine !== request) return;
    console.error(e);
    status.textContent = 'Diese Ansicht konnte nicht geladen werden. Bitte Seite neu laden.';
  }
}

function home() {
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
const labSelector = $('#physio-ablauf');
const detailOptions = [['heart-detail', 'heart-detail']].map(([mode, layer]) => {
  const option = labSelector.querySelector(`[value="${mode}"]`);
  return [option, option.textContent, layer];
});
populatePhysiologyTopics(labSelector);
populateLabMenu(labSelector);
for (const mode of ['zyklus', 'geburt', 'laktation']) {
  labSelector.querySelector(`[value="${mode}"]`).dataset.femaleLab = 'true';
}
labSelector.querySelector('[value="spermatogenese"]').dataset.maleLab = 'true';
$('#physio-zyklus-open').dataset.femaleLab = 'true';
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
const physiology = mountPhysiology({
  scene,
  openStructure: ids => findings.openStructure(ids),
  async open(mode, data, activation) {
    const { pathID, opener = labSelector } = activation ?? {};
    complaints.cancel();
    const figure = state.figur;
    const views = data.views;
    const vascular = ['circulation', 'pulmonary', 'pulswelle', 'gefaessfluss'].includes(mode);
    const unavailableReason = layerUnavailableReason(figure, mode);
    if (unavailableReason) return { unavailable: unavailableReason, notify: () => showUnavailable(unavailableReason) };
    if ((figure === 'm' && mode === 'pulmonary') ||
        (mode === 'nerve-examples' && nerveExamples.available === false) ||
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
        animation: nerveExamples(panel, {
          ...course,
          selectStructure: id => anatomyPanel.show('nervenbeispiele', course, figure, id),
        }),
        panel,
      };
    }
    if (mode === 'hormone-examples') {
      await show();
      const panel = $('#hormon-beispiele');
      const controls = { hr: $('#puls'), rr: $('#atem'), urine: $('#harn-rate') };
      return { animation: hormoneExamples(panel, controls, figure === 'w', () => $('#physio-zyklus-open').click()), panel };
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
    if (rechenketten.includes(mode)) {
      const panel = $('#physio-card-' + mode);
      const animation = mountRechenkette(panel, data.rechenkette);
      panel.dataset.rechenkette = data.rechenkette.id;
      return { animation, panel };
    }
    if (mode === 'zyklus') {
      const panel = $('#physio-card-zyklus');
      return { animation: mountFemaleCycle(panel, data.phys1.cycle), panel };
    }
    if (data.fachmodell) {
      const panel = $('#physio-fachmodell');
      return { animation: mountPhysiologyTopic(panel, data.fachmodell), panel };
    }
    if (mode.startsWith('lab-')) {
      const lab = labs.find(item => mode === 'lab-' + item.id);
      if (!lab || !labAvailableFor(lab, figure)) return null;
      let targets = [];
      let context = [];
      let kidneyLayer;
      const focusID = lab.figureLike ?? lab.id;
      const spec = labGeometry[focusID];
      if (!lab.panelOnly && spec && !(figure === 'w' && spec.maleOnly)) {
        const expected = request + 1;
        state.ebene = ['water', 'chronic-kidney-disease'].includes(focusID) && figure === 'm' ? 'male-kidney' :
          (figure === 'w' && spec.femaleLayer ? spec.femaleLayer : spec.layer);
        const layer = await show(false, undefined, figure === 'w' && focusID === 'vision');
        kidneyLayer = figure === 'w' && ['baroreflex', 'raas'].includes(focusID) ? await femaleLayer('urinary') : null;
        if (expected !== request || state.figur !== figure) return null;
        const groups = spec.layer === 'haut' ? [shell.get(figure)?.[0]].filter(Boolean) : [layer].filter(Boolean);
        const meshes = groups.flatMap(meshesOf).filter(mesh => mesh.visible && mesh.material?.clone && !mesh.userData.garment);
        const terms = figure === 'w' ? spec.femaleTerms ?? spec.terms : spec.terms;
        const matches = text => !/impress/i.test(text) && (!terms || terms.test(text));
        targets = meshes.filter(mesh => matches([mesh.name, mesh.userData.label, mesh.userData.id].join(' ')));
        context = terms ? meshes.filter(mesh => !targets.includes(mesh)) : [];
        if (kidneyLayer) {
          const kidneyIDs = new Set(['female:node:565', 'female:node:594', 'female:node:596', 'female:node:599']);
          for (const mesh of meshesOf(kidneyLayer).filter(mesh => mesh.visible && mesh.material?.clone)) {
            (kidneyIDs.has(mesh.userData.id) ? targets : context).push(mesh);
          }
          kidneyLayer.visible = true;
        }
        if (targets.length) {
          const box = new THREE.Box3();
          for (const mesh of targets) box.union(new THREE.Box3().setFromObject(mesh));
          box.getCenter(controls.target);
          const size = box.getSize(new THREE.Vector3());
          const radius = Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
          camera.position.copy(controls.target).add(new THREE.Vector3(0, 0, (radius + size.z / 2) * 1.14));
          controls.update();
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
      if (kidneyLayer) {
        const close = animation.close;
        animation.close = () => {
          close();
          kidneyLayer.visible = false;
        };
      }
      return { animation, panel };
    }
    state.ebene = mode === 'heart-detail' || mode === 'hormone' ? mode : ['nerve','reflex'].includes(mode) ? 'nerven'
      : vascular ? 'gefaesse' : mode === 'lymph' ? 'lymph'
      : mode === 'liver' ? 'liver-detail'
      : mode === 'kidney' ? (figure === 'm' ? 'male-kidney' : 'urinary') : 'organ';
    const layer = await show();
    if (!layer) return null;
    const fitDetail = (box) => {
      box.getCenter(controls.target);
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const size = box.getSize(new THREE.Vector3());
      const distance = Math.max(size.y, size.x / camera.aspect) / (2 * half) + size.z / 2;
      camera.position.copy(controls.target).add(new THREE.Vector3(0, 0, distance * 1.15));
      controls.update();
    };
    if (figure === 'w' && mode === 'kidney') {
      const requested = request;
      const data = await loadAnatomy('weibliche-harnwege');
      if (requested !== request) return null;
      const animation = femaleUrinaryDisplay(layer, data,
        {rate: $('#harn-rate'), empty: $('#harn-entleeren')});
      if (!animation.bounds.isEmpty()) fitDetail(animation.bounds);
      return { animation, figure };
    }
    if (figure === 'w' && Object.hasOwn(femaleFunctionSystems, mode)) {
      const requested = request;
      const [catalog, register] = await Promise.all([organCatalog(), femaleRegister]);
      if (requested !== request) return null;
      const system = catalog.figures.w.systems.find(row => row.id === femaleFunctionSystems[mode]);
      const femaleIDs = new Set((system?.ids ?? []).filter(id => register.get(id)?.quality === 'gesichert'));
      const box = new THREE.Box3();
      for (const mesh of meshesOf(layer)) {
        if (mesh.visible && femaleIDs.has(mesh.userData.id)) box.union(new THREE.Box3().setFromObject(mesh));
      }
      if (!box.isEmpty()) fitDetail(box);
      return { layer, figure, femaleIDs };
    }
    if (mode === 'heart-detail') {
      const selector = $('#herz-struktur');
      selector.value = 'all';
      const animation = figure === 'm'
        ? await nativeHeartDisplay(layer, data.cardiacRates, selector, cardiacPanel)
        : heartDisplay(layer, data.cardiacRates, selector, cardiacPanel, await loadHeartConfig());
      if (state.figur !== figure || state.ebene !== 'heart-detail') {
        animation.close();
        return null;
      }
      const box = animation.bounds ?? new THREE.Box3();
      for (const mesh of meshesOf(layer)) if (mesh.visible) box.union(new THREE.Box3().setFromObject(mesh));
      if (!box.isEmpty()) fitDetail(box);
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
      const animation = mode === 'pulmonary' ? femaleCircuit(layer, mode, data)
        : makeNativeFlow({ binding, data, mode, panel });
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
      const animation = liverDisplay(layer, figure, panel);
      if (!animation.bounds.isEmpty()) fitDetail(animation.bounds);
      return { animation, panel };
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
        if (layer && state.ebene === 'organ') highlightOrgans(layer, structure.rawLabel);
        showOrganLabs(structure.rawLabel, structure.id);
      });
    }
  },
});

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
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
  const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const hull = new Set(shell.get(state.figur) || []);
  const targets = [];
  const markerRoot = complaints.roots[state.figur];
  const groups = bodyPartsView ? [bodyPartsView.group]
    : figures[state.figur].children.filter(g => g !== markerRoot && (state.ebene === 'haut' || !hull.has(g)));
  groups.forEach(g => g.traverse(o => {
    if (o.isMesh && !o.userData.nonSelectable && shown(o)) targets.push(o);
  }));
  const hit = ray.intersectObjects(targets, false)[0];
  if (complaints.active()) {
    complaints.add(hit);
    return;
  }
  const { label = '', id, namingReason } = hit?.object.userData ?? {};
  if (state.ebene === 'organ' && label) {
    clearFocus();
    const group = groups.find(node => node.visible);
    if (group) highlightOrgans(group, label);
    study.selectOrgan(label);
    findings.selectOrgan(label);
  }
  showStructureName(label, id, namingReason);
  showOrganLabs(label, id);
});

new ResizeObserver(resize).observe(view);
resize(); home();
renderer.setAnimationLoop(now => {
  physiology.tick(now);
  controls.update();
  atlasDetail.update(now, !$('#physio-ablauf').value && !complaints.active() && !markerMode && !focusVisibility.size);
  complaints.update(camera, state.ebene === 'haut');
  findingMarkers.update(camera, markerMode && document.body.dataset.ready === state.figur + '-organ' &&
    !$('#physio-ablauf').value && !complaints.active());
  renderer.render(scene, camera);
});
const initialVariants = await maleAppearances();
if (avatar && profileIsFemale(avatar)) state.figur = 'w';
const editor = appearanceAvailable ? mountAvatarEditor({
  variants: initialVariants, current: () => avatar, canvas: renderer.domElement,
  begin: () => ({figur: state.figur, ebene: state.ebene, preset: state.figur === 'w' ? 'ada' : appearanceSelect.value}),
  async preview(profile) {
    editorActive = true;
    editorDraft = profile;
    state.figur = profileIsFemale(profile) ? 'w' : 'm';
    state.ebene = 'haut';
    await show();
    if (editorActive && editorDraft === profile) {
      controls.target.set(0, .94, 0);
      camera.position.set(0, .94, 4.65);
      controls.update();
      renderer.render(scene, camera);
    }
    if (document.body.dataset.ready !== state.figur + '-haut') throw Error('Vorschau nicht verfügbar');
    const field = avatarBodyField(profile), scale = avatarScale(profile);
    const center = new THREE.Vector3(...field(0, 1.60, .12)).multiplyScalar(scale).project(camera);
    const edge = new THREE.Vector3(...field(.20, 1.73, .12)).multiplyScalar(scale).project(camera);
    return {
      x: (1 + center.x) * renderer.domElement.width / 2,
      y: (1 - center.y) * renderer.domElement.height / 2,
      width: (edge.x - center.x) * renderer.domElement.width,
      height: (edge.y - center.y) * renderer.domElement.height,
    };
  },
  async finish(profile, previous) {
    editorActive = false;
    editorDraft = undefined;
    let stored = true;
    if (profile) {
      avatar = profile;
      try { localStorage.setItem(appearancePreference, 'avatar/2:' + JSON.stringify(avatar)); }
      catch { stored = false; }
      state.figur = profileIsFemale(avatar) ? 'w' : 'm';
      state.ebene = 'haut';
      findings.figureChanged();
    } else {
      Object.assign(state, {figur: previous.figur, ebene: previous.ebene});
      if (!readAppearance()) {
        try { localStorage.setItem(appearancePreference, initialVariants[0].id); }
        catch { stored = false; }
      }
    }
    await show();
    if (!stored) status.textContent = 'Die Auswahl gilt für diese Sitzung. Der lokale Speicher ist nicht verfügbar.';
  },
}) : null;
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
show().then(() => { if (!readAppearance()) editor?.open(); });
