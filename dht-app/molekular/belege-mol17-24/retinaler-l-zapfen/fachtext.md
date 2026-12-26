# L-Zapfen der Netzhaut

Der L-Zapfen ergänzt den Lehrversuch zu Optik und Pupillenreflex um den molekularen Lichtempfang in der Netzhaut.

Präparatanker `netzhaut-he`, Lehrversuch `vision`.

## Moleküle

- **OPN1LW** (HGNC:9936, P04000). Das L-Opsin bildet mit Retinal ein langwellenempfindliches Sehpigment. [UniProtKB](https://rest.uniprot.org/uniprotkb/P04000.json), [HGNC](https://rest.genenames.org/fetch/symbol/OPN1LW).
- **GNAT2** (HGNC:4394, P19087). Die α-Untereinheit des Zapfen-Transducins koppelt aktiviertes Pigment an die nachgelagerte Phosphodiesterase. [UniProtKB](https://rest.uniprot.org/uniprotkb/P19087.json), [HGNC](https://rest.genenames.org/fetch/symbol/GNAT2).

- Humaner L-Zapfen und Zeit bis zum Maximum nach schwachem Lichtblitz. [Schnapf et al.](https://pubmed.ncbi.nlm.nih.gov/3808045/)
- Humane Mikrospektrophotometrie der Sehpigmente, Variation der L-Klasse. [Dartnall et al.](https://pubmed.ncbi.nlm.nih.gov/6140680/)

## Rechenbeispiele

Formel `latenz / 1000`. Die Umrechnung nutzt den in der Studie berichteten Zeitbereich für Zapfenantworten auf einen schwachen Lichtblitz. Er ist kein populationsweiter Human-Normbereich und liefert keine vollständige Zeitkurve.

Ein populationsbezogener Human-Normbereich lässt sich aus dieser Rechnung nicht ableiten. Die Bereiche unten gelten für die jeweils angegebene Messung, Referenzsequenz oder Simulation.

- `latenz` · 50 bis 100 ms, Referenz 75 ms. Berichtetes Messintervall für humane Zapfen nach schwachem Blitz; 75 ms als rechnerischer Mittelpunkt. [Schnapf et al.](https://pubmed.ncbi.nlm.nih.gov/3808045/)

| Eingabe | Ergebnis |
|---|---|
| latenz = 50 ms | 0.05 s |
| latenz = 75 ms | 0.075 s |
| latenz = 100 ms | 0.1 s |

## Präparat

H&E-Einzelfeld mit Außensegmentzone links und mehreren Kernschichten. L-, M- und S-Zapfen können in diesem Präparat morphologisch nicht nach Opsin getrennt werden.

Urheberangabe Librepath. [Präparat und Lizenzbeleg](https://commons.wikimedia.org/wiki/File:Retina_--_very_high_mag.jpg) · [Lizenz CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
