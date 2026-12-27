import {avatarAge, avatarPresets, hairNames, profileFrom, setReferenceImage, sliderValue, sliders} from './avatar-profile.js';
import {avatarCards} from './avatar-gallery.js';

export function mountAvatarEditor({variants, current, preview, begin, finish}) {
  const dialog = document.querySelector('#avatar-editor');
  const form = dialog.querySelector('form');
  const gallery = dialog.querySelector('#avatar-gallery');
  const settings = dialog.querySelector('#avatar-controls');
  const image = dialog.querySelector('canvas');
  const detail = dialog.querySelector('#avatar-head-preview');
  const comparison = document.createElement('div');
  comparison.className = 'avatar-comparison';
  const reference = document.createElement('img');
  reference.className = 'avatar-reference';
  reference.hidden = true;
  image.before(comparison);
  const referenceFrame = document.createElement('figure');
  const caption = document.createElement('figcaption');
  caption.textContent = 'Vorlage';
  referenceFrame.append(reference, caption);
  comparison.append(referenceFrame, image);
  detail.height = detail.width * .75;
  const headFrame = detail.getContext('2d');
  const progress = dialog.querySelector('[role=status]');
  const frame = image.getContext('2d');
  const limits = document.createElement('p');
  limits.id = 'avatar-portrait-limits';
  limits.setAttribute('aria-live', 'polite');
  limits.hidden = true;
  detail.after(limits);
  const filters = dialog.querySelector('#avatar-filters');
  const count = dialog.querySelector('#avatar-results');
  const descriptions = {
    height: 'Körperhöhe und Beinanteil',
    build: 'Schmaler bis breiter Rahmen',
    fat: 'Wenig bis mehr sichtbares Unterhautfett',
    fatDistribution: 'Hüfte und Oberschenkel bis Bauch',
    muscle: 'Weniger bis stärker ausgeprägte Konturen',
    age: 'Beinlänge und Körperkontur',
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
  const portraitLimits = new Map();
  const references = new Map();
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
    choice.dataset.hilfe = 'avatar-vorlage';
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
  select.dataset.hilfe = 'avatar-frisur';
  select.name = 'hair';
  for (const [id, name] of Object.entries(hairNames)) select.add(new Option(name, id));

  const visibleSliders = sliders.filter(([key]) => !['face', 'expression'].includes(key));
  for (const [key,label] of visibleSliders) {
    const row = document.createElement('label');
    const input = document.createElement('input');
    input.dataset.hilfe = 'avatar-regler';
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
    for (const [key] of visibleSliders) {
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
    const card = references.get(draft.artworkID);
    reference.hidden = referenceFrame.hidden = !card;
    if (card) {
      setReferenceImage(reference, draft, card.source);
      reference.alt = `Gewählte Karte – ${card.title}`;
    } else reference.removeAttribute('src');
    limits.textContent = portraitLimits.get(draft.artworkID) ?? '';
    limits.hidden = !limits.textContent;
    for (const choice of templateList.querySelectorAll('input')) {
      choice.checked = !draft.artworkID && choice.value === draft.presetID;
    }
    for (const button of gallery.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.avatar === draft.artworkID));
    }
  }
  function tile({baseline: profile, file, title, source, description, filters}) {
    const button = document.createElement('button');
    button.dataset.hilfe = 'avatar-karte';
    button.type = 'button';
    Object.assign(button.dataset, filters, {
      avatar: profile.artworkID, avatarFile: file,
      search: [title, description].join(' ').toLocaleLowerCase('de'),
    });
    const picture = document.createElement('img');
    picture.decoding = 'async';
    picture.alt = '';
    picture.width = 200;
    picture.height = 300;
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
      const prepared = await Promise.all(cards.map(async card => {
        const button = tile(card);
        const picture = button.querySelector('img');
        try {
          await picture.decode();
          return {card, button, picture};
        } catch {
          return null;
        }
      }));
      if (request !== galleryRequest || !dialog.open) return;
      const focusedFile = document.activeElement?.dataset.avatarFile;
      tiles.clear();
      portraitLimits.clear();
      references.clear();
      const portraits = document.createDocumentFragment();
      for (const ready of prepared) {
        if (!ready) continue;
        const {card, button, picture} = ready;
        picture.classList.add('loaded');
        tiles.set(card.file, button);
        references.set(card.baseline.artworkID, card);
        portraitLimits.set(card.baseline.artworkID, card.nichtDargestellt);
        portraits.append(button);
      }
      gallery.replaceChildren(gallery.querySelector('legend'), portraits);
      const selected = cards.find(card => card.baseline.artworkID === draft.artworkID);
      if (selected) baseline = selected.baseline;
      galleryMessage = !cards.length ? 'Im Figurenordner wurden keine Porträts gefunden.'
        : tiles.size < cards.length ? `${cards.length - tiles.size} Porträts konnten nicht geladen werden.` : '';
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
    const canvas = head.source;
    const sourceWidth = Math.min(canvas.width, canvas.height * image.width / image.height);
    const sourceHeight = Math.min(canvas.height, canvas.width * image.height / image.width);
    image.dataset.pixelsPerMetre = head.pixelsPerMetre * image.height / sourceHeight;
    image.dataset.chinY = (head.chinY - (canvas.height - sourceHeight) / 2) / sourceHeight;
    image.dataset.bodyGuides = JSON.stringify(head.guides.map(([x, y]) => [
      (x - (canvas.width - sourceWidth) / 2) / sourceWidth,
      (y - (canvas.height - sourceHeight) / 2) / sourceHeight,
    ]));
    frame.clearRect(0, 0, image.width, image.height);
    frame.imageSmoothingQuality = 'high';
    frame.drawImage(canvas, (canvas.width - sourceWidth) / 2, (canvas.height - sourceHeight) / 2,
      sourceWidth, sourceHeight, 0, 0, image.width, image.height);
    const width = Math.max(head.width, head.height * detail.width / detail.height);
    const height = width * detail.height / detail.width;
    detail.dataset.bodyProjection = JSON.stringify([
      (head.x - width / 2 - (canvas.width - sourceWidth) / 2) * image.width / sourceWidth,
      (head.y - height / 2 - (canvas.height - sourceHeight) / 2) * image.height / sourceHeight,
      width * image.width / sourceWidth, height * image.height / sourceHeight,
    ]);
    headFrame.clearRect(0, 0, detail.width, detail.height);
    headFrame.imageSmoothingQuality = 'high';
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
