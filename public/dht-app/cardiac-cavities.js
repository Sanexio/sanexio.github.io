import {atlasAlgorithm, createKeyframeAtlas, sha256String} from './cardiac-keyframe-atlas.js';
import {createProjectiveMotion, projectiveAlgorithm} from './cardiac-projective-motion.js';

// Canonical product coordinates are the original glTF metres (Y up).
export const chamberIDs = ['LV', 'RV', 'LA', 'RA'];
export const volumeTolerance = (ml) => 0.005 + 1e-5 * Math.abs(ml);
const vector = values => Array.isArray(values) && values.length === 3 && values.every(Number.isFinite);

export function signedVolumeMl(positions, indices, origin) {
  let sum = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    const ax = positions[a] - origin[0], ay = positions[a + 1] - origin[1], az = positions[a + 2] - origin[2];
    const bx = positions[b] - origin[0], by = positions[b + 1] - origin[1], bz = positions[b + 2] - origin[2];
    const cx = positions[c] - origin[0], cy = positions[c + 1] - origin[1], cz = positions[c + 2] - origin[2];
    sum += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  }
  return sum * (1e6 / 6);
}

function checkClosed(indices, vertexCount) {
  const edges = new Map();
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j], b = indices[i + (j + 1) % 3];
      if (a === b) throw Error('Degenerate cavity edge');
      const key = Math.min(a, b) * vertexCount + Math.max(a, b);
      const edge = edges.get(key) || [0, 0];
      edge[a < b ? 0 : 1]++;
      edges.set(key, edge);
    }
  }
  if ([...edges.values()].some(([forward, reverse]) => forward !== 1 || reverse !== 1)) {
    throw Error('Cavity boundary is open or unoriented');
  }
}

function decodeChamber(chamber, plane) {
  const {id, vertices, indices, centroid, restMl, capTriangles} = chamber;
  if (!vector(centroid) || typeof chamber.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(chamber.color) ||
      !Array.isArray(vertices) || vertices.length < 12 || vertices.length % 3 ||
      !vertices.every(Number.isFinite) || !Array.isArray(indices) || indices.length < 12 ||
      indices.length % 3 || !indices.every(i => Number.isInteger(i) && i >= 0 && i < vertices.length / 3) ||
      !Number.isFinite(restMl) || restMl <= 0 ||
      !Array.isArray(capTriangles) || !capTriangles.length || capTriangles.length >= indices.length / 3 ||
      !capTriangles.every(i => Number.isInteger(i) && i >= 0 && i < indices.length / 3) ||
      new Set(capTriangles).size !== capTriangles.length) throw Error(`Invalid cavity ${id}`);
  checkClosed(indices, vertices.length / 3);
  const referenceMl = signedVolumeMl(vertices, indices, centroid);
  if (referenceMl <= 0 || Math.abs(referenceMl - restMl) > volumeTolerance(restMl)) {
    throw Error(`Cavity volume or winding disagrees with source: ${id}`);
  }
  // Scale only the normal component so both sides keep their shared plane fixed.
  // The moving regions still require pairwise contact and interior-overlap tests.
  const anchor = plane.point.map(Math.fround);
  const normal = plane.normal.map(Math.fround);
  const offsets = Float32Array.from(vertices, (value, i) => value - anchor[i % 3]);
  const caps = new Set(capTriangles);
  const surfaceIndices = indices.filter((_, i) => !caps.has(Math.floor(i / 3)));
  return {id, color: chamber.color, referenceMl, centroid, anchor, normal, offsets, indices, surfaceIndices,
    positions: new Float32Array(vertices.length), matrix: new Float32Array(9), volumeMl: 0};
}

export async function createCavityModel(json) {
  const {schema, geometryJSON, animationJSON, animationGeometryProof: motionProof} = JSON.parse(json);
  const digest = s => /^[0-9a-f]{64}$/.test(s);
  if (schema !== 'dht-joint-cavities-product/2' || typeof geometryJSON !== 'string' ||
      typeof animationJSON !== 'string' || motionProof?.algorithm !== projectiveAlgorithm ||
      motionProof.blockingPairs !== 0 || !Number.isInteger(motionProof.phaseCount) ||
      motionProof.phaseCount < 8 || !digest(motionProof.verificationSha256) ||
      !digest(motionProof.algorithmSha256)) throw Error('Invalid joint cavity contract');
  const [geometrySha, animationSha] = await Promise.all([geometryJSON, animationJSON].map(sha256String));
  if (motionProof.geometrySha256 !== geometrySha || motionProof.animationSha256 !== animationSha) {
    throw Error('Invalid joint cavity contract digest');
  }
  const data = JSON.parse(geometryJSON);
  const sourceProof = data.jointGeometryProof;
  if (data.fixture || sourceProof?.disjoint !== true || sourceProof.overlapMl !== 0 ||
      sourceProof.blockingPairs?.length !== 0 ||
      data.source?.producerBytesSha256 !== motionProof.sourceSha256) {
    throw Error('Invalid joint cavity contract');
  }
  const animation = JSON.parse(animationJSON);
  if (animation.algorithm !== motionProof.algorithm) throw Error('Invalid joint cavity contract algorithm');
  return createCavityMeasurement(data, animation);
}

// The offline checker may measure a candidate before proving disjointness.
export function createCavityMeasurement(data, animation) {
  const {avPlanes, chambers} = data;
  const validPlane = plane => plane && vector(plane.point) && vector(plane.normal) &&
    Math.abs(Math.hypot(...plane.normal) - 1) <= 1e-6 &&
    Array.isArray(plane.segments) && plane.segments.length >= 3 &&
    plane.segments.every(segment => Array.isArray(segment) && segment.length === 2 && segment.every(vector));
  if (data.schema !== 'dht-joint-cavities-v1' ||
      !Array.isArray(avPlanes) || avPlanes.length !== 2 || !avPlanes.every(validPlane) ||
      ![['LA', 'LV'], ['RA', 'RV']].every(([atria, ventricle]) =>
        avPlanes.some(plane => plane.atrium === atria && plane.ventricle === ventricle)) ||
      !Array.isArray(chambers) || chambers.length !== 4 ||
      !chamberIDs.every(id => chambers.filter(chamber => chamber.id === id).length === 1)) {
    throw Error('Invalid joint cavity contract');
  }
  const copies = chamberIDs.map(id => decodeChamber(chambers.find(chamber => chamber.id === id),
    avPlanes.find(plane => id === plane.atrium || id === plane.ventricle)));
  const atlas = animation?.algorithm === atlasAlgorithm ? createKeyframeAtlas(animation, copies) : null;
  const projective = animation?.algorithm === projectiveAlgorithm ? createProjectiveMotion(animation, copies) : null;
  if (animation && !atlas && !projective) throw Error('Invalid cardiac motion algorithm');
  const motion = atlas ?? projective;
  const origins = motion && copies.map(c => c.centroid.map((x, i) => x - motion.originM[i]));
  const lvED = copies[0].referenceMl;
  const strokeMl = 0.60 * lvED;
  const rvED = strokeMl / 0.55;
  const volumes = {LV: 0, RV: 0, LA: 0, RA: 0};
  return {
    chambers: copies, avPlanes, volumes, originM: motion?.originM ?? [0, 0, 0],
    projectiveMatrix: projective?.matrix,
    update(cycle) {
      if (motion) {
        motion.update(cycle);
        for (let i = 0; i < copies.length; i++) {
          const chamber = copies[i];
          const {movingPositions, positions, indices, id} = chamber;
          chamber.volumeMl = signedVolumeMl(movingPositions ?? positions, indices, origins[i]);
          volumes[id] = chamber.volumeMl;
        }
        return volumes;
      }
      for (const chamber of copies) {
        const {id, referenceMl, anchor, normal, offsets, positions, indices, centroid, matrix} = chamber;
        const target = id === 'LV' ? lvED - strokeMl * cycle.ventricular :
          id === 'RV' ? rvED - strokeMl * cycle.ventricular :
          referenceMl * (id === 'LA' ? cycle.volumes.LA / 65 : cycle.volumes.RA / 70);
        const factor = Math.fround(target / referenceMl - 1);
        // Matrix M = I + (target/reference - 1) nnᵀ. Its determinant is target/reference.
        for (let row = 0; row < 3; row++) {
          const axis = Math.fround(factor * normal[row]);
          for (let column = 0; column < 3; column++) {
            matrix[row * 3 + column] = Math.fround(axis * normal[column]) + (row === column ? 1 : 0);
          }
        }
        for (let i = 0; i < offsets.length; i += 3) {
          for (let j = 0; j < 3; j++) {
            const row = j * 3;
            const xy = Math.fround(Math.fround(matrix[row] * offsets[i]) + Math.fround(matrix[row + 1] * offsets[i + 1]));
            const xyz = Math.fround(xy + Math.fround(matrix[row + 2] * offsets[i + 2]));
            positions[i + j] = xyz + anchor[j];
          }
        }
        chamber.volumeMl = signedVolumeMl(positions, indices, centroid);
        volumes[id] = chamber.volumeMl;
      }
      return volumes;
    },
  };
}
