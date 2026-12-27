import { physiologyResponses } from './physiologie-regelkreise.js';
import { formatCalculated } from './physiologie-zahlen.js';
import { appendEinordnungQuellen } from './physiologie-einordnung-quellen.js';
import { homoeostaseBerechnen } from './native-homoeostase.js';
import { physiologyChart } from './physiologie-diagramm.js';
import { restMap } from './physiologie-ruhewerte.js';
import { bohrP50, mol10Calculations, mol11Calculations, mol13Calculations, renderRegelkreis } from './molekular/kinetik.js';

export const rechenketten = [
  'sauerstoffbindung', 'glomerulaere-filtration', 'saeure-basen',
  'herzzeitvolumen', 'blutzuckerregelung', 'blutgerinnung-fibrinolyse',
  'erythropoese',
  'gallensekretion',
  'immunantwort',
  'haut-uv-vitamin-d',
  'darmmikrobiom-fettsaeuren',
  ...Object.keys(homoeostaseBerechnen),
  ...Object.keys(physiologyResponses),
];

const threshold = (glucose, limit) =>
  mol13Calculations['keratin-ortskurve']({ z: -glucose, grenze: -limit });

export const calculate = {
  ...homoeostaseBerechnen,
  ...physiologyResponses,
  'darmmikrobiom-fettsaeuren': ({ propionate, ec50, background, plateau }) => ({
    gtpBinding: background + (plateau - background) * propionate / (ec50 + propionate),
  }),
  'haut-uv-vitamin-d': ({ hours, halfTime, equilibriumD3 }) => ({
    formedD3: equilibriumD3 * (1 - 2 ** (-hours / halfTime)),
  }),
  'immunantwort': ({ freeIl6, kd, capacity }) => ({
    boundIl6: capacity * freeIl6 / (kd + freeIl6),
  }),
  'gallensekretion': ({ taurocholate, km, vmax }) => ({
    taurocholateFlux: vmax * taurocholate / (km + taurocholate),
  }),
  'kalzium-phosphat-einheiten': ({ externalCalcium, ec50, hill }) => ({
    caSignal: 100 / (1 + (ec50 / externalCalcium) ** hill),
  }),
  erythropoese: ({ epoSerum, serumIron, tibc }) => ({
    epoIU: epoSerum,
    saturation: 100 * serumIron / tibc,
  }),
  herzzeitvolumen: ({ edv, esv, hr, map = restMap }) => {
    const effectiveEsv = esv + 0.25 * (map - restMap);
    const sv = edv - effectiveEsv;
    return { effectiveEsv, sv, co: hr * sv / 1000 };
  },
  blutzuckerregelung: ({ glucose, insulinThreshold, glucagonThreshold,
    adrenalineThreshold, growthHormoneThreshold, cortisolThreshold }) => ({
    insulin: threshold(glucose, insulinThreshold),
    glucagon: threshold(glucose, glucagonThreshold),
    adrenaline: threshold(glucose, adrenalineThreshold),
    growthHormone: threshold(glucose, growthHormoneThreshold),
    cortisol: threshold(glucose, cortisolThreshold),
    insulinSecretion: mol11Calculations['glukose-insulin-sigmoide']({ G: glucose / 18, G50: 7.9, n: 3.2 }),
  }),
  sauerstoffbindung: values => ({
    midpoint: bohrP50(values),
    saturation: 100 * mol10Calculations['hb-hill'](values),
  }),
  'blutgerinnung-fibrinolyse': ({ fibrinogen, plasminogen, kmFibrin, kcatFibrin, kmSolution, kcatSolution }) => ({
    fibrinogenGL: fibrinogen / 100,
    turnoverFibrin: kcatFibrin * plasminogen / (kmFibrin + plasminogen),
    turnoverSolution: kcatSolution * plasminogen / (kmSolution + plasminogen),
  }),
  'glomerulaere-filtration': ({ capillary, bowman, oncotic, kf }) => {
    const pressure = capillary - bowman - oncotic;
    return { pressure, flow: kf * pressure };
  },
  'proximaler-glukosetransport': ({ glucose, half, maximum }) => ({
    current: maximum * glucose / (half + glucose),
  }),
  'renale-glukosebilanz': ({ glucose, filtration, capacity }) => {
    const filtered = filtration * glucose / 100;
    const reabsorbed = Math.min(filtered, capacity);
    return { filtered, reabsorbed, excreted: filtered - reabsorbed, idealThreshold: 100 * capacity / filtration };
  },
  'sammelrohr-vasopressin': ({ before, after, aqpBefore, aqpAfter }) => ({
    osmChange: after - before,
    aqpFold: aqpAfter / aqpBefore,
    relativeWater: 100 * before / after,
  }),
  'ventrikulaere-erregung': ({ cycle, outer, inner }) => ({ spread: inner - outer, remainingInterval: cycle - inner }),
  'ventrikulaerer-kalziumtransport': ({ twitchTau, caffeineTau, rest, rise }) => {
    const ncxFraction = twitchTau / caffeineTau;
    return { peakCalcium: rest + rise, srContribution: 100 * (1 - ncxFraction), ncxContribution: 100 * ncxFraction };
  },
  'saeure-basen': ({ co2, bicarbonate, alpha, pk }) => {
    const dissolved = alpha * co2;
    return { dissolved, ph: pk + Math.log10(bicarbonate / dissolved) };
  },
};

export const fachansichten = new Map();

const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });

export function mountRechenkette(panel, model) {
  const mountFachansicht = fachansichten.get(model.id);
  if (mountFachansicht) return mountFachansicht(panel, model);

  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }
  const close = element('button', 'Schließen');
  close.dataset.hilfe = 'karte-zu';
  close.type = 'button';
  close.dataset.physioClose = '';
  const result = element('output', '');
  const formatResult = Object.hasOwn(physiologyResponses, model.id)
    ? value => format.format(value)
    : (value, id) => formatCalculated(value, model, id);
  const list = element('div', '');
  const values = Object.fromEntries(model.messwerte.map(row => [row.id, row.normalwert]));
  const axis = model.messwerte.find(row => row.bereich.min < row.bereich.max &&
    (model.id !== 'sauerstoffbindung' || row.id === 'P'));
  const output = model.ergebnisse.at(-1);
  const range = model.chart ?? output.bereich;
  const plotted = model.id === 'blutzuckerregelung' ? model.ergebnisse : [output];
  const curves = plotted.map(row => ({
    label: row.label,
    value: value => calculate[model.id]({ ...values, [axis.id]: value })[row.id],
  }));
  if (model.id === 'sauerstoffbindung') {
    curves[0].label = 'Sättigung bei gewähltem pH';
    curves.unshift({
      label: 'Sättigung bei Referenz-pH 7,40',
      value: P => calculate[model.id]({ ...values, P, pH: values.pHref }).saturation,
    });
  }
  const chart = axis && physiologyChart(element, {
    x: { ...axis.bereich, label: axis.label + ' (' + axis.einheit + ')' },
    y: { ...range, label: model.id === 'blutzuckerregelung' ? 'Relative Antwort (0–1)' :
      output.label + (output.einheit === '1' ? '' : ' (' + output.einheit + ')') },
    curves,
  });
  const chartNote = chart && element('small', '');
  if (chart) chart.figure.append(chartNote);
  result.setAttribute('aria-live', 'polite');
  function update() {
    const computed = calculate[model.id](values);
    result.dataset.physioCalculated = '';
    result.textContent = model.ergebnisse.map(row =>
      row.label + ' = ' + formatResult(computed[row.id], row.id) + (row.einheit === '1' ? '' : ' ' + row.einheit)).join(' · ');
    if (chart) {
      chart.draw(values[axis.id]);
      chartNote.textContent = computed[output.id] < range.min || computed[output.id] > range.max
        ? 'Der aktuelle Ergebniswert liegt außerhalb der dargestellten y-Achse.' : '';
    }
  }
  function citation(quote) {
    const link = element('a', quote.werk + ', ' + quote.fundstelle + ' · Abruf ' + quote.abrufdatum);
    link.dataset.hilfe = 'quelle';
    link.href = quote.url;
    link.target = '_blank';
    link.rel = 'noopener';
    return link;
  }
  const formatReading = (value, unit) => format.format(value) + (unit === '1' ? '' : ' ' + unit);
  for (const row of model.messwerte) {
    const { min, max, bezug } = row.bereich;
    const field = element('div', '');
    const label = element('label', row.label + ' · ' + formatReading(row.normalwert, row.einheit));
    if (min < max) {
      const slider = element('input', '');
      slider.dataset.hilfe = 'rechnung-wert';
      slider.type = 'range';
      Object.assign(slider, { min, max, step: 'any', value: row.normalwert });
      slider.dataset.measure = row.id;
      const reading = label.firstChild;
      slider.addEventListener('input', () => {
        values[row.id] = slider.valueAsNumber;
        reading.textContent = row.label + ' · ' + formatReading(values[row.id], row.einheit);
        update();
      });
      label.append(slider, element('small', ' ' + formatReading(min, row.einheit) + '–' + formatReading(max, row.einheit)));
    }
    const note = element('small', ' ' + bezug + ' · ');
    note.append(citation(row.quelle));
    field.append(label, note);
    list.append(field);
  }
  const feedbackSource = element('small', '');
  feedbackSource.append(citation(model.rueckwirkung_quelle));
  const chartNodes = chart ? [chart.figure] : [];
  panel.replaceChildren(element('h3', model.label), close,
    element('p', model.beziehungsart + ' · ' + model.form), element('p', model.begruendung),
    element('p', model.einordnung));
  appendEinordnungQuellen(panel, model.einordnung_quellen);
  panel.append(element('p', model.formel), list,
    ...chartNodes, result, model.form === 'Regelkreis'
      ? renderRegelkreis(element, [axis.label, output.label], model.rueckwirkung)
      : element('p', model.rueckwirkung.join(' ')), feedbackSource);
  if (model.gewebebezug) {
    panel.append(element('p', model.gewebebezug));
    const sources = element('ul', '');
    for (const row of model.ergebnisse) {
      const item = element('li', row.label + ' · ' +
        formatReading(row.bereich.min, row.einheit) + ' bis ' +
        formatReading(row.bereich.max, row.einheit) + ' · ' + row.bereich.bezug + ' · ');
      item.append(citation(row.quelle));
      sources.append(item);
    }
    const details = element('details', '');
    const summary = element('summary', 'Bezugsbereiche und Quellen der Ergebnisse');
    summary.dataset.hilfe = 'aufklappen';
    details.append(summary, sources);
    panel.append(details);
  }
  if (model.referenzwerte?.length) {
    const references = element('ul', '');
    for (const row of model.referenzwerte) {
      const { min, max, bezug } = row.bereich;
      const bounds = formatReading(min, row.einheit) + '–' + formatReading(max, row.einheit);
      const reading = row.normalwert === undefined ? bounds : formatReading(row.normalwert, row.einheit) +
        (min === max ? '' : ' (' + bounds + ')');
      const item = element('li', row.label + ' · ' + reading + ' · ' + bezug + ' · ');
      item.append(citation(row.quelle));
      references.append(item);
    }
    const details = element('details', '');
    details.append(element('summary', 'Weitere Referenzwerte'), references);
    panel.append(details);
  }
  if (model.gewebe) {
    const profile = document.querySelector(`#histologie button[data-gewebe="${CSS.escape(model.gewebe)}"]`);
    if (profile) {
      const tissue = element('button', 'Gewebeprofil öffnen · ' + profile.textContent);
      tissue.dataset.hilfe = 'gewebeprofil';
      tissue.type = 'button';
      tissue.dataset.openTissue = model.gewebe;
      tissue.addEventListener('click', () => profile.click());
      panel.append(tissue);
    }
  }
  update();
  return { manual: true, usesVitalControls: false, caption: model.label, targets: 0,
    update() {}, close() { panel.replaceChildren(); } };
}
