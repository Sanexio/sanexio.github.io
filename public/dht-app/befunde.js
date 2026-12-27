import { bindChoroidPlexus } from './plexus-chorioideus.js';
import bicepsSources from './bizeps-ursprung.json' with { type: 'json' };
import bronchusVariants from './bronchus-varianten.json' with { type: 'json' };
import pectoralisSources from './pectoralis-ansatz.json' with { type: 'json' };
import pectoralisOriginSources from './pectoralis-ursprung.json' with { type: 'json' };
import tricepsSources from './trizeps-ursprung.json' with { type: 'json' };
import rectusFemorisSources from './rectus-femoris-ansatz.json' with { type: 'json' };
import renalPyramidSource from './nierenpyramide-c.json' with { type: 'json' };
import monroSource from './foramina-monroi.json' with { type: 'json' };

const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat('de-DE', { timeZone: 'UTC', dateStyle: 'medium' });
const value = (row) => [number.format(row.wert), row.einheit].filter(Boolean).join(' ');
const range = (reference) => reference ? [reference.unten, reference.oben].map(v => number.format(v)).join('–') : 'Ohne Referenz';
const deviation = ({ wert, referenz }) => referenz ? (wert < referenz.unten ? -1 : Number(wert > referenz.oben)) : 0;
const statusOf = (row) => !row.referenz ? 'Ohne Referenz' : ['Unter der Referenz', 'Im Referenzbereich', 'Über der Referenz'][deviation(row) + 1];

const organs = new Map([
  ['org1:organ:kidney-right', 'Niere rechts'],
  ['TA2:3023:M', 'Leber'],
  ['TA2:3114:M', 'Bauchspeicheldrüse'],
  ['TA2:3863:M', 'Schilddrüse'],
  ['org1:organ:lung-left', 'Lunge links'],
  ['org1:organ:heart', 'Herz'],
]);

const examples = [
  ['2026-11-25', 'Ultraschall', 'Bildgebung', 'TA2:3023:M', '▧'],
  ['2026-11-24', 'Lungenfunktion', 'Funktionsuntersuchung', 'org1:organ:lung-left', '≋'],
  ['2026-11-23', 'EKG', 'Elektrokardiografie', 'org1:organ:heart', '⌁'],
];

function node(tag, content, parent) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  parent?.append(element);
  return element;
}

function button(text, parent, activate) {
  const element = node('button', text, parent);
  element.type = 'button';
  element.addEventListener('click', activate);
  return element;
}

function svg(tag, attributes, parent) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, val] of Object.entries(attributes)) element.setAttribute(key, val);
  parent.append(element);
  return element;
}

function graph(parent, sets, label) {
  const dates = sets[0].map(point => Date.parse(point.day));
  const span = dates.at(-1) - dates[0] || 1;
  const maximum = Math.max(1, ...sets.flatMap(points => points.map(({ row }) => Math.max(row.wert, row.referenz?.oben ?? 0)))) * 1.15;
  const x = (time) => 12 + (time - dates[0]) / span * 276;
  const y = (v) => 102 - v / maximum * 94;
  const chart = svg('svg', { viewBox: '0 0 300 114', role: 'img', 'aria-label': label }, parent);
  if (sets.length === 1) {
    sets[0].forEach(({ row }, i) => {
      if (!row.referenz) return;
      const start = i === 0 ? x(dates[i]) : (x(dates[i - 1]) + x(dates[i])) / 2;
      const end = i === dates.length - 1 ? x(dates[i]) : (x(dates[i]) + x(dates[i + 1])) / 2;
      svg('rect', { x: start, y: y(row.referenz.oben), width: Math.max(3, end - start), height: y(row.referenz.unten) - y(row.referenz.oben), fill: '#deede1' }, chart);
    });
  }
  sets.forEach((points, index) => {
    const color = index === 0 ? '#0b6b6b' : '#6046a6';
    const positions = points.map(({ day, row }) => [x(Date.parse(day)), y(row.wert)]);
    svg('polyline', { points: positions.map(point => point.join(',')).join(' '), stroke: color, 'stroke-width': 3, fill: 'none' }, chart);
    for (const [cx, cy] of positions) svg('circle', { cx, cy, r: 3, fill: color }, chart);
  });
}

function historyTable(parent, points) {
  const table = node('table', undefined, parent);
  const header = table.createTHead().insertRow();
  for (const label of ['Datum', 'Messwert', 'Referenz']) {
    const cell = node('th', label, header);
    cell.scope = 'col';
  }
  const body = table.createTBody();
  for (const { day, row } of points) {
    const tr = body.insertRow();
    for (const text of [date.format(new Date(day)), value(row), range(row.referenz)]) node('td', text, tr);
  }
  const row = points.at(-1).row;
  if (row.hinweis) node('p', row.hinweis, parent);
  if (row.referenz) {
    const source = node('small', 'Referenzquelle: ' + row.referenz.herkunft, parent);
    source.className = 'befunde-quelle';
    if (row.referenz.population) node('p', 'Bezugsgruppe: ' + row.referenz.population, parent);
  }
}

const layerNames = {
  haut: 'Körperhülle', haare: 'Haare', muskel: 'Muskeln', skelett: 'Skelett',
  organ: 'Organe', binde: 'Bänder und Sehnen', nerven: 'Nerven', gefaesse: 'Gefäße',
  lymph: 'Lymphsystem', faszien: 'Faszien', urinary: 'Harnsystem', reproductive: 'Fortpflanzungsorgane',
};
const folded = value => value?.toLocaleLowerCase('de-DE') ?? '';
const contains = (entry, query) => [entry.title, entry.id, entry.latin, ...entry.names, ...entry.aliases].some(term => folded(term).includes(query));

export function mountFindings(showOrgan, complaints, nearby, showComplaint, anatomy, setMarkers) {
  const get = id => document.getElementById('befunde-' + id);
  const selectDate = get('termin');
  const selectOrgan = get('organ');
  const structure = get('struktur');
  const groups = get('gruppen');
  let exams = [];
  const panel = document.getElementById('befunde');
  const returnToFigure = get('zur-figur');
  let markerOrigin;
  let focusRequest = 0;
  const expanded = new Set();
  const names = new Map();
  let catalogPromise, searchRequest = 0;
  function loadCatalog() {
    catalogPromise ??= anatomy.loadStructureCatalog().then(async data => {
      const catalog = { ...data };
      catalog.female = await anatomy.prepareFemaleCatalog(catalog.female);
      catalog.male = [monroSource, ...catalog.male.filter(entry => entry.id !== monroSource.id).map(bindChoroidPlexus), ...bicepsSources, ...pectoralisSources,
        ...pectoralisOriginSources, ...tricepsSources, ...rectusFemorisSources];
      const femaleEntries = new Map(catalog.female.map(entry => [entry.id, entry]));
      const variants = [];
      for (const group of bronchusVariants.groups) {
        const segments = group.segments.map(id => femaleEntries.get(id));
        if (segments.some((part, index) => !part || part.layer !== group.layer
            || part.web.length !== 1 || part.web[0] !== group.segments[index])) continue;
        variants.push({
          id: group.id, title: group.title, latin: group.latin, layer: group.layer,
          names: [group.keyword], aliases: [], web: group.segments, isolateInFigure: true,
          credit: segments[0].credit, sourceURL: bronchusVariants.sourceURL,
          license: 'CC BY 4.0', licenseURL: bronchusVariants.licenseURL, scopeNote: group.scopeNote,
        });
      }
      catalog.female = [...variants, renalPyramidSource, ...catalog.female];
      catalog.lookup = Object.fromEntries(['male','female'].map(figure => [figure, {
        ids: new Map(catalog[figure].map(entry => [entry.id, entry])),
        meshes: new Map(catalog[figure].flatMap(entry => entry.web.map(id => [id, entry]))),
      }]));
      return catalog;
    }).catch(error => {
      catalogPromise = undefined;
      throw error;
    });
    return catalogPromise;
  }

  function pointsFor(id) {
    return exams.filter(exam => exam.zeitpunkt <= selectDate.value).flatMap(exam => {
      const row = exam.ergebnisse.find(result => result.id === id);
      return row ? [{ day: exam.zeitpunkt, row }] : [];
    });
  }

  async function focus(id, filter = false) {
    const token = ++focusRequest;
    if (filter) {
      selectOrgan.value = id;
      render();
    }
    structure.textContent = organs.get(id) || '';
    details(id, []);
    if (!id) {
      await showOrgan('all', '');
      return;
    }
    const shown = await showOrgan(id, organs.get(id));
    if (token === focusRequest) {
      structure.textContent += shown ? ' · in der Figur markiert' : ' · in dieser Figur ohne eindeutiges Netz';
      details(id, shown ? nearby() : []);
    }
  }

  function details(id, neighbors) {
    const summary = get('strukturdetails');
    summary.replaceChildren();
    summary.hidden = !id;
    if (!id) return;
    const label = organs.get(id);
    const latin = names.get(id)?.latein;
    const terms = [label, latin].filter(Boolean).join(' · ');
    node('p', terms, summary);
    addLabLinks(summary, anatomy.entry(id), anatomy.figure());
    if (!neighbors.length) return;
    const list = node('details', undefined, summary);
    node('summary', 'Benachbarte Organnetze', list).dataset.hilfe = 'befund-abschnitt';
    const buttons = node('div', undefined, list);
    buttons.className = 'gruppe';
    for (const neighbor of neighbors) {
      const match = [...organs].find(([, label]) => label === neighbor);
      if (match) button(neighbor, buttons, () => focus(match[0], true)).dataset.hilfe = 'struktur-3d';
    }
  }

  function addLabLinks(location, entry, figure) {
    if (!entry) return;
    for (const lab of anatomy.experiments(entry, figure)) {
      const link = button(lab.title, location, () => {
        if (figure === anatomy.figure()) anatomy.openLab(lab.id, link);
      });
      link.dataset.hilfe = 'labor-oeffnen';
      link.dataset.structureLab = lab.id;
    }
  }

  function resultCard(row, parent, current) {
    const article = node('article', undefined, parent);
    article.id = 'befund-' + row.id;
    const label = row.strukturen[0]?.id;
    const heading = node('h4', row.bezeichnung, article);
    heading.tabIndex = -1;
    node('strong', value(row), article);
    const status = node('p', statusOf(row), article);
    status.classList.toggle('abweichend', deviation(row) !== 0);

    if (row.referenz) {
      const text = 'Referenz ' + range(row.referenz) + ' ' + row.einheit +
        (row.referenz.population ? ' · ' + row.referenz.population : '');
      const max = Math.max(row.referenz.oben * 1.2, row.wert * 1.1, 1);
      const meter = node('meter', undefined, article);
      meter.min = Math.min(0, row.wert, row.referenz.unten);
      meter.max = max;
      meter.low = row.referenz.unten;
      meter.high = row.referenz.oben;
      meter.optimum = (meter.low + meter.high) / 2;
      meter.value = row.wert;
      meter.setAttribute('aria-label', text);
      node('small', text, article);
    }

    const points = pointsFor(row.id);
    const previous = points.at(-2);
    const comparison = previous && row.vergleichbar && previous.row.vergleichbar && previous.row.einheit === row.einheit
      ? 'Seit ' + date.format(new Date(previous.day)) + '  ' + (row.wert > previous.row.wert ? '+' : '') + number.format(row.wert - previous.row.wert) + ' ' + row.einheit
      : 'Kein vergleichbarer Vorwert';
    node('p', comparison, article);
    if (label && organs.has(label)) button('Auf der Figur zeigen', article, () => focus(label)).dataset.hilfe = 'struktur-3d';
    const details = node('details', undefined, article);
    node('summary', 'Verlauf und Details', details).dataset.hilfe = 'befund-abschnitt';
    details.addEventListener('toggle', () => {
      if (!details.open || details.children.length > 1) return;
      graph(details, [points], row.bezeichnung + ' · synthetischer Verlauf');
      historyTable(details, points);
      node('small', current.herkunft, details);
    });
  }

  async function detailAtlas(entry, catalog, figure) {
    const token = ++focusRequest;
    const location = get('strukturdetails');
    location.replaceChildren();
    location.hidden = false;
    structure.textContent = entry.title;
    node('h3', entry.title, location);
    if (entry.namingReason) node('p', entry.namingReason, location);
    const system = catalog.systems?.[entry.system] ?? layerNames[entry.layer];
    node('p', [entry.latin, system, entry.id].filter(Boolean).join(' · '), location);
    const aliases = [...new Set(entry.names)].filter(name => name !== entry.title && name !== entry.latin);
    if (aliases.length) node('p', aliases.join(' · '), location);
    const lexicon = await anatomy.readLexicon();
    if (token !== focusRequest) return;
    const article = lexicon.get(entry.id);
    const binding = catalog.lexicon[entry.id];
    if (article) {
      node('p', article.text, location).className = 'lexikontext';
    } else if (binding) {
      node('h4', binding[0], location);
      node('p', binding[1], location);
      node('small', binding[2], location);
    }
    if (entry.sourceURL) {
      const source = node('p', undefined, location);
      const credit = node('a', entry.credit, source);
      credit.dataset.hilfe = 'quelle';
      credit.href = entry.sourceURL;
      source.append(' · ');
      const license = node('a', entry.license, source);
      license.dataset.hilfe = 'quelle';
      license.href = entry.licenseURL;
    } else if (entry.credit) {
      node('p', [entry.credit, entry.license].filter(Boolean).join(' · '), location);
    }
    if (entry.scopeNote) node('p', entry.scopeNote, location);
    addLabLinks(location, entry, figure);
    button('Befunde anzeigen', location, async () => {
      if (organs.has(entry.id)) {
        await focus(entry.id, true);
      } else {
        const label = entry.title;
        if (!Array.from(selectOrgan.options).some(option => option.value === entry.id)) {
          selectOrgan.append(new Option(label, entry.id));
        }
        selectOrgan.value = entry.id;
        render();
        groups.scrollIntoView({ block: 'nearest' });
      }
    }).dataset.hilfe = 'befunde-anzeigen';
    const adjacent = entry.web.length ? await anatomy.show(entry, figure) : [];
    if (token !== focusRequest) return;
    if (adjacent === null || !entry.web.length) {
      node('p', 'Für diese Struktur ist in dieser Browseransicht kein eigenes Netz zugeordnet.', location);
      return;
    }
    const lookup = catalog.lookup[figure];
    const neighbors = [...new Set(adjacent.map(id => lookup.ids.get(id) ?? lookup.meshes.get(id)).filter(Boolean))]
      .filter(other => other !== entry).slice(0, 4);
    if (neighbors.length) {
      const details = node('details', undefined, location);
      node('summary', 'Benachbarte Strukturen', details).dataset.hilfe = 'befund-abschnitt';
      const buttons = node('div', undefined, details);
      buttons.className = 'gruppe';
      for (const neighbor of neighbors) button(neighbor.title, buttons, () => detailAtlas(neighbor, catalog, figure)).dataset.hilfe = 'strukturkarte';
    }
  }

  async function search() {
    const results = get('suchergebnisse');
    const serial = ++searchRequest;
    results.replaceChildren();
    const query = folded(get('suche').value.trim());
    if (!query) return;
    const legacy = [...organs].filter(([id, label]) => {
      const entry = names.get(id);
      return [label, entry?.latein, ...(entry?.namen || [])].some(term => folded(term).includes(query));
    }).slice(0, 8);
    const figure = anatomy.figure();
    let catalog;
    try {
      catalog = await loadCatalog();
    } catch (error) {
      if (serial !== searchRequest) return;
      for (const [id, label] of legacy) button(label, results, () => focus(id, true)).dataset.hilfe = 'struktur-3d';
      node('p', error.message, results);
      return;
    }
    if (serial !== searchRequest || figure !== anatomy.figure()) return;
    for (const [id, label] of legacy) button(label, results, async () => {
      const token = focusRequest + 1;
      await focus(id, true);
      const binding = catalog.lexicon[id];
      if (binding && token === focusRequest && selectOrgan.value === id) {
        node('h4', binding[0], get('strukturdetails'));
        node('p', binding[1], get('strukturdetails'));
        node('small', binding[2], get('strukturdetails'));
      }
    }).dataset.hilfe = 'struktur-3d';
    const known = new Set(legacy.map(([id]) => id));
    const matches = catalog[figure].filter(entry => !known.has(entry.id) && contains(entry, query));
    matches.sort((a, b) => Number(folded(b.title) === query || folded(b.id) === query)
      - Number(folded(a.title) === query || folded(a.id) === query) || a.title.localeCompare(b.title, 'de'));
    const heading = node('p', matches.length + legacy.length + ' Treffer', results);
    heading.className = 'struktur-trefferzahl';
    let shown = 0;
    function page() {
      results.querySelector('[data-weitere]')?.remove();
      for (const entry of matches.slice(shown, shown + 24)) {
        const side = entry.id.endsWith(':L') ? 'links' : entry.id.endsWith(':R') ? 'rechts' : '';
        const title = side && !folded(entry.title).includes(side) ? entry.title + ' ' + side : entry.title;
        const result = button(title + ' · ' + (layerNames[entry.layer] ?? entry.layer), results,
          () => detailAtlas(entry, catalog, figure));
        result.dataset.hilfe = 'strukturkarte';
        result.dataset.struktur = entry.id;
      }
      shown += 24;
      if (shown < matches.length) {
        const more = button('Weitere Treffer', results, page);
        more.dataset.hilfe = 'weitere-treffer';
        more.dataset.weitere = '';
      }
    }
    page();
  }

  function updateMarkers() {
    const current = exams.find(exam => exam.zeitpunkt === selectDate.value);
    const counts = new Map();
    for (const row of current.ergebnisse) {
      for (const { id } of row.strukturen) counts.set(id, (counts.get(id) ?? 0) + Number(deviation(row) !== 0));
    }
    const byOrgan = new Map([...counts].map(([id, count]) => [
      id, [{ title: 'Messwerte', symbol: count ? '!' + count : '✓' }],
    ]));
    for (const [, title, , id, symbol] of examples) {
      if (!byOrgan.has(id)) byOrgan.set(id, []);
      byOrgan.get(id).push({ title, symbol, text: true });
    }
    setMarkers([...byOrgan].map(([id, entries]) => ({ id, label: organs.get(id), entries })));
  }

  function openMarker(id, entry, control) {
    ++focusRequest;
    panel.open = true;
    selectOrgan.value = id;
    structure.textContent = organs.get(id);
    details(id, []);
    markerOrigin = control;
    returnToFigure.hidden = false;
    render();
    let target = returnToFigure;
    if (entry.text) {
      get('texte').open = true;
      const text = [...get('texte').querySelectorAll('[data-beispiel]')].find(item => item.dataset.beispiel === id);
      text.open = true;
      target = text.querySelector('summary');
    }
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center' });
  }

  function closeMarker() {
    const origin = markerOrigin;
    markerOrigin = undefined;
    returnToFigure.hidden = true;
    selectOrgan.value = '';
    structure.textContent = '';
    details('', []);
    render();
    const target = origin.getClientRects().length ? origin : document.getElementById('befunde-auf-figur');
    target.focus({ preventScroll: true });
    document.getElementById('view').scrollIntoView({ block: 'center' });
  }

  returnToFigure.addEventListener('click', closeMarker);
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && markerOrigin) {
      event.preventDefault();
      closeMarker();
    }
  });

  function selectExamination() {
    render();
    updateMarkers();
  }

  function render() {
    if (!exams.length) return;
    const current = exams.find(exam => exam.zeitpunkt === selectDate.value);
    if (!current) return;
    get('kurzstatus').textContent = 'Synthetische Untersuchung vom ' + date.format(new Date(current.zeitpunkt)) +
      ' · ' + current.ergebnisse.length + ' Werte · ' + current.ergebnisse.filter(row => deviation(row) !== 0).length + ' außerhalb der Referenz';
    const filter = selectOrgan.value;
    const rows = current.ergebnisse.filter(row => !filter || row.strukturen.some(b => b.id === filter));
    const abnormal = rows.filter(row => deviation(row) !== 0);
    const alerts = get('abweichungen');
    alerts.replaceChildren();
    node('h3', 'Abweichungen', alerts);
    node('p', abnormal.length ? abnormal.length + ' Werte außerhalb der zugehörigen Referenz.' : 'Keine Abweichung in dieser Auswahl.', alerts);
    const explanation = node('details', undefined, alerts);
    node('summary', 'Referenzbalken verstehen', explanation).dataset.hilfe = 'befund-abschnitt';
    node('p', 'Der Balken zeigt die Position des Werts im angegebenen Laborreferenzbereich. Die Referenz kann sich je Untersuchung unterscheiden.', explanation);
    const shortcuts = node('div', undefined, alerts);
    shortcuts.className = 'gruppe';
    for (const row of abnormal.slice(0, 3)) {
      button(row.bezeichnung + ' · ' + value(row), shortcuts, () => {
        const card = document.getElementById('befund-' + row.id);
        card.closest('details').open = true;
        card.querySelector('h4').focus();
        if (row.strukturen[0]) focus(row.strukturen[0].id);
      }).dataset.hilfe = 'befund-abweichung';
    }
    if (abnormal.length > 3) button('Alle Abweichungen zeigen', shortcuts, () => {
      for (const row of abnormal) document.getElementById('befund-' + row.id).closest('details').open = true;
    }).dataset.hilfe = 'befund-alle';

    const pressure = get('druck');
    pressure.replaceChildren();
    if (!filter) {
      const sys = pointsFor('sys'), dia = pointsFor('dia');
      node('h3', 'Blutdruck', pressure);
      node('p', number.format(sys.at(-1).row.wert) + ' / ' + value(dia.at(-1).row), pressure);
      const details = node('details', undefined, pressure);
      node('summary', 'Systolischer und diastolischer Verlauf', details).dataset.hilfe = 'befund-abschnitt';
      graph(details, [sys, dia], 'Synthetischer Blutdruck · systolisch und diastolisch');
      node('p', 'Obere Kurve: systolisch. Untere Kurve: diastolisch.', details);
    }

    groups.replaceChildren();
    if (!rows.length) node('p', 'Für diese Struktur liegen keine Messwerte vor.', groups);
    const categories = [...new Set(rows.map(row => row.gruppe))].sort((a, b) => a.localeCompare(b, 'de'));
    for (const category of categories) {
      const categoryRows = rows.filter(row => row.gruppe === category);
      const section = node('details', undefined, groups);
      section.open = expanded.has(category) || Boolean(filter);
      const count = categoryRows.filter(row => deviation(row) !== 0).length;
      node('summary', category + ' · ' + categoryRows.length + ' Werte' + (count ? ' · ' + count + ' abweichend' : ''), section).dataset.hilfe = 'befund-abschnitt';
      section.addEventListener('toggle', () => section.open ? expanded.add(category) : expanded.delete(category));
      const cards = node('div', undefined, section);
      cards.className = 'befunde-karten';
      for (const row of categoryRows) resultCard(row, cards, current);
    }
    renderConversation();
    syncTimelineSelection();
  }

  function onsetDay(value) {
    const clean = value.trim();
    const german = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(clean);
    const iso = german ? german[3] + '-' + german[2].padStart(2, '0') + '-' + german[1].padStart(2, '0') : clean;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const time = Date.parse(iso);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === iso ? iso : '';
  }

  function syncTimelineSelection() {
    for (const control of get('zeitleiste').querySelectorAll('[data-untersuchung]')) {
      control.setAttribute('aria-pressed', String(control.dataset.untersuchung === selectDate.value));
    }
  }

  function renderTimeline() {
    const list = get('zeitleiste').querySelector('ol');
    list.replaceChildren();
    const records = [
      ...exams.map(exam => ({
        day: exam.zeitpunkt, exam: exam.zeitpunkt,
        title: 'Untersuchung · ' + exam.ergebnisse.length + ' Messwerte',
        activate() { selectDate.value = exam.zeitpunkt; selectExamination(); },
      })),
      ...examples.map(([day, title, category, id]) => ({
        day, title: category + ' · ' + title,
        activate() {
          get('texte').open = true;
          get('texte').querySelector('[data-beispiel="' + id + '"]').open = true;
          focus(id, true);
        },
      })),
      ...complaints().map(entry => ({
        day: onsetDay(entry.onset), title: 'Beschwerde · ' + entry.text,
        activate() { showComplaint(entry.id); },
      })),
    ];
    records.sort((a, b) => b.day.localeCompare(a.day));
    for (const record of records) {
      const row = node('li', undefined, list);
      if (record.day) {
        const timestamp = node('time', date.format(new Date(record.day)), row);
        timestamp.dateTime = record.day;
      } else {
        node('span', 'Ohne Kalenderdatum', row);
      }
      const control = button(record.title, row, record.activate);
      control.dataset.hilfe = 'befund-zeitleiste';
      if (record.exam) control.dataset.untersuchung = record.exam;
    }
    syncTimelineSelection();
  }

  function renderConversation() {
    const target = get('gespraech').querySelector('div');
    target.replaceChildren();
    const latest = exams.at(-1);
    node('p', 'Synthetische Gesprächsvorbereitung · letzte Untersuchung ' + date.format(new Date(latest.zeitpunkt)), target);
    const values = node('ul', undefined, target);
    for (const row of latest.ergebnisse.filter(row => deviation(row) !== 0)) {
      node('li', row.bezeichnung + ' · ' + value(row) + ' · ' + statusOf(row), values);
    }
    const markers = complaints();
    node('p', 'Beschwerdepunkte in dieser Ansicht: ' + markers.length, target);
    if (markers.length) {
      const points = node('ul', undefined, target);
      for (const marker of markers) node('li', marker.text, points);
    }
    const list = node('ul', undefined, target);
    for (const [day, title] of examples) node('li', date.format(new Date(day)) + ' · ' + title + ' · synthetisches Beispiel', list);
    for (const exam of exams.slice(-3).reverse()) node('li', date.format(new Date(exam.zeitpunkt)) + ' · ' + exam.herkunft, list);
  }

  selectDate.addEventListener('change', selectExamination);
  selectOrgan.addEventListener('change', () => focus(selectOrgan.value, true));
  get('suche').addEventListener('input', search);
  get('gespraech').addEventListener('toggle', () => { if (exams.length) renderConversation(); });

  async function load() {
    const files = ['befunde-beispiel-v2.json', 'organ-bezeichnungen.json', 'struktur-namen.json'];
    const [data, atlas, catalog] = await Promise.all(files.map(async file => {
      const response = await fetch(new URL(file, import.meta.url));
      if (!response.ok) throw new Error('Befundquelle fehlt');
      return response.json();
    }));
    for (const entry of catalog) names.set(entry.id, entry);
    const labels = new Set(organs.values());
    for (const { id, bezeichnung } of atlas) {
      if (organs.has(id) || labels.has(bezeichnung)) continue;
      organs.set(id, bezeichnung);
      labels.add(bezeichnung);
    }
    if (data.version !== 2 || !data.kennzeichnung.includes('vollständig synthetisch') ||
        !data.untersuchungen.every(exam => exam.herkunft === 'Synthetische Beispieluntersuchung')) {
      throw new Error('Ungültige Befundquelle');
    }
    exams = data.untersuchungen.sort((a, b) => a.zeitpunkt.localeCompare(b.zeitpunkt));
    selectDate.replaceChildren(...exams.map(exam => new Option(date.format(new Date(exam.zeitpunkt)), exam.zeitpunkt)));
    selectDate.value = exams.at(-1).zeitpunkt;
    selectOrgan.replaceChildren(new Option('Alle Befunde', ''), ...[...organs].map(([id, name]) => new Option(name, id)));
    const texts = get('texte').querySelector('ul');
    for (const [day, title, category, id] of examples) {
      const item = node('li', undefined, texts);
      const detail = node('details', undefined, item);
      detail.dataset.beispiel = id;
      node('summary', title + ' · ' + date.format(new Date(day)), detail).dataset.hilfe = 'befund-abschnitt';
      node('p', category + ' · synthetischer Texteintrag · ' + organs.get(id), detail);
      button('Auf der Figur zeigen', detail, () => focus(id, true)).dataset.hilfe = 'struktur-3d';
    }
    const mac = get('mac').querySelector('dl');
    for (const [label, measurement] of [['GPT', '82 U/l'], ['LDL', '150 mg/dl'], ['HDL', '55 mg/dl'], ['HbA1c', '5,4 %'], ['eGFR', '95 ml/min/1,73 m²'], ['CRP', '2 mg/l']]) {
      node('dt', label, mac);
      node('dd', measurement, mac);
    }
    get('status').textContent = data.kennzeichnung + ' · ' + exams.length + ' Termine';
    selectExamination();
    renderTimeline();
    get('inhalt').hidden = false;
    document.getElementById('befunde-auf-figur').hidden = false;
  }

  load().catch(error => {
    console.error(error);
    get('status').textContent = 'Synthetische Befunde konnten nicht geladen werden.';
  });

  return {
    openMarker,
    async openStructure(ids) {
      const catalog = await loadCatalog();
      const current = anatomy.figure();
      const alternate = current === 'female' ? 'male' : 'female';
      for (const figure of [current, alternate]) {
        const entry = Array.from(ids, id => catalog.lookup[figure].ids.get(id)).find(Boolean);
        if (!entry) continue;
        panel.open = true;
        await detailAtlas(entry, catalog, figure);
        const heading = get('strukturdetails').querySelector('h3');
        if (heading) {
          heading.tabIndex = -1;
          heading.focus();
        }
        return;
      }
    },
    figureChanged() { if (get('suche').value.trim()) search(); },
    complaintsChanged() {
      if (!exams.length) return;
      renderTimeline();
      renderConversation();
    },
    selectOrgan(label) {
      if (!exams.length) return;
      const match = [...organs].find(([, name]) => name === label);
      if (!match) return;
      selectOrgan.value = match[0];
      structure.textContent = label + ' · in der Figur markiert';
      details(match[0], nearby());
      render();
    },
  };
}
