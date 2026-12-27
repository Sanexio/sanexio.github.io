export const pulmonaryArteryColor = 0x494678;
export const pulmonaryVeinColor = 0xb14a43;

// TA2 Part 4, pp. 10–12. The heart specimen also supplies FMA identifiers.
const ta2ByFma = {
  FMA8612: 'TA2:4075', FMA50872: 'TA2:4077', FMA50873: 'TA2:4091',
  FMA49911: 'TA2:4115', FMA49913: 'TA2:4125', FMA49914: 'TA2:4108', FMA49916: 'TA2:4119',
};

export function pulmonaryColor(id) {
  const match = /^TA2:(\d+)$/.exec(ta2ByFma[id] ?? id);
  if (!match) return undefined;
  const number = Number(match[1]);
  if (number >= 4075 && number <= 4106) return pulmonaryArteryColor;
  if (number >= 4107 && number <= 4128) return pulmonaryVeinColor;
  return undefined;
}
