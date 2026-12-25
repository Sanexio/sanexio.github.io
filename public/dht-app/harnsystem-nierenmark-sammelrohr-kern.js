export const NIERENMARK_LAB_ID = 'harnsystem-nierenmark-sammelrohr';
export const AVP_RANGE = [0, 6];
export const RESPONSE_RANGE = [0, 1];

export function nierenmarkValues(avp, response) {
  if (!Number.isFinite(avp) || avp < AVP_RANGE[0] || avp > AVP_RANGE[1]
      || !Number.isFinite(response) || response < RESPONSE_RANGE[0] || response > RESPONSE_RANGE[1]) return null;

  const x = Math.min(1, Math.max(0, (avp - 0.5) / (4 - 0.5)));
  return { x, urinosm: 150 + (1000 - 150) * response * x * x * (3 - 2 * x) };
}
