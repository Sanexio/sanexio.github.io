import { lexiconParagraph, readLexicon } from '../lexikon-ansicht.js';
import { renderKinetics, renderCurveComparison, renderCurveConnections } from './kinetik.js';
import { renderPharmacology } from './pharmakologie.js';
import { loadCandidate, loadMol9Registry, loadVorarbeitQuestions, questionsFor } from './katalog.js';
import { sammelbestand } from './sammelbestand.js';

const curveComparisonEntries = new Set(['leber-hepatozyt', 'ovarialfollikel', 'duenndarm-enterozyt',
  'nebenschilddruese-hauptzelle', 'sinusknoten', 'erythrozyt', 'knochen-umbau', 'pankreas-betazelle']);
const specimenContexts = {
  'mol9/sinusknoten': 'W81-Präparat sinusknoten-he und Lehrversuch herz-sinusknoten-rampe. Im älteren Histologie- und Zoomkatalog fehlte eine Sinusknoten-ID.',
  'mol9/niere': 'W86-Nierenmark ist der Leitanker. Der PAS-Schnitt zeigt den Glomerulus der Rinde. NKCC2 gehört zum dicken aufsteigenden Schenkel.',
  'mol9/ovarialfollikel': 'W88: Humaner früher Follikel. Die antrale Vergleichsansicht in W88 stammt vom Schwein.',
  'mol9/harnblase': 'W75: Urothel, Detrusor und Gefäß gehören zur Harnblase. Afferenter P2X3-Empfang ist Organkontext.',
  'myokard-arbeitszelle': 'Dieselbe Erregung, andere Aufgabe. Die Sinusknoten-Schrittmacherzelle gibt den Takt vor. Die ventrikuläre Arbeitszelle setzt die fortgeleitete Erregung in Kraft um.',
  'knochen-umbau': 'Lichtmikroskopisches Präparat der Maus. Die Molekül-IDs bezeichnen humane Referenzeinträge.',
  'prostata-druesenepithelzelle': 'Präparat: Mensch (Mikael Häggström, CC0). Kd: 0,231 nM aus dem Ratten-Rezeptorassay.',
  'wachstumsfugen-chondrozyt': 'Präparat: Wildtypmaus (Mus musculus, Piao et al., CC BY 3.0). Modell: proximale Rattentibia (Rattus norvegicus). UniProt-IDs und HGNC-Symbole sind Humanreferenzen.',
};

function element(tag, value) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  return node;
}

function button(label, action) {
  const trigger = element('button', label);
  trigger.type = 'button';
  trigger.addEventListener('click', action);
  return trigger;
}

function panel(opener) {
  const dialog = element('dialog');
  dialog.className = 'mol-panel';
  dialog.setAttribute('aria-labelledby', 'mol-title');
  dialog.style.cssText = 'box-sizing:border-box;width:min(780px,88vw);max-height:calc(100dvh - 24px);overflow:auto;padding:20px;border:1px solid #7998a4;border-radius:12px;background:#f6fbfc;color:#15333f';
  const header = element('header');
  const title = element('h2');
  title.id = 'mol-title';
  title.style.marginBlock = '8px 12px';
  const close = button('Zurück zum Einstieg', () => dialog.close());
  close.dataset.hilfe = 'karte-zu';
  header.append(close, title);
  const content = element('section');
  dialog.append(header, content);
  document.body.append(dialog);
  dialog.addEventListener('close', () => {
    dialog.remove();
    opener.focus({ preventScroll: true });
  }, { once: true });
  dialog.showModal();
  return { dialog, title, content };
}

function link(text, href) {
  const node = element('a', text);
  node.dataset.hilfe = 'quelle';
  node.href = href;
  return node;
}

const formatNumber = new Intl.NumberFormat('de-DE', { maximumSignificantDigits: 4 }).format;
const formatInput = value => Number.isFinite(Number(value))
  ? formatNumber(value) : String(value).replace(/(\d)\.(?=\d)/g, '$1,');
const formatValue = (value, unit) => formatNumber(value) + (unit === '1' ? '' : ' ' + unit);

function renderCollectedKinetics(model, abrufe) {
  const section = element('section');
  section.append(element('h3', model.modelltyp), element('code', model.formel), element('p', model.kontext));
  const parameters = element('ul');
  for (const { name, einheit, normalwert, bereich, quelle } of model.parameter) {
    const item = element('li', `${name}: ${formatValue(normalwert, einheit)} · ${formatNumber(bereich.min)} bis ${formatNumber(bereich.max)}. `);
    item.append(link(quelle.werk, quelle.url), document.createTextNode(' · ' + quelle.fundstelle));
    const abruf = abrufe[quelle.url];
    if (abruf && !quelle.fundstelle.includes(abruf.datum)) {
      item.append(document.createTextNode(` · Abruf ${abruf.datum} (${abruf.beleg})`));
    }
    parameters.append(item);
  }
  const examples = element('ul');
  for (const example of model.rechenbeispiele) {
    const inputs = Object.entries(example.eingaben).map(([name, value]) => `${name} = ${formatInput(value)}`).join(', ');
    examples.append(element('li', `${inputs} → ${formatValue(example.erwartet, example.einheit)}. ${example.beschreibung}`));
  }
  section.append(parameters, element('h3', 'Belegte Rechenbeispiele'), examples);
  return section;
}

function renderCollectedSpecimen(entry, name) {
  const { foto } = entry;
  const figure = element('figure');
  const img = element('img');
  img.src = new URL(foto.pfad, import.meta.url);
  img.alt = foto.sichtbefund || `Gewebekontext zu ${name} · ${entry.praeparat_id}`;
  img.style.cssText = 'display:block;max-width:100%;max-height:360px;object-fit:contain';
  const caption = element('figcaption', foto.sichtbefund);
  caption.append(element('p', entry.bezug), link(foto.urheber, foto.quelle),
    document.createTextNode(' · '), link(foto.lizenz, foto.lizenz_url));
  if (foto.bearbeitung) caption.append(element('p', foto.bearbeitung));
  figure.append(img, caption);
  return figure;
}

export async function openMolecular(opener, candidateID, cellID, initialTab = 'Zelle') {
  const { dialog, title, content } = panel(opener);
  title.textContent = 'Zelle';
  content.textContent = 'Molekulardaten werden geladen …';
  try {
    const candidate = await loadCandidate(candidateID);
    const profile = candidate.lernprofil;
    const mol9 = candidateID.startsWith('mol9/');
    const collected = Object.hasOwn(sammelbestand, candidateID) ? sammelbestand[candidateID] : null;
    const vorarbeit = candidateID.endsWith('/kandidat');
    const gewebepaket = !collected && !mol9 && !vorarbeit;
    const questions = vorarbeit ? await loadVorarbeitQuestions(candidateID) : questionsFor(candidate, collected);
    const registry = mol9 || collected || gewebepaket ? await loadMol9Registry() : null;
    if (!dialog.open) return;
    if (mol9) {
      dialog.style.color = '#392b27';
      dialog.style.backgroundColor = '#faf5f2';
      dialog.classList.add('mol-panel-mol9');
      dialog.append(element('style', '.mol-panel-mol9 :is(button,select,a,input) { color: #392b27; }'));
    }
    let cell = gewebepaket && (cellID == null || cellID === candidate.id)
      ? candidate.zelltypen[0]
      : candidate.zelltypen.find(item => item.id === cellID);
    if (!cell) throw new Error('Zelltyp fehlt im Katalog');
    const names = new Map([...candidate.molekuele, ...candidate.signalpartner].map(item => [item.id, item.name]));
    const actions = element('nav');
    actions.setAttribute('aria-label', 'Molekulare Ebenen');
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px';
    dialog.insertBefore(actions, content);
    if (candidate.zelltypen.length > 1) {
      const label = element('label', 'Zelltyp ');
      const select = element('select');
      select.dataset.hilfe = 'molekular-wahl';
      for (const type of candidate.zelltypen) {
        const option = element('option', type.name);
        option.value = type.id;
        select.append(option);
      }
      select.value = cell.id;
      select.addEventListener('change', () => {
        cell = candidate.zelltypen.find(type => type.id === select.value);
        show('Zelle');
      });
      label.append(select);
      actions.append(label);
    }
    function show(tab) {
      const currentCell = cell;
      title.textContent = tab + ' · ' + cell.name;
      dialog.style.width = tab === 'Kurvenvergleich' ? 'min(1130px,91vw)' : 'min(780px,88vw)';
      content.replaceChildren();
      content.removeAttribute('style');
      for (const trigger of actions.querySelectorAll('button')) trigger.setAttribute('aria-pressed', String(trigger.textContent === tab));
      const specimenContext = specimenContexts[candidateID];
      if (specimenContext && (tab === 'Zelle' || tab === 'Kinetik' && candidateID !== 'myokard-arbeitszelle')) {
        content.append(element('p', specimenContext));
      }
      if (tab === 'Zelle') {
        const context = { morphologie: 'Morphologie im Präparat', gewebekontext: 'Zelltyp im Gewebekontext', organkontext: 'Zelltyp im Organkontext' };
        const markers = element('ul');
        markers.append(...cell.marker.map(marker => element('li', marker)));
        if (profile) content.append(element('p', profile.name_latein), element('p', profile.herkunftsgewebe));
        content.append(element('p', context[cell.gewebe_bezug]), element('h3', 'Marker'), markers,
          element('h3', 'Funktion'), element('p', cell.funktion));
        if (profile || vorarbeit || gewebepaket) {
          const organelles = element('ul');
          for (const { typ, funktion, zelltyp_ids } of candidate.organellen) {
            if (zelltyp_ids.includes(cell.id)) organelles.append(element('li', `${typ} · ${funktion}`));
          }
          content.append(element('h3', 'Organellen'), organelles);
        }
        if (collected) content.append(renderCollectedSpecimen(collected, cell.name));
        void readLexicon().then(lexicon => {
          if (!dialog.open || cell !== currentCell || title.textContent !== 'Zelle · ' + cell.name) return;
          const article = lexiconParagraph(lexicon.get(`zelle:${cell.id}`));
          if (article && !content.querySelector('.lexikontext')) content.prepend(article);
        });
      }
      if (tab === 'Moleküle') {
        const list = element('ul');
        const ordered = [...candidate.molekuele].sort((a, b) => Number(cell.molekuel_ids.includes(b.id)) - Number(cell.molekuel_ids.includes(a.id)));
        for (const molecule of ordered) {
          const item = element('li');
          const ids = molecule.uniprot_id ? `UniProt ${molecule.uniprot_id} · HGNC ${molecule.hgnc_symbol}` : '';
          const date = registry?.get(molecule.uniprot_id)?.datum;
          const species = date ? `Taxon 9606 · Abruf ${date}` : '';
          const details = [molecule.klasse, molecule.lokalisation, ids, species, molecule.id_hinweis].filter(Boolean).join(' · ');
          item.append(element('strong', molecule.name), document.createTextNode(` · ${details}`));
          if (molecule.funktion) {
            item.append(element('div', molecule.funktion));
          }
          if (molecule.quellen || molecule.struktur_url) {
            const references = element('div');
            for (const source of molecule.quellen ?? []) {
              references.append(link(source.werk + ' · ' + source.fundstelle, source.url), ' ');
            }
            if (molecule.struktur_url) {
              references.append(link('AlphaFold · vorhergesagte Proteinstruktur', molecule.struktur_url));
            }
            item.append(references);
          }
          list.append(item);
        }
        content.append(list);
      }
      if (tab === 'Signalweg') {
        if (candidateID === 'thyreozyt') {
          content.append(element('p', 'Negative Rückkopplung: Freies T4 → hemmt die Freisetzung → hypophysäres TSH.'));
        }
        for (const path of candidate.signalwege) {
          const list = element('ol');
          for (const step of path.schritte) {
            const feedback = (candidateID === 'cortisol-achse' && step.von === 'NR3C1')
              || (candidateID === 'netzhaut-staebchen' && step.von === 'GUCY2D')
              || (candidateID === 'nebenschilddruese-hauptzelle' && path.id === 'mineral-feedback' && step.nach === 'PTH')
              || (candidateID === 'ovarialfollikel' && step.von === 'inhibin' && step.nach === 'fsh')
              || (candidateID === 'wachstumsfugen-chondrozyt' && step.von === 'PTH1R' && step.nach === 'IHH');
            const prefix = feedback ? 'Rückkopplung · ' : '';
            list.append(element('li', `${prefix}${names.get(step.von)} → ${step.wirkung} → ${names.get(step.nach)}`));
          }
          content.append(element('h3', path.name), list);
          if (gewebepaket) {
            const sources = element('ul');
            for (const source of path.quellen) {
              const item = element('li');
              item.append(link(source.werk + ' · ' + source.fundstelle, source.url));
              sources.append(item);
            }
            content.append(sources);
          }
        }
      }
      if (tab === 'Stoffwechsel') {
        for (const { name, beschreibung, quelle } of profile.stoffwechselwege) {
          const description = element('p', beschreibung);
          description.append(document.createTextNode(' '), link('Beleg', quelle.url));
          content.append(element('h3', name), description);
        }
      }
      if (tab === 'Lernfragen') {
        for (const { stufe, frage, antwort, beleg } of questions) {
          const question = element('details');
          const summary = element('summary', `${stufe} · ${frage}`);
          summary.dataset.hilfe = 'aufklappen';
          question.append(summary, element('p', antwort), link('Beleg', beleg));
          content.append(question);
        }
      }
      if (tab === 'Kinetik') {
        if (collected?.parameterabrufe) {
          content.append(...candidate.kinetik.map(model => renderCollectedKinetics(model, collected.parameterabrufe)));
        } else if (candidateID === 'ekkrine-schweissdruesen-gangzelle' ||
            ['thyreozyt', 'lunge-typ-ii-pneumozyt', 'erythrozyt', 'mol9/harnblase', 'niere', 'myokard-arbeitszelle', 'pankreas-betazelle'].includes(candidateID)) {
          const label = element('label', 'Modell ');
          const select = element('select');
          select.dataset.hilfe = 'molekular-wahl';
          select.dataset.molKineticModel = '';
          const labels = { 'w92-chlorid': 'Chlorid · Einzeldrüse', 'w87-natrium': 'Natrium · Hautfläche',
            'uroplakin-pf': 'Uroplakine · Wasserpermeabilität', 'dehnungs-atp': 'ATP · Füllung',
            'p2x3-abklingen': 'P2X3 · schnelle Abklingkomponente',
            'ft4-tsh': 'TSH–fT4', 'nis-iodid': 'NIS · Iodidaufnahme', 'dio2-t4': 'DIO2 · T₄-Aktivierung',
            'surfactant-belegung': 'Surfactant · Filmbelegung', 'surfactant-laplace': 'Surfactant · Laplace',
            'hb-hill': 'Hämoglobin · Bohr-Effekt', 'hba-hill': 'Hämoglobin · Referenzkurve',
            'renin-mm': 'Renin · Angiotensin-I-Bildung', 'glomerulaere-siebkurve': 'Ficoll · Siebkurve',
            'albumin-vergleich': 'Albumin · Vergleichsmessung', 'calcium-kraft': 'Calcium · Kraft',
            'frank-starling': 'Frank-Starling · Längenbezug', 'glukose-insulin-sigmoide': 'Glukose · Insulinsekretion',
            'glucokinase-hill': 'Glucokinase · Aktivität', 'gck-hill': 'Glucokinase · Referenzkurve' };
          for (const model of candidate.kinetik) {
            const option = element('option', labels[model.id]);
            option.value = model.id;
            select.append(option);
          }
          const modelView = element('div');
          const showModel = () => {
            const model = candidate.kinetik.find(item => item.id === select.value);
            modelView.replaceChildren(renderKinetics(model, element));
          };
          const defaultModels = { 'lunge-typ-ii-pneumozyt': 'surfactant-belegung',
            erythrozyt: 'hb-hill', niere: cell.id === 'podozyt' ? 'glomerulaere-siebkurve' : 'renin-mm',
            'pankreas-betazelle': 'glukose-insulin-sigmoide' };
          if (defaultModels[candidateID]) select.value = defaultModels[candidateID];
          select.addEventListener('change', showModel);
          label.append(select);
          content.append(label, modelView);
          select.value = candidateID === 'mol9/harnblase'
            ? (cell.id === 'afferenz' ? 'p2x3-abklingen' : 'dehnungs-atp') : select.value;
          showModel();
        } else {
          const comparison = candidate.kinetik.length === 2 &&
            candidate.kinetik.every(model => model.modelltyp === 'Ligandenbindung');
          if (comparison) {
            content.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px;overflow-wrap:anywhere';
          }
          content.append(...candidate.kinetik.map(model => renderKinetics(model, element)));
        }
      }
      if (tab === 'Kurvenvergleich') {
        const pharmacology = renderPharmacology(element);
        const jump = button('Wirkstoff und Ziel', () => pharmacology.scrollIntoView());
        jump.dataset.hilfe = 'molekular-wirkstoff';
        content.append(jump, renderCurveComparison(element), renderCurveConnections(element), pharmacology);
      }
      dialog.scrollTop = 0;
    }
    const tabs = ['Zelle', 'Moleküle', 'Signalweg'];
    if (profile) tabs.push('Stoffwechsel');
    if (candidate.kinetik.length) tabs.push('Kinetik');
    if (questions) tabs.push('Lernfragen');
    if (curveComparisonEntries.has(candidateID)) tabs.push('Kurvenvergleich');
    for (const tab of tabs) {
      const tabButton = button(tab, () => show(tab));
      tabButton.dataset.hilfe = 'molekular-reiter';
      actions.append(tabButton);
    }
    show(tabs.includes(initialTab) ? initialTab : 'Zelle');
  } catch (error) {
    content.setAttribute('role', 'alert');
    content.textContent = `Molekulardaten konnten nicht geladen werden (${candidateID}). ${error.message}`;
  }
}
