import { femaleLabel } from './female-policy.js';

const byId = {
  'female:node:951':
    'Der Thymus reift T-Zellen und gehört zum Immunsystem. In Kindheit und Jugend ist er besonders ausgeprägt; Hassall-Körperchen finden sich im Mark der Thymuslappen.',
  'female:node:952':
    'Der Thymus reift T-Zellen und gehört zum Immunsystem. In Kindheit und Jugend ist er besonders ausgeprägt; Hassall-Körperchen finden sich im Mark der Thymuslappen.',
};

const byTa2 = {
  'TA2:5153':
    'Der Thymus reift T-Zellen und gehört zum Immunsystem. In Kindheit und Jugend ist er besonders ausgeprägt.',
  'TA2:5152:M': 'Der Thymus reift T-Zellen und gehört zum Immunsystem.',
};

const bySystem = {
  VH_F_lymphatic_system:
    'Lymphatisches Gewebe unterstützt die Immunabwehr und den Transport von Flüssigkeit im Körper.',
  VH_F_nervous_system:
    'Nervengewebe leitet Signale und koordiniert Bewegung, Empfindung und Steuerung der Organe.',
  VH_F_cardiovascular_system:
    'Herz und Gefäße transportieren Blut und versorgen den Körper mit Sauerstoff und Nährstoffen.',
  VH_F_respiratory_system: 'Atemwege und Lunge nehmen Sauerstoff auf und geben Kohlendioxid ab.',
  VH_F_digestive_system: 'Verdauungsorgane zerlegen Nahrung und nehmen Nährstoffe auf.',
  VH_F_urinary_system: 'Harnorgane filtern Stoffwechselprodukte und regulieren den Wasserhaushalt.',
  VH_F_reproductive_system: 'Fortpflanzungsorgane dienen der Zeugung und hormonellen Steuerung.',
  VH_F_muscular_system: 'Muskeln erzeugen Bewegung und halten die Körperhaltung.',
  VH_F_skeletal_system: 'Knochen tragen, schützen und ermöglichen als Hebel Bewegungen.',
};

export function femaleLearnerParagraph(entry) {
  if (!entry) return '';
  if (byId[entry.id]) return byId[entry.id];
  if (entry.ta2_id && byTa2[entry.ta2_id]) return byTa2[entry.ta2_id];
  if (entry.system && bySystem[entry.system]) {
    return `${bySystem[entry.system]} Wählen Sie bei Bedarf „Histologie“ oder „Hineinzoomen“, um Gewebe zu sehen.`;
  }
  return 'Diese anatomische Struktur ist in der weiblichen Glasfigur dargestellt. Nutzen Sie Zoom und Histologie für weiterführende Einblicke.';
}

export function femaleSourceProvenance(entry) {
  if (!entry) return '';
  const parts = [
    entry.mesh && `Mesh: ${entry.mesh}`,
    entry.ta2_id && `TA2: ${entry.ta2_id}`,
    entry.quality && `Qualität: ${entry.quality}`,
    entry.mapping_scope && `Geltungsbereich: ${entry.mapping_scope}`,
    entry.source_label && `Quellbezeichnung: ${entry.source_label}`,
    entry.reason,
    entry.license && `Lizenz: ${entry.license}`,
    entry.attribution?.length && `Attribution: ${entry.attribution.join('; ')}`,
  ].filter(Boolean);
  return parts.join(' · ');
}

/** Learner-facing organ panel: name, Latin, Fachtext; technical data only in details. */
export function fillFemaleOrganDetail(detail, entry, { groupReason = null } = {}) {
  detail.replaceChildren();
  const title = document.createElement('strong');
  const latin = document.createElement('small');
  const text = document.createElement('p');
  text.className = 'female-organ-learner';
  title.textContent = femaleLabel(entry);
  latin.textContent = Array.isArray(entry.names?.la) ? entry.names.la.join(', ') : entry.names?.la || '';
  text.textContent = groupReason ? groupReason : femaleLearnerParagraph(entry);
  detail.append(title, latin, text);
  const provenance = document.createElement('details');
  provenance.className = 'female-organ-source';
  const summary = document.createElement('summary');
  summary.textContent = 'Quelle und Grenzen';
  const small = document.createElement('small');
  small.textContent = femaleSourceProvenance(entry);
  provenance.append(summary, small);
  detail.append(provenance);
}