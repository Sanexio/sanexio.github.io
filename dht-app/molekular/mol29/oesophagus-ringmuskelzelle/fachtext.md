# Glatte Ringmuskelzelle des distalen Ösophagus

Die glatten Myozyten der inneren Ringmuskelschicht liegen in der Muscularis externa.
Braverman et al. entnahmen die Streifen der distalen Ringmuskulatur (LEC) etwa
1–2 cm proximal des Magens. M2 und M3 sind in dieser Dissektion nachgewiesen.
Die funktionelle Analyse weist auf eine überwiegend M3-vermittelte Kontraktion
hin. [Primärstudie, Dissektion, Tabelle 1 und Diskussion](https://pmc.ncbi.nlm.nih.gov/articles/PMC2670594/)

Verbindungsart Kombination. Das Zellmodell ergänzt die ösophageale Impedanz-Transitmessung um die cholinerge Aktivierung der glatten Ringmuskulatur. Die Belegungskurve und der Bolustransit beschreiben verschiedene Messgrößen auf Zell- und Organebene.

## Sättigung der M3-Belegung

Sättigung. Das Gleichgewichtsmodell beschreibt die Belegung von M3 durch den Muskarinagonisten Bethanechol. Die Studie verwendete K_A = 110 µmol/L aus M3-dominierten humanen Astrozytomzellen für ihre Belegungsrechnung. Die M3-Belegung ist eine dimensionslose Modellgröße. Die isometrisch gemessene Muskelspannung ist eine eigene Messgröße.

| Parameter | Einheit | Ausgangswert | Bereich | Fundstelle |
| --- | --- | ---: | --- | --- |
| M3-Affinitätsparameter `Kd` | µmol/L | 110 | 110–110, fester Referenzwert | [Abb. 4 und Abschnitt zur Belegungsrechnung](https://pmc.ncbi.nlm.nih.gov/articles/PMC2670594/) |
| Bethanechol-Konzentration `L` | µmol/L | 110 (= Kd) | 0,01–10.000, oberer Wert bei Bedarf | [Methods, Bethanechol Response Curves](https://pmc.ncbi.nlm.nih.gov/articles/PMC2670594/) |

Abruf der Parameter am 2026-12-24. Der verwendete Affinitätsparameter von
1,1 × 10⁻⁴ mol/L entspricht 110 µmol/L. Das Dosisintervall entspricht
10⁻⁸ bis bei Bedarf 10⁻² mol/L im Streifenexperiment.

`kinetik.js`, `calculations['gr-halb']` ruft die allgemeine
Gleichgewichtsbindung `binding({L, Kd})` auf. Bei L = 55 µmol/L liefert
55/(110+55) = 1/3, bei 110 µmol/L 1/2 und bei 220 µmol/L 2/3. Die drei
Konzentrationen sind Rechenstützstellen der Kurve.

## Humane Rezeptorkennungen

- CHRM3 · [HGNC:1952](https://rest.genenames.org/fetch/symbol/CHRM3) · [P20309](https://rest.uniprot.org/uniprotkb/P20309.json)
- CHRM2 · [HGNC:1951](https://rest.genenames.org/fetch/symbol/CHRM2) · [P08172](https://rest.uniprot.org/uniprotkb/P08172.json)

HGNC und UniProtKB wurden am 2026-12-24 direkt abgeglichen. Der Nomenklaturnachweis
ergab jeweils Approved, der Proteinnachweis einen begutachteten humanen
Swiss-Prot-Eintrag.

## Präparat

Übersicht der distalen Muscularis externa. Rosa Bündel mit länglichen und quer getroffenen Muskelprofilen liegen beiderseits einer hellen Bindegewebszone. Die Zuordnung zu glatter Ring- und Längsmuskulatur folgt der annotierten Atlasbeschreibung. Das Bild zeigt den Gewebekontext der Zelle.

GTEx (NIH Common Fund), Miniatur adaptiert von HistoPráctica. [Bild- und Lizenznachweis](https://histopractica.online/lamina/gtex-esofago-muscular/) ·
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Bilddatei](https://histopractica.online/atlas-thumbs/gtex-esofago-muscular.webp?v=1).
Abruf und Sichtprüfung am 2026-12-24, 480 × 320 Pixel, unverändert übernommen.
SHA-256 `3ea45497751b5335bf2cf298945581e4cd8b51ebacb9008275513c3dde3932d1`.
