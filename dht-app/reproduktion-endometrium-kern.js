export const ENDOMETRIUM_LAB_ID = 'reproduktion-endometrium-dicke';
export const DAY_RANGE = [1, 30];
export const INVALID_RANGE_HINT = 'außerhalb des belegten Bereichs';

// Tsuda et al., Tabelle 4. Gruppenmitte, Median, 10. und 90. Perzentil in mm.
const GROUPS = [
  [3.5, 7, 1.6, 13.3],
  [7.5, 5.4, 3.1, 10.8],
  [9.5, 5.4, 3.1, 10],
  [11.5, 6.8, 3.1, 12.6],
  [13.5, 9.2, 4.7, 13.3],
  [15.5, 8.5, 5.1, 13],
  [17.5, 11.1, 6.5, 17.4],
  [19.5, 10.1, 4.5, 15.2],
  [21.5, 11.1, 7.5, 16],
  [23.5, 11, 3.9, 14.4],
  [25.5, 9.2, 3.6, 15],
  [28.5, 9.4, 5.9, 14.4],
];

const PHASES = [
  [7, 'Menstruation (ungefähr)'],
  [13, 'Proliferationsphase (postmenstruell)'],
  [15, 'Periovulatorisch'],
  [31, 'Sekretionsphase (ungefähr)'],
];

export function endometriumValues(day) {
  if (!Number.isFinite(day) || day < DAY_RANGE[0] || day > DAY_RANGE[1]) return null;

  const next = GROUPS.findIndex(([midpoint]) => day <= midpoint);
  const upper = GROUPS[next === -1 ? GROUPS.length - 1 : next];
  const lower = GROUPS[next === -1 ? GROUPS.length - 1 : Math.max(0, next - 1)];
  const fraction = upper[0] === lower[0] ? 0 : (day - lower[0]) / (upper[0] - lower[0]);
  const thickness = lower[1] + fraction * (upper[1] - lower[1]);
  const referenceGroup = GROUPS.find((_, index) =>
    day < (index === 0 ? 7 : index === GROUPS.length - 1 ? 31 : GROUPS[index][0] + 1.5));
  const phase = PHASES.find(([end]) => day < end)[1];
  return { thickness, phase, reference: referenceGroup.slice(2) };
}
