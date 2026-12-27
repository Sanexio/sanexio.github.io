import { physiologyResponses } from './physiologie-regelkreise.js';
import { calculate, fachansichten, rechenketten } from './native-rechenketten.js';
import { molekulareRechnungen } from './molekulare-rechenketten.js';
import { mountPhysiologyTopic } from './physiologie-fachansicht.js';
import { molekulareFachmodelle } from './molekular/physiologie-rechenketten.js';

const darmmikrobiom = 'darmmikrobiom-fettsaeuren';
molekulareRechnungen[darmmikrobiom] = calculate[darmmikrobiom];
fachansichten.set(darmmikrobiom, mountPhysiologyTopic);

const gerinnung = 'blutgerinnung-fibrinolyse';
molekulareRechnungen[gerinnung] = calculate[gerinnung];
// Die vorhandenen Laborwerte und Regelkreise bleiben in der Gerinnungskarte sichtbar.
fachansichten.set(gerinnung, (panel, model) =>
  mountPhysiologyTopic(panel, { ...model, ...model.fachwerte }));

const erythropoese = 'erythropoese';
molekulareRechnungen[erythropoese] = calculate[erythropoese];
fachansichten.set(erythropoese, mountPhysiologyTopic);

const gallensekretion = 'gallensekretion';
molekulareRechnungen[gallensekretion] = calculate[gallensekretion];
fachansichten.set(gallensekretion, mountPhysiologyTopic);

const immunantwort = 'immunantwort';
molekulareRechnungen[immunantwort] = calculate[immunantwort];
fachansichten.set(immunantwort, mountPhysiologyTopic);

const hautUvVitaminD = 'haut-uv-vitamin-d';
molekulareRechnungen[hautUvVitaminD] = calculate[hautUvVitaminD];
fachansichten.set(hautUvVitaminD, mountPhysiologyTopic);

const kalziumPhosphat = 'kalzium-phosphat';
molekulareRechnungen[kalziumPhosphat] = calculate['kalzium-phosphat-einheiten'];

// Die Gefäßkarten bleiben in der Gefäßansicht. Dort werden die Ketten ergänzt.
const gefaesskarten = ['gefaessfluss', 'pulswelle'];

// Feste Karten laden als Rechenketten. Die Registrierung der Molekularrechnungen
// bleibt beim Molekularmodul, das für diese Karten keine Menüoption mehr erzeugt.
const festeMolekularkarten = [
  ...gefaesskarten,
  'zyklus',
  'proximaler-glukosetransport',
  'renale-glukosebilanz',
  'sammelrohr-vasopressin',
  'ventrikulaere-erregung',
  'ventrikulaerer-kalziumtransport',
];
for (const id of festeMolekularkarten) {
  molekulareFachmodelle[id].menue = null;
  if (gefaesskarten.includes(id)) continue;
  rechenketten.push(id);
  fachansichten.set(id, mountPhysiologyTopic);
}

export const referenzwertThemen = {
  'bindegewebe-faszien': 'Bindegewebe, Sehnen und Faszien',
  endokrin: 'Endokrine Organe',
  'fortpflanzung-maennlich': 'Männliche Fortpflanzung',
  haut: 'Haut und Hautanhangsgebilde',
  'leber-galle-pankreas': 'Leber, Galle und exokrines Pankreas',
  skelett: 'Skelett und Knochenumbau',
  skelettmuskulatur: 'Skelettmuskulatur',
  verdauung: 'Verdauungstrakt',
};
for (const id of Object.keys(referenzwertThemen)) {
  rechenketten.push(id);
  fachansichten.set(id, mountPhysiologyTopic);
}

export const fachthemen = {
  "wachstumshormon": "Wachstumshormon und IGF-1",
  "hunger-saettigung": "Hunger und Sättigung",
  "vegetatives-nervensystem": "Vegetatives Nervensystem",
  "auge-mittelohr": "Akkommodation, Pupillenreflex und Mittelohr",
  "eisenhaushalt": "Eisenhaushalt",
  glukagon: 'Glukagon und Gegenregulation',
  befruchtung: 'Befruchtung und frühe Schwangerschaft',
  'verdauung-fett-eiweiss': 'Magensäure, Pankreas sowie Fett- und Eiweißverdauung',
  leberstoffwechsel: 'Leberstoffwechsel zwischen Mahlzeit und Fasten',
  'erworbene-immunantwort': 'Erworbene Immunantwort und Komplement',
  'henle-gegenstrom': 'Henle-Schleife und Gegenstromprinzip',
  atemregelung: 'Atemregelung durch Chemorezeptoren',
  raas: 'Renin-Angiotensin-Aldosteron-System',
  baroreflex: 'Blutdruckregelung durch den Barorezeptorreflex',
  beruehrung: 'Berührung und sensomotorische Greifregelung',
  geburt: 'Geburt und Wehenregelung',
  gehirn: 'Gehirn und Nervensystem',
  gleichgewicht: 'Gleichgewicht und Blickstabilisierung',
  'hautbarriere-wundheilung': 'Hautbarriere und Bindegewebsreparatur',
  hoeren: 'Hören',
  knochenumbau: 'Knochenumbau und Lastanpassung',
  laktation: 'Laktation',
  lymphatisch: 'Lymphatische Organe und Immunsystem',
  miktion: 'Harnspeicherung und Miktion',
  nebennierenachse: 'Nebennierenachse',
  'reflexe-motorik': 'Reflexe und Motorik',
  'riechen-schmecken': 'Riechen und Schmecken',
  schilddruesenachse: 'Schilddrüsenachse',
  'schlaf-wach-regulation': 'Schlaf-Wach-Regulation',
  schmerzleitung: 'Schmerzleitung',
  sehen: 'Sehen',
  skelettmuskelkontraktion: 'Skelettmuskelkontraktion',
  spermatogenese: 'Männliche Keimzellbildung',
  'verdauung-resorption': 'Verdauung und Resorption',
  "muskelmechanik": "Muskelmechanik und Kraftkurven",
  "muskel-energie": "Energiebereitstellung im Muskel",
  "muskelfasertypen": "Muskelfasertypen und Ermüdung",
  "gelenkmechanik-knie": "Gelenkmechanik und Kniebelastung",
  "knochenfestigkeit": "Knochenfestigkeit und Belastungsrichtung",
  "propriozeption": "Propriozeption und Dehnungsreflex",
  "hautbarriere-wasserverlust": "Hautbarriere und transepidermaler Wasserverlust",
  "haut-thermoregulation": "Hautdurchblutung, Schweiß und Verdunstungskühlung",
  "haut-mechanorezeptoren": "Hautsensorik und Adaptation der Mechanorezeptoren",
  "darmmotilitaet": "Darmmotilität und migratorischer Motorkomplex",
  "naehrstoffresorption": "Resorption von Kohlenhydraten, Proteinen und Fetten",
};

const spezialmodelle = {
  pulswelle: ['puls'],
  circulation: ['puls'],
  gefaessfluss: ['puls', 'gefaessfluss'],
  zyklus: ['zyklus'],
};

export function physiologieModi() {
  return [...new Set([...Object.keys(spezialmodelle), ...rechenketten, ...Object.keys(fachthemen)])];
}

export async function loadPhysiologyBase(load) {
  const [data, vital, cardiac, motion, urinary] = await Promise.all([
    load('./physiologie-daten.json'), load('./vitalkopplung.json'), load('./vitalherzphasen.json'),
    load('./organbewegung.json'), load('./harnwege.json'),
  ]);
  if (cardiac.rates.length !== 191) throw new Error('Unvollständige Herzphasen');
  return { ...data, vital, cardiacRates: cardiac.rates, motion, urinary };
}

export async function loadPhysiologyModels(mode, load) {
  const rechenmodus = rechenketten.includes(mode) || gefaesskarten.includes(mode);
  const fachmodus = Object.hasOwn(fachthemen, mode);
  const spezial = Object.hasOwn(spezialmodelle, mode) ? spezialmodelle[mode] : [];
  const ids = spezial.length ? spezial : (rechenmodus || fachmodus ? [mode] : []);
  const modelle = await Promise.all(ids.map(async id => {
    let directory = './physiologie-';
    if (Object.hasOwn(physiologyResponses, id)) directory = './rechenmodelle/';
    if (Object.hasOwn(referenzwertThemen, id)) directory = './referenzwerte/';
    const model = await load(directory + id + '.json');
    if (Object.hasOwn(referenzwertThemen, id)) {
      model.strukturverweise = Object.fromEntries(
        [...model.messwerte, ...model.regelkreise].map(row => [row.label, row.struktur_ids]),
      );
    }
    if (model.id !== (id === 'puls' ? 'pulswelle' : id)) {
      throw new Error('Physiologie-Datensatz passt nicht zum Modus ' + mode);
    }
    return model;
  }));
  const [first, flow] = modelle;
  let ablaufdaten;
  if (first && Object.hasOwn(first, 'animationsdatei')) {
    const datei = first.animationsdatei;
    if (typeof datei !== 'string' || !/^[a-z_]+\.json$/.test(datei)) {
      throw new Error('Ungültiger Animationspfad für ' + mode);
    }
    const animation = await load('./animationen/' + datei);
    const ablauf = animation.ablaeufe?.[mode];
    if (!first.organsysteme.includes(animation.organsystem) || !ablauf) {
      throw new Error('Animationsdatensatz passt nicht zum Modus ' + mode);
    }
    ablaufdaten = { datei, organsystem: animation.organsystem, ablauf };
  }
  return {
    // Bei mehreren geladenen Dateien traegt die Kette den Datensatz, dessen ID
    // zum Modus passt - fuer gefaessfluss sonst faelschlich das Puls-Modell.
    rechenkette: rechenmodus ? (modelle.find(m => m.id === mode) ?? first) : null,
    fachmodell: fachmodus ? first : null,
    phys1: mode === 'zyklus' ? { cycle: first } : spezial.length ? { pulse: first, flow } : undefined,
    modelle,
    ablaufdaten,
  };
}
