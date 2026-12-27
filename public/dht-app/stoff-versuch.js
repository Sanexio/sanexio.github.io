import parameters from './stoffmodell/stoffmodell.json' with { type: 'json' };
import carrier from './stoffmodell/traeger.json' with { type: 'json' };

const measures = [
  ['heart', 'Puls (geregelt)', '/min', 1], ['resp', 'Atemfrequenz (geregelt)', '/min', 1],
  ['ventilation', 'Atemminutenvolumen', 'l/min', 2], ['map', 'Mittlerer Blutdruck', 'mmHg', 1],
  ['temperature', 'Körpertemperatur', '°C', 2], ['temperatureSetpoint', 'Temperatursollwert', '°C', 1],
  ['glucose', 'Glukose', 'mg/dl', 1], ['insulin', 'Insulin', 'µU/ml', 1],
  ['sa', 'Sauerstoff arteriell', '%', 1], ['sv', 'Sauerstoff venös', '%', 1],
  ['co2', 'CO₂ arteriell', 'mmHg', 1], ['ph', 'pH arteriell', '', 3],
  ['bicarbonate', 'Bikarbonat', 'mmol/l', 2], ['lactate', 'Laktat', 'mmol/l', 2],
  ['glucagon', 'Glukagon', 'rel.', 3], ['adrenaline', 'Adrenalin', 'rel.', 3],
  ['cortisol', 'Kortisol', 'rel.', 3], ['triglycerides', 'Triglyzeride', 'mg/dl', 1],
  ['freeFattyAcids', 'Freie Fettsäuren', 'mmol/l', 3],
  ['aminoAcids', 'Aminosäuren Σ', 'mmol/l', 3], ['liverGlycogen', 'Leberglykogen', 'g', 1],
  ['water', 'Körperwasser', 'l', 2], ['sodium', 'Natrium', 'mmol/l', 2],
  ['potassium', 'Kalium', 'mmol/l', 2], ['osmolality', 'Osmolalität', 'mOsm/kg', 1],
  ['urine', 'Harnrate', 'ml/h', 1],
];
const formats = new Map([1, 2, 3].map(digits => [
  digits,
  new Intl.NumberFormat('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits }),
]));

const form = document.getElementById('stoff-versuch-form');
const controls = document.getElementById('stoff-versuch-eingaben');
const pulse = document.getElementById('stoff-puls');
const respiration = document.getElementById('stoff-atmung');
const step = document.getElementById('stoff-schritt');
const eventChoice = document.getElementById('stoff-ereignis');
const trigger = document.getElementById('stoff-ereignis-start');
const advance = document.getElementById('stoff-weiter');
const reset = document.getElementById('stoff-reset');
const time = document.getElementById('stoff-zeit');
const status = document.getElementById('stoff-versuch-status');
const rows = document.getElementById('stoff-versuch-werte');
const vitalOutputs = {
  map: document.getElementById('vital-map'),
  temperature: document.getElementById('vital-temperatur'),
  sa: document.getElementById('vital-sa'),
};
const cells = measures.map(([key, name, unit, digits]) => {
  const row = rows.insertRow();
  row.dataset.measure = key;
  const heading = document.createElement('th');
  heading.scope = 'row';
  heading.textContent = name;
  row.append(heading);
  const cell = row.insertCell();
  cell.textContent = '–';
  return { key, unit, format: formats.get(digits), cell, vital: vitalOutputs[key] };
});

function show(values) {
  time.value = Math.floor(values.time / 60) + ' min ' + (values.time % 60) + ' s';
  for (const { key, unit, format, cell, vital } of cells) {
    const reading = format.format(values[key]) + (unit ? ' ' + unit : '');
    cell.textContent = reading;
    if (vital) vital.textContent = reading;
  }
}

const worker = new Worker(new URL('./stoffmodell/stoff-worker.js', import.meta.url), { type: 'module' });
let confirmation = '';

function send(message, nextStatus = '') {
  controls.disabled = true;
  confirmation = nextStatus;
  status.textContent = 'Modell rechnet …';
  worker.postMessage(message);
}

worker.addEventListener('message', ({ data }) => {
  controls.disabled = false;
  if (data.error || !data.values || !cells.every(({ key }) => Number.isFinite(data.values[key]))) {
    trigger.disabled = advance.disabled = true;
    status.textContent = 'Dieser Modellzustand konnte nicht berechnet werden. Bitte setzen Sie den Versuch zurück.';
    return;
  }
  show(data.values);
  trigger.disabled = advance.disabled = false;
  status.textContent = confirmation;
});
worker.addEventListener('error', () => {
  controls.disabled = true;
  status.textContent = 'Der lokale Rechenkern konnte nicht geladen werden.';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (controls.disabled || advance.disabled || !form.reportValidity()) return;
  worker.postMessage({ type: 'input', value: { heart: pulse.valueAsNumber, resp: respiration.valueAsNumber } });
  send({ type: 'advance', seconds: step.valueAsNumber });
});
trigger.addEventListener('click', () => {
  if (controls.disabled || trigger.disabled) return;
  const label = eventChoice.selectedOptions[0].textContent;
  send({ type: 'event', kind: eventChoice.value }, label + ' ausgelöst bei ' + time.value + '.');
});
reset.addEventListener('click', () => {
  if (controls.disabled) return;
  form.reset();
  send({ type: 'reset' }, 'Versuch zurückgesetzt.');
});
send({ type: 'init', cfg: parameters, carrier: carrier.reference, spec: carrier });
