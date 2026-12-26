export const REIZ_MIN = 0;
export const REIZ_MAX = 1;

export const FLUSS_RUHE = 0.133;
export const FLUSS_SAEUREREIZ = 0.564;

export function submandibularisSpeichel(reiz) {
  if (!Number.isFinite(reiz) || reiz < REIZ_MIN || reiz > REIZ_MAX) return null;

  const flussSpanne = FLUSS_SAEUREREIZ - FLUSS_RUHE;
  const fluss = FLUSS_RUHE + flussSpanne * reiz;
  const flussAnteil = (fluss - FLUSS_RUHE) / flussSpanne;
  return {
    fluss,
    natrium: 16.4 + (16.1 - 16.4) * flussAnteil,
    kalium: 14.74 + (13.4 - 14.74) * flussAnteil,
  };
}
