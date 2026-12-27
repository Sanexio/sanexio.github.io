import * as THREE from 'three';
import {avatarBodyField} from '../avatar-profile.js';
import {applyIris} from '../avatar-surface.js';
import {smoothHairHem} from './avatar-hair.js';
import {addAvatarScalp, removeAvatarScalp} from './avatar-scalp.js';

// Keep the source geometry for the stock views and for skin/head updates.
const sources = new WeakMap();
const hairVisibility = new WeakMap();
const pupils = new WeakMap();

function addPupil(mesh, source, toAtlas, toMesh, field) {
  const box = source.boundingBox;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const geometry = new THREE.CircleGeometry(1, 24);
  geometry.scale(.21 * size.x, .21 * size.y, 1);
  geometry.translate(center.x, center.y, box.max.z + .00008);
  const position = geometry.attributes.position;
  geometry.setAttribute('avatarEyeBase', position.clone());
  const point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(toAtlas);
    point.fromArray(field(point.x, point.y, point.z)).applyMatrix4(toMesh);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  const pupil = new THREE.Mesh(geometry, mesh.material);
  mesh.add(pupil);
  pupils.set(mesh, pupil);
}

export function restoreAvatarGeometry(mesh) {
  removeAvatarScalp(mesh);
  const pupil = pupils.get(mesh);
  if (pupil) {
    pupil.removeFromParent();
    pupil.geometry.dispose();
    pupils.delete(mesh);
  }
  if (hairVisibility.has(mesh)) {
    mesh.visible = hairVisibility.get(mesh);
    hairVisibility.delete(mesh);
  }
  if (mesh.userData.sideBraid) mesh.visible = false;
  const source = sources.get(mesh);
  if (!source) return;
  mesh.geometry.dispose();
  mesh.geometry = source;
  sources.delete(mesh);
}

export function morphAvatarGeometry(groups, root, profile) {
  const visited = new Set();
  root.updateWorldMatrix(true, true);
  const inverseRoot = root.matrixWorld.clone().invert();
  const bounds = new THREE.Box3();
  const fit = profile.hairFit?.style === profile.hair ? profile.hairFit : undefined;
  const volume = Number.isFinite(fit?.volume) ? THREE.MathUtils.clamp(fit.volume, -.2, .2) : 0;
  const sweep = Number.isFinite(fit?.sweep) ? THREE.MathUtils.clamp(fit.sweep, -.02, .02) : 0;
  const loft = Number.isFinite(fit?.loft) ? THREE.MathUtils.clamp(fit.loft, -.035, .02) : 0;
  const line = Number.isFinite(fit?.line) ? THREE.MathUtils.clamp(fit.line, -.025, .025) : 0;
  const compact = Number.isFinite(fit?.compact) ? THREE.MathUtils.clamp(fit.compact, 0, 1) : 0;
  const arctic = profile.referenceFile === 'erwachsen-arktis-w.webp' && profile.hair === 'short';
  const caribbean = profile.referenceFile === 'erwachsen-karibik-m.webp' && profile.hair === 'braids';
  let crown = 1.66;
  for (const group of groups) group?.traverse(mesh => {
    if (mesh.userData.sideBraid) mesh.visible = Boolean(fit?.sideBraid && profile.density > 0);
    if ((mesh.userData.hairKnot || mesh.userData.freeBraid) && fit?.sideBraid) {
      hairVisibility.set(mesh, mesh.visible);
      mesh.visible = false;
    }
    if (!mesh.isMesh || !mesh.visible || mesh.userData.garment) return;
    mesh.geometry.computeBoundingBox();
    bounds.copy(mesh.geometry.boundingBox)
      .applyMatrix4(inverseRoot.clone().multiply(mesh.matrixWorld));
    let top = bounds.max.y;
    if (loft && (mesh.userData.stockShort || mesh.userData.shapedHair)) top += loft;
    if (compact && (mesh.userData.stockShort || mesh.userData.shapedHair)) top -= .018 * compact;
    if (mesh.userData.hairKnot && fit?.lowKnot) top -= .159;
    if (mesh.userData.shapedHair && fit?.shortBraids) {
      top -= .030 * THREE.MathUtils.smoothstep(top, 1.634, 1.718);
    }
    if (top < 1.90) crown = Math.max(crown, top);
  });
  const field = avatarBodyField(profile, crown);
  root.userData.avatarCrown = crown;
  for (const group of groups) group?.traverse(mesh => {
    if (!mesh.isMesh || (mesh.userData.sideBraid && !mesh.visible) || visited.has(mesh)) return;
    visited.add(mesh);
    const source = mesh.geometry;
    const iris = mesh.userData.avatarIris && mesh.material === mesh.userData.avatarIris;
    if (iris) {
      // The anatomical iris has its own mesh. Give it the same pupil and
      // catchlight as the atlas eyes whose sclera and iris share one mesh.
      applyIris(mesh, mesh.material.color, true);
      mesh.material.metalness = 0;
    }
    const geometry = source.clone();
    const toAtlas = inverseRoot.clone().multiply(mesh.matrixWorld);
    const toMesh = toAtlas.clone().invert();
    const positions = geometry.attributes.position;
    const point = new THREE.Vector3();
    const shoeAnchor = mesh.userData.shoeAnchor;
    const shoeCenter = shoeAnchor && field(...shoeAnchor);
    const shoeScale = shoeAnchor && Math.hypot(...field(shoeAnchor[0] + .02, shoeAnchor[1], shoeAnchor[2])
      .map((coordinate, axis) => coordinate - shoeCenter[axis])) / .02;
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(toAtlas);
      if (mesh.userData.stockShort) {
        const stockSweep = THREE.MathUtils.smoothstep(point.z, .053, .100)
          * Math.exp(-(((point.y - 1.657) / .030) ** 2));
        const swept = profile.hair === 'side';
        point.y -= stockSweep * (swept ? .013 + .019 * Math.sin(point.x * 37 + .7) : .014);
        point.y -= .44 * Math.max(0, point.y - 1.706);
        if (swept) point.x += .009 * stockSweep;
      }
      if (loft && (mesh.userData.stockShort || mesh.userData.shapedHair)) {
        const roof = THREE.MathUtils.smoothstep(point.y, 1.59, 1.72);
        point.y += roof * loft;
      }
      if (compact && (mesh.userData.stockShort || mesh.userData.shapedHair)) {
        const roof = THREE.MathUtils.smoothstep(point.y, 1.615, 1.725);
        point.y -= .018 * compact * roof;
        point.x *= 1 - .18 * compact * roof;
        point.z += (.029 - point.z) * .11 * compact * roof;
      }
      if (fit && (mesh.userData.shapedHair || mesh.userData.hairKnot || mesh.userData.freeBraid)) {
        const cap = mesh.userData.shapedHair;
        if (cap && volume) {
          const side = THREE.MathUtils.smoothstep(Math.abs(point.x), .035, .090);
          point.x *= 1 + volume * side;
          point.y -= .15 * volume * side;
        }
        if (cap && fit.boundCurls) {
          const front = THREE.MathUtils.smoothstep(point.z, .031, .128);
          const ends = 1 - THREE.MathUtils.smoothstep(point.y, 1.415, 1.590);
          point.z -= .083 * front * ends;
          point.x *= 1 - .18 * front * ends;
        }
        if (cap && line) {
          const front = THREE.MathUtils.smoothstep(point.z, .069, .124);
          const edge = THREE.MathUtils.smoothstep(point.y, 1.572, 1.624)
            * (1 - THREE.MathUtils.smoothstep(point.y, 1.654, 1.695));
          point.y += line * front * edge;
        }
        if (cap && fit.shortBraids) {
          point.y -= .030 * THREE.MathUtils.smoothstep(point.y, 1.634, 1.718);
          point.x *= .95;
        }
        if (cap && sweep) point.y += sweep * Math.sin(18 * point.x + .5)
          * THREE.MathUtils.smoothstep(point.z, .071, .129);
        if (mesh.userData.hairKnot && fit.lowKnot) {
          point.x -= .062;
          point.y -= .159;
        }
        if (mesh.userData.freeBraid && fit.shortBraids) {
          const root = THREE.MathUtils.smoothstep(point.y, 1.624, 1.679);
          point.y += .30 * Math.max(0, 1.61 - point.y) - .026 * root;
          point.x *= 1 - .08 * root;
          point.z += .017 * (1 - root) * Math.cos(37 * point.x);
        }
      }
      if (arctic && mesh.userData.shapedHair) {
        const front = THREE.MathUtils.smoothstep(point.z, .078, .142);
        const edge = 1 - THREE.MathUtils.smoothstep(point.y, 1.656, 1.709);
        const fringe = front * edge;
        point.y -= fringe * (.031 + .008 * Math.cos(92 * point.x + .26));
        point.z += .009 * fringe;
        const temple = THREE.MathUtils.smoothstep(Math.abs(point.x), .050, .082) * edge;
        point.y -= temple * (.010 + .007 * Math.cos(140 * point.z));
      }
      const lock = mesh.userData.freeBraid;
      if (caribbean && lock?.index >= 7) {
        const root = THREE.MathUtils.smoothstep(point.y, 1.59, 1.665);
        const tip = 1 - root;
        point.y = 1.595 + .52 * (point.y - 1.484) + .0045 * (lock.index - 8);
        point.x = point.x * (.72 - .21 * tip) - lock.side * .009 * (lock.index - 7) * tip;
        // Follow the forehead in profile instead of projecting the locs forward.
        const forehead = .121 + .004 * (lock.index - 7);
        point.z += (forehead - point.z) * tip;
      }
      if (shoeAnchor) {
        // Keep the sole rigid while the leg and ankle change with the body.
        point.set(...shoeCenter.map((coordinate, axis) =>
          coordinate + shoeScale * (point.getComponent(axis) - shoeAnchor[axis])));
      } else {
        point.fromArray(field(point.x, point.y, point.z));
      }
      point.applyMatrix4(toMesh);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    if (mesh.userData.garment || !source.attributes.normal || (mesh.userData.stockShort && (loft || compact)) || (mesh.userData.shapedHair && (loft || compact || volume || sweep || fit?.boundCurls || fit?.shortBraids || arctic)) || (caribbean && mesh.userData.freeBraid)) {
      geometry.computeVertexNormals();
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    sources.set(mesh, source);
    mesh.geometry = geometry;
    smoothHairHem(mesh);
    if (iris) addPupil(mesh, source, toAtlas, toMesh, field);
    addAvatarScalp(mesh, profile);
  });
}
