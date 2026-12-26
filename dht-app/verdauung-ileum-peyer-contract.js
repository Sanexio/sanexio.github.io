/**
 * DHTVOR5 verdauung-ileum-peyer — Lehrversuch und Anzeigevertrag (JS-Rechenkern).
 */
import {
  BOUNDS,
  ENTEROHEPATIC_ILEUM_LAB_ID,
  INVALID_RANGE_HINT,
  enterohepaticMetric,
  enterohepaticValues,
} from './verdauung-ileum-peyer-kern.js';

const SOURCES = [
  'https://www.ncbi.nlm.nih.gov/books/NBK278352/',
  'https://www.ncbi.nlm.nih.gov/books/NBK540230/',
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines',
];

export function applyVerdauungIleumPeyerContract(labs) {
  if (labs.some(item => item.id === ENTEROHEPATIC_ILEUM_LAB_ID)) return;

  const lab = {
    id: ENTEROHEPATIC_ILEUM_LAB_ID,
    jsEvaluate: true,
    organTerms: ['ileum', 'dünndarm', 'gallensäuren', 'galle', 'enterohepat', 'vitamin b12', 'peyer', 'resorption'],
    title: 'Ileum · Enterohepatischer Kreislauf und B12',
    focus: 'Terminales Ileum und Leber als Bilanz',
    femaleFocus: 'Dünndarm und Leber',
    note: 'Vereinfachte Tagesbilanz für Gallensäuren im enterohepatischen Kreislauf und didaktische B12-Zufuhr mit Intrinsic factor. '
      + 'Kein Stuhlverlust, keine Messung einzelner Gallensäuren, keine Vorhersage für einzelne Personen.',
    sources: SOURCES,
    controls: [
      {
        label: 'Gesamtpool der Gallensäuren (Modell)',
        unit: 'g',
        min: BOUNDS.bile_pool_g[0],
        max: BOUNDS.bile_pool_g[1],
        step: 0.1,
        value: 4,
        femaleOnly: false,
      },
      {
        label: 'Tägliche Menge durch das terminale Ileum',
        unit: 'g/Tag',
        min: BOUNDS.daily_ileal_transit_g[0],
        max: BOUNDS.daily_ileal_transit_g[1],
        step: 0.5,
        value: 12,
        femaleOnly: false,
      },
      {
        label: 'Ileale Rückaufnahmefraktion der Gallensäuren',
        unit: '1',
        min: BOUNDS.ileal_reabsorption_frac[0],
        max: BOUNDS.ileal_reabsorption_frac[1],
        step: 0.01,
        value: 0.97,
        femaleOnly: false,
      },
      {
        label: 'Hepatische Neusynthese pro Tag',
        unit: 'g/Tag',
        min: BOUNDS.hepatic_synthesis_g_day[0],
        max: BOUNDS.hepatic_synthesis_g_day[1],
        step: 0.01,
        value: 0.36,
        femaleOnly: false,
      },
      {
        label: 'Zugeführte B12-Menge (Modellzufuhr)',
        unit: 'µg',
        min: BOUNDS.b12_dose_ug[0],
        max: BOUNDS.b12_dose_ug[1],
        step: 0.1,
        value: 2,
        femaleOnly: false,
      },
      {
        label: 'Terminales Ileum funktionsfähig (1=ja, 0=nein)',
        unit: '0/1',
        min: 0,
        max: 1,
        step: 1,
        value: 1,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Gallensäuren im Stuhl (Modell)', unit: 'g/Tag', digits: 2, femaleOnly: false },
      { label: 'Poolbilanz pro Tag', unit: 'g/Tag', digits: 2, femaleOnly: false },
      { label: 'Resorbierte B12-Menge (Modell)', unit: 'µg', digits: 2, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'digestion-absorption',
    figureRange: [0, 3],
    group: 'Physiologie',
    chart: false,
    comparisonOf: 'ileal-bile-acid-balance',
    notice:
      'Didaktisches Bilanzmodell; der Poolregler dient nur der Orientierung, nicht der Lumenkonzentration. '
      + 'B12-Obergrenze 1,5 µg pro Zufuhr bei intaktem Ileum gemäß Lehrkapazität, ohne Dosis oder Therapieempfehlung.',
    computeMetric: (metricIndex, values) => enterohepaticMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!enterohepaticValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  };

  labs.push(lab);
}

export { ENTEROHEPATIC_ILEUM_LAB_ID };