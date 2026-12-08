import * as THREE from 'three';
import { createCavityScene } from './cardiac-cavity-scene.js';
import { cardiacFrame } from './vitalmodell.js';

const valveLabels = {
  pulmonary: 'Pulmonalklappe',
  coronary: 'Aortenklappe',
  right: 'Trikuspidalklappe',
  left: 'Mitralklappe',
};
const labelFor = name => Object.entries(valveLabels).find(([key]) => name.toLowerCase().includes(key))?.[1];

async function load(location, type) {
  const response = await fetch(new URL(location, import.meta.url));
  if (!response.ok) throw new Error('Herzinnenraum konnte nicht geladen werden.');
  return response[type]();
}

let sourcePromise, configPromise;
export function loadHeartConfig() {
  configPromise ??= load('./herz-klappen.json', 'json').catch(error => {
    configPromise = undefined;
    throw error;
  });
  return configPromise;
}

function loadSource() {
  sourcePromise ??= Promise.all([
    loadHeartConfig(),
    load('./netze/herz-klappen.bin', 'arrayBuffer'),
    load('./herz-blutraeume.json', 'text'),
  ]).catch(error => {
    sourcePromise = undefined;
    throw error;
  });
  return sourcePromise;
}

export async function nativeHeartDisplay(layer, rates, selection, panel) {
  const [config, buffer, json] = await loadSource();
  const cavity = await createCavityScene(json, layer);
  const leaflets = config.valves.map(row => {
    const index = new Uint32Array(buffer, row.indices[0], row.indices[1]);
    const rest = new Float32Array(buffer, row.positions[0], 3 * row.positions[1]);
    const normals = new Float32Array(buffer, row.normals[0], 3 * row.normals[1]);
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    const position = new THREE.BufferAttribute(rest.slice(), 3).setUsage(THREE.DynamicDrawUsage);
    const normal = new THREE.BufferAttribute(normals.slice(), 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', position);
    geometry.setAttribute('normal', normal);
    const material = new THREE.MeshStandardMaterial({ color: 0xece1cb, roughness: .93, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.userData.label = labelFor(row.name);
    layer.add(mesh);
    return {
      row, mesh, rest, normals, position, normal,
      pivot: new THREE.Vector3().fromArray(row.hinge),
      axis: new THREE.Vector3().fromArray(row.axis).normalize(),
    };
  });

  const bounds = new THREE.Box3().setFromObject(layer).union(cavity.bounds);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const plane = new THREE.Vector4();
  const rotation = new THREE.Quaternion();
  let lastCycle;

  function moveLeaflets(cycle) {
    const { origin, matrix, normal: normalMatrix } = cavity.projective;
    for (const { row, mesh, rest, normals, position, normal, pivot, axis } of leaflets) {
      const semilunar = row.class_ === 'SL';
      const open = semilunar ? cycle.sl : cycle.av;
      const left = row.name.toLowerCase().includes('left');
      const maximum = left ? 120 : 130;
      const volume = cycle.volumes[left ? 'LV' : 'RV'];
      const depletion = Math.max(0, (maximum - volume) / maximum);
      const descent = semilunar ? 0 : (config.apexY - row.center[1]) * .28 * depletion;
      rotation.setFromAxisAngle(axis, (open - row.referenceOpen) * row.angleRadians);
      for (let i = 0; i < position.count; i++) {
        p.fromArray(rest, 3 * i).sub(pivot).applyQuaternion(rotation).add(pivot).sub(origin.value);
        p.y += descent;
        n.fromArray(normals, 3 * i).applyQuaternion(rotation);
        plane.set(n.x, n.y, n.z, -n.dot(p)).applyMatrix4(normalMatrix.value);
        n.set(plane.x, plane.y, plane.z).normalize();
        p.applyMatrix4(matrix.value).add(origin.value);
        position.setXYZ(i, p.x, p.y, p.z);
        normal.setXYZ(i, n.x, n.y, n.z);
      }
      position.needsUpdate = normal.needsUpdate = true;
      mesh.material.color.set(open ? 0xe9a64a : 0xece1cb);
    }
  }

  return {
    targets: 4 + leaflets.length,
    bounds,
    update(frame) {
      const sample = cardiacFrame(rates, frame.heartRate, frame.heartPhase);
      const cycle = { ...sample, volumes: sample.teachingVolumes };
      const changed = !lastCycle || cycle.bpm !== lastCycle.bpm || cycle.phase !== lastCycle.phase;
      if (changed) {
        const volumes = cavity.update(cycle, true);
        moveLeaflets(cycle);
        panel.update(cycle, volumes);
        lastCycle = cycle;
      }
      cavity.showSurfaces(selection.value !== 'valves');
      for (const { mesh } of leaflets) mesh.visible = selection.value !== 'chambers';
      return heartCaption(cycle);
    },
    close() {
      cavity.dispose();
      for (const { mesh } of leaflets) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

export function heartCaption(cycle) {
  const t = cycle.phase * cycle.period;
  const { atrialStart, qrs, slOpen, slClose, avOpen } = cycle.events;
  const label = t < atrialStart || t >= avOpen ? 'Füllungsphase'
    : t < qrs ? 'Vorhofsystole' : t < slOpen ? 'Anspannungsphase'
      : t < slClose ? 'Austreibungsphase' : 'Entspannungsphase';
  return `${label} · Segelklappen ${cycle.av ? 'offen' : 'geschlossen'} · Taschenklappen ${cycle.sl ? 'offen' : 'geschlossen'}`;
}

export function schematicECG(cycle, phase) {
  const { period, events: { qrs, slClose, avOpen } } = cycle;
  const time = phase * period;
  const rateScale = Math.sqrt(period / (60 / 70));
  const pEnd = Math.min(.080 * rateScale, qrs * .65);
  const systole = slClose - qrs;
  const width = Math.min(.080 * rateScale, .5 * systole);
  const lobe = (start, end, amplitude) => time > start && time < end
    ? amplitude * Math.sin(Math.PI * (time - start) / (end - start)) ** 2 : 0;
  return lobe(0, pEnd, .12)
    + lobe(qrs, qrs + .20 * width, -.15)
    + lobe(qrs + .20 * width, qrs + .65 * width, 1)
    + lobe(qrs + .65 * width, qrs + width, -.25)
    + lobe(qrs + .65 * systole, avOpen, .30);
}

export function heartPanel(panel) {
  const waveform = panel.querySelector('#herz-ekg-kurve');
  const cursor = panel.querySelector('#herz-ekg-phase');
  const description = panel.querySelector('#herz-volumen-art');
  const source = panel.querySelector('#herz-quellen');
  const chambers = [...panel.querySelectorAll('[data-kammer]')].map(group => ({
    id: group.dataset.kammer,
    box: group.querySelector('rect'),
    label: group.querySelector('text'),
  }));
  const paths = [...panel.querySelectorAll('[data-klappengruppe]')].map(path => {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '3.5');
    dot.setAttribute('fill', path.getAttribute('stroke'));
    path.parentNode.after(dot);
    return { path, dot, kind: path.dataset.klappengruppe };
  });
  const maxima = { LA: 65, RA: 70, LV: 120, RV: 130 };
  let previousRate;
  return {
    element: panel,
    update(cycle, measured) {
      if (previousRate !== cycle.bpm) {
        const points = Array.from({ length: 241 }, (_, i) =>
          `${i * 310 / 240},${(32 * (.66 - .53 * schematicECG(cycle, i / 240))).toFixed(3)}`);
        waveform.setAttribute('points', points.join(' '));
        previousRate = cycle.bpm;
      }
      const x = 310 * cycle.phase;
      cursor.setAttribute('x1', x);
      cursor.setAttribute('x2', x);
      for (const { id, box, label } of chambers) {
        box.setAttribute('transform', `scale(${Math.cbrt(cycle.volumes[id] / maxima[id])})`);
        const text = `${id} ${Math.round((measured ?? cycle.volumes)[id])} ml`;
        if (label.textContent !== text) label.textContent = text;
      }
      for (const { path, dot, kind } of paths) {
        const open = Boolean(cycle[kind]);
        path.setAttribute('opacity', open ? '1' : '.18');
        path.setAttribute('stroke-dasharray', open ? 'none' : '2 4');
        dot.setAttribute('visibility', open ? 'visible' : 'hidden');
        if (open) {
          const fraction = kind === 'av' ? (cycle.volumes.LV - 48) / 72 : (120 - cycle.volumes.LV) / 72;
          const point = path.getPointAtLength(Math.min(1, Math.max(0, fraction)) * path.getTotalLength());
          dot.setAttribute('cx', point.x);
          dot.setAttribute('cy', point.y);
        }
      }
      source.hidden = !measured;
      const text = measured
        ? 'Modellvolumina der Bluträume · AV-Messebene in Gelb. EF LV 60 %, RV 55 %. RV auf gleiches Schlagvolumen kalibriert. Originalphase unbekannt.'
        : 'Schematischer Blutweg und Lehrvolumina.';
      if (description.textContent !== text) description.textContent = text;
    },
  };
}
