const topics = new Set([
  'weibliche-organuebersicht', 'weibliche-harnwege', 'atlas-detail',
  'nervenbeispiele', 'kopfverformung',
]);
const data = new Map();
const layerNames = {
  haut: 'Körper', muskel: 'Muskeln', skelett: 'Skelett', organ: 'Organe',
  binde: 'Bänder & Sehnen', nerven: 'Nerven', gefaesse: 'Gefäße',
  urinary: 'Harnsystem', reproductive: 'Fortpflanzungsorgane', haare: 'Haare',
};
const numbers = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });

export async function loadAnatomy(topic) {
  if (!topics.has(topic)) throw new RangeError('Unbekannter Anatomiebereich');
  if (!data.has(topic)) {
    data.set(topic, fetch(new URL(topic + '.json', import.meta.url)).then(response => {
      if (!response.ok) throw Error('Lerninhalt fehlt: ' + topic);
      return response.json();
    }).catch(error => {
      data.delete(topic);
      throw error;
    }));
  }
  return data.get(topic);
}

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function sourceLink(source, label = 'Beleg') {
  const link = element('a', label);
  link.dataset.hilfe = 'quelle';
  link.href = source.url;
  link.title = source.title + ' · ' + source.locator;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', label + ' · ' + link.title);
  return link;
}

export function mountAnatomyPanel(host, reveal) {
  let topic, selected;
  return {
    show(id, content, figure, focusID) {
      if (topic === id && host.dataset.figure === figure && (!focusID || focusID === selected)) return;
      topic = id;
      host.dataset.anatomyTopic = id;
      host.dataset.figure = figure;
      host.hidden = false;
      const chooser = element('select');
      chooser.dataset.hilfe = 'struktur-frage';
      const label = element('label', 'Struktur ');
      label.append(chooser);
      const info = element('div');
      const note = element('p', content.scope);
      const questions = element('details');
      const summary = element('summary', 'Lernfragen');
      summary.dataset.hilfe = 'aufklappen';
      questions.append(summary);
      for (const question of content.questions) {
        const row = element('details');
        row.dataset.level = question.stufe;
        const answer = element('p', question.antwort + ' ');
        answer.append(sourceLink(content.sources[question.source]));
        const summary = element('summary', question.frage + ' · ' + question.stufe);
        summary.dataset.hilfe = 'aufklappen';
        row.append(summary, answer);
        questions.append(row);
      }

      for (const item of content.structures) chooser.add(new Option(item.de, item.id));
      if (content.structures.some(item => item.id === focusID)) chooser.value = focusID;
      function describe() {
        const item = content.structures.find(candidate => candidate.id === chooser.value);
        selected = item.id;
        const nomenclature = element('p');
        nomenclature.append(element('i', item.la), ' · ', sourceLink(content.sources[item.namesSource], 'TA2'));
        if (item.fma) nomenclature.append(' · ', sourceLink(content.sources[item.fmaSource], item.fma));
        const positions = element('ul');
        for (const relation of item.topography) {
          const row = element('li');
          const button = element('button', layerNames[relation.layer]);
          button.dataset.hilfe = 'struktur-ebene';
          button.type = 'button';
          button.setAttribute('aria-controls', 'view');
          button.addEventListener('click', () => reveal(id, relation.layer, relation.mesh ? [relation.mesh] : [], item.id));
          row.append(button, ' ', relation.text, ' ', sourceLink(content.sources[relation.source]));
          positions.append(row);
        }
        const measures = element('ul');
        for (const measure of item.measurements) {
          const row = element('li', measure.name + ' · ' + numbers.format(measure.min) + '–' +
            numbers.format(measure.max) + ' ' + measure.unit + ' (' + measure.population + ') ');
          row.append(sourceLink(content.sources[measure.source]));
          measures.append(row);
        }
        info.replaceChildren(nomenclature);
        const model = item.models?.find(entry => entry.figure === figure);
        if (model) {
          const button = element('button', 'In 3D zeigen');
          button.dataset.hilfe = 'struktur-3d';
          button.type = 'button';
          button.setAttribute('aria-controls', 'view');
          button.addEventListener('click', () => reveal(id, model.layer, model.meshes, item.id));
          info.append(button);
        } else if (item.modelGap) {
          info.append(element('p', item.modelGap));
        }
        info.append(positions);
        if (measures.childElementCount) info.append(measures);
        if (item.measurementGap) info.append(element('p', item.measurementGap));
      }
      chooser.addEventListener('change', describe);
      describe();
      host.replaceChildren(element('h2', content.title), ...(content.scope ? [note] : []), label, info, questions);
    },
    get current() { return { topic, selected }; },
    hide() {
      host.hidden = true;
      delete host.dataset.anatomyTopic;
      topic = selected = undefined;
    },
  };
}
