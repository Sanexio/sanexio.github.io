/**
 * DHTVOR6 reproduktion-samenblase — Lehrversuch ejakulat (JS-Rechenkern).
 */
import {
  BOUNDS,
  EJAKULAT_LAB_ID,
  INVALID_RANGE_HINT,
  ejakulatMetric,
  ejakulatValues,
} from './reproduktion-samenblase-kern.js';

const SOURCES = [
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-male-reproductive-system',
  'https://doi.org/10.1530/actr.0.0070241',
  'https://www.mheducation.com/highered/product/ganong-s-review-medical-physiology-barrett-barman/9781260122404.html',
];

export function applyReproduktionSamenblaseContract(labs) {
  if (labs.some(item => item.id === EJAKULAT_LAB_ID)) return;

  labs.push({
    id: EJAKULAT_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'samenblase', 'vesicula', 'seminal', 'ductus deferens', 'samenleiter',
      'ejakulat', 'fruktose', 'prostata', 'fortpflanzung',
    ],
    title: 'Samenblase · Ejakulatvolumen und Fruktose',
    focus: 'Samenblase, Ductus deferens und Ejakulatanteile',
    femaleFocus: 'Männliche Accessorgän',
    note: 'Didaktisches Volumen- und Fruktosemodell für Samenblasen-, Samenleiter- und Prostatabeitrag. '
      + 'Keine klinische Einordnung, keine Therapie- oder Dosisangabe.',
    sources: SOURCES,
    controls: [
      {
        label: 'Samenblasensekret-Volumen',
        unit: 'mL',
        min: BOUNDS.SV_volume_ml[0],
        max: BOUNDS.SV_volume_ml[1],
        step: 0.1,
        value: 2.5,
        femaleOnly: false,
      },
      {
        label: 'Ductus-deferens-/Ampullen-Volumen',
        unit: 'mL',
        min: BOUNDS.VD_volume_ml[0],
        max: BOUNDS.VD_volume_ml[1],
        step: 0.05,
        value: 0.5,
        femaleOnly: false,
      },
      {
        label: 'Prostata-/Bulbourethral-Volumen',
        unit: 'mL',
        min: BOUNDS.prostate_volume_ml[0],
        max: BOUNDS.prostate_volume_ml[1],
        step: 0.05,
        value: 0.8,
        femaleOnly: false,
      },
      {
        label: 'Fruktose im Samenblasensekret',
        unit: 'mg/dl',
        min: BOUNDS.fructose_mg_dl[0],
        max: BOUNDS.fructose_mg_dl[1],
        step: 5,
        value: 250,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Modell: Gesamtvolumen', unit: 'mL', digits: 1, femaleOnly: false },
      { label: 'Modell: Anteil Samenblase', unit: 'relativ', digits: 4, femaleOnly: false },
      { label: 'Modell: Fruktose aus Samenblase', unit: 'mg', digits: 2, femaleOnly: false },
    ],
    figureMetric: 0,
    figureLike: 'ejakulat-volume',
    figureRange: [1, 5],
    group: 'Physiologie',
    chart: false,
    notice:
      'Formeln gemäß DHTVOR6-Modell: V_total = SV + VD + Pr; Anteil_SV = SV/V_total; '
      + 'Fruktose_mg = (mg/dl / 100) × SV_ml.',
    computeMetric: (metricIndex, values) => ejakulatMetric(metricIndex, values),
    resolveInvalidHint: (_inputs, values) => {
      if (!ejakulatValues(values)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { EJAKULAT_LAB_ID };