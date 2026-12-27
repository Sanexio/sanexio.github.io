const inputFormat = new Intl.NumberFormat('de-DE', { maximumSignificantDigits: 12 });
const decimalFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
const scientificFormats = Array.from({ length: 4 }, (_, index) =>
  new Intl.NumberFormat('de-DE', { notation: 'scientific', maximumSignificantDigits: index + 1 }));

function significantDigits(row) {
  if (row.signifikante_stellen) return row.signifikante_stellen;
  const value = row.beispiel ?? row.normalwert;
  if (!Number.isFinite(value) || value === 0) return 4;
  return String(Math.abs(value)).split('e')[0].replace('.', '').replace(/^0+|0+$/g, '').length;
}

export function formatCalculated(value, model, resultId) {
  const expression = model.rechenweg?.find(step => step.formel.split(' = ')[0] === resultId)
    ?.formel.split(' = ')[1];
  const references = new Set(expression?.match(/[a-z_][a-z_0-9]*/gi) ?? []);
  const inputs = model.messwerte ?? [];
  const related = inputs.filter(row => references.has(row.id));
  const digits = Math.min(4, ...(related.length ? related : inputs).map(significantDigits));
  const rounded = Number(value.toPrecision(digits));
  // Bei sehr kleinen Werten erhält die Exponentialschreibweise die Stellenzahl.
  const scientific = rounded !== 0 && Math.abs(rounded) < 1 && Number(rounded.toFixed(4)) !== rounded;
  return (scientific ? scientificFormats[digits - 1] : decimalFormat).format(rounded);
}

export const formatMeasured = value => inputFormat.format(value);
