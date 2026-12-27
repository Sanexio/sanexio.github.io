import { pulmonaryArteryColor, pulmonaryVeinColor } from './herz-gefaessfarben.js';
import * as THREE from 'three';
import { cardiacFrame } from './vitalmodell.js';

export const heartID = 'org1/heart.glb';
const vessels = [
  ['artery', '131 133 3 34 140', 0x9e2925],
  ['vein', '64 78 108 41', 0x454577],
  ['aorta', '17 12 31 100 94', 0xa65549],
  ['pulmonary', '124 26 97 134', pulmonaryArteryColor],
  ['cava', '156 80 129', 0x4a466f],
  ['pulmonaryVein', '96 102 132 139 107', pulmonaryVeinColor],
];
const vesselByID = new Map(vessels.flatMap(([kind, ids, color]) =>
  ids.split(' ').map(id => ['gefaesse/' + id, { kind, color }])));
const clamp = THREE.MathUtils.clamp;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function heartMotion(cycle) {
  const { atrialStart, qrs, slOpen, slClose, avOpen } = cycle.events;
  const t = cycle.phase * cycle.period;
  const rapidFillingEnd = avOpen + .32 * (cycle.period - avOpen);
  return {
    atrial: t > atrialStart && t < qrs ? Math.sin(Math.PI * (t - atrialStart) / (qrs - atrialStart)) ** 2 : 0,
    ventricular: smooth(slOpen, slClose, t) * (1 - smooth(avOpen, rapidFillingEnd, t)),
  };
}

function centroid(points) {
  return points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(points.length);
}

export function createHeartField(position, config) {
  // Filmrichtung in glTF-Körperkoordinaten (X links, Y oben, Z vorn).
  const direction = new THREE.Vector3(.55, -.76, .35).normalize();
  const points = Array.from({ length: position.count },
    (_, i) => new THREE.Vector3().fromBufferAttribute(position, i));
  const ordered = points.map(p => ({ p, depth: p.dot(direction) })).sort((a, b) => a.depth - b.depth);
  const apex = ordered.at(-1).p.clone();
  const base = centroid(ordered.slice(0, Math.ceil(points.length / 5)).map(row => row.p));
  const axis = base.clone().sub(apex);
  const length = axis.length();
  axis.normalize();
  const longitudinal = p => (p.dot(axis) - apex.dot(axis)) / length;
  const valveLevel = longitudinal(centroid(config.valves.map(row => new THREE.Vector3().fromArray(row.hinge))));
  const atrialCenter = centroid(points.filter(p => longitudinal(p) > .78));

  function prepare(p, kind = 'heart', distance = 0) {
    const s = longitudinal(p);
    const foot = apex.clone().addScaledVector(axis, s * length);
    const radial = p.clone().sub(foot);
    const ventricular = 1 - smooth(valveLevel - .12, valveLevel + .08, s);
    const root = ['heart', 'artery', 'vein'].includes(kind) ? 1 : 1 - smooth(.012, .05, distance);
    const narrowing = .20 * ventricular * (.45 + .55 * clamp(s / .3, 0, 1));
    const twist = THREE.MathUtils.degToRad(-10) * ventricular * clamp(1 - s / valveLevel, 0, 1);
    const descent = .012 * (s < valveLevel ? clamp(s / valveLevel, 0, 1) : clamp(1 - (s - valveLevel) / .75, 0, 1));
    const atrial = ['heart', 'vein', 'cava', 'pulmonaryVein'].includes(kind)
      ? .10 * smooth(valveLevel - .02, valveLevel + .14, s) * Math.exp(-p.distanceToSquared(atrialCenter) / .055 ** 2)
      : 0;
    return { p, foot, radial, tangent: axis.clone().cross(radial), root, narrowing, twist, descent, atrial };
  }

  function deform(vertex, frame, target) {
    const { p, foot, radial, tangent, root, narrowing, twist, descent, atrial } = vertex;
    const { ventricular, atrial: atrialPhase } = frame;
    const angle = ventricular * twist;
    const radius = 1 - ventricular * narrowing;
    return target.copy(foot)
      .addScaledVector(radial, radius * Math.cos(angle))
      .addScaledVector(tangent, radius * Math.sin(angle))
      .addScaledVector(axis, -ventricular * descent)
      .lerp(p, 1 - root)
      .lerp(atrialCenter, atrial * atrialPhase * root);
  }

  return { apex, axis, points, prepare, deform };
}

export function beatingHeart(layer, organs, vascular, config) {
  const group = new THREE.Group();
  group.name = 'Schlagendes Herz';
  const inverse = layer.matrixWorld.clone().invert();
  const sources = [];
  organs.traverse(mesh => { if (mesh.isMesh && mesh.userData.id === heartID) sources.push(mesh); });
  vascular.traverse(mesh => { if (mesh.isMesh && vesselByID.has(mesh.userData.id)) sources.push(mesh); });
  const targets = sources.map(source => {
    const vessel = vesselByID.get(source.userData.id);
    const geometry = source.geometry.clone();
    const transform = source.matrixWorld.clone();
    if (!vessel && organs.parent) transform.premultiply(inverse);
    geometry.applyMatrix4(transform);
    const material = new THREE.MeshStandardMaterial({ color: vessel?.color ?? 0x934740, roughness: .8 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = { ...source.userData, nonSelectable: true };
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, vessel, position: geometry.attributes.position.setUsage(THREE.DynamicDrawUsage) };
  });
  const wall = targets.find(target => !target.vessel);
  if (!wall) throw new Error('Das belegte Herzwandnetz fehlt.');
  const field = createHeartField(wall.position, config);
  const bounds = new THREE.Box3().setFromBufferAttribute(wall.position);
  const p = new THREE.Vector3();
  for (const target of targets) {
    const { position, vessel } = target;
    target.vertices = Array.from({ length: position.count }, (_, i) => {
      const point = new THREE.Vector3().fromBufferAttribute(position, i);
      let distance = 0;
      if (vessel && !['artery', 'vein'].includes(vessel.kind)) {
        let squared = .05 ** 2;
        for (const vertex of field.points) squared = Math.min(squared, vertex.distanceToSquared(point));
        distance = Math.sqrt(squared);
      }
      return field.prepare(point, vessel?.kind, distance);
    });
  }
  layer.add(group);
  return {
    group, wall: wall.mesh, vessels: targets.filter(target => target.vessel).map(target => target.mesh), bounds, field,
    update(motion) {
      for (const { mesh, position, vertices } of targets) {
        for (let i = 0; i < vertices.length; i++) {
          field.deform(vertices[i], motion, p);
          position.setXYZ(i, p.x, p.y, p.z);
        }
        position.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
    },
    close() {
      group.removeFromParent();
      for (const { mesh } of targets) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

export function organHeartbeat(panel, sources) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const button = panel.querySelector('button');
  const rate = panel.querySelector('input');
  const output = panel.querySelector('output');
  let active, generation = 0, previous, phase = 0, paused = reduced.matches;
  function label() {
    button.textContent = paused || reduced.matches ? 'Abspielen' : 'Pausieren';
    previous = undefined;
    if (reduced.matches) phase = 0;
    button.disabled = reduced.matches;
  }
  button.addEventListener('click', () => { paused = !paused; previous = undefined; label(); });
  rate.addEventListener('input', () => { output.value = rate.value + ' / min'; });
  reduced.addEventListener('change', label);
  label();
  return {
    async select(group, mesh) {
      const request = ++generation;
      active?.beat.close();
      if (active) active.mesh.visible = true;
      active = undefined;
      panel.hidden = true;
      if (!mesh) return;
      const { vascular, config, rates } = await sources();
      if (request !== generation) return;
      group.updateWorldMatrix(true, true);
      vascular.updateWorldMatrix(true, true);
      const beat = beatingHeart(group, group, vascular, config);
      mesh.visible = false;
      active = { beat, mesh, rates };
      panel.hidden = false;
      previous = undefined;
      phase = 0;
    },
    tick(now) {
      if (!active) return;
      if (!paused && !reduced.matches && previous !== undefined && !document.hidden) {
        phase = (phase + Math.min(.1, (now - previous) / 1000) * Number(rate.value) / 60) % 1;
      }
      previous = now;
      if (active.phase === phase && active.bpm === rate.value) return;
      active.phase = phase;
      active.bpm = rate.value;
      active.beat.update(heartMotion(cardiacFrame(active.rates, Number(rate.value), phase)));
    },
  };
}
