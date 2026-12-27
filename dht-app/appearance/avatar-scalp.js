import * as THREE from 'three';
import {pigment} from '../avatar-surface.js';

const shells = new WeakMap();

// Signed height relative to the hairline, in undeformed atlas coordinates.
function scalpHeight(x, y, z, style, fit) {
  const angle = Math.atan2(x, z - .026);
  const front = Math.max(0, Math.cos(angle));
  const rear = Math.max(0, -Math.cos(angle));
  const ear = THREE.MathUtils.smoothstep(Math.abs(x), .072, .086)
    * (1 - THREE.MathUtils.smoothstep(Math.abs(z - .039), .030, .055));
  const nape = 1.626 - .110 * rear - .031 * Math.sin(Math.PI * rear);
  const temple = Math.exp(-(((Math.abs(angle) - 1.02) / .24) ** 2));
  const belowTemple = fit?.sideHair === 'strands' ? .054 : fit?.sideHair === 'sideburns' ? .032 : 0;
  const contour = {
    side: .011 * Math.sin(2 * angle + .45) * front,
    center: .008 * Math.exp(-((angle / .21) ** 2)),
    receding: .016 * temple,
    fringe: -.022 * front ** 4,
  }[fit?.hairline] ?? 0;
  const line = style === 'receding' ? THREE.MathUtils.lerp(1.59, 1.76, front)
    : THREE.MathUtils.lerp(nape, 1.653, front ** 2);
  const auricle = Math.max(.075 - Math.abs(x), 1.526 - y, y - 1.622, Math.abs(z + .007) - .055);
  const established = y - line - .025 * ear;
  const edge = Math.max(established, established - contour + belowTemple * temple);
  // A small overlap bridges the two clipped band edges in the coarse atlas
  // triangles. The auricle cut remains independent of that overlap.
  return style === 'receding' ? Math.min(edge + .006, 1.661 - y, auricle)
    : Math.min(edge, auricle);
}

export function removeAvatarScalp(mesh) {
  const shell = shells.get(mesh);
  if (!shell) return;
  shell.removeFromParent();
  shell.geometry.dispose();
  shell.material.dispose();
  shells.delete(mesh);
}

export function addAvatarScalp(mesh, profile) {
  if (!profile.density || profile.hair === 'bald' || profile.hair === 'hijab') return;
  const {geometry} = mesh;
  const base = geometry.attributes.avatarBase;
  const positions = geometry.attributes.position;
  if (!base || !geometry.attributes.normal || mesh.userData.garment) return;
  const key = mesh.material.customProgramCacheKey();
  if (!mesh.userData.avatarSkin && !mesh.userData.avatarScalp &&
      !(key.includes(':avatar-shell/') && key.endsWith(':false'))) return;
  const index = geometry.getIndex();
  const sampled = new Map();
  const faces = [], normals = [];
  const offset = profile.hair === 'crop' || profile.hair === 'receding' ? .0025 : .002;
  function sample(i) {
    if (sampled.has(i)) return sampled.get(i);
    const y = base.getY(i);
    if (y < 1.48) return {distance: y - 1.56, i};
    const vertex = {distance: scalpHeight(base.getX(i), y, base.getZ(i), profile.hair, profile.hairFit?.style === profile.hair ? profile.hairFit : undefined), i};
    sampled.set(i, vertex);
    return vertex;
  }
  function point(i) {
    return new THREE.Vector3().fromBufferAttribute(positions, i);
  }
  function emit(position, direction, distance) {
    const thickness = THREE.MathUtils.lerp(.00028, offset,
      THREE.MathUtils.smoothstep(distance, 0, .011));
    faces.push(...position.addScaledVector(direction, thickness));
    normals.push(...direction);
  }
  function poly(triangle) {
    const vertices = [];
    for (let i = 0; i < 3; i++) {
      const a = triangle[i], b = triangle[(i + 1) % 3];
      const aNormal = new THREE.Vector3().fromBufferAttribute(geometry.attributes.normal, a.i).normalize();
      if (a.distance >= 0) vertices.push([point(a.i), aNormal.clone(), a.distance]);
      if ((a.distance >= 0) !== (b.distance >= 0)) {
        const fraction = a.distance / (a.distance - b.distance);
        const bNormal = new THREE.Vector3().fromBufferAttribute(geometry.attributes.normal, b.i).normalize();
        vertices.push([point(a.i).lerp(point(b.i), fraction),
          aNormal.lerp(bNormal, fraction).normalize(), 0]);
      }
    }
    return vertices;
  }
  const count = index?.count ?? positions.count;
  for (let i = 0; i < count; i += 3) {
    const a = index ? index.getX(i) : i;
    const b = index ? index.getX(i + 1) : i + 1;
    const c = index ? index.getX(i + 2) : i + 2;
    if (Math.max(base.getY(a), base.getY(b), base.getY(c)) < 1.48) continue;
    const triangle = [sample(a), sample(b), sample(c)];
    if (triangle.every(vertex => vertex.distance < 0)) continue;
    const outer = poly(triangle);
    for (let j = 1; j + 1 < outer.length; j++) {
      for (const [position, direction, distance] of [outer[0], outer[j], outer[j + 1]]) {
        emit(position.clone(), direction, distance);
      }
    }
  }
  if (!faces.length) return;
  const scalp = new THREE.BufferGeometry();
  scalp.setAttribute('position', new THREE.Float32BufferAttribute(faces, 3));
  scalp.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  const color = profile.hair === 'turban'
    ? new THREE.Color(profile.headwear ?? '#686a6b')
    : pigment(profile, 'hair', new THREE.Color('#493729'));
  const material = new THREE.MeshStandardMaterial({color, roughness: .88, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
  if (['crop', 'receding'].includes(profile.hair)) {
    material.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 scalpPoint;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nscalpPoint = position;');
      shader.fragmentShader = 'varying vec3 scalpPoint;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>', `
        #include <color_fragment>
        float wave = sin(1380.*scalpPoint.x + 820.*scalpPoint.z + 2.1*sin(700.*scalpPoint.y));
        float tuft = sin(820.*scalpPoint.y + 170.*scalpPoint.z) * wave;
        diffuseColor.rgb *= 1. + .11*wave + .07*tuft;
        `);
    };
  }
  const shell = new THREE.Mesh(scalp, material);
  shell.userData.avatarHairBody = true;
  mesh.add(shell);
  shells.set(mesh, shell);
}
