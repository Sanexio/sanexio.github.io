import { molecularLabButton } from './molekular/physiologie.js';
import { NIERENMARK_LAB_ID } from './harnsystem-nierenmark-sammelrohr-kern.js';
import { applyNierenmarkContract } from './harnsystem-nierenmark-sammelrohr-contract.js';
import { molecularQuestions } from './molekular/fragen.js';
import { applyNebennierenrindeContract } from './endokrin-nebennierenrinde-contract.js';
import { CORTISOL_RHYTHM_ID } from './endokrin-nebennierenrinde-kern.js';
import { applyRenalAutoregulationContract } from './renal-juxtaglomerulaerer-apparat-contract.js';
import { applyPlexusLiquorContract } from './zns-plexus-choroideus-contract.js';
import { applyHerzSinusknotenContract } from './herz-sinusknoten-contract.js';
import { applyHerzPurkinjeFasernContract } from './herz-purkinje-fasern-contract.js';
import { applySensorikLippeContract } from './sensorik-lippe-contract.js';
import { applyVerdauungPeritoneumContract } from './verdauung-peritoneum-contract.js';
import { applyMuskulaturMuskelspindelContract } from './muskulatur-muskelspindel-contract.js';
import { applyVerdauungOrsRezepturContract } from './verdauung-ors-rezeptur-contract.js';
import { applyEndokrinologiePoolContract } from './endokrinologie-pool-contract.js';
import { applyHerzVenoeserSaeulendruckContract } from './herz-venoeser-saeulendruck-contract.js';
import { applyEndokrinologieVolumenverlustContract } from './endokrinologie-volumenverlust-contract.js';
import { applyNiereDarmverlusteWinterContract } from './niere-darmverluste-winter-contract.js';
import { applyHaematologieThrombozytenfunktionContract } from './haematologie-thrombozytenfunktion-contract.js';
import { LAB_ID as ELASTISCHER_KNORPEL_LAB_ID } from './bewegungsapparat-elastischer-knorpel-kern.js';
import { applyElastischerKnorpelContract } from './bewegungsapparat-elastischer-knorpel-contract.js';
import { applyEntwicklungNabelschnurContract } from './entwicklung-nabelschnur-contract.js';
import { applyBlutKnochenmarkContract } from './blut-knochenmark-contract.js';
import { applySinnesorganeAugenlinseContract } from './sinnesorgane-augenlinse-contract.js';
import { applyVerdauungGallenblaseContract } from './verdauung-gallenblase-contract.js';
import { applyVerdauungLeberlaeppchenContract } from './verdauung-leberlaeppchen-contract.js';
import { applyReproduktionTubaUterinaContract } from './reproduktion-tuba-uterina-contract.js';
import { applyBewegungSynovialmembranContract } from './bewegung-synovialmembran-contract.js';
import { applyNervensystemPeriphererNervContract } from './nervensystem-peripherer-nerv-contract.js';
import { memory, dht_twin_lab_catalog, dht_twin_lab_learning, dht_twin_lab_value } from './twin-math.js';
import { applyEndokrinologieVolumenverlustRaasContract } from './endokrinologie-volumenverlust-raas-contract.js';
import { applyImmunsystemLymphknotenContract } from './immunsystem-lymphknoten-contract.js';
import { applyVerdauungSpeicheldrusenContract } from './verdauung-speicheldrusen-contract.js';
import { applySubmandibularisSpeichelContract } from './verdauung-submandibularis-speichel-contract.js';
import { applyVerdauungIleumPeyerContract } from './verdauung-ileum-peyer-contract.js';
import { applyReproduktionBrustdrueseContract } from './reproduktion-brustdruese-contract.js';
import { applyMundZahnContract } from './mund-zahn-contract.js';
import { applySinnesorganeTraenenfilmContract } from './sinnesorgane-traenenfilm-contract.js';
import { applyReproduktionSamenblaseContract } from './reproduktion-samenblase-contract.js';
import { applyBewegungMeniskusContract } from './bewegung-meniskus-contract.js';
import { applyHarnblaseContract } from './harnsystem-harnblase-contract.js';
import { applySinnesorganeZiliarkoerperContract } from './sinnesorgane-ziliarkoerper-contract.js';
import { applySensorikMeissnerContract } from './sensorik-meissner-contract.js';
import { applySensorikPaciniContract } from './sensorik-pacini-contract.js';
import { applyBewegungBandscheibeContract } from './bewegung-bandscheibe-contract.js';
import { applyEndokrinNebenschilddrueseContract } from './endokrin-nebenschilddruese-contract.js';
import { applyLymphatischMilzContract } from './lymphatisch-milz-contract.js';
import { applySinnesorganeNetzhautContract } from './sinnesorgane-netzhaut-contract.js';
import { applyVerdauungMagenContract } from './verdauung-magen-contract.js';
import { applyNebennierenmarkContract } from './endokrin-nebennierenmark-contract.js';
import { applyVerdauungJejunumContract } from './verdauung-jejunum-contract.js';
import { applyZirbeldrueseContract } from './endokrin-zirbeldruese-contract.js';
import { applyDuctusDeferensContract } from './reproduktion-ductus-deferens-contract.js';
import { applyKleinhirnrindeContract } from './nervensystem-kleinhirnrinde-contract.js';
import { applyAdenohypophyseContract } from './endokrin-adenohypophyse-contract.js';
import { applyNervensystemMotorischeEndplatteContract } from './nervensystem-motorische-endplatte-contract.js';
import { applyDuraMaterContract } from './nervensystem-dura-mater-contract.js';
import { applyBewegungOsteonContract } from './bewegung-osteon-contract.js';
import { applyVerdauungZungeContract } from './verdauung-zunge-contract.js';
import { applyAtmungGlomusCaroticumContract } from './atmung-glomus-caroticum-contract.js';
import { applyReproduktionVaginaContract } from './reproduktion-vagina-contract.js';
import { applyPankreasExokrinContract } from './verdauung-pankreas-exokrin-contract.js';
import { applyReproduktionEndometriumContract } from './reproduktion-endometrium-contract.js';
import { applyEpiphysenfugeContract } from './bewegungsapparat-epiphysenfuge-contract.js';
import { applyTracheaContract } from './atmung-trachea-contract.js';
import { applyHippocampusContract } from "./nervensystem-hippocampus-contract.js";
import { applyCorpusLuteumContract } from './reproduktion-corpus-luteum-contract.js';
import { applyLangerhansInselContract } from './endokrin-langerhans-insel-contract.js';
import { applyProstataZitratContract } from './reproduktion-prostata-zitrat-contract.js';
import { PROSTATA_ZITRAT_LAB_ID } from './reproduktion-prostata-zitrat-kern.js';
import { applyOvarialfollikelContract } from './reproduktion-ovarialfollikel-contract.js';
import { OVARIALFOLLIKEL_LAB_ID } from './reproduktion-ovarialfollikel-kern.js';
import { applyTshFt4Contract } from './endokrin-tsh-ft4-contract.js';
import { applyEndokrinSchilddruesenfollikelContract } from './endokrin-schilddruesenfollikel-contract.js';
import { applyReproduktionMyometriumContract, MYOMETRIUM_LAB_ID } from './reproduktion-myometrium-contract.js';
import { applyHautNagelContract } from './haut-nagel-contract.js';
import { applyHautTalgdrueseContract } from './haut-talgdruese-contract.js';
import { applyHautEkkrineSchweissdrueseContract } from './haut-ekkrine-schweissdruese-contract.js';
import { applyHautEkkrineChloridContract } from './haut-ekkrine-chlorid-contract.js';
import { applyStoffwechselFettgewebeContract } from './stoffwechsel-fettgewebe-contract.js';

function readJSON(start) {
  const bytes = new Uint8Array(memory.buffer, start);
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0, bytes.indexOf(0))));
}

export const labs = readJSON(dht_twin_lab_catalog());
const learning = readJSON(dht_twin_lab_learning());
applyEndokrinologieVolumenverlustRaasContract(labs);
applyImmunsystemLymphknotenContract(labs);
applyHaematologieThrombozytenfunktionContract(labs);
applyVerdauungOrsRezepturContract(labs);
applyEndokrinologiePoolContract(labs, learning);
applyNebennierenrindeContract(labs);
applyNierenmarkContract(labs);
applyHerzVenoeserSaeulendruckContract(labs);
applyHerzSinusknotenContract(labs);
applyHerzPurkinjeFasernContract(labs);
applyEndokrinologieVolumenverlustContract(labs);
applyNiereDarmverlusteWinterContract(labs);
applyVerdauungSpeicheldrusenContract(labs);
applySubmandibularisSpeichelContract(labs);
applyVerdauungIleumPeyerContract(labs);
applyNervensystemPeriphererNervContract(labs);
applyBewegungSynovialmembranContract(labs);
applyReproduktionTubaUterinaContract(labs);
applyVerdauungGallenblaseContract(labs);
applyVerdauungLeberlaeppchenContract(labs);
applyVerdauungPeritoneumContract(labs);
applySinnesorganeAugenlinseContract(labs);
applyBlutKnochenmarkContract(labs);
applyReproduktionBrustdrueseContract(labs);
applyMundZahnContract(labs);
applyStoffwechselFettgewebeContract(labs);
applySinnesorganeTraenenfilmContract(labs);
applyReproduktionSamenblaseContract(labs);
applyBewegungMeniskusContract(labs);
applySinnesorganeZiliarkoerperContract(labs);
applyHarnblaseContract(labs);
applySensorikPaciniContract(labs);
applySensorikMeissnerContract(labs);
applyBewegungBandscheibeContract(labs);
applyBewegungOsteonContract(labs);
applyDuraMaterContract(labs);
applyNervensystemMotorischeEndplatteContract(labs, learning);
applyAdenohypophyseContract(labs);
applyKleinhirnrindeContract(labs);
applyDuctusDeferensContract(labs);
applyZirbeldrueseContract(labs);
applyVerdauungJejunumContract(labs);
applyNebennierenmarkContract(labs);
applyVerdauungMagenContract(labs);
applySinnesorganeNetzhautContract(labs);
applyLymphatischMilzContract(labs);
applyEndokrinNebenschilddrueseContract(labs);

applyReproduktionVaginaContract(labs);
applyPankreasExokrinContract(labs);
applyReproduktionEndometriumContract(labs);
applyEpiphysenfugeContract(labs);
applyTracheaContract(labs);
applyHippocampusContract(labs);
applyCorpusLuteumContract(labs);
applyLangerhansInselContract(labs);
applyOvarialfollikelContract(labs);
applyTshFt4Contract(labs);
applyProstataZitratContract(labs);
applyEndokrinSchilddruesenfollikelContract(labs);
applyAtmungGlomusCaroticumContract(labs);
applyMuskulaturMuskelspindelContract(labs);
applyEntwicklungNabelschnurContract(labs);
applyReproduktionMyometriumContract(labs);
applyVerdauungZungeContract(labs);
applySensorikLippeContract(labs);
applyPlexusLiquorContract(labs);
applyHautNagelContract(labs);
applyHautTalgdrueseContract(labs);
applyHautEkkrineSchweissdrueseContract(labs);
applyHautEkkrineChloridContract(labs);
applyElastischerKnorpelContract(labs);
applyRenalAutoregulationContract(labs);
const legacyGroups = [...new Set(labs.map(lab => lab.group).filter(group => group && group !== 'Immunsystem'))];
const paths = [...legacyGroups.map(title => ({
  id: title, title, labIDs: labs.filter(lab => lab.group === title).map(lab => lab.id),
})), ...learning.paths];
const labsById = new Map(labs.map(lab => [lab.id, lab]));
const femaleLabIDs = new Set([
  'fetal-circulation',
  'pregnancy-maternal-circulation',
  'pregnancy-renal-perfusion',
  'cyclic-lh-pulses-reame-study',
  'entwicklung-nabelschnur-durchfluss',
]);
const maleLabIDs = new Set([
  'seminiferous-epithelium-timing',
  'epididymal-fluid-balance',
  'bladder-outlet-pressure-flow',
  'testicular-axis-stationary-feedback',
  'reproduktion-samenblase-ejakulat',
  'reproduktion-ductus-deferens-transport',
  'reproduktion-prostata-zitrat',
]);
const requiredFigure = lab => lab.requiresFemale || femaleLabIDs.has(lab.id) ? 'w'
  : maleLabIDs.has(lab.id) ? 'm' : undefined;

export function labAvailableFor(lab, figure) {
  const required = requiredFigure(lab);
  return !required || required === figure;
}
const pathSteps = (path, figure) => path.labIDs.map(id => labsById.get(id)).filter(lab => labAvailableFor(lab, figure));

const format = (value, digits) => new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
}).format(value);

const element = (tag, text) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
};

const labWords = value => value.toLocaleLowerCase('de-DE').match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const labTerms = new Map(labs.map(lab => [
  lab,
  (lab.organTerms ?? []).map(labWords).filter(words => words.join('').length >= 4 &&
    // The birth-transition lab opens a myometrial cell. Lung structures have their own labs.
    !(lab.id === 'birth-transition' && words.includes('lunge')) &&
    !(lab.id === 'thyroid' && (words.includes('schildknorpel') || words.includes('cartilago')))),
]));

export function relatedLabs(structure, figure, linkedIDs = []) {
  const linked = [...new Set(linkedIDs)].map(id => labsById.get(id))
    .filter(lab => lab && labAvailableFor(lab, figure));
  if (!structure) return linked;
  const name = ` ${labWords(structure).join(' ')} `;
  return [...linked, ...labs.filter(lab => labAvailableFor(lab, figure) && !linked.includes(lab) &&
    labTerms.get(lab).some(words => name.includes(` ${words.join(' ')} `)))];
}

export function populateLabMenu(selector) {
  const group = element('optgroup');
  group.label = 'Physiologie im Detail';
  for (const lab of labs) {
    const option = element('option', lab.title);
    option.value = 'lab-' + lab.id;
    const required = requiredFigure(lab);
    if (required) {
      option.dataset[required === 'w' ? 'femaleLab' : 'maleLab'] = 'true';
      option.disabled = option.hidden = true;
    }
    group.append(option);
  }
  selector.append(group);
}

export function populateLabDirectory(directory, getFigure, openLab) {
  const input = directory.querySelector('input');
  const results = directory.querySelector('[data-lab-results]');
  const pathList = directory.querySelector('[data-lab-paths]');
  const status = directory.querySelector('[data-lab-search-status]');
  const levelFilter = directory.querySelector('[data-lab-level-filter]');
  const level = levelFilter.querySelector('select');
  const available = lab => labAvailableFor(lab, getFigure());
  const button = (label, id, pathID) => {
    const node = element('button', label);
    node.dataset.hilfe = 'labor-oeffnen';
    node.type = 'button';
    node.addEventListener('click', () => openLab(id, pathID, node));
    return node;
  };
  const spellings = { ä: 'ae', ö: 'oe', ü: 'ue' };
  const lower = value => value.normalize('NFKC').toLocaleLowerCase('de-DE').replace(/ß/g, 'ss');
  const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim();
  const searchForms = value => {
    const text = lower(value);
    return [fold(text), fold(text.replace(/[äöü]/g, letter => spellings[letter]))];
  };
  const searchIndex = new Map(labs.map(lab => {
    const pathTitles = paths.filter(path => path.labIDs.includes(lab.id)).map(path => path.title);
    const description = [lab.title, lab.focus, lab.femaleFocus, lab.note, ...pathTitles, ...(lab.organTerms ?? [])].join(' ');
    return [lab.id, searchForms(description)];
  }));
  let renderedFigure, renderedQuery, renderedLevel;
  function update() {
    const figure = getFigure();
    const query = input.value;
    if (renderedFigure === figure && renderedQuery === query && renderedLevel === level.value) return;
    renderedFigure = figure;
    renderedQuery = query;
    renderedLevel = level.value;
    const terms = [...new Set(searchForms(query).filter(Boolean))].map(variant => variant.split(' '));
    const hasQuery = query.trim().length > 0;
    results.replaceChildren();
    results.hidden = !hasQuery;
    pathList.hidden = hasQuery;
    levelFilter.hidden = hasQuery;
    if (!hasQuery) {
      pathList.replaceChildren();
      for (const path of paths) {
        if (level.value && path.level !== level.value) continue;
        const [first] = pathSteps(path, figure);
        if (first) pathList.append(button(path.title, first.id, path.id));
      }
      const count = pathList.childElementCount;
      status.textContent = level.value ? count + (count === 1 ? ' Lernpfad' : ' Lernpfade') : '';
      return;
    }
    for (const lab of labs.filter(available)) {
      const descriptions = searchIndex.get(lab.id);
      if (terms.some(variant => variant.every(term => descriptions.some(description => description.includes(term))))) {
        results.append(button(lab.title, lab.id));
      }
    }
    const count = results.childElementCount;
    const message = count === 1 ? '1 passender Lehrversuch' : count + ' passende Lehrversuche';
    status.textContent = count ? message : 'Keine passenden Lehrversuche';
  }
  level.addEventListener('change', update);
  input.addEventListener('input', update);
  function clearSearch(event) {
    event.preventDefault();
    input.value = '';
    update();
    input.focus();
  }
  input.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape' && input.value) clearSearch(event);
    if (event.key === 'ArrowDown' && !results.hidden) {
      const first = results.querySelector('button');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  results.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') clearSearch(event);
  });
  update();
  return update;
}

export const labGeometry = {
  [ELASTISCHER_KNORPEL_LAB_ID]: { layer: 'haut' },
  gas: { layer: 'organ', terms: /lunge|lung|pulmo/i },
  water: { layer: 'urinary', terms: /niere|renal|kidney/i },
  [NIERENMARK_LAB_ID]: { layer: 'urinary', terms: /niere|renal|kidney/i },
  'urinary-bladder-study': { layer: 'urinary', terms: /\bTA2-3401-M\b/i,
    femaleTerms: /\bfemale:node:66[5-8]\b/i },
  'colon-study': { layer: 'organ', terms: /\bTA2-(2982|2984|2986|2987)-M\b/i,
    femaleTerms: /\bfemale:node:(488|489|491|495)\b/i },
  baroreflex: { layer: 'organ', terms: /herz|heart|niere|kidney|renis/i },
  raas: { layer: 'organ', terms: /niere|renal|kidney|suprarenal|nebenniere|adrenal|aorta/i },
  clotting: { layer: 'gefaesse' },
  temperature: { layer: 'haut' },
  'cardiac-cycle': { layer: 'organ', terms: /herz|heart|ventrikel|ventricle|myocard/i,
    femaleTerms: /female:node:67[5-9]\b/i },
  'acid-base': { layer: 'organ', terms: /lunge|lung|pulmo/i },
  thyroid: { layer: 'organ', terms: /schilddrüse|thyroid gland|glandula thyreoidea/i, maleOnly: true },
  'endokrin-zirbeldruese-melatonin': { layer: 'organ', terms: /\bTA2-3862-M\b/i,
    femaleLayer: 'nerven', femaleTerms: /\bfemale:node:(126|262)\b/i },
  'endokrin-adenohypophyse-acth-cortisol': { layer: 'organ', terms: /\bTA2-3855-M\b/i, maleOnly: true },
  'harnsystem-harnblase-fuellung': { layer: 'urinary', terms: /\bTA2-3401-M\b/i,
    femaleTerms: /\bfemale:node:(667|668)\b/i },
  'verdauung-pankreas-exokrin': { layer: 'organ', terms: /\bTA2-3114-M\b/i,
    femaleTerms: /\bfemale:node:(554|555|557|558)\b/i },
  'verdauung-gallenblase-konz': { layer: 'organ', terms: /\bTA2-3081-M\b/i,
    femaleTerms: /\bfemale:node:560\b/i },
  'lymphatisch-milz-erythrozytenumsatz': { layer: 'organ', terms: /org1\/spleen\.glb/,
    femaleLayer: 'lymph', femaleTerms: /\bfemale:node:94[5-9]\b/i },
  cortisol: { layer: 'organ', terms: /suprarenal|nebenniere|adrenal/i, femaleLayer: 'urinary', femaleTerms: /niere|kidney|renal/i },
  [CORTISOL_RHYTHM_ID]: { layer: 'organ', terms: /suprarenal|nebenniere|adrenal/i, femaleLayer: 'urinary', femaleTerms: /niere|kidney|renal/i },
  muscle: { layer: 'muskel' },
  'growth-bone': { layer: 'skelett', terms: /femur|oberschenkelknochen|patell|kniescheibe/i },
  'immune-lymph': { layer: 'lymph' },
  'action-potential': { layer: 'nerven' },
  'menstrual-cycle': { layer: 'reproductive', terms: /uterus|uteri|gebärmutter|ovary|ovari|eierstock/i },
  pregnancy: { layer: 'reproductive', terms: /uterus|uteri|gebärmutter/i },
  [PROSTATA_ZITRAT_LAB_ID]: { layer: 'organ', terms: /TA2:3637:M\b|\bprostat[ae]\b/i },
  [OVARIALFOLLIKEL_LAB_ID]: { layer: 'reproductive', femaleTerms: /female:node:4(?:69|70)\b|\b(?:left|right)_ovary\b|eierstock/i },
  [MYOMETRIUM_LAB_ID]: { layer: 'organ', femaleTerms: /female:node:473\b|body_of_uterus|corpus uteri/i },
  'heart-failure': { layer: 'organ', terms: /herz|heart|ventrikel|ventricle|myocard|lunge|lung|pulmo/i,
    femaleLayer: 'organ:herz+atmung', femaleTerms: /female:node:(67[6-9]|85[134-8]|86[0-57]|869|87[0-46-8]|88[0-3])\b/i },
  shock: { layer: 'organ', terms: /herz|heart|aorta/i },
  diabetes: { layer: 'organ', terms: /leber|hepar|liver|bauchspeicheldrüse|pancreas|pankreas/i,
    femaleLayer: 'organ:leber-galle-pankreas', femaleTerms: /female:node:(528|530|539|554|555|556|557|558)\b/i },
  ketoacidosis: { layer: 'organ', terms: /lunge|lung|pulmo/i },
  'obstructive-airways': { layer: 'organ', terms: /lunge|lung|pulmo/i },
  'chronic-kidney-disease': { layer: 'urinary', terms: /niere|renal|kidney/i },
  vision: { layer: 'skelett', terms: /stirnbein|frontal bone|os frontale|TA2[-:]520/i, femaleLayer: 'nerven',
    femaleTerms: /female:node:(39|45|60|66)\b|\biris\b|\blens\b/i },
  hearing: { layer: 'skelett', terms: /schläfenbein|temporal bone|os temporale|TA2[-:]641/i, femaleLayer: 'nerven',
    femaleTerms: /female:node:(168|302)\b|heschl/i },
  balance: { layer: 'skelett', terms: /schläfenbein|temporal bone|os temporale|TA2[-:]641/i, femaleLayer: 'nerven',
    femaleTerms: /female:node:(199|335)\b|pons|hirnstamm|brainstem/i },
  'digestion-absorption': { layer: 'organ', terms: /magen|stomach|duoden|jejun|ileum|dünndarm|small.?intest/i },
  'liver-study': { layer: 'organ', terms: /\bleber\b|\bliver\b|\bhepar\b/i,
    femaleLayer: 'organ:leber-galle-pankreas', femaleTerms: /female:node:(528|530|539)\b/i },
  'brain-study': { layer: 'nerven', terms: /gehirn|brain|cerebr|encephalon|hirnstamm|pons/i },
  anemia: { layer: 'gefaesse' },
  'volume-loss-raas-relative-hormone': { layer: 'organ', terms: /raas|renin|aldosteron|angiotensin|volumenverlust|plasmavolum|nebenniere|niere/i },
  'enterohepatic-ileum-resorption': { layer: 'organ', terms: /ileum|dünndarm|small.?intest|gallensäur|galle|enterohepat|vitamin.?b12|peyer|intrinsic/i },
  hypertension: { layer: 'gefaesse' },
  glucose: { layer: 'organ', terms: /leber|hepar|liver|bauchspeicheldrüse|pancreas|pankreas|duoden|jejun|dünndarm|small.?intest/i },
  'verdauung-submandibularis-speichel': { layer: 'organ', terms: /submandibular|unterkieferspeicheldrüse|TA2[-:]2810/i },
  'salivary-flow-parotis-electrolytes': { layer: 'organ', terms: /parotis|ohrspeicheldrüse|speicheldrüse|submandibular|unterkieferspeicheldrüse|mund|oral/i },
};

const axisLabel = (label, unit) => unit ? `${label} (${unit})` : label;

const invalidInputHints = {
  'regional-ventilation-perfusion': 'Für Spitze und Mitte muss die Summe der Ventilationsanteile unter 100 % liegen. Dasselbe gilt für die Perfusionsanteile.',
  'pulmonary-west-pressure-gradient': 'Der arterielle Druck Pa muss größer als der venöse Druck Pv sein.',
  'lymph-node-marker-flux': 'Abfließender Volumenstrom und abfließender Markerstrom dürfen den jeweiligen Zufluss nicht überschreiten.',
  'enterohepatic-ileum-resorption': 'Alle Eingaben müssen im belegten Bereich liegen; terminale Ileum-Funktion nur als 0 oder 1.',
};

function curveTable(title, points, xLabel, yLabel, xDigits, yDigits, choices) {
  const table = element('table');
  const head = element('thead');
  const headings = element('tr');
  for (const label of [xLabel, yLabel]) {
    const cell = element('th', label);
    cell.scope = 'col';
    headings.append(cell);
  }
  head.append(headings);

  const body = element('tbody');
  const indices = choices ? points.keys()
    : new Set([0, .25, .5, .75, 1].map(fraction => Math.round((points.length - 1) * fraction)));
  for (const index of indices) {
    const [x, y] = points[index];
    const row = element('tr');
    row.append(
      element('td', choices?.[x] ?? (Number.isFinite(x) ? format(x, xDigits) : '—')),
      element('td', Number.isFinite(y) ? format(y, yDigits) : '—'),
    );
    body.append(row);
  }
  table.append(element('caption', title), head, body);
  return table;
}

function chartCanvas(lab, canvas, metricIndex, evaluate, inputs) {
  const metric = lab.metrics[metricIndex];
  const context = canvas.getContext('2d');
  const control = lab.controls[0];
  const width = 380, height = 145;
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  const xMetricIndex = metric.chartXMetric ?? lab.chartXMetric;
  const xMetric = lab.metrics[xMetricIndex];
  const choices = xMetric ? undefined : control.choices;
  const xLabel = xMetric ? axisLabel(xMetric.label, xMetric.unit) : axisLabel(control.label, control.unit);
  const steps = Math.round((control.max - control.min) / control.step);
  const count = Math.max(1, Math.min(140, steps));
  const point = (sample, selected) => {
    const values = [sample, ...selected.slice(1)];
    return [xMetric ? evaluate(xMetricIndex, values) : sample, evaluate(metricIndex, values)];
  };
  const samples = selected => lab.chartSamples
    ? lab.chartSamples.map(sample => point(sample, selected))
    : Array.from({ length: count + 1 }, (_, index) =>
    point(index === count ? control.max : control.min + Math.round(index * steps / count) * control.step,
      selected));
  const points = samples(inputs);
  const comparison = lab.chartCompareControl;
  const reference = Number.isInteger(comparison) && inputs[comparison] !== 0
    ? samples(inputs.map((value, index) => index === comparison ? 0 : value)) : [];
  const [currentX, currentY] = point(inputs[0], inputs);
  const [minX, maxX] = xMetric ? (lab.chartXRange ?? [0, 160]) : [control.min, control.max];
  const values = [...points, ...reference].map(([, value]) => value).filter(Number.isFinite);
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const unit = (10 ** Math.floor(Math.log10(high - low || 1))) / 2;
  const [lower, upper] = lab.chartYRange ?? [Math.floor(low / unit) * unit, Math.max(unit, Math.ceil(high / unit) * unit)];
  const fractionalTicks = Math.min(7, Math.max(1, Math.ceil(-Math.log10(unit))));
  const tickLabel = value => format(value, Number.isInteger(value) ? 0 : fractionalTicks);
  const lowerLabel = tickLabel(lower), upperLabel = tickLabel(upper);
  context.font = '12px system-ui';
  const left = Math.max(44, 9 + Math.ceil(Math.max(context.measureText(lowerLabel).width, context.measureText(upperLabel).width)));
  const right = width - 22, bottom = height - 44, top = 12;
  const x = t => left + (t - minX) / (maxX - minX) * (right - left);
  const y = v => bottom - (v - lower) / (upper - lower) * (bottom - top);
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#18423c';
  context.strokeStyle = '#52736d';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(left, top);
  context.lineTo(left, bottom);
  context.lineTo(right, bottom);
  context.stroke();
  context.fillText(upperLabel, 3, top + 4);
  context.fillText(lowerLabel, 3, bottom);
  context.textAlign = 'center';
  if (choices) {
    choices.forEach((_, index) => context.fillText(String(index + 1), x(index), bottom + 16));
  } else {
    context.fillText(format(minX, minX % 1 ? 2 : 0), left, bottom + 16);
    context.fillText(format(maxX, maxX % 1 ? 2 : 0), right, bottom + 16);
  }
  context.fillText(xLabel, (left + right) / 2, bottom + 34, right - left);
  context.textAlign = 'left';
  const draw = (samples, color, dash) => {
    context.strokeStyle = color;
    context.setLineDash(dash);
    context.beginPath();
    let started = false;
    for (const [px, py] of samples) {
      if (!Number.isFinite(px) || !Number.isFinite(py)) { started = false; continue; }
      if (started) context.lineTo(x(px), y(py));
      else context.moveTo(x(px), y(py));
      started = true;
    }
    context.stroke();
  };
  context.lineWidth = 2;
  if (reference.length) draw(reference, '#52736d', [4, 3]);
  if (choices) {
    context.fillStyle = '#067163';
    for (const [px, py] of points) {
      if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
      context.beginPath();
      context.arc(x(px), y(py), 2.5, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = '#18423c';
  } else {
    draw(points, '#067163', []);
  }
  const marker = lab.chartMarker?.(metricIndex) ?? inputs[lab.chartMarkerControl];
  if (Number.isFinite(marker) && marker >= minX && marker <= maxX) {
    draw([[marker, lower], [marker, upper]], '#184f69', [4, 3]);
    context.setLineDash([]);
  }
  if (Number.isFinite(currentX) && Number.isFinite(currentY)) {
    context.beginPath();
    context.arc(x(currentX), y(currentY), 4, 0, Math.PI * 2);
    context.fill();
  }
  const yValue = Number.isFinite(currentY) ? [format(currentY, metric.digits), metric.unit].filter(Boolean).join(' ') : 'ohne Messwert';
  const xValue = !xMetric && control.choices
    ? control.choices[inputs[0]]
    : [format(currentX, xMetric?.digits ?? 2), xMetric?.unit ?? control.unit].filter(Boolean).join(' ');
  const referenceName = reference.length ? lab.controls[comparison].choices[0] : null;
  const referenceLabel = referenceName ? ` Gestrichelte Referenz: ${referenceName}.` : '';
  const yLabel = axisLabel(lab.chartYLabel ?? metric.label, metric.unit);
  canvas.setAttribute('aria-label', `${yLabel} über ${xLabel}. Skala ${lowerLabel} bis ${upperLabel}. ${xLabel}: ${xValue}. Gewählter Wert: ${yValue}.${referenceLabel}`);
  const xDigits = xMetric?.digits ?? Math.min(3, (String(control.step).split('.')[1] ?? '').length + 1);
  return { points, reference, referenceName, xLabel, yLabel, xDigits, yDigits: metric.digits, choices };
}

function histologyDisclosure(id, signal) {
  const disclosure = element('details');
  const summary = element('summary', 'Gewebeschnitt');
  summary.dataset.hilfe = 'aufklappen';
  const status = element('span');
  status.setAttribute('role', 'status');
  const retry = element('button', 'Gewebebild erneut laden');
  retry.dataset.hilfe = 'labor-bild';
  retry.type = 'button';
  retry.hidden = true;
  disclosure.append(summary, status, retry);
  let loaded = false;
  let loading = false;
  async function load() {
    if (!disclosure.open || loaded || loading || signal.aborted) return;
    loading = true;
    if (document.activeElement === retry) summary.focus();
    retry.hidden = true;
    status.textContent = 'Gewebebild wird geladen …';
    try {
      const { loadHistology, readHistologyImage } = await import('../dht-test/avatar/histology-catalog.js');
      const slide = (await loadHistology()).find(item => item.id === id);
      if (!slide) throw new Error('Gewebeschnitt fehlt.');
      const blob = await readHistologyImage(slide, signal);
      if (signal.aborted) return;
      const image = element('img');
      const url = URL.createObjectURL(blob);
      signal.addEventListener('abort', () => URL.revokeObjectURL(url), { once: true });
      image.src = url;
      image.alt = slide.title;
      const source = element('a', 'Originalquelle');
      source.dataset.hilfe = 'quelle';
      source.href = slide.sourceURL;
      const license = element('a', slide.license);
      license.dataset.hilfe = 'quelle';
      license.href = slide.licenseURL;
      const credit = element('p', slide.credit + ' · ');
      credit.append(license, ' · ', source);
      loaded = true;
      status.textContent = '';
      disclosure.append(image, element('p', slide.caption), credit, element('p', slide.changes));
    } catch (error) {
      if (!signal.aborted) {
        status.textContent = 'Gewebeschnitt konnte nicht geladen werden.';
        retry.hidden = false;
      }
    } finally {
      loading = false;
    }
  }
  disclosure.addEventListener('toggle', load);
  retry.addEventListener('click', load);
  return disclosure;
}

export function mountLab({ lab, panel, figure, targets, context, openLab, closeView, shouldFocusTitle = () => true, badge, pathID }) {
  const experiment = labs.indexOf(lab);
  const focus = figure === "w" ? lab.femaleFocus ?? lab.focus : lab.focus;
  const inputs = lab.controls.map(field => field.value);
  const evaluate = (metric, values = inputs) => {
    if (lab.jsEvaluate && lab.computeMetric) return lab.computeMetric(metric, values);
    const [a = 0, b = 0, c = 0, d = 0] = values;
    return dht_twin_lab_value(experiment, metric, a, b, c, d);
  };
  const tracked = targets.map(mesh => {
    const original = mesh.material;
    mesh.material = original.clone();
    mesh.material.onBeforeCompile = original.onBeforeCompile;
    mesh.material.customProgramCacheKey = original.customProgramCacheKey;
    if (mesh.material.emissive) mesh.material.emissive.setHex(lab.id === 'temperature' ? 0xb15626 : 0x157866);
    return { mesh, original, overlay: mesh.material };
  });
  for (const mesh of context) mesh.visible = false;
  badge.hidden = false;
  panel.replaceChildren();
  panel.dataset.lab = lab.id;
  const title = element('h3', lab.title);
  title.tabIndex = -1;
  const caption = element('p', tracked.length ? 'Figur · ' + focus : focus);
  if (!lab.panelOnly && !tracked.length) {
    caption.append(' · Für diesen Lehrversuch ist in dieser Figur kein 3D-Netz zugeordnet.');
  }
  const controls = element('div');
  controls.className = 'lab-controls';
  const results = element('dl');
  results.className = 'lab-results';
  const readings = lab.metrics.map((metric, index) => {
    if (metric.femaleOnly && figure !== 'w') return null;
    const entry = element('div');
    const value = element('dd');
    value.dataset.labMetric = index;
    entry.append(element('dt', metric.label), value);
    results.append(entry);
    return value;
  });
  const figureMetric = lab.figureMetric ?? 0;
  const liveReading = element('span');
  liveReading.className = 'lab-reading-announcement';
  liveReading.id = 'physio-lab-reading-announcement';
  liveReading.setAttribute('role', 'status');
  liveReading.setAttribute('aria-atomic', 'true');
  liveReading.dataset.labReadingAnnouncement = '';
  const invalidHint = element('p', invalidInputHints[lab.id] ?? 'Für diese Eingaben ist kein Messwert verfügbar.');
  invalidHint.id = 'physio-lab-invalid-input';
  invalidHint.className = 'lab-invalid-input';
  invalidHint.hidden = true;
  function announceReading(prefix = '') {
    const current = readings[figureMetric].textContent;
    const value = current === '—'
      ? invalidHint.textContent
      : lab.metrics[figureMetric].label + ' · ' + current + '.';
    const message = prefix + value;
    if (liveReading.textContent !== message) liveReading.textContent = message;
  }
  const chart = element('div');
  const annotation = lab.annotations || lab.describeInput ? element('p') : null;
  if (annotation) annotation.dataset.labAnnotation = '';
  let canvas, axis, chartChoice, referenceLegend;
  let curveValues, curveTables, chartSeries;
  function showCurveTables() {
    if (!curveValues.open || !chartSeries) return;
    const { points, reference, referenceName, xLabel, yLabel, xDigits, yDigits, choices } = chartSeries;
    const tables = [curveTable(choices ? 'Werte je Gruppe' : 'Gewählte Kurve', points, xLabel, yLabel, xDigits, yDigits, choices)];
    if (referenceName) {
      tables.push(curveTable('Referenzkurve · ' + referenceName, reference, xLabel, yLabel, xDigits, yDigits, choices));
    }
    curveTables.replaceChildren(...tables);
  }
  if (lab.chart) {
    axis = element('p');
    canvas = element('canvas');
    canvas.width = 1140;
    canvas.height = 435;
    canvas.setAttribute('role', 'img');
    const metricIndices = lab.chartMetrics ?? lab.metrics.map((_, index) => index);
    if (metricIndices.length > 1) {
      chartChoice = element('select');
      chartChoice.dataset.hilfe = 'labor-kurve';
      for (const index of metricIndices) {
        const option = element('option', lab.metrics[index].label);
        option.value = index;
        chartChoice.append(option);
      }
      const label = element('label', 'Kurve ');
      label.append(chartChoice);
      chart.append(label);
      chartChoice.addEventListener('change', update);
    }
    chart.append(axis, canvas);
    if (lab.chartNote) chart.append(element('p', lab.chartNote));
    if (Number.isInteger(lab.chartMarkerControl)) {
      chart.append(element('p', 'Gestrichelt · ' + lab.controls[lab.chartMarkerControl].label));
    }
    if (Number.isInteger(lab.chartCompareControl)) {
      referenceLegend = element('p', 'Gestrichelt · ' + lab.controls[lab.chartCompareControl].choices[0]);
      chart.append(referenceLegend);
    }
    curveValues = element('details');
    curveValues.className = 'lab-curve-values';
    curveTables = element('div');
    const summary = element('summary', 'Werte der Kurve');
    summary.dataset.hilfe = 'aufklappen';
    curveValues.append(summary, curveTables);
    curveValues.addEventListener('toggle', showCurveTables);
    chart.append(curveValues);
  }
  function update() {
    let values = readings.map((reading, index) => {
      if (!reading) return null;
      const metric = lab.metrics[index];
      const value = evaluate(index);
      reading.textContent = Number.isFinite(value) ? [format(value, metric.digits), metric.unit].filter(Boolean).join(' ') : '—';
      return value;
    });
    if (typeof lab.prepareReadout === 'function') {
      values = lab.prepareReadout(values, inputs);
      readings.forEach((reading, index) => {
        if (!reading || values[index] === undefined) return;
        const metric = lab.metrics[index];
        reading.textContent = Number.isFinite(values[index])
          ? [format(values[index], metric.digits), metric.unit].filter(Boolean).join(' ')
          : '—';
      });
    }
    const customHint = lab.resolveInvalidHint?.(inputs, values);
    if (customHint) {
      invalidHint.textContent = customHint;
      invalidHint.hidden = false;
    } else {
      invalidHint.hidden = Number.isFinite(values[figureMetric]);
    }
    const first = values[figureMetric] || 0;
    for (const control of controls.querySelectorAll('[data-lab-input]')) {
      if (invalidHint.hidden) control.removeAttribute('aria-describedby');
      else control.setAttribute('aria-describedby', invalidHint.id);
    }
    const figureKey = lab.figureLike ?? lab.id;
    const strength = lab.figureRange
      ? (first - lab.figureRange[0]) / (lab.figureRange[1] - lab.figureRange[0])
      : {
      gas: first / 12,
      water: Math.abs(first) / 2,
      baroreflex: inputs[0],
      raas: inputs[0],
      clotting: first / 125,
      temperature: Math.abs(first) / 140,
      glucose: (first - 5) / 6,
    }[figureKey];
    const factor = Math.min(1, Math.max(0, strength));
    for (const { overlay } of tracked) {
      if (overlay.emissive) overlay.emissiveIntensity = 0.18 + factor * 0.72;
    }
    badge.textContent = focus + ' · ' + readings[figureMetric].textContent;
    if (annotation) {
      annotation.textContent = lab.describeInput ? lab.describeInput(inputs) : lab.annotations[inputs[0]];
      annotation.hidden = !annotation.textContent;
    }
    if (referenceLegend) referenceLegend.hidden = inputs[lab.chartCompareControl] === 0;
    if (canvas) {
      const pick = Number(chartChoice?.value ?? lab.chartMetrics?.[0] ?? 0);
      chartSeries = chartCanvas(lab, canvas, pick, evaluate, inputs);
      axis.textContent = chartSeries.yLabel;
      showCurveTables();
    }
  }
  const restoreInputs = [];
  lab.controls.forEach((field, index) => {
    if (field.femaleOnly && figure !== 'w') return;
    const digits = field.digits ?? (String(field.step).split('.')[1]?.length ?? 0);
    const label = element('label', field.label + ' ');
    const control = element(field.choices ? 'select' : 'input');
    control.dataset.hilfe = 'labor-wert';
    control.id = 'physio-lab-control-' + index;
    label.htmlFor = control.id;
    const number = element('span');
    number.className = 'lab-input-value';
    if (field.choices) {
      field.choices.forEach((choice, optionIndex) => {
        const option = element('option', choice);
        option.value = optionIndex;
        control.append(option);
      });
    } else {
      const type = field.inputType ?? 'range';
      Object.assign(control, { type, min: field.min, max: field.max, step: type === 'number' ? 'any' : field.step });
      number.textContent = format(field.value, digits) + ' ' + field.unit;
      number.setAttribute('aria-hidden', 'true');
      control.setAttribute('aria-valuetext', number.textContent.trim());
      if (type === 'number') label.append(element('span', '(' + field.unit + ')'));
      else label.append(number);
    }
    control.value = field.value;
    control.dataset.labInput = index;
    const setValue = value => {
      inputs[index] = value;
      if (!field.choices) {
        number.textContent = format(value, digits) + ' ' + field.unit;
        control.setAttribute('aria-valuetext', number.textContent.trim());
      }
    };
    control.addEventListener('input', () => {
      setValue(field.inputType === 'number' ? control.valueAsNumber : Number(control.value));
      update();
    });
    control.setAttribute('aria-controls', liveReading.id);
    control.addEventListener('change', () => announceReading());
    restoreInputs.push(() => {
      control.value = field.value;
      setValue(field.value);
    });
    label.append(control);
    controls.append(label);
  });
  const literature = element('details');
  const summary = element('summary', 'Erklärung und Fachliteratur');
  summary.dataset.hilfe = 'aufklappen';
  literature.append(summary, element('p', lab.note));
  const references = element('ul');
  lab.sources.forEach((source, index) => {
    const reference = element('li');
    const link = element('a', 'Fachquelle ' + (index + 1));
    link.dataset.hilfe = 'quelle';
    link.href = source;
    reference.append(link);
    references.append(reference);
  });
  literature.append(references);
  const back = element('button', 'Zur Körperansicht');
  back.dataset.hilfe = 'karte-zu';
  back.type = 'button';
  back.addEventListener('click', closeView);
  const metricGroup = element('div');
  metricGroup.className = 'lab-readout';
  metricGroup.append(results, liveReading, chart, invalidHint);
  const parent = lab.comparisonOf ?? lab.id;
  const related = labs.filter(candidate => candidate !== lab &&
    (candidate.id === parent || candidate.comparisonOf === parent || candidate.comparisonOf === lab.id ||
      lab.relatedLabIDs?.includes(candidate.id)) && labAvailableFor(candidate, figure));
  const containing = paths.filter(path => path.labIDs.includes(lab.id));
  const path = containing.find(candidate => candidate.id === pathID) ?? containing[0];
  panel.append(title, caption);
  if (path?.vignette && path.id === pathID) {
    const vignette = element('section');
    vignette.className = 'lab-vignette';
    vignette.setAttribute('aria-label', 'Fallvignette');
    vignette.append(element('p', path.vignette));
    panel.append(vignette);
  }
  if (lab.notice) panel.append(element('strong', lab.notice));
  const reset = element('button', 'Eingaben zurücksetzen');
  reset.dataset.hilfe = 'labor-reset';
  reset.type = 'button';
  reset.setAttribute('aria-controls', liveReading.id);
  reset.addEventListener('click', () => {
    for (const restore of restoreInputs) restore();
    update();
    announceReading('Eingaben zurückgesetzt. ');
  });
  panel.append(controls, metricGroup, reset);
  if (lab.molecularView) {
    const molecular = element('button', lab.molecularView.label);
    molecular.dataset.hilfe = 'molekular-start';
    molecular.type = 'button';
    molecular.setAttribute('aria-haspopup', 'dialog');
    molecular.addEventListener('click', () => lab.molecularView.open(molecular));
    panel.append(molecular);
  }
  if (annotation) panel.append(annotation);
  let firstRelated;
  for (const candidate of related) {
    const link = element('button', candidate.title);
    link.dataset.hilfe = 'labor-oeffnen';
    link.type = 'button';
    link.dataset.labRelated = candidate.id;
    link.addEventListener('click', () => openLab(candidate.id));
    firstRelated ??= link;
    panel.append(link);
  }
  const tissue = lab.histologyID ? new AbortController() : null;
  if (tissue) panel.append(histologyDisclosure(lab.histologyID, tissue.signal));
  if (path) {
    const steps = pathSteps(path, figure);
    const index = steps.indexOf(lab);
    const nav = element('nav');
    nav.setAttribute('aria-label', path.title);
    nav.className = 'lab-path';
    nav.append(element('p', `${path.title} · Schritt ${index + 1} von ${steps.length}`));
    const previous = steps[index - 1];
    const next = steps[index + 1];
    if (next) {
      const link = element('button', 'Weiter im Lernpfad · ' + next.title);
      link.dataset.hilfe = 'labor-naechster';
      link.type = 'button';
      link.dataset.labPathNext = next.id;
      link.addEventListener('click', () => openLab(next.id, path.id));
      nav.append(link);
    }
    if (previous) {
      const link = element('button', 'Vorheriger Versuch');
      link.dataset.hilfe = 'labor-voriger';
      link.type = 'button';
      link.dataset.labPathPrevious = previous.id;
      link.addEventListener('click', () => openLab(previous.id, path.id));
      nav.append(link);
    }
    if (pathID && firstRelated) panel.insertBefore(nav, firstRelated);
    else panel.append(nav);
  }
  const molecular = molecularLabButton(lab.id);
  if (molecular) panel.append(molecular);
  const questions = [...(learning.questions[lab.id] ?? []), ...(molecularQuestions[lab.id] ?? [])];
  if (questions.length) {
    const selfTest = element('details');
    selfTest.dataset.labSelfTest = '';
    const summary = element('summary', 'Selbsttest');
    summary.dataset.hilfe = 'aufklappen';
    selfTest.append(summary);
    for (const [index, { prompt, answer, level, source, options }] of questions.entries()) {
      const questionText = level ? level + ' · ' + prompt : prompt;
      const question = element('p', questionText);
      question.id = 'physio-lab-question-' + index;
      const item = element('details');
      item.setAttribute('aria-labelledby', question.id);
      const reveal = element('summary', 'Auflösung');
      reveal.dataset.hilfe = 'aufklappen';
      reveal.setAttribute('aria-label', 'Auflösung: ' + questionText);
      item.append(reveal, element('p', answer));
      if (source) item.append(element('p', 'Beleg · ' + source));
      selfTest.append(question);
      if (options?.length) {
        const choices = element('ul');
        choices.append(...options.map(option => element('li', option)));
        selfTest.append(choices);
      }
      selfTest.append(item);
    }
    panel.append(selfTest);
  }
  panel.append(literature, back);
  update();
  return {
    targets: tracked.length,
    shown() {
      if (shouldFocusTitle()) title.focus();
    },
    manual: true,
    usesVitalControls: false,
    caption: 'Lehrversuch · schematisch',
    update: () => '',
    close() {
      tissue?.abort();
      badge.hidden = true;
      for (const mesh of context) mesh.visible = true;
      for (const { mesh, original, overlay } of tracked) {
        if (mesh.material === overlay) mesh.material = original;
        overlay.dispose();
      }
    },
  };
}
