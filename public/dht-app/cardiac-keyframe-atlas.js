import {cardiacTiming} from './cardiac-cycle.js';

export const atlasAlgorithm = 'dht-cycle70-event-map-linear-f32/1';

function events(timing) {
  const {atrialStart, avClose, slOpen, slClose, avOpen} = timing.events;
  return [atrialStart, avClose, slOpen, slClose, avOpen]
    .map(time => time / timing.period);
}

const referenceEvents = events(cardiacTiming(70));

export function referencePhase(cycle) {
  if (cycle.bpm === 70) return cycle.phase;
  const boundaries = events(cycle);
  const phase = cycle.phase < boundaries[0] ? cycle.phase + 1 : cycle.phase;
  let interval = boundaries.findIndex((value, i) => i > 0 && phase < value) - 1;
  if (interval < 0) interval = boundaries.length - 1;
  const last = interval === boundaries.length - 1;
  const end = last ? boundaries[0] + 1 : boundaries[interval + 1];
  const refEnd = last ? referenceEvents[0] + 1 : referenceEvents[interval + 1];
  const progress = (phase - boundaries[interval]) / (end - boundaries[interval]);
  return (referenceEvents[interval] + progress * (refEnd - referenceEvents[interval])) % 1;
}

export async function sha256String(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function createKeyframeAtlas(data, chambers) {
  const {algorithm, originM, phaseKnots, vertexCount, localToSharedVertex, positionsBase64} = data;
  const requireAtlas = condition => { if (!condition) throw Error('Invalid cardiac keyframe atlas'); };
  requireAtlas(algorithm === atlasAlgorithm && data.schema === 'dht-cardiac-keyframe-atlas/1' &&
    Array.isArray(originM) && originM.length === 3 && originM.every(Number.isFinite) &&
    Number.isInteger(vertexCount) && vertexCount > 0 &&
    Array.isArray(phaseKnots) && phaseKnots.length >= 8 && phaseKnots[0] === 0 &&
    phaseKnots.at(-1) === 1 && phaseKnots.every((phase, i) => !i || phase > phaseKnots[i - 1]) &&
    typeof positionsBase64 === 'string');
  const stride = 3 * vertexCount;
  const bytes = Uint8Array.from(atob(positionsBase64), char => char.charCodeAt(0));
  requireAtlas(bytes.length === 4 * stride * phaseKnots.length);
  const view = new DataView(bytes.buffer);
  const positions = Float32Array.from({length: bytes.length / 4}, (_, i) => view.getFloat32(4 * i, true));
  requireAtlas(positions.every(Number.isFinite));
  requireAtlas(positions.subarray(0, stride).every((_, i) =>
    view.getUint32(4 * i, true) === view.getUint32(bytes.length - 4 * (stride - i), true)));
  const maps = chambers.map(({id, positions: local}) => {
    const indices = localToSharedVertex?.[id];
    requireAtlas(Array.isArray(indices) && indices.length * 3 === local.length &&
      indices.every(i => Number.isInteger(i) && i >= 0 && i < vertexCount) &&
      new Set(indices).size === indices.length);
    return Uint32Array.from(indices, i => 3 * i);
  });
  const interpolated = new Float32Array(stride);
  return {
    originM,
    update(cycle) {
      const phase = referencePhase(cycle);
      let low = 0, high = phaseKnots.length - 1;
      while (high - low > 1) {
        const mid = Math.floor((high + low) / 2);
        if (phaseKnots[mid] <= phase) low = mid;
        else high = mid;
      }
      const t = Math.fround((phase - phaseKnots[low]) / (phaseKnots[high] - phaseKnots[low]));
      const s = Math.fround(1 - t);
      const a = low * stride, b = high * stride;
      for (let i = 0; i < stride; i++) {
        interpolated[i] = Math.fround(s * positions[a + i]) + Math.fround(t * positions[b + i]);
      }
      for (let c = 0; c < chambers.length; c++) {
        const local = chambers[c].positions;
        const map = maps[c];
        for (let i = 0; i < map.length; i++) {
          const j = map[i];
          local[3 * i] = interpolated[j];
          local[3 * i + 1] = interpolated[j + 1];
          local[3 * i + 2] = interpolated[j + 2];
        }
      }
    },
  };
}
