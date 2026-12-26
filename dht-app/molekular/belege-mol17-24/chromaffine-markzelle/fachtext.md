# Chromaffine Nebennierenmarkzelle

Chromaffine Zellen geben Katecholamine durch Ca²⁺-abhängige Fusion dichter Sekretgranula ab.

Das Markfoto zeigt Zellstränge und Gefäßräume als Gewebekontext. Der Metanephrin-Lehrversuch knüpft auf Organebene über Metaboliten der Katecholamine an.

- Ein Ca²⁺-Anstieg aktiviert Synaptotagmin-1 als Sensor schneller Fusion.
- Synaptobrevin-2 bildet mit SNAP-25 und Syntaxin den SNARE-Komplex.
- SNARE-vermittelte Membranfusion gibt Granuluminhalt ab.

## Zeitkurve

Modelliert den normierten schnellen Anteil eines exozytotischen Bursts nach seinem Beginn. Die Zeitkonstante stammt aus einem Maus-Überexpressionsversuch. Latenz, langsame Komponenten und erneute Granularekrutierung liegen außerhalb dieses Teilmodells.

`1 - 2.718281828459045 ** (-t / tau)` ergibt 1 (Anteil des schnellen Bursts).

| Parameter | Einheit | Ausgangswert | Bereich | Bedeutung |
| --- | --- | --- | --- | --- |
| tau | ms | 18.6 | 18.6–18.6 | Publizierter zentraler Schätzwert, fest im Lehrmodell. |
| t | ms | 18.6 | 0–93 | Lehrfenster bis fünf Zeitkonstanten, ab Beginn der schnellen Komponente. |

- Ergebnisse: schneller Burst mit τ = 18,6 ± 2,1 ms bei SYT1-Überexpression in Maus-Chromaffinzellen und 25,9 ± 2,5 µmol/L intrazellulärem Ca²⁺ nach Lichtblitz. [Different Effects on Fast Exocytosis Induced by Synaptotagmin 1 and 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6674391/)
- Ergebnisse: Beiträge beider Sensoren zu unterschiedlich schnellen Freisetzungskomponenten in Chromaffinzellen. [Synaptotagmin-1 and -7 are functionally overlapping Ca²⁺ sensors](https://pmc.ncbi.nlm.nih.gov/articles/PMC2268838/)
