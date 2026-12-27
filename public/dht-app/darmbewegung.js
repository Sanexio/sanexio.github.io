import * as THREE from 'three';
import { unit } from './organbewegung.js';

const axes = ['x', 'y', 'z'];
const ease = x => x * x * (3 - 2 * x);
const intestinal = role => ['small', 'duodenum', 'colon'].includes(role);
const pointKey = p => [p.x, p.y, p.z].map(x => Math.sign(x) * Math.round(Math.abs(x) * 1e6)).join('/');
const glsl = value => Number(value).toFixed(9);

function readGeometry(mesh) {
  const { position, normal } = mesh.geometry.attributes;
  const unique = new Map(), points = [], ids = [], directions = [];
  const toWorld = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for (let i = 0; i < position.count; i++) {
    const point = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    const key = pointKey(point);
    if (!unique.has(key)) {
      unique.set(key, points.length);
      points.push(point);
      directions.push(normal ? new THREE.Vector3().fromBufferAttribute(normal, i).applyNormalMatrix(toWorld)
        : new THREE.Vector3());
    }
    ids.push(unique.get(key));
  }
  const triangles = [];
  const edges = points.map(() => new Map());
  const index = mesh.geometry.index;
  for (let i = 0; i < (index?.count ?? position.count); i += 3) {
    const triangle = [0, 1, 2].map(j => ids[index ? index.getX(i + j) : i + j]);
    if (new Set(triangle).size !== 3) continue;
    triangles.push(triangle);
    for (let j = 0; j < 3; j++) {
      const a = triangle[j], b = triangle[(j + 1) % 3];
      const length = points[a].distanceTo(points[b]);
      edges[a].set(b, length);
      edges[b].set(a, length);
    }
  }
  return { points, ids, directions, triangles, edges };
}

function nearest(points, pivot, farthest = false) {
  let index = 0, distance = farthest ? -Infinity : Infinity;
  for (let i = 0; i < points.length; i++) {
    const next = points[i].distanceToSquared(pivot);
    if (farthest ? next > distance : next < distance) {
      distance = next;
      index = i;
    }
  }
  return index;
}

function tree(points, depth = 0) {
  if (!points.length) return null;
  const axis = axes[depth % 3];
  points.sort((a, b) => a[axis] - b[axis]);
  const middle = points.length >> 1;
  return { point: points[middle], axis, lower: tree(points.slice(0, middle), depth + 1),
    upper: tree(points.slice(middle + 1), depth + 1) };
}

function visitClosest(node, query, best) {
  if (!node) return;
  const distance = node.point.distanceToSquared(query);
  if (distance < best.distance) Object.assign(best, { distance, left: node.point, right: query });
  const delta = query[node.axis] - node.point[node.axis];
  visitClosest(delta < 0 ? node.lower : node.upper, query, best);
  if (delta * delta < best.distance) visitClosest(delta < 0 ? node.upper : node.lower, query, best);
}

export function femaleDigestiveSequence(config) {
  const small = new Set(config.femaleSmallNodes);
  return [
    {file: 'female-adapted:modelle/viszera/TA2-2887-M/lod0.glb', role: 'esophagus'},
    {file: 'female-adapted:org1/stomach.glb', role: 'stomach'},
    ...config.femaleOrder.map(node => {
      const rate = node === 505 ? 'jejunumPerMinute' : node === 506 || node === 507 ? 'ileumPerMinute'
        : small.has(node) ? 'duodenumPerMinute' : 'colonPerMinute';
      return {file: 'female:node:' + node, role: small.has(node) ? 'small' : 'colon', cadence: config.rates[rate]};
    }),
  ];
}

export function femaleDigestiveRules(layer, config) {
  const byID = new Map();
  layer.traverse(mesh => { if (mesh.isMesh && mesh.userData.id) byID.set(mesh.userData.id, mesh); });
  const rows = femaleDigestiveSequence(config).filter(row => byID.has(row.file))
    .map(row => ({...row, anatomy: readGeometry(byID.get(row.file))}));
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    if (!a || !b) continue;
    const branch = tree([...a.anatomy.points]);
    const best = { distance: Infinity };
    for (const point of b.anatomy.points) visitClosest(branch, point, best);
    a.end = best.left;
    b.start = best.right;
  }
  const result = new Map();
  for (const row of rows.filter(Boolean)) {
    const { points } = row.anatomy;
    if (!row.start && !row.end) continue;
    row.start ??= points[nearest(points, row.end, true)];
    row.end ??= points[nearest(points, row.start, true)];
    result.set(row.file, row);
  }
  for (const role of ['esophagus', 'stomach', 'small', 'colon']) {
    const segments = [...result.values()].filter(row => row.role === role);
    const lengths = segments.map(row => Math.max(row.start.distanceTo(row.end), 1e-6));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let offset = 0;
    segments.forEach((row, i) => {
      row.passageStart = offset / total;
      offset += lengths[i];
      row.passageEnd = offset / total;
    });
  }
  return result;
}

function surfacePhase({ points, edges }, start, end) {
  const first = nearest(points, start), last = nearest(points, end);
  const distance = new Float64Array(points.length).fill(Infinity);
  const heap = [];
  function push(index, length) {
    let i = heap.length;
    heap.push([index, length]);
    while (i) {
      const parent = (i - 1) >> 1;
      if (heap[parent][1] <= length) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = [index, length];
  }
  function pop() {
    const node = heap[0], tail = heap.pop();
    if (heap.length) {
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let j = i * 2 + 1;
        if (j + 1 < heap.length && heap[j + 1][1] < heap[j][1]) j++;
        if (heap[j][1] >= tail[1]) break;
        heap[i] = heap[j];
        i = j;
      }
      heap[i] = tail;
    }
    return node;
  }
  distance[first] = 0;
  push(first, 0);
  while (heap.length) {
    const [a, length] = pop();
    if (length !== distance[a]) continue;
    for (const [b, arc] of edges[a]) {
      if (length + arc >= distance[b]) continue;
      distance[b] = length + arc;
      push(b, distance[b]);
    }
  }
  const longest = distance.reduce((max, x) => Number.isFinite(x) ? Math.max(max, x) : max, 1e-6);
  const length = Number.isFinite(distance[last]) && distance[last] > 0 ? distance[last] : longest;
  return distance.map(d => Number.isFinite(d) ? unit(d / length) : 0);
}

function sectionCenters(points, phase, motion) {
  const n = motion.centerlineBins;
  const counts = new Uint32Array(n + 1);
  let centers = Array.from({ length: n + 1 }, () => new THREE.Vector3());
  points.forEach((point, i) => {
    const bin = Math.round(phase[i] * n);
    counts[bin]++;
    centers[bin].add(point);
  });
  const anchors = [];
  for (let i = 0; i <= n; i++) {
    if (!counts[i]) continue;
    centers[i].divideScalar(counts[i]);
    anchors.push(i);
  }
  let next = 0;
  for (let i = 0; i <= n; i++) {
    if (counts[i]) continue;
    while (next < anchors.length && anchors[next] < i) next++;
    const a = anchors[Math.max(0, next - 1)], b = anchors[Math.min(next, anchors.length - 1)];
    centers[i].lerpVectors(centers[a], centers[b], a === b ? 0 : (i - a) / (b - a));
  }
  for (let i = 0; i < motion.centerlineSmoothPasses; i++) {
    centers = centers.map((point, j, all) => j === 0 || j === n ? point
      : point.clone().multiplyScalar(2).add(all[j - 1]).add(all[j + 1]).multiplyScalar(.25));
  }
  return centers;
}

function geomDeltas(anatomy, phase, role, config) {
  const { motion } = config;
  const { points, directions } = anatomy;
  const bowel = intestinal(role);
  if (!bowel && role !== 'stomach') return directions.map((normal, i) =>
    normal.clone().multiplyScalar(-config.coarseInwardMetres * Math.sin(Math.PI * phase[i]) ** 2));

  const centers = sectionCenters(points, phase, motion);
  const n = motion.centerlineBins;
  return points.map((point, i) => {
    const u = phase[i], x = u * n, a = Math.min(n - 1, Math.floor(x));
    const delta = centers[a].clone().lerp(centers[a + 1], x - a).sub(point);
    const collar = ease(unit(Math.min(u, 1 - u) / motion.endCollarFraction));
    if (!bowel) return delta.multiplyScalar(motion.stomachRadialFraction * collar).clampLength(0, motion.maxStomachRadialMetres);
    const axis = centers[Math.min(n, a + 2)].clone().sub(centers[Math.max(0, a - 1)]).normalize();
    delta.addScaledVector(axis, -delta.dot(axis));
    return delta.clampLength(0, Math.min(role === 'colon' ? config.colonInwardMetres : config.smallInwardMetres,
      delta.length() * .45) * collar);
  });
}

function safeDeltas({ points, triangles }, deltas, limit) {
  const scale = points.map(() => 1);
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const u = new THREE.Vector3(), w = new THREE.Vector3(), normal = new THREE.Vector3();
  // Exact corner bound covers every intermediate contraction weight on this coarse mesh.
  for (const triangle of triangles) {
    const [a, b, c] = triangle;
    normal.crossVectors(u.subVectors(points[b], points[a]), w.subVectors(points[c], points[a]));
    const base = normal.lengthSq();
    if (base < 1e-24) continue;
    for (let pass = 0; pass <= 16; pass++) {
      let admitted = true;
      for (let corner = 1; corner < 8; corner++) {
        triangle.forEach((id, k) => v[k].copy(points[id]).addScaledVector(deltas[id], corner & (1 << k) ? scale[id] : 0));
        if (u.subVectors(v[1], v[0]).cross(w.subVectors(v[2], v[0])).dot(normal) < limit * base) {
          admitted = false;
          break;
        }
      }
      if (admitted) break;
      for (const id of triangle) scale[id] *= pass === 16 ? 0 : .5;
    }
  }
  return deltas.map((delta, i) => delta.multiplyScalar(scale[i]));
}

export function installPeristalsis(mesh, rule, config, clock, passage) {
  const anatomy = rule.anatomy ?? readGeometry(mesh);
  const start = rule.anatomy ? rule.start : new THREE.Vector3().fromArray(rule.start);
  const end = rule.anatomy ? rule.end : new THREE.Vector3().fromArray(rule.end);
  const coordinate = surfacePhase(anatomy, start, end);
  const deltas = safeDeltas(anatomy, geomDeltas(anatomy, coordinate, rule.role, config), config.motion.safetyMinimumProjected);
  const phase = Float32Array.from(anatomy.ids, id => coordinate[id]);
  const vectors = new Float32Array(anatomy.ids.length * 3);
  anatomy.ids.forEach((id, i) => deltas[id].toArray(vectors, 3 * i));
  mesh.geometry.setAttribute('gutPhase', new THREE.BufferAttribute(phase, 1));
  mesh.geometry.setAttribute('gutDelta', new THREE.BufferAttribute(vectors, 3));
  const { role } = rule;
  const motion = config.motion;
  const inverse = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
  const cadences = { stomach: 'stomachPerMinute', small: 'jejunumPerMinute', colon: 'colonPerMinute' };
  const perMinute = rule.cadence ?? config.rates[cadences[role] ?? 'duodenumPerMinute'];
  const cadence = role === 'esophagus' ? '(clamp(gutMeal / 6.0, 0.0, 1.0) - .5)' : `(gutWall * ${glsl(perMinute / 60)})`;
  const width = role === 'small' ? motion.bandWidthFraction / 4 : motion.bandWidthFraction;
  const advanced = intestinal(role) || role === 'stomach';
  const u = advanced ? `gutU / ${glsl(motion.wavelengthFraction)}` : 'gutU';
  const travel = `exp(-pow(abs(fract(${u} - ${cadence}) - .5) / ${glsl(advanced ? width : .095)}, 2.0))`;
  const wave = ['small', 'duodenum'].includes(role)
    ? `(${travel} + ${glsl(motion.segmentFraction)} * (.5 + .5 * cos(6.28318530718 * gutU / ${glsl(motion.segmentWavelengthFraction)}))
      * (.5 + .5 * cos(6.28318530718 * ${cadence}))) / ${glsl(1 + motion.segmentFraction)}` : travel;
  const previous = mesh.material.onBeforeCompile;
  mesh.material.customProgramCacheKey = () => 'gut/' + role + '/' + perMinute;
  mesh.material.onBeforeCompile = shader => {
    previous(shader);
    shader.uniforms.gutWall = clock.wall;
    shader.uniforms.gutMeal = clock.meal;
    shader.uniforms.gutPassage = passage;
    shader.uniforms.gutToLocal = { value: inverse };
    shader.vertexShader = 'uniform float gutWall, gutMeal; uniform mat4 gutToLocal; attribute float gutPhase; attribute vec3 gutDelta; varying float gutU, gutBand;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
gutU = gutPhase;
gutBand = ${wave};
transformed += (gutToLocal * vec4(gutDelta, 0.0)).xyz * gutBand;`);
    shader.fragmentShader = 'uniform float gutPassage; varying float gutU, gutBand;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float bolus = 1.0 - smoothstep(0.0, .17, abs(gutU - gutPassage));
totalEmissiveRadiance += vec3(.015,.52,.31) * bolus;
diffuseColor.rgb *= 1. - ${glsl(motion.bandDisplay.shadowFraction)} * gutBand;
`);
  };
}
