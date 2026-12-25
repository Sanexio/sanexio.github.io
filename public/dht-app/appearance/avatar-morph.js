import * as THREE from 'three';
import {avatarBodyField} from '../avatar-profile.js';

// Keep the source geometry for the stock views and for skin/head updates.
const sources = new WeakMap();

export function restoreAvatarGeometry(mesh) {
  const source = sources.get(mesh);
  if (!source) return;
  mesh.geometry.dispose();
  mesh.geometry = source;
  sources.delete(mesh);
}

export function morphAvatarGeometry(groups, root, profile) {
  const field = avatarBodyField(profile);
  const visited = new Set();
  root.updateWorldMatrix(true, true);
  const inverseRoot = root.matrixWorld.clone().invert();
  for (const group of groups) group?.traverse(mesh => {
    if (!mesh.isMesh || visited.has(mesh)) return;
    visited.add(mesh);
    const source = mesh.geometry;
    const geometry = source.clone();
    const toAtlas = inverseRoot.clone().multiply(mesh.matrixWorld);
    const toMesh = toAtlas.clone().invert();
    const positions = geometry.attributes.position;
    const point = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(toAtlas);
      point.fromArray(field(point.x, point.y, point.z)).applyMatrix4(toMesh);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    sources.set(mesh, source);
    mesh.geometry = geometry;
  });
}
