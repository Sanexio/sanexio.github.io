// Fachliche Bezeichnungen für die Darstellung nach der MOL1-Validierung.
export const modellformen = {
  'pth-invers': 'Regelkennlinie',
  'cholangiocyt-rechnung': 'Ohmsche Strom-Spannungs-Beziehung',
  'geschmacksrezeptorzelle-typ-ii-rechnung': 'Zeitkurve',
  'riechrezeptorneuron-modell': 'Zeitkurve',
  'otop1-saeureschwelle': 'Schwellenantwort',
};

export const verbindungsarten = {
  'cortisol-achse': ['Regelkreis', 'Cortisol dämpft über den Glucocorticoidrezeptor die vorgelagerte Achse.'],
  'nebenschilddruese-hauptzelle': ['Regelkreis', 'PTH fördert die Calcitriolbildung, die über VDR auf die PTH-Transkription zurückwirkt.'],
  'netzhaut-staebchen': ['Regelkreis', 'Sinkendes Calcium fördert über GCAP1 die cGMP-Neubildung und damit die Wiederöffnung der CNG-Kanäle.'],
  'ovarialfollikel': ['Regelkreis', 'FSH stimuliert Granulosazellen, deren Inhibin die FSH-Abgabe dämpft.'],
  'wachstumsfugen-chondrozyt': ['Regelkreis', 'IHH fördert PTHrP und dessen Wirkung begrenzt den Nachschub IHH-produzierender Zellen.'],
  'hornhautepithelzelle': ['Ortskurve', 'Das Keratinprofil ordnet K14 dem basalen Epithel, K3/K12 der Differenzierung und K15 dem limbalen Vergleich zu.'],
  'oesophagus-basalzelle': ['Ortskurve', 'Das Keratinprofil wechselt von KRT14 basal zu KRT13 suprabasal.'],
  'motorische-endplatte': ['Verstärkungskette', 'Die Endplattendepolarisation kann ein Muskelaktionspotenzial auslösen, das die Freisetzung von gespeichertem Calcium an den Triaden auslöst.'],
  'pankreas-betazelle': ['Verstärkungskette', 'Der ATP-abhängige KATP-Schluss übersetzt die Stoffwechseländerung in Depolarisation und nachfolgenden Calcium-Einstrom zur Exozytose.'],
  'retinaler-l-zapfen': ['Verstärkungskette', 'Die Phototransduktion koppelt das aktivierte L-Sehpigment über Transducin an die nachgelagerte Phosphodiesterase.'],
  'ekkrine-schweissdruesen-gangzelle': ['Kombination', 'weil Wasserpermeation und NaCl-Rückresorption als getrennte Wege zusammen die Schweißzusammensetzung bestimmen.'],
  'lunge-typ-ii-pneumozyt': ['Kombination', 'weil Lamellenkörperchen den Surfactantfilm versorgen und Typ-I-Zellen die Austauschfläche bilden.'],
  'thyreozyt': ['Kombination', 'weil TSH-Regulation und Iodidtransport mit Hormonsynthese und lokaler T₄-Aktivierung verknüpft sind.'],
  'sammelrohr-hauptzelle': ['Kombination', 'weil AVP-regulierte Wasserpermeation neben der apikal regulierten Natriumaufnahme steht.'],
  'niere': ['Kombination', 'weil glomeruläre Filtration und Reninfreisetzung verschiedene Funktionen des Nierenmodells erklären.'],
  'knochenumbau': ['Kombination', 'weil RANKL und OPG gemeinsam die Osteoklastenbildung zwischen Knochenaufbau und Resorption regulieren.'],
  'leber-hepatozyt': ['Kombination', 'weil Glucagon die Glykogenmobilisierung fördert und Insulin die Glykogenspeicherung unterstützt.'],
  'trachea-flimmerzelle': ['Kombination', 'weil der Zilienschlag die von sekretorischen Zellen bereitgestellte Schleimschicht transportiert.'],
  'tracheale-becherzelle': ['Kombination', 'weil die Muzinsekretion das Substrat für den Transport durch Flimmerzellen liefert.'],
  'duenndarm-enterozyt': ['Kombination', 'weil die Hydrolyse am Bürstensaum, die apikale Aufnahme und die basolaterale Abgabe zusammen die Resorption ermöglichen.'],
};
