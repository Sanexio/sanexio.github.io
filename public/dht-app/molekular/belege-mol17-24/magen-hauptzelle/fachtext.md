# Magenhauptzelle

Magenhauptzellen geben Pepsinogene und gastrische Lipase in das Drüsenlumen ab.

Das Corpuspräparat zeigt die tiefen Drüsenabschnitte. Der Verdauungslehrversuch verbindet die dort produzierte Enzymvorstufe mit der Proteinspaltung im Magenlumen.

- Aus sekretierter Pepsinogen-A-Vorstufe entsteht im sauren Lumen aktives Pepsin.
- Der pH beeinflusst die Aktivität des gebildeten Enzyms.
- Pepsin hydrolysiert Peptidbindungen.

## Schwellenantwort

Das Lehrmodell interpoliert linear zwischen maximaler Aktivität bei pH 2 und der Inaktivitätsgrenze pH 6,5. Es beschreibt bereits gebildetes Pepsin über den gewählten pH-Bereich. Die Messung an Pepsin 3b illustriert die Enzymgruppe. Weder ein PGA3-spezifischer Fit noch die Sekretionsrate wurden daraus abgeleitet.

`(cutoff - ph) / (cutoff - optimum) if ph < cutoff else 0` ergibt 1 (relative Pepsinaktivität).

| Parameter | Einheit | Ausgangswert | Bereich | Bedeutung |
| --- | --- | --- | --- | --- |
| ph | pH | 4.25 | 2–8 | Lehrausschnitt der pH-Achse ab dem Aktivitätsmaximum. |
| optimum | pH | 2 | 2–2 | Gemessenes Aktivitätsmaximum im Assay. |
| cutoff | pH | 6.5 | 6.5–6.5 | Gemessene Inaktivitätsgrenze im Assay. |

- Abb. 1 und Abstract: humanes Pepsin 3b, Aktivitätsmaximum bei pH 2,0 und im Assay inaktiv ab pH 6,5. [Johnston et al. · Activity/stability of human pepsin](https://pubmed.ncbi.nlm.nih.gov/17417109/)
- Abstract: Neusynthese und Sekretion von Pepsinogen in isolierten Magendrüsen. [Pepsinogen synthesis and secretion in isolated gastric glands](https://pmc.ncbi.nlm.nih.gov/articles/PMC498775/)
