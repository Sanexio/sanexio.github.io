/**
 * DHTVOR3 herz-gefaesse-venoeser-rueckstrom — Anzeige- und Navigationsvertrag
 * (Säulendruck-Rechenkern in venoeser-saeulendruck-kern.js).
 */
import { H_MAX_M, H_MIN_M, VENOUS_HYDROSTATIC_LAB_ID } from './venoeser-saeulendruck-kern.js';

export function applyHerzVenoeserSaeulendruckContract(labs) {
  const lab = labs.find(item => item.id === VENOUS_HYDROSTATIC_LAB_ID);
  if (!lab) return;
  lab.figureMetric = 0;
  const [height] = lab.controls;
  if (height) {
    height.label = 'Vertikale Höhe unter dem Bezugspunkt';
    height.unit = 'm';
    height.min = H_MIN_M;
    height.max = H_MAX_M;
  }
  if (lab.metrics[0]) {
    lab.metrics[0].label = 'Venöser Säulendruck';
    lab.metrics[0].unit = 'mmHg';
    lab.metrics[0].digits = 2;
  }
}
