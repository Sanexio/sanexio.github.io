/**
 * DHTVOR1 endokrinologie-hypophysenachsen — Anzeige- und Navigationsvertrag
 * (Rechenkern bleibt in twin-math; nur Metadaten und Lesefelder).
 */
export function applyEndokrinologiePoolContract(labs, learning) {
  const pool = labs.find(lab => lab.id === 'thyroxine-pool-step-response');
  if (pool) {
    const [zeit, initial, ziel, halbwert] = pool.controls;
    zeit.label = 'Zeit seit Zufuhränderung';
    initial.label = 'Hormonpool zu Versuchsbeginn';
    initial.unit = 'relativer Pool';
    ziel.label = 'Durch konstante Zufuhr gehaltener Gleichgewichtspool';
    ziel.unit = 'relativer Pool';
    halbwert.label = 'Eliminationshalbwertszeit';
    pool.metrics[0].label = 'Schilddrüsenhormon-Pool';
    pool.metrics[0].unit = 'relativer Pool';
    pool.metrics[1].label = 'Restfaktor';
    pool.metrics[1].unit = '';
    pool.metrics[1].digits = 2;
    pool.displayScale = pool.displayScale ?? {};
    pool.displayScale[1] = 0.01;
  }
  const path = learning.paths.find(candidate => candidate.id === 'endocrine');
  if (path) path.title = 'Endokrinologie';
}