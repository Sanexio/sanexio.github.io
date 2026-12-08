import * as THREE from 'three';
import { cardiacFrame, phase, vitalClock } from './vitalmodell.js';

const roles = {
  heart: ['Herz'],
  breathing: ['Lunge links', 'Lunge rechts'],
  kidney: ['Niere links', 'Niere rechts', 'Harnleiter', 'Harnblase'],
  digestion: ['Speiseröhre', 'Magen', 'Zwölffingerdarm', 'Dünndarm', 'Dickdarm', 'Gallengang'],
};
const caption = {
  heart: 'Herzoberfläche · synthetischer Phasenverlauf',
  'heart-detail': 'Originalnetze von Vorhöfen, Kammern und Klappen · modellhafte Bewegung und farbiger Klappenzustand',
  nerve: 'Nervenimpuls auf einem belegten Nervenabschnitt',
  hormone: 'Schematischer Hormontransport auf Originalgeometrie',
  breathing: 'Atemzyklus · schematische Bewegung vorhandener Lungennetze',
  circulation: 'Körpergefäße · ausgewählte Arterien (rot) und Venen (blau)',
  pulmonary: 'Lungengefäße · ausgewählte Arterien (rot) und Venen (blau)',
  kidney: 'Harnfluss · belegte Abschnitte von Nierenbecken und Harnleitern',
  digestion: 'Schlucken und zeitgeraffte Passage · Animation auf vorhandenen Organen',
  lymph: 'Lymphknoten · wandernde Hervorhebung vorhandener Knoten',
  combined: 'Gekoppelte Darstellung · Herz, Atmung, Harnfluss und Verdauung',
};
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

function route(points, hue, speed, period) {
  const shape = points.map(point => new THREE.Vector3(...point));
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(shape),
    new THREE.LineBasicMaterial({color: hue, transparent: true, opacity: .46, depthTest: false}),
  );
  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(.0036, 8, 6),
    new THREE.MeshBasicMaterial({color: hue, depthTest: false}),
  );
  pulse.renderOrder = 8;
  line.renderOrder = 7;
  const distances = [0];
  for (let i = 1; i < shape.length; i++) {
    distances.push(distances[i - 1] + shape[i - 1].distanceTo(shape[i]));
  }
  const length = distances.at(-1);
  return {
    addTo(group) { group.add(line, pulse); },
    update(time) {
      const current = period ? time % period / period * length : time * speed % length;
      let lo = 0, hi = shape.length - 1;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (distances[mid] <= current) lo = mid;
        else hi = mid;
      }
      pulse.position.lerpVectors(shape[lo], shape[hi], (current - distances[lo]) / (distances[hi] - distances[lo] || 1));
    },
  };
}

function digestionBand(mesh, rule) {
  const start = new THREE.Vector3(...rule.start);
  const direction = new THREE.Vector3(...rule.end).sub(start);
  direction.divideScalar(direction.lengthSq());
  const progress = {value: -1};
  mesh.material.onBeforeCompile = shader => {
    shader.uniforms.passageStart = {value: start};
    shader.uniforms.passageDirection = {value: direction};
    shader.uniforms.passageProgress = progress;
    shader.vertexShader = 'varying vec3 passagePosition;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\npassagePosition = (modelMatrix * vec4(position, 1.0)).xyz;',
    );
    shader.fragmentShader = 'varying vec3 passagePosition;\nuniform vec3 passageStart, passageDirection;\nuniform float passageProgress;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float d = dot(passagePosition - passageStart, passageDirection);
        float band = 1.0 - smoothstep(0.0, 0.17, abs(clamp(d, 0.0, 1.0) - passageProgress));
        totalEmissiveRadiance += vec3(0.015, 0.52, 0.31) * band;
      `);
  };
  return progress;
}

function compose(mode, layer, figure, scene, data) {
  const overlay = new THREE.Group();
  scene.add(overlay);
  const routes = [], urinary = [];
  if (mode === 'circulation' || mode === 'pulmonary') {
    for (const path of data.flows.filter(item => item.pulmonary === (mode === 'pulmonary'))) {
      routes.push(route(path.points, path.type === 'Arterie' ? 0xf13c28 : 0x254de1, data.flowSpeed[path.type]));
    }
  }
  if (figure === 'm' && (mode === 'kidney' || mode === 'combined')) {
    for (const path of data.renal.paths) urinary.push(route(path, 0xe6b708, 0, 20));
  }
  [...routes, ...urinary].forEach(path => path.addTo(overlay));

  const selections = [];
  const original = [];
  const heartBox = new THREE.Box3();
  const digestiveRules = new Map(data.digest.structures.map(rule => [rule.file, rule]));
  if (layer) layer.updateWorldMatrix(true, true);
  layer?.traverse(mesh => {
    if (!mesh.isMesh) return;
    const label = mesh.userData.label;
    const targets = mode === 'combined' ? Object.values(roles).flat() : roles[mode];
    const rule = ['digestion', 'combined'].includes(mode) && digestiveRules.get(mesh.userData.id);
    const record = {mesh, visible: mesh.visible, position: mesh.position.clone(), scale: mesh.scale.clone(), material: mesh.material};
    original.push(record);
    if (mode === 'lymph' || rule || targets?.includes(label)) {
      mesh.material = mesh.material.clone();
      mesh.material.emissive.set(mode === 'lymph' ? 0x338a52 : 0x28635e);
      const bounds = new THREE.Box3().setFromObject(mesh);
      record.center = bounds.getCenter(new THREE.Vector3());
      if (label === 'Herz') heartBox.union(bounds);
      if (rule) {
        record.digestiveRole = rule.role;
        record.band = digestionBand(mesh, rule);
      }
      selections.push(record);
    } else if (targets) {
      mesh.visible = false;
    }
  });
  const heartCenter = heartBox.isEmpty() ? null : heartBox.getCenter(new THREE.Vector3());
  return {
    targets: selections.length + routes.length + urinary.length,
    update(frame, mealTime) {
      const { seconds: time, heartRate: bpm, heartPhase, breathPhase: breath } = frame;
      const cardiac = cardiacFrame(data.cardiacRates, bpm, heartPhase);
      const beat = cardiac.force;
      const inspiration = data.vital.breathing.inspirationFraction;
      const inflation = breath < inspiration ? smooth(breath / inspiration) : 1 - smooth((breath - inspiration) / (1 - inspiration));
      const meal = mealTime === null ? -1 : time - mealTime;
      const rates = data.digest.transitHours;
      const timeScale = 3600 / data.digest.transitTimeScale;
      const swallow = data.digest.swallowSeconds;
      const durations = [swallow, rates.stomach * timeScale, rates.smallIntestine * timeScale, rates.colon * timeScale];
      const mealStages = durations.map((_, i) => durations.slice(0, i + 1).reduce((a, b) => a + b, 0));
      const mealIndex = meal < 0 ? -1 : mealStages.findIndex(t => meal < t);
      const digestiveLabel = ['Speiseröhre', 'Magen', 'Dünndarm', 'Dickdarm'][mealIndex];
      const digestiveRole = ['esophagus', 'stomach', 'small', 'colon'][mealIndex];
      const progress = mealIndex < 0 ? -1 : (meal - (mealStages[mealIndex - 1] || 0)) / durations[mealIndex];
      const fillSeconds = 500 / (62.5 / 3600 * 60);
      const renalTime = time % (fillSeconds + 6);
      const fill = renalTime <= fillSeconds ? renalTime / fillSeconds : 1 - (renalTime - fillSeconds) / 6;
      for (const item of selections) {
        const {mesh, position, scale, center} = item;
        const label = mesh.userData.label;
        if (label === 'Herz' && heartCenter) {
          const contraction = 1 - data.heart.display * beat;
          mesh.scale.copy(scale).multiplyScalar(contraction);
          const origin = mesh.parent.worldToLocal(heartCenter.clone());
          mesh.position.copy(position).sub(origin).multiplyScalar(contraction).add(origin);
          mesh.material.emissiveIntensity = .25 + .45 * beat;
        } else if (roles.breathing.includes(label)) {
          const amplitude = data.breath.displacement;
          const depth = inflation * frame.depth;
          mesh.scale.set(scale.x * (1 + amplitude.lungLateralFraction * depth), scale.y, scale.z * (1 + amplitude.lungAPFraction * depth));
          const origin = mesh.parent.worldToLocal(center.clone());
          mesh.position.set(
            position.x + (position.x - origin.x) * amplitude.lungLateralFraction * depth,
            position.y - amplitude.lungBaseDescentMetres * depth / 2,
            position.z + (position.z - origin.z) * amplitude.lungAPFraction * depth,
          );
          mesh.material.emissiveIntensity = .12 + .45 * inflation;
        } else if (mode === 'lymph') {
          mesh.material.emissiveIntensity = .3 + Math.exp(-((center.y - time % 6 / 6 * 1.65) ** 2) / .025) * 2;
        } else if (item.band || roles.digestion.includes(label)) {
          const waves = phase(frame.gutSeconds, data.vital.digestion.stomachPerMinute);
          if (item.band) {
            item.band.value = item.digestiveRole === digestiveRole ? progress : -1;
            if (item.digestiveRole === 'bile' && mealIndex >= 1) item.band.value = time % data.digest.bileVisualPeriodSeconds / data.digest.bileVisualPeriodSeconds;
          }
          mesh.material.emissiveIntensity = label === digestiveLabel ? .45 + .5 * Math.sin(Math.PI * waves) : .18;
        } else if (label === 'Harnblase') {
          mesh.material.emissive.set(0xd4a01a);
          mesh.material.emissiveIntensity = .1 + fill;
        } else {
          mesh.material.emissiveIntensity = .22 + .2 * inflation;
        }
      }
      routes.forEach(path => path.update(frame.flowTime));
      urinary.forEach(path => path.update(time));
      if (mode === 'heart') return cardiac.label;
      if (mode === 'breathing') return breath < inspiration ? 'Einatmung' : 'Ausatmung';
      if (mode === 'digestion') return digestiveLabel || (meal < 0 ? 'Schlucken startet die Passage' : 'Durchlauf abgeschlossen');
      if (mode === 'kidney') return 'Harnblase · ' + Math.round(500 * fill) + ' / 500 ml · Zeitraffer ×60';
      return '';
    },
    close() {
      scene.remove(overlay);
      overlay.traverse(node => { node.geometry?.dispose(); node.material?.dispose(); });
      for (const item of original) {
        const {mesh, visible, position, scale, material} = item;
        if (mesh.material !== material) mesh.material.dispose();
        mesh.material = material;
        mesh.position.copy(position);
        mesh.scale.copy(scale);
        mesh.visible = visible;
      }
    },
  };
}

export function mountPhysiology({scene, open, restore}) {
  const find = id => document.getElementById(id);
  const selector = find('physio-ablauf'), status = find('physio-status'), phaseText = find('physio-phase');
  const pause = find('physio-pause'), swallow = find('physio-bissen'), pulse = find('puls'), breath = find('atem');
  const panel = find('vital-werte');
  const outputs = ['puls', 'atem', 'tiefe', 'hzv', 'darm'].map(key => find('vital-' + key));
  const decimal = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
  function values(frame) {
    const texts = [
      decimal.format(frame.heartRate) + ' / min',
      decimal.format(frame.respiratoryRate) + ' / min',
      Math.round(frame.depth * 100) + ' %',
      decimal.format(frame.output) + ' l/min',
      decimal.format(frame.gut * 100) + ' %',
    ];
    outputs.forEach((element, i) => { if (element.textContent !== texts[i]) element.textContent = texts[i]; });
  }
  const labels = () => {
    pulse.parentNode.querySelector('output').value = pulse.value + ' / min';
    breath.parentNode.querySelector('output').value = breath.value + ' / min';
  };
  pulse.addEventListener('input', labels);
  breath.addEventListener('input', labels);
  labels();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pending, active, animation, activePanel, clock, vital, generation = 0;
  let frame;
  function preset(rest) {
    if (!vital) return;
    pulse.value = rest ? vital.defaults.heartRate : vital.digestion.coupling.loadHeartRate;
    breath.value = rest ? vital.defaults.respiratoryRate : vital.breathing.loadRate;
    labels();
  }
  find('vital-ruhe').addEventListener('click', () => preset(true));
  find('vital-last').addEventListener('click', () => preset(false));
  async function load(name) {
    const response = await fetch(new URL(name, import.meta.url));
    if (!response.ok) throw new Error('Zyklusdaten nicht erreichbar');
    return response.json();
  }
  let previous, paused = false, meal = null;

  function stop(restoreLayer) {
    generation++;
    animation?.close();
    if (activePanel) activePanel.hidden = true;
    activePanel = null;
    animation = null;
    active = null;
    selector.value = '';
    status.textContent = phaseText.textContent = '';
    delete status.dataset.targets;
    find('herz-auswahl').hidden = true;
    panel.hidden = find('physio-puls').hidden = find('physio-atem').hidden = pause.hidden = swallow.hidden = true;
    restore(restoreLayer);
  }

  selector.addEventListener('change', async () => {
    const mode = selector.value;
    stop(!mode);
    if (!mode) return;
    selector.value = mode;
    const mine = generation;
    status.textContent = 'Ablauf wird geladen …';
    try {
      pending ||= Promise.all([
        load('./physiologie-daten.json'), load('./vitalkopplung.json'), load('./vitalherzphasen.json'),
      ]).then(([data, vital, cardiac]) => {
        if (cardiac.rates.length !== 191) throw new Error('Unvollständige Herzphasen');
        return { ...data, vital, cardiacRates: cardiac.rates };
      }).catch(error => { pending = null; throw error; });
      const data = await pending;
      if (mine !== generation) return;
      const composition = await open(mode, data);
      if (mine !== generation) {
        composition?.animation?.close();
        return;
      }
      if (!composition) {
        const figure = mode === 'hormone' ? 'weibliche' : 'männliche';
        status.textContent = 'Dieser Ablauf ist für die ' + figure + ' Referenzfigur verfügbar.';
        return;
      }
      animation = composition.animation ?? compose(mode, composition.layer, composition.figure, scene, data);
      find('herz-auswahl').hidden = mode !== 'heart-detail';
      activePanel = composition.panel;
      if (activePanel) activePanel.hidden = false;
      active = mode;
      previous = undefined;
      vital = data.vital;
      clock = vitalClock(vital);
      frame = clock.advance(0, Number(pulse.value), Number(breath.value));
      meal = mode === 'combined' ? 0 : null;
      paused = reducedMotion.matches;
      pause.textContent = paused ? 'Fortsetzen' : 'Pausieren';
      pause.hidden = false;
      swallow.hidden = !['digestion', 'combined'].includes(mode);
      panel.hidden = find('physio-puls').hidden = find('physio-atem').hidden = false;
      status.textContent = animation.targets ? (animation.caption ?? caption[mode]) : 'In dieser Figur ohne passendes Netz.';
      status.dataset.targets = animation.targets;
    } catch (error) {
      if (mine !== generation) return;
      console.error(error);
      stop(true);
      status.textContent = 'Der Ablauf konnte nicht geladen werden.';
    }
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    previous = undefined;
    pause.textContent = paused ? 'Fortsetzen' : 'Pausieren';
  });
  swallow.addEventListener('click', () => { meal = frame.seconds; });
  document.addEventListener('visibilitychange', () => { previous = undefined; });
  return {
    stop,
    tick(now) {
      if (!active) return;
      const dt = !paused && !document.hidden && previous !== undefined ? (now - previous) / 1000 : 0;
      previous = now;
      frame = clock.advance(dt, Number(pulse.value), Number(breath.value));
      values(frame);
      const message = animation.update(frame, meal);
      if (phaseText.textContent !== message) phaseText.textContent = message;
    },
  };
}
