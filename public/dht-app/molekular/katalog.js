import { zellwahl } from '../zellwahl.js';
import { modellformen, verbindungsarten } from './mol30/klassifikation.js';

export const weitereZellpakete = [
  ['mol9/niere', 'Niere · MOL9-Vertiefung', 'podozyt'],
  ['mol9/sinusknoten', 'Sinusknoten · MOL9-Vertiefung', 'schrittmacher'],
  ['mol9/ovarialfollikel', 'Ovarialfollikel · MOL9-Vertiefung', 'granulosa'],
  ['mol9/harnblase', 'Harnblase · MOL9-Vertiefung', 'deckzelle'],
  ['mol15/kandidaten/leydig-zelle/kandidat', 'Leydig-Zelle · MOL15', 'leydig-zelle'],
  ['mol15/kandidaten/mikroglia/kandidat', 'Mikroglia · MOL15', 'mikroglia'],
  ['mol15/kandidaten/pankreas-azinuszelle/kandidat', 'Pankreas-Azinuszelle · MOL15', 'pankreas-azinuszelle'],
  ['mol15/kandidaten/typ-ii-pneumozyt/kandidat', 'Typ-II-Pneumozyt · MOL15', 'typ-ii-pneumozyt'],
  ['mol16/kandidaten/darmepithel-enterozyt/kandidat', 'Darmepithel-Enterozyt · MOL16', 'darmepithel-enterozyt'],
  ['mol16/kandidaten/herzmuskelzelle/kandidat', 'Herzmuskelzelle · MOL16', 'herzmuskelzelle'],
  ['mol16/kandidaten/nierenpodozyt/kandidat', 'Nierenpodozyt · MOL16', 'nierenpodozyt'],
  ['mol16/kandidaten/oligodendrozyt/kandidat', 'Oligodendrozyt · MOL16', 'oligodendrozyt'],
];

const hauptpakete = new Set(zellwahl.map(([id]) => id));
const vertiefungen = new Set(weitereZellpakete.map(([id]) => id));

async function json(file) {
  const response = await fetch(new URL(file, import.meta.url));
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.json();
}

// Evaluates the keywords used in the bundled MOL1 schema.
function matches(value, rule, schema) {
  if (rule.$ref) return matches(value, schema.$defs[rule.$ref.split('/').at(-1)], schema);
  if (rule.type === 'object' && (!value || typeof value !== 'object' || Array.isArray(value))) return false;
  if (rule.type === 'array' && !Array.isArray(value)) return false;
  if (rule.type === 'number' && !Number.isFinite(value)) return false;
  if (rule.type === 'string' && typeof value !== 'string') return false;
  if (rule.enum && !rule.enum.includes(value)) return false;
  if ('const' in rule && rule.const !== value) return false;
  if ('exclusiveMinimum' in rule && value <= rule.exclusiveMinimum) return false;
  if (rule.pattern && !new RegExp(rule.pattern).test(value)) return false;
  if (rule.format === 'uri' && !URL.canParse(value)) return false;
  if (Array.isArray(value) && (value.length < (rule.minItems ?? 0) || value.length > (rule.maxItems ?? Infinity))) return false;
  if (rule.items && !value.every(item => matches(item, rule.items, schema))) return false;
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (rule.required?.some(key => !Object.hasOwn(value, key))) return false;
    const entries = Object.entries(value);
    if (entries.length < (rule.minProperties ?? 0)) return false;
    for (const [key, item] of entries) {
      const field = Object.hasOwn(rule.properties ?? {}, key) ? rule.properties[key] : rule.additionalProperties;
      if (field === false || (field && !matches(item, field, schema))) return false;
    }
  }
  if (rule.allOf?.some(part => !matches(value, part, schema))) return false;
  if (rule.anyOf && !rule.anyOf.some(part => matches(value, part, schema))) return false;
  if (rule.not && matches(value, rule.not, schema)) return false;
  if (rule.if) {
    const branch = matches(value, rule.if, schema) ? rule.then : rule.else;
    if (branch && !matches(value, branch, schema)) return false;
  }
  return true;
}

export function validCandidate(candidate, schema, id) {
  if (!matches(candidate, schema, schema) || candidate.id !== id) return false;
  const molecules = new Set(candidate.molekuele.map(item => item.id));
  const cells = new Set(candidate.zelltypen.map(item => item.id));
  const partners = new Set([...molecules, ...candidate.signalpartner.map(item => item.id)]);
  return candidate.zelltypen.every(cell => cell.molekuel_ids.every(key => molecules.has(key)))
    && candidate.organellen.every(organelle => organelle.zelltyp_ids.every(key => cells.has(key))
      && organelle.molekuel_ids.every(key => molecules.has(key)))
    && candidate.signalwege.every(path => path.schritte.every(step => partners.has(step.von) && partners.has(step.nach)))
    && candidate.kinetik.every(model => molecules.has(model.molekuel_id)
      && model.parameter.every(({ normalwert, bereich }) => bereich.min <= normalwert && normalwert <= bereich.max));
}

let registryRequest;
export function loadMol9Registry() {
  registryRequest ??= json('mol9/registry.json').then(entries =>
    new Map(entries.map(entry => [entry.uniprot_id, entry])));
  return registryRequest;
}

export function questionsFor(candidate, entry) {
  return candidate.lernprofil?.fragen ?? entry?.fragen;
}

export function loadVorarbeitQuestions(id) {
  return json(id.replace(/kandidat$/, 'fragen') + '.json');
}

// Diese Dialoge zeigen jeweils nur das gerade gewählte Modell.
const selectableModels = new Set([
  'ekkrine-schweissdruesen-gangzelle', 'thyreozyt', 'lunge-typ-ii-pneumozyt', 'niere', 'pankreas-betazelle',
]);

let schemaRequest;
let gewebebrueckeRequest;
const requests = new Map();
export async function loadCandidate(id) {
  const hauptpaket = hauptpakete.has(id);
  if (!hauptpaket && !vertiefungen.has(id)) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Unbekannter Molekularkandidat');
    gewebebrueckeRequest ??= json('../zelle-je-gewebe.json').then(bridge =>
      new Set(Object.values(bridge.zuordnung).map(item => item.paket)));
    if (!(await gewebebrueckeRequest).has(id)) throw new Error('Unbekannter Molekularkandidat');
  }
  const candidateID = id.endsWith('/kandidat') ? id.split('/').at(-2) : id.split('/').at(-1);
  if (!requests.has(id)) {
    schemaRequest ??= json('schema.json');
    requests.set(id, Promise.all([schemaRequest, json(id + '.json')]).then(([schema, candidate]) => {
      if (!validCandidate(candidate, schema, candidateID)) throw new Error('Datei entspricht nicht dem MOL1-Schema oder enthält ungültige Verweise');
      if (!hauptpaket) return candidate;
      const connection = verbindungsarten[candidateID];
      return {
        ...candidate,
        kinetik: candidate.kinetik.map((model, index) => {
          const label = modellformen[model.id];
          const context = connection && (index === 0 || selectableModels.has(candidateID))
            ? `${model.kontext} Verbindungsart ${connection[0]} · ${connection[1]}`
            : model.kontext;
          return { ...model, modelltyp: label ?? model.modelltyp, kontext: context };
        }),
      };
    }));
  }
  return requests.get(id);
}
