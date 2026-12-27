import { cardiacFrame } from './vitalmodell.js';
import { restingCardiacOutput, restMap } from './physiologie-ruhewerte.js';
import { physiologyChart } from './physiologie-diagramm.js';
import { appendEinordnungQuellen } from './physiologie-einordnung-quellen.js';
import {
  flowUniforms, mountPulse, physiologyElement, physiologySource, pulseExtrema,
  pulseShader, rangeLabel, updateFlowUniforms,
} from './pulswelle.js';

export function systemicFlow(model) {
  const gradient = restMap - model.rap.normalwert;
  const flow = restingCardiacOutput;
  // Klinische Einheitenkonvention der Referenztabelle.
  return { gradient, flow, resistance: 80 * gradient / flow };
}

// Poiseuille, normiert auf dasselbe Rohr bei Referenzradius und Referenzdruck.
export function poiseuilleRatios(radius, pressure = 1) {
  return { flow: pressure * radius ** 4, resistance: radius ** -4 };
}

function mountFlow(panel, model) {
  const el = physiologyElement;
  const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
  const result = systemicFlow(model);
  const title = el('h3', 'Gefäßfluss im Körperkreislauf');
  const source = el('p', 'Ruhebeispiel mit gewählten Eingabewerten innerhalb der ');
  source.append(physiologySource(model.referenz, 'Referenztabelle'), '. HZV-Ruhebezug aus der Herzzeitvolumenkette.');
  const list = el('dl');
  list.className = 'physio-measures';
  for (const [label, value, metric] of [
    ['Mittlerer arterieller Druck', restMap, model.map],
    ['Mittlerer rechter Vorhofdruck', model.rap.normalwert, model.rap],
    ['Druckdifferenz ΔP', result.gradient, {
      einheit: model.map.einheit,
      bereich: { min: model.map.bereich.min - model.rap.bereich.max, max: model.map.bereich.max - model.rap.bereich.min },
    }],
    ['Volumenstrom Q (Herzzeitvolumen)', result.flow, model.fluss],
    ['Systemischer Widerstand R', result.resistance, model.widerstand],
  ]) {
    const row = el('div');
    row.append(el('dt', label), el('dd', `${format.format(value)} ${metric.einheit} · `
      + (label.startsWith('Druckdifferenz') ? 'rechnerische Spanne ' : 'Referenz ') + rangeLabel(metric)));
    list.append(row);
  }
  const law = el('p', 'Hagen–Poiseuille · Regelkennlinie: Q = π · ΔP · r⁴ / (8 · η · L). '
    + 'Die Kennlinie kombiniert die Druckdifferenz mit der Leitfähigkeit eines starren Rohrs bei stationärer laminarer Strömung. ');
  law.append(physiologySource(model.quelle, 'Formel und Radiusbeispiel'));
  const radius = el('input');
  radius.dataset.hilfe = 'fluss-radius';
  radius.type = 'range';
  radius.min = model.radius.bereich.min;
  radius.max = model.radius.bereich.max;
  radius.step = '0.001';
  radius.value = model.radius.normalwert;
  radius.dataset.flowRadius = '';
  const label = el('label', `Relativer Rohrradius r/r₀ · ${format.format(model.radius.bereich.min)}–`
    + `${format.format(model.radius.bereich.max)} (dimensionsloses Lehrintervall)`);
  label.append(radius);
  const ratio = el('output');
  ratio.dataset.flowRatio = '';
  const min = poiseuilleRatios(model.radius.bereich.min);
  const max = poiseuilleRatios(model.radius.bereich.max);
  const modelRange = el('p', `Lehrintervalle bei konstantem ΔP: Q/Q₀ ${format.format(min.flow)}–${format.format(max.flow)}, `
    + `R/R₀ ${format.format(max.resistance)}–${format.format(min.resistance)} (dimensionslos).`);
  const chart = physiologyChart(el, {
    x: { min: 0, max: 1, label: 'Normiertes Druckgefälle ΔP/ΔP₀' },
    y: { min: 0, max: Math.ceil(max.flow * 4) / 4, label: 'Normierter Volumenstrom Q/Q₀' },
    curves: [{ value: pressure => poiseuilleRatios(radius.valueAsNumber, pressure).flow }],
  });
  function update() {
    chart.draw();
    const value = poiseuilleRatios(radius.valueAsNumber);
    ratio.value = `r/r₀ ${format.format(radius.valueAsNumber)} · Q/Q₀ ${format.format(value.flow)} · R/R₀ ${format.format(value.resistance)}`;
    ratio.dataset.value = String(value.flow);
  }
  radius.addEventListener('input', update);
  update();
  const close = el('button', 'Ansicht schließen');
  close.dataset.hilfe = 'karte-zu';
  close.type = 'button';
  close.dataset.physioClose = '';
  panel.replaceChildren(title, source);
  if (model.einordnung) {
    panel.append(el('p', model.einordnung));
    appendEinordnungQuellen(panel, model.einordnung_quellen);
  }
  panel.append(list, law, label, ratio, chart.figure, modelRange,
    el('p', model.beziehungsart), el('p', model.rueckwirkung.join(' ')),
    el('p', 'Die Rohrrechnung zeigt die Wirkung des Radius. Mittlerer Druck und Herzzeitvolumen beziehen sich auf den gesamten Körperkreislauf. Die Atlasnetze zeigen den anatomischen Verlauf.'), close);
}

export function loadNativeFlow(layer, pulmonary) {
  const meshes = [];
  layer.traverse(mesh => { if (mesh.isMesh && mesh.visible) meshes.push(mesh); });
  const tagged = meshes.some(mesh => mesh.userData.circuit);
  const targets = tagged
    ? meshes.filter(mesh => mesh.userData.circuit === (pulmonary ? 'pulmonary' : 'systemic'))
    : pulmonary ? [] : meshes;
  return { meshes, targets, tagged };
}

function arterialMaterial(mesh, data, uniforms, shaderCode, extrema) {
  const material = mesh.material.clone();
  const display = data.vital.flowDisplay.pulseWave;
  const speed = display.arterialMetresPerSecond;
  const direction = mesh.userData.direction;
  material.emissive.copy(material.color);
  material.emissiveIntensity = display.arterialHighlight;
  material.customProgramCacheKey = () => `dht-arterial-pressure/${direction}/${speed}/${shaderCode}`;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'attribute float _flow_distance; varying float flowDistance;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nflowDistance = _flow_distance;');
    shader.fragmentShader = shaderCode + '\nvarying float flowDistance;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float mappedPressure = pressureAt(pulsePhase - ${direction.toFixed(1)} * flowDistance / (${speed.toFixed(5)} * beatSeconds));
        totalEmissiveRadiance *= clamp((mappedPressure - ${extrema.diastolic.toFixed(2)})
          / ${(extrema.systolic - extrema.diastolic).toFixed(2)}, 0.0, 1.0);
      `);
  };
  return material;
}

export function makeNativeFlow({ binding, data, mode, panel }) {
  const targets = new Set(binding.targets);
  const uniforms = flowUniforms();
  const model = data.phys1.pulse;
  const shaderCode = pulseShader(model);
  const extrema = pulseExtrema(model);
  const originals = binding.meshes.map(mesh => {
    const original = { mesh, visible: mesh.visible, material: mesh.material };
    mesh.visible = targets.has(mesh);
    if (mesh.visible && mesh.userData.type === 'arterial' && mesh.geometry.attributes._flow_distance) {
      mesh.material = arterialMaterial(mesh, data, uniforms, shaderCode, extrema);
    }
    return original;
  });
  const spatialTargets = originals.filter(({ mesh, material }) => mesh.material !== material).length;
  const pulse = mode === 'pulswelle' ? mountPulse(panel, model) : null;
  if (pulse && spatialTargets) {
    panel.append(physiologyElement('p', 'Arterielle Druckwelle im Atlas · Lehrwert ' +
      data.vital.flowDisplay.pulseWave.arterialMetresPerSecond + ' m/s'));
  }
  if (mode === 'gefaessfluss') mountFlow(panel, data.phys1.flow);

  return {
    targets: targets.size,
    spatialTargets,
    usesVitalControls: mode !== 'gefaessfluss',
    manual: mode === 'gefaessfluss',
    caption: spatialTargets ? 'Körperkreislauf · schematische Druckwelle auf annotierten Arterien'
        : 'Körperkreislauf · Atlasgefäße ohne belegte Laufzeit pro Abschnitt',
    update(frame, _meal, paused) {
      const cardiac = cardiacFrame(data.cardiacRates, frame.heartRate, frame.heartPhase);
      const phase = pulse?.phase(cardiac, paused) ?? cardiac.phase;
      updateFlowUniforms(uniforms, cardiac, phase);
      return '';
    },
    close() {
      for (const { mesh, visible, material } of originals) {
        mesh.visible = visible;
        if (mesh.material !== material) mesh.material.dispose();
        mesh.material = material;
      }
      panel?.replaceChildren();
    },
  };
}
