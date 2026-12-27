import { physiologyChart } from './physiologie-diagramm.js';
import { appendEinordnungQuellen } from './physiologie-einordnung-quellen.js';
import { interpolateTimeCurve } from './molekular/kinetik.js';
import { openMolecular } from './molekular/ansicht.js';

const decimal = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const wrap = phase => phase - Math.floor(phase);

export function pulseExtrema(model) {
  const pressures = model.stuetzstellen.map(([, pressure]) => pressure);
  return { systolic: Math.max(...pressures), diastolic: Math.min(...pressures) };
}

export function referencePhase(phase, open, duration, notch) {
  const elapsed = wrap(phase - open);
  return elapsed <= duration
    ? (elapsed / duration) * notch
    : notch + (elapsed - duration) * (1 - notch) / (1 - duration);
}

export function pulsePressure(model, cardiac, phase = cardiac.phase) {
  const { slOpen, slClose } = cardiac.events;
  const time = referencePhase(phase, slOpen / cardiac.period, (slClose - slOpen) / cardiac.period,
    model.klappenschluss);
  return interpolateTimeCurve(time, model.stuetzstellen);
}

export function flowUniforms() {
  return { beatSeconds: { value: 1 }, pulsePhase: { value: 0 }, valveOpen: { value: 0 }, ejection: { value: 0.25 } };
}

export function updateFlowUniforms(uniforms, cardiac, phase = cardiac.phase) {
  uniforms.beatSeconds.value = cardiac.period;
  uniforms.pulsePhase.value = phase;
  uniforms.valveOpen.value = cardiac.events.slOpen / cardiac.period;
  uniforms.ejection.value = (cardiac.events.slClose - cardiac.events.slOpen) / cardiac.period;
}

const glslNumber = value => Number.isInteger(value) ? value.toFixed(1) : String(value);

// Die Shader-Interpolation verwendet dieselben publizierten Stützstellen wie die Zeitkurve.
export function pulseShader(model) {
  const knots = model.stuetzstellen;
  const intervals = knots.slice(1).map(([time, pressure], index) => {
    const [start, initial] = knots[index];
    return `if (t <= ${glslNumber(time)}) return mix(${glslNumber(initial)}, ${glslNumber(pressure)}, `
      + `(t - ${glslNumber(start)}) / ${glslNumber(time - start)});`;
  });
  const notch = glslNumber(model.klappenschluss);
  return `
    uniform float pulsePhase, valveOpen, ejection, beatSeconds;
    float pressureAt(float phase) {
      float p = fract(phase - valveOpen);
      float t = p <= ejection ? (p / ejection) * ${notch}
        : ${notch} + (p - ejection) * (1.0 - ${notch}) / (1.0 - ejection);
      ${intervals.join('\n')}
      return ${glslNumber(knots.at(-1)[1])};
    }
  `;
}

export function physiologyElement(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function physiologySource(source, label = `${source.werk} · ${source.fundstelle}`) {
  const link = physiologyElement('a', label);
  link.dataset.hilfe = 'quelle';
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.title = `${source.werk} · ${source.fundstelle}`;
  return link;
}

export function rangeLabel(metric) {
  const { min, max } = metric.bereich;
  return `${decimal.format(min)}–${decimal.format(max)} ${metric.einheit}`;
}

export function mountPulse(panel, model) {
  const el = physiologyElement;
  const { systolic, diastolic } = pulseExtrema(model);
  const title = el('h3', 'Arterielle Pulswelle');
  const limits = el('p', `Systolisch ${systolic} mmHg · diastolisch ${diastolic} mmHg`);
  limits.className = 'physio-key-value';
  const ranges = el('p', `Arterielle Referenz für Erwachsene: systolisch ${rangeLabel(model.systolisch)}, `
    + `diastolisch ${rangeLabel(model.diastolisch)}. `);
  ranges.append(physiologySource(model.druckReferenz, 'Referenztabelle'));
  const pressure = el('output');
  pressure.dataset.pulsePressure = '';
  pressure.setAttribute('aria-live', 'off');
  const scrubber = el('input');
  scrubber.dataset.hilfe = 'pulswelle-zeit';
  scrubber.type = 'range';
  scrubber.min = '0';
  scrubber.max = '1';
  scrubber.step = '0.005';
  scrubber.value = '0';
  scrubber.dataset.pulseScrub = '';
  const scrubLabel = el('label', 'Zeit im Herzzyklus bei Pause · 0–100 %');
  scrubLabel.append(scrubber);
  const time = el('p');
  const pause = el('button', 'Pausieren');
  pause.dataset.hilfe = 'physio-pause';
  pause.type = 'button';
  pause.dataset.pulsePause = '';
  let cardiac, chart, phaseValue = 0;
  let previousMark;
  function show(phase) {
    if (!cardiac) return;
    if (!chart) {
      chart = physiologyChart(el, {
        x: { min: 0, max: 100, label: 'Herzzyklus (%)' },
        y: { min: 60, max: 120, label: 'Aortendruck (mmHg)' },
        curves: [{ value: percent => pulsePressure(model, cardiac, percent / 100) }],
      });
      chart.canvas.dataset.pulseCurve = '';
      chartHost.prepend(chart.figure);
    }
    const mark = Math.round(phase * 100) / 100;
    const timing = `${cardiac.events.slOpen}/${cardiac.events.slClose}/${cardiac.period}/${mark}`;
    if (timing !== previousMark) chart.draw(mark * 100);
    previousMark = timing;
    const value = pulsePressure(model, cardiac, phase);
    pressure.value = `${decimal.format(phase * cardiac.period)} s · ${value.toFixed(1).replace('.', ',')} mmHg`;
    pressure.dataset.value = String(value);
    const duration = `Zyklusdauer ${decimal.format(cardiac.period)} s · Ruhebereich ${rangeLabel(model.zeit)}. `;
    if (time.firstChild?.nodeValue !== duration) time.replaceChildren(duration, physiologySource(model.zeitReferenz, 'Quelle'));
  }
  scrubber.addEventListener('input', () => { phaseValue = scrubber.valueAsNumber; show(phaseValue); });
  const chartHost = el('div');
  chartHost.className = 'physio-curve';
  chartHost.append(pressure, pause, scrubLabel);
  const path = el('div');
  path.dataset.pulsePath = '';
  path.className = 'physio-feedback';
  path.append(el('strong', 'Vom Calciumkanal zur Druckwelle'));
  const trail = el('ol');
  for (const stage of [
    'L-Typ-Calciumkanal (CaV1.2) aktiviert Ryanodinrezeptor RyR2',
    'Freigesetztes Calcium bindet Troponin C',
    'Ventrikuläre Arbeitszelle entwickelt Kraft',
    'Linker Ventrikel wirft aus → Druck in der Aorta steigt',
  ]) trail.append(el('li', stage));
  const molecules = el('button', 'Signalweg der Herzmuskelzelle');
  molecules.dataset.hilfe = 'molekular-start';
  molecules.type = 'button';
  molecules.dataset.pulseMolecular = '';
  molecules.addEventListener('click', () => openMolecular(molecules, 'herzmuskelzelle', 'kardiomyozyt', 'Signalweg'));
  const cellSource = el('small');
  cellSource.append(physiologySource({
    werk: 'OpenStax Anatomy and Physiology 2e (2022)',
    fundstelle: '§ 19.2 Cardiac Muscle and Electrical Activity, Contraction Mechanism · § 19.3 The Cardiac Cycle',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity',
  }, 'Erregungs-Kraft-Kopplung'));
  const cycleSource = el('p', 'Arterielle Lehrkurve aus Abb. 35.1, gerundet und interpoliert. Ihre Auswurfphase ist an Öffnung und Schluss der Aortenklappe im DHT-Herzzyklus gekoppelt. ');
  cycleSource.append(physiologySource(model.quelle, 'Kurvenquelle'));
  path.append(trail, molecules, cellSource);
  const close = el('button', 'Ansicht schließen');
  close.dataset.hilfe = 'karte-zu';
  close.type = 'button';
  close.dataset.physioClose = '';
  panel.replaceChildren(title, el('p', model.form + ' · ' + model.beziehungsart));
  panel.append(limits, ranges, chartHost, time, el('p', model.rueckwirkung.join(' ')));
  if (model.einordnung) {
    panel.append(el('p', model.einordnung));
    appendEinordnungQuellen(panel, model.einordnung_quellen);
  }
  panel.append(path, cycleSource, close);
  return {
    phase(nextCardiac, paused) {
      cardiac = nextCardiac;
      scrubber.disabled = !paused;
      const label = paused ? 'Fortsetzen' : 'Pausieren';
      if (pause.textContent !== label) pause.textContent = label;
      if (!paused) {
        phaseValue = cardiac.phase;
        scrubber.value = String(phaseValue);
      }
      show(phaseValue);
      return phaseValue;
    },
  };
}
