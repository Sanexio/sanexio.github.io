import { peritoneumStarlingFlow, STARLING_BOUNDS } from './verdauung-peritoneum-kern.js';

const LAB_ID = 'verdauung-peritoneum-starling';
const fixed = { Kf: STARLING_BOUNDS.Kf[0], Pi: STARLING_BOUNDS.Pi[0], pi_i: STARLING_BOUNDS.pi_i[0] };

export function applyVerdauungPeritoneumContract(labs) {
  if (labs.some(lab => lab.id === LAB_ID)) return;

  labs.push({
    id: LAB_ID,
    jsEvaluate: true,
    organTerms: ['peritoneum', 'bauchfell', 'mesothel', 'starling'],
    title: 'Peritoneum · Klassische Starling-Druckbilanz',
    focus: 'Peritoneum',
    group: 'Physiologie',
    note: 'Die Druckbilanz beschreibt den modellierten Flüssigkeitsaustausch über das Kapillarendothel. '
      + 'Positive Werte stehen für Filtration aus der Kapillare, negative für einen Fluss in die Kapillare.',
    controls: [
      { label: 'Kapillärer hydrostatischer Druck P꜀', unit: 'mmHg', min: STARLING_BOUNDS.Pc[0], max: STARLING_BOUNDS.Pc[1], step: 0.1, value: 22 },
      { label: 'Kapillärer onkotischer Druck π꜀', unit: 'mmHg', min: STARLING_BOUNDS.pi_c[0], max: STARLING_BOUNDS.pi_c[1], step: 0.1, value: 22 },
      { label: 'Reflexionskoeffizient σ', unit: '1', min: STARLING_BOUNDS.sigma[0], max: STARLING_BOUNDS.sigma[1], step: 0.01, value: 1 },
    ],
    metrics: [{ label: 'Modellierter Nettofluss J', unit: 'mL/min', digits: 3 }],
    figureRange: [-0.592, 1.924],
    chart: false,
    notice: 'J = Kf × ((P꜀ − Pᵢ) − σ × (π꜀ − πᵢ)). '
      + 'Festwerte: Kf = 0,074 mL/(min·mmHg), Pᵢ = 0 mmHg und πᵢ = 0 mmHg. '
      + 'Das Modell bilanziert die Druckkräfte am Kapillarendothel ohne Lymphabfluss.',
    sources: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC5733752/'],
    computeMetric: (index, [Pc, pi_c, sigma]) =>
      index === 0 ? peritoneumStarlingFlow({ ...fixed, Pc, pi_c, sigma }) : Number.NaN,
    resolveInvalidHint: (_inputs, [flow]) =>
      Number.isFinite(flow) ? null : 'außerhalb des belegten Bereichs',
  });
}
