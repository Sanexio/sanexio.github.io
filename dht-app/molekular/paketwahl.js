import { openMolecular } from './ansicht.js';
import { weitereZellpakete } from './katalog.js';
import { molecularAtlas } from './mol50/ansicht.js';

const choice = document.querySelector('#molecular-cell-choice');
const opener = document.querySelector('#molecular-cell-open');
const group = document.createElement('optgroup');
group.label = 'Vertiefungen und weitere Zellpakete';
const cells = new Map();
for (const [id, title, cell] of weitereZellpakete) {
  group.append(new Option(title, id));
  cells.set(id, cell);
}
choice.append(group);
// Der vorhandene Listener öffnet die Haupteinträge; diese Gruppe nutzt denselben Dialog.
opener.addEventListener('click', () => {
  const id = choice.value;
  if (cells.has(id)) openMolecular(opener, id, cells.get(id));
});

molecularAtlas(document.querySelector('#molecular-function-atlas'));
