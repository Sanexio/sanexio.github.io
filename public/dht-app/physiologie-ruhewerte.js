import herzzeitvolumen from './physiologie-herzzeitvolumen.json' with { type: 'json' };

const resting = Object.fromEntries(herzzeitvolumen.messwerte.map(row => [row.id, row.normalwert]));
export const restMap = resting.map;
export const restingCardiacOutput = resting.hr * (resting.edv - resting.esv) / 1000;
export const arterialPulseSpeed = 7;
