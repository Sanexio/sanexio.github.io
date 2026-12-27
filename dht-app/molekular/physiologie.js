import { molecularAtlas, molecularAtlasForLab } from './mol50/ansicht.js';
import { openMolecular } from './ansicht.js';
import { zellwahl } from '../zellwahl.js';
import { sammelbestand } from './sammelbestand.js';
import { fachthemen } from '../physiologie-datensaetze.js';
import { molekulareRechnungen } from '../molekulare-rechenketten.js';
import { molekulareFachmodelle } from './physiologie-rechenketten.js';

for (const [id, { menue, berechnen }] of Object.entries(molekulareFachmodelle)) {
  if (Object.hasOwn(molekulareRechnungen, id) || (menue && Object.hasOwn(fachthemen, id))) {
    throw new Error('Doppelt registrierte molekulare Rechenkette: ' + id);
  }
  molekulareRechnungen[id] = berechnen;
  if (menue) fachthemen[id] = menue;
}

const atlas = globalThis.document?.querySelector('#molecular-function-atlas');
if (atlas) molecularAtlas(atlas);

const cellChoice = globalThis.document?.querySelector('#molecular-cell-choice');
const openCell = globalThis.document?.querySelector('#molecular-cell-open');
if (cellChoice && openCell) {
  const entries = zellwahl.map(([id, title, cell]) => [
    id, sammelbestand[id]?.titel ?? title, sammelbestand[id]?.zelltyp ?? cell,
  ]).sort(([, a], [, b]) => a.localeCompare(b, 'de'));
  const cells = new Map(entries.map(([id, , cell]) => [id, cell]));
  for (const [id, title] of entries) cellChoice.add(new Option(title, id));
  openCell.disabled = !cellChoice.value;
  cellChoice.addEventListener('change', () => { openCell.disabled = !cellChoice.value; });
  openCell.addEventListener('click', () => {
    const id = cellChoice.value;
    if (cells.has(id)) openMolecular(openCell, id, cells.get(id));
  });
}

const collectedLabEntries = new Map();
for (const [id, cell] of Object.entries(sammelbestand)) {
  if (!cell.lehrversuch_id) continue;
  if (!collectedLabEntries.has(cell.lehrversuch_id)) collectedLabEntries.set(cell.lehrversuch_id, []);
  collectedLabEntries.get(cell.lehrversuch_id).push([id, cell.zelltyp, cell.titel]);
}

export function openSinusknotenMolecular(opener, initialTab) {
  return openMolecular(opener, 'sinusknoten', 'sinusknoten-schrittmacherzelle', initialTab);
}

const trigger = globalThis.document?.querySelector('#sinusknoten-molekular');
trigger?.addEventListener('click', () => openSinusknotenMolecular(trigger));

const sweatDuct = ['ekkrine-schweissdruesen-gangzelle', 'ekkrine-schweissdruesen-gangzelle', 'Ekkrine Gangzelle'];
const collectingDuct = ['sammelrohr-hauptzelle', 'hauptzelle', 'Sammelrohr-Hauptzelle'];
const follicle = ['ovarialfollikel', 'granulosa', 'Granulosazelle'];
const labEntries = {
  water: collectingDuct,
  'harnsystem-nierenmark-sammelrohr': collectingDuct,
  'herz-sinusknoten-rampe': ['mol9/sinusknoten', 'schrittmacher', 'Sinusknoten-Schrittmacherzelle'],
  'harnsystem-harnblase-fuellung': ['mol9/harnblase', 'deckzelle', 'Urotheliale Deckzelle'],
  'ovarian-follicular-growth': follicle,
  'reproduktion-ovarialfollikel': follicle,
  'endokrin-schilddruesenfollikel-tsh-ft4': ['thyreozyt', 'thyreozyt', 'Thyreozyt'],
  'reproduktion-prostata-zitrat': ['prostata-druesenepithelzelle', 'prostata-druesenepithelzelle', 'Prostata-Drüsenepithelzelle'],
  'haut-ekkrine-schweissdruese': sweatDuct,
  'haut-ekkrine-chlorid': sweatDuct,
  'bewegungsapparat-epiphysenfuge': ['wachstumsfugen-chondrozyt', 'wachstumsfugen-chondrozyt', 'Wachstumsfugen-Chondrozyt'],
  'cardiac-cycle': ['herzmuskelzelle', 'kardiomyozyt', 'Kardiomyozyt'],
  'hepatic-net-glucose-balance': ['leber-hepatozyt', 'hepatozyt', 'Hepatozyt'],
  glucose: ['pankreas-betazelle', 'betazelle', 'Betazelle'],
  diabetes: ['pankreas-betazelle', 'betazelle', 'Betazelle'],
  'hematocrit-plasma-cell-volume': ['erythrozyt', 'erythrozyt', 'Erythrozyt'],
  'spirometry-bronchodilator': ['lunge-typ-ii-pneumozyt', 'typ-ii', 'Typ-II-Pneumozyt'],
  'digestion-absorption': ['duenndarm-enterozyt', 'enterozyt', 'Enterozyt'],
  vision: ['netzhaut-staebchen', 'stab', 'Stäbchen'],
  cortisol: ['nebennierenrinde', 'zf', 'Nebennierenrinde'],
  'mineral-metabolism': ['knochenumbau', 'ob', 'Knochenumbau'],
};

const additionalLabEntries = {
  'harnsystem-nierenmark-sammelrohr': ['mol9/niere', 'sammelrohr', 'Sammelrohr-Hauptzelle · Stofftransport und Zelltypen'],
  'reproduktion-ovarialfollikel': ['mol9/ovarialfollikel', 'granulosa', 'Granulosazelle · Aromatase-Sättigung'],
  'mineral-metabolism': ['nebenschilddruese-hauptzelle', 'hauptzelle', 'Hauptzelle der Nebenschilddrüse'],
};

export function molecularLabButton(id) {
  const entry = labEntries[id];
  const collected = collectedLabEntries.get(id) ?? [];
  const functionAtlas = molecularAtlasForLab(id);
  if (!entry && !collected.length && !functionAtlas) return null;
  const buttons = document.createDocumentFragment();
  if (functionAtlas) buttons.append(functionAtlas);
  if (entry) buttons.append(cellButton(entry));
  for (const cell of collected) buttons.append(cellButton(cell));
  const additional = additionalLabEntries[id];
  if (additional) buttons.append(cellButton(additional));
  if (id === 'cardiac-cycle') {
    buttons.append(cellButton(['myokard-arbeitszelle', 'ventrikulaere-arbeitszelle', 'Ventrikuläre Arbeitszelle']));
  }
  if (id === 'mineral-metabolism') {
    buttons.append(cellButton(['knochen-umbau', 'osteoklast', 'Osteoklast und Osteoblast']));
  }
  return buttons;
}

function cellButton([candidate, cell, label]) {
  const button = document.createElement('button');
  button.dataset.hilfe = 'molekular-start';
  button.type = 'button';
  button.textContent = 'Zelle · ' + label;
  button.dataset.labMolecular = candidate;
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => openMolecular(button, candidate, cell));
  return button;
}
