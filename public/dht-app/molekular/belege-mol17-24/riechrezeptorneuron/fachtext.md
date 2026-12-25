# Riechrezeptorneuron

Riechrezeptorneurone übersetzen Duftstoffbindung über cAMP und ziliäre Ionenkanäle in ein elektrisches Signal.

Der H&E-Ausschnitt verankert das Neuron im Riechepithel. Der Lehrversuch zeigt Adaptation auf Wahrnehmungsebene. Die molekulare Kurve beschreibt einen getrennten Membranpatch-Versuch.

- Aktivierte Adenylylcyclase bildet cAMP.
- cAMP öffnet den CNG-Kanal aus A2, A4 und B1b.
- Der offene CNG-Kanal lässt Ca²⁺ einströmen.
- Ca²⁺ öffnet ANO2. Unter dem olfaktorischen Chloridgradienten verstärkt Cl⁻-Ausstrom die Depolarisation.
- Ca²⁺/Calmodulin hemmt den cAMP-aktivierten Strom rasch über den heteromeren Kanal mit CNGB1b.

## Zeitkurve

Die Kurve zeigt den verbleibenden Anteil der schnellen, isoliert normierten Stromkomponente im Calcium-Calmodulin-Versuch. Der Gesamtstrom enthält zusätzlich eine langsame Komponente. Die Versuchskonzentrationen sind Randbedingungen des Patches.

`2.718281828459045 ** (-t / tau)` ergibt 1 (Restanteil der schnellen Stromkomponente).

| Parameter | Einheit | Ausgangswert | Bereich | Bedeutung |
| --- | --- | --- | --- | --- |
| tau | s | 1.1 | 1.1–1.1 | Zentraler Schätzwert der schnellen Komponente, fest im Lehrmodell. |
| t | s | 1.1 | 0–5.5 | Lehrfenster für den schnellen Abfall bis fünf Zeitkonstanten. |

- Ergebnisse: exzidierte Membranpatches aus Wildtyp-Maus-Riechneuronen, 100 nM Calmodulin und 100 µM Ca²⁺, schnelle Hemmkomponente τ = 1,1 ± 0,1 s. [Loss of CNGB1 Protein Leads to Olfactory Dysfunction and Subciliary CNG Channel Trapping](https://pmc.ncbi.nlm.nih.gov/articles/PMC2885922/)
- Abstract: Ligandenbindung und Aktivierung rekombinanter olfaktorischer CNG-Kanäle. [Differential regulation by cyclic nucleotides of CNGA4 and CNGB1b](https://pubmed.ncbi.nlm.nih.gov/22786723/)
