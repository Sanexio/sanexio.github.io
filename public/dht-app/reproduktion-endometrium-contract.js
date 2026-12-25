import {
  DAY_RANGE, ENDOMETRIUM_LAB_ID, INVALID_RANGE_HINT, endometriumValues,
} from './reproduktion-endometrium-kern.js';

const format = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function applyReproduktionEndometriumContract(labs) {
  labs.push({
    id: ENDOMETRIUM_LAB_ID,
    jsEvaluate: true,
    requiresFemale: true,
    panelOnly: true,
    organTerms: ['endometrium', 'gebärmutterschleimhaut', 'gebaermutterschleimhaut', 'uterus', 'zyklustag'],
    title: 'Gebaermutterschleimhaut · Dicke im Zyklus',
    focus: 'Änderungen der Schleimhaut im Zyklus',
    femaleFocus: 'Gebaermutterschleimhaut',
    group: 'Physiologie',
    sources: ['https://doi.org/10.1002/rmb2.12062', 'https://doi.org/10.1152/physrev.00031.2019'],
    notice: 'Tsuda et al., Tabelle 4 · Ultraschallmessungen bei Zykluslängen von 28–30 Tagen.',
    note: 'Die Kennlinie verbindet die Gruppenmediane linear und hält den Median der Randgruppen bis Tag 1 bzw. 30 konstant. '
      + 'Die Referenzspanne zeigt das 10.–90. Perzentil der jeweiligen Messgruppe. '
      + 'Die Messungen sind Querschnittsdaten. Die Phase ist eine ungefähre Zuordnung nach Kalendertag.',
    controls: [{
      label: 'Zyklustag', unit: 'Tag', min: DAY_RANGE[0], max: DAY_RANGE[1],
      step: 0.5, value: 13.5, inputType: 'number', femaleOnly: true,
    }],
    metrics: [{ label: 'Modell: Schleimhautdicke', unit: 'mm', digits: 2 }],
    figureRange: [0, 18],
    chart: true,
    chartYRange: [0, 18],
    computeMetric: (_metricIndex, [day]) => endometriumValues(day)?.thickness ?? Number.NaN,
    resolveInvalidHint: ([day]) => endometriumValues(day) ? null : INVALID_RANGE_HINT,
    describeInput: ([day]) => {
      const result = endometriumValues(day);
      if (!result) return '';
      return `Phase: ${result.phase} · Referenzspanne (10.–90. Perzentil): ${result.reference.map(value => format.format(value)).join('–')} mm`;
    },
  });
}
