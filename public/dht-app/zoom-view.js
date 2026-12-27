import { loadHistology, readHistologyImage } from '../dht-test/avatar/histology-catalog.js';

// ANAT9 uses new IDs for the same structures as the original viewer.
const specimenAliases = new Map([
  ['anat9:sa-node', 'dht:herz-sinusknoten'],
  ['anat9:purkinje', 'dht:herz-purkinje-fasern'],
]);

export function indexSpecimens(catalog, slides) {
  const structures = [...catalog.male, ...catalog.female];
  const byStructure = new Map();
  for (const { id } of structures) {
    const sourceID = specimenAliases.get(id) ?? id;
    const matches = slides.filter(slide =>
      slide.bildtyp !== 'montage' && slide.nativeEntryIDs.includes(sourceID));
    if (matches.length) byStructure.set(id, matches);
  }
  return byStructure;
}

function element(tag, label) {
  const node = document.createElement(tag);
  if (label !== undefined) node.textContent = label;
  return node;
}

async function tissueProfiles() {
  const triggers = document.querySelectorAll('#histologie button[data-gewebe]');
  return Promise.all(Array.from(triggers, async trigger => {
    const id = trigger.dataset.gewebe;
    const response = await fetch(new URL(`./histologie/${id}.json`, import.meta.url));
    if (!response.ok) throw new Error('Gewebeprofil fehlt.');
    const record = await response.json();
    if (record.id !== id) throw new Error('Gewebekennung stimmt nicht überein.');
    return { trigger, record };
  }));
}

function matchingProfiles(entry, slides, profiles, bridge) {
  const slideIDs = new Set(slides.map(slide => slide.id));
  const profilePaths = bridge.get(entry.id);
  const heart = ['org1:organ:heart', 'anat9:sa-node', 'anat9:papillary-left-anterior'];
  return profiles.filter(({ record }) =>
    profilePaths?.has(`histologie/${record.id}.json`) ||
    record.organe.some(organ => organ.id === entry.id) ||
    record.praeparate.some(slide => slideIDs.has(slide.id)) ||
    (record.id === 'herzmuskel' && heart.includes(entry.id)));
}

async function loadBridge() {
  const response = await fetch(new URL('./anatomie/kennungs-bruecke.json', import.meta.url));
  if (!response.ok) throw new Error('Kennungsbrücke fehlt.');
  const { eintraege } = await response.json();
  return new Map(eintraege.map(({ katalogId, profilbelege }) =>
    [katalogId, new Set(profilbelege.map(({ datei }) => datei))]));
}

export function mountStructureZoom(dialog, choice, getCatalog, getFigure) {
  const content = dialog.querySelector('section');
  const title = dialog.querySelector('h2');
  const histologyPanel = document.querySelector('#histologie-dialog');
  const profileClose = histologyPanel.querySelector('form button');
  let ready;
  let request;

  function data() {
    ready ??= Promise.all([getCatalog(), loadHistology(), tissueProfiles(), loadBridge()])
      .then(([catalog, slides, profiles, bridge]) => ({ catalog, specimens: indexSpecimens(catalog, slides), profiles, bridge }))
      .catch(error => { ready = undefined; throw error; });
    return ready;
  }

  async function updateChoices() {
    const figure = getFigure();
    try {
      const { catalog, specimens, profiles, bridge } = await data();
      if (figure !== getFigure()) return;
      const available = catalog[figure].filter(entry =>
        specimens.has(entry.id) || matchingProfiles(entry, [], profiles, bridge).length);
      available.sort((a, b) => a.title.localeCompare(b.title, 'de'));
      choice.replaceChildren(new Option('Struktur auswählen', ''),
        ...available.map(entry => new Option(entry.title, entry.id)));
      choice.disabled = false;
    } catch {
      choice.replaceChildren(new Option('Strukturen konnten nicht geladen werden', ''));
    }
  }

  choice.addEventListener('change', async () => {
    const { catalog } = await data();
    const entry = catalog[getFigure()].find(item => item.id === choice.value);
    if (entry) open(entry, choice);
  });

  dialog.addEventListener('close', () => {
    request?.abort();
    content.replaceChildren();
    choice.value = '';
  });

  async function open(entry, opener) {
    request?.abort();
    const { signal } = request = new AbortController();
    dialog.addEventListener('close', () => opener.focus({ preventScroll: true }), { once: true });
    title.textContent = 'Organ · ' + entry.title;
    content.textContent = 'Präparate und Gewebeprofile werden geladen …';
    if (!dialog.open) dialog.showModal();
    try {
      const { specimens, profiles, bridge } = await data();
      signal.throwIfAborted();
      const slides = specimens.get(entry.id) ?? [];
      const links = matchingProfiles(entry, slides, profiles, bridge).map(({ trigger }) => {
        const button = element('button', 'Gewebe · ' + trigger.textContent);
        button.type = 'button';
        button.dataset.gewebe = trigger.dataset.gewebe;
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => {
          const label = profileClose.textContent;
          profileClose.textContent = 'Zurück zum Organ';
          histologyPanel.addEventListener('close', () => {
            profileClose.textContent = label;
            button.focus({ preventScroll: true });
          }, { once: true });
          trigger.click();
        });
        return button;
      });
      const gallery = element('div');
      if (slides.length) {
        const select = element('select');
        select.setAttribute('aria-label', 'Präparat');
        if (links.length) select.add(new Option('Präparat auswählen', ''));
        select.append(...slides.map(slide => new Option(slide.title, slide.id)));
        const figure = element('figure');
        let imageRequest;
        async function showSlide() {
          imageRequest?.abort();
          imageRequest = new AbortController();
          const imageSignal = AbortSignal.any([signal, imageRequest.signal]);
          const slide = slides.find(item => item.id === select.value);
          if (!slide) {
            figure.replaceChildren();
            return;
          }
          figure.textContent = 'Präparat wird geladen …';
          try {
            const image = element('img');
            image.alt = slide.title;
            image.style.cssText = 'display:block;width:100%;max-height:42vh;object-fit:contain';
            const blob = await readHistologyImage(slide, imageSignal);
            imageSignal.throwIfAborted();
            image.src = URL.createObjectURL(blob);
            imageSignal.addEventListener('abort', () => URL.revokeObjectURL(image.src), { once: true });
            await image.decode();
            imageSignal.throwIfAborted();
            const source = element('a', 'Bildquelle');
            source.href = slide.sourceURL;
            const caption = element('figcaption', [slide.caption, slide.spezies, slide.credit, slide.license]
              .filter(Boolean).join(' · ') + ' · ');
            caption.append(source);
            figure.replaceChildren(image, caption);
          } catch {
            if (!imageSignal.aborted) figure.textContent = 'Präparat konnte nicht geladen werden.';
          }
        }
        select.addEventListener('change', showSlide);
        gallery.append(select, figure);
        if (!links.length) void showSlide();
      }
      content.replaceChildren(...links, gallery);
      if (!links.length && !slides.length) content.textContent = 'Für diese Struktur sind keine Präparate oder Gewebeprofile gebunden.';
    } catch {
      if (!signal.aborted) content.textContent = 'Präparate und Gewebeprofile konnten nicht geladen werden.';
    }
  }

  return {
    open, updateChoices, data,
    async availability(entry) {
      const { specimens, profiles, bridge } = await data();
      const slides = specimens.get(entry.id) ?? [];
      return { specimens: slides.length > 0, tissue: matchingProfiles(entry, slides, profiles, bridge).length > 0 };
    },
  };
}
