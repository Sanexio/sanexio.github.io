// DHT-Browserfassung: laedt dieselben Netze wie die Apple-App (Stand app/mvp3).
import * as THREE from 'three';
import { hormoneExamples, reflexDisplay } from './reflex-und-hormone.js';
import { mountElbow } from './ellenbogen.js';
import { mountComplaints } from './beschwerden.js';
import { mountFindings } from './befunde.js';
import { mountFindingMarkers } from './befundmarker.js';
import { mountStudy } from './studie.js';
import { femaleCircuit, femaleLymph } from './weibliche-physiologie.js';
import { heartDisplay, tracerDisplay } from './funktionsansichten.js';
import { heartPanel, loadHeartConfig, nativeHeartDisplay } from './herzinnenraum.js';
import { mountPhysiology } from './physiologie.js';
import {GLTFLoader} from '../dht-test/avatar/vendor/loaders/GLTFLoader.js';
import {OrbitControls} from '../dht-test/avatar/vendor/controls/OrbitControls.js';
import {MeshoptDecoder} from '../dht-test/avatar/vendor/meshopt/meshopt_decoder.js';

const $ = s => document.querySelector(s);
const view = $('#view'), status = $('#status'), nameBox = $('#name'), slider = $('#huelle');
const FEMALE_BASE = new URL('../dht-test/avatar/', import.meta.url);
const DATA = new URL('./netze/', import.meta.url);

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

const state = {figur: 'm', ebene: 'haut'};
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

const get = async (url, type = 'arrayBuffer') => {
  const r = await fetch(url);
  if (!r.ok) throw Error('Datei fehlt: ' + url.pathname);
  return r[type]();
};
const once = fn => { const cache = new Map(); return k => {
  if (!cache.has(k)) cache.set(k, fn(k).catch(e => { cache.delete(k); throw e; }));
  return cache.get(k);
}; };

const mat = o => new THREE.MeshStandardMaterial({roughness: .93, metalness: 0, side: THREE.DoubleSide, ...o});
const srgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);

// ---------- Laden (glTF-Binaer) ----------
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse = (buffer, base) => new Promise((ok, no) => loader.parse(buffer, base.href, ok, no));
const glb = async url => (await parse(await get(url), url)).scene;
const meshesOf = scene => { const list = []; scene.traverse(o => { if (o.isMesh) list.push(o); }); return list; };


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

const maleLayer = once(async id => {
  const group = await glb(new URL(id + '.glb', DATA));
  const material = id === 'haut' ? mat({color: srgb(.72, .51, .40)})
    : id === 'unterhose' ? mat({vertexColors: true, roughness: 1})
    : mat({vertexColors: true, roughness: id === 'augen' ? .55 : .85});
  // Haut, die vollstaendig im Stoffbereich liegt, nicht zeichnen (sonst stoesst sie an den Hueften durch)
  if (id === 'haut') material.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 hautP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhautP=position;');
    s.fragmentShader = 'varying vec3 hautP;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(hautP.y>.668&&hautP.y<.928&&abs(hautP.x)<.2)discard;');
  };
  for (const mesh of meshesOf(group)) {
    if (id === 'haut' && UNDER_CLOTH.test(mesh.userData.id)) { mesh.removeFromParent(); continue; }
    mesh.material = material;
    if (id === 'unterhose') {
      fitClothing(mesh.geometry);
      mesh.userData.label = '';
      mesh.userData.garment = true;
      mesh.renderOrder = 2;
    }
  }
  figures.m.add(group);
  return group;
});


// ---------- weiblich ----------
const femaleWeb = get(new URL('female-web.json', FEMALE_BASE), 'json');
const femaleNames = get(new URL('female-register.json', FEMALE_BASE), 'json').then(r =>
  new Map(r.entries.map(e => [e.mesh, e.names?.de || e.names?.la || ''])));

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
  const skin = mat({color: srgb(.66, .46, .34), roughness: .94});
  skin.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 garmentP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngarmentP=position;');
    s.fragmentShader = garmentShader(gm) + '\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(femaleGarment(garmentP)>.5)discard;');
  };
  group.add(new THREE.Mesh(body, skin));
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
  figures[figure].add(group);
  return group;
});

const femaleLayer = once(async id => {
  if (id === 'haut') return femaleShell();
  if (id === 'gefaesse' || id === 'lymph') {
    const group = await glb(new URL('weiblich-' + id + '.glb', DATA));
    for (const mesh of meshesOf(group)) {
      const oxygenated = mesh.userData.oxygenated;
      const color = id === 'lymph' ? 0x677c50 : oxygenated === undefined ? 0x765868 : oxygenated ? 0xb14a43 : 0x494678;
      mesh.material = mat({ color });
    }
    figures.w.add(group);
    return group;
  }
  const names = await femaleNames, group = new THREE.Group();
  const specs = id === 'nerven' || id === 'gefaesse' ? null : (await femaleWeb).layers[id];
  const urls = specs ? specs.map(s => new URL(s.file, FEMALE_BASE)) : id === 'nerven' ? [new URL('female-nerven-lod1.glb', DATA)] : [];
  if (!urls.length) throw Error('NICHT_VORHANDEN');
  let done = 0;
  for (const url of urls) {
    status.textContent = `Ebene wird geladen … ${done++}/${urls.length}`;
    const gltf = await parse(await get(url), url);
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      const old = o.material;
      o.material = mat({color: old.color, vertexColors: !!o.geometry.attributes.color, map: old.map});
      o.userData.label = names.get(o.name) || names.get(o.parent?.name) || '';
    });
    group.add(gltf.scene);
  }
  figures.w.add(group);
  return group;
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
function clearFocus() {
  for (const [mesh, material] of focus) {
    mesh.material.dispose();
    mesh.material = material;
  }
  focus.clear();
}

function highlightOrgans(group, label) {
  group.traverse(mesh => {
    if (!mesh.isMesh || mesh.userData.label !== label) return;
    focus.set(mesh, mesh.material);
    mesh.material = mesh.material.clone();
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
async function showAtlasStructure(entry, figure) {
  if (figure !== (state.figur === 'm' ? 'male' : 'female')) return null;
  const layerID = ['urinary','reproductive'].includes(entry.layer) ? 'organ' : entry.layer;
  const supported = new Set(['haut','muskel','skelett','organ','binde','nerven','gefaesse','lymph']);
  if (!supported.has(layerID)) return null;
  physiology.stop(false);
  complaints.cancel();
  state.ebene = layerID;
  const expected = request + 1;
  const layer = await show();
  if (expected !== request) return null;
  const group = layer ?? shell.get(state.figur)?.[0];
  const meshIDs = new Set(entry.web);
  const related = [];
  let center;
  group?.traverse(mesh => {
    if (!mesh.isMesh || !mesh.userData.id) return;
    const bounds = new THREE.Box3().setFromObject(mesh);
    const position = bounds.getCenter(new THREE.Vector3());
    if (meshIDs.has(mesh.userData.id)) {
      focus.set(mesh, mesh.material);
      mesh.material = mesh.material.clone();
      mesh.material.emissive.set(0x117d77);
      mesh.material.emissiveIntensity = .75;
      center ??= position;
    } else {
      related.push({ id: mesh.userData.id, position });
    }
  });
  if (!center) return null;
  nameBox.textContent = entry.title;
  nameBox.hidden = false;
  return related.sort((a, b) => a.position.distanceToSquared(center) - b.position.distanceToSquared(center))
    .map(item => item.id);
}

const findingMarkers = mountFindingMarkers(view, (...args) => findings.openMarker(...args));
const findings = mountFindings(focusStudyOrgan, () => complaints.entries(), neighboringOrgans,
  id => complaints.show(id), { figure: () => state.figur === 'm' ? 'male' : 'female', show: showAtlasStructure }, findingMarkers.set);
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
async function show() {
  const mine = ++request, {figur, ebene} = state;
  if (ebene !== 'organ' && markerMode) setMarkerMode(false);
  clearFocus();
  nameBox.hidden = true;
  status.textContent = 'Wird geladen …';
  for (const b of document.querySelectorAll('[data-figur]')) b.setAttribute('aria-pressed', b.dataset.figur === figur);
  for (const b of document.querySelectorAll('[data-ebene]')) {
    b.setAttribute('aria-pressed', b.dataset.ebene === ebene);

  }
  const depthIndex = depthButtons.findIndex(button => button.dataset.ebene === ebene);
  if (depthIndex >= 0) {
    depth.value = depthIndex;
    depth.setAttribute('aria-valuetext', depthButtons[depthIndex].textContent);
  }
  slider.disabled = ebene === 'haut' || ebene === 'heart-detail';
  document.body.dataset.ready = '';
  try {
    await hull(figur);
    const detail = ['heart-detail', 'hormone'].includes(ebene);
    const layer = ebene === 'haut' ? null : detail ? await detailLayer(figur + ':' + ebene)
      : await (figur === 'm' ? maleLayer : femaleLayer)(ebene);
    if (mine !== request) return;
    figures.m.visible = figur === 'm'; figures.w.visible = figur === 'w';
    const keep = new Set([...shell.get(figur), layer, complaints.roots[figur]]);
    for (const g of figures[figur].children) g.visible = keep.has(g);
    if (ebene === 'organ') findingMarkers.attach(figur, layer);
    applyHull();
    status.textContent = figur === 'w' && layer ? 'Weibliche Teilansicht – nicht alle Strukturen sind vorhanden.' : '';
    document.body.dataset.ready = `${figur}-${ebene}`;
    return layer;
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
const cardiacPanel = heartPanel($('#herz-lehrmodell'));
const physiology = mountPhysiology({
  scene,
  async open(mode, data) {
    complaints.cancel();
    const figure = state.figur;
    const views = data.views;
    const vascular = mode === 'circulation' || mode === 'pulmonary';
    if (mode === 'hormone-examples') {
      await show();
      const panel = $('#hormon-beispiele');
      return { animation: hormoneExamples(panel), panel };
    }
    if ((figure === 'w' && ['nerve','reflex'].includes(mode)) ||
        (figure === 'm' && mode === 'hormone')) {
      await show();
      return null;
    }
    anatomyView ||= { layer: state.ebene, position: camera.position.clone(), target: controls.target.clone() };
    state.ebene = mode === 'heart-detail' || mode === 'hormone' ? mode : ['nerve','reflex'].includes(mode) ? 'nerven'
      : vascular ? 'gefaesse' : mode === 'lymph' ? 'lymph' : 'organ';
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
    if (figure === 'w' && vascular) {
      const animation = femaleCircuit(layer, mode, data);
      const box = new THREE.Box3();
      for (const mesh of meshesOf(layer)) if (mesh.visible) box.union(new THREE.Box3().setFromObject(mesh));
      if (!box.isEmpty()) fitDetail(box);
      return { animation };
    }
    if (figure === 'w' && mode === 'lymph') {
      const animation = femaleLymph(layer);
      fitDetail(new THREE.Box3().setFromObject(layer));
      return { animation };
    }
    if (mode === 'digestion' || mode === 'kidney' && figure === 'm') {
      const files = mode === 'kidney' ? data.urinary.structures.map(row => row.file)
        : figure === 'w' ? data.motion.digestion.femaleOrder.map(i => 'female:node:' + i)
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
    anatomyView = null;
    if (restoreLayer) show();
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
    findings.figureChanged();

    show();
  }
  else if (b.dataset.ebene) { complaints.cancel(); physiology.stop(false); state.ebene = b.dataset.ebene; show(); }
  else if (b.dataset.dreh) {
    const off = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), b.dataset.dreh * Math.PI / 4);
    camera.position.copy(controls.target).add(off); controls.update();
  } else if (b.id === 'ganz') home();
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

// Antippen nennt die Struktur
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
  const groups = figures[state.figur].children.filter(g => g !== markerRoot && (state.ebene === 'haut' || !hull.has(g)));
  groups.forEach(g => g.traverse(o => { if (o.isMesh && shown(o)) targets.push(o); }));
  const hit = ray.intersectObjects(targets, false)[0];
  if (complaints.active()) {
    complaints.add(hit);
    return;
  }
  nameBox.hidden = !hit?.object.userData.label;
  nameBox.textContent = hit?.object.userData.label || '';
  if (state.ebene === 'organ' && !nameBox.hidden) {
    clearFocus();
    const group = groups.find(node => node.visible);
    if (group) highlightOrgans(group, nameBox.textContent);
    study.selectOrgan(nameBox.textContent);
    findings.selectOrgan(nameBox.textContent);
  }
});

new ResizeObserver(resize).observe(view);
resize(); home();
renderer.setAnimationLoop(now => {
  physiology.tick(now);
  controls.update();
  complaints.update(camera, state.ebene === 'haut');
  findingMarkers.update(camera, markerMode && document.body.dataset.ready === state.figur + '-organ' &&
    !$('#physio-ablauf').value && !complaints.active());
  renderer.render(scene, camera);
});
show();
