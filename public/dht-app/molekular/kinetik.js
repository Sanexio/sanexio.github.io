import { growthPlateValues } from '../bewegungsapparat-epiphysenfuge-kern.js';
import { freeThyroxine } from '../endokrin-tsh-ft4-kern.js';
import { chloridBilanz } from '../haut-ekkrine-chlorid-kern.js';
import { natriumBilanz } from '../haut-ekkrine-schweissdruese-kern.js';
import { zitratAnteil } from '../reproduktion-prostata-zitrat-kern.js';

const hcn = ({ V, V_halb, k }) => 1 / (1 + Math.exp((V - V_halb) / k));
const cav = ({ V, V_halb, k }) => 1 / (1 + Math.exp((V_halb - V) / k));
const binding = ({ L, Kd }) => L / (Kd + L);
const hill = ({ C, EC50, n }) => 1 / (1 + (EC50 / C) ** n);
const deltaFrequency = ({ neu, basis }) => 60_000 / neu - 60_000 / basis;
function interpolation({ basis, neu, modell_shift, camp, kontrolle }) {
  const part = (camp - kontrolle) / modell_shift;
  if (part < 0 || part > 1) return NaN;
  return deltaFrequency({ neu: basis + (neu - basis) * part, basis });
}

export const calculations = {
  'hcn-shift': ({ V_halb_cAMP, V_halb_basis }) => V_halb_cAMP - V_halb_basis,
  'hcn-basis': hcn,
  'hcn-camp': hcn,
  'frequenz-delta': deltaFrequency,
  'frequenz-camp-interpolation': interpolation,
  'gr-halb': binding,
  'm3-halb': hill,
  'm3-doppelt': hill,
  'cav-halb': cav,
  'cav-plus-k': cav,
};

const renin = ({ S, Km }) => S / (Km + S);
const histamine = ({ C, EC50 }) => binding({ L: C, Kd: EC50 });
const ache = ({ S, Km, kcat }) => kcat * S / (Km + S);

export const mol2Calculations = {
  'renin-mm': renin, 'h2-dosis': histamine, 'ache-mm': ache, 'nis-mm': renin,
};

const scaledHill = (value, midpoint, n) => hill({ C: value, EC50: midpoint, n });

const saturationRate = ({ S, Km, Vmax }) => Vmax * renin({ S, Km });

export const mol34Calculations = {
  'cyp3a4-mm': saturationRate,
  'gck-hill': ({ S, S05, n }) => scaledHill(S, S05, n),
  'hba-hill': ({ pO2, P50, n }) => scaledHill(pO2, P50, n),
  'surfactant-laplace': ({ gamma }) => 2 * gamma,
  'sglt1-mm': renin,
  'cng-hill': ({ C, Khalf, n }) => scaledHill(C, Khalf, n),
  'cyp21a2-mm': renin,
  'rankl-opg': binding,
  'rankl-rank': binding,
};

export const mol5Calculations = {
  'pth-invers': ({ C, C50, n }) => 1 / (1 + (C / C50) ** n),
  'avp-v2': binding,
  'aromatase-mm': renin,
  'kraft-pca': ({ pCa, pCa50, n }) => 1 / (1 + 10 ** (n * (pCa - pCa50))),
};

export const mol6Calculations = {
  'ft4-tsh': ({ TSH }) => ({ fT4: freeThyroxine(TSH) }),
  'ar-bindung': ({ T, Kd }) => ({ f: zitratAnteil(T, Kd) }),
  'w92-chlorid': ({ Q, Cp, Ch }) => {
    const { primaerfluss, rueckfluss, hautfluss } = chloridBilanz({ fluss: Q, chlorid_primaer: Cp, chlorid_haut: Ch });
    return { P: primaerfluss, R: rueckfluss, H: hautfluss };
  },
  'w87-natrium': ({ q, r }) => {
    const { referenz_konz, primaerfluss, rueckfluss, endfluss, endkonz } = natriumBilanz({ q, restfunktion: r });
    return { Cref: referenz_konz, P: primaerfluss, R: rueckfluss, E: endfluss, Cend: endkonz };
  },
  'w94-zellumsatz': ({ N, tau, h }) => {
    const { turnover, growth } = growthPlateValues([N, tau, h]);
    return { U: turnover, G: growth };
  },
};

export function bohrP50({ P50, b, pHref, pH }) {
  return P50 * 10 ** (b * (pHref - pH));
}

export const mol10Calculations = {
  'nis-iodid': ({ I, Km, Vmax }) => Vmax * renin({ S: I, Km }),
  'dio2-t4': ({ T4, Km }) => renin({ S: T4, Km }),
  'sglt1-glukose': ({ G, Khalf }) => renin({ S: G, Km: Khalf }),
  'surfactant-belegung': ({ gamma0, gammaeq, theta }) => gamma0 + (gammaeq - gamma0) * theta,
  'hb-hill': values => scaledHill(values.P, bohrP50(values), values.n),
};

export const mol11Calculations = {
  'rankl-opg': ({ RANKL, OPG }) => RANKL / OPG,
  'calcium-kraft': ({ C, Ca50, n, Fmax }) => Fmax * scaledHill(C, Ca50, n),
  'frank-starling': ({ L, Llo, Lhi, Flo, Fhi }) => Flo + (Fhi - Flo) * (L - Llo) / (Lhi - Llo),
  'glomerulaere-siebkurve': ({ r, Rlo, Rhi, ThetaLo, ThetaHi }) =>
    ThetaLo * (ThetaHi / ThetaLo) ** ((r - Rlo) / (Rhi - Rlo)),
  'albumin-vergleich': ({ ThetaAlb, ThetaFicoll }) => ThetaAlb / ThetaFicoll,
  'glukose-insulin-sigmoide': ({ G, G50, n }) => scaledHill(G, G50, n),
  'glucokinase-hill': ({ G, S50, n }) => scaledHill(G, S50, n),
};

const mol11Models = {
  'rankl-opg': {
    description: 'RANKL/OPG · dimensionslos · Mauszellkultur',
    inputs: [
      ['RANKL', 'RANKL · relativ zur Kontrolle', '1', 'RANKL0', 'RANKL0', 2],
      ['OPG', 'OPG · relativ zur Kontrolle', '1', 'OPG0', 'OPG0', 2],
    ],
  },
  'calcium-kraft': {
    description: 'Relative Kraft · Ratten-Trabekelassay',
    inputs: [['C', 'Freies Calcium', 'µmol/L', 'Ca50', 'Schwellennaehe', 'C_hoch']],
    fixed: ['Ca50', 'n', 'Fmax'],
    note: 'Referenzkurve bei 2,05 µm. Schwellenbereich um 2,5 µmol/L, Sättigung bei rund 1,14 relativer Spannung.',
    chart: { input: 'C', min: 'Schwellennaehe', max: 'C_hoch', scale: 'Fmax',
      label: 'Calcium-Kraft-Kennlinie · freies Calcium (µmol/L) · 0–100 % der Referenzkraft' },
  },
  'frank-starling': {
    description: 'Relative Kraft bei Ca²⁺-Sättigung · Ratten-Trabekelassay',
    inputs: [['L', 'Sarkomerlänge', 'µm', 2.05, 'Llo', 'Lhi']],
    note: '2,05 µm ist der Bezugspunkt des Calcium-Kraft-Fits. In der Längeninterpolation steigt die Kraft bis zur oberen Stützstelle bei 2,25 µm.',
  },
  'glomerulaere-siebkurve': {
    description: 'Ficoll-Siebkoeffizient · Ratte',
    inputs: [['r', 'Hydrodynamischer Radius', 'nm', 'RAlb', 'Rlo', 'Rhi']],
    chart: { input: 'r', min: 'Rlo', max: 'Rhi', scale: 'ThetaLo', marker: 'RAlb',
      label: 'Ficoll · Radius (nm) · Albumin-Radius bei 3,6 nm gestrichelt · 0–0,20 Siebkoeffizient' },
  },
  'albumin-vergleich': {
    description: 'Albumin/Ficoll · dimensionslos · isoliert perfundierte Rattenniere',
  },
  'glukose-insulin-sigmoide': {
    description: 'Relative Insulinsekretion · menschliche Inseln',
    inputs: [['G', 'Glukose', 'mmol/L', 'G_ref', 'G_unten', 'G_oben']],
    note: 'Um 5 mmol/L beginnt der deutlicher ansteigende Bereich der Lehrkurve.',
  },
  'glucokinase-hill': {
    description: 'Relative humane Glucokinaseaktivität',
    inputs: [['G', 'Glukose', 'mmol/L', 'G_ref', 'G_ref', 'S50']],
  },
};

const mol6Outputs = {
  'ft4-tsh': { fT4: 'Freies T4 (pmol/L)' },
  'ar-bindung': { f: 'Rezeptorbelegung' },
  'w92-chlorid': { P: 'Primärfluss (pmol/min)', R: 'Rückfluss (pmol/min)', H: 'Hautfluss (pmol/min)' },
  'w87-natrium': { Cref: 'Referenz (mmol/L)', P: 'Primärfluss (nmol/(cm²·min))',
    R: 'Rückfluss (nmol/(cm²·min))', E: 'Endfluss (nmol/(cm²·min))', Cend: 'Endkonzentration (mmol/L)' },
  'w94-zellumsatz': { U: 'Zellumsatz (Zellen/(Säule·Tag))', G: 'Säulenwachstum (µm/Tag)' },
};

export const mol9Calculations = {
  'aqp2-pf': ({ Pf_AVP, Pf_washout, Pf_basal }) => (Pf_AVP - Pf_washout) / (Pf_AVP - Pf_basal),
  'if-rampe': ({ V_start, dV_dt, t }) => V_start + dV_dt * t,
  'estradiol-mm': saturationRate,
  'uroplakin-pf': ({ Pf_KO_rel, Pf_WT_rel }) => Pf_KO_rel / Pf_WT_rel,
  'dehnungs-atp': ({ ATP_fuellung, ATP_basal }) => ATP_fuellung / ATP_basal,
  'p2x3-abklingen': ({ t, tau_schnell }) => Math.exp(-t / tau_schnell),
};

function assayInput(id, description, name, label, reference, max = 2, min = 1, normal = 1) {
  const calculate = mol10Calculations[id] ?? mol5Calculations[id] ?? mol34Calculations[id] ?? mol9Calculations[id];
  return {
    description,
    calculate: values => calculate({ ...values, [name]: values[name] * values[reference] }),
    relativeInput: [name, label, reference, min, max, normal],
    referenceInterval: 'Intervall zwischen den Referenzrechnungen',
  };
}

const models = {
  'estradiol-mm': assayInput('estradiol-mm', 'Anfangsrate (pmol/min)',
    'S', 'Testosteronkonzentration', 'Km'),
  'aqp2-pf': { description: 'Anteil des Rückgangs nach Auswaschung', calculate: mol9Calculations['aqp2-pf'] },
  'if-rampe': {
    description: 'Zeit bis zur Schwelle (s)',
    calculate: ({ V_start, V_schwelle, dV_dt }) => (V_schwelle - V_start) / dV_dt,
  },
  'uroplakin-pf': { description: 'Relative Wasserpermeabilität', calculate: mol9Calculations['uroplakin-pf'] },
  'dehnungs-atp': { description: 'ATP-Verhältnis Füllung / Basalphase', calculate: mol9Calculations['dehnungs-atp'] },
  'p2x3-abklingen': {
    description: 'Verbleibender Anteil nach 133 ms',
    calculate: values => mol9Calculations['p2x3-abklingen']({ ...values, t: 133 }),
  },
  'nis-iodid': assayInput('nis-iodid', 'Iodidaufnahme (pmol / 4 min) · humaner NIS in HeLa',
    'I', 'Iodid', 'Km', 4),
  'dio2-t4': assayInput('dio2-t4', 'Normierte T₃-Bildungsrate',
    'T4', 'T₄', 'Km', 1, 0.25),
  'sglt1-glukose': assayInput('sglt1-glukose', 'Normierter SGLT1-Transportstrom',
    'G', 'Glukose', 'Khalf', 4),
  'surfactant-belegung': {
    description: 'Oberflächenspannung (mN/m)',
    calculate: mol10Calculations['surfactant-belegung'],
    input: { name: 'theta', label: 'Filmbelegung θ', einheit: 'Γ/Γ*', normalwert: 0.5,
      min: 0, max: 1, quelle: 'gamma0' },
  },
  'hb-hill': {
    calculate: values => ({ saturation: 100 * mol10Calculations['hb-hill']({ ...values, P: values.P50 }),
      midpoint: bohrP50(values) }),
    outputs: { saturation: 'Sättigung bei 27,1 mmHg (%)', midpoint: 'P₅₀ (mmHg)' },
    input: { name: 'pH', label: 'pH · Absenkung verschiebt P₅₀ nach rechts', einheit: 'pH', normalwert: 7.4,
      min: 7.24, max: 7.4, quelle: 'b' },
  },
  'pth-invers': {
    description: 'Normierte PTH-Sekretionskonstante · symmetrische Lehrkennlinie',
    calculate: mol5Calculations['pth-invers'],
    input: { name: 'C', label: 'Ionisiertes Calcium', einheit: 'mmol/L',
      normalwert: 1.2159, min: 0.9, max: 1.4, quelle: 'C50' },
  },
  'avp-v2': assayInput('avp-v2', 'V2-Gleichgewichtsbelegung', 'L', 'Freies [³H]-AVP', 'Kd'),
  'aromatase-mm': assayInput('aromatase-mm', 'Normierte Östronbildungsrate', 'S', 'Androstendion', 'Km'),
  'kraft-pca': {
    description: 'Normierte isometrische Kraft · Beispielkurve',
    calculate: values => mol5Calculations['kraft-pca']({ ...values,
      pCa: values.pCa50 - values.calciumShift / values.n }),
    derivedInput: {
      name: 'calciumShift', label: 'Verschiebung gegenüber pCa₅₀',
      einheit: 'Vielfaches von −1/n', normalwert: 0,
    },
  },
  'cyp3a4-mm': assayInput('cyp3a4-mm', 'Anfangsrate (nmol/(min·nmol CYP))', 'S', 'Midazolamkonzentration', 'Km'),
  'gck-hill': assayInput('gck-hill', 'Relative GCK-Aktivität', 'S', 'Glukosekonzentration', 'S05'),
  'hba-hill': assayInput('hba-hill', 'HbA-Sättigungsanteil', 'pO2', 'Sauerstoffpartialdruck', 'P50', 1.5),
  'surfactant-laplace': {
    description: 'ΔP·r (mN/m) · Surfactantfilm / Wasserreferenz',
    calculate: ({ gamma_film, gamma_wasser }) => [gamma_film, gamma_wasser]
      .map(gamma => mol34Calculations['surfactant-laplace']({ gamma })),
  },
  'sglt1-mm': assayInput('sglt1-mm', 'Relativer Transportstrom', 'S', 'Glukosekonzentration', 'Km'),
  'cng-hill': assayInput('cng-hill', 'Relativer CNG-Strom', 'C', 'Freies cGMP', 'Khalf'),
  'cyp21a2-mm': assayInput('cyp21a2-mm', 'Relative Anfangsrate', 'S', 'Progesteronkonzentration', 'Km'),
  'rankl-opg': assayInput('rankl-opg', 'Belegung · OPG-Fragment', 'L', 'Freies OPG-Fragment', 'Kd'),
  'rankl-rank': assayInput('rankl-rank', 'Belegung · RANK-Fragment', 'L', 'Freies RANK-Fragment', 'Kd'),
  'renin-mm': {
    description: 'Relative Anfangsrate v/Vmax',
    calculate: ({ AGT, Km }) => mol2Calculations['renin-mm']({ S: AGT * Km, Km }),
    relativeInput: ['AGT', 'Substratkonzentration · AGT', 'Km', 1, 2],
  },
  'h2-dosis': {
    description: 'Normierte cAMP-Antwort am humanen H₂-Rezeptor',
    calculate: ({ Histamin, EC50 }) => mol2Calculations['h2-dosis']({ C: Histamin * EC50, EC50 }),
    relativeInput: ['Histamin', 'Histaminkonzentration', 'EC50', 1, 2],
  },
  'ache-mm': {
    description: 'Umsatz je aktives Zentrum (min⁻¹)',
    calculate: ({ Substrat, Km, kcat }) => mol2Calculations['ache-mm']({ S: Substrat * Km, Km, kcat }),
    relativeInput: ['Substrat', 'Acetylthiocholin-Konzentration', 'Km', 0.1, 0.25],
  },
  'nis-mm': {
    description: 'Relative Iodidaufnahme v/Vmax',
    calculate: ({ Iodid, Km }) => mol2Calculations['nis-mm']({ S: Iodid * Km, Km }),
    relativeInput: ['Iodid', 'Extrazelluläre Iodidkonzentration', 'Km', 1, 2],
  },
  'cav-aktivierung': {
    description: 'G/Gmax bei V = 3,8 mV',
    calculate: values => cav({ ...values, V: 3.8 }),
  },
  'gr-bindung': {
    description: 'Gebundener Anteil bei freiem Cortisol L = 11,7 nM im Bindungsassay',
    calculate: values => binding({ ...values, L: 11.7 }),
  },
  'ach-hill': {
    description: 'Normierte M3-Aktivierung bei C = 4,570882 µM im G-Protein-Assay',
    calculate: values => hill({ ...values, C: 4.570882 }),
  },
  'if-boltzmann': {
    description: 'HCN4-Aktivierung bei −80 mV (Basis / cAMP)',
    calculate: p => {
      const common = { V: p.V_test, k: p.k };
      return [hcn({ ...common, V_halb: p.V_halb_basis }), hcn({ ...common, V_halb: p.V_halb_cAMP })];
    },
  },
  'if-frequenz': {
    description: 'Interpolierte Frequenzänderung Δf (min⁻¹)',
    calculate: p => interpolation({ neu: p.T_neu, basis: p.T_basis, modell_shift: p.Delta_V_halb,
      camp: p.V_halb_basis + p.lehr_shift, kontrolle: p.V_halb_basis }),
  },
};

function drawCurves(canvas, max, curves, midpoints = [], min = 0, marker, yLabel = '100 %', { overlap = false, ceiling = false } = {}) {
  const ctx = canvas.getContext('2d');
  const left = 32, top = 14, width = 186, height = 76;
  const x = value => left + width * (value - min) / (max - min);
  const y = value => top + height * (1 - value);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#15333f';
  ctx.font = '12px system-ui';
  ctx.fillText(yLabel, 0, 12);
  ctx.fillText('0', 20, y(0));
  ctx.fillText(min.toLocaleString('de-DE'), left, 106);
  ctx.fillText(max.toLocaleString('de-DE'), x(max) - 13, 106);
  ctx.strokeStyle = '#7998a4';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, y(1));
  ctx.lineTo(left, y(0));
  ctx.lineTo(x(max), y(0));
  ctx.stroke();
  if (ceiling) {
    ctx.fillText('1', 20, y(1));
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(left, y(1));
    ctx.lineTo(x(max), y(1));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const [index, curve] of curves.entries()) {
    ctx.strokeStyle = ['#11586b', '#a04d25'][index];
    ctx.lineWidth = overlap && index === 0 ? 3 : 2;
    if (overlap && index === 1) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let point = 0; point <= 160; point++) {
      const input = min + (max - min) * point / 160;
      if (point === 0) ctx.moveTo(x(input), y(curve(input)));
      else ctx.lineTo(x(input), y(curve(input)));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    if (midpoints[index] !== undefined) {
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(x(midpoints[index]), y(0.5), 3, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  if (marker !== undefined) {
    ctx.strokeStyle = '#a04d25';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x(marker), y(1));
    ctx.lineTo(x(marker), y(0));
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function curveCanvas(element, label) {
  const canvas = element('canvas');
  canvas.width = 236;
  canvas.height = 110;
  canvas.style.cssText = 'width:100%;max-width:236px;height:auto';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  return canvas;
}

const spike = ({ V, Vth }) => Number(V >= Vth);

// Die Zeitkurve interpoliert zwischen geordneten Mess- oder Lehrstützstellen.
export function interpolateTimeCurve(time, points) {
  const end = points.findIndex(([t]) => t >= time);
  if (end === -1) return points.at(-1)[1];
  if (end === 0) return points[0][1];
  const [t0, y0] = points[end - 1];
  const [t1, y1] = points[end];
  return y0 + (y1 - y0) * (time - t0) / (t1 - t0);
}

export const mol27Calculations = {
  'melanozyt-rechnung': renin,
  'astrozyt-rechnung': renin,
  'adipozyt-weiss-rechnung': ({ t, t_halb }) => 1 - 2 ** (-t / t_halb),
  'mastzelle-rechnung': ({ t, H1, H3, H5 }) =>
    interpolateTimeCurve(t, [[0, 0], [1, H1], [3, H3], [5, H5]]),
};

export function renderRelationCurve(element, label, { min = 0, max, curves, yLabel, marker }) {
  const canvas = curveCanvas(element, label);
  const draw = nextMarker => drawCurves(canvas, max, curves, [], min, nextMarker, yLabel);
  draw(marker);
  return { canvas, draw };
}

export function renderRegelkreis(element, forward, feedback) {
  const loop = element('div');
  loop.className = 'physio-feedback';
  loop.append(element('div', forward.join(' → ')));
  for (const effect of feedback) loop.append(element('div', effect));
  return loop;
}

export const mol13Calculations = {
  'phago-saettigung-schwelle': ({ A, x, theta }) => x > theta ? A * x / (1 + x) : 0,
  'ihh-pthrp-regelkreis': ({ u, g }) => u / (1 + g),
  'keratin-ortskurve': ({ z, grenze }) => Number(z >= grenze),
  'gerinnungs-verstaerkung': ({ G, r_ext }) => G * r_ext,
};

export function renderCurveConnections(element) {
  const section = element('section');
  const heading = element('h3', 'Wie die sechs Formen zusammenwirken');
  heading.style.margin = '10px 0 6px';
  section.append(heading);
  const grid = element('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;font-size:14px';
  const phagocytosis = curveCanvas(element, 'Phagozytose · Partikeldichte und relative Aufnahmerate');
  drawCurves(phagocytosis, 3, [x => mol13Calculations['phago-saettigung-schwelle']({ A: 1, x, theta: 0 })],
    [], -1, 0, 'Aufnahmerate');
  const epidermis = curveCanvas(element, 'Keratinozyt · Ort auf der x-Achse');
  drawCurves(epidermis, 1, [z => mol13Calculations['keratin-ortskurve']({ z, grenze: 0 })],
    [], -1, 0, 'Suprabasal');
  const loop = renderRegelkreis(element, ['IHH', 'fördert PTHLH (PTHrP)', 'aktiviert PTH1R'],
    ['IHH-Quelle ⟵ − weniger Nachschub IHH-produzierender Zellen ↵']);
  const cascade = element('ol');
  cascade.style.cssText = 'margin:4px 0;padding-left:22px';
  for (const stage of ['Starter erzeugen erste aktive Faktoren.',
    'Intrinsische Tenase aktiviert FX rund 50-fach schneller als extrinsische Tenase.',
    'FXa in der Prothrombinase erzeugt Thrombin.',
    'Thrombin setzt Fibrin aus Fibrinogen frei.']) cascade.append(element('li', stage));
  for (const [title, visual, caption] of [
    ['Alveolarmakrophage · Kombination', phagocytosis, 'Partikeldichte → Aufnahmerate. Schwellenantwort und Sättigung wirken zusammen. Die Schwelle ist ein Lehrparameter.'],
    ['Wachstumsfuge · Regelkreis', loop, 'Die negative Rückwirkung verändert den Eingang der Regelkennlinie.'],
    ['Keratinozyt · Ortskurve', epidermis, 'x-Achse: Ort (relative Schichttiefe). Vergleich oben: Zeit und Konzentration.'],
    ['Thrombozyt · Verstärkungskette', cascade, '≈ 50 gilt für den Tenase-Ratenvergleich.'],
  ]) {
    const card = element('section');
    const label = element('h4', title);
    const description = element('p', caption);
    label.style.margin = '4px 0';
    description.style.margin = '6px 0';
    card.append(label, visual, description);
    grid.append(card);
  }
  section.append(grid);
  return section;
}

export function renderCurveComparison(element) {
  const section = element('section');
  section.style.cssText = 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px 10px';
  const cases = [
    ['Sättigung', 'Substrat / Halbmaximalwert',
      'Km: CYP3A4 1,7 µmol/L, Aromatase 266 nmol/L. Apparenter K₀․₅: SGLT1 1,8 mmol/L.',
      'Die Umsatz- oder Transportrate nähert sich mit steigendem Substrat einem Maximum.',
      4, 1, S => renin({ S, Km: 1 })],
    ['Regelkennlinie', 'Ionisiertes Calcium (mmol/L)', 'PTH-Sollwert C₅₀: 1,2159 mmol/L.',
      'ANNAHME: Symmetrische Lehrkennlinie mit n = 5. Die PTH-Sekretionskonstante sinkt mit steigendem Calcium.',
      1.4, 1.2159, C => mol5Calculations['pth-invers']({ C, C50: 1.2159, n: 5 })],
    ['Kooperativität', 'Eingang / Halbmaximalwert',
      'Blau: Hämoglobin n = 2,7. Braun: Glucokinase n ≈ 1,7.',
      'Beide folgen der Hill-Form. Der größere Exponent ergibt einen steileren Übergang. Die Insulinantwort steigt deutlicher ab etwa 5 mmol/L Glukose.',
      3, 1, x => scaledHill(x, 1, 2.7), x => scaledHill(x, 1, 1.7)],
  ];
  for (const [name, axis, metric, meaning, max, midpoint, ...curves] of cases) {
    const card = element('section');
    const chart = curveCanvas(element, name + ' · ' + axis);
    drawCurves(chart, max, curves, [midpoint], name === 'Regelkennlinie' ? 0.9 : 0);
    card.style.cssText = 'font-size:.9em;overflow-wrap:anywhere';
    card.append(element('h3', name), chart, element('small', axis),
      element('p', metric), element('p', meaning));
    section.append(card);
  }
  const ratio = element('section');
  ratio.style.fontSize = '.9em';
  ratio.append(element('h3', 'Verhältnis zweier Gegenspieler'),
    element('p', 'RANKL/OPG · Mauszellkultur · dimensionslos. Kontrolle 1,0. Bei verdoppeltem OPG und konstantem RANKL 0,5.'),
    element('p', 'Ein Verhältnis teilt zwei Messgrößen. Eine Kennlinie beschreibt, wie eine Antwort von einer veränderten Eingangsgröße abhängt.'));
  section.append(ratio);
  const comparisons = [
    {
      name: 'Schwellenantwort',
      axis: 'Membranpotenzial (mV)',
      metric: 'Schwelle −55 mV',
      meaning: 'Ab −55 mV schaltet das Lehrmodell auf Spike (Alles-oder-Nichts).',
      min: -70, max: -50, yLabel: 'Spike', marker: -55,
      curve: V => spike({ V, Vth: -55 }),
    },
    {
      name: 'Zeitkurve',
      axis: 'Zeit (Stunden)',
      metric: '0 / 3 / 6 / 24 h: 3,0 / 3,8 / 4,5 / 4,1 %',
      meaning: 'Die humane Star-Spin-Motilität dient als zeitabhängiger Kapazitationsmarker.',
      min: 0, max: 24, yLabel: 'Motilität (%) · 5',
      curve: t => interpolateTimeCurve(t, [[0, 3], [3, 3.8], [6, 4.5], [24, 4.1]]) / 5,
    },
  ];
  for (const { name, axis, metric, meaning, min, max, yLabel, marker, curve } of comparisons) {
    const card = element('section');
    card.style.cssText = 'font-size:.9em;overflow-wrap:anywhere';
    const chart = curveCanvas(element, name + ' · ' + axis);
    drawCurves(chart, max, [curve], [], min, marker, yLabel);
    card.append(element('h3', name), chart, element('small', axis),
      element('p', metric), element('p', meaning));
    section.append(card);
  }
  const note = element('p', 'Km bezeichnet die Michaelis-Konstante. K₀․₅ bezeichnet beim SGLT1-Assay die Glukosekonzentration für den halben maximalen Transportstrom.');
  note.style.cssText = 'grid-column:1 / -1;margin:4px 0;font-size:14px';
  section.append(note);
  for (const card of section.querySelectorAll('section')) {
    card.style.fontSize = '14px';
    for (const line of card.querySelectorAll('h3, p')) line.style.margin = '5px 0';
  }
  return section;
}

export function renderPharmacologyCurves(element) {
  const section = element('section');
  section.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:12px';
  const cases = [
    {
      title: 'Sättigung · Kd und Km',
      axis: 'Substrat / Km bzw. Wirkstoff / Kd',
      y: 'Normierter Anteil', min: 0, max: 4, midpoints: [1],
      curves: [x => renin({ S: x, Km: 1 }), x => scaledHill(x, 1, 1)], overlap: true,
      legend: 'Deckungsgleich: Blau zeigt die Umsatzrate v/Vmax mit Km. Braun gestrichelt zeigt die Bindungsbelegung θ mit Kd. Am Halbpunkt liegt der jeweilige Eingang bei seiner Konstante.',
    },
    {
      title: 'Sättigung · kompetitive Konkurrenz',
      axis: 'log₁₀(Agonist / EC₅₀ ohne Antagonist)',
      y: 'Agonistenantwort', ceiling: true, min: -2, max: 3, midpoints: [0, Math.log10(3)],
      curves: [x => scaledHill(10 ** x, 1, 1), x => scaledHill(10 ** x, 3, 1)],
      legend: 'Blau: ohne Antagonist. Braun: mit festem Antagonistenspiegel. Das Modell setzt einen dreifachen EC₅₀-Wert an. Beide Kurven haben dasselbe Maximum. Lehrbeispiele: Famotidin und Metoprolol.',
    },
    {
      title: 'Kooperativität · Hill-Steilheit',
      axis: 'log₁₀(pO₂ / P₅₀ bzw. Wirkstoff / EC₅₀)',
      y: 'Normierter Anteil', min: -2, max: 2, midpoints: [0],
      curves: [x => scaledHill(10 ** x, 1, 2.7), x => scaledHill(10 ** x, 1, 1)],
      legend: 'Blau: Hämoglobin-Referenz aus dem Kurvenvergleich mit n = 2,7. Braun: pharmakologisches Ein-Stellen-Lehrmodell mit n = 1. Derselbe Exponent bestimmt die Steilheit.',
    },
  ];
  for (const { title, axis, y, min, max, midpoints, curves, legend, overlap, ceiling } of cases) {
    const card = element('section');
    const chart = curveCanvas(element, title + ' · ' + legend);
    drawCurves(chart, max, curves, midpoints, min, undefined, y, { overlap, ceiling });
    card.append(element('h4', title), chart, element('div', axis), element('p', legend));
    section.append(card);
  }
  return section;
}

export function renderKinetics(model, element) {
  const calculate = mol6Calculations[model.id];
  const quotient = model.id === 'rankl-opg' && model.parameter.some(p => p.name === 'RANKL0');
  const mol11 = model.id === 'rankl-opg' && !quotient ? null : mol11Models[model.id];
  const config = mol11 ? { ...mol11, calculate: mol11Calculations[model.id] }
    : calculate ? { calculate, outputs: mol6Outputs[model.id] } : models[model.id];
  const section = element('section');
  if (!config) {
    section.setAttribute('role', 'alert');
    section.textContent = 'Kinetikmodell wird nicht unterstützt.';
    return section;
  }
  const heading = {
    'ft4-tsh': 'TSH–fT4 · Populationsfit', 'ar-bindung': 'Androgenrezeptor · Ligandenbindung',
    'w92-chlorid': 'Chlorid · Einzeldrüsenbilanz', 'w87-natrium': 'Natrium · Flächenbilanz',
    'w94-zellumsatz': 'Zellumsatz · Wachstumsfuge', 'if-boltzmann': 'HCN4 · Boltzmann', 'if-frequenz': 'Sinusknoten · Frequenzinterpolation',
    'cav-aktivierung': 'CaV2.1 · Boltzmann', 'if-rampe': 'Sinusknoten · diastolische Rampe',
    'nis-iodid': 'Iodidaufnahme · humaner NIS in HeLa',
    'dio2-t4': 'T₄-Aktivierung · humanes DIO2 in HEK293',
    'sglt1-glukose': 'Glukoseaufnahme · SGLT1 und K₀․₅',
    'surfactant-belegung': 'Surfactantfilm · Oberflächenspannung',
    'hb-hill': 'Hämoglobin · Bohr-Effekt' };
  const context = model.id === 'hb-hill'
    ? 'HbA-Gleichgewichtsbindung bei konstanten Bedingungen für Temperatur, CO₂ und BPG. Sinkender pH verschiebt P₅₀ nach rechts. Hill-Exponent 1 zeigt die unkooperative Kontrolle.'
    : config.relativeInput ? 'Assay · ' + model.kontext : model.kontext;
  section.append(element('h3', heading[model.id] ?? model.modelltyp), element('p', context));
  if (['estradiol-mm', 'cyp3a4-mm'].includes(model.id)) {
    const max = model.parameter.find(item => item.name === 'Vmax');
    const unit = model.id === 'estradiol-mm' ? 'pmol/min' : 'nmol/(min·nmol CYP)';
    section.append(element('p', `Sättigungsgrenze · Vmax = ${max.normalwert.toLocaleString('de-DE')} ${unit}`));
  }
  const referenceShift = model.parameter.find(parameter => parameter.name === 'Delta_V_halb');
  if (config.note) section.append(element('p', config.note));
  const baseline = Object.fromEntries(model.parameter.map(p => [p.name, p.normalwert]));
  const resolveValue = value => typeof value === 'string' ? baseline[value] : value;
  const parameters = model.parameter.map(p => config.fixed?.includes(p.name)
    ? { ...p, bereich: { ...p.bereich, min: p.normalwert, max: p.normalwert } } : p);
  for (const [name, label, einheit, normal, min, max] of [...(config.inputs ?? [])].reverse()) {
    parameters.unshift({
      name, label, einheit, normalwert: resolveValue(normal),
      bereich: { min: resolveValue(min), max: resolveValue(max),
        bedeutung: quotient ? 'Algebraische Szenarien der Lehrrechnung' : 'Intervall zwischen den Referenzrechnungen' },
      quelle: model.parameter.find(p => p.name === (typeof normal === 'string' ? normal : min)).quelle,
    });
  }
  if (config.relativeInput) {
    const [name, label, reference, min, max, normalwert = min] = config.relativeInput;
    const source = model.parameter.find(item => item.name === reference).quelle;
    parameters.unshift({
      name, label, einheit: 'Vielfaches von ' + (reference === 'Khalf' ? 'K₀․₅' : reference), normalwert,
      bereich: { min, max, bedeutung: config.referenceInterval ?? 'Intervall zwischen den Rechenbeispielen' },
      quelle: source,
    });
  }
  if (config.input) {
    const { min, max, quelle, ...input } = config.input;
    parameters.unshift({ ...input,
      bereich: { min, max, bedeutung: 'Intervall zwischen den Referenzrechnungen' },
      quelle: model.parameter.find(item => item.name === quelle).quelle,
    });
  }
  if (config.derivedInput) {
    parameters.unshift({
      ...config.derivedInput,
      bereich: { min: 0, max: 1, bedeutung: 'Intervall zwischen den Referenzrechnungen' },
      quelle: model.parameter.find(item => item.name === 'pCa50').quelle,
    });
  }
  if (referenceShift) {
    const normal = Object.fromEntries(parameters.map(({ name, normalwert }) => [name, normalwert]));
    parameters.push({ ...referenceShift, name: 'lehr_shift', label: 'ΔV½ in der Lehrinterpolation',
      normalwert: Number((normal.V_halb_cAMP - normal.V_halb_basis).toFixed(2)),
      bereich: { min: 0, max: referenceShift.normalwert, bedeutung: 'Intervall zwischen den publizierten Modellszenarien' },
    });
  }
  const integerInput = model.id === 'w94-zellumsatz' ? 'N' : null;
  const numbers = {};
  const result = element('output');
  const bohrChart = model.id === 'hb-hill'
    ? curveCanvas(element, 'HbA-Sättigung über dem Sauerstoffpartialdruck in mmHg. Referenz blau, aktueller pH braun.')
    : null;
  const modelChart = config.chart ? curveCanvas(element, config.chart.label) : null;
  result.style.cssText = config.outputs
    ? 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:2px 12px'
    : 'display:block';
  result.setAttribute('aria-live', 'polite');
  const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 6 });
  const update = () => {
    const values = Object.fromEntries(parameters.map(p => [p.name, Number(numbers[p.name].value)]));
    if (parameters.some(p => numbers[p.name].value === '' || !Number.isFinite(values[p.name])
      || (p.name === integerInput && !Number.isInteger(values[p.name]))
      || values[p.name] < p.bereich.min || values[p.name] > p.bereich.max)) {
      result.textContent = 'außerhalb des belegten Bereichs';
      if (bohrChart) bohrChart.hidden = true;
      if (modelChart) modelChart.hidden = true;
      return;
    }
    const value = config.calculate(values);
    if (bohrChart) {
      bohrChart.hidden = false;
      const reference = { ...values, pH: values.pHref };
      drawCurves(bohrChart, 90, [
        P => mol10Calculations['hb-hill']({ ...reference, P }),
        P => mol10Calculations['hb-hill']({ ...values, P }),
      ], [values.P50, value.midpoint]);
    }
    if (modelChart) {
      modelChart.hidden = false;
      const { input, min, max, scale, marker } = config.chart;
      drawCurves(modelChart, values[max], [x => config.calculate({ ...values, [input]: x }) / values[scale]],
        [], values[min], values[marker], marker ? format.format(values[scale]) : undefined);
    }
    if (config.outputs) {
      result.replaceChildren(...Object.entries(config.outputs).map(([key, label]) =>
        element('div', label + ' = ' + format.format(value[key]))));
    } else {
      result.textContent = config.description + ' = ' + [value].flat().map(x => format.format(x)).join(' / ');
    }
  };
  const controls = modelChart ? element('div') : section;
  const figureRow = modelChart ? element('div') : section;
  if (modelChart) {
    figureRow.style.cssText = 'display:grid;grid-template-columns: minmax(0, 1fr) minmax(0, 1.65fr);gap:10px;align-items:start';
    section.append(figureRow);
  }
  controls.append(result);
  if (modelChart) {
    const figure = element('figure');
    figure.style.margin = '4px 0';
    figure.append(modelChart, element('figcaption', config.chart.label));
    figureRow.append(figure, controls);
  }
  const adjustable = p => p.bereich.min < p.bereich.max;
  const ordered = [...parameters.filter(adjustable), ...parameters.filter(p => !adjustable(p))];
  const compact = config.outputs || mol11;
  const ramp = model.id === 'if-rampe';
  const parameterList = compact || ramp ? element('div') : section;
  const rampLayout = ramp ? element('div') : null;
  if (rampLayout) {
    rampLayout.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px;align-items:start';
    rampLayout.append(parameterList);
    section.append(rampLayout);
  }
  const citations = new Map();
  const fixedParameters = bohrChart ? element('div') : null;
  if (compact) {
    const minWidth = mol11 ? '130px' : '205px';
    parameterList.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,' + minWidth + '),1fr));column-gap:8px';
    if (bohrChart) {
      const controls = element('div');
      controls.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;align-items:start';
      const chart = element('div');
      chart.append(bohrChart, element('div', 'Sauerstoffpartialdruck (mmHg)'),
        element('small', 'Blau: pH 7,40 · Braun: aktueller pH'), fixedParameters);
      fixedParameters.style.cssText = 'display:grid;row-gap:2px;margin-top:8px;line-height:1.25';
      parameterList.style.gridTemplateColumns = '1fr';
      controls.append(parameterList, chart);
      section.append(controls);
    } else {
      controls.append(parameterList);
    }
  }
  for (const p of ordered) {
    const { min, max, bedeutung } = p.bereich;
    const label = p.label ?? (p.name === 'Khalf' ? 'K₀․₅' : p.name);
    const row = element('div');
    row.style.marginBlock = (compact || model.id === 'aqp2-pf') ? '4px' : '8px';
    const reference = element('a', `${p.quelle.werk} · ${p.quelle.fundstelle}`);
    reference.dataset.hilfe = 'quelle';
    reference.href = p.quelle.url;
    reference.target = '_blank';
    reference.rel = 'noopener';
    reference.style.display = 'inline';
    if (min < max) {
      const range = element('input');
      range.dataset.hilfe = 'rechnung-wert';
      const number = element('input');
      number.dataset.hilfe = 'rechnung-wert';
      range.type = 'range';
      number.type = 'number';
      for (const control of [range, number]) {
        control.min = min;
        control.max = max;
        control.step = p.name === integerInput ? '1' : 'any';
        control.value = p.normalwert;
      }
      range.setAttribute('aria-label', label + ' · Regler');
      number.setAttribute('aria-label', label + ' · Eingabewert');
      number.style.width = '7em';
      numbers[p.name] = number;
      range.addEventListener('input', () => {
        number.value = Math.max(min, Math.min(max, range.valueAsNumber));
        update();
      });
      number.addEventListener('input', () => { range.value = number.value; update(); });
      const rowLabel = element('div', `${label} · ${p.einheit} · ${format.format(min)}–${format.format(max)}`);
      if (mol11) {
        row.style.gridColumn = '1 / -1';
        range.style.verticalAlign = 'middle';
        number.style.marginInlineStart = '8px';
      }
      row.append(rowLabel, range, number);
    } else {
      numbers[p.name] = { value: String(p.normalwert) };
      row.append(element(compact ? 'span' : 'div', `${label} · ${format.format(p.normalwert)} ${p.einheit}`));
    }
    const citation = element('small', mol11 || compact && min === max ? ' ' : bedeutung + ' · ');
    citation.style.display = mol11 || compact && min === max ? 'inline' : 'block';
    if (compact) {
      const key = reference.href + reference.textContent;
      if (!citations.has(key)) citations.set(key, reference);
      const citationNumber = Array.from(citations.keys()).indexOf(key) + 1;
      const label = element('a', '[' + citationNumber + ']');
      label.dataset.hilfe = 'quelle';
      label.href = reference.href;
      label.title = bedeutung + ' · ' + reference.textContent;
      label.setAttribute('aria-label', p.name + ' · ' + label.title);
      label.target = '_blank';
      label.rel = 'noopener';
      citation.append(label);
    } else {
      citation.append(reference);
    }
    row.append(citation);
    const target = fixedParameters && min === max ? fixedParameters : parameterList;
    target.append(row);
  }
  if (citations.size) {
    const references = element('ol');
    references.style.cssText = 'padding-left:24px;font-size:.83em';
    references.append(...Array.from(citations.values(), reference => {
      const item = element('li');
      item.append(reference);
      return item;
    }));
    section.append(references);
  }
  const formula = element('p');
  if (compact) formula.style.marginBlock = '4px';
  const math = model.formel
    .replace(/exp\((\([^()]*\)\/[^()]+)\)/g, 'e^($1)')
    .replaceAll('**', '^')
    .replaceAll('*', '·')
    .replaceAll('pO2', 'pO₂')
    .replaceAll('theta', 'θ')
    .replaceAll('gamma', 'γ')
    .replaceAll('dP_r', 'ΔP · r')
    .replaceAll('Delta_V_halb', 'ΔV½')
    .replaceAll('V_halb', 'V½')
    .replaceAll('-', '−');
  for (const [index, part] of math.split(/\^(?:\(((?:[^()]|\([^()]*\))*)\)|([a-z0-9]))/gi).entries()) {
    if (part === undefined) continue;
    formula.append(index % 3 === 0 ? part : element('sup', part));
  }
  section.append(formula);
  if (rampLayout) {
    const diagram = element('img');
    diagram.src = new URL('./mol9/diastole.svg', import.meta.url);
    diagram.alt = 'W81-Rampen auf gemeinsamen Achsen. Schwelle −40 mV: Sympathikus 0,439 s, Basis 0,600 s, Parasympathikus 0,972 s.';
    diagram.style.cssText = 'display:block;width:100%;height:auto';
    const figure = element('div');
    figure.append(diagram);
    const slope = model.parameter.find(parameter => parameter.name === 'dV_dt');
    const fixed = Object.fromEntries(model.parameter.map(parameter => [parameter.name, parameter.normalwert]));
    const thresholdTimes = element('ul');
    thresholdTimes.style.cssText = 'margin-block:4px;padding-left:22px';
    for (const [label, rate] of [
      ['Sympathikus', slope.bereich.max], ['Basis', slope.normalwert], ['Parasympathikus', slope.bereich.min],
    ]) {
      const time = config.calculate({ ...fixed, dV_dt: rate });
      thresholdTimes.append(element('li', `${label} · ${time.toLocaleString('de-DE',{minimumFractionDigits:3,maximumFractionDigits:3})} s bis −40 mV`));
    }
    figure.append(thresholdTimes);
    rampLayout.append(figure);
  }
  update();
  return section;
}

// Normierte Lehrkurven. Die Assay- und Versuchsgrenzen stehen beim Datensatz.
export const homeostaticCurves = {
  temperaturregelung: [
    difference => Math.max(0, difference),
    difference => Math.max(0, -difference),
  ],
  'kalzium-phosphat': [
    (calcium, { halbpunkt, breite }) => 100 / (1 + Math.exp((calcium - halbpunkt) / breite)),
  ],
};
