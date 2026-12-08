import * as THREE from 'three';

export const unit = x => Math.max(0, Math.min(1, x));
const ease = x => unit(x) ** 2 * (3 - 2 * unit(x));
const range = (a, b, x) => ease((x - a) / (b - a));

export function breathAmount(frame, inspiration) {
  const phase = frame.breathPhase;
  return frame.depth * ease(phase < inspiration ? phase / inspiration : (1 - phase) / (1 - inspiration));
}

export function abdomenY(p, amount) {
  return p.y - .013 * range(.90, 1.23, p.y) * (1 - range(1.23, 1.28, p.y))
    * (.4 + .6 * range(-.035, .035, p.z)) * amount;
}

export function thoraxPosition(p, amount, displacement) {
  const weight = range(1.04, 1.15, p.y) * (1 - range(1.43, 1.50, p.y)) * range(1.23, 1.28, p.y);
  const hilum = range(.005, .045, Math.abs(p.x));
  return new THREE.Vector3(
    p.x * (1 + weight * displacement.lungLateralFraction * amount * hilum),
    abdomenY(p, amount) - weight * .017 * unit((1.43 - p.y) / .26) * amount,
    p.z + weight * (p.z + .07) * displacement.lungAPFraction * amount * hilum,
  );
}

const abdomenGLSL = `
vec3 abdomenPosition(vec3 p, float amount) {
  p.y -= 0.013 * smoothstep(0.90, 1.23, p.y) * (1.0 - smoothstep(1.23, 1.28, p.y))
    * mix(0.4, 1.0, smoothstep(-0.035, 0.035, p.z)) * amount;
  return p;
}`;

export function thoraxMaterial(mesh, amount, displacement) {
  const original = mesh.material;
  const material = original.clone();
  const toLocal = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
  material.customProgramCacheKey = () => 'respiration-thorax';
  material.onBeforeCompile = shader => {
    shader.uniforms.respiratoryAmount = amount;
    shader.uniforms.respiratoryToLocal = { value: toLocal };
    shader.vertexShader = `uniform float respiratoryAmount;
uniform mat4 respiratoryToLocal;
${abdomenGLSL}\n` + shader.vertexShader.replace('#include <begin_vertex>', `
#include <begin_vertex>
vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
float w = smoothstep(1.04, 1.15, p.y) * (1.0 - smoothstep(1.43, 1.50, p.y)) * smoothstep(1.23, 1.28, p.y);
float hilum = smoothstep(0.005, 0.045, abs(p.x));
vec3 shift = vec3(p.x * ${Number(displacement.lungLateralFraction).toFixed(8)} * hilum,
  -0.017 * clamp((1.43 - p.y) / 0.26, 0.0, 1.0),
  (p.z + 0.07) * ${Number(displacement.lungAPFraction).toFixed(8)} * hilum);
transformed = (respiratoryToLocal * vec4(abdomenPosition(p, respiratoryAmount) + w * respiratoryAmount * shift, 1.0)).xyz;
`);
  };
  return material;
}

export function urinaryCycle() {
  const capacity = 500, timeLapse = 60, voidSeconds = 6, waveSeconds = 20;
  let volume = 0, voidElapsed = 0, voidStart = 0, wave = 0, emptying = false;
  function empty() {
    if (emptying || volume <= 0) return;
    emptying = true;
    voidStart = volume;
    voidElapsed = 0;
  }
  return {
    empty,
    advance(dt, mlPerHour) {
      const rate = Math.max(0, Math.min(150, mlPerHour));
      let remaining = dt;
      while (remaining > 0) {
        const step = Math.min(remaining, .05);
        remaining -= step;
        if (rate > 0) wave = (wave + step / waveSeconds) % 1;
        if (emptying) {
          voidElapsed += step;
          volume = voidStart * Math.max(0, 1 - voidElapsed / voidSeconds);
          if (volume === 0) emptying = false;
        } else {
          volume = Math.min(capacity, volume + rate / 3600 * timeLapse * step);
          if (volume >= capacity) empty();
        }
      }
      return { volume, capacity, wave, emptying, timeLapse };
    },
  };
}

export function renalRibbons(config, breath, clock) {
  const values = [];
  const corners = [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]];
  const exits = config.paths.filter(path => path.id.startsWith('TA2:3394'))
    .map(path => new THREE.Vector3().fromArray(path.points[0]));
  for (const path of config.paths) {
    const points = path.points.map(row => new THREE.Vector3().fromArray(row));
    const ureter = path.id.startsWith('TA2:3394');
    if (!ureter) {
      const first = points[0];
      const exit = exits.reduce((a, b) => first.distanceToSquared(a) < first.distanceToSquared(b) ? a : b);
      if (first.distanceToSquared(exit) < points.at(-1).distanceToSquared(exit)) points.reverse();
    }
    const tangent = points.map((_, i) => points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(0, i - 1)]).normalize());
    const length = (path.routeLength ?? path.length) * (ureter ? 1 : -1);
    let arc = ureter ? (path.distanceOffset ?? 0) : 0;
    for (let i = 0; i + 1 < points.length; i++) {
      const step = points[i].distanceTo(points[i + 1]);
      for (const [j, side] of corners) {
        const k = i + j;
        values.push(...points[k], ...tangent[k], side, ureter ? path.halfWidths[k] : .0011, arc + j * step, length);
      }
      arc += step;
    }
  }
  const geometry = new THREE.BufferGeometry();
  const data = new THREE.InterleavedBuffer(new Float32Array(values), 10);
  for (const [name, size, offset] of [
    ['position',3,0], ['tangent',3,3], ['stripSide',1,6], ['radius',1,7], ['arc',1,8], ['pathLength',1,9],
  ]) geometry.setAttribute(name, new THREE.InterleavedBufferAttribute(data, size, offset));
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { breath, clock },
    vertexShader: `${abdomenGLSL}
      uniform float breath;
      attribute vec3 tangent;
      attribute float stripSide, radius, arc, pathLength;
      varying vec3 sampleData;
      void main() {
        vec3 carried = abdomenPosition(position, breath);
        vec3 direction = normalize(abdomenPosition(position + tangent * .001, breath) - carried);
        vec3 viewDirection = normalize(mat3(modelViewMatrix) * direction);
        vec4 p = modelViewMatrix * vec4(carried, 1.);
        p.xy += vec2(-viewDirection.y, viewDirection.x) * stripSide * radius;
        gl_Position = projectionMatrix * p;
        sampleData = vec3(stripSide, arc, pathLength);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec3 sampleData;
      void main() {
        float L = sampleData.z;
        float phase = fract(sampleData.y / max(L, .001) - clock);
        float head = exp(-pow(abs(phase - .5) / .095, 2.));
        float edge = 1. - smoothstep(.65, 1., abs(sampleData.x));
        if (L < 0.) {
          float stripe = fract(sampleData.y / .010 - 4. * clock);
          float alpha = .22 + .73 * exp(-pow(abs(stripe - .5) / .17, 2.));
          gl_FragColor = vec4(pow(vec3(1.,.86,.32), vec3(2.2)), edge * alpha);
        } else {
          gl_FragColor = vec4(pow(mix(vec3(.80,.58,.10), vec3(1.,.94,.49), head), vec3(2.2)), edge * (.38 + .62 * head));
        }
        #include <colorspace_fragment>
      }`,
  });
  const result = new THREE.Mesh(geometry, material);
  result.frustumCulled = false;
  result.renderOrder = 5;
  return result;
}

export function renalAppearance(mesh, level, isBladder) {
  const material = mesh.material;
  material.transparent = true;
  material.opacity = isBladder ? 1 : .16;
  material.depthWrite = isBladder;
  if (!isBladder) return;
  material.side = THREE.FrontSide;
  material.customProgramCacheKey = () => 'renal-bladder-level';
  material.onBeforeCompile = shader => {
    shader.uniforms.renalLevel = level;
    shader.vertexShader = 'varying float renalY;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nrenalY = (modelMatrix * vec4(position, 1.0)).y;');
    shader.fragmentShader = 'varying float renalY; uniform float renalLevel;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
float wet = 1. - smoothstep(renalLevel - .0003, renalLevel + .0003, renalY);
diffuseColor = vec4(pow(mix(vec3(.49,.60,.65), vec3(.98,.77,.16), wet), vec3(2.2)), mix(.17,1.,wet));`);
  };
}
