import { physiologyChart } from './physiologie-diagramm.js';
import { interpolateTimeCurve } from './molekular/kinetik.js';
import { animationDiagram } from './physiologie-animationsbilder.js';

const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const playbackMs = 10000;

function element(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function mountPhysiologyAnimation(panel, clip, onPhase) {
  const { phasen, zeit } = clip;
  const start = zeit?.von ?? 0;
  const end = zeit?.bis ?? phasen.length;
  const section = element('section');
  section.className = 'physio-animation';
  const title = element('h4', clip.titel);
  section.append(title);
  const controls = element('div');
  controls.className = 'gruppe';
  const play = element('button', 'Abspielen');
  play.dataset.hilfe = 'physio-pause';
  play.type = 'button';
  const select = element('select');
  select.dataset.hilfe = 'animation-schritt';
  for (const [index, phase] of phasen.entries()) select.append(new Option(phase.name, index));
  const phaseSelector = element('label', 'Phase ');
  phaseSelector.append(select);
  controls.append(play, phaseSelector);
  const seek = element('input');
  seek.dataset.hilfe = 'animation-zeit';
  seek.type = 'range';
  seek.min = start;
  seek.max = end;
  seek.step = 'any';
  const seekLabel = element('label', zeit?.achse ?? 'Ablauffortschritt');
  seekLabel.append(seek);
  const readout = element('output');
  const description = element('p');
  section.append(controls, seekLabel, readout, description);

  const figures = element('div');
  figures.className = 'physio-animation-bilder';
  const diagram = animationDiagram(clip);
  if (diagram) figures.append(diagram.figure);
  const charts = (clip.kurven ?? []).map(({ name, einheit, punkte, bezugslinie }) => {
    const values = punkte.map(([, value]) => value);
    const chart = physiologyChart(element, {
      x: { min: start, max: end, label: zeit.achse },
      y: { min: Math.min(0, ...values), max: Math.max(...values), label: `${name} (${einheit})` },
      curves: [{ value: time => interpolateTimeCurve(time, punkte) }],
      references: bezugslinie,
    });
    figures.append(chart.figure);
    return chart;
  });
  section.append(figures);
  if (clip.einordnung) section.append(element('p', clip.einordnung));
  const sources = element('ul');
  for (const source of clip.quellen) {
    const item = element('li');
    const link = element('a', source.werk + ' · ' + source.fundstelle);
    link.dataset.hilfe = 'quelle';
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener';
    item.append(link);
    sources.append(item);
  }
  const notes = element('details');
  const summary = element('summary', 'Quellen zum Ablauf');
  summary.dataset.hilfe = 'aufklappen';
  notes.append(summary, sources);
  section.append(notes);
  const heading = panel.querySelector('h3');
  if (heading) heading.after(section);
  else panel.prepend(section);

  const phaseStart = i => zeit ? phasen[i].ab : i;
  let time = start, activePhase = -1, request = null, previous;
  function render() {
    const index = phasen.findLastIndex((_, i) => phaseStart(i) <= time);
    const phase = phasen[index];
    if (activePhase !== index) {
      activePhase = index;
      select.selectedIndex = index;
      onPhase?.(phase.name);
      description.textContent = [phase.zeitfenster, phase.text].filter(Boolean).join(' · ');
    }
    seek.value = time;
    const label = zeit ? `${number.format(zeit.ganzzahlig ? Math.floor(time) : time)} ${zeit.einheit}` : phase.name;
    seek.setAttribute('aria-valuetext', zeit ? `${label} · ${phase.name}` : label);
    if (readout.value !== label) readout.value = label;
    const until = index + 1 < phasen.length ? phaseStart(index + 1) : end;
    const span = until - phaseStart(index);
    diagram?.draw(index, span ? (time - phaseStart(index)) / span : 1, (time - start) / (end - start));
    for (const chart of charts) chart.draw(time);
  }

  function pause() {
    if (request !== null) cancelAnimationFrame(request);
    request = null;
    previous = undefined;
    play.textContent = time === end ? 'Erneut abspielen' : 'Abspielen';
  }
  function tick(now) {
    const elapsed = previous === undefined ? 0 : Math.min(now - previous, 100);
    previous = now;
    time = Math.min(end, time + elapsed * (end - start) / playbackMs);
    render();
    if (time < end) request = requestAnimationFrame(tick);
    else pause();
  }
  function playFromCurrent() {
    if (time === end) time = start;
    play.textContent = 'Pausieren';
    request = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => request !== null ? pause() : playFromCurrent());
  select.addEventListener('change', () => {
    time = phaseStart(select.selectedIndex);
    pause();
    render();
  });
  seek.addEventListener('input', () => {
    time = Number(seek.value);
    pause();
    render();
  });
  render();
  const close = () => {
    pause();
    section.remove();
  };
  close.suspend = () => {
    if (request === null) return undefined;
    pause();
    return playFromCurrent;
  };
  close.selectPhase = index => {
    if (index < 0 || index >= phasen.length) return;
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change'));
  };
  return close;
}
