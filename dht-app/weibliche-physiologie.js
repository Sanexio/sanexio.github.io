import { breathAmount } from './organbewegung.js';

const cycleFraction = x => x - Math.floor(x);

export function vesselMaterial(mesh, data, uniforms) {
  const material = mesh.material.clone();
  const venous = mesh.userData.type === 'venous';
  const display = data.vital.flowDisplay.pulseWave;
  const speed = venous ? display.venousMetresPerBeat : display.arterialMetresPerBeat;
  const direction = mesh.userData.direction;
  const gain = venous ? display.venousHighlight : display.arterialHighlight;
  const exponent = venous ? display.venousExponent : display.arterialExponent;
  material.emissive.copy(material.color);
  material.emissiveIntensity = .55;
  material.customProgramCacheKey = () => 'original-vessel-pulse/' + speed + '/' + gain + '/' + exponent + '/' + direction;
  material.onBeforeCompile = shader => {
    shader.uniforms.flowCycle = uniforms;
    shader.vertexShader = 'attribute float _flow_distance; varying float flowDistance;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nflowDistance = _flow_distance;');
    shader.fragmentShader = 'uniform float flowCycle; varying float flowDistance;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float wave = (cos(6.28318530718*(flowCycle - (${direction.toFixed(1)}) * flowDistance / ${speed.toFixed(5)})) + 1.0)*0.5;
        totalEmissiveRadiance *= 0.3 + ${gain.toFixed(5)} * pow(wave, ${exponent.toFixed(3)});
      `);
  };
  return material;
}

export function femaleCircuit(layer, mode, data) {
  const circuit = mode === 'pulmonary' ? 'pulmonary' : 'systemic';
  const phase = { value: 0 };
  const tracks = [];
  const position = layer.position.clone();
  const lung = data.motion.lungFemale;
  let targets = 0;
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.visible = mesh.userData.circuit === circuit;
    if (!mesh.visible || !mesh.geometry.attributes._flow_distance) return;
    const original = mesh.material;
    mesh.material = vesselMaterial(mesh, data, phase);
    tracks.push([mesh, original]);
    targets++;
  });
  return {
    targets,
    caption: (circuit === 'pulmonary' ? 'Weiblicher Lungenkreislauf' : 'Weiblicher Körperkreislauf') +
      ' · Pulswelle auf belegten Gefäßabschnitten',
    update(frame) {
      phase.value = cycleFraction(frame.heartPhase);
      const inspiration = data.vital.breathing.inspirationFraction;
      if (circuit === 'pulmonary') {
        const descent = lung.height * lung.expansionY * lung.descent * breathAmount(frame, inspiration);
        layer.position.copy(position);
        layer.position.y -= descent;
        layer.position.z += descent * lung.ventral;
      }
      return 'Synthetische Pulswelle · ' + targets + ' Atlasabschnitte'
        + (circuit === 'pulmonary' ? ' · ' + (frame.breathPhase < inspiration ? 'Einatmung' : 'Ausatmung') : ' · modellhaft');
    },
    close() {
      layer.position.copy(position);
      layer.traverse(mesh => { if (mesh.isMesh) mesh.visible = true; });
      for (const [mesh, material] of tracks) {
        mesh.material.dispose();
        mesh.material = material;
      }
    },
  };
}

export function femaleLymph(layer) {
  const tracks = [];
  const spleen = /female:node:94[5-9]/;
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    const original = mesh.material;
    mesh.material = original.clone();
    mesh.material.emissive.set(0x489c63);
    tracks.push({ mesh, original, spleen: spleen.test(mesh.userData.id) });
  });
  return {
    targets: tracks.length,
    caption: 'Weiblicher Atlas · Milz und Thymus',
    update(frame) {
      const weight = (1 + Math.cos(2 * Math.PI * frame.seconds / 6)) / 2;
      for (const item of tracks) item.mesh.material.emissiveIntensity = .25 + .8 * (item.spleen ? weight : 1 - weight);
      return weight >= .5 ? 'Milz hervorgehoben' : 'Thymus hervorgehoben';
    },
    close() {
      for (const { mesh, original } of tracks) {
        mesh.material.dispose();
        mesh.material = original;
      }
    },
  };
}
