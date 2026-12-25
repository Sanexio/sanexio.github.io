import {avatarAge, avatarPresets, hairNames, profileFrom, sliderValue, sliders} from './avatar-profile.js';
import {avatarCards} from './avatar-gallery.js';

export function mountAvatarEditor({variants, current, canvas, preview, begin, finish}) {
  const dialog = document.querySelector('#avatar-editor');
  const form = dialog.querySelector('form');
  const gallery = dialog.querySelector('#avatar-gallery');
  const settings = dialog.querySelector('#avatar-controls');
  const image = dialog.querySelector('canvas');
  const detail = dialog.querySelector('#avatar-head-preview');
  const headFrame = detail.getContext('2d');
  const progress = dialog.querySelector('[role=status]');
  const frame = image.getContext('2d');
  const filters = dialog.querySelector('#avatar-filters');
  const count = dialog.querySelector('#avatar-results');
  const descriptions = {
    height: 'Körperhöhe und Beinanteil',
    build: 'Schmaler bis breiter Rahmen',
    fat: 'Wenig bis mehr sichtbares Unterhautfett',
    fatDistribution: 'Hüfte und Oberschenkel bis Bauch',
    muscle: 'Weniger bis stärker ausgeprägte Konturen',
    age: 'Kopfanteil, Beinlänge und Hautmerkmale',
    expression: 'Feminin bis maskulin',
    skin: 'Helle bis dunkle Pigmentierung',
    hairColor: 'Dunkel bis hell',
    curl: 'Glatt bis stark gelockt',
    density: 'Kahl bis dicht',
    gray: 'Grundfarbe bis grau',
  };
  let draft, initial, pending, saved = false, revision = 0, galleryRequest = 0;
  let baseline, galleryMessage = '';
  let rendering = false;
  const tiles = new Map();
  const presets = avatarPresets(variants);
  const templates = document.createElement('fieldset');
  const templateLegend = document.createElement('legend');
  templateLegend.textContent = '3D-Ausgangsvorlagen';
  const templateList = document.createElement('div');
  Object.assign(templateList.style, {maxBlockSize: '13rem', overflow: 'auto'});
  templates.append(templateLegend, templateList);
  gallery.before(templates);
  gallery.querySelector('legend').textContent = 'Porträts';
  dialog.querySelector('#avatar-title + p').textContent =
    'Wählen Sie eine Ausgangsvorlage oder ein Porträt und passen Sie die 3D-Figur an.';
  const expression = filters.querySelector('[data-filter="expression"]');
  expression.parentElement.firstChild.textContent = 'Geschlechtsausdruck ';
  expression.options[1].textContent = 'Feminin';
  expression.options[2].textContent = 'Maskulin';
  expression.add(new Option('Dazwischen', 'intermediate'), expression.options[2]);

  // Show the wider range first while retaining the original preset and portrait order.
  const templateOrder = [
    ...presets.filter(preset => !Array.isArray(preset.defaults)),
    ...presets.filter(preset => Array.isArray(preset.defaults)),
  ];
  for (const preset of templateOrder) {
    const profile = profileFrom(preset);
    const row = document.createElement('label');
    const choice = document.createElement('input');
    choice.type = 'radio';
    choice.name = 'avatarTemplate';
    choice.value = preset.id;
    choice.addEventListener('change', () => configure(profile));
    const content = document.createElement('span');
    Object.assign(content.style, {display: 'flex', alignItems: 'baseline', gap: '.5rem', padding: '.25rem'});
    const caption = document.createElement('span');
    const label = document.createElement('strong');
    label.textContent = preset.name;
    const description = document.createElement('small');
    description.style.display = 'block';
    description.textContent = preset.description ?? hairNames[profile.hair];
    caption.append(label, description);
    content.append(choice, caption);
    row.append(content);
    Object.assign(row.dataset, templateFilters(profile), {
      search: `${preset.name} ${description.textContent}`.toLocaleLowerCase('de'),
    });
    templateList.append(row);
  }

  const select = document.createElement('select');
  select.name = 'hair';
  for (const [id, name] of Object.entries(hairNames)) select.add(new Option(name, id));

  for (const [key,label] of sliders) {
    const row = document.createElement('label');
    const input = document.createElement('input');
    const value = document.createElement('output');
    input.type = 'range'; input.name = key; input.min = 0; input.max = 1; input.step = .01;
    row.append(label, value, input);
    if (descriptions[key]) {
      const description = document.createElement('small');
      description.id = 'avatar-axis-' + key;
      description.textContent = descriptions[key];
      input.setAttribute('aria-describedby', description.id);
      row.append(description);
    }
    input.setAttribute('aria-label', label);
    input.addEventListener('input', () => {
      draft[key] = input.valueAsNumber;
      if (key === 'density' && draft.hair === 'bald' && draft.density > 0) draft.hair = 'crop';
      updateValues();
      schedule();
    });
    settings.append(row);
  }
  const hair = document.createElement('label');
  hair.append('Frisur', select);
  settings.append(hair);
  select.addEventListener('change', () => {
    draft.hair = select.value;
    if (draft.hair === 'bald') draft.density = 0;
    else if (!draft.density) draft.density = .8;
    updateValues();
    schedule();
  });

  function configure(profile) {
    baseline = profile;
    draft = {...baseline};
    update();
    schedule();
  }
  function updateValues() {
    for (const [key] of sliders) {
      const input = form.elements[key];
      input.value = draft[key];
      input.disabled = draft.density === 0 && ['hairColor', 'curl', 'gray'].includes(key);
      const shown = sliderValue(key, draft);
      input.previousElementSibling.textContent = shown;
      input.setAttribute('aria-valuetext', shown);
    }
    select.value = draft.hair;
  }
  function update() {
    updateValues();
    for (const choice of templateList.querySelectorAll('input')) {
      choice.checked = !draft.artworkID && choice.value === draft.presetID;
    }
    for (const button of gallery.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.avatar === draft.artworkID));
    }
  }
  function tile({baseline: profile, file, title, source, description, filters}) {
    const button = document.createElement('button');
    button.type = 'button';
    Object.assign(button.dataset, filters, {
      avatar: profile.artworkID, avatarFile: file,
      search: [title, description].join(' ').toLocaleLowerCase('de'),
    });
    const picture = document.createElement('img');
    picture.loading = 'lazy';
    picture.decoding = 'async';
    picture.alt = '';
    picture.src = source;
    const label = document.createElement('strong');
    label.textContent = title;
    button.append(picture, label);
    button.addEventListener('click', () => configure(profile));
    return button;
  }
  function filterGallery() {
    const query = form.elements.avatarSearch.value.trim().toLocaleLowerCase('de');
    const dimensions = ['age', 'expression', 'build'];
    const activeFilters = dimensions.map(key => [key, filters.querySelector(`[data-filter="${key}"]`).value]);
    const matches = item => {
      item.hidden = !item.dataset.search.includes(query) ||
        activeFilters.some(([key, value]) => value && item.dataset[key] !== value);
      return !item.hidden;
    };
    const visibleTemplates = [...templateList.children].filter(matches).length;
    const visiblePortraits = [...tiles.values()].filter(matches).length;
    const portraits = galleryMessage || `${visiblePortraits} von ${tiles.size} Porträts`;
    count.textContent = `${visibleTemplates} von ${templateOrder.length} Vorlagen · ${portraits}`;
  }
  filters.addEventListener('input', filterGallery);
  form.elements.avatarSearch.addEventListener('keydown', event => {
    if (event.key === 'Enter') event.preventDefault();
  });
  dialog.querySelector('[data-avatar-reset]').addEventListener('click', () => configure(baseline));

  async function refreshGallery(preset) {
    const request = ++galleryRequest;
    galleryMessage = 'Figuren werden geladen …';
    filterGallery();
    try {
      const cards = await avatarCards(presets, preset);
      if (request !== galleryRequest || !dialog.open) return;
      const focusedFile = document.activeElement?.dataset.avatarFile;
      tiles.clear();
      gallery.replaceChildren(gallery.querySelector('legend'));
      for (const card of cards) {
        const button = tile(card);
        tiles.set(card.file, button);
        gallery.append(button);
      }
      const selected = cards.find(card => card.baseline.artworkID === draft.artworkID);
      if (selected) baseline = selected.baseline;
      galleryMessage = cards.length ? '' : 'Im Figurenordner wurden keine Porträts gefunden.';
      filterGallery();
      update();
      if (focusedFile) tiles.get(focusedFile)?.focus();
    } catch {
      if (request !== galleryRequest || !dialog.open) return;
      galleryMessage = 'Der Figurenordner konnte nicht geladen werden.';
      filterGallery();
    }
  }

  function schedule() {
    revision++;
    settings.setAttribute('aria-busy', 'true');
    if (rendering || pending) return;
    pending = requestAnimationFrame(renderDraft);
  }
  async function renderDraft() {
    pending = undefined;
    if (!dialog.open) return;
    rendering = true;
    const expected = revision;
    try {
      const head = await preview({...draft});
      if (dialog.open && expected === revision) {
        mirror(head);
        progress.textContent = '';
      }
    } catch {
      if (dialog.open && expected === revision) progress.textContent = 'Die 3D-Vorschau konnte nicht geladen werden.';
    } finally {
      rendering = false;
      if (expected === revision) settings.setAttribute('aria-busy', 'false');
      if (dialog.open && expected !== revision) schedule();
    }
  }
  function mirror(head) {
    const sourceWidth = Math.min(canvas.width, canvas.height * image.width / image.height);
    const sourceHeight = Math.min(canvas.height, canvas.width * image.height / image.width);
    frame.clearRect(0, 0, image.width, image.height);
    frame.drawImage(canvas, (canvas.width - sourceWidth) / 2, (canvas.height - sourceHeight) / 2,
      sourceWidth, sourceHeight, 0, 0, image.width, image.height);
    const width = Math.max(head.width, head.height * detail.width / detail.height);
    const height = width * detail.height / detail.width;
    headFrame.clearRect(0, 0, detail.width, detail.height);
    headFrame.drawImage(canvas, head.x - width / 2, head.y - height / 2, width, height,
      0, 0, detail.width, detail.height);
  }
  function open() {
    if (dialog.open) return;
    saved = false;
    initial = begin();
    const profile = current();
    const preset = presets.find(p => p.id === (profile?.presetID ?? initial.preset)) ?? presets[0];
    baseline = profileFrom(preset, profile?.artworkID);
    draft = profile ? {...profile} : {...baseline};
    update();
    dialog.showModal();
    frame.clearRect(0, 0, image.width, image.height);
    headFrame.clearRect(0, 0, detail.width, detail.height);
    progress.textContent = 'Vorschau wird geladen …';
    schedule();
    void refreshGallery(preset);
  }
  document.querySelector('#open-avatar-editor').addEventListener('click', open);
  dialog.querySelector('[data-avatar-cancel]').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    saved = true;
    dialog.close();
    void finish({...draft}, initial);
  });
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(pending);
    pending = undefined;
    if (!saved) void finish(undefined, initial);
  });
  return {open};
}

function templateFilters(profile) {
  const age = avatarAge(profile);
  return {
    age: age < 18 ? 'child' : age < 40 ? 'young' : age < 60 ? 'adult' : 'older',
    expression: profile.expression < .35 ? 'feminine' : profile.expression > .65 ? 'masculine' : 'intermediate',
    build: profile.build >= .8 ? 'full' : profile.muscle >= .68 ? 'athletic'
      : profile.build >= .62 ? 'broad' : profile.build <= .35 ? 'slim' : 'middle',
  };
}
