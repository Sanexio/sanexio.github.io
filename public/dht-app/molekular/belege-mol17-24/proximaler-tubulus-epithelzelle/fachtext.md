# Epithelzelle des frühen proximalen Tubulus

Die Zelle ergänzt den Lehrversuch zum renalen Glukosetransport um die gerichtete Rückresorption nach der glomerulären Filtration.

Präparatanker `nierenkoerperchen-pas`, Lehrversuch `renal-glucose-transport`.

## Moleküle

- **SLC5A2** (HGNC:11037, P31639). SGLT2 koppelt die Aufnahme von D-Glukose an den Einstrom von Na⁺. [UniProtKB](https://rest.uniprot.org/uniprotkb/P31639.json), [HGNC](https://rest.genenames.org/fetch/symbol/SLC5A2).
- **SLC2A2** (HGNC:11006, P11168). GLUT2 vermittelt erleichterten Glukosetransport entlang des Konzentrationsgefälles. [UniProtKB](https://rest.uniprot.org/uniprotkb/P11168.json), [HGNC](https://rest.genenames.org/fetch/symbol/SLC2A2).

- Humanes SGLT2 im HEK293T-Expressionssystem, Glukoseaffinität bei 37 °C. [Hummel et al.](https://pubmed.ncbi.nlm.nih.gov/20980548/)
- SGLT2 als Na⁺/Glukose-Cotransporter des frühen proximalen Tubulus. [Kanai et al.](https://pubmed.ncbi.nlm.nih.gov/8282810/)
- SGLT2 und GLUT2 im humanen proximalen Tubuluszellmodell. [Rahmoune et al.](https://pubmed.ncbi.nlm.nih.gov/16306358/)

## Rechenbeispiele

Formel `glukose / (affinitaet + glukose)`. Die Rechnung verwendet eine normierte Sättigung bei festem Na⁺ und entspricht weder dem Transportmaximum der ganzen Niere noch einer Plasmaglukose-Norm.

Ein populationsbezogener Human-Normbereich lässt sich aus dieser Rechnung nicht ableiten. Die Bereiche unten gelten für die jeweils angegebene Messung, Referenzsequenz oder Simulation.

- `glukose` · 0 bis 20 mmol/l, Referenz 5 mmol/l. Gewählte nichtnegative Lehrspanne um die gemessene apparente Affinität. [Hummel et al.](https://pubmed.ncbi.nlm.nih.gov/20980548/)
- `affinitaet` · 5 bis 5 mmol/l, Referenz 5 mmol/l. Apparenter Messwert des Expressionssystems, als feste Modellreferenz. [Hummel et al.](https://pubmed.ncbi.nlm.nih.gov/20980548/)

| Eingabe | Ergebnis |
|---|---|
| glukose = 2.5 mmol/l | 0.3333333333 V/Vmax |
| glukose = 5 mmol/l | 0.5 V/Vmax |
| glukose = 20 mmol/l | 0.8 V/Vmax |

## Präparat

PAS-Einzelfeld mit zentralem Glomerulus und angeschnittenen kortikalen Tubuli am Rand; einige Profile zeigen einen kräftig PAS-positiven, unscharfen Lumenrand. Lumenrand und Lage sind Gewebekontext; das S1-Segment und die beiden Transporter sind im Schnitt nicht separat bestimmt.

Urheberangabe Ed Uthman. [Präparat und Lizenzbeleg](https://commons.wikimedia.org/w/index.php?title=File%3ARenal_corpuscle.jpg&oldid=1169699482) · [Lizenz CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
