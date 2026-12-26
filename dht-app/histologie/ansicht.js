import { loadHistology, readHistologyImage } from '../../dht-test/avatar/histology-catalog.js';
import { openMolecular } from '../molekular/ansicht.js';

const katalog = {
  epithel: 'Epithelgewebe',
  stuetzgewebe: 'Binde- und Stützgewebe',
  muskel: 'Muskelgewebe',
  nerven: 'Nervengewebe',
  urothel: 'Übergangsepithel (Urothel)',
  flimmerepithel: 'Mehrreihiges Flimmerepithel',
  'elastischer-knorpel': 'Elastischer Knorpel',
  herzmuskel: 'Herzmuskelgewebe',
};

const group = document.querySelector('#histologie .gruppe');
const dialog = document.querySelector('#histologie-dialog');
const title = document.querySelector('#histologie-titel');
const content = document.querySelector('#histologie-inhalt');
const status = document.querySelector('#histologie-status');
const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });

let request;

function element(tag, label) {
  const node = document.createElement(tag);
  if (label !== undefined) node.textContent = label;
  return node;
}

function link(label, url) {
  const node = element('a', label);
  node.href = url;
  return node;
}

function appendReferences(section, title, references) {
  const list = element('ul');
  for (const { id, name, bezug, kandidat } of references) {
    const label = `${name} (${id})`;
    const item = element('li');
    if (kandidat) {
      const button = element('button', label);
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => void openCell(button, kandidat, id));
      item.append(button);
    } else {
      item.textContent = label;
    }
    if (bezug) item.append(` · ${bezug}`);
    list.append(item);
  }
  section.append(element('h3', title), list);
}

async function openCell(opener, candidate, id) {
  if (/^[a-z0-9-]+\.json$/.test(candidate)) {
    return openMolecular(opener, candidate.slice(0, -5), id);
  }

  // The molecular menu only registers the flat catalog. The nested
  // packages carry the same cell fields but are addressed by their file path.
  const cellDialog = element('dialog');
  cellDialog.setAttribute('aria-labelledby', 'histologie-zelltitel');
  const heading = element('h2', 'Zelle');
  heading.id = 'histologie-zelltitel';
  const back = element('button', 'Zurück zum Gewebe');
  back.type = 'button';
  back.addEventListener('click', () => cellDialog.close());
  const details = element('section', 'Zelldaten werden geladen …');
  cellDialog.append(back, heading, details);
  document.body.append(cellDialog);
  const request = new AbortController();
  cellDialog.addEventListener('close', () => {
    request.abort();
    cellDialog.remove();
    opener.focus({ preventScroll: true });
  }, { once: true });
  cellDialog.showModal();
  try {
    if (!/^mol\d+\/kandidaten\/[a-z0-9-]+\/kandidat\.json$/.test(candidate)) {
      throw new Error('Zellpfad ungültig.');
    }
    const response = await fetch(new URL(`../molekular/${candidate}`, import.meta.url), { signal: request.signal });
    if (!response.ok) throw new Error('Zellpaket fehlt.');
    const { zelltypen } = await response.json();
    request.signal.throwIfAborted();
    const cell = zelltypen.find(item => item.id === id);
    const markers = element('ul');
    markers.append(...cell.marker.map(marker => element('li', marker)));
    heading.textContent = `Zelle · ${cell.name}`;
    details.replaceChildren(element('h3', 'Marker'), markers,
      element('h3', 'Funktion'), element('p', cell.funktion));
  } catch {
    if (!request.signal.aborted) {
      details.setAttribute('role', 'alert');
      details.textContent = 'Zelldaten konnten nicht geladen werden.';
    }
  }
}

function profile(record) {
  const section = element('div');
  section.dataset.gewebe = record.id;
  if (record.grundgewebe) {
    const parent = element('button', katalog[record.grundgewebe]);
    parent.type = 'button';
    parent.addEventListener('click', () => void openProfile(record.grundgewebe));
    const navigation = element('p', 'Grundgewebe ');
    navigation.append(parent);
    section.append(navigation);
  }
  for (const paragraph of record.bauplan) section.append(element('p', paragraph));

  const metrics = element('dl');
  for (const { name, wert, einheit, bereich, quelle } of record.kennzahlen) {
    const interval = `${number.format(bereich.min)}–${number.format(bereich.max)} ${einheit}`;
    const value = wert === null ? interval : `${number.format(wert)} ${einheit} (${interval})`;
    const detail = element('dd', `${value}. ${bereich.typ}. `);
    detail.append(link(quelle.werk, quelle.url), ` · ${quelle.fundstelle} · Abruf ${quelle.abruf}`);
    metrics.append(element('dt', name), detail);
  }
  section.append(element('h3', 'Kennzahlen'), metrics,
    element('h3', record.beziehung.name ?? record.beziehung.art ?? 'Beziehung der Kennzahlen'),
    element('p', record.beziehung.begruendung));
  appendReferences(section, 'Anatomische Strukturen', record.organe);
  appendReferences(section, 'Zelltypen', record.zellen);
  return section;
}

async function prepareFigure(reference, slides, signal) {
  const slide = slides.find(item => item.id === reference.id);
  if (!slide || (slide.raster ?? slide).sha256 !== reference.sha256) {
    throw new Error('Das Präparat stimmt nicht mit dem registrierten Bildbeleg überein.');
  }
  const blob = await readHistologyImage(slide, signal);
  signal.throwIfAborted();

  const figure = element('figure');
  figure.dataset.praeparat = slide.id;
  figure.dataset.sha256 = reference.sha256;
  const image = element('img');
  const url = URL.createObjectURL(blob);
  signal.addEventListener('abort', () => URL.revokeObjectURL(url), { once: true });
  image.src = url;
  image.alt = slide.title;
  await image.decode();
  const caption = element('figcaption', `${slide.title}. ${slide.caption} ${slide.changes} ${slide.credit} · `);
  caption.append(link(slide.license, slide.licenseURL), ' · ', link('Bildquelle', slide.sourceURL));
  figure.append(image, caption);
  return figure;
}

async function openProfile(id) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  title.textContent = katalog[id];
  content.replaceChildren();
  status.textContent = 'Gewebeprofil wird geladen …';
  if (!dialog.open) dialog.showModal();
  try {
    const response = await fetch(new URL(`${id}.json`, import.meta.url), { signal });
    if (!response.ok) throw new Error('Gewebeprofil fehlt.');
    const record = await response.json();
    if (record.id !== id) throw new Error('Gewebeprofil stimmt nicht mit der Auswahl überein.');
    const section = profile(record);
    const slides = await loadHistology();
    const figures = await Promise.all(record.praeparate.map(ref => prepareFigure(ref, slides, signal)));
    signal.throwIfAborted();
    section.prepend(element('h3', 'Präparate'), ...figures);
    content.replaceChildren(section);
    status.textContent = '';
  } catch {
    if (!signal.aborted) status.textContent = 'Gewebeprofil konnte nicht geladen werden. Schließen und erneut öffnen.';
  }
}

for (const [id, label] of Object.entries(katalog)) {
  const button = element('button', label);
  button.type = 'button';
  button.dataset.gewebe = id;
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => void openProfile(id));
  group.append(button);
}

dialog.addEventListener('close', () => {
  if (dialog.open) return;
  request?.abort();
  content.replaceChildren();
});
