import * as THREE from 'three';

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

function track(root, points, color) {
  const path = new THREE.CurvePath();
  for (let i=1;i<points.length;i++) {
    if (points[i-1].distanceToSquared(points[i]) < 1e-18) continue;
    path.add(new THREE.LineCurve3(points[i-1],points[i]));
  }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, transparent: true, depthTest: false, opacity: .5 }));
  const pulse = marker(root, .0075, color);
  line.renderOrder = 8;
  root.add(line);
  return { path, line, pulse };
}

function marker(root, radius, color) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8),
    new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true }));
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
      const accumulated = points.get(id) ?? [];
      const position = mesh.geometry.getAttribute('position');
      for (let i=0;i<position.count;i++) {
        accumulated.push(new THREE.Vector3().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld));
      }
      points.set(id,accumulated);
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
  const a = track(root,route.afferent,0x18927a);
  const e = track(root,route.efferent.map(p => p.clone().add(new THREE.Vector3(.0038,0,0))),0xe47134);
  const tap = marker(root,.008,0xfff2b3);
  const synapse = marker(root,.0075,0xcc80ff);
  tap.position.copy(route.tap);
  synapse.position.copy(route.synapse);
  const durations = [.45,a.path.getLength()/.40,.40,e.path.getLength()/.40,.80,1.10];
  const total = durations.reduce((sum,value) => sum + value,0);
  const captions = ['Schlag auf die Kniescheibensehne',
    'Afferent: Muskelspindel → N. femoralis → Rückenmark',
    'Umschaltung im Rückenmark (L2–L4)', 'Efferent: Rückenmark → N. femoralis → Muskel',
    'M. quadriceps femoris zuckt', 'Ruhe'];
  const factor = new THREE.Vector3();
  return {
    targets: include.size,
    bounds: new THREE.Box3().setFromPoints(route.afferent).expandByScalar(.035),
    caption: 'Patellarsehnenreflex · männliche Referenz · schematische Zeitlupe',
    update(frame) {
      let t = frame.seconds % total, index = 0;
      while (index < durations.length - 1 && t >= durations[index]) t -= durations[index++];
      const progress = t/durations[index], bump = Math.sin(Math.PI*progress);
      a.pulse.visible = index === 1;
      e.pulse.visible = index === 3;
      if (a.pulse.visible) a.pulse.position.copy(a.path.getPoint(progress));
      if (e.pulse.visible) e.pulse.position.copy(e.path.getPoint(progress));
      a.line.material.opacity = index <= 1 ? 1 : .5;
      e.line.material.opacity = index === 3 || index === 4 ? 1 : .5;
      tap.scale.setScalar(1 + (index === 0 ? 1.4*bump : 0));
      synapse.scale.setScalar(1 + (index === 2 ? 1.6*bump : 0));
      const twitch = index === 4 ? bump : 0;
      factor.set(1+.06*twitch,1-.03*twitch,1+.06*twitch);
      for (const item of muscles) {
        item.shape.position.copy(item.position).sub(item.pivot).multiply(factor).add(item.pivot);
        item.shape.scale.copy(item.scale).multiply(factor);
        item.shape.material.emissiveIntensity = .55*twitch;
      }
      return captions[index];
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
  adrenalin: { arrival:5.858851108286116, route:'Nebenniere → vorhandene Flussabschnitte → Herz / Lunge' },
  insulin: { arrival:5.004873871803284, route:'Bauchspeicheldrüse → vorhandene Flussabschnitte → Leber' },
  adh: { arrival:5.244110160403782, route:'Hypophyse → vorhandene Flussabschnitte → Niere' },
};

export function hormoneExamples(panel) {
  const select = panel.querySelector('select');
  const start = panel.querySelector('button');
  const reset = panel.querySelector('[data-zurueck]');
  const route = panel.querySelector('[data-hormonweg]');
  const result = panel.querySelector('output');
  const decimal = new Intl.NumberFormat('de-DE',{maximumFractionDigits:1});
  let choice, baseline, readings, bloodAge = 0, elapsed = 0, arrival, previous;
  let frame, completed = false;
  function show() {
    if (!readings) return;
    result.value = `Puls ${decimal.format(readings.hr)}/min · Atmung ${decimal.format(readings.rr)}/min · Harnrate ${decimal.format(readings.urine)} ml/h`;
  }
  function stop() {
    if (baseline) readings = { ...baseline };
    choice = undefined;
    completed = true;
    show();
  }
  function begin() {
    if (!frame) return;
    choice = select.value;
    baseline = { hr:frame.heartRate, rr:frame.respiratoryRate, urine:60 };
    readings = { ...baseline };
    bloodAge = elapsed = 0;
    previous = frame.seconds;
    arrival = undefined;
    completed = false;
    route.textContent = scenarios[choice].route;
    show();
  }
  start.disabled = true;
  start.addEventListener('click',begin);
  reset.addEventListener('click',stop);
  return {
    targets: 3,
    caption: 'Schematische Hormonbeispiele',
    update(current) {
      frame = current;
      start.disabled = false;
      if (!choice) return completed ? 'Ausgangswerte wiederhergestellt' : 'Beispiel wählen';
      const dt = current.seconds - previous;
      previous = current.seconds;
      elapsed += dt;
      bloodAge += dt*readings.hr/72;
      if (arrival === undefined && bloodAge >= scenarios[choice].arrival) arrival = elapsed;
      if (arrival !== undefined && elapsed >= arrival+18) {
        stop();
        return 'Ausgangswerte wiederhergestellt';
      }
      const effect = arrival === undefined ? 0 : elapsed < arrival+12 ? 1 : Math.max(0,1-(elapsed-arrival-12)/6);
      readings = { ...baseline };
      if (choice === 'adrenalin') {
        readings.hr *= 1+.3*effect;
        readings.rr *= 1+.25*effect;
      }
      if (choice === 'adh') readings.urine *= 1-.5*effect;
      show();
      if (elapsed < 3) return 'Freisetzung im Modell';
      if (arrival === undefined) return 'Transport im Modell';
      if (elapsed < arrival+3) return 'Ankunft am Ziel';
      return elapsed < arrival+12 ? 'Wirkung' : 'Rückkehr zum Ausgangswert';
    },
    close() {
      start.removeEventListener('click',begin);
      reset.removeEventListener('click',stop);
      route.textContent = '';
      result.value = '';
    },
  };
}
