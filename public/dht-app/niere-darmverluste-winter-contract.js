/**
 * DHTVOR4 03-niere-darmverluste — Winter-Vergleich (Anzeige-/Gating-Vertrag)
 * Rechenkern: twin-math · Lab `acidosis-mixed` (Winter 1,5×HCO₃⁻+8 ±2 mmHg in WASM).
 */
export const WINTER_VERGLEICH_LAB_ID = 'acidosis-mixed';
export const WINTER_CONTEXT_CONTROL_INDEX = 2;

const LOCK_HINT = 'Winter-Vergleich gesperrt: metabolische Azidose ist hier nicht als Lehrkonstellation vorgegeben '
  + '(Kennzeichen 0). Ein niedriges Bicarbonat allein löst keine Winter-Ausgabe aus und beweist keine fehlende Störung.';

const RANGE_HINT = 'Ungültige Eingabe. Bicarbonat und arterieller CO₂-Partialdruck müssen im didaktischen '
  + 'Bereich des Rechenkerns liegen (Bicarbonat 10–20 mmol/l, pCO₂ 15–55 mmHg).';

export function applyNiereDarmverlusteWinterContract(labs) {
  const lab = labs.find(item => item.id === WINTER_VERGLEICH_LAB_ID);
  if (!lab) return;

  lab.figureMetric = 1;
  lab.figureLike = lab.figureLike ?? 'water';

  const [hco3, pco2] = lab.controls;
  if (hco3) {
    hco3.label = 'Bicarbonat (HCO₃⁻)';
    hco3.unit = 'mmol/l';
    hco3.min = 10;
    hco3.max = 20;
    hco3.step = 1;
    hco3.value = 12;
  }
  if (pco2) {
    pco2.label = 'Arterieller CO₂-Partialdruck (pCO₂)';
    pco2.unit = 'mmHg';
    pco2.min = 15;
    pco2.max = 55;
    pco2.step = 1;
    pco2.value = 26;
  }

  lab.controls[WINTER_CONTEXT_CONTROL_INDEX] = {
    label: 'Metabolische Azidose vorgegeben',
    unit: '',
    min: 0,
    max: 1,
    step: 1,
    value: 0,
    femaleOnly: false,
    choices: [
      'Nicht vorgegeben (0)',
      'Als Lehrkonstellation vorgegeben (1)',
    ],
  };

  if (lab.metrics[0]) lab.metrics[0].label = 'Abweichung des gemessenen pCO₂ vom Winter-Erwartungswert';
  if (lab.metrics[1]) {
    lab.metrics[1].label = 'Erwartetes pCO₂ (Winter)';
    lab.metrics[1].digits = 1;
  }
  if (lab.metrics[2]) lab.metrics[2].label = 'Untere Erwartungsgrenze (±2 mmHg)';
  if (lab.metrics[3]) lab.metrics[3].label = 'Obere Erwartungsgrenze (±2 mmHg)';

  lab.notice = 'Erwartetes pCO₂ = 1,5 × HCO₃⁻ + 8 mmHg, klinische Näherungsspanne ±2 mmHg — nur bei '
    + 'explizit gesetzter Lehrkonstellation „metabolische Azidose“. Keine Diagnose, kein Therapiehinweis. '
    + 'Fiktive Lehrwerte; Albumin und Anionenlücke sind in diesem Teilversuch nicht eingebunden.';

  lab.prepareReadout = (values, inputs) => {
    if (inputs[WINTER_CONTEXT_CONTROL_INDEX] !== 1) return values.map(() => Number.NaN);
    const lo = values[1];
    const hi = values[2];
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return values;
    const center = (lo + hi) / 2;
    const out = values.slice();
    out[1] = center;
    out[2] = lo;
    out[3] = hi;
    return out;
  };

  lab.resolveInvalidHint = (inputs, values) => {
    if (inputs[WINTER_CONTEXT_CONTROL_INDEX] !== 1) return LOCK_HINT;
    if (!Number.isFinite(values[1]) || !Number.isFinite(values[2])) return RANGE_HINT;
    return null;
  };
}