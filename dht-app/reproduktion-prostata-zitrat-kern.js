export const PROSTATA_ZITRAT_LAB_ID = 'reproduktion-prostata-zitrat';
export const TESTOSTERON_RANGE = [0.05775, 0.924];
export const REZEPTOR_KD = 0.231;

export function zitratAnteil(testosteron, kd = REZEPTOR_KD) {
  if (!Number.isFinite(testosteron) ||
      testosteron < TESTOSTERON_RANGE[0] || testosteron > TESTOSTERON_RANGE[1] ||
      kd !== REZEPTOR_KD) {
    return null;
  }
  return testosteron / (kd + testosteron);
}
