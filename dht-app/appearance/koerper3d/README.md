# DHT247KOERPER1

## Katalog und Budget

[katalog.json](katalog.json) enthält neun Referenzen in medizinischer Reihenfolge.
Ränge 1–2 tragen die vorhandenen erwachsenen Anatomien beider Geschlechter.
Ränge 3–7 erweitern um Kind, Jugend, hohes Alter, Adipositas und Kachexie.
Ränge 8–9 ergänzen die weibliche Pubertätsreferenz und die gluteofemorale Fettverteilung.
Alter und Kohorten sind bewusst gewählte Referenzfälle. Die Profile sind fiktiv.

Der Tarif ist offen. Der gemeldete Artlist-MCP-Status lautet `needs authentication`.
Bei einem gemessenen einheitlichen Tarif T pro Körper sind höchstens
`floor(75000 / T)` Anfragen finanzierbar, begrenzt auf neun Ränge und das
verfügbare Konto-Kontingent. Die folgende Tabelle zeigt mathematische Obergrenzen
für den Stückpreis, keine Anbieterpreise. Erzeugte und fachlich abgenommene Modelle
werden getrennt gezählt. Wiederholungen und Ausschuss können Credits verbrauchen.

| Durch Rang | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Höchstens Credits pro Modell | 75.000 | 37.500 | 25.000 | 18.750 | 15.000 | 12.500 | 10.714 | 9.375 | 8.333 |

## Betrieb

`python3 -B pipeline.py` listet den Plan offline. `--ausfuehren` ohne
`--anzahl N --freigabe N` ergibt Exitcode 2. Nach separatem Startauftrag und mit
eingerichtetem, geprüftem Adapter für die zwei zwingenden Ränge:

```sh
python3 -B pipeline.py --ausfuehren --anzahl 2 --freigabe 2 --artlist-adapter /pfad/zum/artlist-adapter
```

Der Adapter kann auch über `DHT_ARTLIST_ADAPTER` gesetzt werden. Der Aufruf
verwendet das geprüfte AVATAR1-Muster (JSON auf stdin, JSON auf stdout, Fehler
als Exit ungleich 0). Dies ist der lokale Adaptervertrag, kein bestätigtes
Artlist-MCP-Schema. Die MCP-Anbindung muss mit echten Tool-Schemas geprüft werden,
sobald der Kanal verfügbar ist. Die Pipeline selbst meldet fehlenden Adapter vor
einem Auftrag.

- `action=get_generation_cost` erhält `provider=Artlist`,
  `task=generate_3d_model`, `format=glb` und `count`. Der Adapter ruft das
  gleichnamige MCP-Tool für exakt diese 3D-Konfiguration auf und bestätigt
  `provider`, `task`, `credits_per_model`, `available_credits` und `quote_id`.
  Der Vertrag verlangt einen bestätigten Stückpreis mit wirksamer Preisobergrenze.
- `action=generate_3d_model` erhält zusätzlich `id`, `prompt`, `output`,
  `quote_id` und `max_credits`. Der Adapter muss vor dem Aufruf Preisbindung,
  Einzelerzeugung und das GLB-Format sicherstellen. Bei fehlender Anbieterfunktion
  meldet er einen Fehler. Die Antwort liefert `provider`, `id`, `credits`,
  `generation_id`, `date` (ISO-Kalenderdatum) und die tatsächliche `license`.
  Der Adapter legt das GLB unter dem übergebenen Ausgabepfad ab.
- Die Pipeline rechnet den angefragten Batch vor dem ersten Auftrag gegen
  Konto-Kontingent und kumulativ verbleibendes Budget. Sie schreibt für jeden
  gültigen Kandidaten Prompt, tatsächliche Credits, Datum, Lizenz und Prüfsumme
  nach [provenance.json](provenance.json). Erfasste Modelle behalten ab Werk den
  Status „Fachabnahme offen“.
- Bei unklarem Auftragsstatus bleibt `.artlist-auftrag/` als Sperre bestehen.
  Mit dem Anbieterbeleg Betrag, Generierungs-ID, Datei und Provenienz
  abgleichen und angefallene Credits im selben Projektbudget verbuchen, bevor
  ein weiterer Auftrag läuft. Ungeklärte Aufträge dürfen nicht erneut ausgelöst werden.

## Abnahme vor Einbau

1. **Datei.** Selbstenthaltenes GLB 2.0 mit Geometrie, höchstens 20 MiB pro
   Modell als vorläufige DHT-Liefergrenze. Der Import muss ohne fehlende Texturen,
   ungültige Indizes, degenerierte Dreiecke, Löcher oder doppelte Körperteile
   gelingen. Pipeline prüft Container und eingebettete Ressourcen. Vollständigen
   GLB-Validator und DHT-Import zusätzlich ausführen. Herkunft, Lizenz und
   SHA-256 müssen zum gelieferten Artefakt passen.
2. **Pose und Koordinaten.** Anatomischer Stand mit Handflächen vorn als
   definierte Registrierpose. Gelenkwinkel werden separat gegen Neutral-Null
   erhoben (Schulter, Ellenbogen, Hüfte, Knie und Sprunggelenk, höchstens 5°
   Abweichung von dokumentierten Registrierwinkeln). Kopf in Frankfurter
   Horizontaler, beide Sohlen auf der Bodenebene, +Y oben, +Z vorn, Meter,
   Bodenmitte als Ursprung. Abweichende Pose, Maßstabsfehler oder gespiegelte
   Seitigkeit sperren den Einbau.
3. **Proportionen.** Vor dem Vergleich pro Referenz Alter, Geschlechtskohorte,
   Körperform, Messdefinition, Quelle, Zielbereich und Messunsicherheit
   festschreiben. Vertex–Menton durch Standhöhe, Sitzhöhe durch Standhöhe,
   Oberarm, Unterarm, Ober- und Unterschenkel beidseits, biakromiale und
   biiliakale Breite sowie Thoraxbreite und -tiefe aus Landmarken messen.
   Analog Brustkorb und Weichteilumfänge bei definiertem Messniveau beurteilen.
   Ein Maß außerhalb seines vorab belegten Zielbereichs oder eine fehlende
   maßgleiche Referenz sperrt die Freigabe. Perzentile einzelner Maße belegen
   keine gemeinsame Körperform. Beckeneingang und Skelettbreite am Knochen
   beurteilen. Fettverteilung und Organlage separat belegen.
4. **Registrierung.** Je 4.716 IDs des Ausgangskatalogs Zielstatus protokollieren
   (belegte Meshzuordnung, belegter räumlicher Anker, anatomisch nicht zutreffend,
   offene Zuordnung). Zuordnung über stabile DHT-ID, Seite, Meshknoten/Anker,
   Transformation und Herkunft. Beidseits mindestens Schulter, Becken, Knie,
   Sprunggelenk und Hand testen, zusätzlich Wirbel, Organlage und Nervenverlauf
   gegen Referenznetz prüfen. Grenzwerte pro System vorab anhand Auflösung und
   Referenzfehler bestimmen. Falsche oder spiegelverkehrte Zuordnungen,
   ungelöste Pflichtanker und Verlust vorhandener Strukturzugriffe sperren den
   Einbau. Lose Anker dürfen keine Eigengeometrie vortäuschen.
5. **Vorher/Nachher.** Gegen `06def79` dieselben Arbeitsschritte ausführen.
   Bereits beantwortbare Fragen müssen auf denselben Pfaden bis zum Ziel
   erreichbar bleiben. Männliche und weibliche Ausgangsfigur, Namenssuche,
   Organzoom samt Gewebeprofil, Nerven-/Muskelverweise, Molekülzoom und
   Stoffmodell prüfen. Basiswerte sind 4.716 IDs, 345 Datenzeilen, 82
   Histologieprofile, 213 Organverweise, 210 Nerven, 343 von 884 Muskel-IDs
   mit auflösbarem Nervverweis, 81 Molekularpakete und 37,00 °C. Keine neue
   unerreichbare Antwort oder neue Laufzeitfehler gegenüber dem Vorher-Stand.
   Zuordnungsprotokoll, Messblatt und Funktionsvergleich je Kandidat abzeichnen.

### Maßgrundlagen

Bei Snyder (Kopfhöhe S. 174, Standhöhe S. 66–67) beträgt der Quotient der
Kohortenmittelwerte bei 6 Jahren weiblich 18,1 / 114,2 = 15,8 % und bei
13 Jahren männlich 20,4 / 154,1 = 13,2 %. Bei 13 Jahren weiblich ergeben
sich 20,2 / 155,1 = 13,0 %. Das sind Vergleichspunkte aus historischen
Stichproben. Individuelle Verhältnisverteilungen erfordern gepaarte Daten.
Snyder liefert für Kinder und Jugendliche auch Segment- und Breitenmaße.
Für Erwachsene ANSUR-II-Messdefinitionen und kohortenpassende Daten
verwenden. Kopflänge in sagittaler Richtung darf nicht als Kopfhöhe
übernommen werden. Falls das Kopfmaß in der ausgewählten Erwachsenentabelle
fehlt, Vertex–Menton und Standhöhe gemeinsam aus geeigneter 3D-Referenz erheben.
NHANES ergänzt Altersdaten zu Standhöhe, Segmentlängen und Umfängen.
BLSA belegt die altersbezogene Veränderung der Standhöhe. Für Adipositas
zusätzlich die Fettverteilung und für Kachexie den Muskelverlust samt Verlauf
an einer medizinischen Referenz bestätigen. Wo ein kohortenpassender
Messbereich fehlt, bleibt das Messblatt bis zur Quellenprüfung offen.

- [Snyder et al., Anthropometry of Infants, Children, and Youths to Age 18](https://mreed.umtri.umich.edu/mreed/downloads/anthro/child/Snyder_1977_Child.pdf)
- [Gordon et al., ANSUR II](https://ntrl.ntis.gov/NTRL/dashboard/searchResults/titleDetail/ADA611869.xhtml)
- [NCHS, NHANES Anthropometric Reference Data 2015–2018](https://stacks.cdc.gov/view/cdc/100478/cdc_100478_DS1.pdf)
- [Sorkin et al., BLSA](https://doi.org/10.1093/aje/150.9.969)
- [Fearon et al., Konsensus zu Tumorkachexie](https://pubmed.ncbi.nlm.nih.gov/21296615/)

### Bekannte Geometrielücken

| Befund | Beitrag eines Körpermodells | Erforderliche Arbeit je ID |
|---|---|---|
| GESCHLECHT1, 168 weibliche Eigengeometrien fehlen im DHT | Weiblicher Träger liefert umgebende Kontur und Registrierlandmarken | Existierende Eigen-/Teilnetze übernehmen und zuordnen. Am distalen Humerus Vollständigkeit prüfen. Weibliche Harnröhre, Schilddrüse und Nebennieren benötigen nachgewiesene Einzelgeometrien. |
| ZUORDNUNG1, 134 weitere weibliche Geometrielücken | Referenzraum für Einbau und Kontrolle | 70 passende Denver-Einzel-/Teilnetze prüfen und zuordnen. Bei 64 ist kein separat nutzbares Eigenmesh belegt. Erst Quelle, Granularität und Seitigkeit klären, dann gegebenenfalls separat modellieren. |
| ZUORDNUNG2, 4.011 klassifizierte IDs | Träger kann eine Lagebeziehung sichtbar machen | Bei 31 von 65 Paaren mit fehlendem Web-Verweis liegt Geometrie vor, etwa weiblicher Atlas/C1. Bei 34 Paaren fehlt der Nachweis eines männlichen Eigenmeshs. Bei weiteren 2.872 IDs ist Eigenständigkeit oder Gegenstück offen. Doppelregistrierungen und gemeinsame Netze brauchen Katalogprüfung. |

Ein Oberflächenkörper schließt **keine dieser belegten Eigenmesh-Lücken allein**.
Er kann fehlende Oberflächenanker und den Referenzrahmen liefern. Ein Körper
mit separat identifizierbaren, quellengeprüften Netzen könnte nach Einzelabnahme
genau diese jeweiligen Lücken schließen. Organe, Gefäße, Nerven und Muskeln
brauchen ihren eigenen geometrischen und semantischen Nachweis. Histologie-
und Molekularprofile bleiben über Struktur- und Organ-IDs angebunden.
Die drei Vorlaufzählungen haben unterschiedliche Bezugsgrößen und ergeben
keine belastbare Gesamtsumme.
