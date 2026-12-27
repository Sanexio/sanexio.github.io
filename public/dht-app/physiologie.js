import { additionalTopics, mechanisms, physiologyMedia, physiologyMediaViews } from './physiologie-mechanismen.js';
import { fachthemen, loadPhysiologyBase, loadPhysiologyModels } from './physiologie-datensaetze.js';
import { appendStructureLinks, appendModelResults, mountTopicPlayback } from './physiologie-fachansicht.js';
import { physiologyChart } from './physiologie-diagramm.js';
import { homeostaticCurves } from './molekular/kinetik.js';
import { mountPhysiologyAnimation } from './physiologie-animation.js';
import { molekulareRechnungen, mountMolekulareRechenkette } from './molekulare-rechenketten.js';
import * as THREE from 'three';
import { tracerDisplay } from './funktionsansichten.js';
import { sampleCardiacCycle } from './cardiac-cycle.js';
import { heartCaption } from './herzinnenraum.js';
import { cardiacFrame, phase, vitalClock } from './vitalmodell.js';
import { dht_twin_lymph_wave } from './twin-math.js';
import { breathAmount, renalAppearance, renalRibbons, thoraxMaterial, urinaryCycle } from './organbewegung.js';
import { femaleDigestiveRules, installPeristalsis } from './darmbewegung.js';

Object.assign(fachthemen, additionalTopics);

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
  circulation: 'Körperkreislauf',
  pulmonary: 'Lungenkreislauf',
  kidney: 'Harnfluss · belegte Abschnitte von Nierenbecken und Harnleitern',
  digestion: 'Schlucken und zeitgeraffte Passage · Animation auf vorhandenen Organen',
  lymph: 'Lymphknoten · wandernde Hervorhebung vorhandener Knoten',
  combined: 'Gekoppelte Darstellung · Herz, Atmung, Harnfluss und Verdauung',
};
const circuitFlow = {
  pulmonary: 'Rechte Kammer → Lungenarterien (sauerstoffarm) → Lunge → Lungenvenen (sauerstoffreich) → linker Vorhof.',
  circulation: 'Linke Kammer → Körperarterien (sauerstoffreich) → Gewebe → Körpervenen (sauerstoffarm) → rechter Vorhof.',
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
  const targetBounds = new THREE.Box3();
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
      if (mesh.visible) targetBounds.union(bounds);
      record.center = bounds.getCenter(new THREE.Vector3());
      record.heart = femaleIDs ? mode === 'heart' : label === 'Herz';
      record.breathing = femaleIDs ? mode === 'breathing' : roles.breathing.includes(label);
      if (record.heart) heartBox.union(bounds);
      if (rule) {
        record.digestiveRule = rule;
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
    bounds: targetBounds,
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
            const {role, passageStart = 0, passageEnd = 1} = item.digestiveRule;
            item.band.value = role === digestiveRole && progress >= passageStart && progress <= passageEnd
              ? (progress - passageStart) / (passageEnd - passageStart) : -1;
            if (role === 'bile' && mealIndex >= 1) item.band.value = time % data.digest.bileVisualPeriodSeconds / data.digest.bileVisualPeriodSeconds;
          }
          mesh.material.emissiveIntensity = label === digestiveLabel ? .45 + .5 * Math.sin(Math.PI * waves) : .18;
        } else if (renal && label === 'Harnblase') {
          mesh.material.emissiveIntensity = 0;
        } else {
          mesh.material.emissiveIntensity = .22 + .2 * inflation;
        }
      }
      if (mode === 'heart') return heartCaption(cardiac);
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

export function mountMalePulmonary({ scene, concepts, arteries, veins, panel, data }) {
  const group = new THREE.Group();
  const materials = [];
  for (const id of [...arteries, ...veins]) {
    const vessel = concepts.get(id).clone(true);
    vessel.visible = true;
    vessel.traverse(mesh => {
      if (!mesh.isMesh) return;
      mesh.material = mesh.material.clone();
      const arterial = arteries.includes(id);
      mesh.material.color.set(arterial ? 0x5366ad : 0xb95755);
      mesh.material.emissive.copy(mesh.material.color);
      materials.push([mesh.material, arterial]);
    });
    group.add(vessel);
  }

  const title = document.createElement('h3');
  title.textContent = 'Lungenkreislauf';
  const description = document.createElement('p');
  description.textContent = circuitFlow.pulmonary +
    ' Blau kennzeichnet sauerstoffarmes, Rot sauerstoffreiches Blut. Die Lungenarterien leuchten während der Austreibung heller.';
  const source = document.createElement('a');
  source.dataset.hilfe = 'quelle';
  source.href = './lizenzen/bodyparts3d.html';
  source.textContent = 'BodyParts3D · Quelle und Lizenz';
  const close = document.createElement('button');
  close.dataset.hilfe = 'karte-zu';
  close.type = 'button';
  close.textContent = 'Schließen';
  close.dataset.physioClose = '';
  let mounted = false;
  return {
    targets: materials.length,
    concept: [...arteries, ...veins].join(', '),
    bounds: new THREE.Box3().setFromObject(group),
    caption: 'Männlicher Lungenkreislauf · belegte Gefäßabschnitte',
    mountPanel() {
      mounted = true;
      panel.replaceChildren(title, description, source, close);
    },
    shown() { scene.add(group); },
    update(frame) {
      const cardiac = cardiacFrame(data.cardiacRates, frame.heartRate, frame.heartPhase);
      for (const [material, arterial] of materials) {
        material.emissiveIntensity = arterial && cardiac.semilunarOpen
          ? data.vital.flowDisplay.pulseWave.arterialHighlight : 0;
      }
      return heartCaption(cardiac);
    },
    close() {
      scene.remove(group);
      for (const [material] of materials) material.dispose();
      if (mounted) panel.replaceChildren();
    },
  };
}

const zoomBase = new URL('../dht-test/avatar/zoom/', import.meta.url);
const stageNames = ['Organ', 'Gewebe', 'Zelle', 'Molekül'];
let physiologyCatalog;
function mechanismCatalog() {
  physiologyCatalog ??= Promise.all([
    fetch(new URL('catalog.json', zoomBase)).then(response => {
      if (!response.ok) throw new Error('Zoomkatalog fehlt');
      return response.json();
    }),
    import('../dht-test/avatar/histology-catalog.js'),
  ]).then(async ([catalog, histology]) => {
    histology.addHistology(catalog, await histology.loadHistology());
    return catalog;
  }).catch(error => {
    physiologyCatalog = undefined;
    throw error;
  });
  return physiologyCatalog;
}

function mechanismZoomTarget(catalog, material, level) {
  const spec = catalog?.materials[material];
  if (!spec?.file || !(spec.bytes > 0 && spec.bytes <= catalog.budget)) return;
  for (const [id, levels] of Object.entries(catalog.bindings)) {
    const variants = [levels[level]].flat();
    const variant = variants.indexOf(material);
    // Der Zoom rendert die Titel aller angebotenen Varianten.
    if (variant !== -1 && variants.every(key => catalog.materials[key])) return { id, variant };
  }
}

function mechanismElement(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function mountMechanismCard(host, mode, entries, suspend, selectClip) {
  const section = mechanismElement('section');
  section.className = 'physio-mechanismus';
  section.dataset.mode = mode;
  section.setAttribute('aria-label', 'Mechanismus des Ablaufs');
  const title = mechanismElement('h4');
  const select = mechanismElement('select');
  select.dataset.hilfe = 'physio-mechanismus-schritt';
  select.append(new Option('Aktuelle Phase', ''));
  for (const entry of entries) select.append(new Option(entry.title, entry.id));
  const selectLabel = mechanismElement('label', 'Schritt ');
  selectLabel.append(select);
  const list = mechanismElement('dl');
  const sources = mechanismElement('details');
  const summary = mechanismElement('summary', 'Quellen');
  summary.dataset.hilfe = 'aufklappen';
  const links = mechanismElement('ul');
  sources.append(summary, links);
  const back = mechanismElement('button', 'Zurück zum Ablauf');
  back.type = 'button';
  back.dataset.hilfe = 'physio-mechanismus-zurueck';
  back.hidden = true;
  back.addEventListener('click', () => zoom?.());
  section.append(title, selectLabel, list, sources, back);
  const heading = host.querySelector(':scope > h3');
  if (heading) heading.after(section);
  else if (host.id === 'physio-phase') host.after(section);
  else host.prepend(section);

  let catalog, selected, running = entries[0], zoom, lastRendered, lastPhaseName;
  const rows = stageNames.map((name, index) => {
    const row = mechanismElement('div');
    row.dataset.stufe = index + 1;
    const label = mechanismElement('dt', name);
    const description = mechanismElement('dd');
    const text = mechanismElement('span');
    const ids = mechanismElement('small');
    const button = mechanismElement('button', 'Ansehen');
    button.type = 'button';
    button.dataset.hilfe = 'physio-mechanismus-ansehen';
    button.setAttribute('aria-label', name + ' ansehen');
    button.hidden = true;
    description.append(text, ids, button);
    row.append(label, description);
    list.append(row);
    let target, key, diagram;
    button.addEventListener('click', () => {
      if (target) void openZoom(button, index + 1, target, key, error, diagram);
    });
    const error = mechanismElement('small');
    error.setAttribute('role', 'status');
    const additional = mechanismElement('span');
    description.append(error, additional);
    return stage => {
      error.textContent = '';
      button.removeAttribute('aria-invalid');
      text.textContent = stage?.text ?? 'Offen · ' + (stage?.reason ?? 'Beleg für diesen Schritt fehlt.');
      ids.textContent = stage?.ids?.join(' · ') ?? '';
      key = stage?.material;
      diagram = stage?.diagram;
      target = diagram ? { id: key } : mechanismZoomTarget(catalog, key, index + 1);
      button.hidden = !target;
      additional.replaceChildren();
      for (const material of stage?.materials ?? []) {
        const destination = mechanismZoomTarget(catalog, material, index + 1);
        if (!destination) continue;
        const extra = mechanismElement('a', catalog.materials[material].title + ' ansehen');
        extra.href = new URL(catalog.materials[material].file, zoomBase);
        extra.dataset.hilfe = 'physio-mechanismus-ansehen';
        extra.dataset.material = material;
        extra.dataset.structure = destination.id;
        extra.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          void openZoom(extra, index + 1, destination, material, error);
        });
        additional.append(mechanismElement('br'), extra);
      }
      if (target) {
        button.dataset.material = key;
        button.dataset.structure = target.id;
      } else {
        delete button.dataset.material;
        delete button.dataset.structure;
      }
    };
  });

  async function openZoom(opener, level, target, key, feedback, diagram) {
    if (zoom) return;
    feedback.textContent = '';
    opener.removeAttribute('aria-invalid');
    const material = catalog?.materials[key];
    const fail = () => {
      close();
      opener.setAttribute('aria-invalid', 'true');
      feedback.textContent = material.title + ' konnte nicht geladen werden.';
    };
    const resume = suspend();
    const origin = { left: window.scrollX, top: window.scrollY, behavior: 'instant' };
    const dialog = mechanismElement('dialog');
    dialog.className = 'physio-zoom-dialog';
    dialog.setAttribute('aria-label', 'Zoom zum aktuellen Ablaufschritt');
    const container = mechanismElement('div');
    container.className = 'physio-zoom-praeparat';
    const root = container.attachShadow({ mode: 'open' });
    const viewport = mechanismElement('div');
    viewport.className = 'avatar-viewport';
    viewport.style.cssText = 'position:relative;height:min(72dvh,650px);background:#edf4f6';
    const specimenStyle = mechanismElement('style', `
      button, summary { cursor: pointer; }
      #zoom-steps, #zoom-variants, .zoom-buttons { display: none !important; }
      #zoom-panel, #zoom-surface { min-width: 0; max-width: 100%; overflow-wrap: anywhere; }
      #zoom-variants button { min-width: 0; overflow-wrap: anywhere; }
      button { font: inherit; border: 1px solid #9fbfba; border-radius: 8px; background: white; color: inherit; }
      #zoom-surface img {
        object-fit: contain !important;
        min-width: 0 !important;
        max-width: 100% !important;
      }
    `);
    root.append(viewport, specimenStyle);
    back.hidden = false;
    dialog.append(back, container);
    document.body.append(dialog);
    let viewer;
    const close = (returnToCard = true) => {
      if (zoom !== close) return;
      zoom = undefined;
      viewer?.dispose();
      back.hidden = true;
      section.append(back);
      dialog.close();
      dialog.remove();
      if (returnToCard) {
        window.scrollTo(origin);
        opener.focus({ preventScroll: true });
        resume();
      }
    };
    zoom = close;
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.showModal();
    if (diagram) {
      const panel = mechanismElement('section');
      panel.id = 'zoom-panel';
      Object.assign(panel.dataset, { level, material: key, structure: target.id, busy: 'false' });
      const surface = mechanismElement('div');
      surface.id = 'zoom-surface';
      surface.style.cssText = 'box-sizing:border-box;padding:1rem;overflow-wrap:anywhere';
      const flow = mechanismElement('ol');
      flow.style.cssText = 'display:grid;gap:.8rem;padding-inline-start:1.75rem';
      for (const label of diagram) {
        const node = mechanismElement('li', label);
        node.style.cssText = 'background:white;border:1px solid #9fbfba;border-radius:.5rem;padding:.65rem';
        flow.append(node);
      }
      const source = mechanismElement('a', 'Primärquelle zum Funktionsschema');
      source.id = 'zoom-source';
      source.href = selected.sources[0];
      source.target = '_blank';
      source.rel = 'noopener';
      surface.append(mechanismElement('h4', 'Funktionsschema · ' + selected.title), flow, source);
      panel.append(surface);
      viewport.append(panel);
      viewport.style.overflow = 'auto';
      back.focus();
      return;
    }
    try {
      const { mountZoom } = await import('../dht-test/avatar/zoom-view.js');
      if (zoom !== close) return;
      // Der Organbezug bleibt in der Karte; die Figur behält ihren Kamerastand.
      viewer = await mountZoom(root, { organ: () => close(), body: () => close() });
      if (zoom !== close) return viewer.dispose();
      viewer.select({ id: target.id, names: { de: catalog.materials[key].organTitle || selected.structure } });
      await viewer.goTo(level, target.variant);
      const panel = root.querySelector('#zoom-panel');
      if (zoom === close && (Number(panel.dataset.level) !== level || panel.dataset.material !== key ||
          root.querySelector('#zoom-status').textContent.startsWith('Diese Stufe konnte nicht geladen werden'))) {
        fail();
        return;
      }
      back.focus();
    } catch (error) {
      if (zoom !== close) return;
      fail();
      console.warn(error);
    }
  }

  function render(force = false) {
    selected = entries.find(entry => entry.id === select.value) ?? running;
    if (!force && lastRendered === selected) return;
    lastRendered = selected;
    section.dataset.step = selected.id;
    title.textContent = selected.title;
    rows.forEach((draw, index) => draw(selected.stages[index]));
    links.replaceChildren(...selected.sources.map(url => {
      const item = mechanismElement('li');
      const link = mechanismElement('a', url.split('/').filter(Boolean).at(-1) === 'entry'
        ? 'UniProt · ' + url.split('/').at(-2) : new URL(url).hostname);
      link.dataset.hilfe = 'quelle';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      item.append(link);
      return item;
    }));
    sources.hidden = !selected.sources.length;
  }
  select.addEventListener('change', () => {
    const chosen = entries.find(entry => entry.id === select.value);
    if (chosen && selectClip(chosen)) select.value = '';
    render();
  });
  mechanismCatalog().then(available => {
    if (!section.isConnected) return;
    catalog = available;
    render(true);
  }).catch(error => console.warn('Zoomkatalog:', error.message));
  render();

  return {
    phase(name) {
      if (lastPhaseName === name) return;
      lastPhaseName = name;
      const next = entries.find(entry => entry.matches.includes(name)) ??
        entries.find(entry => entry.matches.some(match => name?.includes(match)));
      if (next) running = next;
      render();
    },
    close() {
      zoom?.(false);
      section.remove();
    },
  };
}

// FMA16486 rechts aus dem Ergänzungsregister und FMA50735 aus dem
// Strukturkatalog. TA2:5092 verbindet die weibliche Pfortader mit FMA50735.
const crossFigureRoutes = {
  nerve: { concept: 'FMA16486:R', layer: 'nerve-examples',
    mesh: 'female-adapted:nerven/femoralis-r', reference: 'nerven/femoralis-r' },
  hormone: { concept: 'FMA50735', layer: 'circulation',
    mesh: 'gefaesse/68', reference: 'female:node:793' },
};

// Netzpfade aus Strukturkatalog und weiblichem Ergänzungsregister.
const kidneyTargets = { name: 'Nieren', ta2: '3358', sides: ['L', 'R'],
      maleIDs: ['look1/kidney-left.glb', 'look1/kidney-right.glb', 'org1:organ:kidney-left', 'org1:organ:kidney-right'],
      femaleIDs: ['female:node:565', 'female:node:594', 'female:node:596', 'female:node:599'] };

const organTargets = {
  'verdauung-fett-eiweiss': [
    { name: 'Magen', maleIDs: ['org1/stomach.glb', 'org1:organ:stomach'],
      femaleIDs: ['female-adapted:org1/stomach.glb'] },
    { name: 'Bauchspeicheldrüse', ta2: '3114', sides: ['M'] },
    { name: 'Gallenblase', ta2: '3081', sides: ['M'], femaleNative: 'female:node:560' },
    { name: 'Zwölffingerdarm', ta2: '2944', sides: ['M'],
      femaleIDs: ['female:node:499', 'female:node:501', 'female:node:503', 'female:node:504'] },
  ],
  leberstoffwechsel: { name: 'Leber', ta2: '3023', sides: ['M'], femaleIDs: ['female:node:528', 'female:node:529'] },
  'erworbene-immunantwort': { name: 'Milz', maleIDs: ['org1/spleen.glb', 'org1:organ:spleen'],
    femaleIDs: ['female-adapted:org1/spleen.glb', 'female:node:945', 'female:node:946',
      'female:node:947', 'female:node:948', 'female:node:949'] },
  "wachstumshormon": [
    {"name": "Gehirn", "maleIDs": ["org1/brain.glb", "org1:organ:brain"], "femaleIDs": ["female-adapted:org1/brain.glb"]},
    {"name": "Adenohypophyse", "ta2": "3855", "sides": ["M"]},
    {"name": "Leber", "ta2": "3023", "sides": ["M"], "femaleIDs": ["female:node:528", "female:node:529"]},
  ],
  "hunger-saettigung": [
    {"name": "Gehirn", "maleIDs": ["org1/brain.glb", "org1:organ:brain"], "femaleIDs": ["female-adapted:org1/brain.glb"]},
    {"name": "Magen", "maleIDs": ["org1/stomach.glb", "org1:organ:stomach"], "femaleIDs": ["female-adapted:org1/stomach.glb"]},
    {"name": "Zwölffingerdarm", "ta2": "2944", "sides": ["M"], "femaleIDs": ["female:node:499", "female:node:501", "female:node:503", "female:node:504"]},
  ],
  "vegetatives-nervensystem": [
    {"name": "Gehirn", "maleIDs": ["org1/brain.glb", "org1:organ:brain"], "femaleIDs": ["female-adapted:org1/brain.glb"]},
    {"name": "Herz", "maleIDs": ["org1/heart.glb", "org1:organ:heart"], "femaleIDs": ["female-adapted:org1/heart.glb", "female:node:676", "female:node:677", "female:node:678", "female:node:679"]},
    {"name": "Nebennieren", "ta2": "3874", "sides": ["L", "R"]},
  ],
  "auge-mittelohr": [
    {"name": "Gehirn", "maleIDs": ["org1/brain.glb", "org1:organ:brain"], "femaleIDs": ["female-adapted:org1/brain.glb"]},
    {"name": "Linsen", "maleIDs": ["geoorg-71175898a70b9e64", "geoorg-4339d36068e15606"], "femaleIDs": ["female:node:39", "female:node:66"]},
    {"name": "Iris", "maleOverlay": true, "maleIDs": ["geoorg-417115d34db70a17", "geoorg-908c59d5b3f87221"], "femaleIDs": ["female:node:45", "female:node:60"]},
  ],
  "eisenhaushalt": [
    {"name": "Zwölffingerdarm", "ta2": "2944", "sides": ["M"], "femaleIDs": ["female:node:499", "female:node:501", "female:node:503", "female:node:504"]},
    {"name": "Leber", "ta2": "3023", "sides": ["M"], "femaleIDs": ["female:node:528", "female:node:529"]},
    {"name": "Milz", "maleIDs": ["org1/spleen.glb", "org1:organ:spleen"], "femaleIDs": ["female-adapted:org1/spleen.glb", "female:node:945", "female:node:946", "female:node:947", "female:node:948", "female:node:949"]},
  ],
  befruchtung: [
    { name: 'Eileiterampullen', femaleIDs: ['female:node:435', 'female:node:443'] },
    { name: 'Gebärmutter', femaleIDs: ['female:node:473', 'female:node:474', 'female:node:477', 'female:node:478'] },
    { name: 'Eierstöcke', femaleIDs: ['female:node:469', 'female:node:470'] },
  ],
  glukagon: [
    { name: 'Bauchspeicheldrüse', ta2: '3114', sides: ['M'],
      femaleIDs: ['female:node:554', 'female:node:555', 'female:node:556', 'female:node:557', 'female:node:558'] },
    { name: 'Leber', ta2: '3023', sides: ['M'], femaleIDs: ['female:node:528', 'female:node:529'] },
  ],
  'henle-gegenstrom': kidneyTargets,
  atemregelung: [
    { name: 'Zwerchfell', maleOverlay: true, maleIDs: ['modelle/muskulatur/TA2-2327-M/lod0.glb'] },
    { name: 'Lunge', ta2: '3308', sides: ['L'] },
    { name: 'Lunge', ta2: '3293', sides: ['R'] },
  ],
  baroreflex: [
    { name: 'Herz', maleIDs: ['org1/heart.glb', 'org1:organ:heart'],
      femaleIDs: ['female-adapted:org1/heart.glb', 'female:node:676', 'female:node:677', 'female:node:678', 'female:node:679'] },
    { name: 'Aortenbogen', overlay: true, maleIDs: ['gefaesse/12', 'gefaesse:12', 'za-2ad830978b8c83ea'],
      femaleIDs: ['female:node:835'] },
    { name: 'Karotisgefäße am Sinus', overlay: true, maleIDs: ['gefaesse/81', 'gefaesse/82', 'gefaesse/94', 'gefaesse/130'],
      femaleIDs: ['female:node:841', 'female:node:842', 'female-adapted:gefaesse/81',
        'female-adapted:gefaesse/82', 'female-adapted:gefaesse/94', 'female-adapted:gefaesse/130'] },
  ],
  raas: [
    kidneyTargets,
    { name: 'Nebennieren', ta2: '3874', sides: ['L', 'R'] },
  ],
  blutzuckerregelung: { name: 'Bauchspeicheldrüse', ta2: '3114', sides: ['M'] },
  gallensekretion: { name: 'Gallenblase · Speicherung und Abgabe', ta2: '3081', sides: ['M'], femaleNative: 'female:node:560' },
  miktion: { name: 'Harnblase', ta2: '3401', sides: ['M'] },
  nebennierenachse: { name: 'Nebennieren', ta2: '3874', sides: ['L', 'R'] },
  schilddruesenachse: { name: 'Schilddrüse', ta2: '3863', sides: ['M'] },
};

function registeredOrganMarker(layer, target, figure, scene) {
  const meshIDs = new Set((target.sides ?? []).flatMap(side => {
    const path = `modelle/viszera/TA2-${target.ta2}-${side}/lod0.glb`;
    return figure === 'w' ? ['female-adapted:' + path] : [path, `TA2:${target.ta2}:${side}`];
  }));
  for (const id of (figure === 'w' ? target.femaleIDs : target.maleIDs) ?? []) meshIDs.add(id);
  if (figure === 'w' && target.femaleNative) meshIDs.add(target.femaleNative);
  const markers = [];
  const material = new THREE.MeshBasicMaterial({
    color: 0x008d82, opacity: .8, transparent: true, depthTest: false, depthWrite: false,
  });
  const addMarker = (mesh, overlay) => {
    if (!mesh.isMesh || !meshIDs.has(mesh.userData.id)) return;
    const marker = new THREE.Mesh(mesh.geometry, material);
    marker.renderOrder = 20;
    if (overlay) {
      mesh.updateWorldMatrix(true, false);
      marker.matrix.copy(mesh.matrixWorld);
      marker.matrixAutoUpdate = false;
      overlay.add(marker);
    } else {
      mesh.add(marker);
    }
    markers.push(marker);
  };
  if (target.overlay || figure === 'm' && target.maleOverlay) scene.traverse(mesh => addMarker(mesh, scene));
  else layer?.traverseVisible(mesh => addMarker(mesh));
  return {
    targets: markers.length,
    bounds: markers.reduce((bounds, marker) => bounds.expandByObject(marker), new THREE.Box3()),
    concept: markers.length ? [target.name, target.ta2 && 'TA2:' + target.ta2].filter(Boolean).join(' · ') : '',
    close() {
      for (const marker of markers) marker.removeFromParent();
      material.dispose();
    },
  };
}

function traceOnRegisteredMesh(scene, mode, route) {
  const targets = [];
  scene.traverseVisible(mesh => {
    if (mesh.isMesh && mesh.userData.id === route.mesh) targets.push(mesh);
  });
  if (targets.length !== 1) return;
  const [mesh] = targets;
  // Der bestehende Tracer prüft den Originalschlüssel synchron beim Aufbau.
  // Nur der verifizierte Netzträger nimmt an diesem Aufruf teil.
  mesh.userData.id = route.reference;
  try {
    const animation = tracerDisplay(mesh, scene, mode);
    animation.caption = caption[mode] + ' · ' + route.concept;
    animation.concept = route.concept;
    return { animation };
  } finally {
    mesh.userData.id = route.mesh;
  }
}

function mountHomeostaticCurve(panel, model, functions) {
  const element = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const control = element('label', model.achse.label + ' ');
  const range = document.createElement('input');
  Object.assign(range, { type: 'range', min: model.achse.min, max: model.achse.max,
    step: model.schritt, value: model.start });
  const result = element('output', '');
  result.setAttribute('aria-live', 'polite');
  control.append(range);
  const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });
  const curves = model.linien.map((label, index) => ({
    label, value: input => functions[index](input, model),
  }));
  const chart = physiologyChart(element, { x: model.achse, y: model.ausgabe, curves });
  const source = element('a', model.quelle.werk);
  source.href = model.quelle.url;
  source.target = '_blank';
  source.rel = 'noopener';
  const explanation = element('p', model.bezug + ' ');
  explanation.append(source);
  const section = element('section', '');
  section.className = 'physio-modellkurve';
  section.append(element('h4', model.titel), control, result, chart.figure, explanation);
  panel.append(section);
  const update = () => {
    const value = Number(range.value);
    result.textContent = [number.format(value), ...curves.map(curve =>
      curve.label + ' ' + number.format(curve.value(value)))].join(' · ');
    chart.draw(value);
  };
  range.addEventListener('input', update);
  update();
}

export function mountPhysiology({scene, open, restore, openStructure, selectTargets, frameTargets}) {
  const find = id => document.getElementById(id);
  const selector = find('physio-ablauf'), status = find('physio-status'), phaseText = find('physio-phase');
  selector.querySelector('option[value="nerve"]').textContent = 'Nervenimpuls';
  selector.querySelector('option[value="hormone"]').textContent = 'Hormontransport';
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
  let frame, mechanismCard, closeMedia, vitalCardiacRates, suspendMechanism = false;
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
    mechanismCard?.close();
    mechanismCard = undefined;
    suspendMechanism = false;
    closeMedia?.();
    closeMedia = undefined;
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
    delete status.dataset.concept;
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
      const initialTargetIDs = mechanisms[mode]?.[0]?.targetIDs;
      let composition = await open(mode, { ...data, phys1, rechenkette, fachmodell, initialTargetIDs }, activation);
      if (mine !== generation) {
        composition?.animation?.close();
        return;
      }
      const route = crossFigureRoutes[mode];
      if (!composition && route) {
        try {
          const layerData = route.layer === 'circulation' ? await loadPhysiologyModels(route.layer, load) : {};
          if (mine !== generation) return;
          const layer = await open(route.layer, { ...data, ...layerData }, activation);
          layer?.animation?.close();
          if (mine !== generation) return;
          composition = traceOnRegisteredMesh(scene, mode, route);
          if (composition) frameTargets(composition.animation.bounds);
        } catch (error) {
          console.warn('Räumliche Bahn nicht verfügbar:', route.concept, error.message);
        }
      }
      const spatialUnavailable = composition?.unavailable ?? (!composition && {
        nerve: 'Für den Nervenimpuls steht in dieser Figur keine belegte räumliche Bahn bereit.',
        hormone: 'Für den Hormontransport steht in dieser Figur keine belegte räumliche Bahn bereit.',
      }[mode]);
      if (spatialUnavailable && (route || mode === 'liver')) {
        composition = { animation: {
          manual: true,
          targets: 0,
          usesVitalControls: false,
          caption: spatialUnavailable,
          update: () => '',
          close() {},
        } };
      } else if (spatialUnavailable) {
        selector.value = '';
        status.textContent = spatialUnavailable;
        composition.notify();
        return;
      } else if (!composition) {
        status.textContent = 'Dieser Ablauf ist in der gewählten Figur nicht verfügbar.';
        return;
      }
      animation = composition.animation ?? compose(mode, composition.layer, composition.figure, scene, data, renalControls, composition.femaleIDs);
      if (animation.bounds) frameTargets(animation.bounds, false);
      const target = organTargets[mode];
      if (target && !animation.targets) {
        let anatomy;
        if (mode === 'befruchtung') {
          const reproductive = await open('lab-menstrual-cycle', data, activation);
          reproductive?.animation?.close();
          if (reproductive) anatomy = { layer: scene, figure: 'w' };
        } else {
          if (mode === 'baroreflex') {
            const vascular = await loadPhysiologyModels('circulation', load);
            if (mine !== generation) return;
            const vessels = await open('circulation', { ...data, ...vascular }, activation);
            vessels?.animation?.close();
            if (mine !== generation) return;
          }
          anatomy = await open('combined', data, activation);
          if (mine !== generation) return;
          if (mode === 'atemregelung' && anatomy?.figure === 'm') {
            const reflex = await open('reflex', data, activation);
            reflex?.animation?.close();
            if (mine !== generation) return;
            anatomy = await open('combined', data, activation);
          }
        }
        if (mine !== generation) return;
        const markers = [target].flat().map(item => registeredOrganMarker(anatomy?.layer, item, anatomy?.figure, scene));
        const close = animation.close.bind(animation);
        animation.targets = markers.reduce((count, marker) => count + marker.targets, 0);
        if (animation.targets) {
          frameTargets(markers.reduce((bounds, marker) => bounds.union(marker.bounds), new THREE.Box3()));
        }
        animation.concept = markers.map(marker => marker.concept).filter(Boolean).join(' · ');
        animation.close = () => {
          for (const marker of markers) marker.close();
          close();
        };
      }
      renalControls.panel.hidden = !animation.renal && mode !== 'hormone-examples';
      renalControls.empty.hidden = mode === 'hormone-examples';
      find('herz-auswahl').hidden = mode !== 'heart-detail';
      animation.mountPanel?.();
      activePanel = composition.panel;
      const curve = rechenkette?.modellkurve;
      if (activePanel && curve) {
        const previousChart = activePanel.querySelector('figure > canvas')?.parentElement;
        if (previousChart) previousChart.hidden = true;
        mountHomeostaticCurve(activePanel, curve, homeostaticCurves[mode]);
      }
      const entries = mechanisms[mode];
      if (entries) {
        const suspend = () => {
          suspendMechanism = true;
          const resumeClip = closeAblauf?.suspend?.();
          const heartPlay = mode === 'heart-detail' && document.querySelector('[data-herz-play]');
          const sectionPlaying = heartPlay?.textContent === 'Pause';
          if (sectionPlaying) heartPlay.click();
          return () => {
            suspendMechanism = false;
            previous = undefined;
            resumeClip?.();
            if (sectionPlaying) heartPlay.click();
          };
        };
        mechanismCard = mountMechanismCard(activePanel ?? phaseText, mode, entries, suspend, entry => {
          const model = fachmodell ?? rechenkette;
          if (model) {
            void selectTargets(mode, model, entry.targetIDs).then(targets => {
              if (targets === null || generation !== mine) return;
              status.dataset.targets = targets;
              status.textContent = [statusCaption, circuitFlow[mode],
                targets ? '' : 'Für diesen Schritt liegt kein 3D-Netz vor'].filter(Boolean).join(' ');
            }).catch(console.warn);
          }
          const index = ablaufdaten?.ablauf.phasen.findIndex(phase => entry.matches.includes(phase.name));
          if (!(index >= 0) || !closeAblauf?.selectPhase) return false;
          closeAblauf.selectPhase(index);
          return true;
        });
      }
      const media = physiologyMedia[mode];
      const mediaViews = physiologyMediaViews[mode];
      if (media || mediaViews) {
        const { mountPhysiologyMedia } = await import('./physiologie-medien.js');
        if (mine !== generation) return;
        const anchor = (activePanel ?? phaseText.parentElement)
          .querySelector('.physio-mechanismus[data-mode="' + mode + '"]') ?? phaseText;
        closeMedia = mountPhysiologyMedia(activePanel, anchor, media, mode, mediaViews);
      }
      if (activePanel) {
        const model = modelle.find(entry => entry.id === mode);
        if (!fachmodell && model?.rechenweg) {
          activePanel.querySelector('[data-model-results]')?.remove();
          const values = mechanismElement('section');
          values.dataset.modelResults = '';
          activePanel.append(values);
          appendModelResults(values, model);
        }
        if (ablaufdaten) closeAblauf = mountPhysiologyAnimation(activePanel, ablaufdaten.ablauf,
          name => mechanismCard?.phase(name));
        else if (fachmodell) closeAblauf = mountTopicPlayback(activePanel, fachmodell, molekulareRechnungen[mode]);
        activePanel.hidden = false;
        const linkedTopics = {
          'henle-gegenstrom': [['wasserhaushalt', 'Wasserhaushalt']],
          glukagon: [['blutzuckerregelung', 'Blutzuckerregelung und Insulin'], ['leberstoffwechsel', 'Leberstoffwechsel']],
          eisenhaushalt: [['erythropoese', 'Erythropoese']],
        }[mode] ?? [];
        for (const [id, label] of linkedTopics) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = label + ' öffnen';
          button.addEventListener('click', () => {
            selector.value = id;
            selector.dispatchEvent(new Event('change'));
          });
          activePanel.append(button);
        }
        const cycle = activePanel.querySelector('[data-cycle-phase]');
        cycle?.addEventListener('change', () => {
          const cyclePhase = {
            'frueh-follikulaer': 'Menstruation', 'spaet-follikulaer': 'Follikelreifung',
            'lh-gipfel': 'LH-Gipfel und Ovulationsfenster', 'frueh-luteal': 'Lutealphase',
            'mittel-luteal': 'Lutealphase', 'spaet-luteal': 'Späte Lutealphase',
          }[cycle.value];
          const index = ablaufdaten?.ablauf.phasen.findIndex(phase => phase.name === cyclePhase);
          if (index >= 0) closeAblauf?.selectPhase?.(index);
        });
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
      vitalCardiacRates = data.cardiacRates;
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
      const spatialNote = animation.targets > 0 || spatialUnavailable
        ? '' : 'Für diesen Ablauf ist in der gewählten Figur kein räumliches Ziel hinterlegt.';
      status.textContent = [statusCaption, animation.concept, circuitFlow[mode], spatialNote].filter(Boolean).join(' ');
      status.dataset.targets = animation.targets ?? 0;
      if (animation.concept) status.dataset.concept = animation.concept;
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
      if (!active || suspendMechanism) return;
      const dt = !paused && !document.hidden && previous !== undefined ? (now - previous) / 1000 : 0;
      previous = now;
      const effective = animation.effectiveReadings;
      frame = clock.advance(dt, effective?.hr ?? Number(pulse.value), effective?.rr ?? Number(breath.value));
      values(frame);
      const label = animation.update(frame, meal, paused);
      const message = active === 'pulmonary' || active === 'circulation'
        ? heartCaption(cardiacFrame(vitalCardiacRates, frame.heartRate, frame.heartPhase))
        : label;
      if (phaseText.textContent !== message) phaseText.textContent = message;
      if (mechanismCard && !closeAblauf?.selectPhase) {
        const controlsPhase = active === 'reflex'
          ? activePanel?.querySelector('[data-reflex-phase]')?.textContent
          : active === 'hormone-examples'
            ? activePanel?.querySelector('[data-hilfe=hormon-wahl]')?.value
            : undefined;
        mechanismCard.phase(controlsPhase || message);
      }
    },
  };
}
