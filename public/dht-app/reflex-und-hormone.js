import * as THREE from 'three';
import {
  dht_twin_reflex_timing, dht_twin_reflex_phase, dht_twin_reflex_progress,
  dht_twin_hormone_arrival, dht_twin_hormone_blood_age, dht_twin_hormone_phase,
  dht_twin_hormone_effect, dht_twin_hormone_vital_factor,
  dht_twin_ovarian_signal, dht_twin_ovarian_phase, dht_twin_testosterone_feedback,
} from './twin-math.js';

const nerve = 'nerven/femoralis-r';
const cord = 'nerven/rueckenmark';
const patella = 'modelle/skelett/TA2-1390-R/lod0.glb';
const quadriceps = ['2614','2618','2619','2620'].map(id => 'modelle/muskulatur/TA2-' + id + '-R/lod0.glb');
const context = ['nerven/lendekreuzgeflecht-r','nerven/spinalwurzeln-r'];
const coordinates = ['x','y','z'];
const centroid = points => points.reduce((point, next) => point.add(next), new THREE.Vector3()).divideScalar(points.length);
const median = values => {
  values.sort((a,b) => a-b);
  return (values[(values.length - 1) >> 1] + values[values.length >> 1]) / 2;
};

export function reflexRoute(points) {
  const patellar = points.get(patella), femoral = points.get(nerve), spinal = points.get(cord);
  if (!patellar?.length || !femoral?.length || !spinal?.length || quadriceps.some(id => !points.get(id)?.length)) return null;
  const low = patellar.reduce((minimum, p) => Math.min(minimum, p.y), Infinity);
  const pole = patellar.filter(p => p.y <= low + .005);
  const tap = new THREE.Vector3(centroid(pole).x, low, pole.reduce((max,p) => Math.max(max,p.z),-Infinity));
  const bounds = new THREE.Box3().setFromPoints(femoral);
  const bins = Array.from({length:Math.max(1,Math.ceil((bounds.max.y-bounds.min.y)/.02))}, () => []);
  for (const point of femoral) bins[Math.min(bins.length-1,Math.floor((point.y-bounds.min.y)/.02))].push(point);
  const line = bins.filter(bin => bin.length >= 2).map(bin => new THREE.Vector3(...coordinates.map(key => median(bin.map(p => p[key])))));
  if (line.length < 3 || !(line[0].y > tap.y) || !(line.at(-1).y > line[0].y)) return null;
  const middle = (tap.y + line[0].y) / 2;
  const belly = quadriceps.flatMap(id => points.get(id)).filter(p => Math.abs(p.y-middle) <= .03);
  if (!belly.length) return null;
  const muscle = centroid(belly);
  const lowestCord = spinal.reduce((min,p) => Math.min(min,p.y),Infinity);
  let largest = 0, selected;
  for (let i=0;i<20;i++) {
    const slab = spinal.filter(p => p.y >= lowestCord + i*.01 && p.y < lowestCord+(i+1)*.01);
    if (slab.length < 8) continue;
    const size = new THREE.Box3().setFromPoints(slab).getSize(new THREE.Vector3());
    if (size.x + size.z > largest + 1e-9) {
      largest = size.x + size.z;
      selected = slab;
    }
  }
  if (!selected) return null;
  const synapse = centroid(selected);
  return {
    tap, synapse,
    afferent: [tap,muscle,...line,synapse],
    efferent: [synapse,...line.slice().reverse(),muscle],
  };
}

const reflexTiming = Array.from({ length: 5 }, (_, component) => dht_twin_reflex_timing(component));
const reflexCaptions = ['Schlag auf die Kniescheibensehne',
  'Afferent: Muskelspindel → N. femoralis → Rückenmark',
  'Umschaltung im Rückenmark (L2–L4)', 'Efferent: Rückenmark → N. femoralis → Muskel',
  'M. quadriceps femoris zuckt', 'Ruhe'];

export function reflexSequence(panel, close) {
  const lifecycle = new AbortController();
  const options = {signal: lifecycle.signal};
  const back = panel.querySelector('[data-reflex-back]');
  const next = panel.querySelector('[data-reflex-next]');
  const phase = panel.querySelector('[data-reflex-phase]');
  const progress = panel.querySelector('progress');
  let index = 0;
  function display() {
    const focused = document.activeElement;
    phase.textContent = reflexCaptions[index];
    progress.value = index + 1;
    back.disabled = index === 0;
    next.disabled = index === reflexCaptions.length - 1;
    if (focused === back && back.disabled) next.focus();
    if (focused === next && next.disabled) back.focus();
  }
  back.addEventListener('click', () => { index--; display(); }, options);
  next.addEventListener('click', () => { index++; display(); }, options);
  panel.querySelector('[data-reflex-close]').addEventListener('click', close, options);
  display();
  return {
    targets: 0,
    manual: true,
    usesVitalControls: false,
    caption: 'Patellarsehnenreflex · schematisch',
    update: () => '',
    close: () => lifecycle.abort(),
  };
}

export function reflexCycle(afferentLength, efferentLength) {
  const [tap, synapse, contraction, rest, speed] = reflexTiming;
  const phases = [tap, afferentLength / speed, synapse, efferentLength / speed, contraction, rest];
  const duration = phases.reduce((total, seconds) => total + seconds, 0);
  return {
    duration,
    sample(time) {
      let seconds = Number.isFinite(time) ? time % duration : 0;
      if (seconds < 0) seconds += duration;
      const phase = dht_twin_reflex_phase(seconds, ...phases.slice(0, -1));
      const progress = dht_twin_reflex_progress(seconds, phase, ...phases);
      return { phase, progress, bump: Math.sin(Math.PI * progress) };
    },
  };
}

function tube(path, radius, offset) {
  const ring = 8;
  const length = path.getLength();
  const samples = Math.max(2, Math.floor(length / .003));
  const positions = [], indices = [];
  let previousSide = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const a = path.getPoint(Math.max(0, t - .004 / length));
    const b = path.getPoint(Math.min(1, t + .004 / length));
    const tangent = b.sub(a).normalize();
    if (tangent.lengthSq() === 0) tangent.set(0, 1, 0);
    const side = tangent.clone().cross(forward);
    if (side.lengthSq() < 1e-8) side.copy(previousSide);
    side.normalize();
    previousSide = side;
    const up = side.clone().cross(tangent).normalize();
    const center = path.getPoint(t).addScaledVector(side, offset);
    for (let k = 0; k < ring; k++) {
      const angle = k / ring * 2 * Math.PI;
      positions.push(...center.clone().addScaledVector(side, radius * Math.cos(angle))
        .addScaledVector(up, radius * Math.sin(angle)).toArray());
      if (i > 0) {
        const a = (i - 1) * ring, b = i * ring, next = (k + 1) % ring;
        indices.push(a + k, b + k, b + next, a + k, b + next, a + next);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

function track(root, points, color, pulseColor, offset = 0) {
  const path = new THREE.CurvePath();
  for (let i = 1; i < points.length; i++) {
    if (points[i - 1].distanceToSquared(points[i]) < 1e-18) continue;
    path.add(new THREE.LineCurve3(points[i - 1], points[i]));
  }
  const line = new THREE.Mesh(tube(path, .0016, offset),
    new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false,
      side: THREE.DoubleSide, opacity: .475 }));
  const pulse = Array.from({ length: 6 }, (_, index) => {
    const particle = marker(root, .0068 - .0008 * index, pulseColor);
    particle.material.opacity = .95 * (1 - .15 * index);
    particle.visible = false;
    return particle;
  });
  line.renderOrder = 8;
  root.add(line);
  return { length: path.getLength(), line,
    update(progress) {
      for (const [index, particle] of pulse.entries()) {
        const distance = progress === null ? -1 : progress * this.length - .012 * index;
        particle.visible = distance >= 0;
        if (particle.visible) particle.position.copy(path.getPoint(distance / this.length));
      }
    },
  };
}

function marker(root, radius, color) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8),
    new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true }));
  mesh.renderOrder = 9;
  root.add(mesh);
  return mesh;
}

export function reflexDisplay(layers, scene) {
  const include = new Set([nerve,cord,patella,...quadriceps,...context]);
  const points = new Map(), templates = [];
  for (const layer of layers) {
    layer.updateWorldMatrix(true,true);
    layer.traverse(mesh => {
      const id = mesh.userData.id;
      if (!mesh.isMesh || !include.has(id)) return;
      const position = mesh.geometry.getAttribute('position');
      const reference = [];
      for (let i=0;i<position.count;i++) {
        reference.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
      }
      if (reference.length >= (points.get(id)?.length ?? 0)) points.set(id, reference);
      templates.push({id,mesh});
    });
  }
  const route = reflexRoute(points);
  if (!route) return null;
  const root = new THREE.Group();
  scene.add(root);
  const registeredMeshes = templates.map(({id,mesh}) => {
    const shape = new THREE.Mesh(mesh.geometry,mesh.material.clone());
    mesh.matrixWorld.decompose(shape.position,shape.quaternion,shape.scale);
    root.add(shape);
    return {id,shape,position:shape.position.clone(),scale:shape.scale.clone()};
  });
  const muscles = registeredMeshes.filter(item => quadriceps.includes(item.id));
  for (const item of muscles) {
    const cloud = points.get(item.id);
    item.pivot = centroid(cloud);
    item.pivot.y = new THREE.Box3().setFromPoints(cloud).max.y;
    item.shape.material.emissive.set(0xff7330);
  }
  const a = track(root, route.afferent, 0x338cff, 0xb3e5ff);
  const e = track(root, route.efferent, 0xff6b1f, 0xffd959, .0038);
  const tap = marker(root, .008, 0xfff2b3);
  const synapse = marker(root, .0075, 0xcc80ff);
  tap.position.copy(route.tap);
  synapse.position.copy(route.synapse);
  const cycle = reflexCycle(a.length, e.length);
  let previous, elapsed = 0;
  const factor = new THREE.Vector3();
  return {
    targets: points.size,
    bounds: new THREE.Box3().setFromPoints(route.afferent).expandByScalar(.035),
    caption: 'Patellarsehnenreflex · männliche Referenz · schematische Zeitlupe',
    update(frame) {
      if (previous !== undefined) elapsed += Math.max(0, Math.min(frame.seconds - previous, .25));
      previous = frame.seconds;
      const { phase: index, progress, bump } = cycle.sample(elapsed);
      a.update(index === 1 ? progress : null);
      e.update(index === 3 ? progress : null);
      a.line.material.opacity = .95 * (index <= 1 ? 1 : .5);
      e.line.material.opacity = .95 * (index === 3 || index === 4 ? 1 : .5);
      const tapBump = index === 0 ? bump : 0;
      const synapseBump = index === 2 ? bump : 0;
      tap.material.opacity = .95 * (.4 + .6 * tapBump);
      synapse.material.opacity = .95 * (.4 + .6 * synapseBump);
      tap.scale.setScalar(1 + 1.4 * tapBump);
      synapse.scale.setScalar(1 + 1.6 * synapseBump);
      const twitch = index === 4 ? bump : 0;
      factor.set(1+.06*twitch,1-.03*twitch,1+.06*twitch);
      for (const item of muscles) {
        item.shape.position.copy(item.position).sub(item.pivot).multiply(factor).add(item.pivot);
        item.shape.scale.copy(item.scale).multiply(factor);
        item.shape.material.emissiveIntensity = .55*twitch;
      }
      return reflexCaptions[index];
    },
    close() {
      root.removeFromParent();
      for (const node of root.children) {
        node.material?.dispose();
        if (!registeredMeshes.some(item => item.shape === node)) node.geometry?.dispose();
      }
    },
  };
}

const scenarios = {
  adrenalin: { model:0, route:'Nebenniere → vorhandene Flussabschnitte → Herz / Lunge' },
  insulin: { model:1, route:'Bauchspeicheldrüse → vorhandene Flussabschnitte → Leber' },
  adh: { model:2, route:'Hypophyse → vorhandene Flussabschnitte → Niere' },
};

const hormoneCaptions = ['Freisetzung im Modell', 'Transport im Modell',
  'Ankunft am Ziel', 'Wirkung', 'Rückkehr zum Ausgangswert', 'Ausgangswerte wiederhergestellt'];

export function createHormoneTrace() {
  let choice, baseline, readings, bloodAge = 0, elapsed = 0, arrivedAt = null;
  let completed = false;

  function stop(nextBaseline = baseline) {
    baseline = nextBaseline;
    readings = baseline && { ...baseline };
    choice = undefined;
    completed = true;
  }
  return {
    get state() {
      const effect = choice ? dht_twin_hormone_effect(elapsed, arrivedAt ?? -1) : 0;
      return { choice, readings, bloodAge, elapsed, arrivedAt, completed, effect };
    },
    start(next, before) {
      if (!Object.hasOwn(scenarios, next)) throw new Error('Unbekanntes schematisches Hormonbeispiel.');
      choice = next;
      baseline = { ...before };
      readings = { ...baseline };
      bloodAge = elapsed = 0;
      arrivedAt = null;
      completed = false;
    },
    stop,
    advance(seconds, heartActive) {
      if (!choice || !Number.isFinite(seconds) || seconds <= 0) return;
      elapsed += seconds;
      const { model } = scenarios[choice];
      bloodAge = dht_twin_hormone_blood_age(bloodAge, seconds, readings.hr, heartActive ? 1 : 0);
      if (arrivedAt === null && bloodAge >= dht_twin_hormone_arrival(model)) arrivedAt = elapsed;
      if (dht_twin_hormone_phase(elapsed, arrivedAt ?? -1) === 5) {
        stop();
        return;
      }
      const { effect } = this.state;
      readings = {
        hr: baseline.hr * dht_twin_hormone_vital_factor(model, 0, effect),
        rr: baseline.rr * dht_twin_hormone_vital_factor(model, 1, effect),
        urine: baseline.urine * dht_twin_hormone_vital_factor(model, 2, effect),
      };
    },
  };
}

function mountReproductiveHormones(details, female, openCycle) {
  const disclosure = details.querySelector('button');
  const content = details.querySelector('#reproduktive-hormonregler');
  const slider = details.querySelector('input');
  const status = details.querySelector('[data-hormone-phase]');
  const signals = details.querySelector('[data-hormone-signale]');
  const source = details.querySelector('[data-hormone-quelle]');
  if (female && openCycle) {
    disclosure.textContent = 'Ovarialzyklus';
    disclosure.addEventListener('click', openCycle);
    return () => disclosure.removeEventListener('click', openCycle);
  }
  const phases = ['Menstruation', 'Follikelphase', 'Um den Eisprung', 'Lutealphase'];
  const names = female ? ['Estradiol', 'LH', 'Progesteron'] : ['LH-Antwort'];
  const measurements = names.map(name => {
    const row = document.createElement('label');
    const value = document.createElement('span');
    const meter = document.createElement('meter');
    meter.max = 1;
    row.append(value, ' ', meter);
    return { row, value, meter, name };
  });
  disclosure.textContent = female ? 'Ovarialzyklus' : 'LH-Testosteron-Rückkopplung';
  details.querySelector('[data-hormone-regler]').textContent = female ? 'Zyklustag' : 'Testosteronsignal';
  slider.min = female ? 1 : 0;
  slider.max = female ? 28 : 100;
  slider.value = female ? 1 : 50;
  source.href = female ? 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3674299/' : 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6320245/';
  source.textContent = female ? 'Quelle · BioCycle Study' : 'Quelle · Rückkopplungsstudie';
  signals.replaceChildren(...measurements.map(({row}) => row));

  function render() {
    const input = Number(slider.value);
    status.textContent = female ? `Tag ${input} · ${phases[dht_twin_ovarian_phase(input)]}` : `Testosteronsignal ${input} %`;
    measurements.forEach(({value, meter, name}, index) => {
      meter.value = female ? dht_twin_ovarian_signal(index, input) : dht_twin_testosterone_feedback(input / 100);
      value.textContent = `${name} ${Math.round(meter.value * 100)} %`;
    });
  }
  function toggle() {
    content.hidden = !content.hidden;
    disclosure.setAttribute('aria-expanded', String(!content.hidden));
  }
  disclosure.addEventListener('click', toggle);
  slider.addEventListener('input', render);
  render();
  return () => {
    content.hidden = true;
    disclosure.setAttribute('aria-expanded', 'false');
    disclosure.removeEventListener('click', toggle);
    slider.removeEventListener('input', render);
  };
}

export function hormoneExamples(panel, controls, female, openCycle) {
  const select = panel.querySelector('select');
  const start = panel.querySelector('button');
  const reset = panel.querySelector('[data-zurueck]');
  const heart = panel.querySelector('[data-hormon-herz]');
  const route = panel.querySelector('[data-hormonweg]');
  const result = panel.querySelector('output');
  const decimal = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
  const trace = createHormoneTrace();
  const closeReproductiveHormones = mountReproductiveHormones(panel.querySelector('#reproduktive-hormone'), female, openCycle);
  const readControls = () => Object.fromEntries(
    Object.entries(controls).map(([key, control]) => [key, Number(control.value)]));
  let previous;
  function show() {
    const { readings } = trace.state;
    const text = readings ? `Puls ${decimal.format(readings.hr)}/min · Atmung ${decimal.format(readings.rr)}/min · Harnrate ${decimal.format(readings.urine)} ml/h` : '';
    if (result.value !== text) result.value = text;
    reset.disabled = !trace.state.choice;
  }
  function stop() {
    trace.stop(readControls());
    show();
  }
  function controlsChanged() {
    if (trace.state.choice || trace.state.completed) stop();
  }
  function begin() {
    if (previous === undefined) return;
    trace.start(select.value, readControls());
    route.textContent = scenarios[select.value].route;
    show();
  }
  start.disabled = true;
  reset.disabled = true;
  start.addEventListener('click', begin);
  reset.addEventListener('click', stop);
  for (const control of Object.values(controls)) control.addEventListener('input', controlsChanged);

  return {
    targets: Object.keys(scenarios).length,
    caption: 'Schematische Hormonbeispiele',
    controlsChanged,
    get effectiveReadings() { return trace.state.choice ? trace.state.readings : null; },
    update(current, _meal, paused) {
      const dt = previous === undefined ? 0 : current.seconds - previous;
      previous = current.seconds;
      start.disabled = false;
      if (!paused) trace.advance(Math.min(dt, .1), heart.checked);
      const { choice, elapsed, arrivedAt, completed } = trace.state;
      show();
      if (!choice) return completed ? 'Ausgangswerte wiederhergestellt' : 'Beispiel wählen';
      if (paused) return 'Pause';
      return hormoneCaptions[dht_twin_hormone_phase(elapsed, arrivedAt ?? -1)];
    },
    close() {
      closeReproductiveHormones();
      start.removeEventListener('click', begin);
      reset.removeEventListener('click', stop);
      for (const control of Object.values(controls)) control.removeEventListener('input', controlsChanged);
      trace.stop();
      heart.checked = true;
      route.textContent = '';
      result.value = '';
    },
  };
}
