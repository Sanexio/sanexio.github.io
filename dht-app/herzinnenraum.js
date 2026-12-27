import * as THREE from 'three';
import { createCavityScene } from './cardiac-cavity-scene.js';
import { createHeartSection, loadHeartInterior, heartSectionRegistration } from './herz-schnitt.js';
import { heartMotion } from './herz-schlag.js';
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
  if (!selection.querySelector('[value="outer"]')) selection.prepend(new Option('Schlagendes Herz', 'outer'));
  selection.value = 'outer';
  const [config, buffer, json] = await loadSource();
  const cavityLayer = new THREE.Group();
  layer.add(cavityLayer);
  let cavity;
  try {
    cavity = await createCavityScene(json, cavityLayer);
  } catch (error) {
    cavityLayer.removeFromParent();
    throw error;
  }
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
      row, mesh, rest, position,
      pivot: new THREE.Vector3().fromArray(row.hinge),
      axis: new THREE.Vector3().fromArray(row.axis).normalize(),
    };
  });

  const bounds = cavity.bounds.clone().union(new THREE.Box3().setFromObject(layer));
  const { beat, sectionPanel, body, femaleBounds } = await panel.mountHeart(layer, config);
  const registration = femaleBounds && heartSectionRegistration(beat.bounds, femaleBounds);
  bounds.union(beat.bounds);
  if (registration) {
    for (const object of [cavityLayer, beat.group, ...leaflets.map(({ mesh }) => mesh)]) {
      object.scale.setScalar(registration.scale);
      object.position.copy(registration.shift);
    }
    bounds.min.multiplyScalar(registration.scale).add(registration.shift);
    bounds.max.multiplyScalar(registration.scale).add(registration.shift);
  }
  let section;
  let closed = false;
  loadHeartInterior(config).then(interior => {
    if (!closed) section = createHeartSection(sectionPanel, beat, interior, body, layer, registration);
  }).catch(error => console.error(error));
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const leaflet of leaflets) {
    const { row, pivot, axis, rest, position } = leaflet;
    leaflet.poses = [0, 1].map(open => {
      rotation.setFromAxisAngle(axis, (open - row.referenceOpen) * row.angleRadians);
      return Array.from({ length: position.count }, (_, i) => {
        p.fromArray(rest, 3 * i).sub(pivot).applyQuaternion(rotation).add(pivot);
        return beat.field.prepare(p);
      });
    });
  }
  let lastCycle;

  function moveLeaflets(cycle, motion) {
    for (const { row, mesh, position, poses } of leaflets) {
      const open = row.class_ === 'SL' ? cycle.sl : cycle.av;
      for (let i = 0; i < position.count; i++) {
        beat.field.deform(poses[Number(open)][i], motion, q);
        position.setXYZ(i, q.x, q.y, q.z);
      }
      position.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      mesh.material.color.set(open ? 0xe9a64a : 0xece1cb);
    }
  }

  return {
    targets: 4 + leaflets.length,
    bounds,
    renderSection: renderer => section?.render(renderer),
    update(frame) {
      const sample = cardiacFrame(rates, frame.heartRate, reduced.matches ? 0 : frame.heartPhase);
      const cut = section?.update(sample.bpm);
      const synchronized = cut
        ? cardiacFrame(rates, sample.bpm, cut.phase)
        : sample;
      const cycle = { ...synchronized, ...cut, volumes: synchronized.teachingVolumes };
      const changed = !lastCycle || cycle.bpm !== lastCycle.bpm || cycle.phase !== lastCycle.phase;
      if (changed) {
        const volumes = cavity.update(cycle, true);
        const motion = heartMotion(cycle);
        beat.update(motion);
        moveLeaflets(cycle, motion);
        panel.update(cycle, volumes);
        lastCycle = cycle;
      }
      beat.group.visible = selection.value === 'outer';
      cavity.showSurfaces(['all', 'chambers'].includes(selection.value));
      for (const { mesh } of leaflets) mesh.visible = ['all', 'valves'].includes(selection.value);
      return heartCaption(cycle);
    },
    close() {
      closed = true;
      section?.close();
      beat.close();
      cavity.dispose();
      cavityLayer.removeFromParent();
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
        ? 'Modellvolumina der Bluträume · AV-Messebene in Gelb. EF LV 60 %, RV 55 %. RV auf gleiches Schlagvolumen kalibriert. Originalphase unbekannt. Wandbewegung als Lehrmodell. Vorhofbewegung schematisch.'
        : 'Schematischer Blutweg und Lehrvolumina.';
      if (description.textContent !== text) description.textContent = text;
    },
  };
}
