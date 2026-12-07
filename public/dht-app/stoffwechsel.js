const scenarios = {
  rest: 'Ruhe',
  meal: 'Mahlzeit',
  mixed: 'Gemischte Mahlzeit',
  hold: 'Atem anhalten',
  'exercise:leicht': 'Leichte Belastung',
  'exercise:mittel': 'Mittlere Belastung',
  'exercise:stark': 'Starke Belastung',
  fast: 'Nüchtern',
  nutrientFast: 'Nährstofffasten',
  drink: 'Trinken',
  drink1500: 'Trinkvariante',
  waterFast: 'Wasserfasten',
};
const measures = [
  ['Glukose', 'mg/dl', 1], ['Insulin', 'µU/ml', 1],
  ['Sauerstoffsättigung', '%', 1], ['Sauerstoff venös', '%', 1],
  ['CO₂ arteriell', 'mmHg', 1], ['pH arteriell', '', 3],
  ['Bikarbonat', 'mmol/l', 2], ['Laktat', 'mmol/l', 2],
  ['Glukagon', 'rel.', 3], ['Adrenalin', 'rel.', 3], ['Kortisol', 'rel.', 3],
  ['Triglyzeride', 'mg/dl', 1], ['Freie Fettsäuren', 'mmol/l', 3],
  ['Aminosäuren Σ', 'mmol/l', 3], ['Leberglykogen', 'g', 1],
  ['Körperwasser', 'l', 2], ['Natrium', 'mmol/l', 2], ['Kalium', 'mmol/l', 2],
  ['Osmolalität', 'mOsm/kg', 1], ['Harnmenge', 'ml/h', 1],
];
const number = digits => new Intl.NumberFormat('de-DE', {minimumFractionDigits: digits, maximumFractionDigits: digits});
const formats = new Map([1, 2, 3].map(digits => [digits, number(digits)]));

const section = document.querySelector('#stoffwechsel');
const scenario = section.querySelector('select');
const slider = section.querySelector('input');
const output = section.querySelector('output');
const message = section.querySelector('[role=status]');
const rows = section.querySelector('tbody');
let datasets;
let sequence;
let loading = false;
const cells = measures.map(([name, unit, digits]) => {
  const row = rows.insertRow();
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = name;
  row.append(header);
  return {cell: row.insertCell(), unit, digits};
});

function showSample() {
  const [seconds, ...values] = sequence[Number(slider.value)];
  output.value = Math.floor(seconds / 60) + ' min ' + (seconds % 60) + ' s';
  for (const [index, {cell, unit, digits}] of cells.entries()) {
    cell.textContent = formats.get(digits).format(values[index]) + (unit ? ' ' + unit : '');
  }
}

function showScenario() {
  sequence = datasets.get(scenario.value);
  slider.max = sequence.length - 1;
  slider.value = 0;
  showSample();
}

async function loadScenarios() {
  if (!section.open || datasets || loading) return;
  loading = true;
  try {
    const response = await fetch(new URL('./stoffwechsel-verlaeufe.json', import.meta.url));
    if (!response.ok) throw new Error('Modellverläufe fehlen');
    const data = await response.json();
    if (data.length !== Object.keys(scenarios).length || data.some(({kind, samples}) =>
      !Object.hasOwn(scenarios, kind) || !samples.length ||
      samples.some(sample => sample.length !== 21 || !sample.every(Number.isFinite)))) {
      throw new Error('Modellverläufe sind unvollständig');
    }
    datasets = new Map(data.map(({kind, samples}) => [kind, samples]));
    scenario.replaceChildren(...Object.entries(scenarios).map(([id, name]) => new Option(name, id)));
    scenario.disabled = slider.disabled = false;
    message.textContent = '';
    showScenario();
  } catch (error) {
    console.error(error);
    message.textContent = 'Modellverläufe konnten nicht geladen werden.';
  } finally {
    loading = false;
  }
}
section.addEventListener('toggle', loadScenarios);
loadScenarios();
scenario.addEventListener('change', showScenario);
slider.addEventListener('input', showSample);
