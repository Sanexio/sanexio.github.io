import { arterialPulseSpeed } from './physiologie-ruhewerte.js';
import { breathAmount } from './organbewegung.js';
import { renderRegelkreis } from './molekular/kinetik.js';
import { openMolecular } from './molekular/ansicht.js';
import { physiologyElement as el, physiologySource } from './pulswelle.js';

const cycleFraction = x => x - Math.floor(x);

export function vesselMaterial(mesh, data, uniforms) {
  const material = mesh.material.clone();
  const venous = mesh.userData.type === 'venous';
  const display = data.vital.flowDisplay.pulseWave;
  const speed = venous ? display.venousMetresPerBeat : arterialPulseSpeed;
  const direction = mesh.userData.direction;
  const gain = venous ? display.venousHighlight : display.arterialHighlight;
  const exponent = venous ? display.venousExponent : display.arterialExponent;
  material.emissive.copy(material.color);
  material.emissiveIntensity = .55;
  material.customProgramCacheKey = () => 'original-vessel-pulse/' + speed + '/' + gain + '/' + exponent + '/' + direction;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'attribute float _flow_distance; varying float flowDistance;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nflowDistance = _flow_distance;');
    shader.fragmentShader = 'uniform float flowCycle, beatSeconds; varying float flowDistance;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float wave = (cos(6.28318530718*(flowCycle - (${direction.toFixed(1)}) * flowDistance / (${speed.toFixed(5)}${venous ? '' : ' * beatSeconds'}))) + 1.0)*0.5;
        totalEmissiveRadiance *= 0.3 + ${gain.toFixed(5)} * pow(wave, ${exponent.toFixed(3)});
      `);
  };
  return material;
}

export function femaleCircuit(layer, mode, data) {
  const circuit = mode === 'pulmonary' ? 'pulmonary' : 'systemic';
  const uniforms = { flowCycle: { value: 0 }, beatSeconds: { value: 1 } };
  const tracks = [];
  const position = layer.position.clone();
  const lung = data.motion.lungFemale;
  let targets = 0;
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.visible = mesh.userData.circuit === circuit;
    if (!mesh.visible || !mesh.geometry.attributes._flow_distance) return;
    const original = mesh.material;
    mesh.material = vesselMaterial(mesh, data, uniforms);
    tracks.push([mesh, original]);
    targets++;
  });
  return {
    targets,
    caption: (circuit === 'pulmonary' ? 'Weiblicher Lungenkreislauf' : 'Weiblicher Körperkreislauf') +
      ' · Pulswelle auf belegten Gefäßabschnitten',
    update(frame) {
      uniforms.flowCycle.value = cycleFraction(frame.heartPhase);
      uniforms.beatSeconds.value = 60 / frame.heartRate;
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

// Ersatz vom 24.12.2026. Echte Fassung nicht auffindbar. Herkunft Forgejo VM 104 offen.
export function femaleBreathing() {
  return null;
}
femaleBreathing.available = false;

export function mountFemaleCycle(panel, data) {
  const title = el('h3', 'Ovarialzyklus');
  const number = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const signed = n => n < 0 ? '−' + Math.abs(n) : n > 0 ? '+' + n : '0';
  const label = el('label', 'Phase des Ovarialzyklus ');
  const select = el('select');
  select.dataset.cyclePhase = '';
  for (const phase of data.phasen) {
    const option = el('option', phase.label);
    option.value = phase.id;
    select.append(option);
  }
  label.append(select);
  const state = el('section');
  state.setAttribute('aria-live', 'polite');
  const table = el('table');
  table.className = 'physio-cycle-table';
  const header = el('tr');
  for (const name of ['Hormon', 'Median', '5.–95. Perzentil']) {
    const th = el('th', name);
    th.scope = 'col';
    header.append(th);
  }
  const caption = el('caption');
  const head = el('thead');
  const body = el('tbody');
  head.append(header);
  table.append(caption, head, body);
  const source = el('p');
  function render() {
    const phase = data.phasen[select.selectedIndex];
    const { min, max, bezug, quelle } = phase.zeit;
    const days = min === max ? 'Tag ' + signed(min) : 'Tage ' + signed(min) + ' bis ' + signed(max);
    const loop = renderRegelkreis(el, [
      'Hypothalamus (GnRH-Pulse)', 'Hypophysenvorderlappen (FSH und LH)', 'Ovar (Östradiol, Progesteron und Inhibine)',
    ], phase.rueckwirkung);
    loop.dataset.cycleLoop = phase.id;
    state.replaceChildren(el('p', days + ' relativ zum ' + bezug), loop, el('p', phase.einordnung));
    caption.textContent = 'Serumwerte · ' + phase.label;
    body.replaceChildren(...phase.messwerte.map(({ id, label, einheit, normalwert, bereich, quelle }) => {
      const row = el('tr');
      row.dataset.measurement = id;
      const name = el('th', label);
      name.scope = 'row';
      name.append(el('br'), el('small', einheit));
      const median = el('td', number.format(normalwert));
      const range = el('td', number.format(bereich.min) + '–' + number.format(bereich.max));
      range.title = bereich.bedeutung;
      range.append(' ', physiologySource(quelle, 'Quelle'));
      row.append(name, median, range);
      return row;
    }));
    source.replaceChildren(physiologySource(quelle, 'Stricker et al. · Tab. 2'),
      ' · ', physiologySource(data.quelle, 'Endotext · Zyklusphysiologie'));
  }
  const path = el('p');
  path.append('FSH aktiviert den ', physiologySource({
    werk: 'UniProt', fundstelle: 'P23945 · FSHR', url: 'https://www.uniprot.org/uniprotkb/P23945/entry',
  }, 'FSH-Rezeptor'),
  ' der Granulosazelle. Über cAMP bildet die Zelle mehr ', physiologySource({
    werk: 'UniProt', fundstelle: 'P11511 · CYP19A1', url: 'https://www.uniprot.org/uniprotkb/P11511/entry',
  }, 'Aromatase'),
  '. Sie wandelt Testosteron in Östradiol um. Östradiol fördert den Aufbau der Gebärmutterschleimhaut.');
  const molecular = el('button', 'Signalweg der Granulosazelle');
  molecular.type = 'button';
  molecular.dataset.cycleMolecular = '';
  molecular.addEventListener('click', () => openMolecular(molecular, 'mol9/ovarialfollikel', 'granulosa', 'Signalweg'));
  const close = el('button', 'Ansicht schließen');
  close.type = 'button';
  close.dataset.physioClose = '';
  const actions = el('div');
  actions.className = 'gruppe';
  actions.append(molecular, close);
  select.addEventListener('change', render);
  render();
  panel.replaceChildren(title, el('p', data.form + ' · ' + data.beziehungsart), label, state, table,
    el('p', data.rueckwirkung.join(' ')),
    el('p', 'Die Studie gruppiert Serumproben nach dem LH-Gipfel. Die Referenzspannen gelten für das Studienkollektiv und das Messverfahren Abbott ARCHITECT.'),
    source, path, actions);
  return {
    manual: true, usesVitalControls: false, targets: data.phasen[0].messwerte.length,
    caption: 'Ovarialzyklus · Hypothalamus, Hypophyse und Ovar',
    update() { return ''; },
    close() { panel.replaceChildren(); },
  };
}
