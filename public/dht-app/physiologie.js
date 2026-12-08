import * as THREE from 'three';
import { cardiacFrame, phase, vitalClock } from './vitalmodell.js';
import { breathAmount, renalAppearance, renalRibbons, thoraxMaterial, thoraxPosition, urinaryCycle } from './organbewegung.js';
import { femaleDigestiveRules, installPeristalsis } from './darmbewegung.js';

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

function route(points, hue, speed, breathe) {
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
    update(time, amount) {
      const current = time * speed % length;
      if (breathe) {
        const positions = line.geometry.getAttribute('position');
        shape.forEach((base, i) => {
          const moved = breathe(base, amount);
          positions.setXYZ(i, moved.x, moved.y, moved.z);
        });
        positions.needsUpdate = true;
      }
      let lo = 0, hi = shape.length - 1;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (distances[mid] <= current) lo = mid;
        else hi = mid;
      }
      pulse.position.lerpVectors(shape[lo], shape[hi], (current - distances[lo]) / (distances[hi] - distances[lo] || 1));
      if (breathe) pulse.position.copy(breathe(pulse.position, amount));
    },
  };
}

function compose(mode, layer, figure, scene, data, renalControls) {
  const overlay = new THREE.Group();
  scene.add(overlay);
  const routes = [];
  const pulmonary = mode === 'pulmonary';
  const respiratory = { value: 0 };
  const peristalsis = { value: 0 };
  const bladderLevel = { value: 0 };
  const clock = { wall: { value: 0 }, meal: { value: -1 } };
  const renal = figure === 'm' && (mode === 'kidney' || mode === 'combined');
  const cycle = renal ? urinaryCycle() : null;
  let previousTime = 0;
  if (mode === 'circulation' || pulmonary) {
    for (const path of data.flows.filter(item => item.pulmonary === pulmonary)) {
      const deform = pulmonary ? (point, amount) => thoraxPosition(point, amount, data.breath.displacement) : null;
      routes.push(route(path.points, path.type === 'Arterie' ? 0xf13c28 : 0x254de1, data.flowSpeed[path.type], deform));
    }
  }
  for (const path of routes) path.addTo(overlay);
  if (renal) overlay.add(renalRibbons(data.urinary, respiratory, peristalsis));

  const selections = [];
  const original = [];
  const heartBox = new THREE.Box3();
  if (layer) layer.updateWorldMatrix(true, true);
  const usesDigestion = mode === 'digestion' || mode === 'combined';
  const digestiveRules = usesDigestion && figure === 'w' && layer
    ? femaleDigestiveRules(layer, data.motion.digestion)
    : new Map(data.digest.structures.map(rule => [rule.file, rule]));
  const renalRules = new Map(data.urinary.structures.map(rule => [rule.file, rule.role]));
  layer?.traverse(mesh => {
    if (!mesh.isMesh) return;
    const label = mesh.userData.label;
    const targets = mode === 'combined' ? Object.values(roles).flat() : roles[mode];
    const rule = usesDigestion && digestiveRules.get(mesh.userData.id);
    const renalRole = renal && renalRules.get(mesh.userData.id);
    const record = {mesh, visible: mesh.visible, position: mesh.position.clone(), scale: mesh.scale.clone(), material: mesh.material, geometry: mesh.geometry};
    original.push(record);
    if (pulmonary) {
      mesh.material = thoraxMaterial(mesh, respiratory, data.breath.displacement);
    } else if (mode === 'lymph' || rule || renalRole || targets?.includes(label)) {
      mesh.material = mesh.material.clone();
      mesh.material.emissive.set(mode === 'lymph' ? 0x338a52 : 0x28635e);
      const bounds = new THREE.Box3().setFromObject(mesh);
      record.center = bounds.getCenter(new THREE.Vector3());
      if (label === 'Herz') heartBox.union(bounds);
      if (rule) {
        record.digestiveRole = rule.role;
        record.band = { value: -1 };
        mesh.geometry = mesh.geometry.clone();
        installPeristalsis(mesh, rule, data.motion.digestion, clock, record.band);
      }
      if (renalRole) renalAppearance(mesh, bladderLevel, renalRole === 'bladder');
      selections.push(record);
    } else if (targets) {
      mesh.visible = false;
    }
  });
  const heartCenter = heartBox.isEmpty() ? null : heartBox.getCenter(new THREE.Vector3());
  return {
    targets: selections.length + routes.length + (renal ? data.urinary.paths.length : 0),
    renal: cycle,
    spatialTargets: selections.filter(item => item.band).length,
    update(frame, mealTime) {
      const { seconds: time, heartRate: bpm, heartPhase, breathPhase: breath } = frame;
      const cardiac = cardiacFrame(data.cardiacRates, bpm, heartPhase);
      const beat = cardiac.force;
      const inspiration = data.vital.breathing.inspirationFraction;
      const inflation = breath < inspiration ? smooth(breath / inspiration) : 1 - smooth((breath - inspiration) / (1 - inspiration));
      respiratory.value = breathAmount(frame, inspiration);
      const meal = mealTime === null ? -1 : time - mealTime;
      clock.wall.value = frame.gutSeconds;
      clock.meal.value = meal;
      const urinary = cycle?.advance(time - previousTime, Number(renalControls.rate.value));
      previousTime = time;
      if (urinary) {
        const { yMin, yMax } = data.urinary.bladder;
        peristalsis.value = urinary.wave;
        bladderLevel.value = urinary.volume <= 0 ? yMin - .001 : yMin + (yMax - yMin) * urinary.volume / urinary.capacity;
        renalControls.empty.disabled = urinary.emptying || urinary.volume <= 0;
      }
      const rates = data.digest.transitHours;
      const timeScale = 3600 / data.digest.transitTimeScale;
      const swallow = data.digest.swallowSeconds;
      const durations = [swallow, rates.stomach * timeScale, rates.smallIntestine * timeScale, rates.colon * timeScale];
      const mealStages = durations.map((_, i) => durations.slice(0, i + 1).reduce((a, b) => a + b, 0));
      const mealIndex = meal < 0 ? -1 : mealStages.findIndex(t => meal < t);
      const digestiveLabel = ['Speiseröhre', 'Magen', 'Dünndarm', 'Dickdarm'][mealIndex];
      const digestiveRole = ['esophagus', 'stomach', 'small', 'colon'][mealIndex];
      const progress = mealIndex < 0 ? -1 : (meal - (mealStages[mealIndex - 1] || 0)) / durations[mealIndex];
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
        } else if (renal && label === 'Harnblase') {
          mesh.material.emissiveIntensity = 0;
        } else {
          mesh.material.emissiveIntensity = .22 + .2 * inflation;
        }
      }
      routes.forEach(path => path.update(frame.flowTime, respiratory.value));
      if (mode === 'heart') return cardiac.label;
      if (mode === 'breathing' || pulmonary) return breath < inspiration ? 'Einatmung' : 'Ausatmung';
      if (mode === 'digestion') return digestiveLabel || (meal < 0 ? 'Schlucken startet die Passage' : 'Durchlauf abgeschlossen');
      if (urinary) return 'Harnblase · ' + Math.round(urinary.volume) + ' / ' + urinary.capacity
        + ' ml · ' + (urinary.emptying ? 'Entleerung' : 'Füllung') + ' · Zeitraffer ×' + urinary.timeLapse;
      if (mode === 'kidney') return 'Harnwege · schematische Harnflussdarstellung für die männliche Referenz verfügbar.';
      return '';
    },
    close() {
      scene.remove(overlay);
      overlay.traverse(node => { node.geometry?.dispose(); node.material?.dispose(); });
      for (const item of original) {
        const {mesh, visible, position, scale, material, geometry} = item;
        if (mesh.geometry !== geometry) mesh.geometry.dispose();
        mesh.geometry = geometry;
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
  const renalControls = { rate: find('harn-rate'), empty: find('harn-entleeren'), panel: find('harn-bedienung') };
  renalControls.empty.addEventListener('click', () => animation?.renal?.empty());
  renalControls.rate.addEventListener('input', () => { find('harn-rate-wert').value = renalControls.rate.value + ' ml/h'; });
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
    delete status.dataset.spatialTargets;
    renalControls.panel.hidden = true;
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
        load('./organbewegung.json'), load('./harnwege.json'),
      ]).then(([data, vital, cardiac, motion, urinary]) => {
        if (cardiac.rates.length !== 191) throw new Error('Unvollständige Herzphasen');
        return { ...data, vital, cardiacRates: cardiac.rates, motion, urinary };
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
      animation = composition.animation ?? compose(mode, composition.layer, composition.figure, scene, data, renalControls);
      renalControls.panel.hidden = !animation.renal;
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
      if (animation.spatialTargets) status.dataset.spatialTargets = animation.spatialTargets;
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
