export const molecularQuestions = {
  "nervensystem-kleinhirnrinde": [
    {
      "prompt": "Wo liegen die Somata der Purkinje-Zellen im Präparat?",
      "answer": "Zwischen Molekular- und Körnerschicht.",
      "level": "leicht",
      "source": "Kleinhirnrinde, geprüfter Rasterbeleg"
    },
    {
      "prompt": "Wie heißt die hier behandelte AMPA-Untereinheit?",
      "answer": "GluA2, kodiert von GRIA2.",
      "level": "leicht",
      "source": "Kandidat, GRIA2"
    },
    {
      "prompt": "Welche zwei Calciumquellen wirken beim Zusammentreffen der Eingangssignale zusammen?",
      "answer": "Spannungsabhängiger Einstrom unter anderem über CaV2.1 und Freisetzung aus dem ER über IP₃-Rezeptoren.",
      "level": "mittel",
      "source": "Kandidat, ltd"
    },
    {
      "prompt": "Wie verändert PKCα die Parallelfaserantwort?",
      "answer": "PKCα fördert GluA2-Phosphorylierung und Internalisierung. Weniger AMPA-Rezeptoren verbleiben postsynaptisch.",
      "level": "mittel",
      "source": "Leitges et al.; Matsuda et al."
    },
    {
      "prompt": "Berechne G/Gmax für V = V½ + k.",
      "answer": "1/(1+exp(−1)) = 0,731059.",
      "level": "schwer",
      "source": "Abb. 4C; cav-plus-k"
    },
    {
      "prompt": "Welche Modellschritte fehlen, um aus der CaV2.1-Kurve die LTD-Stärke zu berechnen?",
      "answer": "Zeitabhängiger Ca²⁺-Einstrom und Speicherfreisetzung, PKC-Aktivierung sowie AMPA-Rezeptortransport und synaptische Antwort.",
      "level": "schwer",
      "source": "Kandidat, Cav-Kinetik und ltd"
    }
  ],
  "endokrin-adenohypophyse-acth-cortisol": [
    {
      "prompt": "Wo wird ACTH reguliert sezerniert?",
      "answer": "In kortikotrophen Zellen des Hypophysenvorderlappens.",
      "level": "leicht",
      "source": "Harno et al., POMC-Prozessierung"
    },
    {
      "prompt": "Welcher Rezeptor bindet Cortisol bei der Rückkopplung?",
      "answer": "Der Glucocorticoidrezeptor GR (NR3C1).",
      "level": "leicht",
      "source": "Fachtext, zweiter Absatz"
    },
    {
      "prompt": "Wie hängen POMC und ACTH zusammen?",
      "answer": "ACTH ist ein proteolytisches Produkt von POMC. UniProt-Accession und HGNC-Symbol bei ACTH beziehen sich auf den Vorläufer.",
      "level": "mittel",
      "source": "Kandidat, ACTH"
    },
    {
      "prompt": "Wie gelangt das Signal von ACTH zur Cortisolbildung?",
      "answer": "ACTH aktiviert den MC2R/MRAP-Komplex. cAMP fördert die Steroidogenese, CYP11B1 katalysiert den terminalen Schritt.",
      "level": "mittel",
      "source": "Endotext, ACTH Action on the Adrenals"
    },
    {
      "prompt": "Welche GR-Belegung ergibt sich bei freiem Cortisol gleich Kd und welche Annahme wird benutzt?",
      "answer": "0,5 im Gleichgewicht bei einer Bindungsstelle pro unabhängig betrachteter Rezeptoreinheit.",
      "level": "schwer",
      "source": "Hellal-Levy et al., Tab. 1; gr-halb"
    },
    {
      "prompt": "Warum bildet eine momentane GR-Belegung die ACTH-Antwort nur teilweise ab?",
      "answer": "Sekretion, Transkription und Rückkopplung auf Hypophyse und Hypothalamus beeinflussen Verlauf und Stärke.",
      "level": "schwer",
      "source": "Herman et al., negative Rückkopplung"
    }
  ],
  "harnsystem-harnblase-fuellung": [
    {
      "prompt": "Welche Zellen tragen die apikalen Plaques?",
      "answer": "Oberflächliche Deckzellen des Urothels.",
      "level": "leicht",
      "source": "Hu et al., Einleitung"
    },
    {
      "prompt": "Welcher Rezeptor vermittelt den kontraktilen Acetylcholin-Weg?",
      "answer": "M₃ (CHRM3).",
      "level": "leicht",
      "source": "Kandidat, miktion"
    },
    {
      "prompt": "Welche Uroplakine bilden im ER die beiden Paare?",
      "answer": "UPK1A mit UPK2 und UPK1B mit UPK3A.",
      "level": "mittel",
      "source": "Hu et al., Diskussion"
    },
    {
      "prompt": "Wie verbindet IP₃ M₃-Aktivierung und Kontraktion?",
      "answer": "M₃ aktiviert Gq/PLCβ. IP₃ öffnet Speicherkanäle, und Ca²⁺/Calmodulin aktiviert MYLK.",
      "level": "mittel",
      "source": "Kandidat, miktion"
    },
    {
      "prompt": "Welche normierte Antwort ergibt im M3-Assay die doppelte EC₅₀?",
      "answer": "2^0,81/(1+2^0,81) = 0,636788.",
      "level": "schwer",
      "source": "Lazareno & Birdsall, Tab. 1; m3-doppelt"
    },
    {
      "prompt": "Warum lässt sich die EC₅₀ aus dem CHO-Assay nicht direkt in einen Detrusordruck übersetzen?",
      "answer": "Der Assay misst G-Protein-Aktivierung. Druck hängt zusätzlich von Muskelkraft, Blasenfüllung und Geometrie ab.",
      "level": "schwer",
      "source": "Fachtext, Assay und Füllversuch"
    }
  ],
  "endokrin-nebennierenmark": [
    {
      "prompt": "Welcher Kanal trägt wesentlich zum I_f bei?",
      "answer": "HCN4.",
      "level": "leicht",
      "source": "Stieber, Abb. 1"
    },
    {
      "prompt": "Über welchen Rezeptor wirkt die vagale Acetylcholin-Signalgebung hier?",
      "answer": "Über M₂ (CHRM2).",
      "level": "leicht",
      "source": "Fachtext, autonome Regulation"
    },
    {
      "prompt": "Wie unterscheiden sich die Beiträge von CaV1.3 und CaV3.1?",
      "answer": "CaV1.3 ist ein L-Typ-Kanal mit Beitrag zur späten Diastole. CaV3.1 ist ein transienter T-Typ-Kanal.",
      "level": "mittel",
      "source": "Fachtext, erster Absatz"
    },
    {
      "prompt": "Wie wirkt M₂ gleichzeitig auf cAMP und GIRK?",
      "answer": "Gαi senkt cAMP über Adenylylcyclasehemmung. Gβγ öffnet GIRK und erhöht die K⁺-Leitfähigkeit.",
      "level": "mittel",
      "source": "Kandidat, parasympathikus"
    },
    {
      "prompt": "Berechne die Verschiebung von V½ aus beiden HCN4-Fits und bestimme ihr Vorzeichen.",
      "answer": "−84,9 − (−99,1) = +14,2 mV, also zu positiveren Potentialen.",
      "level": "schwer",
      "source": "Stieber, Abb. 1; hcn-shift"
    },
    {
      "prompt": "Berechne die Frequenzänderung aus den Zykluslängen im veröffentlichten Sensitivitätsbeispiel.",
      "answer": "60 000/699 − 60 000/813 = +12,04 min⁻¹. Die Aktivierungskurve allein liefert keine Zykluslänge.",
      "level": "schwer",
      "source": "Wilders, Abb. 3; frequenz-delta"
    }
  ],
  "verdauung-magen-saeuresekretion": [
    {
      "prompt": "Welche Pumpe sezerniert Protonen an der apikalen Belegzellmembran?",
      "answer": "Die H⁺/K⁺-ATPase aus ATP4A und ATP4B.",
      "level": "leicht",
      "source": "Zelle und Tubulovesikel"
    },
    {
      "prompt": "Welcher Rezeptor vermittelt die cAMP-Antwort auf Histamin?",
      "answer": "H₂ (HRH2).",
      "level": "leicht",
      "source": "Signalwege"
    },
    {
      "prompt": "Welche Funktion erfüllen die Tubulovesikel?",
      "answer": "Sie halten Pumpen bereit und liefern sie bei Stimulation an die Kanälchenmembran.",
      "level": "mittel",
      "source": "Zelle und Tubulovesikel"
    },
    {
      "prompt": "Wie kann Gastrin zusätzlich zum direkten Ca²⁺-Signal die Belegzelle stimulieren?",
      "answer": "Über CCK₂ an ECL-Zellen fördert es Histaminfreisetzung. Histamin stimuliert H₂ an der Belegzelle.",
      "level": "mittel",
      "source": "Signalwege"
    },
    {
      "prompt": "Welche normierte Antwort ergibt doppelte EC₅₀ in der verwendeten Hill-Kurve?",
      "answer": "Zwei Drittel. Der Exponent 1 ist eine Modellannahme.",
      "level": "schwer",
      "source": "h2-doppelt; Wang et al., Results"
    },
    {
      "prompt": "Warum ist die Literatur-EC₅₀ keine EC₅₀ für den Protonenfluss?",
      "answer": "Sie stammt aus der cAMP-Messung einer Expressionszelllinie. Protonenfluss benötigt zusätzlich Pumpenrekrutierung, Ionentransporte und Zellpolarität.",
      "level": "schwer",
      "source": "Assay"
    }
  ],
  "endplate-quantal-driving-force": [
    {
      "prompt": "Welcher Transmitter aktiviert den Muskel-nAChR?",
      "answer": "Acetylcholin.",
      "level": "leicht",
      "source": "Signalweg"
    },
    {
      "prompt": "Welches Enzym beendet das Transmittersignal im Spalt?",
      "answer": "Acetylcholinesterase (ACHE).",
      "level": "leicht",
      "source": "Signalweg"
    },
    {
      "prompt": "Wie gelangt das Aktionspotenzial funktionell vom T-Tubulus zum SR?",
      "answer": "CaV1.1 erkennt die Depolarisation und aktiviert über die Triadenkopplung RyR1.",
      "level": "mittel",
      "source": "Signalweg"
    },
    {
      "prompt": "Wie führt Ca²⁺ in einer schnellen Faser zur Kontraktion?",
      "answer": "Ca²⁺ bindet an TNNC2. Der Troponin-Tropomyosin-Komplex ermöglicht danach die Aktin-Myosin-Interaktion.",
      "level": "mittel",
      "source": "Signalweg"
    },
    {
      "prompt": "Welche Aktivität pro Zentrum schätzt das Modell bei einem Viertel von Km?",
      "answer": "0,2 × kcat = 28 000 min⁻¹.",
      "level": "schwer",
      "source": "ache-viertel; Cochran et al., Tab. 1"
    },
    {
      "prompt": "Wo liegen zwei Grenzen des AChE-Modells bei der Übertragung auf die Endplatte?",
      "answer": "Es verwendet Acetylthiocholin. Zudem bildet das einfache Modell die Substrathemmung bei hohen Konzentrationen nicht ab.",
      "level": "schwer",
      "source": "Assay"
    }
  ],
  "renal-juxtaglomerulaerer-apparat": [
    {
      "prompt": "Welcher Transporter vermittelt den Salztransport an der Macula densa?",
      "answer": "NKCC2 (SLC12A1).",
      "level": "leicht",
      "source": "Salzsensor und RAAS"
    },
    {
      "prompt": "Welche Zellen setzen Renin frei?",
      "answer": "Juxtaglomeruläre Granulazellen.",
      "level": "leicht",
      "source": "Zelle und Sekretgranula"
    },
    {
      "prompt": "Welche beiden Enzyme führen von Angiotensinogen zu Angiotensin II?",
      "answer": "Renin bildet Angiotensin I. ACE bildet daraus Angiotensin II.",
      "level": "mittel",
      "source": "Molekül und Signalweg"
    },
    {
      "prompt": "Wo verzweigt das AT₁/Gq-Signal physiologisch?",
      "answer": "Gefäßmuskulatur kontrahiert. In der Zona glomerulosa steigt die Aldosteronsynthese.",
      "level": "mittel",
      "source": "Molekül und Signalweg"
    },
    {
      "prompt": "Welchen Anteil an Vmax ergibt doppelt so viel AGT wie Km?",
      "answer": "Zwei Drittel, da 2/(1+2).",
      "level": "schwer",
      "source": "renin-doppelt; Yan et al., Tab. 2"
    },
    {
      "prompt": "Warum kann der Renin-Km keine Veränderung des Blutdrucks vorhersagen?",
      "answer": "Er beschreibt die Substratabhängigkeit einer isolierten Reaktion. Gefäßantwort, Aldosteron und Rückkopplungen sind weitere Systemgrößen.",
      "level": "schwer",
      "source": "Assay"
    }
  ],
  "endokrin-schilddruesenfollikel-t4-t3": [
    {
      "prompt": "An welcher Zellseite liegt NIS?",
      "answer": "Basolateral, zur Blutseite.",
      "level": "leicht",
      "source": "Molekül und Signalweg"
    },
    {
      "prompt": "Welches Protein dient als Gerüst der Hormonbildung?",
      "answer": "Thyreoglobulin (TG).",
      "level": "leicht",
      "source": "Zelle und Kompartimente"
    },
    {
      "prompt": "Wie unterscheiden sich die Aufgaben von Pendrin und TPO?",
      "answer": "Pendrin trägt zum Iodidtransport ins Kolloid bei. TPO katalysiert Oxidation, Organifikation und Kopplung.",
      "level": "mittel",
      "source": "Molekül und Signalweg"
    },
    {
      "prompt": "Warum fällt nach Änderung der Schilddrüsenabgabe peripheres T₃ nicht zwingend sofort im selben Maß?",
      "answer": "Periphere Deiodinasen bilden weiterhin T₃ aus vorhandenem T₄.",
      "level": "mittel",
      "source": "DHT-Lehrversuch und Molekül und Signalweg"
    },
    {
      "prompt": "Wie groß ist die relative Iodidaufnahme bei doppeltem Km im Modell?",
      "answer": "Zwei Drittel des angepassten Maximums.",
      "level": "schwer",
      "source": "nis-doppelt; Concilio et al., Abb. 7"
    },
    {
      "prompt": "Warum kann der NIS-Km nicht direkt als Kd oder als Hormonbildungsrate gelesen werden?",
      "answer": "Er stammt aus einem Transportfit des Zellassays. Bindung, Organifikation, Speicherung und Hormonabgabe sind andere Prozesse.",
      "level": "schwer",
      "source": "Assay"
    }
  ],
  "hematocrit-plasma-cell-volume": [
    {
      "prompt": "Welches Molekül bindet Sauerstoff?",
      "answer": "Hämoglobin A mit seinen Hämgruppen.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5445261/"
    },
    {
      "prompt": "Welche Aufgabe hat Spektrin?",
      "answer": "Es bildet ein verformbares Membranskelett.",
      "level": "leicht",
      "source": "https://doi.org/10.1152/ajpcell.00275.2021"
    },
    {
      "prompt": "Was transportiert Band 3 im Gewebe?",
      "answer": "Bicarbonat nach außen im Austausch gegen Chlorid nach innen.",
      "level": "mittel",
      "source": "https://doi.org/10.1152/ajpcell.00275.2021"
    },
    {
      "prompt": "Wie beeinflusst 2,3-BPG HbA?",
      "answer": "Es stabilisiert die desoxygenierte Konformation, senkt die Sauerstoffaffinität und erhöht P50.",
      "level": "mittel",
      "source": "https://doi.org/10.1111/apha.14081"
    },
    {
      "prompt": "Wie hoch ist die modellierte Sättigung bei pO₂ = P50?",
      "answer": "0,5, weil Zähler und zweiter Summand im Nenner gleich groß sind.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5445261/"
    },
    {
      "prompt": "Was geschieht bei steigendem P50 und festem pO₂ im Modell?",
      "answer": "Die Sättigung sinkt, weil der Nenner wächst. Die Kurve verschiebt sich nach rechts.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5445261/"
    },
    {
      "prompt": "Welches Molekül bindet Sauerstoff?",
      "answer": "Das Hämoglobin-Tetramer über seine Hämgruppen.",
      "level": "leicht",
      "source": "MOL10 · erythrozyt-sauerstoffbindung-q1 · https://www.ncbi.nlm.nih.gov/books/NBK54103/"
    },
    {
      "prompt": "Welcher pH-Trend senkt die Sauerstoffaffinität?",
      "answer": "Ein sinkender pH verschiebt die Kurve nach rechts.",
      "level": "leicht",
      "source": "MOL10 · erythrozyt-sauerstoffbindung-q2 · https://doi.org/10.2170/jjphysiol.27.135"
    },
    {
      "prompt": "Wie trägt BPGM zur Sauerstoffabgabe bei?",
      "answer": "Es liefert BPG, das bevorzugt Desoxy-Hb stabilisiert.",
      "level": "mittel",
      "source": "MOL10 · erythrozyt-sauerstoffbindung-q3 · https://rest.uniprot.org/uniprotkb/P07738.json"
    },
    {
      "prompt": "Was transportiert Band 3?",
      "answer": "Hydrogencarbonat im Austausch gegen Chlorid.",
      "level": "mittel",
      "source": "MOL10 · erythrozyt-sauerstoffbindung-q4 · https://rest.uniprot.org/uniprotkb/P02730.json"
    },
    {
      "prompt": "Woran erkennt man die Kooperativität im Versuch?",
      "answer": "Bei gleichem P50 liegt die HbA-Kurve beim halben Referenzdruck unter und beim doppelten Referenzdruck über der unkooperativen Hyperbel.",
      "level": "schwer",
      "source": "MOL10 · erythrozyt-sauerstoffbindung-q5 · https://www.ncbi.nlm.nih.gov/books/NBK54103/"
    },
    {
      "prompt": "Wie ändert sich die Bindung am Ausgangs-P50 beim pH-Wechsel aus dem Modell?",
      "answer": "Sie fällt von 50 auf rund 38,3 Prozent. Der neue P50 liegt weiter rechts.",
      "level": "schwer",
      "source": "MOL10 · erythrozyt-sauerstoffbindung-q6 · https://doi.org/10.2170/jjphysiol.27.135"
    }
  ],
  "hepatic-net-glucose-balance": [
    {
      "prompt": "Welches Enzym verlängert die Glykogenkette?",
      "answer": "GYS2.",
      "level": "leicht",
      "source": "https://doi.org/10.1152/physrev.00028.2023"
    },
    {
      "prompt": "Wo sitzt CYP3A4 im Hepatozyten überwiegend?",
      "answer": "In der Membran des glatten ER.",
      "level": "leicht",
      "source": "https://rest.uniprot.org/uniprotkb/P08684.json"
    },
    {
      "prompt": "Wie gelangt das Glucagonsignal vom Rezeptor zur PKA?",
      "answer": "GCGR aktiviert Gαs. Adenylylcyclase erzeugt cAMP, das PKA aktiviert.",
      "level": "mittel",
      "source": "https://doi.org/10.1152/physrev.00028.2023"
    },
    {
      "prompt": "Wie aktiviert PKA die Glykogenphosphorylase im Lehrpfad?",
      "answer": "Über die Phosphorylasekinase.",
      "level": "mittel",
      "source": "https://doi.org/10.1152/physrev.00028.2023"
    },
    {
      "prompt": "Welche Umsatzrate ergibt sich bei S = Km?",
      "answer": "Vmax/2, also 1,65 nmol/(min·nmol CYP).",
      "level": "schwer",
      "source": "https://doi.org/10.1093/bja/86.4.540"
    },
    {
      "prompt": "Warum lässt sich der Vmax-Wert nicht direkt als hepatische Clearance verwenden?",
      "answer": "Er beschreibt normierten Assay-Umsatz. Clearance hängt zusätzlich unter anderem von Enzymmenge, Substratkonzentration und Organbedingungen ab.",
      "level": "schwer",
      "source": "https://doi.org/10.1093/bja/86.4.540"
    }
  ],
  "spirometry-bronchodilator": [
    {
      "prompt": "Welcher Pneumozytentyp setzt Surfactant frei?",
      "answer": "Typ II.",
      "level": "leicht",
      "source": "https://doi.org/10.1016/j.bpj.2024.04.021"
    },
    {
      "prompt": "Welches Organell speichert den Surfactant vor der Ausschüttung?",
      "answer": "Das Lamellenkörperchen.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3201772/"
    },
    {
      "prompt": "Wie unterscheiden sich SP-B und SP-D funktionell?",
      "answer": "SP-B unterstützt den Lipidfilm. SP-D vermittelt als Collectin Funktionen der angeborenen Abwehr.",
      "level": "mittel",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4418337/"
    },
    {
      "prompt": "Worin unterscheiden sich ENaC-α und AQP5?",
      "answer": "ENaC-α gehört zu einem Natriumkanal. AQP5 ist ein Wasserkanal an Typ-I-Pneumozyten.",
      "level": "mittel",
      "source": "https://academic.oup.com/ajrcmb/article-abstract/24/3/224/8502501"
    },
    {
      "prompt": "Wie ändert sich der Grenzflächendruck bei halbiertem Radius und konstantem γ?",
      "answer": "Er verdoppelt sich nach ΔP = 2γ/r.",
      "level": "schwer",
      "source": "https://www.ib.edu.ar/fisica-exp/images/e/ea/Herman.pdf#page=549"
    },
    {
      "prompt": "Warum eignet sich ΔP·r für den Vergleich der beiden Grenzflächen?",
      "answer": "Das Produkt hängt im Kugelmodell nur von γ ab. Beim Vergleich fällt der frei wählbare Radius weg.",
      "level": "schwer",
      "source": "https://www.ib.edu.ar/fisica-exp/images/e/ea/Herman.pdf#page=549"
    },
    {
      "prompt": "Welche Zelle sezerniert Surfactant?",
      "answer": "Der Typ-II-Pneumozyt.",
      "level": "leicht",
      "source": "MOL10 · lunge-alveolarzellen-q1 · https://pmc.ncbi.nlm.nih.gov/articles/PMC11213971/"
    },
    {
      "prompt": "Wo speichert sie den Surfactant?",
      "answer": "In Lamellenkörperchen.",
      "level": "leicht",
      "source": "MOL10 · lunge-alveolarzellen-q2 · https://rest.uniprot.org/uniprotkb/Q99758.json"
    },
    {
      "prompt": "Welchem Epithel ist AQP5 hier zugeordnet?",
      "answer": "Dem alveolären Typ-I-Epithel.",
      "level": "mittel",
      "source": "MOL10 · lunge-alveolarzellen-q3 · https://rest.uniprot.org/uniprotkb/P55064.json"
    },
    {
      "prompt": "Was vermittelt VEGFA an der Austauschbarriere?",
      "answer": "Ein parakrines Signal vom Epithel in Richtung Kapillarendothel.",
      "level": "mittel",
      "source": "MOL10 · lunge-alveolarzellen-q4 · https://rest.uniprot.org/uniprotkb/P15692.json"
    },
    {
      "prompt": "Was zeigt die Kennlinie bei halber Belegung?",
      "answer": "47,5 mN/m als linearer Modellmittelpunkt der publizierten Endpunkte.",
      "level": "schwer",
      "source": "MOL10 · lunge-alveolarzellen-q5 · https://doi.org/10.1152/jappl.1999.86.5.1702"
    },
    {
      "prompt": "Warum extrapoliert der Versuch den linearen Abschnitt nicht auf komprimierte Filme?",
      "answer": "Kompression kann die Filmbelegung über das Adsorptionsgleichgewicht treiben und kleinere Spannungen erzeugen. Das erfordert ein dynamisches Filmmodell.",
      "level": "schwer",
      "source": "MOL10 · lunge-alveolarzellen-q6 · https://pmc.ncbi.nlm.nih.gov/articles/PMC11213971/"
    }
  ],
  "diabetes": [
    {
      "prompt": "Welches Hormon wird aus Betazellgranula freigesetzt?",
      "answer": "Insulin.",
      "level": "leicht",
      "source": "https://doi.org/10.1152/physrev.00008.2017"
    },
    {
      "prompt": "Welcher Glukosetransporter überwiegt in adulten menschlichen Betazellen?",
      "answer": "GLUT1.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11262048/"
    },
    {
      "prompt": "Was unterscheidet Kir6.2 und SUR1?",
      "answer": "Kir6.2 bildet die Kaliumkanalpore. SUR1 reguliert ihre Aktivität.",
      "level": "mittel",
      "source": "https://doi.org/10.1152/physrev.00008.2017"
    },
    {
      "prompt": "Wie führt verringerte K-ATP-Leitfähigkeit zur Exozytose?",
      "answer": "Depolarisation öffnet Calciumkanäle. Der Calciumanstieg löst die Exozytose aus.",
      "level": "mittel",
      "source": "https://doi.org/10.1152/physrev.00008.2017"
    },
    {
      "prompt": "Welche relative Aktivität hat GCK bei S0,5?",
      "answer": "Die Hälfte. Zähler und zweiter Summand im Nenner sind gleich groß.",
      "level": "schwer",
      "source": "https://bionumbers.hms.harvard.edu/files/Kinetic%20characteristics%20of%20human%20wild-type%20recombinant%20glucokinase.pdf"
    },
    {
      "prompt": "Warum ist S0,5 kein Schwellenwert für die Insulinfreisetzung?",
      "answer": "Der Wert beschreibt halbmaximale Aktivität der isolierten GCK. Sekretion hängt zusätzlich von Stoffwechsel, Kanälen und Granulafusion ab.",
      "level": "schwer",
      "source": "https://doi.org/10.1152/physrev.00008.2017"
    }
  ],
  "digestion-absorption": [
    {
      "prompt": "Wo sitzt SGLT1?",
      "answer": "Apikal im Bürstensaum des resorptiven Enterozyten.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2269588/"
    },
    {
      "prompt": "Welche Zucker entstehen aus Laktose?",
      "answer": "Glucose und Galactose.",
      "level": "leicht",
      "source": "https://rest.uniprot.org/uniprotkb/P09848.json"
    },
    {
      "prompt": "Welcher Transporter nimmt Fructose auf und welcher gibt sie basolateral ab?",
      "answer": "Apikal GLUT5, basolateral GLUT2.",
      "level": "mittel",
      "source": "https://rest.uniprot.org/uniprotkb/P22732.json"
    },
    {
      "prompt": "Weshalb hängt SGLT1 indirekt von ATP ab?",
      "answer": "Die basolaterale Na⁺/K⁺-ATPase erhält den treibenden Natriumgradienten.",
      "level": "mittel",
      "source": "https://rest.uniprot.org/uniprotkb/P05023.json"
    },
    {
      "prompt": "Wie groß ist der relative Strom bei doppeltem Km?",
      "answer": "2/3 des Maximums nach der normierten Michaelis-Menten-Gleichung.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2269588/"
    },
    {
      "prompt": "Warum lässt sich der Assay-Km nicht als Grenzwert der intestinalen Resorption verwenden?",
      "answer": "Er wurde für einen definierten Membranpotential- und Expressionskontext ermittelt. Intestinale Aufnahme hängt zusätzlich von Gradienten und Gewebeorganisation ab.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2269588/"
    },
    {
      "prompt": "Wo liegt SGLT1 am Enterozyten?",
      "answer": "Im apikalen Bürstensaum.",
      "level": "leicht",
      "source": "MOL10 · duenndarm-enterozyt-q1 · https://doi.org/10.1152/physrev.00055.2009"
    },
    {
      "prompt": "Was sind die Produkte der Laktosespaltung?",
      "answer": "Glukose und Galaktose.",
      "level": "leicht",
      "source": "MOL10 · duenndarm-enterozyt-q2 · https://rest.uniprot.org/uniprotkb/P09848.json"
    },
    {
      "prompt": "Über welchen Weg gelangt Fruktose durch die Zelle?",
      "answer": "Apikal über GLUT5, basolateral im Lehrmodell über GLUT2.",
      "level": "mittel",
      "source": "MOL10 · duenndarm-enterozyt-q3 · https://rest.uniprot.org/uniprotkb/P22732.json"
    },
    {
      "prompt": "Welche Rolle spielt ZO-1?",
      "answer": "Es verknüpft Tight-Junction-Komponenten mit dem Zytoskelett.",
      "level": "mittel",
      "source": "MOL10 · duenndarm-enterozyt-q4 · https://rest.uniprot.org/uniprotkb/Q07157.json"
    },
    {
      "prompt": "Warum kann derselbe Rechenausdruck bei SGLT1 und Aromatase funktionieren?",
      "answer": "Beide haben eine sättigbare Kapazität und die normierte Hyperbel beschreibt den Verlauf. Die zugrunde liegenden Prozesse unterscheiden sich.",
      "level": "schwer",
      "source": "MOL10 · duenndarm-enterozyt-q5 · https://pmc.ncbi.nlm.nih.gov/articles/PMC3023189/"
    },
    {
      "prompt": "Warum wird ein Transportstrom normiert dargestellt?",
      "answer": "Er liefert eine assayeigene Messgröße für elektrogenen Transport. Eine absolute Ileumrate braucht zusätzliche Gewebedaten.",
      "level": "schwer",
      "source": "MOL10 · duenndarm-enterozyt-q6 · https://pmc.ncbi.nlm.nih.gov/articles/PMC3023189/"
    }
  ],
  "mineral-metabolism": [
    {
      "prompt": "Welche Zelle baut Knochen ab?",
      "answer": "Der Osteoklast.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3947228/"
    },
    {
      "prompt": "Welches Enzym baut Kollagen in der Resorptionslakune ab?",
      "answer": "Cathepsin K.",
      "level": "leicht",
      "source": "https://rest.uniprot.org/uniprotkb/P43235.json"
    },
    {
      "prompt": "Wie begrenzt OPG die Osteoklastendifferenzierung?",
      "answer": "Es bindet RANKL als löslicher Decoy-Rezeptor und verringert seine Verfügbarkeit für RANK.",
      "level": "mittel",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607351/"
    },
    {
      "prompt": "Wie beeinflussen ALPL und Sklerostin den Knochenaufbau?",
      "answer": "ALPL begünstigt Mineralisation. Osteozytäres Sklerostin hemmt Wnt-abhängige Knochenformation.",
      "level": "mittel",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3947228/"
    },
    {
      "prompt": "Welches Fragment bindet im SPR-Assay stärker und woran erkennt man das?",
      "answer": "Das OPG-Fragment hat den kleineren Kd und benötigt für Halbmaximalbelegung weniger freie Konzentration.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607351/"
    },
    {
      "prompt": "Warum sagt die idealisierte Kd-Kurve die Zellantwort nicht direkt voraus?",
      "answer": "Sie beschreibt die Belegung einer Bindungsstelle im Fragmentassay. Rezeptorcluster, Avidität, konkurrierende Liganden und Signalübertragung sind zusätzliche Einflussgrößen.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607351/"
    },
    {
      "prompt": "Welches Molekül registriert freies extrazelluläres Calcium?",
      "answer": "CASR, der Calcium-sensing-Rezeptor.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7116503/"
    },
    {
      "prompt": "Wie reagiert die PTH-Abgabe akut auf steigendes ionisiertes Calcium?",
      "answer": "Sie sinkt über die integrierte CaSR-Antwort.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7116503/"
    },
    {
      "prompt": "Wo wirkt PTH über PTH1R und wo setzt die Calcitriol-Rückkopplung an?",
      "answer": "PTH1R vermittelt Wirkungen in Niere und Knochen. Calcitriol aktiviert VDR in der Hauptzelle und dämpft die PTH-Transkription.",
      "level": "mittel",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4777331/"
    },
    {
      "prompt": "Welche Rolle hat α-Klotho im FGF23-Signalweg?",
      "answer": "Es wirkt als Korezeptor im kanonischen FGFR-Komplex.",
      "level": "mittel",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3861040/"
    },
    {
      "prompt": "Welchen Wert hat die normierte Sekretionskonstante am Sollwert?",
      "answer": "R = 0,5, weil C/C50 = 1. Das entspricht der Mitte zwischen den Asymptoten.",
      "level": "schwer",
      "source": "https://doi.org/10.1152/physrev.2001.81.1.239"
    },
    {
      "prompt": "Wie hängt die lokale Steigung am Sollwert von n ab?",
      "answer": "Sie beträgt −n/(4 C50). Größeres n erhöht bei gleichem Sollwert den Betrag der negativen Steigung.",
      "level": "schwer",
      "source": "https://www.academia.edu/81400490/A_Mathematical_Model_of_Acute_Response_of_Parathyroid_Hormone_to_Changes_in_Plasma_Ionized_Calcium_in_Normal_Humans"
    }
  ],
  "cortisol": [
    {
      "prompt": "Welche Zone bildet Aldosteron?",
      "answer": "Zona glomerulosa.",
      "level": "leicht",
      "source": "https://doi.org/10.1210/er.2010-0013"
    },
    {
      "prompt": "Welche Funktion hat StAR?",
      "answer": "Es erleichtert den Zugang von Cholesterin zur inneren Mitochondrienmembran.",
      "level": "leicht",
      "source": "https://doi.org/10.1210/er.2010-0013"
    },
    {
      "prompt": "Welche Rezeptoren koppeln die ACTH- und Angiotensin-II-Signale an die Rinde?",
      "answer": "MC2R für ACTH und AT1 für Angiotensin II.",
      "level": "mittel",
      "source": "https://doi.org/10.1210/er.2010-0013"
    },
    {
      "prompt": "Wie unterscheiden sich die Endschritte?",
      "answer": "CYP11B1 bildet Cortisol aus 11-Desoxycortisol. CYP11B2 bildet Aldosteron aus Desoxycorticosteron über Zwischenstufen.",
      "level": "mittel",
      "source": "https://doi.org/10.1210/er.2010-0013"
    },
    {
      "prompt": "Wie groß ist die relative Progesteron-21-Hydroxylierungsrate bei doppeltem Km?",
      "answer": "2/3 der maximalen Assayrate.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4505568/"
    },
    {
      "prompt": "Warum ist der Progesteron-Km allein keine Vorhersage für die Cortisolproduktion?",
      "answer": "Der Cortisolzweig verwendet 17α-Hydroxyprogesteron und erfordert nachgelagerte mitochondriale Umsetzung. Der gemessene Km gehört zum benannten Substrat im Assay.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4505568/"
    }
  ],
  "vision": [
    {
      "prompt": "Welches Molekül startet die Lichtantwort?",
      "answer": "Rhodopsin.",
      "level": "leicht",
      "source": "https://rest.uniprot.org/uniprotkb/P08100.json"
    },
    {
      "prompt": "Welches Signalmolekül öffnet den CNG-Kanal?",
      "answer": "cGMP.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8738139/"
    },
    {
      "prompt": "Weshalb hyperpolarisiert das Stäbchen bei Licht?",
      "answer": "PDE6 senkt cGMP. Der CNG-Kanal schließt zunehmend und der depolarisierende Einstrom fällt.",
      "level": "mittel",
      "source": "https://doi.org/10.1016/j.cell.2009.09.029"
    },
    {
      "prompt": "Was leisten Arrestin und GCAP1 bei der Erholung?",
      "answer": "Arrestin bremst phosphoryliertes Rhodopsin. GCAP1 unterstützt bei niedrigem Calcium die cGMP-Neubildung.",
      "level": "mittel",
      "source": "https://doi.org/10.1016/j.cell.2009.09.029"
    },
    {
      "prompt": "Wie groß ist I_rel bei C = Khalf, unabhängig von n?",
      "answer": "0,5, weil Zählerterm und der zweite Summand im Nenner gleich groß sind.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8738139/"
    },
    {
      "prompt": "Was ändert größeres n bei unverändertem Khalf?",
      "answer": "Die Kurve wird um den Halbmaximalpunkt steiler. Der Halbmaximalpunkt bleibt gleich. n zählt keine Bindungsstellen.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8738139/"
    }
  ],
  "water": [
    {
      "prompt": "Welcher Rezeptor empfängt AVP in der Hauptzelle?",
      "answer": "Der basolaterale V2-Rezeptor AVPR2.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9762968/"
    },
    {
      "prompt": "Welcher Wasserkanal wird akut vermehrt apikal eingebaut?",
      "answer": "Aquaporin-2.",
      "level": "leicht",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9762968/"
    },
    {
      "prompt": "Wie verbindet Gαs den V2-Rezeptor mit der PKA?",
      "answer": "Gαs stimuliert ADCY6. Das gebildete cAMP aktiviert PKA über deren regulatorische Untereinheiten.",
      "level": "mittel",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9762968/"
    },
    {
      "prompt": "Welche Stoffe passieren apikal AQP2 und ENaC?",
      "answer": "Wasser passiert AQP2. Natrium passiert den ENaC-Komplex mit SCNN1A.",
      "level": "mittel",
      "source": "https://doi.org/10.1152/ajprenal.00093.2015"
    },
    {
      "prompt": "Wie groß ist die Belegung bei freiem Liganden in doppelter Kd-Konzentration?",
      "answer": "Im Ein-Stellen-Modell zwei Drittel.",
      "level": "schwer",
      "source": "https://doi.org/10.1038/sj.bjp.0702220"
    },
    {
      "prompt": "Warum lässt sich daraus keine Urinosmolalität berechnen?",
      "answer": "Rezeptorbelegung ist ein vorgeschalteter Gleichgewichtswert. Wassertransport hängt zusätzlich von Kanalverteilung, Markgradient und Fluss ab.",
      "level": "schwer",
      "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2643977/"
    }
  ],
  "ovarian-follicular-growth": [
    {
      "prompt": "Welches Gonadotropin aktiviert FSHR?",
      "answer": "FSH wirkt an Granulosazellen.",
      "level": "leicht",
      "source": "https://www.sciencedirect.com/science/article/pii/030372079490278X"
    },
    {
      "prompt": "Welches Produkt entsteht aus Androstendion durch Aromatase?",
      "answer": "Östron.",
      "level": "leicht",
      "source": "https://doi.org/10.1074/jbc.M114.595108"
    },
    {
      "prompt": "Wie ergänzen sich Theka und Granulosa?",
      "answer": "LH unterstützt thekale Androgensynthese. FSH fördert in der Granulosa die Aromatisierung der bereitgestellten Androgene.",
      "level": "mittel",
      "source": "https://www.sciencedirect.com/science/article/pii/030372079490278X"
    },
    {
      "prompt": "Wozu dient StAR im LH-stimulierten Synthesezweig?",
      "answer": "Es stellt Cholesterin an der inneren Mitochondrienmembran für den Einstieg in die Steroidbiosynthese bereit.",
      "level": "mittel",
      "source": "https://www.rbmojournal.com/article/S1472-6483%2810%2960392-6/pdf"
    },
    {
      "prompt": "Welche relative Östronbildungsrate ergibt sich bei doppeltem Km?",
      "answer": "Zwei Drittel von Vmax im angegebenen Assaymodell.",
      "level": "schwer",
      "source": "https://doi.org/10.1074/jbc.M114.595108"
    },
    {
      "prompt": "Welche Grenzen hat der hier verwendete Km bei einer Übertragung auf den Follikel?",
      "answer": "Er hängt von Assaybedingungen wie pH und Reduktase ab. Die tatsächliche Östronproduktion hängt zusätzlich von Enzymmenge und thekaler Substratzufuhr ab.",
      "level": "schwer",
      "source": "https://doi.org/10.1074/jbc.M114.595108"
    }
  ],
  "cardiac-cycle": [
    {
      "prompt": "Welcher Kanal löst den Trigger-Ca²⁺-Einstrom aus?",
      "answer": "Der L-Typ-Kanal CaV1.2 mit CACNA1C als porenbildender Untereinheit.",
      "level": "leicht",
      "source": "https://doi.org/10.1038/415198a"
    },
    {
      "prompt": "Welches Protein bindet Ca²⁺ am kardialen dünnen Filament?",
      "answer": "Troponin C, kodiert durch TNNC1.",
      "level": "leicht",
      "source": "https://doi.org/10.1038/415198a"
    },
    {
      "prompt": "Wie unterscheiden sich die Calciumwege während der Relaxation?",
      "answer": "SERCA2a transportiert Calcium ins Retikulum. NCX1 trägt zum Export über das Sarkolemm bei.",
      "level": "mittel",
      "source": "https://doi.org/10.1038/415198a"
    },
    {
      "prompt": "Warum kann β1-Aktivierung die Relaxation beschleunigen?",
      "answer": "Gs/cAMP/PKA führt zur Phosphorylierung von Phospholamban, wodurch dessen Hemmung von SERCA2a abnimmt.",
      "level": "mittel",
      "source": "https://doi.org/10.1038/415198a"
    },
    {
      "prompt": "Was passiert mit der normierten Kraft bei sinkendem pCa?",
      "answer": "Freies Ca²⁺ und modellierte Kraft steigen. Bei pCa = pCa50 ist die Kraft halbmaximal.",
      "level": "schwer",
      "source": "https://www.jove.com/t/60427/in-vitro-assessment-of-cardiac-function-using-skinned-cardiomyocytes"
    },
    {
      "prompt": "Warum liefert die Kurve keinen Zeitverlauf eines Herzschlags?",
      "answer": "Sie beschreibt die Kraft bei vorgegebenem freiem Ca²⁺ im permeabilisierten Präparat. Das Modell enthält keine Membranerregung, Ca²⁺-Transienten oder Bewegung des intakten Herzens.",
      "level": "schwer",
      "source": "https://www.jove.com/t/60427/in-vitro-assessment-of-cardiac-function-using-skinned-cardiomyocytes"
    }
  ],
  "endokrin-schilddruesenfollikel-tsh-ft4": [
    {
      "prompt": "Welches Protein vermittelt den basolateralen Iodideinstrom?",
      "answer": "NIS · NIS koppelt Iodidaufnahme an den Natriumgradienten.",
      "level": "leicht",
      "source": "MOL6 · thyreozyt · f1",
      "options": [
        "NIS",
        "Pendrin",
        "TPO"
      ]
    },
    {
      "prompt": "Wo liegt der Hauptspeicher des iodierten Thyreoglobulins?",
      "answer": "Im Follikelkolloid · Thyreoglobulin wird apikal in das Follikellumen abgegeben.",
      "level": "leicht",
      "source": "MOL6 · thyreozyt · f2",
      "options": [
        "Im Zellkern",
        "Im Follikelkolloid",
        "In der Mitochondrienmatrix"
      ]
    },
    {
      "prompt": "Was geschieht nach der Kolloid-Endozytose im Hormonfreisetzungsweg?",
      "answer": "Lysosomale Proteolyse setzt gebundenes Hormon frei. · Das Hormon ist zuvor an Thyreoglobulin gebunden.",
      "level": "mittel",
      "source": "MOL6 · thyreozyt · f3",
      "options": [
        "TPO koppelt Tyrosine im Zellkern.",
        "DIO2 transportiert Iodid durch die Basalmembran.",
        "Lysosomale Proteolyse setzt gebundenes Hormon frei."
      ]
    },
    {
      "prompt": "Welche Rollen haben Pendrin und TPO?",
      "answer": "Pendrin unterstützt apikalen Anionentransport, TPO Organifizierung und Kopplung. · Die Vermittlung des Transports und die enzymatische Weiterverarbeitung liegen an der apikalen Seite.",
      "level": "mittel",
      "source": "MOL6 · thyreozyt · f4",
      "options": [
        "Pendrin unterstützt apikalen Anionentransport, TPO Organifizierung und Kopplung.",
        "Pendrin koppelt iodierte Tyrosine, TPO bildet cAMP.",
        "Beide vermitteln basolaterale TSH-Bindung."
      ]
    },
    {
      "prompt": "Wie kann TSH die Drüse stimulieren und die W89-Kurve dennoch fallen?",
      "answer": "W89 beschreibt die inverse Beziehung im Regelkreis, während TSH direkt den Thyreozyten stimuliert. · Die Kurve verknüpft Gleichgewichtswerte und misst keine akute zelluläre Dosisantwort.",
      "level": "schwer",
      "source": "MOL6 · thyreozyt · f5",
      "options": [
        "TSH hemmt den Thyreozyten in beiden Situationen.",
        "W89 beschreibt die inverse Beziehung im Regelkreis, während TSH direkt den Thyreozyten stimuliert.",
        "DIO2 blockiert den TSH-Rezeptor bei Populationsmessungen."
      ]
    },
    {
      "prompt": "Welches Ergebnis liefert der obere W89-TSH-Endpunkt?",
      "answer": "13 pmol/L fT4 · Einsetzen des oberen TSH-Endpunkts in den invertierten Fit ergibt diesen Wert. Quelle ist der W89-Fit nach Fitzgerald und Bean.",
      "level": "schwer",
      "source": "MOL6 · thyreozyt · f6",
      "options": [
        "17 pmol/L fT4",
        "26 pmol/L fT4",
        "13 pmol/L fT4"
      ]
    },
    {
      "prompt": "Wo nimmt der Thyreozyt Iodid auf?",
      "answer": "Basolateral über NIS.",
      "level": "leicht",
      "source": "MOL10 · thyreozyt-q1 · https://www.ncbi.nlm.nih.gov/books/NBK285550/"
    },
    {
      "prompt": "Welches Protein dient als Gerüst und Speicher?",
      "answer": "Thyreoglobulin im Kolloid.",
      "level": "leicht",
      "source": "MOL10 · thyreozyt-q2 · https://www.ncbi.nlm.nih.gov/books/NBK285550/"
    },
    {
      "prompt": "Welche Aufgabe hat DUOX2 bei der Organifizierung?",
      "answer": "Es liefert das von TPO verwendete Wasserstoffperoxid.",
      "level": "mittel",
      "source": "MOL10 · thyreozyt-q3 · https://rest.uniprot.org/uniprotkb/Q9NRD8.json"
    },
    {
      "prompt": "Wie wird gebundenes Schilddrüsenhormon freigesetzt?",
      "answer": "Endozytose des TG und lysosomale Proteolyse.",
      "level": "mittel",
      "source": "MOL10 · thyreozyt-q4 · https://www.ncbi.nlm.nih.gov/books/NBK285550/"
    },
    {
      "prompt": "Wie groß ist die NIS-Rate bei vierfachem Km im Lehrmodell?",
      "answer": "510,8 pmol Iodid je Messintervall von 4 min, also vier Fünftel des publizierten Vmax.",
      "level": "schwer",
      "source": "MOL10 · thyreozyt-q5 · https://doi.org/10.1371/journal.pone.0229085"
    },
    {
      "prompt": "Weshalb lassen sich NIS- und DIO2-Km nicht als gemeinsamer Regler verwenden?",
      "answer": "Sie beziehen sich auf verschiedene Substrate, Assays und Prozesse. NIS bewegt Iodid, DIO2 setzt freies T4 zu T3 um.",
      "level": "schwer",
      "source": "MOL10 · thyreozyt-q6 · https://doi.org/10.1210/endo.137.8.8754756"
    }
  ],
  "reproduktion-prostata-zitrat": [
    {
      "prompt": "Welches Protein bindet Androgene als Transkriptionsregulator?",
      "answer": "AR · AR ist ein ligandenabhängiger Rezeptor.",
      "level": "leicht",
      "source": "MOL6 · prostata-druesenepithelzelle · f1",
      "options": [
        "AR",
        "ACO2",
        "KLK3"
      ]
    },
    {
      "prompt": "Welches Gen kodiert PSA?",
      "answer": "KLK3 · KLK3 kodiert die sekretierte PSA-Protease.",
      "level": "leicht",
      "source": "MOL6 · prostata-druesenepithelzelle · f2",
      "options": [
        "KLK2",
        "KLK3",
        "SLC39A1"
      ]
    },
    {
      "prompt": "Welches Produkt entsteht aus Testosteron durch SRD5A2?",
      "answer": "Dihydrotestosteron · SRD5A2 ist eine Steroidreduktase.",
      "level": "mittel",
      "source": "MOL6 · prostata-druesenepithelzelle · f3",
      "options": [
        "Zitrat",
        "Isocitrat",
        "Dihydrotestosteron"
      ]
    },
    {
      "prompt": "Warum begünstigt Zink die Zitratanreicherung?",
      "answer": "Es hemmt die mitochondriale Aconitase. · Die gehemmte Isomerisierung begrenzt die Verwertung von Zitrat.",
      "level": "mittel",
      "source": "MOL6 · prostata-druesenepithelzelle · f4",
      "options": [
        "Es hemmt die mitochondriale Aconitase.",
        "Es aktiviert die Zitratoxidation.",
        "Es ersetzt den Androgenrezeptor."
      ]
    },
    {
      "prompt": "Welchen dimensionslosen Wert liefert W91 bei T = Kd?",
      "answer": "0,5 · Der Nenner ist dann doppelt so groß wie der Zähler. Die Antwortwerte stammen aus den W91-Beispielen.",
      "level": "schwer",
      "source": "MOL6 · prostata-druesenepithelzelle · f5",
      "options": [
        "0,2",
        "0,5",
        "0,8"
      ]
    },
    {
      "prompt": "Welche Aussage verbindet Präparat und W91-Modell korrekt?",
      "answer": "Humanes Präparat, Kd aus einem Rattenassay und normiertes Zitratmodell. · Modell und Bild haben verschiedene Evidenzquellen.",
      "level": "schwer",
      "source": "MOL6 · prostata-druesenepithelzelle · f6",
      "options": [
        "Das humane Präparat belegt das Kd direkt.",
        "Die normierte Kurve misst humane absolute Zitratkonzentrationen.",
        "Humanes Präparat, Kd aus einem Rattenassay und normiertes Zitratmodell."
      ]
    }
  ],
  "haut-ekkrine-schweissdruese": [
    {
      "prompt": "Welcher Kanal leitet Chlorid im Gang?",
      "answer": "CFTR · CFTR trägt zur Chloridleitfähigkeit bei.",
      "level": "leicht",
      "source": "MOL6 · ekkrine-schweissdruesen-gangzelle · f1",
      "options": [
        "CFTR",
        "ENaC",
        "AQP5"
      ]
    },
    {
      "prompt": "Welches Ion gelangt über ENaC aus dem Lumen in die Gangzelle?",
      "answer": "Natrium · ENaC ist natriumselektiv.",
      "level": "leicht",
      "source": "MOL6 · ekkrine-schweissdruesen-gangzelle · f2",
      "options": [
        "Chlorid",
        "Natrium",
        "Zink"
      ]
    },
    {
      "prompt": "Welche Rolle hat die basolaterale Natrium-Kalium-ATPase?",
      "answer": "Sie erhält den Natriumgradienten. · ATP-abhängiger Natriumausstrom hält intrazelluläres Natrium niedrig.",
      "level": "mittel",
      "source": "MOL6 · ekkrine-schweissdruesen-gangzelle · f3",
      "options": [
        "Sie synthetisiert Chlorid.",
        "Sie macht AQP5 zum Natriumkanal.",
        "Sie erhält den Natriumgradienten."
      ]
    },
    {
      "prompt": "Wie gehört M3 zum Gangmodell?",
      "answer": "M3 vermittelt den cholinergen Sekretionsreiz im Endstück. · Der Sekretionsreiz wirkt vor der Salzrückresorption.",
      "level": "mittel",
      "source": "MOL6 · ekkrine-schweissdruesen-gangzelle · f4",
      "options": [
        "M3 vermittelt den cholinergen Sekretionsreiz im Endstück.",
        "M3 ist die apikale Chloridleitfähigkeit im Gang.",
        "M3 ist eine Untereinheit von ENaC."
      ]
    },
    {
      "prompt": "Welcher Hautabfluss schließt die mittlere W92-Bilanz?",
      "answer": "194,300 pmol/min · W92 berechnet den Abfluss als Primärfluss minus Rückresorption. Alle Antwortwerte sind derselbe W92-Rechenpunkt.",
      "level": "schwer",
      "source": "MOL6 · ekkrine-schweissdruesen-gangzelle · f5",
      "options": [
        "810,700 pmol/min",
        "194,300 pmol/min",
        "1.005,000 pmol/min"
      ]
    },
    {
      "prompt": "Was braucht eine direkte Umrechnung von W87-Fluss auf einen Einzeldrüsenfluss?",
      "answer": "Eine Zuordnung von Drüse zu Hautfläche und denselben betrachteten Stoff. · W87 und W92 verwenden verschiedene Flächenbezüge und Ionen.",
      "level": "schwer",
      "source": "MOL6 · ekkrine-schweissdruesen-gangzelle · f6",
      "options": [
        "Nur die Umrechnung von Nano zu Piko.",
        "Nur eine andere Darstellung der Dezimalstellen.",
        "Eine Zuordnung von Drüse zu Hautfläche und denselben betrachteten Stoff."
      ]
    }
  ],
  "bewegungsapparat-epiphysenfuge": [
    {
      "prompt": "Welches Kollagen kennzeichnet die hypertrophe Zone?",
      "answer": "Kollagen X · Hypertrophe Chondrozyten bilden typischerweise Kollagen X.",
      "level": "leicht",
      "source": "MOL6 · wachstumsfugen-chondrozyt · f1",
      "options": [
        "Kollagen X",
        "Kollagen II",
        "Thyreoglobulin"
      ]
    },
    {
      "prompt": "Welche Spezies zeigt das W94-Präparat?",
      "answer": "Wildtypmaus · Die Bildquelle dokumentiert einen Wildtypmausschnitt.",
      "level": "leicht",
      "source": "MOL6 · wachstumsfugen-chondrozyt · f2",
      "options": [
        "Ratte",
        "Wildtypmaus",
        "Mensch"
      ]
    },
    {
      "prompt": "Was bewirkt PTHrP über PTH1R?",
      "answer": "Es verzögert den hypertrophen Übergang. · PTHrP erhält Zellen länger im proliferativen Zustand.",
      "level": "mittel",
      "source": "MOL6 · wachstumsfugen-chondrozyt · f3",
      "options": [
        "Es übernimmt die Funktion von Kollagen II.",
        "Es ist die terminale Kollagenase.",
        "Es verzögert den hypertrophen Übergang."
      ]
    },
    {
      "prompt": "Wie trägt IHH zur negativen Rückkopplung bei?",
      "answer": "IHH fördert PTHrP, das die Entstehung weiterer IHH-produzierender Zellen verzögert. · Der verzögerte Übergang begrenzt die Nachlieferung prähypertropher Zellen.",
      "level": "mittel",
      "source": "MOL6 · wachstumsfugen-chondrozyt · f4",
      "options": [
        "IHH fördert PTHrP, das die Entstehung weiterer IHH-produzierender Zellen verzögert.",
        "IHH hemmt PTHrP und beschleunigt gleichzeitig die eigene Produktion.",
        "IHH spaltet direkt Kollagen X im Extrazellulärraum."
      ]
    },
    {
      "prompt": "Was ergibt der mittlere W94-Rechenpunkt als Längenwachstum?",
      "answer": "308 µm/Tag · Zellumsatz mal terminale axiale Höhe ergibt den mittleren W94-Wert. Die Alternativen sind die W94-Randbeispiele.",
      "level": "schwer",
      "source": "MOL6 · wachstumsfugen-chondrozyt · f5",
      "options": [
        "154 µm/Tag",
        "308 µm/Tag",
        "462 µm/Tag"
      ]
    },
    {
      "prompt": "Wie sind Bild, W94-Zahlen und Datenbank-IDs zu beschriften?",
      "answer": "Wildtypmaus, proximale Rattentibia, humane Molekülreferenzen. · Die Art ergibt sich jeweils aus der angegebenen Bild-, Modell- oder Katalogquelle.",
      "level": "schwer",
      "source": "MOL6 · wachstumsfugen-chondrozyt · f6",
      "options": [
        "Mensch, Mensch, Mensch.",
        "Ratte, Ratte, Maus.",
        "Wildtypmaus, proximale Rattentibia, humane Molekülreferenzen."
      ]
    }
  ]
};
molecularQuestions["haut-ekkrine-chlorid"] = molecularQuestions["haut-ekkrine-schweissdruese"];
molecularQuestions["harnsystem-nierenmark-sammelrohr"] = molecularQuestions["water"];
molecularQuestions["reproduktion-ovarialfollikel"] = molecularQuestions["ovarian-follicular-growth"];

const mol9Questions = {
  "harnsystem-nierenmark-sammelrohr": [
    {
      "prompt": "Welches Protein bildet den regulierten Wasserkanal?",
      "answer": "Aquaporin-2.",
      "level": "leicht",
      "source": "DHTMOL9 · niere-1"
    },
    {
      "prompt": "Wo befinden sich die Podozyten?",
      "answer": "Auf der Außenseite der glomerulären Kapillaren in der Rinde.",
      "level": "leicht",
      "source": "DHTMOL9 · niere-2"
    },
    {
      "prompt": "Wie gelangt AQP2 nach einem ADH-Signal an die Oberfläche?",
      "answer": "V2 aktiviert über Gs cAMP/PKA. Der Nettoverkehr verschiebt AQP2 zur apikalen Membran.",
      "level": "mittel",
      "source": "DHTMOL9 · niere-3"
    },
    {
      "prompt": "Welche Funktion haben Vasa recta im W86-Kontext?",
      "answer": "Ihr Gegenstromaustausch hilft, den Markgradienten zu erhalten.",
      "level": "mittel",
      "source": "DHTMOL9 · niere-4"
    },
    {
      "prompt": "Warum erhöht ein Nephrindefekt die Albuminpassage?",
      "answer": "Die Schlitzarchitektur verliert ihre selektive Barrierefunktion. Endothel und Basalmembran bleiben weitere Teilbarrieren.",
      "level": "schwer",
      "source": "DHTMOL9 · niere-5"
    },
    {
      "prompt": "Warum kann ADH bei geschwächtem Markgradienten nur begrenzt konzentrieren?",
      "answer": "AQP2 erhöht die Permeabilität. Wassertransport hängt zusätzlich vom osmotischen Gefälle ab.",
      "level": "schwer",
      "source": "DHTMOL9 · niere-6"
    }
  ],
  "herz-sinusknoten-rampe": [
    {
      "prompt": "Welcher Kanal trägt wesentlich zum If bei?",
      "answer": "HCN4.",
      "level": "leicht",
      "source": "DHTMOL9 · sinusknoten-1"
    },
    {
      "prompt": "Welcher Rezeptor empfängt Acetylcholin?",
      "answer": "Der muskarinische M2-Rezeptor CHRM2.",
      "level": "leicht",
      "source": "DHTMOL9 · sinusknoten-2"
    },
    {
      "prompt": "Was bewirkt mehr cAMP an HCN4?",
      "answer": "Die Aktivierung verschiebt sich zu positiveren Potenzialen. Bei gleichem diastolischem Potenzial wird If größer.",
      "level": "mittel",
      "source": "DHTMOL9 · sinusknoten-3"
    },
    {
      "prompt": "Welche zusätzliche Wirkung kann M2 haben?",
      "answer": "Über Gβγ aktiviert M2 GIRK. Der Kaliumstrom kann die Zelle zusätzlich hyperpolarisieren.",
      "level": "mittel",
      "source": "DHTMOL9 · sinusknoten-4"
    },
    {
      "prompt": "Warum ist die früher erreichte Schwelle im Diagramm ein Modellresultat?",
      "answer": "Start und Schwelle sind fest. Die W81-Reglergrenzen verändern die Nettosteigung. Das Modell bildet einzelne Ionenströme und Änderungen des Startpotenzials nur indirekt ab.",
      "level": "schwer",
      "source": "DHTMOL9 · sinusknoten-5"
    },
    {
      "prompt": "Wie ergänzen sich If und die Calciumkanäle?",
      "answer": "If trägt früh zum langsamen Spannungsanstieg bei. Calciumkanäle unterstützen die spätere Depolarisation und Erregung.",
      "level": "schwer",
      "source": "DHTMOL9 · sinusknoten-6"
    }
  ],
  "reproduktion-ovarialfollikel": [
    {
      "prompt": "Welche Zelle exprimiert im Follikel Aromatase?",
      "answer": "Die Granulosazelle.",
      "level": "leicht",
      "source": "DHTMOL9 · ovarialfollikel-1"
    },
    {
      "prompt": "Welches Östrogen entsteht aus Testosteron?",
      "answer": "17β-Östradiol.",
      "level": "leicht",
      "source": "DHTMOL9 · ovarialfollikel-2"
    },
    {
      "prompt": "Was trägt die Theka zur Östradiolbildung bei?",
      "answer": "LH-stimulierte Thekazellen liefern Androgene als Vorstufen.",
      "level": "mittel",
      "source": "DHTMOL9 · ovarialfollikel-3"
    },
    {
      "prompt": "Welche Bedeutung hat INHBA?",
      "answer": "Es liefert die βA-Untereinheit. Der Dimerpartner entscheidet, ob Activin A oder Inhibin A entsteht.",
      "level": "mittel",
      "source": "DHTMOL9 · ovarialfollikel-4"
    },
    {
      "prompt": "Wie hoch ist die Anfangsrate bei S = Km im Lehrbeispiel?",
      "answer": "52,35 pmol/min, die Hälfte der in der Quelle angegebenen 104,7 pmol/min.",
      "level": "schwer",
      "source": "DHTMOL9 · ovarialfollikel-5"
    },
    {
      "prompt": "Warum liefert die Sättigungskurve keinen Serumwert für W88?",
      "answer": "Sie beschreibt die Anfangsrate eines Assays. Der Serumwert hängt zusätzlich von Gewebemenge, Verteilung und Clearance ab.",
      "level": "schwer",
      "source": "DHTMOL9 · ovarialfollikel-6"
    }
  ],
  "harnsystem-harnblase-fuellung": [
    {
      "prompt": "Welche Zellen grenzen direkt an den Harn?",
      "answer": "Die urothelialen Deckzellen.",
      "level": "leicht",
      "source": "DHTMOL9 · harnblase-1"
    },
    {
      "prompt": "Was aktiviert P2X3?",
      "answer": "Extrazelluläres ATP.",
      "level": "leicht",
      "source": "DHTMOL9 · harnblase-2"
    },
    {
      "prompt": "Wo wirken Uroplakin-Plaques und Tight Junctions?",
      "answer": "Plaques vermindern transzellulären Durchtritt. Tight Junctions dichten die Zellzwischenräume ab.",
      "level": "mittel",
      "source": "DHTMOL9 · harnblase-3"
    },
    {
      "prompt": "Welche Aufgabe hat der Detrusor?",
      "answer": "Er ist der glatte Blasenmuskel, dessen Kontraktion zur Miktion beiträgt.",
      "level": "mittel",
      "source": "DHTMOL9 · harnblase-4"
    },
    {
      "prompt": "Wie trennt der P2X3-Knockout Reizerzeugung und Empfang?",
      "answer": "ATP wird weiterhin freigesetzt. Die purinerge afferente Antwort und die Füllungsschwelle ändern sich.",
      "level": "schwer",
      "source": "DHTMOL9 · harnblase-5"
    },
    {
      "prompt": "Warum lässt sich aus intravesikalem ATP kein Öffnungsanteil von P2X3 berechnen?",
      "answer": "Die ATP-Konzentration am gewebeseitigen Rezeptor, dessen Dosis-Wirkungs-Beziehung und die Desensitisierung fehlen.",
      "level": "schwer",
      "source": "DHTMOL9 · harnblase-6"
    }
  ]
};
for (const [lab, questions] of Object.entries(mol9Questions)) {
  molecularQuestions[lab] = [...(molecularQuestions[lab] ?? []), ...questions];
}

molecularQuestions["mineral-metabolism"] = [
  ...(molecularQuestions["mineral-metabolism"] ?? []),
  {"prompt": "Welche Zelle baut mineralisierte Matrix ab?", "answer": "Der Osteoklast.", "level": "leicht", "source": "https://doi.org/10.1038/nature01658"},
  {"prompt": "Welches Molekül fängt RANKL ab?", "answer": "Der lösliche Köderrezeptor OPG.", "level": "leicht", "source": "https://doi.org/10.1002/jcp.20036"},
  {"prompt": "Wie arbeiten CA2 und CTSK zusammen?", "answer": "CA2 stellt Protonen für die Ansäuerung bereit; Cathepsin K baut in der sauren Lakune Kollagen ab.", "level": "mittel", "source": "https://rest.uniprot.org/uniprotkb/P43235.json"},
  {"prompt": "Warum begünstigt ALPL die Mineralisation?", "answer": "Es baut mineralisationshemmendes Pyrophosphat ab.", "level": "mittel", "source": "https://rest.uniprot.org/uniprotkb/P05186.json"},
  {"prompt": "Wie ändert sich der Quotient bei konstantem RANKL und verdoppeltem OPG?", "answer": "Er halbiert sich. Das ist eine Quotientenrechnung ohne direkte Aussage zur Resorptionsrate.", "level": "schwer", "source": "https://doi.org/10.1002/jcp.20036"},
  {"prompt": "Warum kann derselbe Quotient unterschiedliche Resorption begleiten?", "answer": "Die absoluten Ligandenmengen, RANK-Verfügbarkeit und weitere Signale wie M-CSF können sich unterscheiden.", "level": "schwer", "source": "https://doi.org/10.1002/jcp.20036"},
];
molecularQuestions["cardiac-cycle"] = [
  ...(molecularQuestions["cardiac-cycle"] ?? []),
  {"prompt": "Was tut die Arbeitszelle nach dem Eintreffen der Erregung?", "answer": "Sie entwickelt Kraft; die spontane Impulsbildung ist Aufgabe des Sinusknotens.", "level": "leicht", "source": "https://doi.org/10.1038/415198a"},
  {"prompt": "Welche Troponinuntereinheit bindet das regulatorische Calcium?", "answer": "Troponin C (TNNC1).", "level": "leicht", "source": "https://rest.uniprot.org/uniprotkb/P63316.json"},
  {"prompt": "Was folgt auf Phospholamban-Phosphorylierung?", "answer": "Die SERCA-Hemmung nimmt ab und Relaxation wird begünstigt.", "level": "mittel", "source": "https://doi.org/10.1038/415198a"},
  {"prompt": "Warum wird bei hoher Calciumkonzentration ein Plateau erreicht?", "answer": "Die aktivierbaren Filamente nähern sich ihrer maximalen Aktivierung.", "level": "mittel", "source": "https://doi.org/10.1371/journal.pcbi.1005126"},
  {"prompt": "Was bewirkt eine größere Sarkomerlänge im Versuch?", "answer": "Sie erhöht die maximal aktivierbare Spannung und verschiebt die Aktivierung zu niedrigerem Calcium.", "level": "schwer", "source": "https://doi.org/10.1152/ajpheart.00667.2001"},
  {"prompt": "Warum ist die interpolierte Frank-Starling-Kurve keine Schlagvolumenprognose?", "answer": "Sie beschreibt stationäre Spannung eines Trabekels; Kammergeometrie, Nachlast und zeitlicher Verlauf fehlen.", "level": "schwer", "source": "https://doi.org/10.1152/ajpheart.00667.2001"},
];
molecularQuestions["harnsystem-nierenmark-sammelrohr"] = [
  ...(molecularQuestions["harnsystem-nierenmark-sammelrohr"] ?? []),
  {"prompt": "Welches Adhäsionsprotein liegt in der Schlitzmembran?", "answer": "Nephrin.", "level": "leicht", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC200981/"},
  {"prompt": "Was ist TRPC6?", "answer": "Ein calciumpermeabler Kationenkanal.", "level": "leicht", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC1360984/"},
  {"prompt": "Wie unterscheiden sich CD2AP und Synaptopodin?", "answer": "CD2AP vermittelt die Adapterkopplung, Synaptopodin organisiert Aktinstrukturen der Fortsätze.", "level": "mittel", "source": "https://rest.uniprot.org/uniprotkb/Q8N3V7.json"},
  {"prompt": "Was beschreibt der Siebkoeffizient?", "answer": "Das Verhältnis der Stoffkonzentrationen im Filtrat und im Plasma bzw. Perfusat.", "level": "mittel", "source": "https://doi.org/10.1152/physrev.00020.2002"},
  {"prompt": "Warum liegt Albumin trotz ähnlichen Radius unter dem gleich großen Ficoll im Vergleichsassay?", "answer": "Radius allein erfasst Form, Ladung und Wechselwirkung mit der Barriere nicht.", "level": "schwer", "source": "https://doi.org/10.1152/ajprenal.2001.281.1.F103"},
  {"prompt": "Warum darf die gesamte Siebkurve nicht mit Nephrin allein gleichgesetzt werden?", "answer": "Endothel, Basalmembran und Podozyten bestimmen gemeinsam, welche Moleküle ins Filtrat gelangen.", "level": "schwer", "source": "https://doi.org/10.1152/physrev.00020.2002"},
];
molecularQuestions["glucose"] = [
  ...(molecularQuestions["glucose"] ?? []),
  {"prompt": "Welches Enzym phosphoryliert Glukose für die Sensorfunktion?", "answer": "Glucokinase.", "level": "leicht", "source": "https://doi.org/10.3389/fphys.2019.00148"},
  {"prompt": "Welches Signal löst die Granulaexozytose aus?", "answer": "Der Anstieg des intrazellulären Calciums.", "level": "leicht", "source": "https://doi.org/10.1152/physrev.00008.2017"},
  {"prompt": "Was bewirkt ein Anstieg von ATP/ADP am KATP-Kanal?", "answer": "Die Offenwahrscheinlichkeit sinkt und die Membran depolarisiert.", "level": "mittel", "source": "https://doi.org/10.1152/physrev.00008.2017"},
  {"prompt": "Warum ist GLUT2 kein allgemeines Synonym für den humanen Betazell-Glukosetransport?", "answer": "Beim Menschen tragen GLUT1 und GLUT3 wesentlich bei; GLUT2 dominiert typischerweise bei Nagern.", "level": "mittel", "source": "https://doi.org/10.1152/physrev.00008.2017"},
  {"prompt": "Wie unterscheidet sich die Kooperativität bei GCK und Hämoglobin?", "answer": "GCK zeigt kinetische Kooperativität in einem Monomer; bei Hämoglobin koppelt die O₂-Bindung mehrere Untereinheiten.", "level": "schwer", "source": "https://doi.org/10.3389/fphys.2019.00148"},
  {"prompt": "Warum sind Sekretionsschwelle, Halbmaximum und GCK-Exponent verschiedene Parameter?", "answer": "Die Schwelle bezeichnet den Beginn des stärkeren Anstiegs, das Halbmaximum einen Punkt der Sekretionskurve und der GCK-Exponent die Steilheit der Enzymaktivität.", "level": "schwer", "source": "https://doi.org/10.3389/fendo.2019.00680"},
];
