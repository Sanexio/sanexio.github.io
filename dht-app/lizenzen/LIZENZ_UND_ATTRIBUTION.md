# BodyParts3D · Lizenz und Namensnennung

**BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.**

DBCLS führt den Datensatz seit dem 27.02.2025 unter CC BY 4.0. Dieser
Nachweis gilt für die hier ausgelieferten neuen Präparate aus dem Abruf am
**24.12.2026** (Abrufbeleg des Manifests `2026-12-24T13:18:59Z`).
[DBCLS-Lizenzseite](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) ·
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ·
[Quellbeschreibung](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html)

Die OBJ-Netze wurden in GLB konvertiert. Die Konvertierung transformiert
die Koordinaten von Millimetern in Meter und richtet Y nach oben aus.
Die App verwendet ausgewählte ISA-GLBs und färbt sie für die Lehransicht.
Die Namenszuordnung zu TA2 ist in `namen/dht-belegt.tsv` belegt.

## Paketprüfsummen

Die folgenden SHA-256-Werte wurden beim Abruf gemessen und stammen aus
`quelle-20261224T131124Z/HOLEN_MANIFEST.tsv`.

| Archiv | Bytes | SHA-256 |
| --- | ---: | --- |
| [isa_BP3D_4.0_obj_99.zip](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip) | 142717267 | `ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793` |
| [partof_BP3D_4.0_obj_99.zip](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_BP3D_4.0_obj_99.zip) | 64785437 | `1fba9424c85fafa28ccebf939fd4a6b36cce216f51ae5936f790b0419cccee11` |

## Herz- und Neuropräparate vom 25.12.2026

Die 145 Herzteilnetze und 8 Neuropräparate stammen aus der lokalen,
mit dem Abrufmanifest geprüften ISA-Konvertierung vom 24.12.2026.
Sie übernehmen die GLB-Dateien unverändert aus diesem Lauf. Die App
färbt die Herzteilnetze nach Strukturtyp. Die ältere Archivkopie wurde
für den Vergleich von Quellköpfen und Geometrie gelesen.

### Weibliche Ebenenergänzung (DHT247FRAUVOLL1)

Die Dateien `netze/weiblich-*-ergaenzt.glb` enthalten Ausschnitte der
gleichnamigen DHT-Spendernetze. Die Änderung umfasst eine gemeinsame
räumliche Registrierung an VH_F- und Hüllenpasspunkten, neu berechnete
Normalen und eine Auswahl der ergänzenden Teile. Die originale
Namensnennung und Lizenz der jeweiligen Spenderstruktur gelten auch für
die Ableitung. Die Strukturzuordnung im DHT-Katalog nennt zusätzlich zu
BodyParts3D gegebenenfalls Z-Anatomy und dessen Beitragsquellen.
Siehe [Attribution der Atlasnetze](atlas-attribution.txt),
[Strukturkatalog](strukturkatalog.txt) und [BodyParts3D](bodyparts3d.html).
