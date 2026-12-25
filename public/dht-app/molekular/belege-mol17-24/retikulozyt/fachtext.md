# Retikulozyt

Der Retikulozyt gibt dem vorhandenen Produktionsindex-Lehrversuch einen Zellbezug zur erythroiden Reifung.

Der kernlose erythroide Vorläufer des reifen Erythrozyten kann noch RNA und abzubauende Organellen enthalten. Mausversuche zeigen eine Beteiligung von NIX an der Entfernung von Mitochondrien.

## Moleküle

- TFRC (HGNC:11763, P02786). CD71 vermittelt Transferrinaufnahme und dient als Marker unreifer erythroider Zellen. Kanonische Sequenzlänge 760 Aminosäurereste. [UniProtKB](https://rest.uniprot.org/uniprotkb/P02786.json)

- BNIP3L (HGNC:1085, O60238). NIX fördert im Mausmodell die Entfernung von Mitochondrien während der Retikulozytenreifung. Kanonische Sequenzlänge 219 Aminosäurereste. [UniProtKB](https://rest.uniprot.org/uniprotkb/O60238.json)

## Rechenbeispiele

Das DHT-Lehrmodell korrigiert auf 45 % Referenzhämatokrit und dividiert durch einen angenommenen Reifefaktor. Reglerbereiche sind Lehrannahmen.

Formel `anteil * haematokrit / 45 / reifefaktor`.

Human-Normbereich: Für diese Rechengröße wird kein klinischer Referenzbereich abgeleitet.

- `anteil` in %, 0.5 bis 12, Ausgangswert 6. Regler für den gemessenen Anteil. [Quelle](https://www.jci.org/articles/view/106001)

- `haematokrit` in %, 15 bis 50, Ausgangswert 30. Regler für den Hämatokrit. [Quelle](https://www.jci.org/articles/view/106001)

- `reifefaktor` in dimensionslos, 1 bis 2.5, Ausgangswert 2. Regler zur Modellierung der Verweildauer. [Quelle](https://www.jci.org/articles/view/106001)

- anteil = 6 ergibt 2 dimensionsloser Index.

- haematokrit = 45 ergibt 3 dimensionsloser Index.

- reifefaktor = 1 ergibt 4 dimensionsloser Index.

## Präparat

Supravital gefärbter Blutausstrich mit türkisen Zellen und dunkelblauen körnigen oder fädigen RNA-Resten in einzelnen Zellen. Die RNA-Reste sind ein Färbebefund.

[Foto und Lizenz](https://commons.wikimedia.org/wiki/File:Reticulocytes_Human_Blood_Supravital_Stain.jpg)

## Fachquellen

- Sandoval et al., Ergebnisse, CD71-positive Retikulozyten und mitochondriale Entfernung im Mausmodell. [Quelle](https://pmc.ncbi.nlm.nih.gov/articles/PMC2570948/)

- DHT SAMMEL40 · reticulocyte-production-index, DHT-Regler und Formel; Primärstudie zu verlängerter Reifung als fachlicher Hintergrund. [Quelle](https://www.jci.org/articles/view/106001)
