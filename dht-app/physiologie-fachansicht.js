import { appendEinordnungQuellen } from './physiologie-einordnung-quellen.js';
import { fachthemen, referenzwertThemen } from './physiologie-datensaetze.js';
import { physiologyChart } from './physiologie-diagramm.js';

import { formatCalculated, formatMeasured } from './physiologie-zahlen.js';

function node(tag, value) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

function sourceLink(source) {
  const link = node('a', source.werk + ', ' + source.fundstelle);
  link.dataset.hilfe = 'quelle';
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function renderDiagram(diagram) {
  const { punkte } = diagram;
  const [firstX] = punkte[0];
  const [lastX, lastY] = punkte.at(-1);
  const ys = punkte.map(([, y]) => y);
  const { figure, draw } = physiologyChart(node, {
    x: { label: diagram.x, min: firstX, max: lastX },
    y: { label: diagram.y, min: Math.min(...ys), max: Math.max(...ys) },
    curves: [{
      label: diagram.label,
      value(input) {
        if (input >= lastX) return lastY;
        const index = punkte.findIndex(([x]) => x > input);
        const [leftX, leftY] = punkte[index - 1];
        const [rightX, rightY] = punkte[index];
        return leftY + (rightY - leftY) * (input - leftX) / (rightX - leftX);
      },
    }],
  });
  figure.prepend(node('h4', diagram.label));
  const caption = figure.querySelector('figcaption');
  caption.append(node('br'), diagram.bezug, node('br'), sourceLink(diagram.quelle));
  draw();
  return figure;
}

export function populatePhysiologyTopics(selector) {
  const group = node('optgroup');
  group.label = 'Physiologische Fachmodelle';
  for (const [id, label] of Object.entries(fachthemen)) group.append(new Option(label, id));
  const references = node('optgroup');
  references.label = 'Physiologische Referenzwerte';
  for (const [id, label] of Object.entries(referenzwertThemen)) {
    const option = new Option(label, id);
    if (id === 'fortpflanzung-maennlich') option.dataset.maleLab = 'true';
    references.append(option);
  }
  selector.append(group, references);
}

export function appendStructureLinks(panel, models, openStructure) {
  if (!models.length) return;
  const links = new Map();
  for (const model of models) {
    for (const [label, ids] of Object.entries(model.strukturverweise ?? {})) {
      if (!links.has(label)) links.set(label, new Set());
      for (const id of ids) links.get(label).add(id);
    }
  }
  const details = node('details');
  const summary = node('summary', 'Strukturen im Atlas');
  summary.dataset.hilfe = 'aufklappen';
  details.append(summary);
  const group = node('div');
  group.className = 'gruppe';
  for (const [label, ids] of links) {
    const button = node('button', label);
    button.dataset.hilfe = 'struktur-3d';
    button.type = 'button';
    button.addEventListener('click', () => openStructure(ids));
    group.append(button);
  }
  details.append(group);
  panel.append(details);
}

function appendMeasures(panel, model) {
  for (const [label, rows] of [['Messwerte', model.messwerte], ['Modellergebnisse', model.ergebnisse]]) {
    if (!rows?.length) continue;
    const calculation = model.rechenweg ? model : model.molekularkette ?? model;
    const list = node('dl');
    list.className = 'physio-measures';
    for (const row of rows) {
      const format = label === 'Modellergebnisse'
        ? value => formatCalculated(value, calculation, row.id)
        : formatMeasured;
      const { min, max, bezug } = row.bereich;
      const unit = row.einheit === '1' ? '' : ' ' + row.einheit;
      const range = min === max ? format(min) : format(min) + '–' + format(max);
      const value = row.normalwert !== undefined && min !== max ? format(row.normalwert) + unit + ' · ' : '';
      const description = node('dd', value + range + unit + ' · ' + bezug);
      if (label === 'Modellergebnisse') description.dataset.physioCalculated = '';
      description.append(node('br'), sourceLink(row.quelle));
      list.append(node('dt', row.label), description);
    }
    panel.append(node('h4', label), list);
  }
}

export function appendModelResults(panel, model) {
  panel.append(node('p', model.formel));
  appendMeasures(panel, model);
}

export function mountPhysiologyTopic(panel, model) {
  const close = node('button', 'Schließen');
  close.dataset.hilfe = 'karte-zu';
  close.type = 'button';
  close.dataset.physioClose = '';
  panel.replaceChildren(node('h3', model.label), close);
  if (model.begruendung) panel.append(node('p', model.begruendung));
  if (model.einordnung) panel.append(node('p', model.einordnung));
  appendEinordnungQuellen(panel, model.einordnung_quellen);
  if (model.formel) panel.append(node('p', model.formel));
  for (const diagram of model.diagramme ?? []) panel.append(renderDiagram(diagram));

  appendMeasures(panel, model);

  for (const loop of model.regelkreise ?? []) {
    const details = node('details');
    const summary = node('summary', loop.label);
    summary.dataset.hilfe = 'aufklappen';
    details.append(summary);
    for (const [label, text] of [
      ['Reiz', loop.reiz], ['Rezeptor', loop.rezeptor], ['Signalweg', loop.signalweg],
      ['Antwort', loop.antwort], ['Rückkopplung', loop.rueckkopplung],
    ]) {
      if (!text) continue;
      const line = node('p');
      line.append(node('strong', label), ' · ', text);
      details.append(line);
    }
    if (loop.quelle) details.append(sourceLink(loop.quelle));
    panel.append(details);
  }
  if (model.rueckwirkung?.length) {
    const feedback = node('p', model.rueckwirkung.join(' '));
    if (model.rueckwirkung_quelle) feedback.append(' · ', sourceLink(model.rueckwirkung_quelle));
    panel.append(feedback);
  }
  return { manual: true, usesVitalControls: false, caption: model.label, targets: 0,
    update() {}, close() { panel.replaceChildren(); } };
}

function reading(value, unit) {
  return formatMeasured(value) + (unit === '1' ? '' : ' ' + unit);
}

export function mountTopicPlayback(panel, model, calculate) {
  const chain = model.molekularkette;
  const axis = chain?.messwerte.find(row => row.id === chain.regler);
  if (!axis || !calculate || !chain.ergebnisse.length) return;
  const { min, max } = axis.bereich;
  if (!(max > min)) return;

  const values = Object.fromEntries(chain.messwerte.map(row => [row.id, row.beispiel]));
  const evaluate = input => calculate({ ...values, [axis.id]: input });
  const pointCount = 240;
  const samples = Array.from({ length: pointCount + 1 }, (_, index) =>
    evaluate(min + (max - min) * index / pointCount));
  const result = chain.ergebnisse.findLast(row =>
    samples.some(sample => sample[row.id] !== samples[0][row.id])) ?? chain.ergebnisse.at(-1);
  const ys = samples.map(sample => sample[result.id]);
  const low = Math.min(...ys, result.bereich.min);
  const high = Math.max(...ys, result.bereich.max);
  const axisLabel = row => row.label + (row.einheit === '1' ? '' : ' (' + row.einheit + ')');
  const chart = physiologyChart(node, {
    x: { min, max, label: axisLabel(axis) },
    y: { min: low, max: high, label: axisLabel(result) },
    curves: [{
      label: result.label,
      value(input) {
        const sample = Math.max(0, Math.min(pointCount, (input - min) / (max - min) * pointCount));
        const left = Math.floor(sample);
        return ys[left] + (sample - left) * (ys[Math.ceil(sample)] - ys[left]);
      },
    }],
  });

  const section = node('section');
  section.className = 'physio-animation';
  const play = node('button', 'Abspielen');
  play.dataset.hilfe = 'physio-pause';
  play.type = 'button';
  const range = node('input');
  range.dataset.hilfe = 'animation-zeit';
  Object.assign(range, { type: 'range', min, max, step: 'any', value: min });
  const label = node('label', axisLabel(axis));
  label.className = 'regler';
  label.append(range);
  const inputValue = node('output');
  const figures = node('div');
  figures.className = 'physio-animation-bilder';
  figures.append(chart.figure);
  const results = node('ul');
  const rows = chain.ergebnisse.map(row => {
    const item = node('li');
    results.append(item);
    return [row, item];
  });
  const sources = node('details');
  const summary = node('summary', 'Quellen zum Modell');
  summary.dataset.hilfe = 'aufklappen';
  sources.append(summary, sourceLink(axis.quelle), node('br'), sourceLink(result.quelle));
  section.append(node('h4', chain.label), play, label, inputValue, figures, results, sources);
  panel.querySelector('h3').after(section);

  let value = min, request = null, previous;
  const playbackMs = 10000;
  function render() {
    range.value = value;
    inputValue.value = reading(value, axis.einheit);
    range.setAttribute('aria-valuetext', inputValue.value);
    const computed = evaluate(value);
    for (const [row, item] of rows) {
      item.dataset.physioCalculated = '';
      item.textContent = row.label + ' · ' + formatCalculated(computed[row.id], chain, row.id)
        + (row.einheit === '1' ? '' : ' ' + row.einheit);
    }
    chart.draw(value);
  }
  function pause() {
    if (request !== null) cancelAnimationFrame(request);
    request = null;
    previous = undefined;
    play.textContent = value === max ? 'Erneut abspielen' : 'Abspielen';
  }
  function tick(now) {
    const elapsed = previous === undefined ? 0 : Math.min(now - previous, 100);
    previous = now;
    value = Math.min(max, value + elapsed * (max - min) / playbackMs);
    render();
    if (value < max) request = requestAnimationFrame(tick);
    else pause();
  }
  function playFromCurrent() {
    if (value === max) value = min;
    play.textContent = 'Pausieren';
    request = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => request !== null ? pause() : playFromCurrent());
  range.addEventListener('input', () => {
    value = range.valueAsNumber;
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
  return close;
}
