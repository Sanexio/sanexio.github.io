import { formatCalculated } from './physiologie-zahlen.js';
import { appendEinordnungQuellen } from './physiologie-einordnung-quellen.js';
import { calculate } from './native-rechenketten.js';
import { openMolecular } from './molekular/ansicht.js';
import { physiologyChart } from './physiologie-diagramm.js';
import { simulateAxon } from './molekulares-axonmodell.js';
import { sinne } from './molekular/ketten/sinne.js';
import { hormone } from './molekular/ketten/hormone.js';
import { bewegung } from './molekular/ketten/bewegung.js';
import { stoffwechsel } from './molekular/ketten/stoffwechsel.js';

// Die Formeln laufen als feste Funktionen. Die JSON-Dateien liefern die belegten
// Parameter und die Bezugsdaten, die auch in der Fachansicht erscheinen.
export const molekulareRechnungen = {
  ...sinne, ...hormone, ...bewegung, ...stoffwechsel,
  sauerstoffbindung: calculate.sauerstoffbindung,
  'saeure-basen': calculate['saeure-basen'],
  'glomerulaere-filtration': calculate['glomerulaere-filtration'],
  herzzeitvolumen: ({ edv, esv, hr }) => {
    const sv = edv - esv;
    return { sv, co: sv * hr / 1000 };
  },
  atemmechanik: ({ compliance, resistance, drivingPressure, inspiratoryTime }) => {
    const tau = compliance * resistance;
    const tidal = -1000 * compliance * drivingPressure * Math.expm1(-inspiratoryTime / tau);
    return { tau, tidal };
  },
  blutzuckerregelung: ({ insulin, insulinHalf, insulinHigh, fractionHigh, uptakeMax }) => {
    const portion = (insulin - insulinHalf) / (insulinHigh - insulinHalf);
    const fraction = 0.5 + (fractionHigh - 0.5) * portion;
    return { uptake: uptakeMax * fraction };
  },
  'verdauung-resorption': ({ protonActivity }) => ({ gastricPh: -Math.log10(protonActivity) }),
  wasserhaushalt: ({ serumOsm, ratio }) => ({ urineOsm: serumOsm * ratio }),
  'reflexe-motorik': simulateAxon,
  muskelmechanik: ({ length, peakLength, upSlope, downSlope, diameter, stress }) => {
    const slope = length < peakLength ? upSlope : downSlope;
    const fraction = 1 + slope * (length - peakLength);
    const area = Math.PI * (diameter / 2) ** 2;
    return { relative: 100 * fraction, force: fraction * stress * area };
  },
};

const number = new Intl.NumberFormat('de-DE', { maximumSignificantDigits: 6 });
const reading = (value, unit) => number.format(value) + (unit === '1' ? '' : ' ' + unit);
const kinds = {
  norm: 'Physiologischer Referenzbereich',
  studie: 'Studienbezug',
  modell: 'Modellparameter',
  abgeleitet: 'Abgeleiteter Bereich',
};

function element(tag, value) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}

function sourceLink(source) {
  const link = element('a', source.werk + ' · ' + source.fundstelle);
  link.dataset.hilfe = 'quelle';
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

export function mountMolekulareRechenkette(panel, model, openStructure) {
  const chain = model.molekularkette;
  if (!chain) return;
  const calculateChain = molekulareRechnungen[model.id];
  const values = Object.fromEntries(chain.messwerte.map(row => [row.id, row.beispiel]));
  const details = element('details');
  details.open = true;
  const summary = element('summary', chain.label);
  summary.dataset.hilfe = 'aufklappen';
  details.append(summary, element('p', chain.einordnung));
  appendEinordnungQuellen(details, chain.einordnung_quellen);

  const steps = element('ol');
  for (const step of chain.rechenweg) {
    const item = element('li', step.formel + ' · ');
    item.append(sourceLink(step.quelle));
    steps.append(item);
  }
  details.append(steps);

  const readings = new Map();
  const plot = element('div');
  for (const [label, rows] of [['Eingaben', chain.messwerte], ['Ergebnisse', chain.ergebnisse]]) {
    const list = element('dl');
    list.className = 'physio-measures';
    for (const row of rows) {
      const { id, einheit, bereich } = row;
      const value = element(label === 'Ergebnisse' ? 'output' : 'span');
      readings.set(id, value);
      const format = label === 'Ergebnisse'
        ? point => formatCalculated(point, chain, id) : point => number.format(point);
      const min = format(bereich.min);
      const span = (bereich.max === bereich.min ? min : min + '–' + format(bereich.max))
        + (einheit === '1' ? '' : ' ' + einheit);
      const term = element('dt', row.label);
      const description = element('dd');
      description.append(value, element('br'), kinds[bereich.art] + ' · ' + span
        + ' · ' + bereich.bezug + ' · ', sourceLink(row.quelle));
      if (chain.regler === id) {
        const input = element('input');
        input.dataset.hilfe = 'rechnung-wert';
        input.type = 'range';
        input.setAttribute('aria-label', row.label);
        Object.assign(input, { min: bereich.min, max: bereich.max, value: values[id], step: 'any' });
        input.addEventListener('input', () => {
          values[id] = input.valueAsNumber;
          update();
        });
        description.prepend(input, element('br'));
      }
      list.append(term, description);
    }
    details.append(element('h4', label), list);
  }
  if (chain.zeitkurve) details.append(plot);

  const links = element('ul');
  for (const cell of chain.zellbezug) {
    const item = element('li');
    const button = element('button', cell.label + ' · ' + cell.molekuele.join(', '));
    button.dataset.hilfe = 'molekular-zelle';
    button.type = 'button';
    button.addEventListener('click', () => openMolecular(button, cell.paket, cell.zelltyp, 'Moleküle'));
    item.append(button, ' · ' + cell.rolle);
    links.append(item);
  }
  for (const structure of chain.strukturverweise) {
    const item = element('li');
    const button = element('button', structure.label + ' · ' + structure.ta2);
    button.dataset.hilfe = 'struktur-3d';
    button.type = 'button';
    button.addEventListener('click', () => openStructure([structure.ziel]));
    item.append(button);
    links.append(item);
  }
  details.append(element('h4', 'Zellprofile und Atlas'), links);

  function update() {
    const computed = calculateChain(values);
    for (const row of chain.messwerte) readings.get(row.id).textContent = reading(values[row.id], row.einheit);
    for (const row of chain.ergebnisse) {
      const value = computed[row.id];
      const outside = row.bereich.art === 'norm' && (value < row.bereich.min || value > row.bereich.max);
      const output = readings.get(row.id);
      output.dataset.physioCalculated = '';
      output.textContent = formatCalculated(value, chain, row.id) + (row.einheit === '1' ? '' : ' ' + row.einheit)
        + (outside ? ' · außerhalb des Referenzintervalls' : '');
    }
    if (chain.zeitkurve) {
      const { voltage, step } = computed.zeitkurve;
      const { einheitX, einheitY, labelX, labelY } = chain.zeitkurve;
      const { figure, draw } = physiologyChart(element, {
        x: { min: 0, max: values.duration, label: labelX + ' (' + einheitX + ')' },
        y: { min: Math.min(...voltage), max: Math.max(...voltage), label: labelY + ' (' + einheitY + ')' },
        curves: [{ value: time => voltage[Math.min(voltage.length - 1, Math.round(time / step))] }],
      });
      plot.replaceChildren(figure);
      draw();
    }
  }

  update();
  panel.append(details);
}
