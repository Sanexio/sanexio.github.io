const schalter = document.querySelector('#schnellhilfe');
const kopf = schalter.parentElement;
const texte = fetch(new URL('./schnellhilfe.json', import.meta.url)).then(response => response.json());
const karte = document.createElement('div');
karte.id = 'schnellhilfe-karte';
karte.setAttribute('role', 'tooltip');
karte.setAttribute('popover', 'manual');

let aktiv, timer, ziel, halten, reglerBeruehrung, klicksperre, generation = 0;
const modaleDialoge = [...document.querySelectorAll('dialog:modal')];

function schliessen() {
  clearTimeout(timer);
  generation++;
  if (!ziel) return;
  const ids = (ziel.getAttribute('aria-describedby') ?? '').split(/\s+/)
    .filter(id => id && id !== karte.id);
  if (ids.length) ziel.setAttribute('aria-describedby', ids.join(' '));
  else ziel.removeAttribute('aria-describedby');
  ziel = null;
  karte.hidePopover();
  karte.remove();
}

function dialogOben() {
  return modaleDialoge.at(-1);
}

// Der Schalter bleibt auch innerhalb eines modalen Dialogs bedienbar.
function schalterEinordnen() {
  const dialog = dialogOben();
  const eltern = dialog ?? kopf;
  if (schalter.parentElement === eltern) return;
  schliessen();
  if (schalter.matches(':popover-open')) schalter.hidePopover();
  schalter.removeAttribute('popover');
  eltern.append(schalter);
  if (dialog) {
    schalter.setAttribute('popover', 'manual');
    schalter.showPopover();
  }
}

new MutationObserver(eintraege => {
  let geaendert = false;
  for (const { target } of eintraege) {
    if (!target.matches('dialog')) continue;
    const i = modaleDialoge.indexOf(target);
    if (i !== -1) modaleDialoge.splice(i, 1);
    if (target.matches(':modal')) modaleDialoge.push(target);
    geaendert = true;
  }
  if (geaendert) schalterEinordnen();
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
schalterEinordnen();

function element(node) {
  return node instanceof Element ? node.closest('[data-hilfe]') : null;
}

function positionieren(element) {
  const rand = 8;
  const abstand = 8;
  const r = element.getBoundingClientRect();
  const { width, height } = karte.getBoundingClientRect();
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const begrenzen = (wert, max) => Math.max(rand, Math.min(wert, max - rand));
  const links = begrenzen(r.left, w - width);
  const oben = begrenzen(r.top, h - height);
  const lagen = [
    [links, r.bottom + abstand, h - r.bottom - height],
    [links, r.top - height - abstand, r.top - height],
    [r.right + abstand, oben, w - r.right - width],
    [r.left - width - abstand, oben, r.left - width],
  ];
  const [x, y] = lagen.find(([, , platz]) => platz >= rand + abstand)
    ?? lagen.reduce((beste, lage) => lage[2] > beste[2] ? lage : beste);
  karte.style.left = begrenzen(x, w - width) + 'px';
  karte.style.top = begrenzen(y, h - height) + 'px';
}

function direkterText(element) {
  return [...(element?.childNodes ?? [])].filter(node => node.nodeType === Node.TEXT_NODE)
    .map(node => node.textContent).join('').trim();
}

function nameVon(element) {
  const label = element.labels?.[0];
  return element.getAttribute('aria-label') || label?.querySelector('strong')?.textContent.trim()
    || direkterText(label) || direkterText(element) || element.textContent.trim();
}

async function zeigen(element, anfrage, finger) {
  const eintrag = (await texte)[element.dataset.hilfe];
  if (!aktiv || anfrage !== generation || !element.isConnected || !eintrag) return;
  const name = document.createElement('strong');
  name.textContent = eintrag.name.replace('{name}', () => nameVon(element) || 'Auswahl');
  const text = document.createElement('p');
  text.textContent = eintrag.text;
  karte.replaceChildren(name, text);
  if (element.matches(':disabled, [aria-disabled="true"]')) {
    const grund = document.createElement('p');
    grund.textContent = element.querySelector('.ebenengrund')?.textContent.trim()
      || (element.hasAttribute('data-ebene') ? element.title.split(' Fehlende Strukturen:')[0] : '')
      || (element.hasAttribute('data-zoom-level') && element.closest('[data-busy=false]') ? element.title : '')
      || eintrag.gesperrt || 'Diese Funktion ist derzeit gesperrt.';
    karte.append(grund);
  }
  ziel = element;
  (dialogOben() ?? document.body).append(karte);
  karte.style.left = karte.style.top = '8px';
  karte.showPopover();
  positionieren(element);
  element.setAttribute('aria-describedby', [element.getAttribute('aria-describedby'), karte.id].filter(Boolean).join(' '));
  if (finger) {
    klicksperre = { element, id: finger.id };
    if (reglerBeruehrung?.id === finger.id) reglerBeruehrung.hilfeGezeigt = true;
  }
}

function planen(element, ms, finger) {
  schliessen();
  if (element) {
    const anfrage = generation;
    timer = setTimeout(() => void zeigen(element, anfrage, finger), ms);
  }
}

// Browser aktualisieren Schieberegler schon beim Berühren. Halten Sie den
// nativen Wert bis zur Unterscheidung zwischen Tippen, Ziehen und Halten zurück.
function reglerEingabe(event) {
  const regler = reglerBeruehrung;
  if (!event.isTrusted || event.target !== regler?.element) return;
  if (event.type === 'input') regler.vorschlag = regler.element.value;
  regler.element.value = regler.ausgangswert;
  event.stopImmediatePropagation();
}

function reglerTippenAbschliessen(regler) {
  if (reglerBeruehrung !== regler) return;
  reglerBeruehrung = null;
  if (!regler.element.isConnected || regler.hilfeGezeigt || regler.vorschlag === regler.ausgangswert) return;
  regler.element.value = regler.vorschlag;
  regler.element.dispatchEvent(new Event('input', { bubbles: true }));
  regler.element.dispatchEvent(new Event('change', { bubbles: true }));
}

function mitteilen() {
  const zustand = aktiv ? 'Schnellhilfe ist an' : 'Schnellhilfe ist aus';
  schalter.title = zustand;
  schalter.setAttribute('aria-label', zustand);
  schalter.setAttribute('aria-pressed', String(Boolean(aktiv)));
}

schalter.addEventListener('click', () => {
  if (aktiv) {
    aktiv.abort();
    aktiv = halten = reglerBeruehrung = klicksperre = null;
    schliessen();
    mitteilen();
    return;
  }
  aktiv = new AbortController();
  mitteilen();
  const on = (name, handler) => document.addEventListener(name, handler, { capture: true, signal: aktiv.signal });
  on('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const ziel = element(event.target);
    if (ziel !== element(event.relatedTarget)) planen(ziel, 400);
  });
  on('pointerout', event => {
    if (event.pointerType !== 'touch' && element(event.target) !== element(event.relatedTarget)) schliessen();
  });
  on('focusin', event => {
    if (!klicksperre && !halten) planen(element(event.target), 400);
  });
  on('focusout', schliessen);
  on('keydown', event => {
    if (event.key !== 'Escape' || !ziel) return;
    event.preventDefault();
    event.stopPropagation();
    schliessen();
  });
  on('pointerdown', event => {
    klicksperre = null;
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    const getroffen = element(event.target);
    halten = getroffen && { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (getroffen?.matches('input[type="range"]:enabled')) {
      reglerBeruehrung = {
        id: event.pointerId, element: getroffen, ausgangswert: getroffen.value,
        vorschlag: getroffen.value, hilfeGezeigt: false,
      };
    }
    planen(getroffen, 500, halten);
  });
  on('pointermove', event => {
    if (halten?.id !== event.pointerId || Math.hypot(event.clientX - halten.x, event.clientY - halten.y) < 10) return;
    halten = null;
    if (reglerBeruehrung?.id === event.pointerId && !reglerBeruehrung.hilfeGezeigt) reglerBeruehrung = null;
    schliessen();
  });
  on('input', reglerEingabe);
  on('change', reglerEingabe);
  on('pointerup', event => {
    const regler = reglerBeruehrung;
    if (regler?.id === event.pointerId) setTimeout(() => reglerTippenAbschliessen(regler), 0);
    if (halten?.id !== event.pointerId) return;
    halten = null;
    if (!klicksperre) schliessen();
  });
  on('pointercancel', event => {
    if (reglerBeruehrung?.id === event.pointerId) reglerBeruehrung = null;
    if (halten?.id !== event.pointerId) return;
    halten = klicksperre = null;
    schliessen();
  });
  on('contextmenu', event => {
    if (halten && event.pointerType === 'touch' && element(event.target)) event.preventDefault();
  });
  on('click', event => {
    if (!klicksperre || event.pointerId !== klicksperre.id || element(event.target) !== klicksperre.element) return;
    klicksperre = null;
    event.preventDefault();
    event.stopImmediatePropagation();
  });
  on('scroll', schliessen);
  window.addEventListener('resize', schliessen, { signal: aktiv.signal });
});
