# Pharmakologie der Molekularspur

Lehrmodell, keine Therapieempfehlung

## Drei Verbindungen zur Molekularspur

| Sättigung | Regelkennlinie und Konkurrenz | Kooperativität |
|---|---|---|
| Die Bindungsbelegung eines Agonisten an unabhängigen gleichartigen Stellen folgt im Gleichgewicht θ = [A]/(K_d + [A]). Die normierte Michaelis-Menten-Geschwindigkeit folgt v/V_max = [S]/(K_m + [S]). Beide sind dieselbe Hyperbel. K_d ist eine Dissoziationskonstante. K_m ergibt sich aus der Enzymkinetik und entspricht nur unter besonderen Bedingungen einer Dissoziationskonstante. Die funktionelle Agonisten-EC50 kann durch Signalverstärkung von K_d abweichen. | Eine feste Konzentration eines reversiblen kompetitiven Antagonisten erhöht im idealen Gleichgewicht die scheinbare Agonisten-EC50 um den Faktor 1 + [B]/K_B. Das Agonistenmaximum bleibt erreichbar. Metoprolol und Famotidin dienen als Beispiele für dieses Idealmodell. Bei ideal nichtkompetitiver, durch Agonist nicht überwindbarer Hemmung sinkt das erreichbare Maximum. Rezeptorreserve und fehlendes Gleichgewicht können reale Kurven verändern. | Dieselbe Hill-Form beschreibt die normierte Hämoglobin-O₂-Sättigung mit pO₂ und P₅₀ auf der Eingangsseite sowie eine pharmakologische Konzentrations-Wirkungs-Kurve mit Konzentration und IC50 oder EC50. Der Hill-Exponent steuert in beiden Fällen die Steilheit um den Mittelpunkt auf der logarithmischen Eingangsachse. Ein empirischer Exponent liefert keine Bindungsstellenzahl. |

[IUPHAR, Quantitative pharmacology](https://doi.org/10.1124/pr.55.4.4) · [Arunlakshana und Schild](https://doi.org/10.1111/j.1476-5381.1959.tb00928.x) · [Hill, Hämoglobin](https://doi.org/10.1113/jphysiol.1910.sp001386).

Die Zuordnung verwendet außerdem das **Verhältnis zweier Gegenspieler**, die **Schwellenantwort** und die **Zeitkurve**. Jedes Paar erhält genau eine primäre Form. Bei einem Paar kann der gemessene Endpunkt auf einer anderen Achse liegen als die zugeordnete Lehrform.

## Normierung

Für den normierten Effektanteil gilt f(x) = xⁿ/(xⁿ + Kⁿ), mit x als Assaykonzentration und K als Kennwert. Bei Hill-Hemmung steigt der Anteil der Hemmung mit x, während der normierte Restanteil 1 − f(x) fällt. Bei Hill-Aktivierung steigt der normierte Aktivierungs- oder Modulationsanteil. Bei Denosumab beschreibt dieselbe Form die Bindungsbelegung als Lehrproxy für die Neutralisierung. Die mathematische Form folgt der Hill-Gleichung. n = 1 ist hier die ausdrücklich gewählte Ein-Stellen-Lehrannahme. 0,1× und 10× sind didaktisch gewählte Modellpunkte. Die Beispielwerte sind Rechnungen.

Die Beispiele für kompetitive Antagonisten verwenden x als **Antagonistenkonzentration**. Der Kurvenvergleich verwendet die **Agonistenkonzentration** bei jeweils festem Antagonisten. Beide Experimente haben verschiedene Eingangsachsen.

## Zwölf Wirkstoff-Ziel-Paare

Die Schrittzahl folgt der Reihenfolge im Array des bezeichneten MOL-Signalwegs ab dem ersten Eintrag. UniProt-IDs bezeichnen die menschlichen Kandidaten. Die unmittelbare Herkunftsangabe am Kennwert bezeichnet das Messpräparat. ChEMBL-Daten stammen von EMBL-EBI (CC BY-SA 3.0), UniProt-IDs aus den referenzierten Kandidaten (UniProt CC BY 4.0), ATC-Codes aus dem WHO Collaborating Centre. [ChEMBL](https://www.ebi.ac.uk/chembl/) · [UniProt](https://www.uniprot.org/help/license) · [WHO-ATC](https://atcddd.fhi.no/atc_ddd_index/).

### Ivabradin → HCN4

Gebrauchsabhängiger Kanalblocker. Innere Höhlung der geöffneten HCN4-Pore. [10.1073/pnas.2402259121, Results, Ivabradine binding site](https://doi.org/10.1073/pnas.2402259121).

`sympathikus`, Schritt 3 der [Kandidatendatei](../../../DHTMOL1/ergebnis/kandidaten/sinusknoten/kandidat.json). Der über HCN4 getragene I_f wird nach der cAMP-Modulation gebremst. Die diastolische Depolarisation verlangsamt sich, die spontane Taktfrequenz sinkt.

**Zeitkurve.** Der Poreblock baut sich bei wiederholter Kanalaktivität auf. Konzentration und Kanalnutzung beeinflussen den Verlauf.

**IC50 0.5 µM (humanes HCN4 in CHO-Zellen des Chinesischen Hamsters).** Halbmaximale Hemmung des hHCN4-Stroms im verwendeten Protokoll. Die Hill-Kurve beschreibt einen Konzentrationsschnitt. Der Kennwert liefert weder eine Zeitkonstante noch die Blockade bei anderer Pulsfolge. [10.1038/sj.bjp.0706940, S. 37–46, Results und Abstract, Patch-Clamp](https://doi.org/10.1038/sj.bjp.0706940).

0.1 × Kennwert = 0.05 µM → 0.090909 und 10 × Kennwert = 5 µM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](ivabradin-hcn4.json).

### Omeprazol → ATP4A

Säureaktivierter kovalenter Pumpeninhibitor. Reaktives Sulfensäure-/Sulfenamid-Derivat bildet Disulfide an luminal zugänglichen Cysteinen der α-Untereinheit. [10.1152/physrev.00016.2019, Abschnitt zu Protonenpumpenhemmern](https://doi.org/10.1152/physrev.00016.2019).

`sekretion`, Schritt 4 der [Kandidatendatei](../../../DHTMOL2/ergebnis/kandidaten/magen-belegzelle/kandidat.json). Hemmt die katalytische Aktivität der rekrutierten Pumpe. Der Pumpeneinbau im referenzierten Schritt ist der Andockpunkt des Lehrpfads. Der Protonentransport in den sekretorischen Kanalikulus sinkt.

**Zeitkurve.** Aktivierung, kovalente Hemmung und Erholung entwickeln sich über die Zeit.

**IC50 501.19 nM (Kaninchen, isolierte Magendrüsen im sauren Assay).** Hemmung der Pumpenaktivität im sauren Drüsenpräparat. Der Wert ist pH- und protokollabhängig. Das humane Datenbankziel bezeichnet das Mapping, der Messwert stammt aus dem Kaninchen. Die Hill-Kurve modelliert weder Adduktaufbau noch Erholung. [CHEMBL858329, Aktivität 545768, Assaybeschreibung, saurer Ansatz](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL858329.json).

0.1 × Kennwert = 50.119 nM → 0.090909 und 10 × Kennwert = 5011.9 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](omeprazol-atp4a.json).

### Famotidin → HRH2

Kompetitiver H₂-Antagonist. Histamin-Bindungsregion des basolateralen H₂-Rezeptors, funktionell über Ligandenverdrängung zugeordnet. [Fachinformation, Pepcid, Abschnitt 12.1](https://www.accessdata.fda.gov/drugsatfda_docs/label/2018/019462s040lbl.pdf).

`sekretion`, Schritt 1 der [Kandidatendatei](../../../DHTMOL2/ergebnis/kandidaten/magen-belegzelle/kandidat.json). Mindert die Histaminaktivierung und nachgeschaltet die Gs/cAMP-vermittelte Antwort. Der Histaminbeitrag zur Säuresekretion der Belegzelle nimmt ab.

**Verhältnis zweier Gegenspieler.** Histamin und Famotidin konkurrieren im Gleichgewichtslehrmodell um Rezeptoren.

**IC50 42 nM (humanes HRH2, Membranen aus CHO-K1-Zellen des Chinesischen Hamsters).** Hemmung der Radioligandbindung. Die Verdrängungskurve allein bestimmt weder die Histamin-Rechtsverschiebung noch das Funktionsmaximum. [CHEMBL1909157, Aktivität 7658963, DrugMatrix, Radioligand und Assay-Membranen](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL1909157.json).

0.1 × Kennwert = 4.2 nM → 0.090909 und 10 × Kennwert = 420 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](famotidin-hrh2.json).

### Neostigmin → ACHE

Carbamat-Inhibitor. Katalytisches Zentrum der AChE, vorübergehende Carbamylierung des aktiven Serins. [10.1042/bj1050171, S. 171–184, Carbamathemmung und Erholung](https://doi.org/10.1042/bj1050171).

`endplatte`, Schritt 2 der [Kandidatendatei](../../../DHTMOL2/ergebnis/kandidaten/motorische-endplatte/kandidat.json). Bremst die Hydrolyse von Acetylcholin im synaptischen Spalt. Acetylcholin bleibt länger verfügbar und kann das Endplattensignal verlängern.

**Zeitkurve.** Carbamylierung und Decarbamylierung beeinflussen den Aktivitätsverlauf.

**IC50 2400 nM (Spezies und Präparat im Assay nicht angegeben).** Hemmung der AChE-Aktivität unter dem angegebenen Assayprotokoll. ChEMBL führt das Assay-Organismusfeld als Homo sapiens, bezeichnet die Enzymherkunft im Assaytext jedoch als unbekannt. Die Spezies des Messpräparats bleibt offen. Die normierte Kurve zeigt einen Konzentrationsschnitt und liefert keine Zeitkonstanten. [CHEMBL3367639, Aktivität 15044953, Ellman-Assay mit Vorinkubation, AChE unbekannter Herkunft](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL3367639.json).

0.1 × Kennwert = 240 nM → 0.090909 und 10 × Kennwert = 24000 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](neostigmin-ache.json).

### Rocuronium → CHRNA1

Kompetitiver, nicht depolarisierender nAChR-Antagonist. Extrazelluläre ACh-Taschen an Untereinheitengrenzen. CHRNA1 ist der Kandidatenanker des Muskelrezeptorkomplexes. [10.1213/ane.0b013e31817b4469, Methods und Results, adulte humane α1/ε- und α1/δ-Grenzflächen](https://doi.org/10.1213/ane.0b013e31817b4469).

`endplatte`, Schritt 1 der [Kandidatendatei](../../../DHTMOL2/ergebnis/kandidaten/motorische-endplatte/kandidat.json). Mindert die ACh-vermittelte Öffnung des Muskel-nAChR. Das Endplattenpotenzial fällt kleiner aus und erreicht die Schwelle für ein Muskelaktionspotenzial seltener.

**Verhältnis zweier Gegenspieler.** ACh und Rocuronium konkurrieren am Muskelrezeptor. Der nachgeschaltete Schwellenübergang gehört zur Physiologie.

**IC50 13.76 nM (humane TE671-Zelllinie, embryonaler Muskel-nAChR mit γ-Untereinheit).** Verdrängung von markiertem α-Bungarotoxin. Die γ-haltige Assayform unterscheidet sich vom adulten ε-haltigen Zielkomplex. Der Zahlenwert bleibt auf die TE671-Bindung beschränkt. [10.1038/sj.bjp.0707156, S. 920–931, Tabelle der Radioligandverdrängung in TE671 und Discussion](https://doi.org/10.1038/sj.bjp.0707156).

0.1 × Kennwert = 1.376 nM → 0.090909 und 10 × Kennwert = 137.6 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](rocuronium-chrna1.json).

### Glibenclamid → ABCC8

Sulfonylharnstoff, KATP-Hemmer über SUR1. Transmembrane Bindetasche von SUR1 nahe der Kopplung an Kir6.2. Struktureller Beleg aus Hamster-SUR1 und Ratten-Kir6.2. [10.7554/eLife.31054, Results, glibenclamide binding site](https://doi.org/10.7554/eLife.31054).

`glukose-insulin`, Schritt 5 der [Kandidatendatei](../../../DHTMOL3/ergebnis/kandidaten/pankreas-betazelle/kandidat.json). Begünstigt den Schluss des über SUR1 regulierten KATP-Kanals. Weniger Kaliumausstrom begünstigt Depolarisation, Calcium-Einstrom und Insulinexozytose.

**Schwellenantwort.** Die graduelle KATP-Hemmung kann die Depolarisation über die Öffnungsschwelle spannungsabhängiger Calciumkanäle bringen.

**IC50 4.3 nM (humaner SUR1/Kir6.2-Komplex in CHO-Zellen des Chinesischen Hamsters).** Assay-Hemmung am SUR1/Kir6.2-Komplex. Die IC50 des Komplexassays ist keine Spannungsschwelle und quantifiziert keine Insulinantwort. [CHEMBL801444, Aktivität 337286, Assaybeschreibung, durch ChEMBL als Binding annotiert](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL801444.json).

0.1 × Kennwert = 0.43 nM → 0.090909 und 10 × Kennwert = 43 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](glibenclamid-abcc8.json).

### Metoprolol → ADRB1

Kompetitiver β₁-Adrenozeptor-Antagonist. Katecholamin-Bindungsregion am β₁-Adrenozeptor, funktionell über Verdrängung zugeordnet. [10.1038/sj.bjp.0706048, Methods, Whole cell binding und Results, antagonist affinities](https://doi.org/10.1038/sj.bjp.0706048).

`adrenerg`, Schritt 1 der [Kandidatendatei](../../../DHTMOL5/ergebnis/kandidaten/herzmuskelzelle/kandidat.json). Mindert die katecholaminabhängige Aktivierung von Gs/cAMP/PKA. Die adrenerge Verstärkung des Calciumtransienten und der Kontraktionskraft nimmt ab.

**Verhältnis zweier Gegenspieler.** Katecholamin und Metoprolol konkurrieren um die Rezeptorbelegung. Die ideale Rechtsverschiebung bezieht sich auf die Agonistenachse.

**IC50 176 nM (humanes ADRB1, Membranen aus CHO-K1-Zellen des Chinesischen Hamsters).** Hemmung der Radioligandbindung. Der Wert ist weder die funktionelle Katecholamin-EC50 noch die Antagonisten-Gleichgewichtskonstante für die Rechtsverschiebung. [CHEMBL1909091, Aktivität 7758322, DrugMatrix, Radioligand und Assay-Membranen](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL1909091.json).

0.1 × Kennwert = 17.6 nM → 0.090909 und 10 × Kennwert = 1760 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](metoprolol-adrb1.json).

### Verapamil → CACNA1C

Zustandsabhängiger L-Typ-Calciumkanalblocker. Innere Porenregion der α-Untereinheit. Der direkte Strukturbeleg der zitierten Arbeit betrifft das verwandte CaV1.1; CaV1.2 ist hier funktionell belegt. [10.1016/j.cell.2019.04.043, Results, verapamil-bound CaV1.1](https://doi.org/10.1016/j.cell.2019.04.043).

`erregung-kraft`, Schritt 2 der [Kandidatendatei](../../../DHTMOL5/ergebnis/kandidaten/herzmuskelzelle/kandidat.json). Verringert den CaV1.2-Triggerstrom für die RyR2-Aktivierung. Der zytosolische Calciumtransient und die kontraktile Aktivierung nehmen ab.

**Regelkennlinie.** Der Wirkstoff verändert die Kennlinie des spannungsabhängigen Einstroms. Der Hemmwert gilt für ein bestimmtes Spannungs- und Pulsprotokoll.

**IC50 200 nM (CHO-Zellen des Chinesischen Hamsters, CaV1.2-Komplex mit humanem ChEMBL-Zielmapping; Konstrukt-Spezies im Assaytext nicht genannt).** Hemmung des CaV1.2-Stroms. Die Konzentrationskurve liefert keine Spannungskennlinie und gilt für den Zustand im Messprotokoll. [CHEMBL3436211, Aktivität 15373366, QPatch-Strommessung am heterolog exprimierten Komplex](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL3436211.json).

0.1 × Kennwert = 20 nM → 0.090909 und 10 × Kennwert = 2000 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](verapamil-cacna1c.json).

### Tolvaptan → AVPR2

V2-Antagonist mit inverser Agonistenwirkung im untersuchten System. Transmembrane Ligandentasche des basolateralen V2-Rezeptors; stabilisiert eine inaktive Konformation. [10.1038/s41467-025-59114-5, Results, TVP binding mode](https://doi.org/10.1038/s41467-025-59114-5).

`avp-wasser`, Schritt 1 der [Kandidatendatei](../../../DHTMOL5/ergebnis/kandidaten/sammelrohr-hauptzelle/kandidat.json). Bremst die Vasopressin-abhängige V2-Gs-cAMP-Antwort und damit die apikale AQP2-Akkumulation. Die Wasserpermeabilität der Hauptzelle und die Wasser-Rückresorption sinken.

**Verhältnis zweier Gegenspieler.** Vasopressin und Tolvaptan wirken gegensinnig auf die V2-Antwort. Die inverse Agonistenwirkung kann zusätzlich den Basalwert verändern.

**IC50 11.22 nM (humaner AVPR2 in CHO-Zellen des Chinesischen Hamsters).** Hemmung der durch Vasopressin induzierten cAMP-Produktion. Der Messwert gilt bei der im Assay vorgegebenen Vasopressinstimulation und ist kein universeller Verschiebungsparameter. [CHEMBL5163573, Aktivität 24911419, Funktioneller cAMP-Assay nach Vasopressinstimulation](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL5163573.json).

0.1 × Kennwert = 1.122 nM → 0.090909 und 10 × Kennwert = 112.2 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](tolvaptan-avpr2.json).

### Letrozol → CYP19A1

Reversibler nichtsteroidaler Aromatase-Inhibitor. Hämnahes aktives Zentrum der Aromatase; die Triazolgruppe vermittelt die Wechselwirkung mit dem Häm-Eisen. [10.1007/s10549-007-9696-3, Mechanism of action, nichtsteroidale Aromatasehemmer](https://doi.org/10.1007/s10549-007-9696-3).

`zweizell`, Schritt 8 der [Kandidatendatei](../../../DHTMOL5/ergebnis/kandidaten/ovarialfollikel/kandidat.json). Hemmt die Aromatisierung von Androstendion zu Östron im Granulosazell-Zweig. Die lokale Östrogenbildung aus Androgenvorstufen nimmt ab.

**Sättigung.** Bei festem Substrat und gegebenem Protokoll nähert sich die Enzymhemmung mit steigender Inhibitorkonzentration einem Plateau.

**IC50 18 nM (Mensch, Plazentamikrosomen).** Hemmung der Aromatisierung im mikrosomalen Assay. Das Präparat stammt aus der Plazenta. Die IC50 ist substratabhängig und weder Km noch eine gemessene Follikelantwort. [CHEMBL1787614, Aktivität 6219414, Androstendion-Aromatisierung, Durchfluss-Szintillometrie](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL1787614.json).

0.1 × Kennwert = 1.8 nM → 0.090909 und 10 × Kennwert = 180 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](letrozol-cyp19a1.json).

### Cinacalcet → CASR

Positiver allosterischer CaSR-Modulator. Allosterische Tasche im Sieben-Transmembran-Bündel des CaSR. [10.1038/s41586-024-07055-2, Results, CaSR modulation by cinacalcet](https://doi.org/10.1038/s41586-024-07055-2).

`calcium-pth`, Schritt 1 der [Kandidatendatei](../../../DHTMOL5/ergebnis/kandidaten/nebenschilddruese-hauptzelle/kandidat.json). Verstärkt die CaSR-Antwort auf extrazelluläres Calcium. Bei gegebenem extrazellulärem Calcium kann die PTH-Freisetzung abnehmen.

**Kooperativität.** Der Modulator verändert die Wirkung von Calcium auf CaSR. Positive allosterische Kopplung und der empirische Hill-Exponent sind unterschiedliche Größen.

**EC50 80 nM (humaner CaSR in CHO-Zellen des Chinesischen Hamsters).** Halbmaximale positive Modulation des Reporter-Signals. Die EC50 gilt für die Assaybedingungen und beschreibt keine Calcium-Affinität oder direkte PTH-Kurve. [CHEMBL2352375, Aktivität 12719037, Luciferase-Reporterassay unter den publizierten Assaybedingungen](https://www.ebi.ac.uk/chembl/api/data/assay/CHEMBL2352375.json).

0.1 × Kennwert = 8 nM → 0.090909 und 10 × Kennwert = 800 nM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](cinacalcet-casr.json).

### Denosumab → TNFSF11

RANKL-neutralisierender Antikörper. Extrazellulärer Bereich von RANKL mit Überlappung zur OPG-Bindungsregion. [Fachinformation, Results, Denosumab epitope and OPG binding site](https://pmc.ncbi.nlm.nih.gov/articles/PMC4196153/).

`knochenumbau-signal`, Schritt 4 der [Kandidatendatei](../../../DHTMOL4/ergebnis/kandidaten/knochenumbau/kandidat.json). Bindet RANKL und vermindert seine Verfügbarkeit für RANK. Die osteoklastäre Differenzierung und Knochenresorption nehmen ab.

**Sättigung.** Die Bindungsbelegung nähert sich im vereinfachten Gleichgewicht einer Sättigung. Das Modell abstrahiert Antikörpervalenz und Ligandenverbrauch.

**Kd 3 pM (humanes RANKL, Gleichgewichtsbindung in Lösung).** Fraktionell belegtes RANKL im idealisierten Bindungsmodell. Kd verankert ausschließlich die Bindungsrechnung. Die Belegung ist ein Lehrproxy für Ligandensequestrierung und keine funktionelle IC50 der Knochenresorption. [10.1359/jbmr.081112, Results, Bindungsaffinität zu humanem RANKL; nachgeführt in PMC4291103, Abschnitt zur RANKL-Denosumab-Interaktion](https://doi.org/10.1359/jbmr.081112).

0.1 × Kennwert = 0.3 pM → 0.090909 und 10 × Kennwert = 30 pM → 0.909091. Werte sind normierte Lehrrechnungen mit n = 1. [Paardaten](denosumab-tnfsf11.json).
