import {referencePhase} from './cardiac-keyframe-atlas.js';

export const projectiveAlgorithm = 'dht-cycle70-event-map-projective-f32/2';

export function createProjectiveMotion(data, chambers) {
  const {originM, phaseKnots, matrices, vertexCount, localToSharedVertex, positionsBase64} = data;
  const point = values => Array.isArray(values) && values.length === 3 && values.every(Number.isFinite);
  if (data.schema !== 'dht-cardiac-projective-motion/1' || data.algorithm !== projectiveAlgorithm ||
      !point(originM) || !Number.isInteger(vertexCount) || vertexCount <= 0 ||
      !Array.isArray(phaseKnots) || phaseKnots.length < 8 || phaseKnots[0] !== 0 || phaseKnots.at(-1) !== 1 ||
      !phaseKnots.every((phase, i) => !i || phase > phaseKnots[i - 1]) ||
      !Array.isArray(matrices) || matrices.length !== phaseKnots.length ||
      !matrices.every(row => Array.isArray(row) && row.length === 16 && row.every(Number.isFinite)) ||
      !matrices[0].every((value, i) => value === matrices.at(-1)[i])) {
    throw Error('Invalid projective cardiac motion');
  }
  const bytes = Uint8Array.from(atob(positionsBase64), char => char.charCodeAt(0));
  if (bytes.length !== 12 * vertexCount) throw Error('Invalid projective cardiac vertex buffer');
  const view = new DataView(bytes.buffer);
  const points = Float32Array.from({length: 3 * vertexCount}, (_, i) => view.getFloat32(4 * i, true));
  if (!points.every(Number.isFinite)) throw Error('Invalid projective cardiac vertex buffer');
  const matrix = new Float32Array(16);
  const dehomogenized = new Float64Array(points.length);
  const maps = chambers.map(chamber => {
    const map = localToSharedVertex?.[chamber.id];
    if (!Array.isArray(map) || map.length * 3 !== chamber.positions.length ||
        !map.every(i => Number.isInteger(i) && i >= 0 && i < vertexCount) || new Set(map).size !== map.length) {
      throw Error('Invalid projective cardiac vertex map');
    }
    chamber.movingPositions = new Float64Array(chamber.positions.length);
    for (let i = 0; i < map.length; i++) {
      const index = 3 * map[i];
      chamber.positions.set(points.subarray(index, index + 3), 3 * i);
    }
    return map;
  });
  return {
    originM, matrix,
    update(cycle) {
      const phase = referencePhase(cycle);
      let low = 0, high = phaseKnots.length - 1;
      while (high - low > 1) {
        const mid = Math.floor((high + low) / 2);
        if (phaseKnots[mid] <= phase) low = mid;
        else high = mid;
      }
      const weight = (phase - phaseKnots[low]) / (phaseKnots[high] - phaseKnots[low]);
      const before = matrices[low], after = matrices[high];
      for (let column = 0; column < 4; column++) {
        for (let row = 0; row < 4; row++) {
          const index = 4 * row + column;
          matrix[4 * column + row] = before[index] + weight * (after[index] - before[index]);
        }
      }
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        const w = ((matrix[3] * x + matrix[7] * y) + matrix[11] * z) + matrix[15];
        for (let row = 0; row < 3; row++) {
          dehomogenized[i + row] = (((matrix[row] * x + matrix[row + 4] * y) +
            matrix[row + 8] * z) + matrix[row + 12]) / w;
        }
      }
      for (let c = 0; c < chambers.length; c++) {
        const local = chambers[c].movingPositions;
        const map = maps[c];
        for (let i = 0; i < map.length; i++) {
          const j = 3 * map[i];
          local[3 * i] = dehomogenized[j];
          local[3 * i + 1] = dehomogenized[j + 1];
          local[3 * i + 2] = dehomogenized[j + 2];
        }
      }
    },
  };
}
