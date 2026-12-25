/**
 * DHTVOR3 bewegungsapparat-knorpelernaehrung — Anzeige- und Grenzvertrag
 * (Rechenkern cartilage-glucose-geometric-diffusion in twin-math; modell.json).
 */
export const CARTILAGE_GLUCOSE_DIFFUSION_LAB_ID = 'cartilage-glucose-geometric-diffusion';

export function applyBewegungsapparatKnorpelernaehrungContract(labs) {
  const lab = labs.find(item => item.id === CARTILAGE_GLUCOSE_DIFFUSION_LAB_ID);
  if (!lab) return;
  lab.title = 'Knorpelernährung · Diffusion und Weglänge';
  lab.figureMetric = 0;
  const [weg, d, kompression, cox] = lab.controls;
  if (weg) {
    weg.label = 'Transportweg im Modell';
    weg.unit = 'mm';
    weg.min = 0.1;
    weg.max = 3;
    weg.step = 0.1;
    weg.value = 1;
  }
  if (d) {
    d.label = 'Glukose-Diffusionskoeffizient';
    d.unit = 'µm²/s';
    d.min = 100;
    d.max = 1000;
    d.step = 1;
    d.value = 608;
  }
  if (kompression) {
    kompression.label = 'Geometrische Kompression';
    kompression.unit = '%';
    kompression.min = 0;
    kompression.max = 20;
    kompression.step = 1;
    kompression.value = 0;
  }
  if (cox) {
    cox.label = 'Separates verbleibendes COX-Signal';
    cox.unit = '%';
    cox.min = 0;
    cox.max = 100;
    cox.step = 5;
    cox.value = 100;
  }
  if (lab.metrics[0]) {
    lab.metrics[0].label = 'Diffusionszeitskala';
    lab.metrics[0].unit = 'min';
    lab.metrics[0].digits = 2;
  }
  if (lab.metrics[1]) {
    lab.metrics[1].label = 'Normierter diffusionsgetriebener Fluss';
    lab.metrics[1].unit = 'µm/s';
    lab.metrics[1].digits = 3;
  }
  if (lab.metrics[2]) lab.metrics[2].label = 'Effektiver Weg';
  if (lab.metrics[3]) lab.metrics[3].label = 'Separates COX-Signal';
  lab.notice =
    'Didaktisches Rechenmodell ohne individuelle Vorhersage. Diffusionskoeffizient aus unreifem bovinem Gelenkknorpel; ' +
    'Kompression verkürzt nur den Weg. COX-Regler verändert ein isoliertes Synthesesignal, nicht den Knorpeltransport. Keine Dosis, keine Therapieempfehlung.';
}