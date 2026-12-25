import { appendEinordnungQuellen } from './physiologie-einordnung-quellen.js';
import { fachthemen } from './physiologie-datensaetze.js';
import { physiologyChart } from './physiologie-diagramm.js';

const number = new Intl.NumberFormat('de-DE', { maximumSignificantDigits: 12 });

function node(tag, value) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

function sourceLink(source) {
  const link = node('a', source.werk + ', ' + source.fundstelle);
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
  selector.append(group);
}

export function appendStructureLinks(panel, models, openStructure) {
  if (!models.length) return;
  const links = new Map();
  for (const model of models) {
    for (const [label, ids] of Object.entries(model.strukturverweise)) {
      if (!links.has(label)) links.set(label, new Set());
      for (const id of ids) links.get(label).add(id);
    }
  }
  const details = node('details');
  details.append(node('summary', 'Strukturen im Atlas'));
  const group = node('div');
  group.className = 'gruppe';
  for (const [label, ids] of links) {
    const button = node('button', label);
    button.type = 'button';
    button.addEventListener('click', () => openStructure(ids));
    group.append(button);
  }
  details.append(group);
  panel.append(details);
}

export function mountPhysiologyTopic(panel, model) {
  const close = node('button', 'Schließen');
  close.type = 'button';
  close.dataset.physioClose = '';
  panel.replaceChildren(node('h3', model.label), close);
  if (model.begruendung) panel.append(node('p', model.begruendung));
  if (model.einordnung) panel.append(node('p', model.einordnung));
  appendEinordnungQuellen(panel, model.einordnung_quellen);
  if (model.formel) panel.append(node('p', model.formel));
  for (const diagram of model.diagramme ?? []) panel.append(renderDiagram(diagram));

  for (const [label, rows] of [['Messwerte', model.messwerte], ['Modellergebnisse', model.ergebnisse]]) {
    if (!rows?.length) continue;
    const list = node('dl');
    list.className = 'physio-measures';
    for (const row of rows) {
      const { min, max, bezug } = row.bereich;
      const unit = row.einheit === '1' ? '' : ' ' + row.einheit;
      const range = min === max ? number.format(min) : number.format(min) + '–' + number.format(max);
      const value = row.normalwert !== undefined && min !== max ? number.format(row.normalwert) + unit + ' · ' : '';
      const description = node('dd', value + range + unit + ' · ' + bezug);
      description.append(node('br'), sourceLink(row.quelle));
      list.append(node('dt', row.label), description);
    }
    panel.append(node('h4', label), list);
  }

  for (const loop of model.regelkreise ?? []) {
    const details = node('details');
    details.append(node('summary', loop.label));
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
