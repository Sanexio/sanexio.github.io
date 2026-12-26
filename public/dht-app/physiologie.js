import { loadPhysiologyBase, loadPhysiologyModels } from './physiologie-datensaetze.js';
import { appendStructureLinks } from './physiologie-fachansicht.js';
import { mountPhysiologyAnimation } from './physiologie-animation.js';
import { mountMolekulareRechenkette } from './molekulare-rechenketten.js';
import * as THREE from 'three';
import { sampleCardiacCycle } from './cardiac-cycle.js';
import { cardiacFrame, phase, vitalClock } from './vitalmodell.js';
import { dht_twin_lymph_wave } from './twin-math.js';
import { breathAmount, renalAppearance, renalRibbons, thoraxMaterial, urinaryCycle } from './organbewegung.js';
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

function compose(mode, layer, figure, scene, data, renalControls, femaleIDs) {
  const overlay = new THREE.Group();
  scene.add(overlay);
  const pulmonary = mode === 'pulmonary';
  const respiratory = { value: 0 };
  const peristalsis = { value: 0 };
  const bladderLevel = { value: 0 };
  const clock = { wall: { value: 0 }, meal: { value: -1 } };
  const renal = figure === 'm' && (mode === 'kidney' || mode === 'combined');
  const cycle = renal ? urinaryCycle() : null;
  let previousTime = 0;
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
  const targets = mode === 'combined' ? Object.values(roles).flat() : roles[mode];
  layer?.traverse(mesh => {
    if (!mesh.isMesh) return;
    const label = mesh.userData.label;
    const rule = usesDigestion && digestiveRules.get(mesh.userData.id);
    const renalRole = renal && renalRules.get(mesh.userData.id);
    const record = {mesh, visible: mesh.visible, position: mesh.position.clone(), scale: mesh.scale.clone(), material: mesh.material, geometry: mesh.geometry};
    original.push(record);
    const selected = rule || (femaleIDs ? femaleIDs.has(mesh.userData.id) : renalRole || targets?.includes(label));
    if (pulmonary) {
      mesh.material = thoraxMaterial(mesh, respiratory, data.breath.displacement);
    } else if (mode === 'lymph' || selected) {
      mesh.material = mesh.material.clone();
      mesh.material.emissive.set(mode === 'lymph' ? 0x338a52 : 0x28635e);
      const bounds = new THREE.Box3().setFromObject(mesh);
      record.center = bounds.getCenter(new THREE.Vector3());
      record.heart = femaleIDs ? mode === 'heart' : label === 'Herz';
      record.breathing = femaleIDs ? mode === 'breathing' : roles.breathing.includes(label);
      if (record.heart) heartBox.union(bounds);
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
    targets: selections.length + (renal ? data.urinary.paths.length : 0),
    renal: cycle,
    spatialTargets: selections.filter(item => item.band).length,
    update(frame, mealTime) {
      const { seconds: time, heartRate: bpm, heartPhase, breathPhase: breath } = frame;
      const cardiac = cardiacFrame(data.cardiacRates, bpm, heartPhase);
      if (femaleIDs && !selections.length) return '';
      const femaleCycle = femaleIDs && mode === 'heart' ? sampleCardiacCycle(heartPhase, bpm) : null;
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
        if (item.heart && heartCenter) {
          const beat = femaleCycle
            ? (['female:node:676', 'female:node:678'].includes(mesh.userData.id) ? femaleCycle.atrial : femaleCycle.ventricular)
            : cardiac.force;
          const contraction = 1 - data.heart.display * beat;
          mesh.scale.copy(scale).multiplyScalar(contraction);
          const origin = mesh.parent.worldToLocal(heartCenter.clone());
          mesh.position.copy(position).sub(origin).multiplyScalar(contraction).add(origin);
          mesh.material.emissiveIntensity = .25 + .45 * beat;
        } else if (item.breathing) {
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
          mesh.material.emissiveIntensity = dht_twin_lymph_wave(time, center.y);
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
      if (mode === 'heart') return femaleCycle?.phaseName ?? cardiac.label;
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

export function mountPhysiology({scene, open, restore, openStructure}) {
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
  let pending, active, animation, activePanel, closeAblauf, clock, vital, generation = 0;
  let frame;
  function preset(rest) {
    if (!vital) return;
    pulse.value = rest ? vital.defaults.heartRate : vital.digestion.coupling.loadHeartRate;
    breath.value = rest ? vital.defaults.respiratoryRate : vital.breathing.loadRate;
    labels();
    animation?.controlsChanged?.();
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
    closeAblauf?.();
    closeAblauf = null;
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
    return restore(restoreLayer);
  }

  selector.addEventListener('change', async event => {
    const mode = selector.value;
    const activation = event.detail ?? { previousFocus: document.activeElement };
    const disabled = selector.selectedOptions[0]?.disabled;
    stop(!mode || disabled);
    if (!mode || disabled) return;
    selector.value = mode;
    const mine = generation;
    status.textContent = 'Ablauf wird geladen …';
    try {
      pending ||= loadPhysiologyBase(load).catch(error => { pending = null; throw error; });
      const data = await pending;
      if (mine !== generation) return;
      const { rechenkette, fachmodell, phys1, modelle, ablaufdaten } = await loadPhysiologyModels(mode, load);
      if (mine !== generation) return;
      const composition = await open(mode, { ...data, phys1, rechenkette, fachmodell }, activation);
      if (mine !== generation) {
        composition?.animation?.close();
        return;
      }
      if (composition?.unavailable) {
        selector.value = '';
        status.textContent = composition.unavailable;
        composition.notify();
        return;
      }
      if (!composition) {
        const figure = mode === 'hormone' ? 'weibliche' : 'männliche';
        status.textContent = 'Dieser Ablauf ist für die ' + figure + ' Referenzfigur verfügbar.';
        return;
      }
      animation = composition.animation ?? compose(mode, composition.layer, composition.figure, scene, data, renalControls, composition.femaleIDs);
      renalControls.panel.hidden = !animation.renal && mode !== 'hormone-examples';
      renalControls.empty.hidden = mode === 'hormone-examples';
      find('herz-auswahl').hidden = mode !== 'heart-detail';
      activePanel = composition.panel;
      if (activePanel) {
        if (ablaufdaten) closeAblauf = mountPhysiologyAnimation(activePanel, ablaufdaten.ablauf);
        activePanel.hidden = false;
        activePanel.querySelector('[data-physio-close]')?.addEventListener('click', () => {
          stop(true);
          (find('physio-' + mode + '-open') ?? selector).focus();
        });
        activePanel.querySelector('[data-pulse-pause]')?.addEventListener('click', () => pause.click());
        if (modelle.length) {
          appendStructureLinks(activePanel, modelle, openStructure);
          for (const model of modelle) mountMolekulareRechenkette(activePanel, model, openStructure);
          const heading = activePanel.querySelector('h3');
          heading?.setAttribute('tabindex', '-1');
          heading?.focus({ preventScroll: mode !== 'pulswelle' && !fachmodell });
        }
      }
      active = mode;
      previous = undefined;
      if (!vital) {
        pulse.value = data.vital.defaults.heartRate;
        breath.value = data.vital.defaults.respiratoryRate;
        labels();
      }
      vital = data.vital;
      clock = vitalClock(vital, { nativeFrames: true });
      outputs[3].title = 'Lehrmodell mit Füllungsgrenze ab ' + vital.cardiac.fillingLimitHeartRate + ' Schlägen/min.';
      frame = clock.advance(0, Number(pulse.value), Number(breath.value));
      meal = mode === 'combined' ? 0 : null;
      paused = reducedMotion.matches;
      pause.textContent = paused ? 'Fortsetzen' : 'Pausieren';
      pause.hidden = animation.manual === true || mode === 'pulswelle';
      swallow.hidden = !['digestion', 'combined'].includes(mode);
      panel.hidden = find('physio-puls').hidden = find('physio-atem').hidden = animation.usesVitalControls === false;
      const statusCaption = animation.caption ?? caption[mode] ??
        (fachmodell ?? rechenkette)?.titel ?? ablaufdaten?.ablauf.titel;
      status.textContent = animation.manual || animation.targets ? statusCaption : composition.figure === 'w'
        ? 'Für diese Funktionsansicht ist kein gesichertes Netz im weiblichen Modell vorhanden.'
        : 'In dieser Figur ohne passendes Netz.';
      status.dataset.targets = animation.targets;
      if (animation.spatialTargets) status.dataset.spatialTargets = animation.spatialTargets;
      animation.shown?.();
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
      const effective = animation.effectiveReadings;
      frame = clock.advance(dt, effective?.hr ?? Number(pulse.value), effective?.rr ?? Number(breath.value));
      values(frame);
      const message = animation.update(frame, meal, paused);
      if (phaseText.textContent !== message) phaseText.textContent = message;
    },
  };
}
