# Pankreatische Alphazelle

Die Alphazelle ergänzt das vorhandene Glukosemodell durch die Glukagonseite der Inselregulation und verbindet sie mit der Glukosebereitstellung der Leber.

## Moleküle

Alphazellen sezernieren aus Proglukagon gebildetes Glukagon. Aktionspotenziale öffnen spannungsabhängige Calciumkanäle. Der Calciumeinstrom über P/Q-Kanäle trägt zur Exozytose bei.

- **GCG (HGNC:4191, P01275)**. Glukagon entsteht durch Prozessierung des Proglukagons und fördert in der Leber die Glukosebereitstellung. [Swiss-Prot](https://rest.uniprot.org/uniprotkb/P01275.json)

- **CACNA1A (HGNC:1388, O00555)**. Porenbildende Untereinheit spannungsabhängiger P/Q-Typ-Calciumkanäle. [Swiss-Prot](https://rest.uniprot.org/uniprotkb/O00555.json)



[Primärstudie](https://pmc.ncbi.nlm.nih.gov/articles/PMC2927942/pdf/#page=2)



## Rechenbeispiele

Abb. 4F. Referenzsekretion bei 1 mmol/L Glukose ohne TTX, 12,2 ± 3,8 pg/(Insel·h). Gerechnet wird mit Mittelwert und beiden Grenzen der publizierten Fehlerangabe. 1000 fg entsprechen 1 pg, 60 min entsprechen 1 h. [Zahlenquelle](https://pmc.ncbi.nlm.nih.gov/articles/PMC2927942/pdf/#page=2)



Formel im Modell `rate * 1000 / 60`.



- `rate = 8.4` ergibt 140 fg/(Insel·min). Untere Grenze.

- `rate = 12.2` ergibt 203.333333333 fg/(Insel·min). Mittelwert.

- `rate = 16` ergibt 266.666666667 fg/(Insel·min). Obere Grenze.



Ein klinischer Human-Normbereich für diese Rechengröße ist hier unbelegt. Die Bereiche gelten für die angegebene Studie oder Sequenzannotation.



## Präparat

Eine helle Langerhans-Insel liegt zwischen stärker eosinophilen Azini. Einzelne Alpha- und Betazellen lassen sich in diesem H&E-Feld nicht sicher trennen. Die molekulare Zuordnung folgt den Fachquellen.

[The Human Protein Atlas, CC BY 4.0](https://www.proteinatlas.org/learn/dictionary/normal/pancreas#Normal-pancreas)

Bildzitat zum Human Protein Atlas. Uhlén et al., *Tissue-based map of the human proteome*, Science (2015). [Publikation](https://pubmed.ncbi.nlm.nih.gov/25613900/) · [Lizenz](https://www.proteinatlas.org/about/licence)
