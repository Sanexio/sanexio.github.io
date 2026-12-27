import { pulmonaryColor } from './herz-gefaessfarben.js';
import * as THREE from 'three';
import { heartMotion } from './herz-schlag.js';
import { GLTFLoader } from '../dht-test/avatar/vendor/loaders/GLTFLoader.js';

const vector = values => new THREE.Vector3().fromArray(values);
const mean = points => points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(points.length);
const valveNames = {
  mitral: 'Mitralklappe', tricuspid: 'Trikuspidalklappe', aortic: 'Aortenklappe', pulmonary: 'Pulmonalklappe',
};
const isValve = kind => Object.hasOwn(valveNames, kind);
const ventricularPapillary = new Set(['FMA7265', 'FMA7266']);
const lvPapillary = new Set(['FMA7264', ...ventricularPapillary]);
const anatomyForward = new THREE.Vector3(0, 0, 1);
const bodyLeft = new THREE.Vector3(1, 0, 0);

// A is the projection of the patient’s anterior axis into the cut.
export function shortAxisDirections(normal, ventricularAnterior = anatomyForward) {
  const anterior = ventricularAnterior.clone().projectOnPlane(normal).normalize();
  const lateral = anterior.clone().cross(normal);
  if (lateral.dot(bodyLeft) < 0) lateral.negate();
  return { A: anterior, L: lateral, I: anterior.clone().negate(), S: lateral.clone().negate() };
}

const segmentNames = ['Anterior', 'Anterolateral', 'Inferolateral', 'Inferior', 'Inferoseptal', 'Anteroseptal'];

export function papillaryLabel(id, role) {
  const sourceNames = {
    FMA7264: ['anterolateral', 'Seitlicher Papillarmuskel'],
    FMA7265: ['anterolateral', 'Anterolateraler Papillarmuskelkopf'],
    FMA7266: ['posteromedial', 'Hinterer Papillarmuskel'],
  };
  const entry = sourceNames[id];
  return entry && entry[0] === role ? entry[1] : 'Papillarmuskel der linken Kammer';
}

const vascularSectionSources = [
  ['isa-FJ3413.glb', 'FMA3736', 'Aorta ascendens'],
  ['isa-FJ2966.glb', 'FMA8612', 'Truncus pulmonalis'],
  ['isa-FJ3427.glb', 'FMA3784', 'Aorta descendens'],
  ['isa-FJ3020.glb', 'FMA49914', 'Obere rechte Lungenvene (Anschnitt)'],
];

export const cuspLabels = {
  FMA7253: 'Rechtskoronare Tasche',
  FMA7254: 'Linkskoronare Tasche',
  FMA7252: 'Akoronare Tasche',
};

let source;
export function loadHeartInterior(config) {
  const loader = new GLTFLoader();
  source ??= Promise.all([
    loader.loadAsync(new URL('./netze/herz-innen.glb', import.meta.url).href),
    ...vascularSectionSources.map(async ([file, fma_id, label]) => {
      const { scene } = await loader.loadAsync(new URL('./netze/bodyparts3d/' + file, import.meta.url).href);
      const mesh = scene.children[0];
      mesh.userData = { kind: 'vessel', fma_id, label };
      return mesh;
    }),
    loader.loadAsync(new URL('./netze/herz-papillarmuskel.gltf', import.meta.url).href),
  ]).then(([{ scene }, ...extras]) => {
    const posterior = extras.pop().scene.children[0];
    if (posterior.userData.fma_id !== 'FMA7266') throw new Error('Das Papillarmuskelnetz hat eine falsche FMA-Kennung.');
    scene.add(posterior);
    const vessels = extras;
    scene.userData.sectionVessels = vessels;
    return scene;
  }).catch(error => { source = undefined; throw error; });
  return source.then(scene => {
    scene.userData.sectionLeaflets = config.sectionLeaflets;
    scene.userData.sectionCycle = config.sectionCycle;
    return scene;
  });
}

export function sectionLandmarks(source) {
  const mesh = fma => source.children.find(node => node.userData.fma_id === fma);
  const position = mesh('FMA13884').geometry.attributes.position;
  const rings = Object.fromEntries(Object.entries(source.userData.rings).map(([kind, row]) => [kind, vector(row.center)]));
  const towardsApex = new THREE.Vector3(.55, -.76, .35).normalize();
  const apex = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let i = 0, farthest = -Infinity; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    const depth = p.dot(towardsApex);
    if (depth > farthest) {
      apex.copy(p);
      farthest = depth;
    }
  }
  const axis = rings.mitral.clone().sub(apex).normalize();
  const ventricle = mesh('FMA9466').geometry.attributes.position;
  const lvApex = new THREE.Vector3();
  for (let i = 0, depth = Infinity; i < ventricle.count; i++) {
    p.fromBufferAttribute(ventricle, i);
    const axial = p.dot(axis);
    if (axial >= depth) continue;
    lvApex.copy(p);
    depth = axial;
  }
  return { ...rings, apex, lvApex, axis, aorticNormal: vector(source.userData.rings.aortic.normal) };
}

function planeNormal(points, center) {
  // Jacobi diagonalization of the covariance of the four annular centers.
  const a = Array.from({ length: 3 }, () => [0, 0, 0]);
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const point of points) {
    const d = point.clone().sub(center).toArray();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) a[i][j] += d[i] * d[j];
  }
  for (let sweep = 0; sweep < 8; sweep++) {
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[i][j]) < 1e-14) continue;
      const theta = .5 * Math.atan2(2 * a[i][j], a[j][j] - a[i][i]);
      const c = Math.cos(theta), s = Math.sin(theta);
      for (const m of [a, v]) for (const row of m) [row[i], row[j]] = [c * row[i] - s * row[j], s * row[i] + c * row[j]];
      for (let k = 0; k < 3; k++) [a[i][k], a[j][k]] = [c * a[i][k] - s * a[j][k], s * a[i][k] + c * a[j][k]];
    }
  }
  const i = [0, 1, 2].reduce((best, k) => a[k][k] < a[best][best] ? k : best, 0);
  return new THREE.Vector3(v[0][i], v[1][i], v[2][i]).normalize();
}

// Area, centroid, and diameter ratio of the largest closed lumen contour.
export function lumenSection(geometry, center, normal) {
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, center);
  const hits = intersectTriangles(geometry, plane);
  const u = anatomyForward.clone().projectOnPlane(normal).normalize();
  const v = normal.clone().cross(u);
  let largest;
  for (const { points, closed } of sectionContours(hits, .004)) {
    if (!closed) continue;
    const coordinates = points.map(p => {
      const d = p.clone().sub(center);
      return [d.dot(u), d.dot(v)];
    });
    let area2 = 0, mx = 0, my = 0;
    for (let i = 0; i < coordinates.length; i++) {
      const [x, y] = coordinates[i], [a, b] = coordinates[(i + 1) % coordinates.length];
      const cross = x * b - a * y;
      area2 += cross;
      mx += (x + a) * cross;
      my += (y + b) * cross;
    }
    const area = Math.abs(area2) / 2;
    if (area < 1e-10 || area <= (largest?.area ?? 0)) continue;
    const x = mx / (3 * area2), y = my / (3 * area2);
    let major = 0, dx = 0, dy = 0;
    for (let i = 0; i < coordinates.length; i++) for (let j = 0; j < i; j++) {
      const px = coordinates[i][0] - coordinates[j][0], py = coordinates[i][1] - coordinates[j][1];
      const length = px * px + py * py;
      if (length <= major) continue;
      major = length;
      dx = px;
      dy = py;
    }
    const widths = coordinates.map(([x, y]) => y * dx - x * dy);
    const diameterRatio = (Math.max(...widths) - Math.min(...widths)) / major;
    largest = { area, diameterRatio, center: center.clone().addScaledVector(u, x).addScaledVector(v, y) };
  }
  return largest;
}

function principalDirection(points, seed) {
  const center = mean(points);
  const offsets = points.map(p => p.clone().sub(center));
  const axis = seed.clone();
  for (let i = 0; i < 32; i++) {
    const next = new THREE.Vector3();
    for (const d of offsets) next.addScaledVector(d, d.dot(axis));
    axis.copy(next.normalize());
  }
  return { center, axis };
}

// Signed tetrahedra integrate uniform volume moments of the lumen mesh.
function volumePrincipalDirection(geometry, origin, seed) {
  const { position } = geometry.attributes;
  const index = geometry.index.array;
  const vertices = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const centroid = new THREE.Vector3(), sum = new THREE.Vector3(), cross = new THREE.Vector3();
  const covariance = Array.from({ length: 3 }, () => [0, 0, 0]);
  let volume = 0;
  for (let i = 0; i < index.length; i += 3) {
    vertices.forEach((v, j) => v.fromBufferAttribute(position, index[i + j]).sub(origin));
    const [a, b, c] = vertices;
    const weight = a.dot(cross.crossVectors(b, c)) / 6;
    sum.copy(a).add(b).add(c);
    volume += weight;
    centroid.addScaledVector(sum, weight / 4);
    const coordinates = vertices.map(v => v.toArray());
    const total = sum.toArray();
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
      covariance[j][k] += weight / 20 *
        (total[j] * total[k] + coordinates.reduce((m, row) => m + row[j] * row[k], 0));
    }
  }
  if (Math.abs(volume) < 1e-10) throw new Error('LV-Höhle ohne messbares Volumen');
  centroid.divideScalar(volume);
  const center = centroid.toArray();
  const axis = seed.clone();
  for (let i = 0; i < 32; i++) {
    const direction = axis.toArray();
    axis.fromArray(covariance.map((row, j) => row.reduce((sum, value, k) =>
      sum + (value / volume - center[j] * center[k]) * direction[k], 0))).normalize();
  }
  return { center: origin.clone().add(centroid), axis };
}

export function fitVentricularAxis(geometry, { lvApex, mitral }) {
  const old = mitral.clone().sub(lvApex).normalize();
  const position = geometry.attributes.position;
  const points = Array.from({ length: position.count }, (_, i) =>
    new THREE.Vector3().fromBufferAttribute(position, i));
  const a = volumePrincipalDirection(geometry, mean(points), old);
  const angle = (x, y) => THREE.MathUtils.radToDeg(x.angleTo(y));
  const level = (fit, fraction) => {
    const tip = points.reduce((min, p) => Math.min(min, p.dot(fit.axis)), Infinity);
    const depth = THREE.MathUtils.lerp(tip, mitral.dot(fit.axis), fraction);
    return fit.center.clone().addScaledVector(fit.axis, depth - fit.center.dot(fit.axis));
  };
  const measure = fit => lumenSection(geometry, level(fit, .5), fit.axis)?.diameterRatio ?? 0;
  let b = a, change = Infinity, count = 0, iterations = 0;
  while (iterations++ < 24 && change >= .5) {
    const centers = Array.from({ length: 16 }, (_, i) =>
      lumenSection(geometry, level(b, .14 + i * .046), b.axis)?.center).filter(Boolean);
    count = centers.length;
    if (count < 12) break;
    const next = principalDirection(centers, b.axis);
    change = angle(b.axis, next.axis);
    b = next;
  }
  let c = { ...a, ratio: measure(a) };
  const u = anatomyForward.clone().projectOnPlane(a.axis).normalize();
  const v = a.axis.clone().cross(u);
  for (const tilt of [5, 10, 15, 20, 25, 30, 35]) {
    const rad = THREE.MathUtils.degToRad(tilt);
    for (let i = 0; i < 24; i++) {
      const yaw = i * Math.PI / 12;
      const axis = a.axis.clone().multiplyScalar(Math.cos(rad))
        .addScaledVector(u, Math.sin(rad) * Math.cos(yaw))
        .addScaledVector(v, Math.sin(rad) * Math.sin(yaw));
      const candidate = { center: a.center, axis };
      const ratio = measure(candidate);
      if (ratio > c.ratio) c = { ...candidate, ratio };
    }
  }
  const fit = count >= 12 && change < .5 && angle(b.axis, c.axis) <= 8 ? b : c;
  const mid = level(fit, .5);
  return { axis: fit.axis, mid, centers: [.2, .5, .85].map(f => level(fit, f)),
    chosen: fit === b ? 'b' : 'c', count, change, iterations,
    trials: [a, b, c].map(f => ({ axis: f.axis, mid: level(f, .5) })),
    ratios: [measure(a), measure(b), c.ratio],
    angles: [angle(a.axis, b.axis), angle(a.axis, c.axis), angle(b.axis, c.axis)],
    previous: [a, b, c].map(f => angle(f.axis, old)) };
}

export const shortAxisLevels = [.22, .35, .46, .62, .94];
const shortAxisHeight = { 'short-apex': .22, 'short-mid': .35, 'short-mitral': .94 };

export function ventricularSection({ lvApex, mitral }, height) {
  return {
    center: lvApex.clone().lerp(mitral, height),
    normal: lvApex.clone().sub(mitral).normalize(),
    up: anatomyForward.clone(),
  };
}

export function sectionFrame(mode, state) {
  const { apex, mitral, tricuspid, aortic, pulmonary } = state;
  const axis = mitral.clone().sub(apex).normalize();
  const left = mitral.clone().sub(tricuspid);
  const shortUp = normal => shortAxisDirections(normal, state.ventricularAxis?.displayUp).A;
  if (mode === 'four') {
    const normal = axis.clone().cross(left).normalize();
    return { center: mean([apex, mitral, tricuspid]), normal, up: axis.negate() };
  }
  if (mode === 'short-aortic-old') {
    const normal = basalNormal(axis, 5, -20);
    const center = aortic.clone().addScaledVector(normal, .002);
    return { center, normal: normal.negate(), up: anatomyForward.clone() };
  }
  if (mode === 'short-aortic') {
    const normal = state.aorticNormal.clone().normalize();
    if (normal.dot(axis) > 0) normal.negate();
    // Preset calibrated on the modeled cusp sections and pulmonary cusp hits.
    const center = aortic.clone().addScaledVector(normal, -.0007);
    const up = anatomyForward.clone().projectOnPlane(normal).normalize();
    const tiltAxis = up.clone().cross(normal);
    normal.applyAxisAngle(tiltAxis, THREE.MathUtils.degToRad(-25));
    normal.applyAxisAngle(up, THREE.MathUtils.degToRad(5));
    return { center, normal, up: shortUp(normal) };
  }
  if (mode === 'short-aortic-rings') {
    const normal = tricuspid.clone().sub(aortic).cross(pulmonary.clone().sub(aortic)).normalize();
    if (normal.dot(axis) > 0) normal.negate();
    return { center: aortic.clone(), normal, up: anatomyForward.clone() };
  }
  if (mode === 'long') {
    const fit = state.ventricularAxis?.trials[1];
    const long = fit?.axis ?? axis;
    const normal = long.clone().cross(aortic.clone().sub(fit?.mid ?? apex)).normalize();
    const up = anatomyForward.clone().projectOnPlane(normal).projectOnPlane(long).normalize();
    if (up.clone().cross(normal).dot(long) < 0) normal.negate();
    const rootAxis = state.aorticNormal.clone().projectOnPlane(normal).normalize();
    if (rootAxis.dot(aortic.clone().sub(apex)) < 0) rootAxis.negate();
    return { center: (fit?.mid ?? apex).clone().lerp(aortic, .22), normal, up, aortic, rootAxis };
  }
  if (mode.startsWith('short-') && state.ventricularAxis) {
    const fit = state.ventricularAxis;
    const center = fit.centers[['short-apex', 'short-mid', 'short-mitral'].indexOf(mode)].clone();
    const normal = fit.axis.clone().negate();
    const up = fit.up.clone();
    if (mode === 'short-mid' && fit.edMitral) {
      // The ED raster selects a slightly oblique plane with a visible RV
      // crescent and round LV. Follow the papillary level as the LV shortens.
      const descent = mitral.clone().sub(fit.edMitral).dot(fit.axis);
      center.addScaledVector(fit.axis, .003 + .63 * descent);
      const pivot = up.clone().applyAxisAngle(normal, Math.PI / 3);
      normal.applyAxisAngle(pivot, Math.PI / 15);
    }
    return { center, normal, up: shortUp(normal) };
  }
  if (mode.startsWith('short-')) {
    const frame = ventricularSection(state, shortAxisHeight[mode]);
    frame.up = shortAxisDirections(frame.normal).A;
    return frame;
  }
  const rings = [mitral, tricuspid, aortic, pulmonary];
  const center = mean(rings);
  const normal = planeNormal(rings, center);
  if (normal.dot(axis) < 0) normal.negate();
  return { center, normal, up: pulmonary.clone().sub(center) };
}

export function intersectTriangles(geometry, plane) {
  const positions = geometry.attributes.position;
  const index = geometry.index;
  const distances = new Float64Array(positions.count);
  const p = new THREE.Vector3();
  for (let i = 0; i < positions.count; i++) distances[i] = plane.distanceToPoint(p.fromBufferAttribute(positions, i));
  const segments = [];
  for (let i = 0; i < (index?.count ?? positions.count); i += 3) {
    const ids = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2];
    const points = [];
    for (let j = 0; j < 3; j++) {
      const a = ids[j], b = ids[(j + 1) % 3];
      const da = distances[a], db = distances[b];
      if ((da < 0) === (db < 0)) continue;
      points.push(new THREE.Vector3().fromBufferAttribute(positions, a)
        .lerp(p.fromBufferAttribute(positions, b), da / (da - db)));
    }
    if (points.length === 2 && points[0].distanceToSquared(points[1]) > 1e-18) segments.push(points);
  }
  return segments;
}

export function sectionCycle(timing, sex, bpm, phase) {
  const scale = timing.referenceBpm / bpm / 1000;
  const period = 60 / bpm;
  const [contraction, ejection, relaxation] = timing[sex];
  const avClose = timing.avCloseMs * scale;
  const slOpen = avClose + contraction * scale;
  const slClose = slOpen + ejection * scale;
  const avOpen = slClose + relaxation * scale;
  const atrialStart = timing.atrialStartMs * scale;
  const elapsed = phase * period;
  const av = elapsed < avClose || elapsed >= avOpen;
  const sl = elapsed >= slOpen && elapsed < slClose;
  const label = sl ? 'Austreibung' : av ? (elapsed >= atrialStart && elapsed < avClose
    ? 'Füllung · Vorhofkontraktion' : 'Füllung') : elapsed < slOpen
    ? 'Isovolumetrische Anspannung' : 'Isovolumetrische Entspannung';
  return { bpm, phase, period, av, sl, label,
    events: { atrialStart, qrs: avClose, avClose, slOpen, slClose, avOpen },
    marks: {
      P: timing.pMs * scale / period,
      QRS: timing.qrsMs * scale / period,
      T: (slClose - timing.tBeforeClosureMs * scale) / period,
    },
  };
}

export function cycleTimeline(frame) {
  const { period, events, marks, phase } = frame;
  const valveEvents = [
    ['MS', 'Mitralschluss', events.avClose], ['AÖ', 'Aortenöffnung', events.slOpen],
    ['AS', 'Aortenschluss', events.slClose], ['MÖ', 'Mitralöffnung', events.avOpen],
  ].map(([label, name, time]) => ({ label, name, at: time / period }));
  const edges = [0, ...valveEvents.map(event => event.at), 1];
  return { phase, marks, valveEvents, bands: edges.slice(1).map((end, i) => ({
    start: edges[i], end, phase: ['fill', 'contract', 'eject', 'relax', 'fill'][i],
  })) };
}

function drawTimeline(svg, frame) {
  const model = cycleTimeline(frame);
  const x = t => 10 + t * 560;
  const colors = { fill: '#80b9ae', contract: '#d8a859', eject: '#cb7469', relax: '#9e9aca' };
  const phases = { fill: 'Füllung · Volumen steigt', contract: 'Isovolumetrische Anspannung · Druck steigt',
    eject: 'Austreibung · Volumen sinkt', relax: 'Isovolumetrische Entspannung · Druck sinkt' };
  const node = (tag, attributes, value) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, val] of Object.entries(attributes)) e.setAttribute(key, val);
    if (value) e.textContent = value;
    return e;
  };
  const marker = model.valveEvents.flatMap(({ label, name, at }) => {
    const text = node('text', { x: x(at), y: 58 }, label);
    text.append(node('title', {}, name));
    return [node('path', { d: `M${x(at)} 35v11` }), text];
  });
  const curve = Array.from({ length: 281 }, (_, i) => {
    const t = i / 280;
    const wave = (peak, width) => Math.exp(-(((t - peak) / width) ** 2));
    const amplitude = 5 * wave(model.marks.P, .015) + 9 * wave(model.marks.T, .035)
      - 5 * wave(model.marks.QRS - .012, .005) + 18 * wave(model.marks.QRS, .006)
      - 7 * wave(model.marks.QRS + .012, .006);
    return `${i ? 'L' : 'M'}${x(t)} ${31 - amplitude}`;
  }).join(' ');
  svg.dataset.phase = model.phase;
  svg.replaceChildren(...model.bands.map(({ start, end, phase }) => {
    const band = node('rect', { x: x(start), y: 35, width: x(end) - x(start), height: 8, fill: colors[phase] });
    band.append(node('title', {}, phases[phase]));
    return band;
  }), node('path', { d: curve }), ...marker,
  ...Object.entries(model.marks).map(([label, at]) => node('text', { x: x(at), y: 10 }, label)),
  node('path', { d: `M${x(model.phase)} 12v32`, class: 'herz-schnitt-zeitcursor' }));
}

export function mountHeartSection(panel, overlayParent) {
  const controls = document.createElement('div');
  controls.className = 'herz-schnitt';
  controls.innerHTML = `
    <label>Schnitt <select data-hilfe="herz-schnitt" aria-label="Schnitt"><option value="">Aus</option>
      <option value="valves">Klappenebene</option><option value="short-aortic">Kurze Achse</option>
      <option value="four">Vierkammerblick</option><option value="long">Parasternale lange Achse</option></select></label>
    <div class="herz-schnitt-optionen" hidden>
      <label data-herz-hoehe hidden>Höhe <select data-hilfe="herz-hoehe" aria-label="Höhe">
        <option value="short-aortic">Aortenklappenhöhe</option><option value="short-mitral">Mitralklappenhöhe</option>
        <option value="short-mid">Papillarmuskelhöhe</option><option value="short-apex">Spitzenhöhe</option>
      </select></label>
      <label>Darstellung <select data-hilfe="herz-darstellung" aria-label="Darstellung">
        <option value="anatomy">Anatomisch</option><option value="echo">Wie im Ultraschall</option>
      </select></label>
      <label>Ebene <input data-hilfe="herz-ebene" aria-label="Ebene verschieben" type="range" min="-8" max="8" value="0"> <output>0 mm</output></label>
      <label>Kippen <input data-hilfe="herz-kippen" aria-label="Kippen" type="range" min="-12" max="12" value="0"> <output>0°</output></label>
      <label data-herz-marken hidden><input type="checkbox" data-hilfe="herz-wandmarken"> Wandmarken</label>
      <label data-herz-segmente hidden><input type="checkbox" data-hilfe="herz-segmente"> AHA-Segmente</label>
      <button data-hilfe="herz-reset" type="button" data-herz-reset>Zurück</button>
      <div class="herz-schnitt-zyklus">
        <button data-hilfe="herz-play" type="button" data-herz-play>Wiedergabe</button>
        <label>Phase <input data-hilfe="herz-phase" aria-label="Herzphase" type="range" min="0" max="1" step="0.0001" value=".1699"></label>
        <output data-herz-phase></output>
        <svg class="herz-schnitt-ekg" viewBox="0 0 580 62" role="img"
          aria-label="Schematisches EKG mit P, QRS und T, Mitralschluss, Aortenöffnung, Aortenschluss und Mitralöffnung"></svg>
        <small class="herz-schnitt-ereignisse">MS Mitralschluss · AÖ Aortenöffnung · AS Aortenschluss · MÖ Mitralöffnung</small>
      </div>
    </div>
    <details class="herz-schnitt-hinweis" hidden>
      <summary data-hilfe="aufklappen">Strukturen und Quelle</summary>
      <p>BodyParts3D 4.0 · Klappenbewegung als Lehrmodell. Echo-Orientierung nach
        <a data-hilfe="quelle" href="https://doi.org/10.1016/j.echo.2018.06.004">ASE 2019</a>.
        Wandsegmente nach <a data-hilfe="quelle" href="https://doi.org/10.1161/hc0402.102975">AHA 2002</a>.</p>
      <p>B1–B4 zeigen die Schnittspuren der Klappenflächen. Die Kammerproportionen stammen aus BodyParts3D 4.0.</p>
      <p>Zykluszeiten nach der <a data-hilfe="quelle" href="https://doi.org/10.1007/s00392-023-02269-2">Copenhagen City Heart Study, Tabelle 4</a>.
        EKG nach den schematischen Zeitmarken des Lehrmodells.
        Lineare Referenzwerte nach <a data-hilfe="quelle" href="https://doi.org/10.1016/j.echo.2014.10.003">Lang et al. 2015</a>.</p>
      <p data-fehlend></p><ul></ul>
    </details>`;
  panel.prepend(controls);
  const [mode, level, display] = controls.querySelectorAll('select');
  const [offset, tilt] = controls.querySelectorAll('input');
  const [offsetValue, tiltValue] = controls.querySelectorAll('output');
  const options = controls.querySelector('.herz-schnitt-optionen');
  const wallMarks = controls.querySelector('[data-herz-marken]');
  const segmentLines = controls.querySelector('[data-herz-segmente]');
  const note = controls.querySelector('details');
  const levelLabel = controls.querySelector('[data-herz-hoehe]');
  const labels = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  labels.classList.add('herz-schnitt-labels');
  labels.setAttribute('aria-hidden', 'true');
  overlayParent.append(labels);
  const stage = overlayParent.parentElement;
  const orientation = document.createElement('output');
  orientation.className = 'herz-schnitt-orientierung';
  orientation.hidden = true;
  overlayParent.append(orientation);
  const reference = document.createElement('div');
  reference.className = 'herz-schnitt-referenz';
  reference.textContent = 'Schnittbild nach dem Referenzherz';
  reference.hidden = true;
  overlayParent.append(reference);
  const measurements = document.createElement('output');
  measurements.className = 'herz-schnitt-messwerte';
  measurements.hidden = true;
  overlayParent.append(measurements);
  const mMode = document.createElement('canvas');
  mMode.className = 'herz-schnitt-m-mode';
  mMode.width = 480;
  mMode.height = 116;
  mMode.setAttribute('role', 'img');
  mMode.setAttribute('aria-label', 'M-Mode: Septum, Mitralsegel und Hinterwand über einen Herzzyklus');
  mMode.hidden = true;
  overlayParent.append(mMode);
  const sourceCaption = document.createElement('span');
  sourceCaption.className = 'herz-schnitt-quelle';
  sourceCaption.hidden = true;
  sourceCaption.textContent = 'Kammerform · BodyParts3D 4.0';
  overlayParent.append(sourceCaption);
  controls.querySelector('[data-herz-reset]').addEventListener('click', () => { offset.value = tilt.value = 0; });
  const play = controls.querySelector('[data-herz-play]');
  const scrub = controls.querySelector('[aria-label="Herzphase"]');
  const phaseLabel = controls.querySelector('[data-herz-phase]');
  const ekg = controls.querySelector('.herz-schnitt-ekg');
  let playing = false, previousTime, phase = Number(scrub.value);
  const setPlaying = value => {
    playing = value;
    previousTime = undefined;
    play.textContent = playing ? 'Pause' : 'Wiedergabe';
  };
  play.addEventListener('click', () => setPlaying(!playing));
  scrub.addEventListener('input', () => {
    setPlaying(false);
    phase = Number(scrub.value);
  });
  const showStage = () => requestAnimationFrame(() => stage.scrollIntoView({ block: 'start', behavior: 'instant' }));
  level.addEventListener('change', showStage);
  mode.addEventListener('change', () => {
    if (!mode.value) setPlaying(false);
    if (mode.value && controls.parentElement === panel) {
      stage.after(controls);
    } else if (!mode.value) {
      panel.prepend(controls);
      controls.scrollIntoView({ block: 'nearest' });
    }
    if (mode.value) showStage();
  });
  return {
    read() {
      options.hidden = note.hidden = !mode.value;
      offsetValue.value = offset.value + ' mm';
      const ventricularShort = mode.value === 'short-aortic' && level.value !== 'short-aortic';
      tilt.disabled = ventricularShort;
      const overview = mode.value === 'valves';
      display.disabled = overview;
      sourceCaption.hidden = !mode.value.startsWith('short-');
      tiltValue.value = (ventricularShort ? 0 : tilt.value) + '°';
      levelLabel.hidden = !mode.value.startsWith('short-');
      wallMarks.hidden = levelLabel.hidden;
      segmentLines.hidden = levelLabel.hidden || level.value !== 'short-mid';
      return { marks: !wallMarks.hidden && wallMarks.firstElementChild.checked,
        segments: !segmentLines.hidden && segmentLines.firstElementChild.checked, mode: levelLabel.hidden ? mode.value : level.value, anatomy: overview || display.value === 'anatomy', offset: Number(offset.value), tilt: ventricularShort ? 0 : Number(tilt.value) };
    },
    cycle(timing, sex, bpm) {
      const now = performance.now();
      if (playing && previousTime !== undefined) phase = (phase + (now - previousTime) * bpm / 60000) % 1;
      previousTime = now;
      if (playing) scrub.value = phase;
      const frame = sectionCycle(timing, sex, bpm, phase);
      phaseLabel.value = frame.label + ' · ' + Math.round(bpm) + '/min';
      const response = frame.sl ? 'Volumen sinkt' : frame.av ? 'Volumen steigt'
        : frame.events.slOpen > phase * frame.period ? 'Druck steigt · Volumen konstant' : 'Druck sinkt · Volumen konstant';
      phaseLabel.value += ' · ' + response;
      if (ekg.dataset.phase !== String(phase) || ekg.dataset.sex !== sex) {
        drawTimeline(ekg, frame);
        ekg.dataset.sex = sex;
      }
      return frame;
    },
    setSource(interior) {
      note.querySelector('[data-fehlend]').textContent =
        'Papillarmuskelnetz FMA7266 · BodyParts3D 3.0, DBCLS, CC BY-SA 2.1 JP. ' +
        'Die Muskelansätze und Spitzen ergeben widersprüchliche Hinweise zur Zuordnung. Im Lehrmodell fehlen Sehnenfäden und eine eigenständige A-Welle der Mitralsegel.';
      note.querySelector('ul').replaceChildren(...interior.children.map(({ userData: row }) => {
        const item = document.createElement('li');
        const latin = row.name_la || ({ aortic: 'Valva aortae', pulmonary: 'Valva trunci pulmonalis' })[row.kind];
        item.textContent = lvPapillary.has(row.fma_id)
          ? [papillaryLabel(row.fma_id), row.fma_id].join(' · ')
          : [cuspLabels[row.fma_id] ?? row.label, latin, row.fma_id].filter(Boolean).join(' · ');
        if (row.kind === 'aortic' || row.kind === 'pulmonary') {
          item.append(' · Ring: BodyParts3D · Taschenfläche: modelliert');
        }
        const model = interior.userData.sectionLeaflets[row.kind];
        if (model) {
          const citation = document.createElement('a');
          citation.dataset.hilfe = 'quelle';
          citation.href = model.lengthSource;
          citation.textContent = model.citation;
          item.append(' · Ring: BodyParts3D · Segelfläche: modelliert nach ', citation);
        }
        return item;
      }));
    },
    labels, measurements, mMode, orientation, reference,
    reset() {
      mode.value = '';
      setPlaying(false);
      panel.prepend(controls);
      labels.replaceChildren();
      sourceCaption.hidden = measurements.hidden = mMode.hidden = orientation.hidden = reference.hidden = true;
      options.hidden = note.hidden = true;
    },
  };
}

// Join triangle intersections before filling. The tolerance only welds
// coincident mesh vertices; the gap limit applies to the resulting endpoints.
export function sectionContours(segments, gap = 0) {
  const edges = new Map(), unused = new Set(segments);
  const key = p => p.toArray().map(value => Math.round(value * 1e6)).join('/');
  for (const segment of segments) {
    for (const point of segment) {
      const id = key(point);
      if (!edges.has(id)) edges.set(id, []);
      edges.get(id).push(segment);
    }
  }
  const paths = [];
  function extend(points) {
    while (true) {
      const end = key(points.at(-1));
      if (points.length > 2 && end === key(points[0])) return;
      const next = edges.get(end).find(edge => unused.has(edge));
      if (!next) return;
      unused.delete(next);
      points.push(key(next[0]) === end ? next[1] : next[0]);
    }
  }
  while (unused.size) {
    const first = unused.values().next().value;
    unused.delete(first);
    const points = [...first];
    extend(points);
    if (key(points[0]) !== key(points.at(-1))) extend(points.reverse());
    paths.push({ points, closed: key(points[0]) === key(points.at(-1)) });
  }
  // Prefer joining neighbouring fragments to closing each fragment in place.
  if (gap > 0) {
    const open = paths.filter(path => !path.closed);
    while (open.length) {
      const path = open.pop();
      while (true) {
        const points = path.points;
        let limit = gap ** 2, match;
        const ends = [points[0], points.at(-1)];
        for (const [i, other] of open.entries()) {
          const candidates = [other.points[0], other.points.at(-1)];
          for (const [a, end] of ends.entries()) {
            for (const [b, candidate] of candidates.entries()) {
              const distance = end.distanceToSquared(candidate);
              if (distance > limit) continue;
              limit = distance;
              match = { i, a, b };
            }
          }
        }
        const closing = ends[0].distanceToSquared(ends[1]);
        if (points.length > 2 && closing <= limit) {
          path.closed = true;
          break;
        }
        if (!match) break;
        const other = open.splice(match.i, 1)[0].points;
        paths.splice(paths.findIndex(entry => entry.points === other), 1);
        if (!match.a) points.reverse();
        if (match.b) other.reverse();
        for (const point of other) points.push(point);
      }
    }
  }
  return paths.map(path => ({
    ...path,
    length: path.points.slice(1).reduce((sum, p, i) => sum + p.distanceTo(path.points[i]), 0),
  }));
}

const aorticCusps = ['FMA7252', 'FMA7253', 'FMA7254'];
const basalAtria = ['FMA11359', 'FMA9465'];
const basalExtras = ['FMA7247', 'FMA7249', 'FMA7250', 'FMA7238', 'FMA7239', 'FMA7240'];

function basalNormal(axis, tilt, roll) {
  const x = bodyLeft.clone().projectOnPlane(axis).normalize();
  const y = axis.clone().cross(x);
  return axis.clone().applyAxisAngle(x, THREE.MathUtils.degToRad(tilt))
    .applyAxisAngle(y, THREE.MathUtils.degToRad(roll));
}

export function aorticOutflowLocation(segments, normal, state) {
  const relative = sectionCentroid(segments, normal).sub(state.aortic);
  const towardsVentricle = Math.sign(state.apex.clone().sub(state.aortic).dot(state.aorticNormal));
  return { distance: relative.length(), ventricularDepth: relative.dot(state.aorticNormal) * towardsVentricle };
}

export function searchAorticSection(samples) {
  const candidates = [];
  for (let tilt = -30; tilt <= 30; tilt += 5) {
    for (let roll = -30; roll <= 30; roll += 5) {
      const axes = samples.map(({ parts, state }) => {
        const axis = state.mitral.clone().sub(state.apex).normalize();
        const normal = basalNormal(axis, tilt, roll);
        const ranges = new Map();
        const basal = new Set([...aorticCusps, ...basalAtria, ...basalExtras, 'FMA9466', 'FMA9291']);
        const point = new THREE.Vector3();
        for (const { row, geometry } of parts) {
          if (!basal.has(row.fma_id)) continue;
          const position = geometry.attributes.position;
          let min = Infinity, max = -Infinity;
          for (let i = 0; i < position.count; i++) {
            const z = point.fromBufferAttribute(position, i).sub(state.aortic).dot(normal);
            min = Math.min(min, z);
            max = Math.max(max, z);
          }
          ranges.set(row.fma_id, { min, max, geometry });
        }
        return { normal, state, ranges };
      });
      for (let offset = -6; offset <= 14; offset++) {
        const depth = offset / 1000;
        const scores = axes.map(({ ranges, normal, state }) => {
          const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal,
            state.aortic.clone().addScaledVector(normal, depth));
          const segments = id => {
            const { min, max, geometry } = ranges.get(id);
            return min < depth && max > depth ? intersectTriangles(geometry, plane) : [];
          };
          const hits = id => segments(id).length > 0;
          const required = [...aorticCusps, ...basalAtria].filter(hits).length;
          const extras = basalExtras.filter(hits).length;
          const rightVentricle = hits('FMA9291');
          const ventricularSegments = segments('FMA9466');
          if (!ventricularSegments.length) return { required, extras, rightVentricle, area: 0 };
          const contours = sectionContours(ventricularSegments, .004);
          const origin = state.aortic;
          const cross = new THREE.Vector3();
          let area = 0;
          for (const { points, closed } of contours) {
            if (!closed) continue;
            const relative = points.map(p => p.clone().sub(origin));
            area += Math.abs(relative.reduce((sum, p, i) => sum +
              cross.crossVectors(p, relative[(i + 1) % relative.length]).dot(normal), 0)) * .5e6;
          }
          return { required, extras, rightVentricle, area, ...aorticOutflowLocation(ventricularSegments, normal, state) };
        });
        candidates.push({ tilt, roll, offset, scores });
      }
    }
  }
  const misses = row => row.scores.reduce((sum, { required }) => sum + 5 - required, 0);
  const area = row => Math.max(...row.scores.map(score => score.area));
  const extras = row => row.scores.reduce((sum, score) => sum + score.extras, 0);
  return candidates.sort((a, b) => misses(a) - misses(b) || area(a) - area(b) || extras(b) - extras(a));
}

function sliceBands(paths) {
  const segments = paths.filter(path => path.length > .006).flatMap(({ points }) =>
    points.slice(1).map((point, i) => [points[i], point]));
  const joined = sectionContours(segments, .005).sort((a, b) => b.length - a.length);
  const primary = joined[0];
  if (!primary || !primary.closed) return primary?.points;
  // Measure the centre between the two contour edges along the major axis.
  const points = primary.points;
  let start = points[0], end = points[1], diameter = 0;
  for (const [i, p] of points.entries()) {
    for (let j = 0; j < i; j++) {
      const distance = p.distanceToSquared(points[j]);
      if (distance <= diameter) continue;
      diameter = distance;
      start = p;
      end = points[j];
    }
  }
  const axis = end.clone().sub(start).normalize();
  const depth = points.map(p => p.clone().sub(start).dot(axis));
  const stations = Math.max(2, Math.ceil(Math.sqrt(diameter) / .0008));
  const line = [start];
  for (let i = 1; i < stations; i++) {
    const z = i * Math.sqrt(diameter) / stations;
    const crossings = points.flatMap((p, j) => {
      const k = (j + 1) % points.length, a = depth[j], b = depth[k];
      return (a < z) === (b < z) ? [] : [p.clone().lerp(points[k], (z - a) / (b - a))];
    });
    if (crossings.length >= 2) line.push(mean(crossings));
  }
  return line.concat(end);
}

export function flatSlice(parts, plane) {
  return parts.flatMap(({ row, geometry }) => {
    const hits = intersectTriangles(geometry, plane);
    if (!hits.length) return [];
    const valve = isValve(row.kind);
    const paths = sectionContours(hits, valve ? 0 : .004);
    let band;
    if (row.modeled) {
      band = paths.sort((a, b) => b.length - a.length)[0]?.points;
    } else if (valve) {
      band = sliceBands(paths);
    }
    return [{ row, hits, paths, band }];
  });
}

export function septumAnchors(slices, normal) {
  const result = [];
  for (const [ids, name] of [
    [['FMA9466', 'FMA9291'], 'Septum interventriculare'],
    [['FMA9465', 'FMA11359'], 'Septum interatriale'],
  ]) {
    const pair = ids.map(id => slices.find(({ row }) => row.fma_id === id));
    if (pair.some(p => !p)) continue;
    const centers = pair.map(p => sectionCentroid(p.hits, normal));
    const axis = centers[1].clone().sub(centers[0]).normalize();
    const cross = axis.clone().cross(normal);
    const edges = pair.map(({ hits }, i) => {
      const intersections = hits.flatMap(([p, q]) => {
        const a = p.clone().sub(centers[i]).dot(cross);
        const b = q.clone().sub(centers[i]).dot(cross);
        return (a < 0) === (b < 0) ? [] : [p.clone().lerp(q, a / (a - b))];
      });
      const direction = i ? -1 : 1;
      return intersections.sort((p, q) => direction * q.clone().sub(p).dot(axis))[0];
    });
    if (edges.every(Boolean)) result.push({
      name, kind: 'septum', point: edges[0].clone().lerp(edges[1], .5),
      thickness: edges[1].clone().sub(edges[0]).dot(axis),
    });
  }
  return result;
}

// Find the space between neighbouring contours. The caller supplies the
// maximum centreline distance, including any painted endocardial rims.
export function wallBridges(paths, limit = .003) {
  const bridges = [];
  for (const [i, a] of paths.entries()) {
    for (const b of paths.slice(i + 1)) {
      for (const [from, to] of [[a, b], [b, a]]) {
        const segments = to.points.slice(1).map((point, j) => [to.points[j], point]);
        if (to.closed) segments.push([to.points.at(-1), to.points[0]]);
        for (const p of from.points) {
          let nearest, best = limit ** 2;
          for (const [q, r] of segments) {
            const direction = r.clone().sub(q);
            const length = direction.lengthSq();
            if (!length) continue;
            const fraction = THREE.MathUtils.clamp(p.clone().sub(q).dot(direction) / length, 0, 1);
            const candidate = q.clone().addScaledVector(direction, fraction);
            const distance = candidate.distanceToSquared(p);
            if (distance >= best) continue;
            nearest = candidate;
            best = distance;
          }
          if (nearest) bridges.push([p, nearest]);
        }
      }
    }
  }
  return bridges;
}

export function fourChamberWall(slices) {
  const cavity = id => slices.find(({ row }) => row.fma_id === id)?.paths
    .filter(({ closed }) => closed).sort((a, b) => b.length - a.length)[0];
  return [
    ['Vorhofseptum', 'FMA9465', 'FMA11359'],
    ['Mitralklappenebene', 'FMA9465', 'FMA9466'],
    ['Trikuspidalklappenebene', 'FMA11359', 'FMA9291'],
  ].map(([name, a, b]) => {
    const paths = [cavity(a), cavity(b)].filter(Boolean);
    return { name, bridges: wallBridges(paths, name === 'Vorhofseptum' ? .008 : .0045) };
  });
}

export function mitralMargins(parts, kind = 'mitral') {
  return parts.filter(({ row }) => row.kind === kind).map(({ row, edge, position, steps }) => ({
    row,
    band: edge.map(i => new THREE.Vector3().fromBufferAttribute(position, i)),
    anchor: new THREE.Vector3().fromBufferAttribute(position, edge[Math.floor(edge.length / 2)] - Math.floor(steps / 2)),
  }));
}

export function mitralSectionFrame(parts, frame, cycle) {
  if (cycle.av) return frame;
  const edge = mitralMargins(parts)[0]?.band;
  if (!edge || edge.length < 3) return frame;
  const centroid = mean(edge);
  const fitted = planeNormal(edge, centroid);
  if (fitted.dot(frame.normal) < 0) fitted.negate();
  // Keep the plane parasternal even when the modeled coaptation edge bows.
  const limit = Math.PI / 10;
  const angle = frame.normal.angleTo(fitted);
  const normal = angle <= limit ? fitted : frame.normal.clone().applyAxisAngle(
    frame.normal.clone().cross(fitted).normalize(), limit);
  const center = frame.center.clone().addScaledVector(normal, centroid.clone().sub(frame.center).dot(normal));
  return { center, normal, up: shortAxisDirections(normal, frame.up).A };
}

export function sectionParts(parts, mode, cycle) {
  return parts.filter(({ row }) => {
    if (row.fma_id === 'FMA49914') return mode === 'four';
    if (mode === 'long') return true;
    if (row.fma_id === 'FMA3784') return false;
    if (mode === 'short-mid' && row.kind === 'papillary') return ventricularPapillary.has(row.fma_id);
    if (mode === 'short-mitral' && !cycle.av) {
      return row.kind === 'mitral' || ['FMA13884', 'FMA9466', 'FMA9291'].includes(row.fma_id);
    }
    return true;
  });
}

function lineHits(slice, origin, ray, transverse) {
  return (slice?.hits ?? []).flatMap(([a, b]) => {
    const da = a.clone().sub(origin).dot(transverse);
    const db = b.clone().sub(origin).dot(transverse);
    if ((da < 0) === (db < 0)) return [];
    return [a.clone().lerp(b, da / (da - db)).sub(origin).dot(ray)];
  }).sort((a, b) => a - b);
}

export function deriveSectionAxis(parts, state) {
  const get = id => parts.find(({ row }) => row.fma_id === id)?.geometry;
  const fit = fitVentricularAxis(get('FMA9466'), state);
  fit.up = shortAxisUp(get('FMA9466'), get('FMA9291'), fit.mid, fit.axis.clone().negate());
  fit.edMitral = state.mitral.clone();
  const mid = sectionFrame('short-mid', { ...state, ventricularAxis: fit });
  // Use the ventricular septum to orient the display, with a bias toward
  // projected body anterior. The ED reference also prevents a roll in systole.
  fit.displayUp = shortAxisUp(get('FMA9466'), get('FMA9291'), mid.center, mid.normal)
    .lerp(shortAxisDirections(mid.normal).A, .25).normalize();
  return fit;
}

export function shortAxisUp(lvGeometry, rvGeometry, center, normal) {
  const lv = lumenSection(lvGeometry, center, normal);
  const rv = lumenSection(rvGeometry, center, normal);
  // The axis from the LV lumen toward the RV approximates the septal midpoint.
  const septal = rv && lv ? rv.center.clone().sub(lv.center).projectOnPlane(normal).normalize()
    : anatomyForward.clone().projectOnPlane(normal).normalize();
  return septal.applyAxisAngle(normal, THREE.MathUtils.degToRad(-75));
}

export function shortAxisMeasurements(parts, state) {
  const { center, normal } = sectionFrame('short-mid', state);
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, center);
  const slices = flatSlice(parts.filter(({ row }) => ['FMA9466', 'FMA9291', 'FMA13884'].includes(row.fma_id)), plane);
  const get = id => slices.find(({ row }) => row.fma_id === id);
  const lv = get('FMA9466'), rv = get('FMA9291');
  if (!lv || !rv) return null;
  const lvCenter = sectionCentroid(lv.hits, normal);
  const rvCenter = sectionCentroid(rv.hits, normal);
  const ray = lvCenter.clone().sub(rvCenter).normalize();
  const transverse = normal.clone().cross(ray);
  const lumen = lineHits(lv, lvCenter, ray, transverse);
  const rightBlood = lineHits(rv, lvCenter, ray, transverse);
  const wall = lineHits(get('FMA13884'), lvCenter, ray, transverse);
  if (!lumen.length || !rightBlood.length || !wall.length) return null;
  const depths = [rightBlood.at(-1), lumen[0], lumen.at(-1), wall.at(-1)];
  const contour = lv.paths.find(path => path.closed)?.points ?? [];
  let diameter = 0;
  for (let i = 0; i < contour.length; i++) {
    for (let j = 0; j < i; j++) diameter = Math.max(diameter, contour[i].distanceToSquared(contour[j]));
  }
  return { depths, diameter: Math.sqrt(diameter), center: lvCenter, ray };
}

export function longAxisMeasurements(parts, frame, beam, tracking = false) {
  const { center, up, normal } = frame;
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, center);
  const slices = flatSlice(parts, plane);
  const byID = id => slices.find(({ row }) => row.fma_id === id);
  const along = up.clone().cross(normal);
  const leaflet = byID('FMA7242');
  const tip = leaflet?.band?.reduce((best, point) =>
    point.dot(along) < best.dot(along) ? point : best);
  const origin = beam?.clone() || (tip ? plane.projectPoint(tip, new THREE.Vector3()) : null);
  const { aortic, rootAxis } = frame;
  let rootDiameter, atrialDiameter;
  if (aortic && rootAxis && !tracking) {
    const base = plane.projectPoint(aortic, new THREE.Vector3());
    const across = rootAxis.clone().cross(normal).normalize();
    // Search the proximal root for the widest transect containing its axis.
    for (let mm = 2; mm <= 18; mm++) {
      const station = base.clone().addScaledVector(rootAxis, mm / 1000);
      const hits = lineHits(byID('FMA3736'), station, across, rootAxis);
      const left = hits.filter(d => d < 0).at(-1);
      const right = hits.find(d => d > 0);
      const width = right - left;
      if (!Number.isFinite(width) || width <= (rootDiameter ?? 0)) continue;
      rootDiameter = width;
      const atrialHits = lineHits(byID('FMA9465'), station, across, rootAxis);
      atrialDiameter = atrialHits.length >= 2 ? atrialHits.at(-1) - atrialHits[0] : undefined;
    }
  }
  if (!origin) return { rootDiameter, atrialDiameter };
  const ray = up.clone().negate();
  function walls() {
    const lumen = lineHits(byID('FMA9466'), origin, ray, along);
    if (lumen.length < 2) return null;
    const wall = lineHits(byID('FMA13884'), origin, ray, along);
    const anterior = lumen[0], posterior = lumen.at(-1);
    const septal = lineHits(byID('FMA9291'), origin, ray, along).filter(depth => depth < anterior).at(-1)
      ?? wall.filter(depth => depth < anterior).at(-1);
    const epicardial = wall.filter(depth => depth > posterior).at(-1);
    const depths = [septal, anterior, posterior, epicardial];
    return depths.every(Number.isFinite) ? depths : null;
  }

  let depths = walls();
  if (tracking && !depths) {
    // When the tip station exits the LV, advance the ray toward its apex.
    // Every returned boundary is intersected with this ray in this frame.
    for (let mm = 1; mm <= 15 && !depths; mm++) {
      origin.addScaledVector(along, -.001);
      depths = walls();
    }
  }
  const tips = tracking ? ['FMA7242', 'FMA7243'].map(id => {
    const leaflet = parts.find(({ row }) => row.fma_id === id);
    if (!leaflet?.edge) return null;
    const edge = leaflet.edge.map(i => new THREE.Vector3().fromBufferAttribute(leaflet.position, i));
    const hits = edge.slice(1).flatMap((point, i) => {
      const first = edge[i], a = plane.distanceToPoint(first), b = plane.distanceToPoint(point);
      return (a < 0) === (b < 0) ? [] : [first.lerp(point, a / (a - b))];
    });
    const target = hits.sort((a, b) => a.distanceToSquared(origin) - b.distanceToSquared(origin))[0];
    return target ? target.sub(origin).dot(ray) : null;
  }) : [];
  return { origin, ray, diameter: depths ? depths[2] - depths[1] : undefined, rootDiameter, atrialDiameter,
    depths, sample: depths && [...depths, ...tips] };
}

function drawMMode(canvas, samples, phase, scale, period, long = false) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#171d1d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const x = t => 77 + t * 386;
  const y = d => 29 + (d * scale + .043) * 820;
  ctx.font = '12px system-ui';
  ctx.fillStyle = '#e9efed';
  ctx.fillText(long ? 'M-Mode · lange Achse' : 'M-Mode · kurze Achse', 7, 15);
  ctx.fillText('Septum', 7, 42);
  ctx.fillText(long ? 'Segelspitzen' : 'LV-Höhle', 7, 62);
  ctx.fillText('Hinterwand', 7, 83);
  ctx.fillText('0', x(0), 109);
  ctx.textAlign = 'right';
  ctx.fillText(period.toFixed(2).replace('.', ',') + ' s', x(1), 109);
  ctx.textAlign = 'left';
  for (const [upper, lower] of [[0, 1], [2, 3]]) {
    ctx.beginPath();
    let start = 0;
    while (start < samples.length) {
      if (!samples[start]) { start++; continue; }
      let end = start + 1;
      while (samples[end]) end++;
      ctx.moveTo(x(start / (samples.length - 1)), y(samples[start][upper]));
      for (let i = start + 1; i < end; i++) ctx.lineTo(x(i / (samples.length - 1)), y(samples[i][upper]));
      for (let i = end - 1; i >= start; i--) ctx.lineTo(x(i / (samples.length - 1)), y(samples[i][lower]));
      ctx.closePath();
      start = end;
    }
    ctx.fillStyle = '#b7c8c0';
    ctx.fill();
  }
  if (long) {
    for (const [index, color, label, left] of [
      [4, '#ffd79c', 'Vorderes Segel', 277], [5, '#a3dedc', 'Hinteres Segel', 375],
    ]) {
      ctx.beginPath();
      let previous = false;
      samples.forEach((sample, i) => {
        const d = sample?.[index];
        if (Number.isFinite(d)) ctx[previous ? 'lineTo' : 'moveTo'](x(i / (samples.length - 1)), y(d));
        previous = Number.isFinite(d);
      });
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(label, left, 15);
    }
  }
  ctx.beginPath();
  ctx.moveTo(x(phase), 23);
  ctx.lineTo(x(phase), 98);
  ctx.strokeStyle = '#e9bc81';
  ctx.stroke();
}

function paintSlice(canvas, slices, { center, normal, up, mode, anatomy, measure, marks, segments, openedChamber }) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const scale = size / .25;
  const right = up.clone().cross(normal);
  const project = p => {
    const relative = p.clone().sub(center);
    return [size / 2 + relative.dot(right) * scale, size / 2 - relative.dot(up) * scale];
  };
  function path(points, closed) {
    ctx.beginPath();
    ctx.moveTo(...project(points[0]));
    for (const point of points.slice(1)) ctx.lineTo(...project(point));
    if (closed) ctx.closePath();
  }
  const muscle = anatomy ? '#d38c79' : '#c4ceca';
  ctx.clearRect(0, 0, size, size);
  ctx.lineJoin = ctx.lineCap = 'round';
  const paintDirections = () => {
    if (!marks && !segments) return;
    const directions = shortAxisDirections(normal, up);
    const lv = slices.find(({ row }) => row.fma_id === 'FMA9466');
    const origin = lv?.hits.length ? sectionCentroid(lv.hits, normal) : center;
    ctx.save();
    ctx.fillStyle = '#fff4d8';
    ctx.strokeStyle = '#e2bc84';
    ctx.lineWidth = 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (segments) {
      const radial = (angle, distance) => origin.clone()
        .addScaledVector(directions.A, Math.cos(angle) * distance)
        .addScaledVector(directions.L, Math.sin(angle) * distance);
      ctx.font = '19px sans-serif';
      for (const [i, name] of segmentNames.entries()) {
        const angle = i * Math.PI / 3;
        const boundary = angle + Math.PI / 6;
        path([radial(boundary, .018), radial(boundary, .044)], false);
        ctx.stroke();
        ctx.fillText(name, ...project(radial(angle, .047)));
      }
    }
    if (marks) {
      ctx.font = 'bold 28px sans-serif';
      for (const [name, direction] of Object.entries(directions)) {
        ctx.fillText(name, ...project(center.clone().addScaledVector(direction, .059)));
      }
    }
    ctx.restore();
  }
  if (openedChamber) return paintDirections();
  if (!anatomy) {
    // The sector is a display frame. The cross-section keeps its metric scale.
    ctx.save();
    ctx.translate(size / 2, size * .15);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * .66, Math.PI * .16, Math.PI * .84);
    ctx.closePath();
    ctx.fillStyle = '#303838';
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#c9d1cf';
    ctx.fillRect(size * .477, size * .142, size * .046, size * .009);
  }
  ctx.fillStyle = muscle;
  for (const { row, paths } of slices) {
    if (!['wall', 'cavity', 'vessel'].includes(row.kind)) continue;
    for (const loop of paths.filter(p => p.closed)) {
      path(loop.points, true);
      ctx.fill();
    }
  }
  if (mode === 'four') {
    ctx.strokeStyle = muscle;
    ctx.lineWidth = .003 * scale;
    const wall = slices.find(({ row }) => row.kind === 'wall');
    const bridges = fourChamberWall(slices).flatMap(pair => pair.bridges);
    for (const bridge of wallBridges(wall?.paths ?? []).concat(bridges)) {
      path(bridge, false);
      ctx.stroke();
    }
  }
  ctx.fillStyle = anatomy ? '#39262a' : '#171d1d';
  ctx.strokeStyle = muscle;
  ctx.lineWidth = .0015 * scale;
  const cavities = slices.filter(({ row }) => row.kind === 'cavity' || row.kind === 'vessel');
  for (const { row, paths } of cavities) {
    const color = anatomy ? pulmonaryColor(row.fma_id) : undefined;
    ctx.fillStyle = color === undefined ? (anatomy ? '#39262a' : '#171d1d') : '#' + color.toString(16).padStart(6, '0');
    for (const loop of paths.filter(p => p.closed)) {
      path(loop.points, true);
      ctx.fill();
    }
  }
  for (const { paths } of cavities) {
    for (const loop of paths.filter(p => p.closed)) {
      path(loop.points, true);
      ctx.stroke();
    }
  }
  ctx.fillStyle = muscle;
  const papillary = slices.filter(({ row }) => row.kind === 'papillary');
  for (const { paths } of papillary) {
    for (const loop of paths.filter(p => p.closed)) {
      path(loop.points, true);
      ctx.fill();
    }
  }
  if ((mode === 'short-mid' || mode === 'long') && !anatomy && measure?.ray) {
    ctx.strokeStyle = '#e4c793';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    const origin = measure.origin ?? measure.center;
    path([origin.clone().addScaledVector(measure.ray, -.045),
      origin.clone().addScaledVector(measure.ray, .040)], false);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = '#ffe0b9';
  for (const { row, band, paths } of slices) {
    if (!isValve(row.kind)) continue;
    ctx.lineWidth = (mode.startsWith('short-') ? .0015 : .002) * scale;
    if (mode.startsWith('short-')) {
      for (const contour of paths) {
        if (contour.length < .0005) continue;
        const samples = contour.points;
        if (row.kind === 'tricuspid' && samples.length > 2) {
          ctx.beginPath();
          ctx.moveTo(...project(samples[0]));
          for (let i = 1; i < samples.length - 1; i++) {
            ctx.quadraticCurveTo(...project(samples[i]), ...project(samples[i].clone().lerp(samples[i + 1], .5)));
          }
          ctx.lineTo(...project(samples.at(-1)));
        } else path(samples, contour.closed);
        ctx.stroke();
      }
    } else if (band) {
      path(band, false);
      ctx.stroke();
    }
  }
  paintDirections();
}

const isAV = kind => kind === 'mitral' || kind === 'tricuspid';
const fullTurn = 2 * Math.PI;
const wrapAngle = angle => (angle + fullTurn) % fullTurn;


function surfaceLeaflets(interior, landmarks) {
  const mesh = id => interior.children.find(node => node.userData.fma_id === id);
  const surfaces = [];
  for (const [kind, model] of Object.entries(interior.userData.sectionLeaflets)) {
    const ring = interior.userData.rings[kind];
    const center = vector(ring.center);
    const normal = vector(ring.normal);
    if (landmarks.apex.clone().sub(center).dot(normal) < 0) normal.negate();
    const x = bodyLeft.clone().projectOnPlane(normal).normalize();
    const y = normal.clone().cross(x);
    const polar = p => wrapAngle(Math.atan2(p.dot(y), p.dot(x)));
    const fromAngle = angle => x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(y, Math.sin(angle));
    const point = new THREE.Vector3();
    const positions = node => {
      const attr = node.geometry.attributes.position;
      return Array.from({ length: attr.count }, (_, i) => point.fromBufferAttribute(attr, i).clone());
    };
    const sectors = Object.keys(model.lengthsMm).map(id => ({
      id, angle: polar(mean(positions(mesh(id))).sub(center)),
    })).sort((a, b) => a.angle - b.angle);
    const source = interior.children.find(node => node.userData.sourceFile === ring.support[0]);
    const samples = 44;
    const support = positions(source).map(p => {
      const d = p.clone().sub(center);
      return { p, angle: polar(d), error: d.dot(normal) ** 2 + (d.projectOnPlane(normal).length() - ring.radius) ** 2 };
    }).filter(p => p.error < .006 ** 2);
    const hingeAt = angle => {
      const cost = p => p.error + (.65 * ring.radius * Math.sin((p.angle - angle) / 2)) ** 2 * 4;
      return support.reduce((best, p) => cost(p) < cost(best) ? p : best).p;
    };
    const junctions = sectors.map(({ angle }, i) => {
      const previous = sectors.at(i - 1).angle;
      const boundary = wrapAngle(previous + wrapAngle(angle - previous) / 2);
      return { angle: boundary, point: hingeAt(boundary) };
    });
    const depth = model.depthMm / 1000;
    const seamCenter = center.clone().addScaledVector(normal, depth);
    const steps = 10;
    for (const [i, sector] of sectors.entries()) {
      const start = junctions[i], end = junctions[(i + 1) % sectors.length];
      const length = model.lengthsMm[sector.id] / 1000;
      const tip = positions(mesh(model.papillary[sector.id])).reduce((best, p) =>
        p.distanceToSquared(center) < best.distanceToSquared(center) ? p : best);
      const commissureAxis = end.point.clone().sub(start.point).projectOnPlane(normal);
      const halfWidth = commissureAxis.length() / 2;
      const across = normal.clone().cross(commissureAxis.normalize());
      if (across.dot(fromAngle(sector.angle)) < 0) across.negate();
      const openingArea = kind === 'mitral' ? model.designOpeningCm2 / 10000 : 0;
      const positionsByPose = [[], []];
      const indices = [], edge = [];
      for (let col = 0; col <= samples; col++) {
        const t = col / samples;
        const angle = start.angle + t * wrapAngle(end.angle - start.angle);
        const radial = fromAngle(angle);
        const base = hingeAt(angle);
        const taper = Math.sin(Math.PI * t);
        const closed = start.point.clone().lerp(end.point, t);
        if (kind === 'mitral') {
          const anterior = sectors.find(s => s.id === 'FMA7242');
          closed.addScaledVector(fromAngle(anterior.angle), -.003 * taper);
          closed.addScaledVector(normal, (depth - closed.clone().sub(center).dot(normal)) * taper);
        } else {
          closed.copy(t <= .5 ? start.point.clone().lerp(seamCenter, 2 * t) : seamCenter.clone().lerp(end.point, 2 * t - 1));
        }
        const towardTip = tip.clone().sub(base).projectOnPlane(normal).normalize();
        const open = kind === 'mitral'
          ? start.point.clone().lerp(end.point, (1 - Math.cos(Math.PI * t)) / 2)
            .addScaledVector(across, openingArea * taper / (Math.PI * halfWidth))
          : base.clone().addScaledVector(radial, -.005 * taper);
        open.addScaledVector(towardTip, .001 * taper);
        const radialTravel = open.clone().sub(base).projectOnPlane(normal).length();
        const reach = length * taper ** .45;
        open.addScaledVector(normal, Math.sqrt(Math.max(0, reach ** 2 - radialTravel ** 2))
          - open.clone().sub(base).dot(normal));
        // Preserve the leaflet's profile length as it buckles toward the atrium at closure.
        const chord = closed.clone().sub(base);
        const bowAxis = normal.clone().negate().projectOnPlane(chord.clone().normalize()).normalize();
        const closedPointAt = (v, bow) => base.clone().lerp(closed, v)
          .addScaledVector(bowAxis, bow * Math.sin(Math.PI * v));
        let low = 0, high = reach / 2;
        for (let pass = 0; pass < 10; pass++) {
          const bow = (low + high) / 2;
          let arc = 0, previous = base;
          for (let j = 1; j <= steps; j++) {
            const next = closedPointAt(j / steps, bow);
            arc += previous.distanceTo(next);
            previous = next;
          }
          if (arc < reach) low = bow;
          else high = bow;
        }
        for (let row = 0; row <= steps; row++) {
          const v = row / steps;
          const index = col * (steps + 1) + row;
          positionsByPose[0].push(closedPointAt(v, (low + high) / 2));
          positionsByPose[1].push(base.clone().lerp(open, v));
          if (row === steps) edge.push(index);
          if (!col || !row) continue;
          const left = index - steps - 1;
          indices.push(left - 1, index - 1, index, left - 1, index, left);
        }
      }
      const geometry = new THREE.BufferGeometry().setIndex(indices);
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(positionsByPose[0].length * 3), 3));
      geometry.computeVertexNormals();
      surfaces.push({
        geometry, edge, steps, positionsByPose,
        row: { ...mesh(sector.id).userData, modeled: true },
      });
    }
  }
  return surfaces;
}

function semilunarLeaflets(interior, { apex }) {
  return ['aortic', 'pulmonary'].flatMap(kind => {
    const ring = interior.userData.rings[kind];
    const center = vector(ring.center);
    const normal = vector(ring.normal);
    if (apex.clone().sub(center).dot(normal) > 0) normal.negate();
    const x = bodyLeft.clone().projectOnPlane(normal).normalize();
    const y = normal.clone().cross(x);
    const sectors = interior.children.filter(node => node.userData.kind === kind).map(node => {
      const radial = new THREE.Box3().setFromBufferAttribute(node.geometry.attributes.position)
        .getCenter(new THREE.Vector3()).sub(center);
      return { row: node.userData, angle: Math.atan2(radial.dot(y), radial.dot(x)) };
    }).sort((a, b) => a.angle - b.angle);
    const junctions = sectors.map(({ angle }, i) => {
      const next = sectors[(i + 1) % sectors.length].angle;
      return angle + wrapAngle(next - angle) / 2;
    });
    const radius = ring.radius;
    const samples = 44, steps = 10;
    return sectors.map(({ row }, i) => {
      const start = junctions.at(i - 1), end = junctions[i];
      const positionsByPose = [[], []];
      const edge = [], indices = [];
      for (let col = 0; col <= samples; col++) {
        const t = col / samples;
        const alpha = start + t * wrapAngle(end - start);
        const radial = x.clone().multiplyScalar(Math.cos(alpha)).addScaledVector(y, Math.sin(alpha));
        const belly = Math.sin(Math.PI * t);
        const hinge = center.clone().addScaledVector(radial, radius)
          .addScaledVector(normal, radius * (.15 - .48 * belly));
        // Each closed free edge follows two straight spokes from its commissures.
        const junction = t <= .5 ? start : end;
        const seam = center.clone().addScaledVector(x, radius * Math.abs(1 - 2 * t) * Math.cos(junction))
          .addScaledVector(y, radius * Math.abs(1 - 2 * t) * Math.sin(junction))
          .addScaledVector(normal, .15 * radius);
        const open = center.clone().addScaledVector(radial, radius * (1 - .025 * belly))
          .addScaledVector(normal, radius * (.15 + .65 * belly));
        for (let j = 0; j <= steps; j++) {
          const v = j / steps;
          const index = col * (steps + 1) + j;
          positionsByPose[0].push(hinge.clone().lerp(seam, v)
            .addScaledVector(normal, -.22 * radius * belly * Math.sin(v * Math.PI)));
          positionsByPose[1].push(hinge.clone().lerp(open, v));
          if (j === steps) edge.push(index);
          if (!col || !j) continue;
          const left = index - steps - 1;
          indices.push(left - 1, index - 1, index, left - 1, index, left);
        }
      }
      const geometry = new THREE.BufferGeometry().setIndex(indices);
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(positionsByPose[0].length * 3), 3));
      geometry.computeVertexNormals();
      return { geometry, edge, steps, positionsByPose, row: { ...row, modeled: true } };
    });
  });
}

// The donor wall and blood-pool meshes have independently tessellated interfaces.
function ventricularMotion(interior, { apex, mitral, tricuspid }) {
  const axis = mitral.clone().sub(apex).normalize();
  const length = mitral.clone().sub(apex).dot(axis);
  const rightward = tricuspid.clone().sub(mitral).normalize();
  const height = p => p.clone().sub(apex).dot(axis) / length;
  const smooth = THREE.MathUtils.smoothstep;
  const plane = new THREE.Plane();
  const sampleCount = 32;
  const chambers = ['FMA9466', 'FMA9291'].map(id => {
    const { geometry } = interior.children.find(mesh => mesh.userData.fma_id === id);
    const attr = geometry.attributes.position;
    const points = Array.from({ length: attr.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(attr, i));
    const bins = Array.from({ length: sampleCount + 1 }, () => []);
    const bin = h => THREE.MathUtils.clamp(Math.floor(h * sampleCount), 0, sampleCount);
    points.forEach(p => bins[bin(height(p))].push(p));
    const centers = bins.map((_, i) => {
      const foot = apex.clone().addScaledVector(axis, length * i / sampleCount);
      const hits = intersectTriangles(geometry, plane.setFromNormalAndCoplanarPoint(axis, foot));
      return hits.length ? sectionCentroid(hits, axis) : null;
    });
    const first = centers.findIndex(Boolean);
    const last = centers.findLastIndex(Boolean);
    for (let i = 0; i < first; i++) centers[i] = centers[first];
    for (let i = last + 1; i < centers.length; i++) centers[i] = centers[last];
    for (let i = first + 1; i < last; i++) {
      if (centers[i]) continue;
      const next = centers.findIndex((center, j) => j > i && center);
      centers[i] = centers[i - 1].clone().lerp(centers[next], 1 / (next - i + 1));
    }
    return { id, bins, bin, centers };
  });
  const axial = p => {
    const h = height(p);
    const right = smooth(p.clone().sub(mitral).dot(rightward), .010, .037);
    return axis.clone().multiplyScalar(-(.015 + .0055 * right) *
      (h <= 1 ? THREE.MathUtils.clamp(h, 0, 1) : 1 - smooth(h, 1, 1.65)));
  };
  function radial(p, chamber, h) {
    const level = THREE.MathUtils.clamp(h, 0, 1) * sampleCount;
    const k = Math.floor(level);
    const center = chamber.centers[k].clone().lerp(chamber.centers[Math.min(k + 1, sampleCount)], level - k);
    const contraction = chamber.id === 'FMA9466' ? .34 : .16;
    const shift = center.sub(p).projectOnPlane(axis).multiplyScalar(contraction);
    if (chamber.id === 'FMA9291') shift.addScaledVector(rightward.clone().projectOnPlane(axis).normalize(), -.0012);
    return shift.multiplyScalar(1 - smooth(h, .82, 1.12));

  }
  return (p, row) => {
    const h = height(p);
    const shift = axial(p);
    if (!row || isValve(row.kind) || row.kind === 'vessel') return shift;
    if (row.kind === 'papillary' || chambers.some(c => c.id === row.fma_id)) {
      const lv = ['FMA9466', 'FMA7264', 'FMA7265', 'FMA7266', 'FMA7267', 'FMA7268'].includes(row.fma_id);
      return shift.add(radial(p, chambers[lv ? 0 : 1], h));
    }
    if (row.fma_id !== 'FMA13884') return shift;
    let closest, distance = Infinity;
    for (const chamber of chambers) {
      const bin = chamber.bin(h);
      for (let k = Math.max(0, bin - 4); k <= Math.min(sampleCount, bin + 4); k++) {
        for (const q of chamber.bins[k]) {
          const d = p.distanceToSquared(q);
          if (d >= distance) continue;
          closest = chamber;
          distance = d;
        }
      }
    }
    if (!closest) return shift;
    const weight = closest.id === 'FMA9466'
      ? 1 - smooth(Math.sqrt(distance), .004, .011)
      : 1 - smooth(Math.sqrt(distance), .0018, .006);
    const epicardial = mitral.clone().lerp(tricuspid, .5).sub(p).projectOnPlane(axis)
      .multiplyScalar(.012 * (1 - smooth(h, .78, 1.1)));
    return shift.add(epicardial.lerp(radial(p, closest, h), weight));
  };
}

export function movedHeartInterior(interior, field, landmarks, { thicken = true } = {}) {
  const displacement = ventricularMotion(interior, landmarks);
  // Register the original BodyParts3D pose to the existing motion field by
  // its apex and long axis. Render and measure in the original body axes.
  const rotation = new THREE.Quaternion().setFromUnitVectors(landmarks.axis, field.axis);
  const inverse = rotation.clone().invert();
  const toField = p => p.sub(landmarks.apex).applyQuaternion(rotation).add(field.apex);
  const fromField = p => p.sub(field.apex).applyQuaternion(inverse).add(landmarks.apex);
  const prepare = (p, row) => ({
    old: field.prepare(toField(p.clone())),
    shift: displacement(p, row),
  });
  const deform = (vertex, motion, target) => {
    if (!thicken) return fromField(field.deform(vertex.old, motion, target));
    fromField(field.deform(vertex.old, { atrial: motion.atrial, ventricular: 0 }, target));
    return target.addScaledVector(vertex.shift, motion.ventricular);
  };
  const p = new THREE.Vector3();
  const sources = [...interior.children.filter(({ userData }) => !isValve(userData.kind)),
    ...(interior.userData.sectionVessels ?? [])];
  const parts = sources.map(source => {
    const geometry = source.geometry.clone();
    const position = geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
    const rest = source.geometry.attributes.position;
    const poses = [Array.from({ length: position.count }, (_, i) =>
      prepare(p.fromBufferAttribute(rest, i), source.userData))];
    return { geometry, position, row: source.userData, poses };
  });
  const leaflets = [...surfaceLeaflets(interior, landmarks), ...semilunarLeaflets(interior, landmarks)];
  for (const { geometry, edge, steps, row, positionsByPose } of leaflets) {
    const position = geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
    const poses = positionsByPose.map(points => points.map(p => prepare(p, row)));
    parts.push({ geometry, position, row, poses, edge, steps });
  }
  const pointLandmarks = Object.fromEntries(Object.entries(landmarks)
    .filter(([kind]) => kind !== 'axis' && kind !== 'aorticNormal')
    .map(([key, p]) => [key, prepare(p)]));
  return {
    parts,
    update(motion, cycle) {
      for (const { position, row, poses } of parts) {
        const open = isValve(row.kind) && Boolean(isAV(row.kind) ? cycle.av : cycle.sl);
        const vertices = poses[Number(open)];
        for (let i = 0; i < position.count; i++) {
          deform(vertices[i], motion, p);
          position.setXYZ(i, p.x, p.y, p.z);
        }
        position.needsUpdate = true;
      }
      return Object.fromEntries(Object.entries(pointLandmarks)
        .map(([key, point]) => [key, deform(point, motion, new THREE.Vector3())])
        .concat([['aorticNormal', landmarks.aorticNormal]]));
    },
  };
}

// Closed loops produce area-weighted centroids. Open contours have only
// length, so their centroid is weighted by segment length.
export function sectionCentroid(segments, normal) {
  const origin = segments[0][0];
  const center = new THREE.Vector3(), n = new THREE.Vector3();
  let total = 0;
  for (const { closed, points: loop } of sectionContours(segments)) {
    if (!closed) continue;
    const local = new THREE.Vector3();
    let area = 0;
    for (let i = 1; i < loop.length - 1; i++) {
      const a = loop[i].clone().sub(origin), b = loop[i + 1].clone().sub(origin);
      const weight = n.crossVectors(a, b).dot(normal);
      local.addScaledVector(a.add(b), weight / 3);
      area += weight;
    }
    center.addScaledVector(local, Math.sign(area));
    total += Math.abs(area);
  }
  if (total > 1e-12) return center.divideScalar(total).add(origin);
  center.set(0, 0, 0);
  for (const [a, b] of segments) {
    const length = a.distanceTo(b);
    center.addScaledVector(a, length / 2).addScaledVector(b, length / 2);
    total += length;
  }
  return center.divideScalar(total);
}

function contourAnchor(segments, normal) {
  const center = sectionCentroid(segments, normal);
  const midpoints = segments.map(([a, b]) => a.clone().lerp(b, .5));
  return midpoints.reduce((best, point) =>
    point.distanceToSquared(center) < best.distanceToSquared(center) ? point : best);
}

function atriumAnchor(id, contours, normal, up) {
  if (!['FMA9465', 'FMA11359'].includes(id) || !contours.length) return undefined;
  const { points } = contours.reduce((largest, loop) => loop.length > largest.length ? loop : largest);
  const across = up.clone().cross(normal);
  // Pick the middle of the widest interior chord through the central half of the section.
  const heights = points.map(point => point.dot(up));
  const low = Math.min(...heights), high = Math.max(...heights);
  let best, width = 0;
  for (const fraction of [.25, .375, .5, .625, .75]) {
    const y = THREE.MathUtils.lerp(low, high, fraction);
    const crossings = points.flatMap((point, i) => {
      const j = (i + 1) % points.length;
      const a = heights[i] - y, b = heights[j] - y;
      return (a < 0) === (b < 0) ? [] : [point.clone().lerp(points[j], a / (a - b))];
    }).sort((a, b) => a.dot(across) - b.dot(across));
    for (let i = 1; i < crossings.length; i += 2) {
      const distance = crossings[i].distanceTo(crossings[i - 1]);
      if (distance <= width) continue;
      width = distance;
      best = crossings[i - 1].clone().lerp(crossings[i], .5);
    }
  }
  return best;
}

function drawLabels(element, anchors, camera, width, height, mode) {
  const make = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
  const points = anchors.map(({ name, kind, point, fma }) => {
    const p = point.clone().project(camera);
    return { name, kind, fma, x: (1 + p.x) * width / 2, y: (1 - p.y) * height / 2 };
  }).filter(({ x, y }) => x >= 0 && x <= width && y >= 0 && y <= height);
  const grouped = new Set(points.filter(p => isValve(p.kind) && points.some(q =>
    q !== p && q.kind === p.kind && Math.hypot(p.x - q.x, p.y - q.y) < 12)).map(p => p.kind));
  if (mode === 'short-aortic') {
    grouped.add('pulmonary');
    grouped.add('tricuspid');
  }
  const selected = [];
  const priorities = mode === 'long' ? { aortic: 8, mitral: 8, cavity: 7, descending: 7, septum: 6, vessel: 5 }
    : mode === 'short-aortic'
    ? { aortic: 8, septum: 7, pulmonary: 7, tricuspid: 7, cavity: 6 }
    : { septum: 5, aortic: 4, mitral: 4, cavity: 3, tricuspid: 2, vessel: 2 };
  const priority = kind => priorities[kind] ?? 1;
  for (const point of points.sort((a, b) => priority(b.kind) - priority(a.kind))) {
    if (selected.length >= (mode === 'four' ? 10 : 9)) break;
    if (point.kind !== 'aortic' && grouped.has(point.kind) && selected.some(p => p.kind === point.kind)) continue;
    if (point.kind !== 'aortic' && selected.some(p => (p.x < width / 2) === (point.x < width / 2) &&
      Math.abs(p.y - point.y) < .35 && Math.abs(p.x - point.x) < 1)) continue;
    selected.push({ ...point, name: point.kind !== 'aortic' && grouped.has(point.kind) ? valveNames[point.kind] : point.name });
  }
  const nodes = [];
  for (const left of [true, false]) {
    const column = selected.filter(({ x }) => (x < width / 2) === left).sort((a, b) => a.y - b.y);
    if (!column.length) continue;
    const edge = left ? 8 : width - 8;
    const inset = width < 500 ? 60 : 124;
    const bend = left ? Math.min(inset, ...column.map(p => p.x)) : Math.max(width - inset, ...column.map(p => p.x));
    const gap = width < 500 ? 14 : 18;
    let last = 0;
    for (const [i, p] of column.entries()) {
      const y = Math.min(height - 8 - (column.length - 1 - i) * gap, Math.max(last + gap, p.y));
      last = y;
      const line = make('polyline'), text = make('text'), endpoint = make('circle');
      endpoint.setAttribute('cx', p.x);
      endpoint.setAttribute('cy', p.y);
      endpoint.setAttribute('r', 1.6);
      endpoint.setAttribute('fill', '#f3d9bd');
      line.setAttribute('points', `${p.x},${p.y} ${bend},${p.y} ${edge},${y}`);
      text.dataset.structure = p.fma ?? p.kind;
      text.setAttribute('x', edge);
      text.setAttribute('y', y - 3);
      text.setAttribute('text-anchor', left ? 'start' : 'end');
      text.textContent = width < 500 ? p.name
        .replace('Trikuspidalklappe ', 'Trikuspidal ')
        .replace('Pulmonalklappe ', 'Pulmonal ')
        .replace('Aortenklappe ', 'Aorta ')
        .replace('Linksventrikulärer Ausflusstrakt', 'LV-Ausflusstrakt')
        .replace('Mitralklappe ', 'Mitral ') : p.name;
      nodes.push(line, endpoint, text);
    }
  }
  element.replaceChildren(...nodes);
  if (width < 500) {
    for (const label of element.querySelectorAll('text')) {
      const available = width / 2 - 16;
      if (label.getComputedTextLength() <= available) continue;
      label.setAttribute('textLength', available);
      label.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }
}

export function femaleSectionBounds(organ) {
  organ.updateWorldMatrix(true, true);
  const chambers = new Set([676, 677, 678, 679].map(id => 'female:node:' + id));
  const bounds = new THREE.Box3();
  organ.traverse(mesh => {
    if (mesh.isMesh && chambers.has(mesh.userData.id)) bounds.expandByObject(mesh, true);
  });
  if (bounds.isEmpty()) throw new Error('Die vier weiblichen Referenzkammern fehlen.');
  return bounds;
}

export function heartSectionRegistration(source, target) {
  const scale = target.getSize(new THREE.Vector3()).length() / source.getSize(new THREE.Vector3()).length();
  const shift = target.getCenter(new THREE.Vector3()).addScaledVector(source.getCenter(new THREE.Vector3()), -scale);
  return { scale, shift };
}

export function createHeartSection(ui, beat, interior, body, layer, registration) {
  ui.setSource(interior);
  const landmarks = sectionLandmarks(interior);
  const moved = movedHeartInterior(interior, beat.field, landmarks);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x232e32);
  scene.add(new THREE.HemisphereLight(0xffefe3, 0x7f524d, 2.1));
  const key = new THREE.DirectionalLight(0xfff0de, 1.8);
  scene.add(key);
  const plane = new THREE.Plane();
  const camera = new THREE.OrthographicCamera();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.PlaneGeometry(.25, .25);
  const sheet = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    map: texture, side: THREE.DoubleSide, transparent: true, alphaTest: .02,
  }));
  scene.add(sheet);
  const basis = new THREE.Matrix4();
  const scale = registration?.scale ?? 1;
  sheet.scale.setScalar(scale);
  const place = point => registration ? point.multiplyScalar(scale).add(registration.shift) : point;

  const context = new THREE.Group();
  const skinMaterial = new THREE.MeshBasicMaterial({
    color: 0xb8a9a0, transparent: true, opacity: .13, depthWrite: false,
  });
  const toLocal = layer.matrixWorld.clone().invert();
  const shift = registration ? new THREE.Vector3() : landmarks.apex.clone().sub(beat.field.apex);
  body?.traverse(source => {
    if (!source.isMesh || source.userData.garment) return;
    const mesh = new THREE.Mesh(source.geometry, skinMaterial);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.multiplyMatrices(toLocal, source.matrixWorld);
    mesh.matrix.setPosition(new THREE.Vector3().setFromMatrixPosition(mesh.matrix).add(shift));
    context.add(mesh);
  });
  scene.add(context);

  const ringLines = Object.fromEntries(Object.entries(interior.userData.rings).filter(([kind]) => !isAV(kind)).map(([kind, ring]) => {
    const points = Array.from({ length: 64 }, (_, i) => {
      const theta = 2 * Math.PI * i / 64;
      return new THREE.Vector3(Math.cos(theta) * ring.radius, Math.sin(theta) * ring.radius, 0);
    });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: 0xffd998, depthTest: false }));
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), vector(ring.normal));
    line.scale.setScalar(scale);
    scene.add(line);
    return [kind, line];
  }));
  const chamberPlane = new THREE.Plane();
  const chamberParts = moved.parts.filter(({ row }) =>
    row.fma_id === 'FMA9466' || ventricularPapillary.has(row.fma_id));
  for (const part of chamberParts) {
    const cavity = part.row.fma_id === 'FMA9466';
    part.chamberSurface = new THREE.Mesh(part.geometry, new THREE.MeshStandardMaterial({
      color: cavity ? 0x682f39 : 0xe9a077,
      side: THREE.DoubleSide,
      roughness: .88,
      clippingPlanes: [chamberPlane],
    }));
    part.chamberSurface.scale.setScalar(scale);
    if (registration) part.chamberSurface.position.copy(registration.shift);
    part.chamberSurface.frustumCulled = false;
    part.chamberSurface.visible = false;
    scene.add(part.chamberSurface);
  }

  for (const part of moved.parts.filter(({ row }) => isValve(row.kind))) {
    const surfaceGeometry = new THREE.BufferGeometry();
    surfaceGeometry.setAttribute('position', part.position);
    surfaceGeometry.setAttribute('normal', part.geometry.attributes.normal);
    surfaceGeometry.setIndex(part.visibleTriangles ?? part.geometry.index);
    part.surface = new THREE.Mesh(surfaceGeometry, new THREE.MeshStandardMaterial({
      color: 0xe6c6a4, side: THREE.DoubleSide, roughness: .8,
    }));
    part.surface.frustumCulled = false;
    part.surface.scale.setScalar(scale);
    if (registration) part.surface.position.copy(registration.shift);
    scene.add(part.surface);
    if (part.edge) {
      const points = new Float32Array(part.edge.length * 3);
      const edgeGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3));
      part.seam = new THREE.Line(edgeGeometry, new THREE.LineBasicMaterial({ color: 0x68422b, depthTest: false }));
      part.seam.renderOrder = 2;
      part.seam.frustumCulled = false;
      part.seam.scale.copy(part.surface.scale);
      part.seam.position.copy(part.surface.position);
      scene.add(part.seam);
    }
  }

  let active, state, previousCycle, rendered, renderedSize, trace, measure;
  const timing = interior.userData.sectionCycle;
  const sex = registration ? 'female' : 'male';
  let ventricularAxis, longTrace, longED, shortED, shortES;
  function fitED(bpm) {
    const initial = sectionCycle(timing, sex, bpm, 0);
    const ed = sectionCycle(timing, sex, bpm, initial.events.avClose / initial.period - .0001);
    const points = moved.update(heartMotion(ed), ed);
    ventricularAxis = deriveSectionAxis(moved.parts, points);
  }
  function measureCycle(bpm) {
    const closing = sectionCycle(timing, sex, bpm, 0);
    const at = phase => {
      const cycle = sectionCycle(timing, sex, bpm, phase);
      const points = moved.update(heartMotion(cycle), cycle);
      return shortAxisMeasurements(moved.parts, { ...points, ventricularAxis });
    };
    shortED = at(closing.events.avClose / closing.period - .0001);
    shortES = at(closing.events.slClose / closing.period + .0001);
    trace = Array.from({ length: 65 }, (_, i) => at(i / 64)?.depths ?? null);
    const longAt = (phase, tracking = false) => {
      const cycle = sectionCycle(timing, sex, bpm, phase);
      const points = { ...moved.update(heartMotion(cycle), cycle), ventricularAxis };
      const frame = sectionFrame('long', points);
      const beam = longED?.origin && new THREE.Plane()
        .setFromNormalAndCoplanarPoint(frame.normal, frame.center)
        .projectPoint(longED.origin, new THREE.Vector3());
      return longAxisMeasurements(moved.parts, frame, beam, tracking);
    };
    longED = null;
    longED = longAt(closing.events.avClose / closing.period - .0001);
    longTrace = Array.from({ length: 65 }, (_, i) => longAt(i / 64, true).sample);
    if (!longTrace.some(Boolean)) longTrace = null;
    if (!trace.some(Boolean)) trace = null;
  }
  return {
    update(bpm) {
      const next = ui.read();
      if (!next.mode) {
        if (active) ui.labels.replaceChildren();
        ui.measurements.hidden = ui.mMode.hidden = ui.orientation.hidden = ui.reference.hidden = true;
        active = undefined;
        return;
      }
      const cycle = ui.cycle(timing, sex, bpm);
      const changed = previousCycle?.phase !== cycle.phase || previousCycle?.bpm !== bpm;
      if (!changed && active && Object.keys(next).every(key => next[key] === active[key])) return cycle;
      if (changed) {
        if (previousCycle?.bpm !== bpm) {
          fitED(bpm);
          measureCycle(bpm);
        }
        state = moved.update(heartMotion(cycle), cycle);
        state.ventricularAxis = ventricularAxis;
        previousCycle = cycle;
        measure = shortAxisMeasurements(moved.parts, state);
      }
      const frame = sectionFrame(next.mode, state);
      const { center, normal, up } = next.mode === 'short-mitral'
        ? mitralSectionFrame(moved.parts, frame, cycle) : frame;
      up.projectOnPlane(normal).normalize();
      if (next.mode === 'four' && up.clone().cross(normal).dot(state.mitral.clone().sub(state.tricuspid)) < 0) {
        normal.negate();
      }
      normal.applyAxisAngle(up, THREE.MathUtils.degToRad(next.tilt));
      center.addScaledVector(normal, next.offset / 1000);
      plane.setFromNormalAndCoplanarPoint(normal.clone().negate(), center);
      const overview = next.mode === 'valves';
      const openedChamber = next.mode === 'short-mid' && next.anatomy;
      sheet.visible = !overview && (!openedChamber || next.marks || next.segments);
      sheet.material.depthTest = !openedChamber;
      sheet.renderOrder = openedChamber ? 3 : 0;
      context.visible = next.anatomy && !openedChamber;
      chamberPlane.setFromNormalAndCoplanarPoint(normal.clone().negate(),
        place(center.clone().addScaledVector(normal, .010)));
      for (const { chamberSurface, geometry } of chamberParts) {
        chamberSurface.visible = openedChamber;
        if (openedChamber) geometry.computeVertexNormals();
      }
      const isLong = next.mode === 'long';
      const beam = isLong && longED.origin && plane.projectPoint(longED.origin, new THREE.Vector3());
      const long = isLong ? longAxisMeasurements(moved.parts, { center, normal, up }, beam, true) : null;
      active = { ...next, center, normal, up, overview, openedChamber, anchors: [], measure: isLong ? long : measure };
      ui.reference.hidden = sex !== 'female';
      ui.orientation.hidden = false;
      ui.measurements.hidden = (!isLong && next.mode !== 'short-mid') || !shortED || !shortES;
      if (!ui.measurements.hidden) {
        const mm = n => Number.isFinite(n) ? (1000 * scale * n).toFixed(1).replace('.', ',') : '—';
        const thickness = ({ depths: [rv, septum, posterior, epi] }) => [septum - rv, epi - posterior];
        const [septumED, posteriorED] = thickness(shortED);
        const [septumES, posteriorES] = thickness(shortES);
        const percent = (ed, es) => Math.round(100 * (es / ed - 1));
        ui.measurements.value = `${isLong ? 'PLAX · ' : ''}Messstrecke kurze Achse · ED/ES in mm · ` +
          `LV ED/ES ${mm(shortED.diameter)}/${mm(shortES.diameter)} · ` +
          `Septum ${mm(septumED)}/${mm(septumES)} (${percent(septumED, septumES)} %) · ` +
          `Hinterwand ${mm(posteriorED)}/${mm(posteriorES)} (${percent(posteriorED, posteriorES)} %)` +
          (isLong ? ` · PLAX Aortenwurzel ⌀ ${mm(longED.rootDiameter)} · LA ⌀ AP ${mm(longED.atrialDiameter)}` : '');
      }
      const samples = isLong ? longTrace : trace;
      ui.mMode.hidden = (!isLong && next.mode !== 'short-mid') || next.anatomy || !samples;
      ui.mMode.setAttribute('aria-label', isLong
        ? 'M-Mode mit nachgeführten Mitralsegelspitzen. Im Lehrmodell fehlt eine eigenständige A-Welle.'
        : 'M-Mode: Septum, linke Kammer und Hinterwand über einen Herzzyklus');
      if (!ui.mMode.hidden) drawMMode(ui.mMode, samples, cycle.phase, scale, cycle.period, isLong);
      for (const { geometry, surface, seam, position, edge } of moved.parts) {
        if (!surface) continue;
        surface.visible = overview;
        if (overview) geometry.computeVertexNormals();
        if (seam) {
          seam.visible = overview;
          if (overview) {
            const attr = seam.geometry.attributes.position;
            edge.forEach((id, i) => attr.setXYZ(i, position.getX(id), position.getY(id), position.getZ(id)));
            attr.needsUpdate = true;
          }
        }
      }
      for (const [kind, line] of Object.entries(ringLines)) {
        line.visible = overview;
        line.position.copy(place(state[kind].clone()));
      }
      if (!overview) {
        sheet.position.copy(place(center.clone()));
        basis.makeBasis(up.clone().cross(normal), up, normal);
        sheet.quaternion.setFromRotationMatrix(basis);
        const cuts = sectionParts(moved.parts, next.mode, cycle);
        const slices = flatSlice(cuts, plane);
        paintSlice(canvas, slices, active);
        texture.needsUpdate = true;
        if (openedChamber) {
          for (const { row, position } of chamberParts) {
            if (!ventricularPapillary.has(row.fma_id)) continue;
            const points = Array.from({ length: position.count }, (_, i) =>
              place(new THREE.Vector3().fromBufferAttribute(position, i)))
              .filter(point => chamberPlane.distanceToPoint(point) >= 0);
            if (!points.length) continue;
            const center = mean(points);
            const point = points.reduce((nearest, point) =>
              point.distanceToSquared(center) < nearest.distanceToSquared(center) ? point : nearest);
            if (registration) point.sub(registration.shift).divideScalar(scale);
            active.anchors.push({ name: row.fma_id === 'FMA7265'
              ? 'Trabekel der Kammerwand' : papillaryLabel(row.fma_id), fma: row.fma_id, kind: 'papillary', point });
          }
          return cycle;
        }
        // Leave the four direction marks readable during the orientation
        // check at valve level, where the structure labels form dense columns.
        if (next.marks && (next.mode === 'short-mitral' || next.mode === 'short-aortic')) return cycle;
        if (next.mode === 'four' || next.mode === 'short-aortic') {
          active.anchors.push(...septumAnchors(slices, normal).filter(({ name }) =>
            next.mode === 'four' || name === 'Septum interatriale'));
        }
        for (const { row, hits, paths, band, anchor } of slices) {
          if (row.kind === 'wall' || (next.segments && row.kind === 'cavity') || (row.kind === 'papillary' && !(next.mode === 'short-mid' ? ventricularPapillary.has(row.fma_id) : ['FMA7264', 'FMA7266'].includes(row.fma_id)))) continue;
          const visible = (paths ?? []).filter(p => isValve(row.kind) ? p.length > .006 : p.closed);
          if (isValve(row.kind) ? !band : !visible.length) continue;
          const segments = visible.flatMap(({ points }) => points.slice(1).map((p, i) => [points[i], p]));
          let name = cuspLabels[row.fma_id] ?? (lvPapillary.has(row.fma_id)
            ? papillaryLabel(row.fma_id) : row.label.replace(' · ', ' '));
          if (next.mode === 'long' && row.fma_id === 'FMA11359') name = 'Rechter Vorhof (Anschnitt)';
          if (next.mode === 'short-mid' && row.fma_id === 'FMA7265') {
            name = 'Trabekel der Kammerwand';
          }
          if (next.mode === 'long' && row.fma_id === 'FMA9291') name = 'Rechte Kammer · Ausflusstrakt';
          if (next.mode === 'short-aortic' && row.fma_id === 'FMA9291') name = 'Rechter Ausflusstrakt';
          if (next.mode === 'short-aortic' && row.fma_id === 'FMA9466') {
            const location = aorticOutflowLocation(hits, normal, state);
            if (!Object.values(location).every(value => value > 0 && value < .012)) continue;
            name = 'Linksventrikulärer Ausflusstrakt';
          }
          if (next.mode === 'short-mitral' && ['FMA9465', 'FMA11359'].includes(row.fma_id)) name += ' (Anschnitt)';
          active.anchors.push({
            name,
            fma: row.fma_id,
            kind: row.fma_id === 'FMA3784' ? 'descending' : row.kind,
            point: atriumAnchor(row.fma_id, visible, normal, up) ?? anchor ??
              (band ? band[Math.floor(band.length / 2)] : contourAnchor(segments.length ? segments : hits, normal)),
          });
        }
        return cycle;
      }
      const valvePoints = new Map();
      for (const { row, surface, position } of moved.parts) {
        if (!surface) continue;
        const boxCenter = new THREE.Box3().setFromBufferAttribute(position).getCenter(new THREE.Vector3());
        const candidate = new THREE.Vector3(), point = new THREE.Vector3();
        let best = Infinity;
        for (const index of surface.geometry.index.array) {
          candidate.fromBufferAttribute(position, index);
          const distance = candidate.distanceToSquared(boxCenter);
          if (distance >= best) continue;
          best = distance;
          point.copy(candidate);
        }
        if (!Number.isFinite(best)) continue;
        if (row.kind === 'aortic') {
          active.anchors.push({ name: cuspLabels[row.fma_id], fma: row.fma_id, kind: row.kind, point });
        }
        if (!valvePoints.has(row.kind)) valvePoints.set(row.kind, []);
        valvePoints.get(row.kind).push(point);
      }
      for (const [kind, points] of valvePoints) active.anchors.push({ name: valveNames[kind], kind, point: points[0] });
      return cycle;
    },
    render(renderer) {
      if (!active) return false;
      const size = renderer.getSize(new THREE.Vector2());
      const aspect = size.x / size.y;
      const width = active.openedChamber ? .118 : aspect < 1 ? .148 : .165;
      const height = Math.max(active.openedChamber ? .133 : active.anatomy ? .175 : .188, width / aspect) * scale;
      camera.left = -height * aspect / 2;
      camera.right = -camera.left;
      camera.top = height / 2;
      camera.bottom = -camera.top;
      camera.near = .01;
      camera.far = 3;
      const focus = place(active.center.clone());
      camera.position.copy(focus).addScaledVector(active.normal, .6);
      if (active.anatomy) camera.position.addScaledVector(active.up, -.20);
      camera.up.copy(active.up);
      camera.lookAt(focus);
      key.position.copy(camera.position);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      if (active.mode === 'four') {
        ui.orientation.value = 'Spitze ↑ · Basis ↓ · R ← · L →';
      } else {
        const screenUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
        const horizontalLR = Math.abs(right.x) + Math.abs(screenUp.z) >=
          Math.abs(right.z) + Math.abs(screenUp.x);
        const horizontal = horizontalLR
          ? (right.x >= 0 ? 'R ← · L →' : 'L ← · R →')
          : (right.z >= 0 ? 'H ← · V →' : 'V ← · H →');
        const vertical = active.mode === 'long' ? (active.up.dot(state.apex.clone().sub(state.mitral)) > 0
          ? 'Spitze ↑ · Basis ↓' : 'Basis ↑ · Spitze ↓') : '';
        const bodyVertical = horizontalLR
          ? (screenUp.z >= 0 ? 'V ↑ · H ↓' : 'H ↑ · V ↓')
          : (screenUp.x >= 0 ? 'L ↑ · R ↓' : 'R ↑ · L ↓');
        ui.orientation.value = (vertical || bodyVertical) + ' · ' + horizontal;
      }
      const previousClipping = renderer.localClippingEnabled;
      renderer.localClippingEnabled = true;
      try {
        renderer.render(scene, camera);
      } finally {
        renderer.localClippingEnabled = previousClipping;
      }
      if (rendered !== active || !renderedSize?.equals(size)) {
        drawLabels(ui.labels, active.anchors.map(anchor => ({ ...anchor, point: place(anchor.point.clone()) })), camera, size.x, size.y, active.mode);
        rendered = active;
        renderedSize = size;
      }
      return true;
    },
    close() {
      ui.reset();
      geometry.dispose();
      texture.dispose();
      scene.traverse(node => node.material?.dispose());
      for (const { geometry, surface, seam } of moved.parts) {
        geometry.dispose();
        seam?.geometry.dispose();
        surface?.geometry.dispose();
      }
      for (const line of Object.values(ringLines)) line.geometry.dispose();
    },
  };
}
