import * as THREE from 'three';
import {avatarBodyField} from '../avatar-profile.js';

export const featureCut = `
  uniform float avatarFeature;
  bool avatarCut(vec3 p) {
    return (avatarFeature == 1. && p.x < -.193 && p.y < 1.065 && p.y > .60)
      || (avatarFeature == 2. && p.x < -.027 && p.y < .38);
  }
`;

export function featureCode(profile) {
  return {forearm: 1, prosthesis: 2, vitiligo: 3}[profile?.feature] ?? 0;
}

const active = new WeakMap();

export function avatarAccessory(root, profile) {
  const previous = active.get(root);
  if (previous) {
    previous.removeFromParent();
    previous.traverse(mesh => mesh.geometry?.dispose());
    for (const material of previous.userData.materials) material.dispose();
    active.delete(root);
  }
  if (!profile?.hearingAid && !['wheelchair', 'cane', 'forearm', 'prosthesis'].includes(profile?.feature)) return null;
  const group = new THREE.Group();
  const materials = new Map();
  group.userData.materials = materials.values();
  const material = color => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({color, roughness: .78}));
    return materials.get(color);
  };
  const field = avatarBodyField(profile);
  const vector = values => new THREE.Vector3(...values);
  function mesh(geometry, center, color) {
    const item = new THREE.Mesh(geometry, material(color));
    item.position.copy(vector(center));
    group.add(item);
    return item;
  }
  function rod(a, b, radius, color) {
    const delta = vector(b).sub(vector(a));
    const center = vector(a).addScaledVector(delta, .5);
    const item = mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 16),
      center.toArray(), color);
    item.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  }
  function box(center, dimensions, color) {
    return mesh(new THREE.BoxGeometry(...dimensions), center, color);
  }

  if (profile.hearingAid) {
    const behindEar = mesh(new THREE.SphereGeometry(1, 16, 12),
      field(.088, 1.577, -.021), '#7d6960');
    behindEar.scale.set(.0065, .012, .008);
    const tube = new THREE.CatmullRomCurve3([
      [.088,1.582,-.020], [.092,1.596,-.010], [.090,1.590,.004], [.080,1.577,.006],
    ].map(point => vector(field(...point))));
    mesh(new THREE.TubeGeometry(tube, 16, .0016, 8), [0,0,0], '#cdb6a3');
  }
  if (profile.feature === 'forearm') {
    const end = mesh(new THREE.SphereGeometry(1, 24, 16), field(-.227, 1.066, .022), '#bb876c');
    end.scale.set(.031, .024, .031);
  }
  if (profile.feature === 'prosthesis') {
    const joint = field(-.119, .39, .012);
    const ankle = field(-.134, .082, .016);
    rod(joint, ankle, .015, '#454950');
    const socket = mesh(new THREE.CylinderGeometry(.053, .030, .104, 24),
      field(-.122, .342, .015), '#36373a');
    socket.rotation.z = -.045;
    const foot = mesh(new THREE.SphereGeometry(1, 24, 12), [ankle[0], .044, ankle[2] + .043], '#31363a');
    foot.scale.set(.046, .039, .095);
  }
  if (profile.feature === 'cane') {
    const handle = field(-.282, .87, .105);
    const tip = [handle[0] + .23, .017, handle[2] + .27];
    const along = t => handle.map((value, i) => value * (1 - t) + tip[i] * t);
    rod(handle, along(.15), .012, '#303238');
    rod(along(.15), along(.82), .0065, '#eeeae3');
    rod(along(.82), tip, .0065, '#b72c31');
  }
  if (profile.feature === 'wheelchair') {
    const frame = '#4f565a', fabric = '#282d31';
    box([0, .409, .13], [.43, .037, .45], fabric);
    box([0, .61, -.123], [.43, .37, .027], fabric);
    for (const side of [-1, 1]) {
      const x = side * .255;
      const wheel = mesh(new THREE.TorusGeometry(.275, .017, 12, 72), [x, .292, -.015], '#262a2c');
      wheel.rotation.y = Math.PI / 2;
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        rod([x, .292, -.015], [x, .292 + .266 * Math.cos(angle), -.015 + .266 * Math.sin(angle)],
          .0023, '#92979a');
      }
      rod([x * .80, .43, -.123], [x * .80, .76, -.123], .012, frame);
      rod([x * .80, .43, -.09], [x * .80, .14, .43], .013, frame);
      rod([x * .88, .61, -.10], [x * .88, .61, .22], .019, fabric);
      rod([x * .82, .18, .38], [x * .82, .064, .38], .010, frame);
      const caster = mesh(new THREE.CylinderGeometry(.058, .058, .027, 24),
        [x * .82, .058, .38], '#262a2c');
      caster.rotation.z = Math.PI / 2;
      box([x * .43, .104, .418], [.17, .018, .19], frame);
    }
  }
  root.add(group);
  active.set(root, group);
  return group;
}
