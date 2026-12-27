# DHT247AVATAR1 · Vielfaltskatalog

`katalog.jsonl` enthält pro Zeile eine Figur mit Rang, ID, Dimensionen, anatomischem Grund und fertigem Prompt. Die Ränge bilden aufeinander aufbauende Auswahlstufen. `python3 -B katalogbau.py` reproduziert die Datei. Die Auswahl ist eine Planungsstichprobe für Sichtbarkeit und keine Schätzung von Bevölkerungsanteilen.

| Achse | Ausprägungen und anatomischer Bezug |
|---|---|
| Alter | Kind (3/6/9), Jugendliche (12/15/17), junge Erwachsene (20/25/32), mittleres Alter (40/50/60), hohes Alter (67/74/82), Hochbetagte (86/92/98). Mit dem Wachstum ändern sich relative Segmentlängen, insbesondere Beine und Rumpf. Bei älteren Figuren variieren Haut, Muskelkontur und Haltung. Die Alterswerte sind Katalogstützpunkte. [WHO-Wachstumsstandards](https://www.who.int/news-room/questions-and-answers/item/child-growth-standards), [Körperproportionen im Wachstum](https://pubmed.ncbi.nlm.nih.gov/25423594/). |
| Haut | Sichtbare Palette sehr hell, hell, beige bis hellbraun, mittelbraun, dunkelbraun, sehr dunkelbraun. Der separate Referenzindex I–VI verweist auf Fitzpatricks UV-Reaktionstypen, von leichtem Sonnenbrand ohne Bräunung bis zu sehr geringer Sonnenbrandneigung und starker Pigmentierung. Der Index dient hier als Planungshilfe, die konkrete Farbwahl ist redaktionell. Aus dem Bild sind UV-Reaktion, Ethnizität und Herkunft nicht ableitbar. Pigmentierung verändert den Kontrast von Hautmerkmalen wie Vitiligo und Narben. [Fitzpatrick 1988](https://doi.org/10.1001/archderm.1988.01670060015008), [NIAMS Vitiligo](https://www.niams.nih.gov/health-topics/vitiligo). |
| Körperbau | Schlank, athletisch, kräftig, adipös und kachektisch. Knochenrahmen, Muskelvolumen und Unterhautfett beeinflussen die Außenkontur. Kachexie bezeichnet klinisch ein Syndrom mit Muskelverlust und möglichem Fettverlust. Prompt und Bild beschreiben nur die Außenkontur. [Fearon et al.](https://pubmed.ncbi.nlm.nih.gov/21296615/). |
| Fettverteilung | Gleichmäßig, bauchbetont, hüft-/oberschenkelbetont und gering. Weichteilvolumen verändert Taille, Bauchprofil und Hüftkontur. Studien belegen alters- und geschlechtsbezogene Unterschiede auf Gruppenebene, mit individuellen Überschneidungen. Der Katalog kombiniert die sichtbaren Verteilungen mit mehreren Alters- und Geschlechtswerten. Viszeralfett ist äußerlich nicht bestimmbar. [Fels Longitudinal Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC4970892/), [Menopause-Metaanalyse](https://pubmed.ncbi.nlm.nih.gov/31034807/). |
| Geschlecht und Ausdruck | Männlich, weiblich, nicht-binär, transmaskulin und transfeminin. Maskuliner, femininer und androgyner Ausdruck werden separat variiert. Hormonelle Veränderungen können bei manchen Personen Muskel- und Fettmasse, Brustkontur und Behaarung beeinflussen. Die Identität oder der Ausdruck allein bestimmt keine Anatomie, und Transition legt keinen einheitlichen Körper oder Behandlungsweg fest. [Endocrinology of Transgender Medicine](https://academic.oup.com/edrv/article/40/1/97/5123979). |
| Haar | Glatt, wellig, lockig oder stark gelockt. Dichte dicht, mittel, licht, ausgedünnt oder kein Kopfhaar. Muster ohne sichtbaren Haarausfall, zurückweichender Haaransatz, lichte Scheitelregion oder vollständig. Ergrauen ohne Grau, teilergraut, grau oder weiß. Krümmung und Dichte ändern Kopfkontur und Sichtbarkeit der Kopfhaut, Pigmentverlust verändert die Lichtwirkung. Bei vollständigem Verlust sind Typ, Farbe und Ergrauen nicht anwendbar. [Loussouarn et al.](https://pubmed.ncbi.nlm.nih.gov/17919196/), [Lasisi et al. zu Form und Pigmentierung](https://www.amnh.org/content/download/410511/5944743/file/Lasisi-2016-Quantifyingvariationinhumanscalphair.pdf). |
| Körperliche Besonderheiten | Ohne Schwerpunkt, Bein- und Armamputation, Bein- und Armprothese, manueller und elektrischer Rollstuhl, disproportionierter Kleinwuchs, Skoliose, Schwangerschaft, verheilte Narben, Vitiligo, Stoma und Prothese mit Vitiligo. Fehlende Segmente und Prothesen ändern Silhouette und Funktion, Rollstühle Haltung und Gelenkwinkel. Kleinwuchs und Skoliose betreffen Segmentlängen und Achsen. Schwangerschaft verändert die Bauchkontur, verheilte Narben verändern die Hautoberfläche, Vitiligo den örtlichen Pigmentkontrast und ein Stomabeutel die äußere Versorgungskontur. [WHO Rollstuhlversorgung](https://www.who.int/publications/i/item/9789240074521), [GeneReviews zu disproportioniertem Kleinwuchs](https://www.ncbi.nlm.nih.gov/books/NBK1152/), [NIAMS Skoliose](https://www.niams.nih.gov/health-topics/scoliosis), [NIAMS Vitiligo](https://www.niams.nih.gov/health-topics/vitiligo), [NIDDK Stoma](https://www.niddk.nih.gov/health-information/digestive-diseases/ostomy-surgery-bowel/definition-facts). |

Der Rang bevorzugt zunächst fehlende körperliche Besonderheiten. Danach bewertet er selten vertretene Einzelwerte und Paare, etwa Hautton mit Haarform oder Besonderheit, Alter mit Körperfettverteilung und Geschlecht mit Körperbau. Die ersten 50 enthalten 30 Figuren mit körperlichem Schwerpunkt und 20 ohne. Alle 13 besonderen Varianten erscheinen mindestens zweimal. Die ersten 500 enthalten 367 Figuren mit und 133 ohne Schwerpunkt. Dabei steigen die abgedeckten Merkmalskombinationen von 201 auf 293. Die restlichen 220 Figuren vertiefen diese Kombinationen mit anderen Profilen. Es handelt sich um eine reproduzierbare Auswahlheuristik aus einer Stichprobe, ohne Anspruch auf ein globales Optimum.

| Umfang | Credits zu je 130 |
|---|---:|
| 12 vorhanden | 1.560 |
| 50 neu | 6.500 |
| 100 neu | 13.000 |
| 250 neu | 32.500 |
| 500 neu | 65.000 |
| 720 neu | 93.600 |

## Pipeline

Aus dem DHT-Arbeitsbaum:

```sh
python3 -B dht-app/appearance/vielfalt/pipeline.py --anzahl 50
```

Der Standardmodus und `--trockenlauf` zeigen Rang, Zieldatei, Prompt und Kosten. Der CLI-Schalter `--freigabe N` dokumentiert die ausdrückliche Freigabe und muss genau der mit `--anzahl N` gewählten Ranggrenze entsprechen. Die Pipeline startet Aufträge ausschließlich mit `--ausfuehren`. Bereits vorhandene Ränge zählen zur Obergrenze und werden übersprungen.

Die Live-Ausführung setzt einen ausführbaren, angemeldeten Artlist-Adapter voraus. Artlist dokumentiert MCP als offiziellen Zugang. Das Konto war für diesen Lauf abgemeldet, deshalb bleiben das konkrete Artlist-Tool-Schema und der gebuchte Preis im Konto ungeprüft. Ein fertiger Konto-Adapter liegt nicht bei. [Artlist MCP](https://help.artlist.io/hc/en-us/articles/41279990271773-Artlist-MCP-Connect-VS-Code-to-Artlist).

```sh
python3 -B dht-app/appearance/vielfalt/pipeline.py \
  --ausfuehren --anzahl N --freigabe N --artlist-adapter /pfad/zum/artlist-adapter
```

Adaptervertrag:

- Der Prozess liest ein UTF-8-JSON-Objekt auf stdin und gibt genau ein JSON-Objekt auf stdout aus. Authentifizierung bleibt beim Adapter. Der Aufruf `action=quote` muss kostenfrei sein. Er erhält `count`, `provider`, `format`, `images_per_request` und `max_credits_per_image`. Erwartete Antwortfelder sind `provider: Artlist`, `available_credits`, `credits_per_image: 130` und die verbindliche `quote_id`.
- `action=generate` ergänzt `id`, `prompt`, den absoluten PNG-Ausgabepfad `output` und `quote_id`. Der Adapter darf pro Rang genau einen Auftrag zu 130 Credits senden. Er muss Tarifabweichungen vor Abbuchung abfangen und bei unklarem Auftragsstatus abbrechen. Die Antwort enthält `provider`, `id`, `credits`, `date` im Format YYYY-MM-DD, `license` und `generation_id`. Das PNG muss am angegebenen Pfad liegen.
- Eine lokale Sperre verhindert parallele Live-Läufe. Vor jeder Abbuchung legt die Pipeline den Auftrag in `AvatarKit/.vielfalt-auftrag/` ab. Danach schreibt sie Bild, Provenienz und zuletzt das Manifest. Bei einer Unterbrechung bleibt der Vorgang dort gesperrt. Vor einer Wiederaufnahme den Auftrag anhand der Artlist-Generation und der lokalen Dateien abgleichen, Teilstände vervollständigen und den Vorgang erst dann aus der Sperre nehmen.
- `presetID` ist ein Kompatibilitätswert für den bestehenden Editor. Der 3D-Atlas erhält dadurch keine der neuen medizinischen Geometrien. Die neuen Merkmale wären zunächst auf den Porträts sichtbar.

## Figurauswahl

| Datei | Befund für den Anzeigelauf |
|---|---|
| `dht-app/avatar-editor.js` | `mountAvatarEditor` lädt die Packbilder gebündelt über `Promise.all` und hängt alle Karten ans Raster. Suche, kombinierbare Filter und Gruppen anhand der Manifestdaten ergänzen. Bilder erst für sichtbare Karten abrufen und Blob-URLs bei Entfernung freigeben. Fokus und aktive Auswahl beim Filtern erhalten. |
| `dht-app/avatar-profile.js` | `avatarPack` liest das Manifest. Die neuen Dimensionsfelder für Filter und Suche validieren, fehlende Werte der zwölf älteren Einträge handhaben. Preset und Porträt getrennt behandeln. `profileFrom` und die feste Preset-Liste liefern keine spezifischen 3D-Profile für Kinder, Prothesen oder weitere Merkmale. |
| `dht-app/index.html`, `dht-app/avatar-editor.css` | Das einzelne Feldset und das automatisch umbrechende Raster brauchen eine beschriftete Suche, Filter, Gruppentitel, Trefferzahl und eine begrenzte Ergebnisfläche mit seitenweiser Anzeige oder Virtualisierung. |
