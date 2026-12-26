/**
 * DHTVOR9 sinnesorgane-augenlinse — Lehrversuch augenlinse_akkommodation (JS-Rechenkern).
 */
import {
  AUGENLINSE_AKK_LAB_ID,
  BOUNDS,
  BOUNDARY_NOTICE,
  INVALID_RANGE_HINT,
  areAugenlinseInputsValid,
  augenlinseAkkMetric,
} from './sinnesorgane-augenlinse-kern.js';

const SOURCES = [
  'https://openstax.org/books/anatomy-and-physiology-2e/pages/16-1-vision',
  'https://openstax.org/books/college-physics-2e/pages/26-1-physics-of-the-eye',
];

export function applySinnesorganeAugenlinseContract(labs) {
  if (labs.some(item => item.id === AUGENLINSE_AKK_LAB_ID)) return;

  labs.push({
    id: AUGENLINSE_AKK_LAB_ID,
    jsEvaluate: true,
    organTerms: [
      'augenlinse',
      'linsen',
      'lens',
      'akkommodation',
      'nahpunkt',
      'brechkraft',
      'dioptrie',
      'auge',
      'vision',
    ],
    title: 'Augenlinse · Akkommodation und Nahpunkt',
    focus: 'Linsenfasern und Akkommodationsreserve',
    femaleFocus: 'Auge und Nahschärfe',
    note: 'Duane-Amplitude im Modell; Bedarf aus Objektabstand bei Fernpunkt unendlich.',
    sources: SOURCES,
    controls: [
      {
        label: 'Alter',
        unit: 'a',
        min: BOUNDS.age_years[0],
        max: BOUNDS.age_years[1],
        step: 1,
        value: 25,
        femaleOnly: false,
      },
      {
        label: 'Objektabstand',
        unit: 'm',
        min: BOUNDS.object_distance_m[0],
        max: BOUNDS.object_distance_m[1],
        step: 0.05,
        value: 0.25,
        femaleOnly: false,
      },
    ],
    metrics: [
      { label: 'Brechkraftbedarf am Objekt', unit: 'dpt', digits: 2, femaleOnly: false },
      { label: 'Modell-Nahpunkt (Fernpunkt ∞)', unit: 'm', digits: 3, femaleOnly: false },
      { label: 'Akkommodationsreserve margin_D', unit: 'dpt', digits: 2, femaleOnly: false },
    ],
    figureMetric: 2,
    figureLike: 'sinnesorgane-augenlinse-akkommodation',
    figureRange: [-2, 12],
    group: 'Sinnesorgane',
    chart: false,
    notice: BOUNDARY_NOTICE,
    computeMetric: (metricIndex, values) => augenlinseAkkMetric(metricIndex, values),
    resolveInvalidHint: (inputs, _values) => {
      if (!areAugenlinseInputsValid(inputs)) return INVALID_RANGE_HINT;
      return null;
    },
  });
}

export { AUGENLINSE_AKK_LAB_ID };
