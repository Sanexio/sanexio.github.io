# Foveoläre Magenschleimzelle

Die Zelle ergänzt den DHT-Lehrversuch zur Säuresekretion um die schleimbildende Oberfläche des Magens.

Präparatanker `magen`, Lehrversuch `gastric-titratable-acid-output`.

## Moleküle

- **MUC5AC** (HGNC:7515, P98088). MUC5AC ist ein gelbildendes Muzin der oberflächlichen Magenschleimhaut. [UniProtKB](https://rest.uniprot.org/uniprotkb/P98088.json), [HGNC](https://rest.genenames.org/fetch/symbol/MUC5AC).
- **TFF1** (HGNC:11755, P04155). TFF1 kommt mit MUC5AC in oberflächlichen Zellen vor; beide Proteine wurden in humanem Magenschleim miteinander assoziiert gefunden. [UniProtKB](https://rest.uniprot.org/uniprotkb/P04155.json), [HGNC](https://rest.genenames.org/fetch/symbol/TFF1).

- TFF1 und MUC5AC in humaner oberflächlicher Magenschleimhaut. [Ruchaud-Sparagano et al.](https://pubmed.ncbi.nlm.nih.gov/15289936/)
- Immunhistochemische Lokalisation des gastralen Oberflächenmuzins MUC5AC. [Ho et al.](https://pubmed.ncbi.nlm.nih.gov/7657101/)

## Rechenbeispiele

Formel `ketten * (ende - start + 1)`. Die Positionsrechnung zählt die reife TFF1-Kette inklusive beider Grenzen. Die gewählten Kettenzahlen sind Zählbeispiele ohne Aussage über physiologische Oligomere, Sekretkonzentrationen oder MUC5AC:TFF1-Stöchiometrie.

Ein populationsbezogener Human-Normbereich lässt sich aus dieser Rechnung nicht ableiten. Die Bereiche unten gelten für die jeweils angegebene Messung, Referenzsequenz oder Simulation.

- `ketten` · 1 bis 3 Ketten, Referenz 1 Ketten. Ganzzahlige Szenarien zur Sequenzzählung. [UniProtKB](https://rest.uniprot.org/uniprotkb/P04155.json)
- `start` · 25 bis 25 Sequenzposition, Referenz 25 Sequenzposition. Erster Rest der reifen Referenzkette. [UniProtKB](https://rest.uniprot.org/uniprotkb/P04155.json)
- `ende` · 84 bis 84 Sequenzposition, Referenz 84 Sequenzposition. Letzter Rest der reifen Referenzkette. [UniProtKB](https://rest.uniprot.org/uniprotkb/P04155.json)

| Eingabe | Ergebnis |
|---|---|
| ketten = 1 Ketten | 60 Aminosäurereste |
| ketten = 2 Ketten | 120 Aminosäurereste |
| ketten = 3 Ketten | 180 Aminosäurereste |

## Präparat

H&E-Einzelfeld der Korpusschleimhaut mit hellen apikalen Schleimkappen am Lumen und entlang der Foveolae oberhalb der tieferen Drüsen. Der Schnitt zeigt die Lage und Morphologie; MUC5AC und TFF1 stammen aus molekularen Quellen.

Urheberangabe Nephron. [Präparat und Lizenzbeleg](https://commons.wikimedia.org/wiki/File:Normal_gastric_mucosa_intermed_mag.jpg) · [Lizenz CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
