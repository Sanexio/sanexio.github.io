import model from './stoffmodell.json' with { type: 'json' };

const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });

export function stoffHerkunft(data = model) {
  const { sources, parameters, reflexEvidence } = data;
  const comparisons = reflexEvidence.animal.map(row => {
    const { thresholdMmHg, cornerHz, slopeDbPerOctave } = row;
    const pair = values => values.map(value => number.format(value)).join(' ± ');
    const detail = thresholdMmHg
      ? `Zentral bei Hyperoxie ${pair(thresholdMmHg.centralHyperoxic)} mmHg, peripher bei Hypoxie ${pair(thresholdMmHg.peripheralHypoxic)} mmHg (SD).`
      : `Neural ${pair(cornerHz.neural)} Hz und ${number.format(slopeDbPerOctave.neural)} dB/Oktave, peripher ${pair(cornerHz.peripheral)} Hz und ${number.format(slopeDbPerOctave.peripheral)} dB/Oktave.`;
    return {
      label: row.label,
      species: row.species,
      source: sources[row.source],
      detail: `${row.condition}. ${detail}`,
      scope: row.verwendung,
    };
  });

  // Historische Studien aus den im Modell verwendeten Quellenbeziehungen ableiten.
  const usedSources = new Set(Object.values(parameters).flatMap(row => row.sources));
  const historyIds = new Set([...usedSources].flatMap(id => sources[id]?.historicalAnimalSources ?? []));
  const history = [...historyIds].map(id => ({
    label: sources[id].label,
    species: sources[id].species,
    source: sources[id],
    detail: sources[id].locator,
    scope: 'Historischer Ursprung der Gleichungen. Die Rechenwerte sind DHT-Modellwahlen.',
  }));

  const materialValues = Object.entries(parameters)
    .filter(([, row]) => row.classification === 'Quellenwert')
    .flatMap(([key, row]) => row.sources.filter(id => sources[id]?.showProvenance).map(id => ({
      label: row.label ?? key,
      species: sources[id].species,
      source: sources[id],
      detail: number.format(row.value) + ' ' + row.unit,
      scope: row.derivation,
    })));

  const entries = [...comparisons, ...history, ...materialValues];
  for (const { label, species, source } of entries) {
    if (!species?.trim() || !source?.url || !/\b(?:19|20)\d{2}\b/.test(source?.work)
        || !source.humanComparison?.finding || !source.humanComparison.url
        || !/\b(?:19|20)\d{2}\b/.test(source.humanComparison.work)) {
      throw new Error(`${label}: Art, Quelle, Jahr oder Humanvergleich fehlt`);
    }
  }
  return entries;
}

export function mountStoffHerkunft(form) {
  const section = document.createElement('section');
  section.id = 'stoff-herkunft';
  const heading = document.createElement('h3');
  heading.textContent = 'Tierdaten und Herkunft der Modellwerte';
  const list = document.createElement('ul');
  for (const { label, species, source, detail, scope } of stoffHerkunft()) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = `${label} · ${species} · `;
    const citation = document.createElement('a');
    citation.href = source.url;
    citation.textContent = source.work;
    const human = document.createElement('a');
    human.href = source.humanComparison.url;
    human.textContent = source.humanComparison.work;
    item.append(title, citation, `. ${detail} ${scope} Humanbefund · `, human,
      `. ${source.humanComparison.finding}`);
    list.append(item);
  }
  const heat = model.reflexEvidence.heat;
  const heatHeading = document.createElement('h3');
  heatHeading.textContent = 'Offene Wärmebilanz';
  const heatNote = document.createElement('p');
  heatNote.textContent = heat.derivation;
  const heatSources = document.createElement('ul');
  heatSources.id = 'stoff-waermequellen';
  for (const id of heat.sources) {
    const source = model.sources[id];
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = source.url;
    link.textContent = source.work;
    item.append(link);
    heatSources.append(item);
  }
  section.append(heading, list, heatHeading, heatNote, heatSources);
  form.before(section);
}
