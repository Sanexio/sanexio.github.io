const diagrams = {
  lymph: ['../lymph-abfluss.json', renderLymph],
  nerven: ['./nervenbahnen.json', renderNerves],
};

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function renderLymph(panel, data, catalog) {
  const titles = new Map([...catalog.male, ...catalog.female].map(entry => [entry.id, entry.title]));
  const name = id => titles.get(id) ?? data.modellknoten[id]?.name ?? id;
  const label = element('label', 'Lymphstation ');
  const choice = document.createElement('select');
  const results = document.createElement('div');
  results.setAttribute('aria-live', 'polite');
  const stations = Object.keys(data.stationen).sort((a, b) => name(a).localeCompare(name(b), 'de'));
  choice.replaceChildren(...stations.map(id => new Option(name(id), id)));

  function renderStation() {
    const station = data.stationen[choice.value];
    const outflow = station.abfluss.map(edge =>
      name(edge.ziel) + ' (' + edge.status + ')' + (edge.hinweis ? ' · ' + edge.hinweis : ''));
    const drainage = station.einzugsgebiete.map(area => [
      area.strukturIds.map(name).join(', '), area.umfang,
    ].filter(Boolean).join(' · '));
    results.replaceChildren(
      element('p', 'Abfluss: ' + (outflow.join(' · ') || data.gruendeOhneAbfluss[station.abflussOffen] || 'Kein Abflussziel erfasst.')),
      element('p', 'Einzugsgebiet: ' + (drainage.join(' · ') || station.einzugsgebietOffen || 'Kein Einzugsgebiet erfasst.')),
    );
  }

  choice.addEventListener('change', renderStation);
  label.append(choice);
  panel.replaceChildren(label, results);
  renderStation();
}

function nerveButton(nerve, data, dialog, { segment, targetTitles, muscleContext, returnLabel = 'Zurück zur Nervenebene' } = {}) {
  const button = element('button', nerve.title);
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    dialog.querySelector('h2').textContent = 'Nerv · ' + nerve.title;
    dialog.querySelector('form button').textContent = returnLabel;
    const muscleTargets = nerve.muscleTargetIds?.map(id => targetTitles?.get(id)).filter(Boolean);
    const fields = [
      ['Ursprung', nerve.origin], ['Segmente', segment ?? nerve.segments],
      ['Verlauf', nerve.course],
      ['Motorische Versorgung', nerve.motorSupply?.join(', ')],
      ['Versorgungsgebiet', nerve.territory],
      ['Muskelziele im Katalog', muscleTargets?.join(', ')],
      ['Zuordnung am Muskel', muscleContext],
      ['Hinweis zum Muskelziel', nerve.muscleTerritoryNote],
      ['Lateinischer Name', nerve.latin?.value], ['Qualität', nerve.quality?.value],
      ['Schädeldurchtritt', nerve.skullPassage?.value], ['Kern', nerve.nucleus?.value],
      ['Hinweis', nerve.note],
    ];
    const details = dialog.querySelector('dl');
    details.replaceChildren(...fields.filter(([, value]) => value)
      .flatMap(([label, value]) => [element('dt', label), element('dd', value)]));
    for (const id of nerve.sources ?? []) {
      const source = data.sources[id];
      if (!source?.url) continue;
      const link = element('a', source.title);
      link.href = source.url;
      const citation = element('dd');
      citation.append(link, ' · ' + source.locator);
      details.append(element('dt', 'Quelle'), citation);
    }
    dialog.showModal();
  });
  return button;
}

function renderNerveClasses(panel, classes, catalog) {
  const entries = new Map([...catalog.male, ...catalog.female].map(entry => [entry.id, entry]));
  const classified = new Map(classes.flatMap(group => group.catalogIds.map(id => [id, group])));
  const options = [...classified.keys()].map(id => ({
    id, text: (entries.get(id)?.title ?? id) + ' · ' + classified.get(id).label,
  })).sort((a, b) => a.text.localeCompare(b.text, 'de') || a.id.localeCompare(b.id));
  const section = document.createElement('details');
  const label = element('label', 'Katalogstruktur ');
  const choice = document.createElement('select');
  choice.replaceChildren(...options.map(({ id, text }) => new Option(text, id)));
  const status = document.createElement('p');
  status.setAttribute('aria-live', 'polite');

  function updateStatus() {
    const { label, reason } = classified.get(choice.value);
    status.textContent = label + ' · ' + reason + ' (' + choice.value + ')';
  }

  choice.addEventListener('change', updateStatus);
  label.append(choice);
  section.append(element('summary', 'Klassenstatus der Katalogstrukturen'), label, status);
  panel.append(section);
  updateStatus();
}

function renderNerves(panel, data, catalog) {
  const label = element('label', 'Hirnnerv ');
  const choice = document.createElement('select');
  const result = document.createElement('p');
  result.setAttribute('aria-live', 'polite');
  choice.replaceChildren(...Object.entries(data.cranialNerves).map(([number, nerve]) =>
    new Option(number + ' · ' + nerve.title, number)));
  function renderNerve() {
    const nerve = data.cranialNerves[choice.value];
    result.textContent = [nerve.latin, nerve.quality, nerve.skullPassage, nerve.nucleus]
      .map(field => field?.value).filter(Boolean).join(' · ');
  }
  choice.addEventListener('change', renderNerve);
  label.append(choice);

  const name = id => data.structures[id]?.title ?? data.cranialNerves[id]?.title ?? id;
  const autonomic = document.createElement('details');
  const sympathetic = Object.entries(data.sympatheticTrunk.chains).map(([side, chain]) =>
    element('p', (side === 'L' ? 'Links' : 'Rechts') + ' · ' + chain.map(name).join(' → ')));
  const parasympathetic = Object.values(data.parasympatheticOrigins).flat().map(path =>
    element('li', path.map(name).join(' → ')));
  const paths = document.createElement('ul');
  paths.append(...parasympathetic);
  autonomic.append(element('summary', 'Vegetative Bahnen'),
    element('h3', data.sympatheticTrunk.title), ...sympathetic, element('h3', 'Parasympathikus'), paths);
  const cardiac = data.cardiacAutonomicEvidence;
  if (cardiac) {
    const source = data.sources[cardiac.source];
    const factor = value => value.toLocaleString('de-DE', { minimumFractionDigits: 2 });
    const citation = element('a', 'Katona et al. (1982)');
    citation.href = source.url;
    autonomic.append(element('h3', 'Vegetative Herzfrequenzkontrolle beim Menschen'),
      element('p', cardiac.group + ' · Eigenfrequenz ' + cardiac.intrinsicBpm + '/min · Ruhefrequenz '
        + cardiac.restingBpm + '/min · Sympathikus ×' + factor(cardiac.sympatheticMultiplier)
        + ' · Vagus ×' + factor(cardiac.vagalMultiplier)), citation);
  }
  panel.replaceChildren(label, result, autonomic);
  const dialog = document.querySelector('#muscle-nerve-dialog');
  if (dialog) {
    const targetTitles = new Map([...catalog.male, ...catalog.female]
      .filter(entry => entry.layer === 'muskel').map(entry => [entry.id, entry.title]));
    const profileGroups = [
      ['Hirnnerven und Trigeminusäste', 'cranialProfile', { ...data.cranialNerves, ...data.trigeminalDivisions }],
      ['Spinalnerven, Geflechte und Hautnerven', 'nerveProfile', data.structures],
    ];
    for (const [summary, dataKey, profiles] of profileGroups) {
      const section = document.createElement('details');
      const list = document.createElement('ul');
      for (const [id, nerve] of Object.entries(profiles)) {
        if (!nerve.origin && !nerve.muscleTargetIds?.length) continue;
        const item = document.createElement('li');
        const button = nerveButton(nerve, data, dialog, { targetTitles });
        button.dataset[dataKey] = id;
        item.append(button);
        list.append(item);
      }
      if (!list.childElementCount) continue;
      section.append(element('summary', summary), list);
      panel.append(section);
    }
  }
  if (data.catalogClasses?.length) renderNerveClasses(panel, data.catalogClasses, catalog);
  renderNerve();
}

function renderReferences(panel, entries) {
  if (!entries.length) return;
  const details = element('details');
  const list = element('ul');
  details.append(element('summary', 'Anatomische Fachreferenzen'), list);
  for (const entry of entries) {
    const item = element('li', entry.title);
    if (entry.latin) item.append('\u00a0·\u00a0', entry.latin);
    const explanation = entry.anatomy?.note ?? entry.scopeNote ?? entry.namingReason;
    if (explanation) item.append(element('p', explanation));
    const sources = entry.anatomy?.sources ?? [];
    if (sources.length) {
      const links = element('div');
      for (const [index, { url, ta2 }] of sources.entries()) {
        const source = element('a', ta2 ? 'TA2 ' + ta2 : 'Fachquelle');
        source.href = url;
        if (index > 0) links.append('\u00a0·\u00a0');
        links.append(source);
      }
      item.append(links);
    }
    list.append(item);
  }
  panel.append(details);
}

export function mountLayerAnatomy(panel, loadCatalog) {
  const loaded = new Map();
  let active;
  return {
    async show(layer, figure) {
      const key = layer + ':' + figure;
      if (key === active) return;
      active = key;
      const diagram = diagrams[layer];
      const referenceLayer = ['organ', 'gefaesse', 'lymph', 'heart-detail', 'muskel', 'reproductive'].includes(layer);
      panel.hidden = !diagram && !referenceLayer;
      panel.replaceChildren();
      if (panel.hidden) return;
      panel.textContent = 'Anatomische Angaben werden geladen …';
      try {
        const catalog = await loadCatalog();
        if (diagram && !loaded.has(layer)) {
          const response = await fetch(new URL(diagram[0], import.meta.url));
          if (!response.ok) throw new Error('Anatomische Angaben fehlen.');
          loaded.set(layer, await response.json());
        }
        if (key !== active) return;
        panel.replaceChildren();
        if (diagram) diagram[1](panel, loaded.get(layer), catalog);
        const layerID = layer === 'heart-detail' ? 'organ' : layer;
        renderReferences(panel, (catalog.fachreferenzen ?? []).filter(entry =>
          entry.layer === layerID && (!entry.figure || entry.figure === figure)));
        panel.hidden = !panel.childElementCount;
      } catch {
        if (key === active) {
          panel.replaceChildren(element('p', 'Anatomische Angaben konnten nicht geladen werden.'));
          active = undefined;
        }
      }
    },
  };
}

export function mountMuscleDetails(panel, dialog) {
  let profiles;
  let selection;

  async function read(path) {
    const response = await fetch(new URL(path, import.meta.url));
    if (!response.ok) throw new Error('Muskel- oder Nervendaten fehlen.');
    return response.json();
  }

  return async (id, meshIDs) => {
    const request = selection = {};
    panel.hidden = true;
    panel.replaceChildren();
    if (!id && !meshIDs.length) return;
    profiles ??= Promise.all([read('./muskelfunktion.json'), read(diagrams.nerven[0])])
      .then(([{ muskeln, sources }, nerves]) => ({
        sources,
        muscles: new Map(muskeln.flatMap(muscle => muscle.structureIds.map(key => [key, muscle]))),
        nerves,
      }))
      .catch(() => { profiles = undefined; });
    const data = await profiles;
    if (!data || selection !== request) return;
    const meshProfiles = new Set(meshIDs.map(key => data.muscles.get(key)).filter(Boolean));
    const muscle = data.muscles.get(id) ?? (meshProfiles.size === 1 ? [...meshProfiles][0] : undefined);
    if (!muscle) return;

    const details = document.createElement('dl');
    const add = (label, value) => details.append(element('dt', label), element('dd', value));
    if (muscle.ursprung) add('Ursprung', muscle.ursprung);
    if (muscle.ansatz) add('Ansatz', muscle.ansatz);
    for (const { ort, bewegung } of muscle.funktion) {
      add('Gelenk / Ort', ort);
      add('Funktion', bewegung);
    }
    if (muscle.innervation) {
      const { name, nervenbahnId, nervenbahnIds, segmente } = muscle.innervation;
      const targetIDs = nervenbahnIds ?? [nervenbahnId];
      const innervation = document.createElement('dd');
      const targets = targetIDs.map(key => [key,
        data.nerves.structures[key] ?? data.nerves.cranialNerves[key] ?? data.nerves.trigeminalDivisions?.[key]
      ]).filter(([, nerve]) => nerve);
      if (targets.length !== 1 || targets[0][1].title !== name) innervation.append(name);
      for (const [key, nerve] of targets) {
        const button = nerveButton(nerve, data.nerves, dialog, {
          segment: segmente ?? (nerve.segments ? undefined : muscle.segment),
          muscleContext: name !== nerve.title ? name : undefined,
          returnLabel: 'Zurück zum Muskel',
        });
        button.dataset.muscleNerve = key;
        innervation.append(' ', button);
      }
      details.append(element('dt', 'Innervation'), innervation);
    }
    const evidence = [muscle.belege?.funktion, muscle.belege?.innervation].filter(Boolean);
    const sourceIDs = new Set(evidence.flatMap(item => [item.source, ...(item.additionalSources ?? [])]));
    if (sourceIDs.size) {
      const citations = document.createElement('dd');
      for (const key of sourceIDs) {
        const source = data.sources[key];
        if (!source?.url) continue;
        const rows = [...new Set(evidence.filter(item => item.source === key).map(item => item.row))];
        const link = element('a', source.title + (rows.length ? ' · ' + rows.join(', ') : ''));
        link.href = source.url;
        citations.append(link, document.createElement('br'));
      }
      if (citations.childElementCount) details.append(element('dt', 'Quellen'), citations);
    }
    panel.replaceChildren(element('h3', muscle.title), details);
    panel.hidden = false;
  };
}
