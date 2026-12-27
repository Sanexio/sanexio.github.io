const number = new Intl.NumberFormat('de-DE');
const NS = 'http://www.w3.org/2000/svg';

async function read(file) {
  const response = await fetch(new URL(file, import.meta.url));
  if (!response.ok) throw new Error('Demodatei nicht erreichbar');
  return response.json();
}

function chart(container, rows) {
  container.replaceChildren();
  if (!rows.length) return;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 300 100');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Verlauf der synthetischen Messwerte');
  const values = rows.map(row => row.wert);
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const ages = rows.map(row => row.zeit.tageVorHeute);
  const oldest = Math.max(...ages);
  const period = oldest - Math.min(...ages) || 1;
  // Wie im früheren Dashboard, ergänzt um die tatsächlichen Zeitabstände.
  const points = rows.map((row, i) => [
    12 + (oldest - ages[i]) / period * 276,
    85 - (row.wert - low) / span * 65,
  ]);
  const line = document.createElementNS(NS, 'polyline');
  line.setAttribute('points', points.map(point => point.join(',')).join(' '));
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', '#167a79');
  line.setAttribute('stroke-width', '3');
  svg.append(line);
  for (const [x, y] of points) {
    const point = document.createElementNS(NS, 'circle');
    point.setAttribute('cx', x);
    point.setAttribute('cy', y);
    point.setAttribute('r', 4);
    point.setAttribute('fill', '#167a79');
    svg.append(point);
  }
  const table = document.createElement('table');
  table.createCaption().textContent = rows[0].bezeichnung + ' · Beispielwerte';
  const header = table.createTHead().insertRow();
  for (const label of ['Zeitpunkt', 'Messwert']) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const cells = body.insertRow();
    cells.insertCell().textContent = 'Vor ' + row.zeit.tageVorHeute + ' Tagen';
    cells.insertCell().textContent = number.format(row.wert) + ' ' + row.einheit;
  }
  container.append(svg, table);
}

export function mountStudy(onOrgan) {
  const find = id => document.getElementById(id);
  const load = find('studie-laden');
  const panel = find('studien-dashboard');
  const status = find('studie-status');
  const organs = find('studien-organ');
  const organStatus = find('studien-organstatus');
  const series = find('studien-reihe');
  const locations = find('studien-anamnese');
  let study;
  let generation = 0;

  async function renderOrgan(updateFigure) {
    const render = ++generation;
    const id = organs.value;
    const groups = study.series.filter(rows => id === 'all' || rows[0].organe.includes(id));
    series.replaceChildren(...groups.map(rows => new Option(rows[0].bezeichnung, rows[0].loinc.code)));
    chart(find('studien-verlauf'), groups[0] || []);
    organStatus.textContent = groups.length + ' Messreihen mit synthetischen Werten.';
    if (updateFigure) {
      const shown = await onOrgan(id, study.names.get(id));
      if (render === generation && id !== 'all') {
        organStatus.textContent += shown ? ' In der Figur markiert.' : ' In dieser Figur ohne eindeutiges Netz.';
      }
    }
  }

  function renderLocation() {
    const row = study.locations.find(item => item.id === locations.value);
    const list = find('studien-beschwerde');
    list.replaceChildren();
    if (!row) return;
    for (const [key, value] of [
      ['Ort', row.bezeichnung],
      ['Dokumentiert', 'Vor ' + row.zeit.tageVorHeute + ' Tagen'],
      ['Quelle', row.quelle.bezeichnung],
    ]) {
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = key;
      detail.textContent = value;
      list.append(term, detail);
    }
  }

  organs.addEventListener('change', () => renderOrgan(true));
  series.addEventListener('change', () => {
    chart(find('studien-verlauf'), study.series.find(rows => rows[0].loinc.code === series.value) || []);
  });
  locations.addEventListener('change', renderLocation);
  async function loadStudy() {
    load.disabled = true;
    try {
      const [fixture, names] = await Promise.all([read('messreihen.json'), read('organ-bezeichnungen.json')]);
      if (fixture.synthetisch !== true || fixture.datensaetze.some(row => row.quelle.format !== 'synthetisch')) {
        throw new Error('Ungültige Demoquelle');
      }
      const groups = new Map();
      const sites = [];
      for (const row of fixture.datensaetze) {
        if (row.art === 'schmerzort') sites.push(row);
        if (row.art !== 'messwert') continue;
        const key = row.loinc.code;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      study = {
        names: new Map(names.map(row => [row.id, row.bezeichnung])),
        series: [...groups.values()].map(rows => rows.sort((a, b) => b.zeit.tageVorHeute - a.zeit.tageVorHeute)),
        locations: sites,
      };
      const ids = [...new Set(study.series.flatMap(rows => rows[0].organe))];
      organs.replaceChildren(new Option('Alle Messreihen', 'all'), ...ids.map(id => new Option(study.names.get(id), id)));
      locations.replaceChildren(...sites.map(row => new Option(row.bezeichnung, row.id)));
      await renderOrgan(false);
      renderLocation();
      panel.hidden = false;
      load.setAttribute('aria-expanded', 'true');
      load.hidden = true;
      status.textContent = fixture.datensaetze.length + ' synthetische Datensätze geladen';
    } catch (error) {
      status.textContent = 'Demodaten konnten nicht geladen werden. ' + error.message;
      load.disabled = false;
    }
  }
  load.addEventListener('click', loadStudy);
  void loadStudy();

  return {
    selectOrgan(label) {
      if (!study) return;
      const option = [...organs.options].find(item => item.textContent === label);
      if (!option) return;
      organs.value = option.value;
      renderOrgan(false);
    },
  };
}
