import { CELL_RANGE, CYCLE_HOURS, LAB_ID, TERMINAL_HEIGHT, growthPlateValues } from './bewegungsapparat-epiphysenfuge-kern.js';

export function applyEpiphysenfugeContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;

  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    panelOnly: true,
    organTerms: ['Wachstumsfuge', 'Epiphysenfuge', 'Schienbein', 'Längenwachstum', 'Chondrozyten'],
    group: 'Physiologie',
    title: 'Wachstumsfuge · Längenwachstum der Ratte',
    focus: 'Proximale Rattentibia',
    note: 'Variiere die Zahl proliferierender Chondrozyten je Säule bei konstantem Zellzyklus und konstanter terminaler axialer Zellhöhe.',
    notice: `Proximale Rattentibia, stationäre Zellbilanz. Zellumsatz = Zellzahl × 24 h/Tag ÷ ${CYCLE_HOURS} h. `
      + `Wachstumsrate = Zellumsatz × ${TERMINAL_HEIGHT.toLocaleString('de-DE')} µm. Daraus folgt die Steigung von rund 17,11 µm/Tag je zusätzlicher Zelle pro Säule. `
      + 'Zellzyklus und Zellhöhe stammen vom 35. Lebenstag (Hunziker und Schenk, Tab. 2–3). Die Reglergrenzen sind Altersgruppenmittel der Zellzahl.',
    sources: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC1189130/'],
    controls: [
      { label: 'Proliferierende Chondrozyten je Säule', unit: 'Zellen', min: CELL_RANGE[0], max: CELL_RANGE[1], step: 1, value: 18 },
    ],
    metrics: [
      { label: 'Axiale Wachstumsrate', unit: 'µm/Tag', digits: 2 },
      { label: 'Zellumsatz', unit: 'Zellen/(Säule·Tag)', digits: 2 },
    ],
    chart: true,
    chartMetrics: [0],
    chartMarkerControl: 0,
    figureRange: CELL_RANGE.map(cells => growthPlateValues([cells]).growth),
    computeMetric: (index, inputs) => growthPlateValues(inputs)?.[index === 0 ? 'growth' : 'turnover'] ?? NaN,
    resolveInvalidHint: inputs => growthPlateValues(inputs) ? null : 'außerhalb des belegten Bereichs',
  });
}
