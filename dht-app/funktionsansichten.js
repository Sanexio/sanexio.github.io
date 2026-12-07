import * as THREE from 'three';
import { cardiacFrame } from './vitalmodell.js';

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const valveNames = {
  aortic: 'Aortenklappe',
  pulmonary: 'Pulmonalklappe',
  mitral: 'Mitralklappe',
  tricuspid: 'Trikuspidalklappe',
};

export function heartDisplay(layer, rates, selection) {
  const chambers = [], valves = [];
  layer.updateWorldMatrix(true, true);
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    const name = mesh.name.toLowerCase();
    const valve = Object.keys(valveNames).find(key => name.endsWith('_' + key + '_valve'));
    const chamber = ['left_cardiac_atrium', 'right_cardiac_atrium', 'left_ventricle', 'right_ventricle']
      .findIndex(key => name.endsWith(key));
    mesh.visible = chamber >= 0 || Boolean(valve);
    if (!mesh.visible) return;
    const original = mesh.material;
    mesh.material = original.clone();
    if (chamber >= 0) {
      mesh.material.color.set(chamber % 2 === 0 ? 0xb95755 : 0x746eaa);
      chambers.push({ mesh, original, chamber, rest: mesh.position.clone(), scale: mesh.scale.clone(),
        center: mesh.parent.worldToLocal(new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())) });
    }
    if (valve) {
      const isAtrial = ['mitral', 'tricuspid'].includes(valve);
      valves.push({ mesh, original, isAtrial });
      mesh.userData.label = valveNames[valve];
    }
  });
  const reference = cardiacFrame(rates, 60, 0).volumes;
  return {
    targets: chambers.length + valves.length,
    update(frame) {
      const cycle = cardiacFrame(rates, frame.heartRate, frame.heartPhase);
      for (const { mesh, chamber, rest, scale, center } of chambers) {
        mesh.visible = selection.value !== 'valves';
        const factor = clamp(Math.cbrt(cycle.volumes[chamber] / reference[chamber]), .94, 1.06);
        mesh.scale.copy(scale).multiplyScalar(factor);
        mesh.position.copy(rest).sub(center).multiplyScalar(factor).add(center);
      }
      for (const { mesh, isAtrial } of valves) {
        mesh.visible = selection.value !== 'chambers';
        const open = isAtrial ? cycle.atrialOpen : cycle.semilunarOpen;
        mesh.material.color.set(open ? 0xe9a64a : 0xece1cb);
        mesh.material.emissive.set(open ? 0xb86a1a : 0x4e3430);
        mesh.material.emissiveIntensity = open ? .65 : .16;
      }
      return cycle.label + ' · Segelklappen ' + (cycle.atrialOpen ? 'offen' : 'geschlossen') +
        ' · Taschenklappen ' + (cycle.semilunarOpen ? 'offen' : 'geschlossen');
    },
    close() {
      for (const item of [...chambers, ...valves]) {
        item.mesh.material.dispose();
        item.mesh.material = item.original;
        if (item.rest) {
          item.mesh.position.copy(item.rest);
          item.mesh.scale.copy(item.scale);
        }
      }
      layer.traverse(mesh => { if (mesh.isMesh) mesh.visible = true; });
    },
  };
}

function centers(mesh, step = .006) {
  mesh.updateWorldMatrix(true, false);
  const position = mesh.geometry.attributes.position;
  const point = new THREE.Vector3();
  const bounds = new THREE.Box3().setFromObject(mesh);
  const buckets = new Map();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    const key = Math.floor((point.y - bounds.min.y) / step);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(point.toArray());
  }
  const median = (rows, axis) => {
    const values = rows.map(row => row[axis]).sort((a, b) => a - b);
    return (values[(values.length - 1) >> 1] + values[values.length >> 1]) / 2;
  };
  const chain = [];
  let previous;
  let component = [];
  const append = () => { if (component.length > chain.length) chain.splice(0, chain.length, ...component); };
  for (const [key, rows] of [...buckets].sort(([a], [b]) => a - b)) {
    if (rows.length < 2) continue;
    const current = new THREE.Vector3(...[0, 1, 2].map(axis => median(rows, axis)));
    if (previous && (key > previous.key + 1 || previous.point.distanceTo(current) > step * 2.5)) {
      append();
      component = [];
    }
    component.push(current);
    previous = { key, point: current };
  }
  append();
  return chain;
}

export function tracerDisplay(layer, scene, kind) {
  let target;
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    const found = kind === 'nerve' ? mesh.userData.id === 'nerven/femoralis-r' : mesh.userData.id === 'female:node:793';
    if (found) target = mesh;
  });
  if (!target) throw new Error('Zugeordnetes Originalnetz fehlt');
  const points = centers(target);
  if (points.length < 3) throw new Error('Zu kurzer belegter Abschnitt');
  if (kind === 'nerve') points.reverse();
  const path = new THREE.CurvePath();
  for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(points[i - 1], points[i]));
  const radius = kind === 'nerve' ? .007 : .004;
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8),
    new THREE.MeshBasicMaterial({ color: kind === 'nerve' ? 0xf6a304 : 0x863eaa, depthTest: false }));
  pulse.renderOrder = 20;
  scene.add(pulse);
  const original = target.material;
  target.material = original.clone();
  target.material.emissive.set(0x516544);
  target.material.emissiveIntensity = .55;
  return {
    targets: 1,
    bounds: new THREE.Box3().setFromObject(target),
    update(frame) {
      const time = kind === 'nerve' ? frame.seconds : frame.flowTime;
      const speed = kind === 'nerve' ? .02 : .1;
      const t = time * speed / path.getLength() % 1;
      pulse.position.copy(path.getPoint(t));
      return kind === 'nerve'
        ? 'N. femoralis rechts · schematische Teilbahn · Zeitlupe'
        : 'Insulin · schematische Passage auf einem Abschnitt der Leberpfortader';
    },
    close() {
      pulse.removeFromParent();
      pulse.geometry.dispose();
      pulse.material.dispose();
      target.material.dispose();
      target.material = original;
    },
  };
}
