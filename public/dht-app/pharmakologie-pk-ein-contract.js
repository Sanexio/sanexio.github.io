/**
 * DHTVOR4 06-pharmakologie-pk-pd-grundlagen — Ein-Kompartiment (pk_ein)
 * Rechenkern in twin-math; Metadaten gemäß modell.json (pk_ein / LEHR-PK).
 */
export const PK_SINGLE_COMPARTMENT_LAB_ID = 'pk-single-compartment-amount';

export function applyPharmakologiePkEinContract(labs) {
  const lab = labs.find(item => item.id === PK_SINGLE_COMPARTMENT_LAB_ID);
  if (!lab) return;
  lab.title = 'Ein-Kompartiment-Modell';
  lab.figureMetric = 0;
  const [zeit, vol, cl, dosis] = lab.controls;
  if (zeit) {
    zeit.label = 'Zeit seit idealisierter Einmalzufuhr';
    zeit.unit = 'Halbwertszeiten';
    zeit.min = 0;
    zeit.max = 10;
    zeit.step = 0.25;
    zeit.value = 0;
  }
  if (vol) {
    vol.label = 'Verteilungsvolumen';
    vol.unit = 'L';
    vol.min = 21;
    vol.max = 49;
    vol.step = 0.5;
    vol.value = 31.5;
  }
  if (cl) {
    cl.label = 'Clearance';
    cl.unit = 'L/h';
    cl.min = 1.134;
    cl.max = 4.5;
    cl.step = 0.001;
    cl.value = 2.73;
  }
  if (dosis) {
    dosis.label = 'Systemische Anfangsmenge';
    dosis.unit = 'mg';
    dosis.min = 0;
    dosis.max = 500;
    dosis.step = 0.5;
    dosis.value = 157.5;
  }
  if (lab.metrics[0]) {
    lab.metrics[0].label = 'Plasmakonzentration';
    lab.metrics[0].unit = 'mg/L';
  }
  lab.notice =
    'Generisches lineares Ein-Kompartiment-Modell mit sofortiger Verteilung (F = 1). ' +
    'Keine Retardabsorption, keine klinische Dosisempfehlung. Verteilungsvolumen 21–49 L, Clearance 1,134–4,5 L/h.';
}