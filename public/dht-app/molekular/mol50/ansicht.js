const atlasURL = new URL('./funktionsatlas.json', import.meta.url);

const labGroups = {
  'oxygen-dissociation': ['Sauerstofftransport'],
  'pulmonary-shunt-content': ['Sauerstofftransport'],
  'exercise-vo2max': ['Sauerstofftransport'],
  'nervensystem-peripherer-nerv-leitung': ['Elektrische Erregung'],
  'endplate-quantal-driving-force': ['Synaptische Übertragung', 'Skelettmuskelkontraktion'],
  'cardiac-cycle': ['Elektrische Erregung'],
  'harnsystem-nierenmark-sammelrohr': ['Renaler Stofftransport'],
  'acid-base': ['Säure-Basen-Haushalt'],
  'verdauung-magen-saeuresekretion': ['Verdauung'],
  'digestion-absorption': ['Verdauung'],
  'verdauung-pankreas-exokrin': ['Verdauung', 'Epithelsekretion'],
  'platelet-target-renewal': ['Hämostase'],
  'insulin-effect': ['Hormonwirkung'],
  'endokrin-langerhans-insel': ['Hormonwirkung'],
  glucose: ['Hormonwirkung'],
  diabetes: ['Hormonwirkung'],
  thyroid: ['Hormonwirkung'],
  'verdauung-leberlaeppchen': ['Aminosäurestoffwechsel'],
};

let atlasRequest;

function loadAtlas() {
  atlasRequest ??= fetch(atlasURL).then(response => {
    if (!response.ok) throw new Error(`Funktionsatlas: HTTP ${response.status}`);
    return response.json();
  }).catch(error => {
    atlasRequest = undefined;
    throw error;
  });
  return atlasRequest;
}

function element(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function sourceLink(source) {
  const link = element('a', source.titel);
  link.dataset.hilfe = 'quelle';
  link.href = source.url;
  return link;
}

function renderAtlas(rows, groups) {
  const sections = new Map();
  for (const row of rows) {
    if (groups && !groups.includes(row.vorgang)) continue;
    if (!sections.has(row.vorgang)) {
      const section = element('details');
      section.open = Boolean(groups);
      const summary = element('summary', row.vorgang);
      summary.dataset.hilfe = 'aufklappen';
      section.append(summary);
      sections.set(row.vorgang, section);
    }
    const card = element('article');
    const tissue = row.gewebe.profil === null
      ? row.gewebe.fehlt
      : `${row.gewebe.profil} · ${row.gewebe.begruendung}`;
    card.append(element('h4', row.name), element('p', row.funktion),
      element('p', row.ort), element('p', tissue));
    const evidence = element('p');
    evidence.append(sourceLink(row.quelle), ` · ${row.quelle.fundstelle}`);
    card.append(evidence);
    if (row.krankheit) {
      const clinical = element('p');
      clinical.append(element('strong', row.krankheit.name),
        ` · ${row.krankheit.folge} `, sourceLink(row.krankheit.quelle));
      card.append(clinical);
    }
    sections.get(row.vorgang).append(card);
  }
  return [...sections.values()];
}

export function molecularAtlas(panel, groups) {
  const status = element('p');
  status.setAttribute('role', 'status');
  panel.append(status);
  let loading = false;
  async function populate() {
    if (!panel.open || panel.dataset.loaded || loading) return;
    loading = true;
    status.textContent = 'Moleküle werden geladen …';
    try {
      panel.append(...renderAtlas(await loadAtlas(), groups));
      panel.dataset.loaded = 'true';
      status.remove();
    } catch {
      status.textContent = 'Der Molekülkatalog konnte nicht geladen werden.';
      const retry = element('button', 'Erneut laden');
      retry.dataset.hilfe = 'molekular-laden';
      retry.type = 'button';
      retry.addEventListener('click', populate, { once: true });
      status.append(' ', retry);
    } finally {
      loading = false;
    }
  }
  panel.addEventListener('toggle', populate);
  populate();
}

export function molecularAtlasForLab(id) {
  if (!Object.hasOwn(labGroups, id)) return null;
  const groups = labGroups[id];
  const panel = element('details');
  const summary = element('summary', 'Tragende Moleküle');
  summary.dataset.hilfe = 'aufklappen';
  panel.append(summary);
  molecularAtlas(panel, groups);
  return panel;
}
