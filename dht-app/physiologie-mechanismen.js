const pubmed = id => 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
const uniprot = id => 'https://www.uniprot.org/uniprotkb/' + id + '/entry';

function step(id, title, structure, organ, tissue, cell, cellID, molecule, proteins, material, source, matches = [title]) {
  const sources = [...new Set([source, ...proteins.map(uniprot)].filter(Boolean))];
  return { id, title, structure, matches: [...new Set([title, ...matches])], sources, stages: [
    { text: organ },
    { text: tissue, material: material?.[0] },
    { text: cell, ids: [cellID].flat(), material: material?.[1] },
    { text: molecule, ids: proteins, material: material?.[2] },
  ] };
}

const heartMaterial = ['histologie-herzmuskel', 'zelle-kardiomyozyten-he', 'alphafold-p45379'];
const heartSource = pubmed(11805843);
function heart(id, title, organ, tissue, cell, molecule, proteins, matches) {
  return step(id, title, 'Herzmuskel', organ, tissue, cell, 'CL:0000746', molecule,
    proteins, heartMaterial, heartSource, matches);
}
const filling = heart('fuellung', 'Füllung', 'Blut strömt aus den Vorhöfen durch die offenen Segelklappen in die Kammern.',
  'Das entspannte Arbeitsmyokard dehnt sich mit der zunehmenden Füllung.',
  'Ventrikuläre Kardiomyozyten halten die zytosolische Ca²⁺-Konzentration niedrig.',
  'SERCA2a hält Ca²⁺ im sarkoplasmatischen Retikulum verfügbar. Im Troponinkomplex stabilisiert Troponin T (TNNT2) die Kopplung an Tropomyosin.',
  ['P16615', 'P45379'], ['Füllung', 'Kammerfüllung']);
const tension = heart('anspannung', 'Anspannung', 'Nach Schluss der Segelklappen steigt der Druck bei geschlossenen Taschenklappen und nahezu konstantem Kammervolumen.',
  'Das ventrikuläre Arbeitsmyokard entwickelt Spannung entlang seiner Muskelfaserzüge.',
  'In Kardiomyozyten koppelt die Depolarisation der T-Tubuli das Aktionspotenzial an einen Ca²⁺-Anstieg.',
  'CaV1.2 lässt Ca²⁺ einströmen, das RYR2 am sarkoplasmatischen Retikulum öffnet. Ca²⁺ bindet an Troponin C und gibt über den Troponin-Tropomyosin-Komplex Aktin für Myosin frei.',
  ['Q13936', 'Q92736', 'P63316', 'P45379'], ['Anspannung', 'Isovolumetrische Kontraktion']);
const ejection = heart('auswurf', 'Auswurf', 'Übersteigt der Kammerdruck den arteriellen Druck, öffnen sich die Taschenklappen und Blut wird ausgeworfen.',
  'Die Faserzüge des Arbeitsmyokards verkürzen sich und verformen die Kammerwand.',
  'Kardiomyozyten verkürzen ihre Sarkomere durch zyklische Aktin-Myosin-Interaktion.',
  'Myosin (MYH7) setzt ATP um und verschiebt Aktinfilamente. Der durch Ca²⁺ aktivierte Troponinkomplex mit TNNT2 hält die Bindungsstellen zugänglich.',
  ['P12883', 'P68032', 'P45379'], ['Auswurf', 'Austreibung']);
const relaxation = heart('entspannung', 'Entspannung', 'Nach Schluss der Taschenklappen fällt der Kammerdruck bis zur Öffnung der Segelklappen.',
  'Das Arbeitsmyokard verliert aktiv aufgebaute Spannung.',
  'Kardiomyozyten senken das freie zytosolische Ca²⁺ und beenden den Querbrückenzyklus.',
  'SERCA2a pumpt Ca²⁺ in das sarkoplasmatische Retikulum zurück. Ca²⁺ löst sich von Troponin C, sodass der Troponinkomplex mit TNNT2 Tropomyosin wieder in die hemmende Lage bringt.',
  ['P16615', 'P63316', 'P45379'], ['Entspannung', 'Isovolumetrische Relaxation']);
relaxation.stages[3].material = 'alphafold-p16615-physio';
const atrium = heart('vorhofsystole', 'Vorhofsystole', 'Die Vorhöfe kontrahieren und ergänzen die Kammerfüllung.',
  'Vorhofmyokard entwickelt kurz vor der Kammersystole Spannung.',
  'Vorhofkardiomyozyten bilden nach ihrer Erregung aktive Querbrücken.',
  'Der Anstieg von Ca²⁺ aktiviert den Troponinkomplex mit TNNT2 und damit den Aktin-Myosin-Zyklus.',
  ['P63316', 'P45379'], ['Vorhofsystole', 'Vorhofkontraktion']);
const sinus = step('sinus', 'Sinusknoten / P', 'Sinusknoten und Vorhöfe',
  'Die vom Sinusknoten ausgehende Erregung breitet sich über beide Vorhöfe aus.',
  'Spezialisiertes Myokard des Sinusknotens gibt den Rhythmus vor.',
  'Schrittmacherzellen depolarisieren zwischen zwei Aktionspotenzialen von selbst.', 'CL:1000477',
  'HCN4 trägt zum durch Hyperpolarisation aktivierten Schrittmacherstrom bei.', ['Q9Y3Q4'],
  [], pubmed(16407510));

const lungMaterial = ['lung-ftu', 'lung-cell', 'alphafold-p11686'];
function lung(id, title, organ, tissue, cell, molecule, matches) {
  return step(id, title, 'Lunge und Alveolen', organ, tissue, cell, 'CL:0002063',
    molecule, ['P11686', 'P07988'], lungMaterial, pubmed(7767391), matches);
}
const inspiration = lung('ein', 'Einatmung', 'Das Zwerchfell senkt sich. Die Lunge dehnt sich und Luft strömt in die Alveolen.',
  'Pleura und elastisches Lungengewebe übertragen die Volumenzunahme bis zu den Alveolarsepten.',
  'Typ-II-Pneumozyten geben Surfactant an die Flüssigkeitsschicht der Alveolen ab.',
  'SP-B und SP-C fördern die Verteilung der Surfactantlipide an der Luft-Flüssigkeits-Grenze.');
const expiration = lung('aus', 'Ausatmung', 'In Ruhe treiben die elastischen Rückstellkräfte Luft aus der Lunge.',
  'Alveolarsepten und elastische Fasern verkleinern die belüftete Oberfläche.',
  'Der von Typ-II-Pneumozyten gebildete Film wird bei abnehmender Alveolarfläche komprimiert.',
  'SP-C unterstützt das reversible Umlagern des Surfactantfilms. Die niedrige Oberflächenspannung stabilisiert kleine Alveolen.');
const exchange = step('gasaustausch', 'Gasaustausch', 'Alveole und Lungenkapillare',
  'Sauerstoff gelangt aus Alveolen ins Kapillarblut, Kohlendioxid in Gegenrichtung.',
  'Alveolarepithel, Basalmembran und Kapillarendothel bilden die dünne Diffusionsbarriere.',
  'Typ-I-Pneumozyten bilden die flache Diffusionsfläche. Erythrozyten nehmen Sauerstoff auf und setzen aus Bicarbonat gebildetes CO₂ frei.',
  'CL:0002062', 'Hämoglobin bindet O₂ reversibel über seine Hämgruppen. Carboanhydrase II beschleunigt im Erythrozyten die Umwandlung von Bicarbonat und CO₂.',
  ['P69905', 'P68871', 'P00918'], ['lung-ftu', 'red-cell', 'haemoglobin'], 'https://www.rcsb.org/structure/1A3N');
const pulmonaryExchange = {
  ...exchange,
  sources: [
    ...exchange.sources,
    pubmed(14189911), // Elektronenmikroskopische Morphometrie der Blut-Luft-Schranke
    pubmed(19238447), // Typ-I-artiges Epithel und Endothel in humaner Kokultur
    pubmed(6690986),  // Struktureller Nachweis der O₂-Bindung an Hämoglobin
    pubmed(6814190),  // Kinetik beider Carboanhydrasen menschlicher Erythrozyten
    pubmed(6782059),  // Primärmodell des pulmonalen O₂- und CO₂-Austauschs
  ],
};

const glomerulus = step('filtration', 'Filtration', 'Nierenkörperchen',
  'Kapillardruck treibt Wasser und kleine gelöste Stoffe aus dem Glomerulus in den Bowman-Raum.',
  'Fenestriertes Endothel, glomeruläre Basalmembran und Schlitzmembranen bilden die Filtrationsbarriere.',
  'Podozyten umgreifen die Kapillaren. Zwischen benachbarten Fußfortsätzen bleiben Filtrationsschlitze.',
  'CL:0000653', 'Nephrin (NPHS1) ist ein Strukturprotein der Schlitzmembran und für den Rückhalt von Plasmaproteinen wesentlich.',
  ['O60500'], ['histologie-nierenkoerperchen-pas', 'podocyte', 'alphafold-o60500'], pubmed(9660941));
const proximal = step('rueckresorption', 'Proximale Rückresorption', 'Proximaler Tubulus',
  'Im proximalen Tubulus gehen filtrierte Glukose, Natrium und Wasser zurück ins Blut.',
  'Das einschichtige Tubulusepithel besitzt einen apikalen Bürstensaum und eine basolaterale Transportfläche.',
  'Proximale Tubulusepithelzellen nehmen Glukose luminal auf und geben sie basolateral ab.',
  'CL:0002306', 'SGLT2 nutzt den von der Na⁺/K⁺-ATPase unterhaltenen Natriumgradienten. Aquaporin-1 erleichtert den osmotisch gekoppelten Wassertransport.',
  ['P31639', 'P05023', 'P29972'], ['nierenrinde', 'zelle-proximaler-tubulus-epithelzelle', 'alphafold-p31639']);
const bicarbonate = step('rueckresorption', 'Bicarbonat rückgewinnen', 'Proximaler Tubulus',
  'Der proximale Tubulus führt den größten Teil des filtrierten Bicarbonats dem Blut zurück.',
  'Der Bürstensaum und die basolaterale Membran des Tubulusepithels trennen die einzelnen Transportschritte.',
  'Proximale Tubulusepithelzellen geben apikal Protonen ab und transportieren Bicarbonat basolateral zum Blut.', 'CL:0002306',
  'NHE3 tauscht luminales Na⁺ gegen H⁺. Nach Reaktion der Protonen mit filtriertem Bicarbonat gelangt CO₂ in die Zelle. Basolaterales NBCe1 führt Bicarbonat dem Blut zu.',
  ['P48764', 'Q9Y6R1'], ['zelle-proximaler-tubulus-pas', 'zelle-proximaler-tubulus-epithelzelle', 'alphafold-p48764'],
  uniprot('P48764'), ['Proximale Rückresorption']);
const collecting = step('wasser', 'Wasserrückgewinnung', 'Sammelrohr und Nierenmark',
  'Wasser verlässt das Sammelrohr entlang des osmotischen Gradienten im Nierenmark.',
  'Das Sammelrohrepithel reguliert seine apikale Wasserpermeabilität.',
  'Hauptzellen bauen nach Vasopressin-Signal Aquaporin-2 in die apikale Membran ein.',
  'CL:1000714', 'Vasopressin aktiviert den V₂-Rezeptor und die cAMP/PKA-Achse. Aquaporin-2 bildet den apikalen Wasserkanal.',
  ['P01185', 'P30518', 'P41181'], ['histologie-nierenmark-he', 'zelle-sammelrohr-hauptzelle', 'alphafold-p41181']);
const ureter = step('harnleiter', 'Harnleiter', 'Harnleiter',
  'Eine peristaltische Welle schiebt Harn aus dem Nierenbecken zur Blase.',
  'Die glatte Muskulatur der Harnleiterwand verengt das Lumen nacheinander entlang des Organs.',
  'Glatte Myozyten steigern nach elektrischer Erregung das zytosolische Calcium.',
  'CL:0000192', 'Ca²⁺-Calmodulin aktiviert MLCK. Die Phosphorylierung der regulatorischen Myosin-Leichtkette erlaubt Kraftentwicklung durch MYH11.',
  ['P0DP23', 'Q15746', 'P35749'], []);
const bladder = step('harnblase', 'Harnblase', 'Harnblase und Blasenhals',
  'Die Blase speichert Harn bei nachgiebiger Wand und presst ihn bei der Miktion aus.',
  'Glatte Muskelbündel des Detrusors arbeiten bei der Entleerung zusammen.',
  'Parasympathische Signale aktivieren Detrusormyozyten.',
  'CL:0000192', 'Acetylcholin aktiviert M3-Rezeptoren. Nach Ca²⁺-Anstieg und Leichtkettenphosphorylierung erzeugt MYH11 die Kontraktionskraft.',
  ['P20309', 'P35749'], ['histologie-harnblase-detrusor', 'zelle-detrusor-myozyten', 'alphafold-p35749']);

function smooth(id, title, structure, organ, tissue, cell, molecule, matches) {
  return step(id, title, structure, organ, tissue, cell, ['CL:0000192', 'CL:0002088'], molecule,
    ['P35749', 'Q15746', 'P20309', 'Q5XXA6', 'P10721', 'P29475'],
    ['glatte-muskulatur', 'zelle-viszerale-glatte-myozyten', 'alphafold-p20309'], pubmed(32256387), matches);
}
const passage = smooth('peristaltik', 'Peristaltik', 'Speiseröhre und Darm',
  'Hinter dem Bolus verengt sich das Lumen, während sich der Abschnitt vor ihm erweitert.',
  'Ringmuskelschicht und enterischer Plexus koordinieren die räumlich versetzte Kontraktion und Relaxation.',
  'Interstitielle Cajal-Zellen erzeugen im Darm langsame Potentialwellen. Motorische enterische Neurone modulieren die Aktivität glatter Myozyten.',
  'ANO1 trägt in KIT-positiven Cajal-Zellen zu langsamen Wellen bei. Acetylcholin über M3 begünstigt die Kontraktion über MLCK/MYH11, während neuronales NO die Relaxation fördert.',
  ['Speiseröhre', 'Schlucken startet', 'Durchlauf abgeschlossen']);
const stomach = step('magen', 'Magen', 'Magen und Magenschleimhaut',
  'Der Magen durchmischt die Mahlzeit und gibt den Speisebrei portionsweise an das Duodenum weiter.',
  'In der Drüsenschleimhaut produzieren Fundusdrüsen den sauren Anteil des Magensafts.',
  'Belegzellen sezernieren Protonen in den Drüsenkanal.', 'CL:0000162',
  'Die H⁺/K⁺-ATPase (ATP4A als katalytische Untereinheit) tauscht luminal K⁺ gegen zytosolische H⁺ aus.',
  ['P20648'], ['histologie-magen', 'zelle-magen', 'alphafold-p20648']);
const enterocyte = step('duenndarm', 'Dünndarm', 'Jejunum',
  'Der Dünndarm überführt resorbierbare Zucker aus dem Lumen in das Pfortaderblut.',
  'Zotten und Bürstensaum vergrößern die Fläche des absorptiven Epithels.',
  'Enterozyten koppeln an ihrer apikalen Membran den Eintritt von Natrium und Glukose.',
  'CL:0000584', 'SGLT1 nutzt den Natriumgradienten für die Aufnahme von Glukose und Galaktose. GLUT2 ermöglicht den basolateralen Austritt von Glukose.',
  ['P13866', 'P11168'], ['histologie-darmzotten', 'zelle-jejunum-epithel', 'alphafold-p13866']);
const colon = step('dickdarm', 'Dickdarm', 'Kolon',
  'Im Dickdarm wird dem Darminhalt Wasser entzogen, sodass er eindickt.',
  'Das Oberflächenepithel vermittelt die Aufnahme von Elektrolyten.',
  'Absorptive Kolonozyten koppeln Chlorid- und Natriumaufnahme über zwei parallele Ionenaustauscher.',
  'CL:0019036', 'DRA (SLC26A3) tauscht luminales Chlorid gegen Bicarbonat. NHE3 tauscht Natrium gegen Protonen aus.',
  ['P40879', 'P48764'], ['dickdarmschleimhaut', 'zelle-kolonozyten-he', 'alphafold-p40879']);

const lymphEntry = step('aufnahme', 'Lymphaufnahme', 'Initiales Lymphgefäß',
  'Interstitielle Flüssigkeit tritt über initiale Lymphgefäße in das Lymphsystem ein.',
  'Die dünne Gefäßwand besitzt überlappende Endothelränder und ist über Ankerfilamente mit der Matrix verbunden.',
  'Lymphatische Endothelzellen bilden die Wand der initialen Kapillare.', 'CL:0002138',
  'LYVE-1 bindet Hyaluronan und unterstützt die Passage bestimmter Immunzellen über das Lymphendothel.',
  ['Q9Y5Y7'], ['lymphgefaess', 'zelle-lymphgefaess-kapillar-endothelzelle', 'alphafold-q9y5y7'], pubmed(28504698));
const lymphPump = step('transport', 'Lymphtransport', 'Sammellymphgefäße',
  'Klappen lenken die Lymphe herzwärts. Kontraktionen der Gefäßwand und äußerer Muskeldruck fördern den Strom.',
  'Die Muskelschicht segmentiert klappentragende Sammler in funktionelle Pumpabschnitte.',
  'Glatte Lymphgefäßmyozyten erzeugen spontane rhythmische Kontraktionen.', 'CL:0000192',
  'Der Ca²⁺-Einstrom über L-Typ-Kanäle trägt zur Kontraktion bei. Myosin setzt die calciumabhängige Aktivierung in Kraft um.',
  ['Q13936', 'P35749'], [], pubmed(25172950), ['Ruhe', 'Muskelarbeit']);
const lymphNode = step('lymphknoten', 'Lymphknotenpassage', 'Lymphknoten',
  'Zuführende Gefäße bringen Lymphe in den Randsinus, von dort fließt sie zu den Marksinus.',
  'Follikel der Rinde und sinusnahes Gewebe organisieren die Immunantwort auf zugeführte Antigene.',
  'Aktivierte B-Zellen in Keimzentren verändern ihre Antikörpergene.', 'CL:0000844',
  'AICDA desaminiert Cytidin in Immunglobulin-DNA und leitet somatische Hypermutation sowie Klassenwechsel ein.',
  ['Q9GZX7'], ['lymphknoten', 'zelle-lymphknoten-keimzentrums-b-zelle', 'alphafold-q9gzx7']);
const bileStorage = step('speichern', 'Galle speichern', 'Gallenblase',
  'Zwischen Mahlzeiten speichert und konzentriert die Gallenblase die von der Leber abgegebene Galle.',
  'Das gefaltete Zylinderepithel nimmt Elektrolyte und Wasser auf.',
  'Absorptive Epithelzellen resorbieren luminales Natrium und Chlorid.', 'CL:0000066',
  'NHE3 tauscht Na⁺ gegen H⁺ aus. Wasser folgt der durch Elektrolyttransport erzeugten osmotischen Triebkraft.',
  ['P48764'], ['histologie-gallenblase-wand', 'gallenblase-schleimhaut-mark', 'alphafold-p48764'],
  undefined, ['Speichern / Füllen', 'Galle speichern', 'Nach der Mahlzeit']);
const bileEjection = step('entleeren', 'Gallenblase entleeren', 'Gallenblase, Gallenwege und Duodenum',
  'Nach der Mahlzeit kontrahiert die Gallenblase und gibt Galle ins Duodenum ab.',
  'Glatte Muskelfasern der Blasenwand bauen Druck auf.',
  'Glatte Myozyten reagieren auf Cholecystokinin aus enteroendokrinen I-Zellen. Der Zellzoom zeigt als Vergleich die benachbarte Schleimhaut derselben Organwand.', 'CL:0000192',
  'CCK aktiviert CCK₁-Rezeptoren und mobilisiert Ca²⁺. Ca²⁺-Calmodulin aktiviert die Myosin-Leichtkettenkinase.',
  ['P06307', 'P32238', 'Q15746'], ['histologie-gallenblase-wand', null, 'alphafold-p32238-physio'], undefined, ['Mahlzeit · Entleeren']);
const bileSecretion = step('sekretion', 'Gallensekretion', 'Leber und Gallenkanälchen',
  'Die Leber gibt Galle in das kanalikuläre Gangsystem ab.',
  'Leberzellbalken begrenzen mit ihren apikalen Membranen die Gallenkanälchen.',
  'Hepatozyten exportieren konjugierte Gallensäuren über die apikale Membran.', 'CL:0000182',
  'BSEP (ABCB11) nutzt ATP zur Sekretion von Gallensalzen in das Kanälchen.',
  ['O95342'], ['histologie-leber', 'zelle-hepatozyten-he', 'alphafold-o95342-physio']);

const insulin = step('insulin', 'Insulinfreisetzung', 'Pankreasinsel und Pfortader',
  'Nach einem Blutzuckeranstieg gelangt Insulin aus dem Pankreas über die Pfortader zur Leber.',
  'Kapillaren der Langerhans-Insel nehmen das sezernierte Hormon auf.',
  'Betazellen verstoffwechseln Glukose, depolarisieren und setzen sekretorische Granula frei.', 'CL:0000169',
  'Mehr ATP schließt KATP-Kanäle mit KCNJ11. Ca²⁺-Einstrom löst die Exozytose von Insulin aus.',
  ['Q14654', 'P01308'], [null, 'zelle-pankreas-beta-insulin', 'alphafold-p01308']);
const glucoseUptake = step('aufnahme-glukose', 'Glukoseaufnahme', 'Skelettmuskel und Fettgewebe',
  'Insulin fördert nach einer Mahlzeit die Glukoseaufnahme in Muskel und Fettgewebe.',
  'Kapillaren im Muskel und Fettgewebe liefern Glukose an die benachbarten Zellen.',
  'Adipozyten und Muskelfasern verlagern GLUT4-haltige Vesikel zur Oberfläche.', 'CL:0000136',
  'Insulin aktiviert seinen Rezeptor und die PI3K-AKT-Signalkette. GLUT4 erleichtert die Diffusion von Glukose.',
  ['P06213', 'P31749', 'P14672'], [null, 'zelle-adipozyt-weiss', 'alphafold-p14672']);
const artery = step('arteriell', 'Arterieller Fluss', 'Arterie und Arteriole',
  'Das Druckgefälle treibt das Blut aus großen Arterien in die Widerstandsgefäße.',
  'Die Tunica media enthält elastische Lamellen und glatte Muskelzellen. In Arteriolen kann die Muskelschicht den Radius rasch verändern.',
  'Glatte Gefäßmuskelzellen regeln den Gefäßradius über ihren Kontraktionszustand.', 'CL:0000359',
  'MYH11 bildet den Motor des glatten Muskelmyosins. Mit phosphorylierten regulatorischen Leichtketten kann es Kraft auf Aktin übertragen.',
  ['P35749', 'P62736'], ['arterienwand', 'zelle-glatte-gefaessmuskelzelle', 'alphafold-p35749']);
const pulse = step('druckwelle', 'Druckwelle und Rückstellung', 'Aorta',
  'Der systolische Auswurf dehnt die Aorta. Ihre elastische Rückstellung hält den Strom auch während der Diastole aufrecht.',
  'Elastische Lamellen der Media speichern Energie, Kollagenfasern begrenzen die Dehnung.',
  'Glatte Gefäßmuskelzellen halten die Matrix der Media aufrecht und tragen zum aktiven Gefäßtonus bei.',
  'CL:0000359', 'Vernetztes Elastin (ELN) bildet die elastischen Lamellen. In menschlichen Aortenwandproben veränderte selektiver Elastinabbau die mechanische Antwort bei niedriger Last.',
  ['P15502'], ['arterienwand', 'zelle-glatte-gefaessmuskelzelle'], pubmed(25623592));
const hemoglobin = step('o2-bindung', 'Sauerstoffbindung', 'Lungen- und Gewebekapillaren',
  'Das Blut nimmt in der Lunge O₂ auf und liefert ihn bei niedrigerem Sauerstoffpartialdruck ans Gewebe.',
  'Kapillarblut mit Erythrozyten transportiert Sauerstoff entlang des Kreislaufs.',
  'Erythrozyten beladen und entladen ihr Hämoglobin entlang lokaler Gradienten.', 'CL:0000232',
  'Hämoglobin bindet O₂ kooperativ. Protonierung bei niedrigerem pH begünstigt die sauerstoffarme Konformation und damit die O₂-Abgabe.',
  ['P69905', 'P68871'], [null, 'red-cell', 'haemoglobin'], 'https://www.rcsb.org/structure/1A3N');

const follicle = step('follikelreifung', 'Follikelreifung', 'Ovarialfollikel',
  'Ein antraler Follikel wächst und kann zum dominanten Follikel werden.',
  'Die Granulosaschicht umgibt die Follikelhöhle und liegt innerhalb der Thekaschicht.',
  'Granulosazellen aromatisieren Androgene der Thekazellen zu Östrogenen.', 'CL:0000501',
  'FSH aktiviert den FSH-Rezeptor und fördert die Expression von Aromatase (CYP19A1), die Androgene zu Östrogenen umsetzt.',
  ['P23945', 'P11511'], ['histologie-ovarialfollikel-antral-he', null, 'alphafold-p23945-physio']);
const ovulation = step('ovulation', 'LH-Gipfel und Ovulationsfenster', 'Präovulatorischer Follikel und Oozyte',
  'Beim Eisprung rupturiert der Follikel und entlässt den Cumulus-Oozyten-Komplex.',
  'Die Follikelwand wird umgebaut und die Matrix des Cumulus dehnt sich aus.',
  'Die Oozyte vollendet vor der Freisetzung die erste meiotische Teilung.', 'CL:0000023',
  'Der LH-Rezeptor löst die präovulatorische Signalkaskade aus. ZP3 ist Bestandteil der Zona pellucida, die die freigesetzte Oozyte umgibt.',
  ['P22888', 'P21754'], ['histologie-ovarium-graaf-follikel', 'ovar-oozyte', 'alphafold-p21754'], undefined, ['LH-Gipfel']);
const luteal = step('lutealphase', 'Lutealphase', 'Corpus luteum',
  'Aus dem rupturierten Follikel entsteht ein Gelbkörper, der vor allem Progesteron abgibt.',
  'Luteingewebe wächst um ein dichtes Kapillarnetz.',
  'Granulosa-Luteinzellen beziehen Cholesterin für die Steroidbiosynthese.', 'CL:0000175',
  'CYP11A1 wandelt Cholesterin in Pregnenolon um. HSD3B2 überführt Pregnenolon in Progesteron.',
  ['P05108', 'P26439'], ['histologie-corpus-luteum', 'zelle-granulosa-luteinzellen', 'alphafold-p05108']);
const lateLuteal = step('luteolyse', 'Späte Lutealphase', 'Corpus luteum und Endometrium',
  'Ohne hCG-Signal bildet sich der Gelbkörper zurück. Progesteron und Estradiol fallen ab.',
  'Das sekretorische Endometrium verliert die hormonelle Unterstützung.',
  'Endometriale Drüsenepithelzellen reagieren auf den Entzug des Progesteronsignals.', 'CL:0000066',
  'Der Progesteronrezeptor steuert während der Lutealphase Transkription. Glycodelin (PAEP) gehört zum Sekret der endometrialen Drüsen.',
  ['P06401', 'P09466'], ['histologie-endometrium', 'zelle-endometrium-druesenzellen', 'alphafold-p09466']);
const menses = step('menstruation', 'Menstruation', 'Uterus und Endometrium',
  'Die oberflächliche Funktionsschicht des Endometriums löst sich und wird mit Blut ausgeschieden.',
  'Die Funktionalis zerfällt, die Basalis bleibt als Ausgang für die Regeneration erhalten.',
  'Endometriale Stromazellen verändern nach Progesteronentzug die Expression von Matrix-abbauenden Enzymen.', 'CL:0000499',
  'Matrixmetalloproteinasen wie MMP1 spalten Kollagene der extrazellulären Matrix.', ['P03956'],
  ['histologie-endometrium'], pubmed(8799164));

const neural = step('leitung', 'Erregungsleitung', 'Peripherer myelinisierter Nerv',
  'Ein Aktionspotenzial läuft entlang eines motorischen Nervenabschnitts.',
  'Myelinisierte Faserbündel leiten Erregung zwischen Ranvier-Schnürringen.',
  'Schwann-Zellen umhüllen die Internodien und erhöhen den elektrischen Membranwiderstand.', 'CL:0002573',
  'MPZ stabilisiert kompaktes peripheres Myelin. Spannungsabhängige Natriumkanäle regenerieren das Signal an den Schnürringen.',
  ['P25189', 'Q9UQD0'], ['nerv', 'zelle-peripherer-nerv-schwann-zelle', 'alphafold-p25189']);
const motor = step('motorisch', 'Neuromuskuläre Übertragung', 'Vorderhorn, motorischer Nerv und Muskel',
  'Ein spinaler Motoneuronimpuls erreicht die motorische Endplatte und löst Muskelkraft aus.',
  'Ein Endplattenkontakt verbindet den Nerv mit der Membran einer Skelettmuskelfaser.',
  'Das Motoneuron setzt Acetylcholin frei, das die Muskelfaser depolarisiert.', 'CL:0000100',
  'Cholinacetyltransferase synthetisiert Acetylcholin. Der nikotinische Rezeptor der Muskelendplatte öffnet bei Bindung einen Kationenkanal.',
  ['P28329', 'P02708'], ['rueckenmark-grau', 'zelle-spinales-motoneuron', 'alphafold-p28329-ca']);
const muscle = step('kontraktion', 'Muskelkontraktion', 'Skelettmuskel',
  'Die Verkürzung der Skelettmuskelfasern zieht über die Sehne am Knochen.',
  'Parallel aufgebaute Faszikel bündeln die Kraft ihrer Fasern.',
  'Skelettmuskelfasern verkürzen Sarkomere durch gegeneinander gleitende Filamente.', 'CL:0000188',
  'RYR1 setzt Ca²⁺ aus dem sarkoplasmatischen Retikulum frei. Der Troponinkomplex gibt Aktin (ACTA1) für den ATP-getriebenen Myosinzyklus frei.',
  ['P21817', 'P68133', 'P02585'], ['histologie-skelettmuskel', 'zelle-skelettmuskelfaser-he', 'alphafold-p68133-ca']);

const apply = (entry, id, title, organ, matches = [title]) => ({
  ...entry, id, title, matches, stages: [{ text: organ }, ...entry.stages.slice(1)],
});

const clot = step('aggregation', 'Thrombozytenaggregation', 'Verletztes Blutgefäß',
  'An der verletzten Gefäßwand entsteht ein Thrombozytenpfropf.',
  'Freigelegte subendotheliale Matrix bindet von-Willebrand-Faktor und fängt Thrombozyten aus dem Strom.',
  'Aktivierte Thrombozyten wechseln ihr Integrin in einen hochaffinen Zustand.', 'CL:0000233',
  'Integrin αIIbβ3 (ITGA2B/ITGB3) bindet Fibrinogen, das benachbarte Thrombozyten überbrückt.',
  ['P08514', 'P05106', 'P02671'], [null, 'blutausstrich-thrombozyten', 'alphafold-p08514']);
const clotAmplification = step('amplifikation', 'Amplifikation', 'Verletztes Blutgefäß',
  'Frühes Thrombin verstärkt die Aktivierung der Thrombozyten am Ort der Gefäßverletzung.',
  'Im Pfropf liegen Thrombozyten dicht beieinander. Aktivierung fördert die Rekrutierung weiterer Thrombozyten.',
  'Menschliche Thrombozyten reagieren auf das durch Spaltung freigelegte Rezeptorpeptid mit Aktivierung.',
  'CL:0000233',
  'Thrombin (F2) spaltet PAR1 (F2R). Der neue Rezeptor-N-Terminus aktiviert PAR1 als gebundener Ligand. Belegt durch Rezeptorexpression in Xenopus-Oozyten und Peptidversuche mit menschlichen Thrombozyten.',
  ['P00734', 'P25116'], [null, 'blutausstrich-thrombozyten'], pubmed(1672265));
const fibrin = step('fibrin', 'Fibrinnetz', 'Verletztes Blutgefäß',
  'Fibrin stabilisiert den Verschluss an der verletzten Gefäßwand.',
  'Im Plasma am Wundrand polymerisieren Fibrinmonomere zu einem Fasernetz.',
  'Aktivierte Thrombozyten bieten prokoagulatorische Membranoberflächen für die Bildung von Thrombin.', 'CL:0000233',
  'Thrombin spaltet Fibrinopeptide von Fibrinogen. Faktor XIIIa vernetzt die entstehenden Fibrinfasern.',
  ['P00734', 'P02671', 'P00488'], [null, 'blutausstrich-thrombozyten']);
const erythro = step('erythropoese', 'Erythropoese', 'Rotes Knochenmark und Niere',
  'Aus dem roten Knochenmark werden reifende Erythrozyten in die Zirkulation abgegeben.',
  'Erythroblastische Inseln im Knochenmark beherbergen reifende erythroide Vorläufer.',
  'Erythroblasten proliferieren, bilden Hämoglobin und stoßen bei der Reifung ihren Kern aus.', 'CL:0000765',
  'Erythropoetin aktiviert EPOR auf erythroiden Vorläufern und fördert deren Überleben. Hämoglobin akkumuliert während der Differenzierung.',
  ['P01588', 'P19235', 'P68871'], [null, null, 'haemoglobin']);
const clearance = step('abbau', 'Erythrozytenabbau', 'Milzrotpulpa',
  'Die Milz entfernt schlecht verformbare alternde Erythrozyten aus dem Blut.',
  'In der Rotpulpa müssen Erythrozyten enge Durchtrittsstellen der Sinusoide passieren.',
  'Rotpulpa-Makrophagen phagozytieren zurückgehaltene alte Erythrozyten.', 'CL:0000235',
  'Laborversuche mit menschlichen Erythrozyten zeigen, dass Autoantikörper gegen ein von Band 3 (SLC4A1) abgeleitetes Alterungsantigen zur Erkennung beitragen können.',
  ['P02730'], ['histologie-milz-pulpa', 'zelle-milz-rotpulpa-makrophage'], pubmed(6185837));
const immune = step('feste-adhaesion', 'Feste Adhäsion', 'Postkapilläre Venole',
  'Ein Leukozyt kommt an der Wand einer entzündlich aktivierten Venole zum Stillstand.',
  'Das luminale Venolenendothel präsentiert Chemokine und Adhäsionsmoleküle.',
  'Neutrophile steigern die Affinität ihrer β₂-Integrine und haften an der Endotheloberfläche.', 'CL:0000775',
  'LFA-1 (ITGAL/ITGB2) bindet ICAM-1 und trägt zur festen Adhäsion bei.',
  ['P20701', 'P05107', 'P05362'], ['venenwand', 'zelle-blutgefaess-endothelzelle']);
const immuneExit = step('diapedese', 'Diapedese', 'Postkapilläre Venole',
  'Ein Leukozyt verlässt die Venole und tritt in das umgebende Gewebe ein.',
  'Endothelzellkontakte und die darunterliegende Basalmembran werden lokal überwunden.',
  'Endothelzellen reagieren an den Kontaktstellen auf den transmigrierenden Leukozyten.', 'CL:0000115',
  'PECAM-1 auf Leukozyten und Endothel beteiligt sich an der Durchwanderung endothelialer Zellkontakte.',
  ['P16284'], ['venenwand', 'zelle-blutgefaess-endothelzelle', 'alphafold-p16284'], pubmed(8340753));
const skin = step('barriere', 'Epidermale Barriere', 'Haut',
  'Die Haut begrenzt Wasserverlust. Ein erblich bedingter Filaggrinmangel kann zu trockener, schuppiger Haut führen.',
  'Die Hornschicht verbindet Korneozyten mit extrazellulären Lipidlamellen. Filaggrin trägt zur Ausbildung der Hornschicht bei.',
  'Während der Verhornung wird Profilaggrin in differenzierten Keratinozyten zu Filaggrin verarbeitet.', 'CL:0000312',
  'Funktionsverlustvarianten von FLG vermindern Filaggrin und verursachen beim Menschen Ichthyosis vulgaris.',
  ['P20930'], ['histologie-haut'], 'https://doi.org/10.1038/ng1743');
const uv = step('photokonversion', 'Vitamin-D₃-Bildung', 'Haut',
  'UV-B-Strahlung kann in der Haut die lokale Vitamin-D₃-Bildung in Gang setzen.',
  'Die Photokonversion findet vor allem in der Epidermis statt.',
  'In epidermalen Keratinozyten stehen Membransterole als Ausgangsstoff zur Verfügung.', 'CL:0000312',
  'UV-B wandelt 7-Dehydrocholesterin in Prävitamin D₃ um, das thermisch zu Cholecalciferol isomerisiert.',
  [], ['histologie-haut', 'zelle-epidermis-basale-keratinozyt', 'physiopruef1-vitamin-d3'], pubmed(6256855));
const sweat = step('schwitzen', 'Schwitzen', 'Haut und ekkrine Schweißdrüse',
  'Die ekkrinen Drüsen geben Schweiß ab. Seine Verdunstung kühlt die Haut.',
  'Der sekretorische Knäuel ekkriner Drüsen bildet Primärschweiß als Antwort auf cholinerge Stimulation.',
  'Zellen des Sekretknäuels antworten auf cholinerge Stimulation mit einem Anstieg des intrazellulären Calciums.', 'CL:0000066',
  'Der muskarinische Acetylcholinrezeptor M3 (CHRM3) wurde im Sekretknäuel menschlicher Schweißdrüsen nachgewiesen.',
  ['P20309'], ['histologie-ekkrine-schweissdruese', null, 'alphafold-p20309'],
  'https://doi.org/10.1371/journal.pone.0323255');
const parathyroid = step('parathormon', 'Parathormonfreisetzung', 'Nebenschilddrüse',
  'Sinkendes ionisiertes Calcium steigert die Parathormonabgabe.',
  'Endokrine Zellstränge der Nebenschilddrüse geben ihr Hormon an benachbarte Kapillaren ab.',
  'Hauptzellen erfassen extrazelluläres Calcium über ihren calciumempfindlichen Rezeptor.', 'CL:0000446',
  'Eine geringere Aktivierung des CaSR erhöht die PTH-Sekretion. PTH steigert unter anderem die renale Calciumrückresorption.',
  ['P41180', 'P01270'], ['nebenschilddruese', 'zelle-nebenschilddruese-hauptzellen', 'alphafold-p01270']);
const thyroid = step('schilddruese', 'Schilddrüse antwortet', 'Schilddrüsenfollikel',
  'Die Schilddrüse gibt nach TSH-Stimulation Schilddrüsenhormone ans Blut ab.',
  'Das Follikelepithel umschließt den kolloidgefüllten Speicher für iodiertes Thyreoglobulin.',
  'Follikelepithelzellen iodieren Thyreoglobulin apikal und nehmen es bei Bedarf wieder auf.', 'CL:0002258',
  'Thyreoperoxidase oxidiert Iodid und vermittelt Iodierung und Kopplung von Tyrosinresten im Thyreoglobulin.',
  ['P07202', 'P01266'], ['histologie-schilddruesenfollikel', 'zelle-schilddruesenfollikel', 'alphafold-p07202']);
const adrenal = step('cortisol', 'Nebennierenrinde antwortet', 'Nebennierenrinde',
  'ACTH stimuliert die Abgabe von Cortisol aus der Nebennierenrinde.',
  'Endokrine Zellstränge der Zona fasciculata liegen an sinusoidalen Kapillaren.',
  'Steroidbildende Zellen der Zona fasciculata mobilisieren Cholesterin und synthetisieren Cortisol.', 'CL:0002097',
  'CYP11B1 katalysiert in den Mitochondrien die letzte Hydroxylierung von 11-Desoxycortisol zu Cortisol.',
  ['P15538'], [null, 'zelle-nebennierenrinde-steroidzellen', 'alphafold-p15538']);
const retina = step('photon', 'Photon aktiviert Rhodopsin', 'Netzhaut',
  'Im Dunkel- und Dämmerungssehen wird absorbiertes Licht in ein Signal der Netzhaut übersetzt.',
  'Außensegmente der Photorezeptorschicht tragen dicht gestapelte Membranscheiben.',
  'Stäbchen hyperpolarisieren nach Belichtung und setzen weniger Glutamat frei.', 'CL:0000604',
  'Aktiviertes Rhodopsin schaltet Transducin an. PDE6 senkt cGMP, wodurch cGMP-gesteuerte Kationenkanäle schließen.',
  ['P08100', 'P11488', 'P16499', 'P29973'], ['netzhaut-schichten', 'zelle-netzhaut-staebchen', 'alphafold-p08100']);
const cochlea = step('mechanotransduktion', 'Mechanotransduktion', 'Cochlea und Corti-Organ',
  'Die Wanderwelle der Basilarmembran erreicht ihr Maximum bei einer tonhöhenabhängigen Position.',
  'Das sensorische Epithel des Corti-Organs bewegt die Haarbündel relativ zu ihrer Umgebung.',
  'Haarzellen depolarisieren, wenn Auslenkung ihrer Stereozilien mechanosensitive Kanäle öffnet.', 'CL:0000202',
  'MYO7A trägt zur Organisation des Haarbündels und zur mechanischen Kopplung bei. TMC1 gehört zum Mechanotransduktionskomplex.',
  ['Q13402', 'Q8TDI8'], [null, 'zelle-corti-haarzellen-he', 'alphafold-q13402']);
const vestibular = step('gleichgewicht', 'Vestibuläre Transduktion', 'Utriculus und Sacculus',
  'Bei linearer Beschleunigung verschiebt sich die Otolithenmembran relativ zum Sinnesepithel.',
  'Die Haarbündel der Macula sind in eine beschwerte gelatinöse Schicht eingebettet.',
  'Die Auslenkung der vestibulären Haarzellen ändert deren Membranpotenzial und Transmitterfreisetzung.', 'CL:0000609',
  'MYO7A unterstützt die Organisation der Stereozilien. Mechanosensitive Ionenkanäle übersetzen die Auslenkung in Strom.',
  ['Q13402', 'Q8TDI8'], ['vestibulaeres-sinnesepithel-detail', 'zelle-utrikulus-haarzellen', 'alphafold-q13402']);
const taste = step('geschmack', 'Bitterreize erkennen', 'Geschmacksknospe',
  'Gelöste Bitterstoffe erreichen die Sinneszellen durch die Geschmackspore.',
  'Geschmacksknospen liegen als Gruppen spezialisierter Zellen im Zungenepithel.',
  'Ein Teil der Typ-II-Geschmackszellen reagiert auf Bitterstoffe.', 'CL:0002286',
  'Varianten des humanen Bitterrezeptors TAS2R38 unterscheiden sich in ihrer Antwort auf Phenylthiocarbamid und Propylthiouracil.',
  ['P59533'], ['zunge-he-mark', 'zelle-geschmacksknospe-maus', 'physiopruef1-p59533'], pubmed(15723792),
  ['Geschmackstransduktion']);
const smell = step('geruch', 'Riechtransduktion', 'Riechschleimhaut',
  'Ein eingeatmeter Duftstoff erreicht das Riechepithel und löst ein Signal zum Riechkolben aus.',
  'Das olfaktorische Epithel trägt die Zilien primärer Sinnesneurone am apikalen Rand.',
  'Olfaktorische Rezeptorneurone bilden nach Rezeptoraktivierung cAMP und depolarisieren.', 'CL:0000207',
  'cAMP öffnet einen zyklisch-nukleotidgesteuerten Kationenkanal mit der Untereinheit CNGA2.',
  ['Q16280'], ['riechschleimhaut-olfaktorisches-epithel', null, 'alphafold-q16280']);
const milk = step('synthese', 'Milchbildung', 'Laktierende Brustdrüse',
  'Milch sammelt sich in den Alveolen der Brustdrüse und gelangt über Ausführungsgänge zur Brustwarze.',
  'Sekretorische Alveolen sind von einem einschichtigen Drüsenepithel ausgekleidet.',
  'Laktierende sekretorische Epithelzellen bilden Milchbestandteile und geben sie apikal ab.', 'CL:0000066',
  'α-Lactalbumin (LALBA) ändert die Substratspezifität der Galactosyltransferase und ermöglicht die Laktosesynthese.',
  ['P00709', 'P15291'], ['mammary-lactating-mark', null, 'alphafold-p00709']);
const birth = step('wehen', 'Wehen', 'Uterus und Zervix',
  'Koordinierte Uteruskontraktionen fördern die Öffnung der Zervix und den Geburtsfortschritt.',
  'Das Myometrium bildet ein Kraft übertragendes Netz aus glatten Muskelbündeln.',
  'Myometrium-Myozyten erhöhen ihr intrazelluläres Calcium und entwickeln Spannung.', 'CL:0000192',
  'Oxytocin aktiviert OXTR und die Phospholipase-C-Kaskade. Myosin MYH11 setzt Calcium-abhängige Aktivierung in Kraft um.',
  ['P01178', 'P30559', 'P35749'], ['histologie-myometrium', 'zelle-myometrium-myozyten', 'alphafold-p35749']);
const germ = step('keimzellen', 'Keimzellreifung', 'Hoden und Samenkanälchen',
  'Keimzellen reifen in den Samenkanälchen und werden als Spermatozoen in das Lumen abgegeben.',
  'Das Keimepithel ist durch Sertoli-Zellkontakte in ein basales und ein adluminales Kompartiment gegliedert.',
  'Sertoli-Zellen unterstützen die Entwicklung der Keimzellen und bilden die Blut-Hoden-Schranke.', 'CL:0000216',
  'Claudin-11 bildet einen Teil der Tight Junctions zwischen Sertoli-Zellen und dichtet das adluminale Kompartiment ab.',
  ['O75508'], ['hoden-praeparat', 'hoden-samenkanaelchen', 'alphafold-o75508']);
const bone = step('last', 'Knochenlast', 'Kortikaler Knochen',
  'Bei Belastung verformt sich Knochen geringfügig und baut sich über längere Zeit belastungsabhängig um.',
  'Mineralisierte Lamellen tragen Kräfte. In ihrem Lakunen-Kanalikuli-System bewegt mechanische Last Gewebeflüssigkeit.',
  'Osteozyten erfassen Scherkräfte und modulieren die Aktivität benachbarter Knochenzellen.', 'CL:0000137',
  'Sklerostin aus Osteozyten hemmt Wnt-Signale über LRP5/6 und begrenzt dadurch Knochenformation.',
  ['Q9BQB4', 'O75197'], ['kortikalis', 'zelle-osteozyt-sem', 'alphafold-q9bqb4-ca']);
const cartilage = step('lastverteilung', 'Lastverteilung', 'Kniegelenk und hyaliner Gelenkknorpel',
  'Kontaktflächen von Femur und Tibia übertragen Kräfte über den Gelenkknorpel.',
  'Ein hydratisiertes Kollagen-Proteoglykan-Netz verteilt den Druck und begrenzt die Verformung.',
  'Chondrozyten unterhalten die tragende Matrix im Gelenkknorpel.', 'CL:0000138',
  'Kollagen Typ II bildet das zugfeste Fasergerüst. Aggrecan bindet über seine Glykosaminoglykane Wasser.',
  ['P02458', 'P16112'], ['gelenkknorpel-praeparat', 'zelle-gelenkknorpel-chondrozyt-he', 'alphafold-p02458']);
const sleep = step('melatonin', 'Nächtliches Melatoninsignal', 'Zirbeldrüse',
  'Die Zirbeldrüse steigert bei Dunkelheit ihre Melatoninabgabe unter Kontrolle der inneren Uhr.',
  'Endokrines Parenchym gibt Melatonin an die Gefäße der Drüse ab.',
  'Pinealozyten bilden aus Serotonin N-Acetylserotonin und anschließend Melatonin.', 'CL:0000652',
  'AANAT katalysiert den Acetylierungsschritt, der den nächtlichen Anstieg der Melatoninsynthese mitbestimmt.',
  ['Q16613'], ['zirbeldruese', 'zelle-zirbeldruese-pinealozyten', 'alphafold-q16613']);
const touch = step('druckreiz', 'Mechanischer Hautreiz', 'Haut und sensible Afferenz',
  'Druck auf die Haut verformt das Gewebe und erzeugt ein Signal über die Berührungsstärke.',
  'Zellkontakte in der basalen Epidermis koppeln langsam adaptierende Berührungssensoren an sensible Nervenfasern.',
  'Merkel-Zellen und zugeordnete Aβ-Afferenzen übersetzen Druck in elektrische Signale.', 'CL:0000242',
  'PIEZO2 öffnet bei Membranspannung einen Kationenkanal und koppelt so mechanischen Reiz an Depolarisation.',
  ['Q9H5I5'], ['histologie-haut', 'physiopruef1-merkelzellen', 'alphafold-q9h5i5-physio'], pubmed(24717432));

function phaseOf(base, id, title, organ, cell, molecule, proteins, material = base.stages[3].material) {
  return {
    ...base, id, title, matches: [title],
    sources: [...new Set([...base.sources, ...proteins.map(uniprot)])],
    stages: [
      { text: organ },
      base.stages[1],
      { ...base.stages[2], text: cell },
      { text: molecule, ids: proteins, material },
    ],
  };
}

const skeletalPhases = [
  phaseOf(muscle, 'ruhe', 'Ruhe', 'Der Muskel hält seine Ausgangslänge ohne zusätzliche aktive Verkürzung.',
    'Das freie Ca²⁺ im Sarkoplasma ist niedrig und die meisten Querbrücken sind gelöst.',
    'SERCA1 hält freies Ca²⁺ niedrig. Tropomyosin bedeckt an ACTA1 die Bindungsstellen für Myosin.', ['O14983', 'P09493', 'P68133']),
  phaseOf(muscle, 'ca', 'Calciumfreisetzung', 'Kurz nach der Erregung baut der Muskel Spannung auf.',
    'Das Aktionspotenzial läuft in die T-Tubuli und depolarisiert die Membran der Muskelfaser.',
    'CaV1.1 wirkt als Spannungssensor und öffnet RYR1 am sarkoplasmatischen Retikulum.', ['Q13698', 'P21817'], null),
  phaseOf(muscle, 'querbruecke', 'Querbrücke bindet', 'Im erregten Muskel beginnt der Aufbau aktiver Kraft.',
    'Ca²⁺ bindet an Troponin C und verschiebt Tropomyosin entlang des dünnen Filaments.',
    'Myosinköpfe mit gebundenem ADP und Phosphat erreichen die freigegebenen Bindungsstellen an ACTA1.',
    ['P02585', 'P68133']),
  phaseOf(muscle, 'kraftschlag', 'Kraftschlag', 'Die Muskelfasern ziehen am Sehnenansatz.',
    'Myosinkopfbewegungen ziehen dünne Filamente zur Mitte des Sarkomers.',
    'Nach Phosphatfreisetzung verschiebt der Myosinhebel das Aktinfilament. Danach wird ADP abgegeben.',
    ['Q9UKX2', 'P68133']),
  phaseOf(muscle, 'atp', 'ATP löst die Bindung', 'Die wiederholte Bildung neuer Querbrücken ermöglicht anhaltende Kraft.',
    'Ein Myosinkopf löst sich vom dünnen Filament und kann anschließend erneut binden.',
    'ATP-Bindung senkt die Affinität von Myosin zu Aktin. Die Hydrolyse richtet den Kopf für einen weiteren Zyklus aus.',
    ['Q9UKX2', 'P68133']),
  phaseOf(muscle, 'relaxation', 'Relaxation', 'Nach Ende der Erregung sinkt die aktive Zugkraft.',
    'Die Muskelfaser nimmt Ca²⁺ wieder in das sarkoplasmatische Retikulum auf.',
    'SERCA1 nutzt ATP für den Calciumrücktransport. Tropomyosin deckt die Bindungsstellen an Aktin wieder ab.',
    ['O14983', 'P09493', 'P68133']),
];
const photoPhases = [
  phaseOf(retina, 'dunkelstrom', 'Dunkelstrom', 'Ohne Belichtung behalten Stäbchen ihre hohe basale Transmitterabgabe.',
    'Im Dunkeln sind cGMP-gesteuerte Kanäle im Außensegment geöffnet und die Stäbchen relativ depolarisiert.',
    'cGMP hält CNGA1-haltige Kanäle offen. Rhodopsin trägt 11-cis-Retinal im Grundzustand.',
    ['P29973', 'P08100']),
  retina,
  phaseOf(retina, 'cgmp', 'cGMP fällt', 'Nach einem Lichtreiz nimmt die Transmitterabgabe der Stäbchen ab.',
    'Die Lichtkaskade verstärkt das Signal eines einzelnen aktivierten Rhodopsinmoleküls.',
    'Rhodopsin aktiviert Transducin. Aktive PDE6 hydrolysiert cGMP im Außensegment.', ['P08100', 'P11488', 'P16499']),
  phaseOf(retina, 'hyperpolarisation', 'Hyperpolarisation', 'Das Lichtsignal erreicht die nachgeschalteten Bipolarzellen.',
    'Der Kationeneinstrom im Außensegment sinkt. Das Stäbchen hyperpolarisiert und setzt weniger Glutamat frei.',
    'Der cGMP-Abfall schließt CNGA1-haltige Kanäle. Sinkende Depolarisation reduziert den Ca²⁺-Einstrom über CaV1.4 an der Synapse.',
    ['P29973', 'O60840'], null),
  phaseOf(retina, 'erholung', 'Erholung', 'Das Stäbchen gewinnt nach dem Lichtreiz seine Empfindlichkeit zurück.',
    'Der Abfall intrazellulären Calciums fördert die Wiederherstellung von cGMP im Außensegment.',
    'GRK1 phosphoryliert aktiviertes Rhodopsin. Arrestin bindet daran und beendet weitere Transducinaktivierung.',
    ['Q15835', 'P10523', 'P08100']),
];

const cortical = step('ruhepotential', 'Ruhepotential', 'Großhirnrinde',
  'Kortikale Neurone sind zwischen eintreffenden Signalen erregbar.',
  'Im Neuropil der grauen Substanz liegen Dendriten und Synapsen zwischen den Zellkörpern.',
  'Pyramidenzellen halten in Ruhe ein negatives Membranpotenzial aufrecht.', 'CL:0000598',
  'Kaliumleitfähigkeiten bestimmen das Ruhepotential. Die Na⁺/K⁺-ATPase erhält die zugrundeliegenden Konzentrationsgradienten.',
  ['P05023'], ['histologie-grosshirnrinde-neurone-maus', 'zelle-kortikale-pyramidenzelle']);
const corticalPhases = [
  cortical,
  phaseOf(cortical, 'schwelle', 'Reiz und Schwelle', 'Ein kortikales Neuron summiert Eingänge aus dem lokalen Netzwerk.',
    'Am Axoninitialsegment führt ausreichende Depolarisation zu regenerativem Natriumeinstrom.',
    'NaV1.6 öffnet spannungsabhängig und unterstützt die Initiation des Aktionspotenzials.', ['Q9UQD0']),
  phaseOf(cortical, 'depolarisation', 'Depolarisation', 'Ein kortikales Neuron sendet einen Impuls zu seinen Zielzellen.',
    'Die Membran depolarisiert bei raschem Einstrom von Natrium.',
    'Spannungsabhängige Natriumkanäle wie NaV1.6 liefern den einwärts gerichteten Strom.', ['Q9UQD0']),
  phaseOf(cortical, 'repolarisation', 'Repolarisation', 'Nach der Impulsspitze kehrt das Membranpotenzial zu negativen Werten zurück.',
    'Inaktivierende Natriumkanäle und zunehmender Kaliumausstrom beenden den Aufstrich.',
    'Kv-Kanäle öffnen verzögert. NaV1.6 wechselt in einen inaktivierten Zustand.', ['P16389', 'Q9UQD0']),
  phaseOf(cortical, 'refraktaer', 'Relative Refraktärphase', 'Dem kortikalen Impuls folgt ein kurzes Fenster verringerter Erregbarkeit.',
    'Erhöhte Kaliumleitfähigkeit und teilweise inaktivierte Natriumkanäle erhöhen die nötige Reizstärke.',
    'Kaliumkanäle schließen verzögert, während NaV-Kanäle in den wieder aktivierbaren Zustand übergehen.',
    ['P16389', 'Q9UQD0']),
  phaseOf(cortical, 'erregbarkeit', 'Erregbarkeit wiederhergestellt',
    'Der kortikale Schaltkreis kann wieder auf einen Reiz normaler Stärke antworten.',
    'Spannungsabhängige Natriumkanäle sind wieder aktivierbar.',
    'NaV1.6 trägt zum nächsten Natriumeinstrom bei.', ['Q9UQD0']),
];

const endplate = {
  ...motor,
  structure: 'Motorische Endplatte',
  stages: motor.stages.map((stage, index) => index === 1 || index === 2
    ? {...stage, material: 'physiopruef1-endplatte'} : stage),
};
const nmjPhases = [
  apply(endplate, 'impuls', 'Impuls trifft ein', 'Ein Aktionspotenzial erreicht die motorische Endplatte.'),
  phaseOf(endplate, 'einstrom', 'Calcium strömt ein', 'An der motorischen Endplatte wird das elektrische Signal in ein chemisches übersetzt.',
    'Die depolarisierte Endigung des Motoneurons nimmt lokal Ca²⁺ auf.',
    'Vesikelnahe CaV2.1-Kanäle öffnen und liefern das Calcium für die Vesikelfusion.', ['O00555'], null),
  phaseOf(endplate, 'fusion', 'Vesikel fusionieren', 'Acetylcholin gelangt in den synaptischen Spalt der Endplatte.',
    'Vesikel fusionieren an der aktiven Zone des Motoneurons.',
    'Synaptotagmin bindet Calcium. SNARE-Proteine ermöglichen die Fusion der Vesikel- und Plasmamembran.',
    ['Q8N9I0', 'P60880'], null),
  phaseOf(endplate, 'rezeptor', 'Rezeptor antwortet', 'Das Endplattensignal setzt die Kontraktion der Muskelfaser in Gang.',
    'Acetylcholin aktiviert die postsynaptische Membran unterhalb der Nervenendigung.',
    'Nikotinische Rezeptoren mit CHRNA1 öffnen einen Kationenkanal und lösen ein Endplattenpotential aus.', ['P02708'], null),
  phaseOf(endplate, 'ende', 'Signal endet', 'Die Endplatte wird nach kurzer Signalübertragung wieder für den nächsten Impuls verfügbar.',
    'Die Transmitterkonzentration im synaptischen Spalt fällt. Das Motoneuron gewinnt Cholin für die erneute Synthese zurück.',
    'Acetylcholinesterase spaltet den Transmitter, SLC5A7 transportiert Cholin in die Endigung.',
    ['P22303', 'Q9GZV3'], null),
];

const resorption = step('resorption', 'Resorption', 'Knochenoberfläche',
  'Osteoklasten entfernen bei einem lokalen Umbau altes Knochenmaterial.',
  'An der mineralisierten Oberfläche schließt eine Dichtungszone die Resorptionslakune ab.',
  'Osteoklasten säuern die Lakune an und geben proteolytische Enzyme ab.', 'CL:0000092',
  'V-ATPase fördert die Ansäuerung. Cathepsin K spaltet Kollagen Typ I der freigelegten Matrix.',
  ['Q13488', 'P43235', 'P02452'], ['histologie-knochenmark-haematopoese', 'physiopruef1-resorption']);
const formation = step('formation', 'Formation und Mineralisation', 'Knochenoberfläche',
  'Nach der Resorption wird neuer Knochen gebildet und mineralisiert.',
  'Eine Schicht unmineralisierten Osteoids entsteht zwischen den Osteoblasten und der älteren Knochenmatrix.',
  'Osteoblasten sezernieren Kollagen und kontrollieren das lokale Phosphatangebot.', 'CL:0000062',
  'Kollagen Typ I bildet das Gerüst des Osteoids. ALPL hydrolysiert Pyrophosphat und erleichtert die Mineralisation.',
  ['P02452', 'P05186'], ['physiopruef1-formation', 'physiopruef1-formation', 'alphafold-p02452']);
const reversal = step('umkehr', 'Umkehr', 'Knochenoberfläche',
  'Nach der Resorption wird die erodierte Knochenoberfläche für die Neubildung vorbereitet.',
  'Mononukleäre Umkehrzellen besiedeln die erodierte Oberfläche zwischen Resorption und Knochenbildung.',
  'Frühe Umkehrzellen der osteoblastären Linie bearbeiten die freigelegte Matrix und reifen in Richtung Osteoblasten.', 'CL:0000062',
  'Fibrillen aus Typ-I-Kollagen werden an der erodierten Oberfläche weiter abgebaut. Frühe menschliche Umkehrzellen exprimieren unter anderem MMP-13.',
  ['P02452', 'P45452'], ['physiopruef1-umkehr', 'physiopruef1-umkehr', 'alphafold-p02452'], pubmed(26860863));

function pituitaryAxis(stem, hormone, protein, target, targetText, source) {
  const starts = step(stem + '-antrieb', 'Antrieb steigt', 'Hypothalamus und Hypophysenpfortader',
    'Neurosekret aus dem Hypothalamus gelangt über Pfortadergefäße zum Hypophysenvorderlappen.',
    'Neurosekretorische Axonendigungen in der Eminentia mediana liegen dicht an fenestrierten Kapillaren.',
    'Hypothalamische neurosekretorische Neurone geben den jeweiligen Liberin-Reiz in das Pfortaderblut ab.',
    'CL:0000540', hormone + ' ist das reife hypothalamische Freisetzungssignal. Die UniProt-Kennung bezeichnet seinen Vorläufer.',
    [protein], [null, null, 'physiopruef1-' + stem], pubmed(source));
  const middle = step(stem + '-hypophyse', 'Hypophyse antwortet', 'Hypophysenvorderlappen',
    'Der Hypophysenvorderlappen gibt ' + targetText + ' an das Blut ab.',
    'Endokrine Zellstränge der Adenohypophyse geben Peptidhormone an ihre Kapillaren ab.',
    target.cell, target.cellId, target.molecule, target.proteins,
    ['hypophyse-adenohypophyse', 'zelle-adenohypophyse-pars-distalis', target.material], pubmed(target.pmid));
  return [starts, middle];
}
const thyroidAxis = pituitaryAxis('trh', 'TRH', 'P20396', {
  cell:'Thyreotrope Zellen geben nach TRH-Stimulation TSH frei.', cellId:'CL:0000476',
  molecule:'TRH bindet an TRHR auf thyreotropen Zellen. Über Gq und den intrazellulären Calciumanstieg fördert das Signal die TSH-Sekretion.',
  proteins:['P34981', 'P01222'], material:'physiomol2-p34981', pmid:35365755,
}, 'TSH', 35365755);
const adrenalAxis = pituitaryAxis('crh', 'CRH', 'P06850', {
  cell:'Kortikotrope Zellen setzen aus dem Vorläufer POMC abgespaltenes ACTH frei.', cellId:'CL:0002309',
  molecule:'CRH bindet an CRHR1 auf kortikotropen Zellen. Das Signal über die Adenylylcyclase und cAMP fördert die ACTH-Sekretion.',
  proteins:['P34998', 'P01189'], material:'physiomol2-p34998', pmid:7692441,
}, 'ACTH', 32004469);
const thyroidFeedback = step('tr-feedback', 'Negative Rückkopplung', 'Hypothalamus und Hypophysenvorderlappen',
  'Steigende Schilddrüsenhormonspiegel dämpfen den Antrieb aus Hypothalamus und Hypophyse.',
  'Das endokrine Gewebe der Adenohypophyse reagiert auf zirkulierende Schilddrüsenhormone.',
  'Thyreotrope Zellen vermindern die TSH-Synthese bei stärkerem T₃-Signal.', 'CL:0000476',
  'T₃-bindende Schilddrüsenhormonrezeptoren beeinflussen die Transkription der TSH-Beta-Untereinheit.',
  ['P10828', 'P01222'], [null, 'zelle-adenohypophyse-pars-distalis']);
const adrenalFeedback = step('gr-feedback', 'Negative Rückkopplung', 'Hypothalamus und Hypophysenvorderlappen',
  'Cortisol dämpft die weitere Stimulation der Nebennierenrinde.',
  'Hypothalamische Kerne und die Adenohypophyse sind Rückkopplungsziele der Steroidwirkung.',
  'Kortikotrope Zellen senken POMC-Synthese und ACTH-Abgabe bei stärkerem Glucocorticoidsignal.', 'CL:0002309',
  'Der Glucocorticoidrezeptor NR3C1 vermittelt die Cortisolantwort und verändert die Genexpression.',
  ['P04150', 'P01189'], [null, 'zelle-adenohypophyse-pars-distalis']);
const warm = step('waermesignal', 'Wärmesignal', 'Haut und sensible Afferenzen',
  'Milde Wärme wird über sensible Afferenzen gemeldet. Mäuse ohne TRPM2 unterschieden 33 °C und 38 °C im Temperaturwahlversuch schlechter.',
  'Sensible Hautnerven leiten Wärmesignale weiter. Die Beteiligung von TRPM2 wurde im Mausmodell untersucht.',
  'In kultivierten sensorischen Neuronen der Maus verringerte der Verlust von TRPM2 den Anteil wärmeempfindlicher Zellen.', 'CL:0000101',
  'Der Kationenkanal TRPM2 trägt bei der Maus zur Antwort auf milde Wärme bei. O94759 bezeichnet das menschliche Ortholog.',
  ['O94759'], [], pubmed(27533035));
const cold = step('kaeltesignal', 'Kältesignal', 'Haut und präoptischer Hypothalamus',
  'Bei Abkühlung melden Hautafferenzen den Temperaturabfall an das zentrale Regulationssystem.',
  'Sensible freie Nervenendigungen liegen in oberflächlichen Hautschichten.',
  'Kälteempfindliche sensorische Neurone steigern bei Abkühlung ihre Entladung.', 'CL:0000101',
  'TRPM8 öffnet bei Abkühlung einen Kationenkanal und depolarisiert die Nervenendigung.',
  ['Q7Z2W7'], []);
const vasoconstriction = phaseOf(artery, 'kaelte-kern', 'Wärme im Kern halten',
  'Kutane Vasokonstriktion senkt die Hautdurchblutung und begrenzt den Wärmeverlust.',
  'Sympathische Noradrenalinfreisetzung erhöht den Tonus glatter Muskelzellen kutaner Gefäße.',
  'α-Adrenozeptoren aktivieren in der Gefäßmuskulatur kontraktile Signale. MYH11 setzt sie in Kraft um.',
  ['P35348', 'P35749']);
const inflammation = step('entzuendung', 'Entzündung', 'Hautwunde',
  'Nach der Verletzung treten Immunzellen ein und beseitigen Fremdmaterial und Zellreste.',
  'Durchblutetes Wundgewebe lässt Entzündungszellen aus postkapillären Venolen austreten.',
  'Makrophagen nehmen Zellreste auf und koordinieren die weitere Reparatur durch Zytokine.', 'CL:0000235',
  'IL-1β vermittelt lokale Entzündungssignale. Der Makrophagenrezeptor CD163 bindet Hämoglobin-Haptoglobin-Komplexe.',
  ['P01584', 'Q86VB7'], [null, 'physiopruef1-wundmakrophagen']);
const proliferation = step('proliferation', 'Proliferation', 'Hautwunde und Wundrand',
  'Granulationsgewebe füllt den Defekt. Vom Wundrand schließt sich die Epidermis.',
  'Im Granulationsgewebe bilden Bindegewebszellen eine extrazelluläre Matrix. Frühe menschliche Wundproben enthielten zunächst Typ-III-Kollagen, später nahm Typ-I-Kollagen deutlich zu.',
  'Frühe mesenchymale Zellen tragen zur ersten Kollagenmatrix bei. Reifere Wundfibroblasten bilden zunehmend Typ-I-Kollagen.', 'CL:0000057',
  'COL3A1 bildet die α1-Kette des Typ-III-Kollagens der frühen Wundmatrix.',
  ['P02461'], ['physiopruef1-granulation', 'zelle-dermale-fibroblasten'], pubmed(360747));
const remodeling = step('remodellierung', 'Remodellierung', 'Hautnarbe',
  'Die Hautnarbe reift und ihre Matrix wird umgebaut.',
  'In menschlichen Narben liegen die Kollagenbündel stärker parallel ausgerichtet als in unverletzter Haut.',
  'Dermale Fibroblasten tragen zur kollagenreichen Narbenmatrix bei.', 'CL:0000057',
  'Die α1-Kette COL1A1 ist Bestandteil des fibrillären Typ-I-Kollagens der Narbenmatrix.',
  ['P02452'], [null, 'zelle-dermale-fibroblasten', 'alphafold-p02452'],
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC10604277/');
const thrombInitiation = step('initiation', 'Initiation', 'Verletztes Blutgefäß',
  'An der Verletzung wird Gewebefaktor für Gerinnungsproteine aus dem Blut zugänglich.',
  'Die Barriere des intakten Endothels ist unterbrochen und subendotheliale Zellen kommen mit Plasma in Kontakt.',
  'Gewebefaktor-tragende Zellen der Gefäßumgebung stellen die katalytische Oberfläche bereit.', 'CL:0000057',
  'Gewebefaktor (F3) bindet Faktor VIIa. Der Komplex aktiviert Faktor X und erzeugt erste Thrombinmengen.',
  ['P13726', 'P08709', 'P00742'], []);
const thrombPropagation = phaseOf(fibrin, 'propagation', 'Propagation',
  'Der Gerinnungsprozess verstärkt sich auf dem sich bildenden Pfropf.',
  'Aktivierte Thrombozyten präsentieren negativ geladene Phospholipide und konzentrieren Gerinnungsfaktoren an ihrer Oberfläche.',
  'Faktor VIIIa und IXa aktivieren Faktor X. Faktor Xa und Va wandeln Prothrombin in Thrombin um.',
  ['P00451', 'P00740', 'P00742', 'P12259', 'P00734'], null);

const depolarization = step('depolarisation', 'Ventrikuläre Depolarisation', 'Herzkammer',
  'Die Erregung breitet sich über das Ventrikelmyokard aus und bereitet die Kontraktion vor.',
  'Erregungsleitung und Arbeitsmyokard sind über elektrisch gekoppelte Zellkontakte verbunden.',
  'Ventrikuläre Kardiomyozyten depolarisieren nach Überschreiten der Schwelle rasch.',
  'CL:0000746', 'NaV1.5 (SCN5A) lässt beim Aufstrich des Aktionspotenzials Natrium einströmen.',
  ['Q14524'], heartMaterial.slice(0, 2));
const repolarization = step('repolarisation', 'Ventrikuläre Repolarisation', 'Herzkammer',
  'Nach der Erregung kehrt das Ventrikelmyokard zum diastolischen Membranpotenzial zurück.',
  'Die zeitlich abgestimmte Erholung der Arbeitsmuskulatur bereitet die nächste Erregung vor.',
  'Ventrikuläre Kardiomyozyten inaktivieren einwärts gerichtete Ströme und verstärken den Kaliumausstrom.',
  'CL:0000746', 'KCNH2 trägt den schnellen und KCNQ1 mit KCNE1 den langsamen verzögerten Kaliumstrom.',
  ['Q12809', 'P51787', 'P15382'], heartMaterial.slice(0, 2));
const microbial = step('fermentation', 'Mikrobielle Fermentation', 'Kolon',
  'Im Kolon entstehen aus bakterieller Fermentation nicht resorbierter Ballaststoffe kurzkettige Fettsäuren.',
  'An der Kolonschleimhaut treffen mikrobielle Stoffwechselprodukte auf absorptive und immunologische Zellen.',
  'Darmbakterien wie Roseburia hominis bilden Butyrat im Lumen. Die im Zellzoom gezeigten menschlichen Kolonozyten nehmen es anschließend auf.',
  'CL:0019036', 'Acetat, Propionat und Butyrat sind mikrobielle Metaboliten. Propionat kann unter anderem den Fettsäurerezeptor FFAR2 aktivieren.',
  ['O15552'], ['dickdarmschleimhaut', 'zelle-kolonozyten-he']);
const pain = step('nozizeption', 'Nozizeptive Erregung', 'Haut und Spinalganglion',
  'Ein potenziell gewebeschädigender Reiz löst ein Signal aus, das zum Rückenmark weitergeleitet wird.',
  'Freie sensible Endigungen der Haut gehören zu dünn myelinisierten Aδ- oder unmyelinisierten C-Fasern.',
  'Nozizeptive sensorische Neurone wandeln Hitze, mechanische oder chemische Reize in Aktionspotenziale um.',
  'CL:0000101', 'TRPV1 vermittelt die Transduktion von Hitze und bestimmten chemischen Reizen. NaV1.7 erleichtert das Erreichen der elektrischen Schwelle.',
  ['Q8NER1', 'Q15858'], ['histologie-haut']);
const adrenaline = step('adrenalin', 'Adrenalinfreisetzung', 'Nebennierenmark und Herz',
  'Das Nebennierenmark gibt bei sympathischer Aktivierung Adrenalin in die Zirkulation ab.',
  'Kapillarreiches Markgewebe enthält Gruppen von chromaffinen Zellen.',
  'Chromaffine Zellen synthetisieren und sezernieren Katecholamine.',
  'CL:0000166', 'Tyrosinhydroxylase katalysiert die Bildung von L-DOPA als frühen Schritt der Catecholaminsynthese. Adrenalin stimuliert unter anderem β₁-Adrenozeptoren am Herzen.',
  ['P07101', 'P08588'], ['histologie-nebennierenmark', 'zelle-chromaffine-zellen-he', 'alphafold-p07101'],
  undefined, ['adrenalin']);
const reflexSensory = step('afferent', 'Afferent: Muskelspindel → N. femoralis → Rückenmark', 'Muskelspindel und Spinalganglion',
  'Der kurze Zug an der Patellarsehne dehnt Quadrizeps und Muskelspindeln.',
  'Sensible Endigungen umgeben intrafusale Muskelfasern und erfassen ihre Längenänderung.',
  'Ia-Afferenzen steigern bei Dehnung ihre Impulsfrequenz.', 'CL:0000101',
  'PIEZO2-Kanäle öffnen durch mechanische Belastung und tragen zur propriozeptiven Transduktion bei.',
  ['Q9H5I5'], ['histologie-muskelspindel', null, 'alphafold-q9h5i5-physio'], pubmed(26551544));
const fibrinolysis = step('fibrinolyse', 'Fibrinolyse', 'Thrombus im Blutgefäß',
  'Der Abbau des Fibringerüsts trägt zur Auflösung des Gerinnsels bei.',
  'Der Fibrinfilm des Thrombus bietet eine Oberfläche für die Bildung von Plasmin.',
  'Im extrazellulären Fibrinnetz um die Thrombozyten entsteht Plasmin aus Plasminogen.', 'CL:0000233',
  'Fibringebundener Gewebe-Plasminogenaktivator (t-PA, PLAT) aktiviert Plasminogen (PLG). Das gebildete Plasmin spaltet Fibrin.',
  ['P00750', 'P00747'], ['histologie-thrombus-gewebe', 'blutausstrich-thrombozyten'], pubmed(7199524));
const reflexSpinal = step('umschaltung', 'Umschaltung im Rückenmark (L2–L4)', 'Rückenmark und Vorderhorn',
  'Die sensible Ia-Afferenz erregt im Rückenmark das zugehörige Motoneuron.',
  'Synapsen der grauen Substanz übertragen das Signal von der Afferenz an die Motoneurone des Vorderhorns.',
  'Das Motoneuron depolarisiert durch exzitatorische synaptische Ströme.',
  'CL:0000100', 'Glutamat öffnet postsynaptische AMPA-Rezeptoren. Der Kationenstrom begünstigt ein Aktionspotenzial.',
  ['P42261'], ['rueckenmark-grau', 'zelle-spinales-motoneuron']);

const muscleRecovery = step('kreatinphosphat', 'Kreatinphosphatspeicher auffüllen', 'Quadrizeps',
  'Nach anstrengender Bewegung füllt der Quadrizeps seinen Kreatinphosphatspeicher wieder auf.',
  'Im menschlichen Quadrizeps stieg der Kreatinphosphatgehalt nach Belastungsende wieder an.',
  'Im Sarkoplasma regenerieren Skelettmuskelfasern ihren Puffer für die schnelle ATP-Bereitstellung.', 'CL:0000188',
  'Muskel-Kreatinkinase (CKM) überträgt während der Erholung eine Phosphatgruppe von ATP auf Kreatin.',
  ['P06732'], ['histologie-skelettmuskel', 'zelle-skelettmuskelfaser-he'], pubmed(1034909));
const muscleFiberMaterial = ['histologie-skelettmuskel', 'zelle-skelettmuskelfaser-he'];
const slowFiber = step('typ-i', 'Langsame Typ-I-Faser', 'Quadrizeps',
  'Typ-I-Fasern tragen zur Kraftentwicklung des Skelettmuskels bei und verkürzen sich vergleichsweise langsam.',
  'Bei Kraft-Geschwindigkeits-Messungen an menschlichen Quadrizepsfasern wurde Typ I anhand seiner schweren Myosinkette von Typ IIa unterschieden.',
  'Die Typ-I-Faser nutzt langsames Myosin in ihren Sarkomeren. Das Schnittpräparat zeigt Skelettmuskelfasern ohne Isoformbestimmung.', 'CL:0000188',
  'Die langsame schwere Myosinkette MYH7 ist die charakteristische motorische Isoform dieser Faser.',
  ['P12883'], muscleFiberMaterial, 'https://doi.org/10.1113/expphysiol.2009.048314');
const fastFiber = step('typ-iia', 'Schnelle Typ-IIa-Faser', 'Quadrizeps',
  'Typ-IIa-Fasern verkürzen sich bei geringer Last schneller als Typ-I-Fasern.',
  'Menschliche Quadrizeps-Einzelfasern mit der Myosin-Isoform IIa zeigen eine höhere Verkürzungsgeschwindigkeit als Fasern vom Typ I.',
  'In Typ-IIa-Fasern arbeiten schnelle Myosinköpfe am Aktinfilament. Das Schnittpräparat zeigt Skelettmuskelfasern ohne Isoformbestimmung.', 'CL:0000188',
  'Die schwere Myosinkette MYH2 bildet die charakteristische Myosin-IIa-Isoform.',
  ['Q9UKX2'], muscleFiberMaterial, 'https://doi.org/10.1113/expphysiol.2009.048314');
const renalTubuleMaterial = ['zelle-proximaler-tubulus-pas', 'zelle-proximaler-tubulus-epithelzelle'];
const calcitriol = step('calcitriol', 'Calcitriol bilden', 'Niere und proximaler Tubulus',
  'Die Niere bildet Calcitriol, das unter anderem die Calciumaufnahme im Darm fördert.',
  'Der proximale Tubulus ist eine Bildungsstätte des aktiven Vitamin-D-Hormons.',
  'Tubulusepithelzellen hydroxylieren 25-Hydroxyvitamin D in den Mitochondrien.', 'CL:0002306',
  'Die 1α-Hydroxylase CYP27B1 katalysiert die Bildung von Calcitriol. Beim Menschen können Funktionsverluste eine Vitamin-D-abhängige Rachitis verursachen.',
  ['O15528'], renalTubuleMaterial, pubmed(17488797));
const fgf23 = step('fgf23', 'FGF23-Signal', 'Niere und proximaler Tubulus',
  'Das Phosphathormon FGF23 senkte im Mausversuch die renale Phosphatrückresorption.',
  'Im Nierengewebe behandelter Mäuse nahmen NaPi-IIa und die Expression der 1α-Hydroxylase ab.',
  'Im proximalen Tubulusepithel der Maus sinkt unter FGF23-Einfluss das Angebot an NaPi-IIa.', 'CL:0002306',
  'FGF23 (menschliches Ortholog Q9GZV9) verminderte im Mausmodell renales NaPi-IIa und die 1α-Hydroxylase-Expression.',
  ['Q9GZV9'], renalTubuleMaterial, pubmed(15998839));
const sodiumPhosphate = step('napi-iia', 'NaPi-IIa zurücknehmen', 'Niere und proximaler Tubulus',
  'Parathormon vermindert die renale Rückresorption von Phosphat. Die Rücknahme des Transporters wurde an Ratten untersucht.',
  'Im proximalen Tubulus der Ratte führt der PTH-Reiz zum Verlust von NaPi-IIa aus dem Bürstensaum.',
  'Proximale Tubulusepithelzellen der Ratte internalisieren den Transporter nach PTH-Gabe.', 'CL:0002306',
  'NaPi-IIa (SLC34A1, menschliches Ortholog Q06495) transportiert Natrium und Phosphat. PTH löst im Rattenversuch seine Endozytose aus.',
  ['Q06495'], renalTubuleMaterial, pubmed(16514432));
const calcitonin = step('calcitonin', 'Calcitonin bremst Resorption', 'Knochenoberfläche',
  'Calcitonin hemmt den durch Osteoklasten vermittelten Abbau von Knochen.',
  'In Kulturen menschlicher Osteoklasten nahm die Bildung von Resorptionslakunen unter Calcitonin ab.',
  'Menschliche Osteoklasten mit Calcitoninrezeptor reagierten im Kulturversuch direkt auf das Hormon.', 'CL:0000092',
  'Calcitonin (CALCA) bindet den Calcitoninrezeptor (CALCR) der Osteoklasten und hemmt ihre Resorptionsaktivität.',
  ['P01258', 'P30988'], ['histologie-knochenmark-haematopoese', 'physiopruef1-resorption'], pubmed(12232680));

export const additionalTopics = {
  "wachstumshormon": "Wachstumshormon und IGF-1",
  "hunger-saettigung": "Hunger und Sättigung",
  "vegetatives-nervensystem": "Vegetatives Nervensystem",
  "auge-mittelohr": "Akkommodation, Pupillenreflex und Mittelohr",
  "eisenhaushalt": "Eisenhaushalt",
  glukagon: 'Glukagon und Gegenregulation',
  befruchtung: 'Befruchtung und frühe Schwangerschaft',
  'verdauung-fett-eiweiss': 'Magensäure, Pankreas sowie Fett- und Eiweißverdauung',
  leberstoffwechsel: 'Leberstoffwechsel zwischen Mahlzeit und Fasten',
  'erworbene-immunantwort': 'Erworbene Immunantwort und Komplement',
  'henle-gegenstrom': 'Henle-Schleife und Gegenstromprinzip',
  atemregelung: 'Atemregelung durch Chemorezeptoren',
  raas: 'Renin-Angiotensin-Aldosteron-System',
  baroreflex: 'Blutdruckregelung durch den Barorezeptorreflex',
};

const glucagonSensor = step('alphazelle', 'Niedrige Glukose erfassen', 'Bauchspeicheldrüse',
  'Bei sinkender Glukose kann die Bauchspeicheldrüse mehr Glukagon abgeben. Die Figur markiert die Drüse als Ganzes.',
  'Kapillaren der Langerhans-Insel bringen die endokrinen Zellen in Kontakt mit dem zirkulierenden Blut.',
  'Isolierte menschliche Alphazellen sind elektrisch erregbar. In menschlichen Inselpräparaten veränderte Glukose die Glukagonfreisetzung.',
  'CL:0000171',
  'ATP-sensitive Kaliumkanäle (KATP, Kir6.2) beeinflussen das Membranpotenzial. Befunde mit Tolbutamid an menschlichen Inselpräparaten stützen eine Beteiligung der Kanäle.',
  ['Q14654'], [], pubmed(20547976));
const glucagonReceptor = step('rezeptor', 'Glukagon an der Leber erkennen', 'Leber',
  'Das Pankreashormon Glukagon erreicht die Leber über das Pfortaderblut.',
  'Die Lebersinusoide führen das Hormon an den Leberzellbalken vorbei.',
  'Hepatozyten empfangen das Signal über den Glukagonrezeptor an der Zellmembran.',
  'CL:0000182',
  'Glukagon (GCG) bindet GCGR. An isolierten menschlichen Lebermembranen stimulierte Glukagon die Bildung von zyklischem AMP.',
  ['P01275', 'P47871'], ['histologie-leber', 'zelle-hepatozyten-he'], pubmed(2982913));
const glucagonGlycogen = step('glykogen', 'Leberglykogen mobilisieren', 'Leber',
  'Die Leber gibt Glukose aus ihrem Glykogenvorrat ab.',
  'Im Leberparenchym liegt der Vorrat in den Leberzellbalken.',
  'Kultivierte menschliche Hepatozyten bauten unter Glukagon oder einem cAMP-Analogon mehr Glykogen ab.',
  'CL:0000182',
  'Zyklisches AMP aktiviert Proteinkinase A (PKA). Der Versuch an kultivierten Hepatozyten erfasste Glykogenabbau und Glukoseabgabe nach Zugabe von Glukagon oder eines cAMP-Analogons.',
  ['P17612'], ['histologie-leber', 'zelle-hepatozyten-he'], pubmed(1846828));
glucagonGlycogen.sources.unshift(pubmed(11517300));
const glucagonNewGlucose = step('gluconeogenese', 'Glukose neu bilden', 'Leber',
  'Die Leber kann aus Aminosäuren wie Alanin Glukose bilden.',
  'Im durchbluteten Leberparenchym gelangen die Vorstufen aus den Sinusoiden zu den Hepatozyten.',
  'Bei nüchternen Menschen steigerte eine überphysiologische Glukagoninfusion die Glukosebildung aus markiertem Alanin.',
  'CL:0000182',
  'PEPCK (PCK1) bildet Phosphoenolpyruvat aus Oxalacetat. In einem Reporterexperiment steigerte cAMP/PKA die Aktivität des PEPCK-Promotors.',
  ['P35558'], ['histologie-leber', 'zelle-hepatozyten-he'], pubmed(16323215));
glucagonNewGlucose.sources.unshift(pubmed(1140513));
const glucagonFeedback = step('rueckwirkung', 'Insulin und Glukagon stimmen sich ab', 'Bauchspeicheldrüse',
  'Mit der Glukoseabgabe der Leber wirkt die Gegenregulation dem Abfall der Blutglukose entgegen.',
  'In den Langerhans-Inseln liegen insulinbildende Betazellen und glukagonbildende Alphazellen nebeneinander.',
  'An isolierten menschlichen Inseln hemmte zugesetztes Insulin bei niedriger Glukose die Glukagonfreisetzung.',
  'CL:0000171',
  'Insulin (INS) kann die Abgabe von Glukagon (GCG) bremsen. Der Befund stammt aus menschlichen Inselpräparaten außerhalb des Körpers.',
  ['P01308', 'P01275'], [], pubmed(20547976));

const fertilisationCapacitation = step('kapazitation', 'Kapazitation', 'Weiblicher Genitaltrakt',
  'Spermien werden auf dem Weg zur Eizelle befruchtungsfähig. Die Figur zeigt die beteiligten Organe.',
  'Im Eileiter umgibt Flüssigkeit die Spermien. Bicarbonat beeinflusst ihre Reaktionsbereitschaft.',
  'In vitro erhöhte die Inkubation mit Bicarbonat die Empfindlichkeit von Spermien für einen Calciumeinstrom.',
  'CL:0000019',
  'Bicarbonat aktiviert lösliche Adenylylcyclase (ADCY10). Der Signalweg sensibilisierte CatSper in Experimenten mit menschlichen und murinen Spermien außerhalb des Körpers.',
  ['Q96PN6', 'Q8NEC5'], [], pubmed(34650979));
const fertilisationAcrosome = step('akrosom', 'Akrosomreaktion', 'Eileiterampulle',
  'Im Bereich der Eizelle kann Progesteron aus dem Cumulus zur Aktivierung der Spermien beitragen.',
  'Cumuluszellen umgeben die Zona pellucida und geben Progesteron in ihre Umgebung ab.',
  'Bei der Akrosomreaktion setzt das Spermium den Inhalt der akrosomalen Vesikel frei.',
  'CL:0000019',
  'Progesteron verstärkte den Calciumstrom über CatSper in elektrophysiologischen Messungen an menschlichen Spermien. Die Akrosomreaktion nach Progesteron wurde separat in vitro untersucht.',
  ['Q8NEC5'], [], pubmed(21412339));
fertilisationAcrosome.sources.unshift(pubmed(7559160));
const fertilisationZona = step('zona', 'An die Zona pellucida binden', 'Eileiterampulle',
  'Das Spermium bindet an die Hülle der Eizelle und kann sie durchdringen.',
  'Die Zona pellucida ist eine extrazelluläre Glykoproteinschicht um die Eizelle.',
  'Im Versuch banden menschliche Spermien an die Zona von Mäuseoozyten mit menschlichem ZP2.',
  'CL:0000023',
  'Die Bindungsregion von ZP2 wurde mit rekombinanten Fragmenten am N-Terminus lokalisiert. Das humanisierte Mausmodell prüfte die Bindung an die Hülle.',
  ['Q05996'], [], pubmed(22734000));
const fertilisationFusion = step('fusion', 'Keimzellen verbinden', 'Eileiterampulle',
  'Nach der Passage der Eizellhülle erreicht das Spermium die Oberfläche der Eizelle.',
  'Der perivitelline Raum trennt die Zona pellucida von der Eizellmembran.',
  'Bei der Befruchtung verschmelzen Spermien- und Eizellmembran.',
  'CL:0000023',
  'IZUMO1 am Spermium und JUNO an der Eizelle vermitteln die Erkennung vor der Membranfusion. Die funktionelle Notwendigkeit wurde bei Mäusen nachgewiesen.',
  ['Q8IYV9', 'A6ND01'], [], pubmed(24739963));
const fertilisationBlock = step('polyspermie', 'Weitere Befruchtung begrenzen', 'Eileiterampulle',
  'Nach der Befruchtung verändert sich die Eizellhülle und begrenzt das Eindringen weiterer Spermien.',
  'Freigesetzte Inhalte kortikaler Granula verändern die extrazelluläre Matrix.',
  'Die aktivierte Eizelle setzt die Granula unmittelbar unter ihrer Membran frei.',
  'CL:0000023',
  'Bei Mäusen spaltet Ovastacin (ASTL) das Hüllprotein ZP2. An menschlichen Eizellhüllen wurde eine verminderte Penetration nach Befruchtung beobachtet, auch bei weiter möglicher Bindung.',
  ['Q6HA08', 'Q05996'], [], pubmed(22472438));
fertilisationBlock.sources.unshift(pubmed(17147816));
const fertilisationCleavage = step('furchung', 'Furchung und Kompaktion', 'Eileiter und Gebärmutter',
  'Der frühe Embryo gelangt auf dem Weg in die Gebärmutter in die Furchungsphase.',
  'Die Blastomeren bilden Kontakte und kompaktieren sich zur Morula. Der Embryo ist in der Figur nicht als eigenes Netz dargestellt.',
  'Mitotische Teilungen erzeugen Blastomeren. In kultivierten menschlichen Embryonen änderte sich die Verteilung von E-Cadherin bei der Kompaktion.',
  'CL:0000353',
  'E-Cadherin (CDH1) sammelte sich bei der Kompaktion an Membrankontakten. Der Befund stammt aus mikroskopisch untersuchten menschlichen Embryonen nach In-vitro-Befruchtung.',
  ['P12830'], [], pubmed(16123095));
const fertilisationImplant = step('einnistung', 'Blastozyste nistet sich ein', 'Gebärmutter',
  'Die Blastozyste tritt mit dem Endometrium in Kontakt. Die Figur markiert den Gebärmutterkörper.',
  'Das Endometrium bildet die mütterliche Kontaktfläche für die beginnende Entwicklung der Plazenta.',
  'Der äußere Trophoblast differenziert sich. Menschliche Embryonen entwickelten in einem Kulturmodell auch ohne mütterliches Gewebe frühe Trophoblaststrukturen.',
  'CL:0000351',
  'Die hCG-Beta-Untereinheit (CGB) gehört zum frühen Hormonsignal des Trophoblasten. Der erste hCG-Nachweis im Urin wurde in einer Beobachtungsstudie als indirektes Maß für den Zeitpunkt der Einnistung verwendet.',
  ['P0DN86'], [], pubmed(10362823));
fertilisationImplant.sources.unshift(pubmed(27144686), pubmed(2461389));
const fertilisationLuteal = step('gelbkoerper', 'hCG erhält den Gelbkörper', 'Eierstock',
  'Das Schwangerschaftssignal aus dem Trophoblasten erreicht den Eierstock. Markiert ist der Eierstock, für den Gelbkörper gibt es kein eigenes Netz.',
  'Im vaskularisierten Gelbkörper halten Luteinzellen die Progesteronproduktion aufrecht.',
  'Bei Frauen mit regulären Zyklen führte exogenes hCG in der mittleren und späten Lutealphase zu einem anhaltenden Progesteronanstieg.',
  'CL:0000176',
  'hCG aktiviert den LH/CG-Rezeptor (LHCGR) im Gelbkörper. Der Versuch mit exogenem hCG ahmte ein frühes Schwangerschaftssignal nach und maß Progesteron im Speichel.',
  ['P0DN86', 'P22888'], [], pubmed(10530405));

const wachstumshormon1 = step("hypothalamus", "Hypothalamische Signale", "Hypothalamus",
  "Der Hypothalamus gibt stimulierende und hemmende Signale an den Hypophysenvorderlappen. Die hypothalamischen Kerne erscheinen nicht als getrennte Ziele dieser Ansicht.",
  "Das hypothalamisch-hypophysäre Pfortadersystem transportiert die Peptide zur Adenohypophyse.",
  "Hypothalamische Neurone geben GHRH und Somatostatin in das Pfortaderblut ab.", "CL:0000540",
  "GHRH stimuliert und Somatostatin (SST) hemmt die GH-Abgabe. In menschlichen Infusionsversuchen hing die GH-Antwort auf wiederholtes GHRH von der Somatostatingabe ab.",
  ["P01286", "P61278"], [], pubmed(1684314));
const wachstumshormon2 = step("hypophyse", "Pulsatile GH-Abgabe", "Adenohypophyse",
  "Der Hypophysenvorderlappen gibt Wachstumshormon schubweise ab. Die Figur markiert die Adenohypophyse.",
  "Endokrine Zellstränge der Adenohypophyse geben Peptide an die Kapillaren ab.",
  "Somatotrope Zellen reagieren auf GHRH mit Freisetzung ihres gespeicherten Wachstumshormons.", "CL:0000431",
  "Wachstumshormon (GH1) stieg im Serum gesunder Vergleichspersonen nach intravenösem GHRH-Bolus.",
  ["P01241"], [], pubmed(7904112));
const wachstumshormon3 = step("leber", "GH-Signal in IGF-1 übersetzen", "Leber",
  "Die Leber trägt zur Konzentration des zirkulierenden IGF-1 bei.",
  "Lebersinusoide transportieren GH zu Hepatozyten und führen sekretierte Proteine ab.",
  "In Hepatozyten koppelt der GH-Rezeptor das Hormonsignal an die Transkription von IGF1.", "CL:0000182",
  "Der GH-Rezeptor signalisiert über JAK2 und STAT5B. Bei einer Person mit STAT5B-Mutation war die IGF-1-Antwort auf GH stark vermindert. Die Funktionsuntersuchung verwendete primäre Fibroblasten.",
  ["P10912", "O60674", "P51692", "P05019"], ["histologie-leber", "zelle-hepatozyten-he"], pubmed(13679528));
const wachstumshormon4 = step("wachstumsfuge", "Wachstum an der Epiphysenfuge", "Wachstumsfuge",
  "Offene Wachstumsfugen ermöglichen das Längenwachstum langer Knochen. Für die offene Fuge gibt es hier kein separates Figurenmesh.",
  "In der Fuge ordnen sich Knorpelzellen in Säulen an und durchlaufen Proliferation und Hypertrophie.",
  "Konditioneller Verlust des IGF-1-Rezeptors in Maus-Chondrozyten verringerte die Proliferation und störte die Säulenorganisation.", "CL:0000138",
  "IGF-1 bindet IGF1R. Die Bedeutung der Rezeptorfunktion für die Wachstumsfuge wurde durch genetische Eingriffe bei Mäusen geprüft.",
  ["P05019", "P08069"], [], pubmed(21312270));
const wachstumshormon5 = step("rueckwirkung", "GH-Abgabe rückkoppeln", "Hypophyse",
  "Zirkulierendes IGF-1 wirkt auf die hypothalamisch-hypophysäre Achse zurück.",
  "Das zirkulierende Signal erreicht die endokrinen Regelstationen über das Blut.",
  "Im menschlichen Infusionsversuch sank die GH-Sekretion unter zugeführtem IGF-1. Die Messung trennt hypothalamische und hypophysäre Beiträge nicht.", "CL:0000431",
  "IGF-1 (IGF1) wirkt als Rücksignal und dämpft im Infusionsversuch die GH-Abgabe.",
  ["P05019", "P01241"], [], pubmed(8858219));

const hunger_saettigung1 = step("leptin", "Fettvorräte melden", "Fettgewebe",
  "Fettgewebe meldet über Leptin die längerfristige Energiereserve. Das sezernierende Fettdepot ist in dieser Ansicht nicht getrennt markiert.",
  "Subkutanes Fettgewebe gibt Leptin in das Blut ab.",
  "Die Freisetzung aus menschlichen Fettgewebsproben hing mit Fettzellvolumen und gespeicherter Lipidmenge zusammen.", "CL:0000136",
  "Leptin (LEP) wurde beim Menschen anhand der arteriovenösen Konzentrationsdifferenz über dem abdominalen Unterhautfettgewebe gemessen.",
  ["P41159"], [], pubmed(8666153));
hunger_saettigung1.sources.unshift(pubmed(9153282));
const hunger_saettigung2 = step("ghrelin", "Hunger aus dem Magen signalisieren", "Magen",
  "Bei bevorstehender Nahrungsaufnahme kann Ghrelin den Appetit steigern.",
  "Endokrine Zellen in der Magenschleimhaut wirken als Quelle des Hormons.",
  "Ghrelin wurde aus dem Magen identifiziert. Bei gesunden Menschen steigerte intravenöses Ghrelin den Appetit und die Energieaufnahme.", "CL:0000164",
  "Acyliertes Ghrelin (GHRL) aktiviert den Ghrelinrezeptor GHSR. Das Peptid wurde bei Ratten aus Magengewebe isoliert und als Ligand charakterisiert.",
  ["Q9UBU3", "Q92847"], [], pubmed(10604470));
hunger_saettigung2.sources.unshift(pubmed(11739476));
const hunger_saettigung3 = step("arcuatus", "Hunger- und Sättigungssignale integrieren", "Nucleus arcuatus",
  "Der Hypothalamus verarbeitet Signale aus Fettgewebe und Magen. Die Kerne werden in dieser Ansicht nicht einzeln markiert.",
  "Im Nucleus arcuatus liegen Zellgruppen mit unterschiedlichen Wirkungen auf die Nahrungsaufnahme.",
  "Leptin erhöhte in Mauspräparaten die Aktivität identifizierter POMC-Neurone. Ghrelin erregte in Ratten-Hirnschnitten vorwiegend Neurone in der NPY-reichen Region.", "CL:0000540",
  "Leptin wirkt über LEPR. POMC-Neurone liefern Melanocortine, während benachbarte NPY/AgRP-Neurone zum hungerfördernden Gegenpol beitragen. Die zellulären Befunde stammen aus Nagermodellen.",
  ["P48357", "P01189", "O00253"], [], pubmed(11373681));
hunger_saettigung3.sources.unshift(pubmed(12686388));
const hunger_saettigung4 = step("mc4r", "Melanocortinsignal steuert Nahrungsaufnahme", "Hypothalamus",
  "Hypothalamische Ausgänge beeinflussen, ob die Nahrungsaufnahme fortgesetzt wird.",
  "Melanocortinempfindliche Zielneurone empfangen die Neuropeptide aus dem Nucleus arcuatus.",
  "Beim Menschen gingen funktionsmindernde MC4R-Varianten mit vermehrter Nahrungsaufnahme einher.", "CL:0000540",
  "α-MSH aus POMC aktiviert MC4R. Rekombinantes AgRP antagonisierte den Rezeptor im Funktionsversuch. Die Wirkung von humanem AgRP auf das Körpergewicht wurde zudem in transgenen Mäusen untersucht.",
  ["P01189", "O00253", "P32245"], [], pubmed(12646665));
hunger_saettigung4.sources.unshift(pubmed(9311920));
const hunger_saettigung5 = step("darm-vagus", "Darmsignale begrenzen die Mahlzeit", "Darm und Hirnstamm",
  "Während der Mahlzeit gelangen Signale aus dem Darm über Blut und Vagus zum Gehirn. Die beteiligten Vagusfasern sind kein getrenntes Zielnetz dieser Ansicht.",
  "Enteroendokrine I-Zellen bilden CCK. L-Zellen geben GLP-1 und PYY ab.",
  "Vagale Afferenzen erfassen Signale aus der Darmwand. Bei Menschen nach Vagotomie mit Pyloroplastik fehlte die im Vergleichskollektiv gefundene Verminderung der Nahrungsaufnahme durch exogenes GLP-1.", "CL:0000164",
  "CCK, GLP-1 (aus GCG) und PYY wirken als Sättigungssignale. Die Kooperation von CCK-Rezeptor tragenden Vagusafferenzen und GLP-1 wurde in Ratten untersucht. Beim Menschen verminderte PYY-Infusion die Nahrungsaufnahme.",
  ["P06307", "P01275", "P10082", "P32238"], [], pubmed(23599045));
hunger_saettigung5.sources.unshift(pubmed(34658116), pubmed(12167864));

const vegetatives_nervensystem1 = step("eingang", "Vegetativen Reiz erfassen", "Gefäßwand und Hirnstamm",
  "Druckänderungen in Gefäßen verändern den afferenten Zustrom zum Hirnstamm. Im Beispiel wird der Regelweg am Kreislauf erklärt.",
  "Sensorische Endigungen in der Wand großer Arterien erfassen die Dehnung. Endigungen und Hirnstammkerne sind nicht einzeln markiert.",
  "Barosensorische Afferenzen verändern ihre Erregung mit dem Dehnungsreiz.", "CL:0000101",
  "PIEZO1 und PIEZO2 tragen zur Mechanosensorik bei. Der kombinierte genetische Verlust unterbrach die Reflexantwort im Mausmodell.",
  ["Q92508", "Q9H5I5"], [], pubmed(30361375));
const vegetatives_nervensystem2 = step("ganglion", "Präganglionär auf postganglionär umschalten", "Autonome Ganglien",
  "Sympathische präganglionäre Neurone entspringen dem thorakolumbalen Rückenmark. Parasympathische Bahnen entspringen Hirnstamm und Sakralmark.",
  "Sympathische Ganglien liegen unter anderem im Grenzstrang. Parasympathische Ganglien liegen oft am oder im Zielorgan. Die Ganglien sind hier nicht einzeln markiert.",
  "Präganglionäre Axone geben Acetylcholin ab. Postganglionäre Neurone werden über nikotinische Rezeptoren erregt.", "CL:0000107",
  "Der neuronale nikotinische Acetylcholinrezeptor kann die α3-Untereinheit (CHRNA3) enthalten. Die humane Blockadestudie untersuchte die Rezeptorklasse auf Systemebene.",
  ["P32297"], [], pubmed(9576132));
vegetatives_nervensystem2.sources.unshift(pubmed(22274960));
const vegetatives_nervensystem3 = step("sympathikus", "Sympathische Zielorgane aktivieren", "Herz und Widerstandsgefäße",
  "Sympathische Hemmung oder Aktivierung verändert die Pumpleistung des Herzens und den Gefäßwiderstand.",
  "Noradrenerge Endigungen beeinflussen Myokard und glatte Gefäßmuskulatur. Die Figur markiert das Herz.",
  "Postganglionäre sympathische Neurone setzen an diesen Zielorganen Noradrenalin frei.", "CL:0000107",
  "Am Herzmuskel vermittelt β₁ (ADRB1) einen großen Teil der Wirkung. In isolierten menschlichen Widerstandsarterien wirkten α₁- und α₂-Rezeptoren. ADRA1A repräsentiert die α₁-Klasse, deren Untertypen dort nicht getrennt wurden.",
  ["P08588", "P35348"], ["histologie-herzmuskel", "zelle-kardiomyozyten-he"], pubmed(2851354));
vegetatives_nervensystem3.sources.unshift(pubmed(1324074));
const vegetatives_nervensystem4 = step("parasympathikus", "Parasympathisch das Herz bremsen", "Herz",
  "Vagaler Ausstrom kann die Herzfrequenz verlangsamen.",
  "Postganglionäre cholinerge Fasern beeinflussen nodales Myokard. Der Sinusknoten hat hier kein getrennt markiertes Netz.",
  "Acetylcholin aus kardialen parasympathischen Neuronen bremst die Schrittmacherzellen.", "CL:1000477",
  "Der muskarinische M₂-Rezeptor (CHRM2) trägt zur Frequenzbremse bei. Die cholinerge Antwort wurde an Menschen untersucht, die Zuordnung zum M₂-Subtyp durch Funktionsverlust bei Mäusen.",
  ["P08172"], [], pubmed(7397953));
vegetatives_nervensystem4.sources.unshift(pubmed(14977875));
const vegetatives_nervensystem5 = step("nebennierenmark", "Sympathisches Signal ins Blut abgeben", "Nebenniere",
  "Sympathische präganglionäre Fasern erreichen das Nebennierenmark direkt. Die Figur markiert die Nebenniere als Ganzes.",
  "Kapillarreiches Markgewebe gibt Katecholamine in die Blutbahn ab.",
  "Chromaffine Zellen reagieren auf Acetylcholin mit Depolarisation und Exozytose.", "CL:0000166",
  "Nikotinische Rezeptoren mit α6- und β4-Untereinheiten (CHRNA6, CHRNB4) waren in isolierten menschlichen chromaffinen Zellen an der Exozytose beteiligt.",
  ["Q15825", "P30926"], ["histologie-nebennierenmark", "zelle-chromaffine-zellen-he"], pubmed(21917987));
vegetatives_nervensystem5.sources.unshift(pubmed(17883397));
const vegetatives_nervensystem6 = step("rueckwirkung", "Kreislaufantwort rückmelden", "Gefäße und Herz",
  "Die Änderung von Herzleistung und Gefäßwiderstand verändert den Druck. Die Barorezeptoren erfassen die neue Dehnung.",
  "Afferente Signale aus der Arterienwand erreichen erneut die Hirnstammnetzwerke.",
  "Nach ganglionärer Blockade blieb beim Lagewechsel die übliche kompensatorische Frequenzänderung aus.", "CL:0000107",
  "Die Blockade neuronaler nikotinischer Acetylcholinrezeptoren entkoppelte im Humanversuch die autonome Antwort. Der Versuch bestimmte keine einzelne Untereinheit wie CHRNA3.",
  ["P32297"], [], pubmed(9576132));

const auge_mittelohr1 = step("akkommodation", "Für die Nähe scharfstellen", "Auge · Ziliarkörper und Linse",
  "Beim Nahsehen kontrahiert der Ziliarmuskel. Die geringere Zonulaspannung erlaubt der Linse, sich stärker zu wölben und die Brechkraft zu erhöhen.",
  "Glatte Muskulatur im Ziliarkörper beeinflusst die Spannung des Aufhängeapparats. Die weibliche Figur markiert die Linse. Beim Mann zeigt die Iris die Lage des Auges. Für die männliche Linse und den Ziliarmuskel ist in dieser Ansicht kein eigenes Zielnetz hinterlegt.",
  "In isolierten menschlichen Ziliarmuskelstreifen löste muskarinische Stimulation eine Kontraktion aus.", "CL:0000192",
  "CHRM3 ist der häufigste muskarinische Rezeptorsubtyp in den untersuchten menschlichen Ziliarmuskelpräparaten. Die Kontraktion und die Formänderung der Linse wurden getrennt untersucht.",
  ["P20309"], [], pubmed(9191607));
auge_mittelohr1.sources.unshift(pubmed(1945746), pubmed(21441300));
const auge_mittelohr2 = step("lichtsignal", "Licht in der Netzhaut erfassen", "Netzhaut",
  "Mehr Licht löst eine Pupillenreaktion aus. Die lichtempfindlichen Ganglienzellen sind kein eigenes Figurenmesh.",
  "Stäbchen und Zapfen liefern Eingänge an retinale Schaltkreise. Eine Teilgruppe retinaler Ganglienzellen reagiert auch selbst auf Licht.",
  "Melanopsinhaltige Ganglienzellen tragen besonders zur länger anhaltenden Pupillenverengung nach Ende des Lichtreizes bei.", "CL:0000740",
  "Melanopsin (OPN4) vermittelt lichtabhängige Aktivität dieser Ganglienzellen. Gemessen wurden Pupillenreaktionen von Menschen und Makaken.",
  ["Q9UHM6"], [], pubmed(17320141));
const auge_mittelohr3 = step("pupille", "Prätektum und Edinger-Westphal verschalten", "Mittelhirn und Iris",
  "Das Lichtsignal erreicht das Prätektum. Von dort wird es beidseitig an die parasympathischen Edinger-Westphal-Neurone weitergeleitet.",
  "Über das Ganglion ciliare gelangt die Erregung zum ringförmigen Sphincter pupillae. Die enger werdende Pupille lässt weniger Licht einfallen.",
  "Postganglionäre Fasern aktivieren die glatten Muskelzellen des Pupillenschließmuskels. Die Hirnstammkerne sind nicht einzeln dargestellt.", "CL:0000192",
  "Am menschlichen Sphinkter war der muskarinische Rezeptor M₃ (CHRM3) der häufigste Subtyp. Die prätektale Verschaltung wurde im Rhesusaffen elektrophysiologisch geprüft.",
  ["P20309"], [], pubmed(8542972));
auge_mittelohr3.sources.unshift(pubmed(9518684));
const auge_mittelohr4 = step("schallleitung", "Schall über die Gehörknöchelchen leiten", "Mittelohr",
  "Schall bewegt das Trommelfell. Hammer, Amboss und Steigbügel übertragen die Schwingung auf das ovale Fenster. Für diese Kette gibt es kein separates Ziel in der Ablaufansicht.",
  "Die Faserlagen des Trommelfells stützen die schwingende Membran. Im menschlichen Präparat war Kollagen Typ II in der Lamina propria besonders ausgeprägt.",
  "Die Membran enthält Bindegewebszellen, die ihre faserige Matrix erhalten. Die Schallleitung selbst ist eine passive mechanische Übertragung.", "CL:0000057",
  "Kollagen Typ II enthält COL2A1. Die Kollagenverteilung wurde in menschlichen Operationspräparaten untersucht, die Schwingungsübertragung an menschlichen Schläfenbeinpräparaten gemessen.",
  ["P02458"], [], pubmed(19806063));
auge_mittelohr4.sources.unshift(pubmed(31821262));
const auge_mittelohr5 = step("haarzelle", "Schwingung in ein elektrisches Signal umsetzen", "Cochlea",
  "Die Schwingung erreicht die Cochlea und bewegt die Basilarmembran. Die Hörschnecke wird in der Ablaufansicht nicht als eigenes Zielnetz markiert.",
  "Im Corti-Organ lenkt die Bewegung die Stereozilien der Haarzellen aus.",
  "Die Auslenkung öffnet mechanosensitive Kanäle. Der einwärts gerichtete Kationenstrom depolarisiert die Haarzelle.", "CL:0000202",
  "TMC1 und TMC2 gehören zum Mechanotransduktionskanal. Messungen mit veränderten Tmc-Genen in Maus-Haarzellen belegten ihren Einfluss auf die Leitfähigkeit.",
  ["Q8TDI8", "Q8TDI7"], [], pubmed(23871232));
const auge_mittelohr6 = step("stapedius", "Schallübertragung reflexartig verändern", "Mittelohr und Hirnstamm",
  "Starker Schall kann den Stapediusreflex auslösen. Über den Nervus facialis kontrahiert der Steigbügelmuskel und verändert die Übertragung zum Innenohr.",
  "Die Sehne zieht am Steigbügel. Menschliche Schläfenbeinpräparate zeigen bei simuliertem Zug Änderungen der Übertragung, besonders bei tiefen Frequenzen.",
  "Eine motorische Endplatte erregt die quergestreiften Fasern des kleinen Muskels. Der Muskel selbst ist hier nicht als eigenes Zielnetz verfügbar.", "CL:0000188",
  "Der nikotinische Muskelrezeptor mit α1 (CHRNA1) vermittelt die cholinerge Erregung der motorischen Endplatte. Die Reflex- und Präparatstudien prüften die mechanische Gesamtwirkung.",
  ["P02708"], [], pubmed(36821982));
auge_mittelohr6.sources.unshift(pubmed(287319));

const eisenhaushalt1 = step("aufnahme", "Nicht-Häm-Eisen aufnehmen", "Duodenum",
  "Der Zwölffingerdarm nimmt zweiwertiges Nicht-Häm-Eisen aus dem Darmlumen auf.",
  "Der Bürstensaum der Duodenalschleimhaut ist die dem Lumen zugewandte Eintrittsfläche.",
  "Enterozyten lassen zweiwertiges Eisen über die apikale Membran eintreten.", "CL:0000584",
  "DMT1 (SLC11A2) transportiert Fe²⁺. Bei Mäusen mit intestinalem Verlust des Transporters war die Aufnahme von Nicht-Häm-Eisen stark beeinträchtigt.",
  ["P49281"], [], pubmed(15849611));
const eisenhaushalt2 = step("export", "Eisen ins Blut weitergeben", "Duodenum und Blut",
  "Ein Teil des aufgenommenen Eisens gelangt vom Duodenum in den Kreislauf.",
  "An der basolateralen Seite der Enterozyten liegt der Übergang zu Interstitium und Blutkapillaren.",
  "Enterozyten geben Eisen über ihre basolaterale Membran ab. Subzelluläre Membranen sind kein Figurenmesh.", "CL:0000584",
  "Ferroportin (SLC40A1) vermittelt den Export. In Zellkultur verringerte Hepcidinbindung die Ferroportinmenge an der Oberfläche und reduzierte den Eisenexport.",
  ["Q9NP59"], [], pubmed(15514116));
const eisenhaushalt3 = step("transferrin", "Eisen zur Blutbildung liefern", "Blut und Knochenmark",
  "Transferrin bringt Eisen im Blut unter anderem zum blutbildenden Knochenmark. Für dieses Markkompartiment gibt es hier kein eigenes Zielmesh.",
  "Erythroide Vorläufer nehmen im Knochenmark transferringebundenes Eisen für die Hämoglobinsynthese auf.",
  "Isolierte menschliche Erythroblasten nahmen mit Eisen beladenes Transferrin auf. Der Versuch verglich Gruppen mit unterschiedlichen Eisen- und Entzündungszuständen.", "CL:0000769",
  "Transferrin (TF) bindet Transferrinrezeptor 1 (TFRC) und gelangt über Endozytose in die Zelle. Die Aufnahme von Transferrineisen wurde an menschlichen Erythroblasten mit Tracern gemessen.",
  ["P02787", "P02786"], ["histologie-knochenmark-haematopoese"], pubmed(11954010));
eisenhaushalt3.sources.unshift(pubmed(6572005));
const eisenhaushalt4 = step("recycling", "Eisen aus Erythrozyten zurückgewinnen", "Milz und Leber",
  "Milz und Leber tragen zum Abbau alter Erythrozyten und zur Wiederverwertung ihres Eisens bei.",
  "Makrophagen in der roten Milzpulpa und in den Lebersinusoiden nehmen Erythrozyten oder deren Bestandteile auf.",
  "In vitro ging Eisen aus aufgenommenen menschlichen Erythrozyten in das Ferritin menschlicher Monozyten über. Eisenexport aus menschlichen Makrophagen hängt von Ferroportin ab.", "CL:0000235",
  "Ferritin mit FTH1 kann Eisen speichern. Ferroportin (SLC40A1) steht für den Exportweg. Die Befunde stammen aus Versuchen mit isolierten menschlichen Monozyten und kultivierten Makrophagen.",
  ["P02794", "Q9NP59"], [], pubmed(9746792));
eisenhaushalt4.sources.unshift(pubmed(28027576));
const eisenhaushalt5 = step("hepcidin", "Eisenfreisetzung bremsen", "Leber",
  "Nach einer Eisenlast kann die Leber mehr Hepcidin abgeben. Bei erhöhtem Bedarf der Blutbildung kann die Hepcidinantwort sinken.",
  "Leberparenchym gibt das Hormon an den Kreislauf ab. Die Leber ist als Ganzes markiert.",
  "Hepatozyten bilden Hepcidin. Erythroblasten können unter gesteigerter Erythropoese Erythroferron als Gegensignal abgeben.", "CL:0000182",
  "Hepcidin (HAMP) bindet Ferroportin und fördert dessen Internalisation in Zellkultur. Erythroferron (ERFE) dämpfte im Mausmodell nach Blutverlust die Hepcidinbildung. Beim Menschen wurde nach oraler Eisengabe ein Hepcidinanstieg beobachtet.",
  ["P81172", "Q9NP59", "Q4G0M1"], ["histologie-leber", "zelle-hepatozyten-he"], pubmed(15514116));
eisenhaushalt5.sources.unshift(pubmed(24880340), pubmed(26289639));

const renin = step('renin', 'Reninfreisetzung', 'Niere · juxtaglomerulärer Apparat',
  'Sinkt das Salzangebot beim juxtaglomerulären Apparat, steigt die Freisetzung von Renin. Die Figur zeigt die Niere; für den Apparat ist kein eigenes Netz hinterlegt.',
  'Die Macula densa des distalen Nephrons liegt an der zuführenden Arteriole des Nierenkörperchens.',
  'Macula-densa-Zellen melden das luminale Chloridangebot an die benachbarten reninbildenden Granulazellen.',
  'CL:0000648',
  'Renin (REN) wird vermehrt abgegeben. Der Einfluss des Chloridtransports wurde am isoliert perfundierten juxtaglomerulären Apparat des Kaninchens gezeigt.',
  ['P00797'], ['histologie-nierenkoerperchen-pas'], 'https://doi.org/10.1152/ajprenal.1991.260.4.F486');
const angiotensin = step('angiotensin', 'Angiotensinbildung', 'Niere und Gefäßbett',
  'Renin gelangt aus der Niere in den Kreislauf. Die Angiotensinbildung findet auch lokal im Gefäßbett statt.',
  'Im Gefäßlumen trifft Renin auf Angiotensinogen. An der Gefäßwand kann das entstehende Peptid weiter umgesetzt werden.',
  'Endothelzellen tragen Angiotensin-konvertierendes Enzym an der Zelloberfläche.', 'CL:0000115',
  'Renin spaltet Angiotensin I von Angiotensinogen (AGT) ab. ACE bildet daraus Angiotensin II. Der erste Spaltvorgang wird durch einen Strukturkomplex menschlicher Proteine gestützt; die ACE-abhängige Umwandlung wurde im menschlichen Unterarm gemessen.',
  ['P00797', 'P01019', 'P12821'], [], pubmed(10720592));
angiotensin.sources.unshift(pubmed(20927107));
const aldosterone = step('aldosteron', 'AT₁-Signal und Aldosteron', 'Nebenniere',
  'Angiotensin II erreicht die Nebennierenrinde über die Blutbahn. Die Figur zeigt die Nebenniere; die Zona glomerulosa hat hier kein getrennt markiertes Netz.',
  'Die Zona glomerulosa liegt unmittelbar unter der Kapsel.',
  'Steroidbildende Zellen der Zona glomerulosa geben Aldosteron ins Blut ab.', 'CL:0002099',
  'Angiotensin II aktiviert den AT₁-Rezeptor (AGTR1) und fördert die Aktivität der Aldosteronsynthase (CYP11B2). Die Rezeptorkopplung wurde in menschlichen Nebennierenrinden-Zelllinien und Rattenzellen untersucht; die Versuche quantifizieren keine menschliche Drüsenantwort im Körper.',
  ['P30556', 'P19099'], [], pubmed(22214405));
const saltPotassium = step('sammelrohr', 'Natriumrückhalt und Kaliumsekretion', 'Niere · Sammelrohr',
  'Der aldosteronsensitive distale Nephronabschnitt hält Natrium zurück und kann Kalium in den Harn abgeben. Ein eigenes Sammelrohrnetz ist hier nicht hinterlegt.',
  'Im Sammelrohrepithel trennen apikale Kanäle den Harn von der basolateralen Transportseite.',
  'Aldosteron stimuliert über den Mineralokortikoidrezeptor den apikalen Natriumeinstrom in Hauptzellen. Der Einstrom begünstigt die Kaliumabgabe zum Lumen.',
  'CL:1000714',
  'Der Mineralokortikoidrezeptor (NR3C2) fördert den ENaC-vermittelten Natriumeinstrom. Der apikal gelegene ROMK (KCNJ1) leitet Kalium ins Lumen. Die Transportkopplung wurde in Mäusen untersucht. Kaliumangebot und Fluss beeinflussen die Ausscheidung zusätzlich.',
  ['P08235', 'P37088', 'P48048'], ['histologie-nierenmark-he', 'zelle-sammelrohr-hauptzelle'],
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC7473898/');
saltPotassium.sources.unshift('https://pmc.ncbi.nlm.nih.gov/articles/PMC4777858/',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC4978056/');
const reninFeedback = step('rueckwirkung', 'Rückwirkung auf die Reninfreisetzung', 'Niere',
  'Natriumrückhalt unterstützt die Füllung des Extrazellulärraums. Erholt sich die Salzbelieferung des distalen Tubulus, nimmt der reninsteigernde Reiz ab.',
  'Die Macula densa erfasst das erneute Chloridangebot am juxtaglomerulären Apparat.',
  'Die benachbarten Granulazellen geben bei höherem Chloridangebot weniger Renin ab.', 'CL:0000648',
  'Die reversible Regulation der Freisetzung von Renin (REN) wurde am isolierten Kaninchenpräparat gezeigt. Eine akute Kochsalzbelastung beim Menschen senkte zirkulierendes Angiotensin II und erleichterte die Natriumausscheidung.',
  ['P00797'], ['histologie-nierenkoerperchen-pas'], 'https://doi.org/10.1152/ajprenal.1991.260.4.F486');
reninFeedback.sources.unshift(pubmed(8304488));

const baroStretch = step('dehnung', 'Dehnung erfassen', 'Karotissinus und Aortenbogen',
  'Steigt der arterielle Druck, dehnt sich die Wand am Karotissinus und Aortenbogen. Die Figur markiert den Aortenbogen und verfügbare Karotisabschnitte. Der Sinus und seine sensorischen Endigungen haben kein eigenständiges Netz.',
  'Mechanosensitive freie Nervenendigungen in der Gefäßwand werden durch Wanddehnung erregt.',
  'Sensorische Neurone in petrosalem und nodosem Ganglion leiten die Erregung über den Glossopharyngeus beziehungsweise Vagus zum Hirnstamm.',
  'CL:0000101',
  'Die mechanosensitiven Kanäle PIEZO1 und PIEZO2 tragen zur Erregung bei. Der kombinierte genetische Verlust blockierte Reflex und Aktivität des Aortennervs bei Mäusen; daraus folgt keine quantitative Kanalaufteilung beim Menschen.',
  ['Q92508', 'Q9H5I5'], [], pubmed(30361375));
const baroNts = step('nts', 'Afferenzen im Hirnstamm verschalten', 'Verlängertes Mark',
  'Die afferenten Signale treffen im Nucleus tractus solitarii ein. Einzelne Hirnstammkerne sind in dieser Ansicht nicht räumlich markiert.',
  'In der dorsalen Medulla oblongata kontaktieren die primären Afferenzen nachgeschaltete Neurone.',
  'Glutamaterge Signalübertragung erregt die Relaisneurone. Das Netzwerk fördert den kardialen Vagustonus und bremst den sympathischen Ausstrom.',
  'CL:0000540',
  'NMDA-Rezeptoren mit der Untereinheit GluN1 (GRIN1) können das Reflexsignal modulieren. Lokale Rezeptorblockade und Stimulation des Aortennervs stützen diese Rolle bei Ratten; eine menschliche Untereinheitenverteilung wurde damit nicht gemessen.',
  ['Q05586'], [], pubmed(2898114));
baroNts.sources.unshift(pubmed(8843075), pubmed(11458676));
const baroSinus = step('sinusknoten', 'Vagus bremst den Sinusknoten', 'Herz · Sinusknoten',
  'Die Herzfrequenz fällt, wenn die vagale Wirkung auf den Sinusknoten zunimmt. Die Markierung zeigt das Herz.',
  'Die Endigungen kardialer parasympathischer Neurone setzen Acetylcholin in der Umgebung des nodalen Myokards frei.',
  'Die Schrittmacherzellen brauchen länger bis zur nächsten spontanen Depolarisation.', 'CL:1000477',
  'Acetylcholin wirkt an muskarinischen M₂-Rezeptoren (CHRM2). Die cholinerge Beteiligung wurde im menschlichen Halssaugversuch mit autonomer Blockade geprüft; der M₂-Untertyp wurde durch Funktionsverlust in Mäusen zugeordnet.',
  ['P08172'], [], pubmed(7397953));
baroSinus.sources.unshift(pubmed(14977875));
const baroVentricle = step('kammer', 'Sympathikus passt die Kammerkraft an', 'Herz · Kammern',
  'Bei steigendem Druck nimmt der sympathische Antrieb der Kammern ab. Bei Druckabfall kann er zunehmen.',
  'Sympathische Endigungen erreichen das ventrikuläre Arbeitsmyokard.',
  'Bei stärkerer sympathischer Aktivierung reagieren Kardiomyozyten auf Noradrenalin mit stärkerer Kontraktion.',
  'CL:0000746',
  'β₁-Adrenozeptoren (ADRB1) vermitteln die inotrope Noradrenalinantwort. Der Rezeptoreffekt wurde an isolierten menschlichen Trabekeln aus explantierten insuffizienten Herzen untersucht; das Maß der Antwort kann von gesundem Herzmuskel abweichen.',
  ['P08588'], ['histologie-herzmuskel', 'zelle-kardiomyozyten-he'], pubmed(33929079));
const baroVessels = step('gefaesse', 'Gefäßwiderstand und Rückwirkung', 'Widerstandsgefäße',
  'Sinkt der sympathische Gefäßtonus, nimmt der Widerstand ab. Die Drucksenkung verringert die Dehnung der Fühler und dämpft damit den Ausgangsreiz.',
  'Die glatte Muskulatur in kleinen Arterien und Arteriolen verändert das Lumen. Die Widerstandsgefäße sind hier nicht als zusammenhängendes Netz markiert.',
  'Glatte Gefäßmuskelzellen reagieren auf Noradrenalin aus sympathischen Endigungen mit Kontraktion.',
  'CL:0000359',
  'Postsynaptische α₁- und α₂-Adrenozeptoren vermitteln die Kontraktion. Humanversuche an isolierten subkutanen Widerstandsarterien belegen die Rezeptorklassen; sie messen keine Aufteilung auf Untertypen wie α₁A (ADRA1A).',
  ['P35348'], [], pubmed(1324074));
baroVessels.sources.unshift(pubmed(21963834));

const centralChemoreception = step('co2', 'CO₂ und pH im Hirnstamm erfassen', 'Verlängertes Mark',
  'Steigt der arterielle CO₂-Partialdruck, gelangt mehr CO₂ in den Hirnstamm. Die chemosensitiven Kerne sind in der Figur nicht einzeln markiert.',
  'CO₂ erhöht über das Bicarbonatgleichgewicht die Protonenkonzentration im Gewebe der Medulla.',
  'Chemosensitive Neurone des retrotrapezoiden Kerns reagieren auf Ansäuerung mit erhöhter Aktivität.', 'CL:0000540',
  'Der protonenempfindliche Rezeptor GPR4 und der Kaliumkanal TASK-2 (KCNK5) vermitteln parallele pH-Signale. Die Funktion in dieser Zellpopulation wurde durch genetische Eingriffe in Mäusen gezeigt.',
  ['P46093', 'O95279'], [], pubmed(26068853));
const peripheralChemoreception = step('o2', 'O₂ im Glomus caroticum erfassen', 'Karotisgabel',
  'Ein Abfall des arteriellen O₂-Partialdrucks aktiviert das Glomus caroticum. Für das Glomus liegt in der Ablaufansicht kein eigenes Zielnetz vor.',
  'Das stark kapillarisierte Glomusgewebe bringt Typ-I-Zellen in engen Kontakt mit arteriellem Blut.',
  'Bei Hypoxie werden Kaliumströme gehemmt. Typ-I-Zellen depolarisieren, setzen Transmitter frei und erregen die Afferenzen zum Hirnstamm.',
  'CL:0000165',
  'NDUFS2 im mitochondrialen Komplex I ist Teil des Signals. Beim konditionellen Ndufs2-Verlust in Mäusen fiel die akute O₂-Antwort aus. Der molekulare Befund ist eine Modellbeobachtung.',
  ['O75306'], [], pubmed(26437605));
const breathingRhythm = step('atemzentrum', 'Atemrhythmus und Motorantrieb', 'Hirnstamm und Halsmark',
  'Das Atemnetzwerk setzt chemische Signale in Änderungen der Atemfrequenz und Atemtiefe um. Der Prä-Bötzinger-Komplex ist nicht getrennt markiert.',
  'In der ventrolateralen Medulla koordiniert der Prä-Bötzinger-Komplex inspiratorische Aktivität, die über nachgeschaltete Bahnen das Halsmark erreicht.',
  'Erregende Interneurone aus der DBX1-Linie tragen zur Rhythmusbildung bei. Phrenische Motoneurone leiten inspiratorische Impulse zum Zwerchfell.',
  'CL:0000540',
  'DBX1 markiert die Entwicklungsabstammung rhythmogener Neurone. Optogenetische Versuche an erwachsenen Mäusen zeigen den Beitrag der markierten Zellen zum Atemrhythmus; DBX1 ist dabei kein akut freigesetzter Transmitter.',
  ['A6NMT0'], [], 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5971373/');
const phrenicDrive = step('zwerchfell', 'Zwerchfell über den Phrenikus aktivieren', 'Zwerchfell und Lungen',
  'Der Nervus phrenicus aktiviert das Zwerchfell. Es senkt sich, erweitert den Brustraum und ermöglicht die Einatmung. Die Markierung zeigt in beiden Figuren die Lungen und beim Mann zusätzlich das Zwerchfell. In der weiblichen Figur ist kein eigenes Zwerchfellnetz belegt. Der Nerv ist nicht als eigener Zielpfad dargestellt.',
  'Motorische Endplatten übertragen die nervale Erregung auf quer gestreifte Zwerchfellfasern.',
  'Acetylcholin depolarisiert die Muskelfaser und startet die Erregungs-Kontraktions-Kopplung.', 'CL:0000188',
  'Der nikotinische Muskelrezeptor mit α1-Untereinheit (CHRNA1) vermittelt den Endplattenstrom. Die Rezeptorstruktur wurde an rekonstituierten humanen Rezeptoren untersucht; der Phrenikuseffekt auf den Zwerchfelldruck wurde am Menschen gemessen.',
  ['P02708'], ['histologie-skelettmuskel', 'zelle-skelettmuskelfaser-he'], pubmed(40252219));
phrenicDrive.sources.unshift(pubmed(9154862));
const ventilationFeedback = step('rueckwirkung', 'Ventilation verändert die Blutgase', 'Alveolen und Lungenkapillaren',
  'Mehr alveoläre Ventilation fördert die CO₂-Abgabe und kann bei Hypoxie die O₂-Aufnahme verbessern.',
  'An der dünnen Alveolar-Kapillar-Schranke diffundieren die Atemgase entlang ihrer Partialdruckunterschiede.',
  'Erythrozyten bilden aus Bicarbonat erneut CO₂. Sinkendes arterielles CO₂ schwächt den ursprünglichen pH-Reiz ab.',
  'CL:0000232',
  'Carboanhydrase II (CA2) beschleunigt die reversible CO₂-Hydratation. Die Umkehrreaktion unterstützt in den Lungenkapillaren die CO₂-Abgabe. Das zelluläre Enzymmodell quantifiziert keine individuelle Atemantwort.',
  ['P00918'], ['lung-ftu', 'red-cell'], pubmed(6422769));
ventilationFeedback.sources.unshift(pubmed(5658586));

const henleDescending = step('abstieg', 'Wasser verlässt den absteigenden Schenkel', 'Niere · Henle-Schleife',
  'Der Tubulus führt Filtrat in Richtung Nierenmark. Die Figur markiert die Nieren, ohne getrenntes Netz für den Schenkel.',
  'Wasserpermeable Abschnitte des dünnen absteigenden Schenkels geben Wasser in das hyperosmolare Mark ab.',
  'Flache Tubulusepithelzellen lassen Wasser passiv entlang des osmotischen Gradienten passieren.',
  'CL:0000066',
  'Aquaporin-1 (AQP1) vermittelt einen großen Teil der Wasserpermeabilität. Die Zuordnung beruht auf isolierten perfundierten Tubulussegmenten von Mäusen mit und ohne Aqp1.',
  ['P29972'], ['histologie-nierenmark-he'], pubmed(10021457));
const henleAscending = step('aufstieg', 'NKCC2 transportiert Salz', 'Niere · dicker aufsteigender Schenkel',
  'Der Tubulus führt Filtrat zurück zur Rinde. Das Filtrat wird verdünnt. Der Schenkel ist nicht separat markiert.',
  'Das Epithel transportiert NaCl in das Interstitium und besitzt eine geringe Wasserpermeabilität. Die gegenläufige Strömung ermöglicht den Aufbau des Markgradienten.',
  'Die Na⁺/K⁺-ATPase liefert den Natriumgradienten. Apikal nimmt das Epithel Natrium, Kalium und Chlorid gemeinsam auf.',
  'CL:1001106',
  'NKCC2 (SLC12A1) trägt den apikalen Ionentransport. Genetische Befunde beim Bartter-Syndrom und Expressionsversuche mit humanen Varianten belegen seine Funktion.',
  ['Q13621'], ['histologie-nierenmark-he'], pubmed(12761241));
henleAscending.sources.unshift(pubmed(8640224));
const henleUrea = step('harnstoff', 'Harnstoff im inneren Mark wiederverwenden', 'Niere · inneres Mark',
  'Harnstoff tritt aus dem inneren medullären Sammelrohr in das Mark über und kann in dünne Schleifensegmente zurückgelangen. Ein mikroskopisches Zielnetz fehlt.',
  'Der Austausch zwischen Sammelrohr, Interstitium und dünnen Schenkeln hält einen Teil des Harnstoffs im inneren Mark.',
  'Medulläre Sammelrohrepithelzellen erleichtern den Harnstofftransport über beide Membranseiten.',
  'CL:0000066',
  'Die Isoformen UT-A1 und UT-A3 entstehen aus SLC14A2. Ihr Verlust in der Maus beeinträchtigte die Harnkonzentrierung bei normaler Proteinzufuhr. Daraus lässt sich keine menschliche Teilflussrate ableiten.',
  ['Q15849'], ['histologie-nierenmark-he'], pubmed(15123796));
const henleVasaRecta = step('vasa-recta', 'Gegenstromaustausch in den Vasa recta', 'Niere · Markgefäße',
  'Gegenläufige Markgefäße führen rückgewonnenes Wasser ab und begrenzen den Verlust von gelösten Stoffen aus dem Mark. Vasa recta sind nicht separat markiert.',
  'Absteigendes Blut nimmt beim Eintritt in das Mark gelöste Stoffe auf. Beim Aufstieg kann ein Teil dieser Stoffe zurück in das Interstitium gelangen.',
  'Das Endothel absteigender Vasa recta bietet einen erleichterten Weg für Harnstoff.',
  'CL:0000115',
  'UT-B (SLC14A1) vermittelt Harnstofftransport. Perfusionen an Rattengefäßen und UT-B-Verlust bei Mäusen stützen verschiedene Teile dieses Mechanismus.',
  ['Q13336'], ['histologie-nierenmark-he'], pubmed(8282790));
henleVasaRecta.sources.unshift(pubmed(11792714));
const henleDistal = step('distaler-tubulus', 'NCC resorbiert Natriumchlorid', 'Niere · distaler Tubulus',
  'Das bereits verdünnte Filtrat gelangt in den distalen gewundenen Tubulus. Ein eigenes Detailnetz ist nicht markiert.',
  'Das distale Epithel resorbiert Salz nach der Henle-Schleife weiter.',
  'Distale Epithelzellen nehmen Natrium und Chlorid apikal gemeinsam auf und transportieren sie zum Interstitium.',
  'CL:1000849',
  'NCC (SLC12A3) ist ein thiazidempfindlicher NaCl-Kotransporter. Beim Menschen zeigt der Funktionsverlust im Gitelman-Syndrom seine Bedeutung für die Salzrückgewinnung.',
  ['P55017'], ['nierenrinde'], pubmed(8528245));
const henleWater = step('sammelrohr', 'Vasopressin nutzt den Markgradienten', 'Niere · Sammelrohr',
  'Bei erhöhtem Vasopressin zieht der osmotische Gradient Wasser aus dem Sammelrohr zurück. Das verbleibende Filtrat konzentriert sich. Ein eigenes Sammelrohrnetz fehlt.',
  'Das Sammelrohrepithel stellt seine apikale Wasserpermeabilität ein. Die Wasserretention dämpft den osmotischen Reiz der Vasopressinfreisetzung.',
  'Hauptzellen bauen nach Aktivierung des V₂-Rezeptors Wasserkanäle in ihre apikale Membran ein.',
  'CL:1000714',
  'Aquaporin-2 (AQP2) leitet Wasser. Der Beitrag zum Konzentrationsvermögen ist durch humanen Funktionsverlust und Expression der betroffenen Varianten in Xenopus-Oozyten belegt.',
  ['P41181'], ['histologie-nierenmark-he', 'zelle-sammelrohr-hauptzelle', 'alphafold-p41181'], pubmed(8140421));

const antigenPresentation = step('antigenpraesentation', 'Antigen aufnehmen und präsentieren', 'Lymphknoten und Milz',
  'Dendritische Zellen bringen aufgenommene Antigene in Kontakt mit Lymphozyten. Die Milz ist für Antigene aus dem Blut zuständig. Für einen einzelnen drainierenden Lymphknoten ist hier kein Zielnetz markiert.',
  'In lymphatischen T-Zell-Zonen entstehen Kontakte zwischen antigenpräsentierenden Zellen und Lymphozyten.',
  'Dendritische Zellen nehmen extrazelluläres Material auf und zerlegen Proteine in endolysosomalen Kompartimenten.',
  'CL:0000451',
  'HLA-DM (DMA und DMB) löst das Platzhalterpeptid CLIP aus MHC II. Antigenpeptide können anschließend binden. Aufnahme und Peptidaustausch sind in humanen Zellkulturen beziehungsweise biochemischen Ansätzen untersucht worden.',
  ['P28067', 'P28068'], [], pubmed(7606781));
antigenPresentation.sources.unshift(pubmed(7629501));
const helperActivation = step('t-helfer', 'T-Helferzelle aktivieren', 'Sekundäres lymphatisches Organ',
  'Im lymphatischen Organ werden passende T-Helferzellen ausgewählt.',
  'Kontakte in der T-Zell-Zone verbinden Antigenerkennung mit einem kostimulatorischen Signal.',
  'Eine CD4⁺-T-Zelle erkennt über den T-Zell-Rezeptor einen passenden Peptid-MHC-II-Komplex. Kostimulation unterstützt Vermehrung und Differenzierung.',
  'CL:0000624',
  'CD28 bindet CD80 und fördert das Aktivierungssignal. Humanes CD28 und rekombinantes B7 wurden in Bindungs- und Zellkulturversuchen geprüft.',
  ['P10747', 'P33681'], [], pubmed(1847722));
const antibodyResponse = step('b-zelle', 'B-Zelle aktivieren und Antikörper bilden', 'Lymphfollikel',
  'Im Follikel expandieren passende B-Zellen und bilden unter anderem antikörpersekretierende Plasmazellen.',
  'In T-Zell-B-Zell-Kontaktzonen erhält die antigenspezifische B-Zelle Hilfe. Keimzentren ermöglichen weitere Selektion.',
  'Die B-Zelle bindet Antigen mit dem B-Zell-Rezeptor, präsentiert Peptid und empfängt Hilfe über CD40.',
  'CL:0000236',
  'CD40-Ligand (CD40LG) aktivierter T-Helferzellen bindet CD40. In kultivierten menschlichen B-Zellen führten CD40L und IL-4 zur IgE-Sekretion; andere Zytokinbedingungen können andere Klassen begünstigen.',
  ['P29965', 'P25942'], [], pubmed(1281209));
const cytotoxicResponse = step('zytotoxische-t-zelle', 'Zielzelle über MHC I erkennen', 'Lymphatisches Organ und Zielgewebe',
  'Parallel zur Antikörperantwort entstehen zytotoxische CD8⁺-T-Zellen, die passende Zielzellen im Gewebe erkennen.',
  'Im Zielgewebe bildet die zytotoxische Zelle einen gerichteten Kontakt zur Zielzelle.',
  'Die CD8⁺-T-Zelle erkennt Peptide auf MHC I und kann den Tod der Zielzelle auslösen.',
  'CL:0000625',
  'HLA-A ist eine polymorphe MHC-I-Schwerkette. HLA-A2-vermittelte Erkennung und Abtötung wurden an menschlichen T-Zellen und ausgewählten Zielzelllinien in Kultur gezeigt.',
  ['P04439'], [], pubmed(11043848));
const classicalComplement = step('c3-konvertase', 'Klassischen Komplementweg auslösen', 'Blut und Gewebeflüssigkeit',
  'Antikörper auf einer Zieloberfläche können den klassischen Komplementweg aktivieren. Lösliche Komplementproteine besitzen kein eigenes Körpernetz.',
  'Auf der Zieloberfläche konzentrieren sich Fc-Regionen gebundener Antikörper und aktivierte Komplementfragmente.',
  'C1 bindet an die antikörperbelegte Oberfläche. Funktionelles C3b auf der Oberfläche erleichtert später die Aufnahme durch Phagozyten.',
  'CL:0000235',
  'C1q erkennt Fc-Regionen. Aktiviertes C1s spaltet C4 und C2 zur klassischen C3-Konvertase C4b2a. Diese spaltet C3 in C3a und C3b. Die Konvertase wurde mit gereinigten humanen Komponenten untersucht.',
  ['P02745', 'P09871', 'P0C0L4', 'P06681', 'P01024'], [], 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4974366/');
classicalComplement.sources.unshift('https://pmc.ncbi.nlm.nih.gov/articles/PMC11099972/');
const terminalComplement = step('membranangriff', 'Membranangriffskomplex bilden', 'Zieloberfläche im Blut oder Gewebe',
  'Die terminale Kaskade kann Poren in Zielmembranen bilden.',
  'Zusätzlich gebundenes C3b erlaubt der klassischen Konvertase, C5 zu spalten. C5b initiiert den Zusammenbau auf der Membran.',
  'Die Pore stört die Membranintegrität empfindlicher Zielzellen.',
  [],
  'An C5b lagern sich C6, C7, C8 und mehrere C9-Moleküle an. Der Porenaufbau wurde durch Kryo-Elektronenmikroskopie mit menschlichen Komplementproteinen bestimmt.',
  ['P01031', 'P13671', 'P10643', 'P07357', 'P02748'], [], pubmed(26841837));
const immuneFeedback = step('rueckwirkung', 'Kostimulation begrenzen', 'Lymphatisches Organ',
  'Mit der Entfernung des Antigens nimmt der Auslöser der Antwort ab. Regulatorische Signale beschränken die weitere Aktivierung.',
  'Regulatorische T-Zellen beeinflussen Kontakte zwischen antigenpräsentierenden Zellen und T-Zellen.',
  'Die Verfügbarkeit kostimulatorischer Liganden auf der antigenpräsentierenden Zelle nimmt beim Kontakt mit einer regulatorischen T-Zelle ab.',
  'CL:0000815',
  'CTLA-4 (CTLA4) kann CD80 und CD86 von der Oberfläche der antigenpräsentierenden Zelle aufnehmen und so CD28-Kostimulation mindern. Der Mechanismus wurde in experimentellen Zell- und In-vivo-Systemen untersucht.',
  ['P16410'], [], pubmed(21474713));

function liverMetabolism(id, title, organ, tissue, cell, molecule, proteins, source) {
  return step(id, title, 'Leber', organ, tissue, cell, 'CL:0000182',
    molecule, proteins, ['histologie-leber', 'zelle-hepatozyten-he'], source);
}

const hepaticStorage = liverMetabolism('glykogenaufbau', 'Glukose als Glykogen speichern',
  'Nach einer Mahlzeit erreicht resorbierte Glukose die Leber über die Pfortader. Die Leber nimmt einen Teil davon auf und speichert ihn.',
  'Leberparenchym ist über die Sinusoide dem wechselnden Substratangebot ausgesetzt.',
  'Hepatozyten verarbeiten Glukose zu UDP-Glukose und bauen sie in Glykogen ein.',
  'Die hepatische Glykogensynthase (GYS2) verlängert α-1,4-verknüpfte Ketten. Herabgesetzte Enzymfunktion wurde bei betroffenen Kindern mit Glykogenspeicherkrankheit Typ 0 und in COS7-Zellen nachgewiesen.',
  ['P54840'], pubmed(9691087));
const hepaticMobilization = liverMetabolism('glykogenabbau', 'Glykogen wieder mobilisieren',
  'Zwischen Mahlzeiten gibt die Leber Glukose aus ihren Speichern ins Blut ab.',
  'Das Leberparenchym wechselt mit dem Ernährungszustand von Nettoaufbau zu Nettoabbau.',
  'Hepatozyten mobilisieren Glukoseeinheiten aus zytosolischen Glykogengranula.',
  'Die Leber-Glykogenphosphorylase (PYGL) setzt Glukose-1-phosphat frei. Menschliche PYGL-Varianten belegen die Bedeutung des Enzyms für den Abbau. Die Messung des hepatischen Glycogenbeitrags im Fasten erfolgte getrennt mit Tracern.',
  ['P06737'], pubmed(9529348));
hepaticMobilization.sources.unshift(pubmed(11551863));
const gluconeogenesis = liverMetabolism('glukoneogenese', 'Glukose neu bilden',
  'Auch bei abnehmendem Glykogenspeicher liefert die Leber Glukose.',
  'Über die Sinusoide gelangen unter anderem Laktat, Aminosäuren und Glycerol zum Parenchym.',
  'Hepatozyten bilden aus glukogenen Vorstufen Glukose. Glycerol tritt auf der Ebene der Triosephosphate ein.',
  'Die zytosolische Phosphoenolpyruvat-Carboxykinase (PCK1) bildet aus Oxalacetat Phosphoenolpyruvat. Der Beitrag dieses Wegs wurde beim Menschen mit Tracern geschätzt. Fälle mit PCK1-Mangel belegen seine physiologische Bedeutung.',
  ['P35558'], pubmed(11551863));
gluconeogenesis.sources.unshift(pubmed(34622459));
const ureaCycle = liverMetabolism('harnstoffzyklus', 'Aminostickstoff als Harnstoff abgeben',
  'Die Leber bindet Ammoniakstickstoff in Harnstoff, der im Blut zur Niere gelangt.',
  'Periportale Hepatozyten setzen den Stickstoff aus dem Aminosäurestoffwechsel im Harnstoffzyklus um.',
  'Die ersten Reaktionen laufen im Mitochondrium ab. Citrullin gelangt ins Zytosol; Ornithin wird nach der Harnstofffreisetzung zurückgeführt.',
  'CPS1 bildet Carbamoylphosphat, OTC daraus Citrullin. ASS1 bindet Aspartat, ASL setzt Arginin frei, und ARG1 spaltet Harnstoff ab. Vergleichende biochemische Messungen an primären Humanzellen und Leberzellkulturen untersuchten den Zyklus. Rekombinante Enzymversuche belegen den CPS1-Einstieg; diese Ansätze quantifizieren keine normale Gesamtflussrate.',
  ['P31327', 'P00480', 'P00966', 'P04424', 'P05089'], pubmed(23649895));
ureaCycle.sources.unshift(pubmed(11536261), pubmed(38192032), pubmed(17098461));
const bilirubinConjugation = liverMetabolism('bilirubin', 'Bilirubin konjugieren',
  'Die Leber nimmt Bilirubin aus dem Blut auf und leitet wasserlöslichere Konjugate in die Galle.',
  'Sinusoidale Blutseite und Gallenkanälchen liegen an gegenüberliegenden Membranseiten der Hepatozyten.',
  'Hepatozyten koppeln Bilirubin im endoplasmatischen Retikulum an Glucuronsäure.',
  'UGT1A1 bildet Bilirubinglucuronide. Humane Crigler-Najjar-Varianten und Aktivitätsmessungen in COS-Zellen zeigen den Beitrag dieses Enzyms.',
  ['P22309'], pubmed(8027054));
const hepaticLipoproteins = liverMetabolism('lipoproteine', 'Triglyceride als VLDL abgeben',
  'Die Leber verpackt Triglyceride in Lipoproteine und gibt sie an den Kreislauf ab.',
  'Das sekretorische Leberparenchym entlässt VLDL in Richtung der Sinusoide.',
  'Im endoplasmatischen Retikulum werden entstehende ApoB100-Partikel mit Lipiden beladen.',
  'Das mikrosomale Triglyceridtransferprotein (MTTP) unterstützt den Aufbau von ApoB100-haltigen VLDL. Ihr Fehlen bei menschlicher Abetalipoproteinämie belegt die Rolle des Systems. Die zitierte direkte Aktivitätsmessung stammt aus Darmbiopsien.',
  ['P55157', 'P04114'], pubmed(1439810));
const ketogenesis = liverMetabolism('ketonkoerper', 'Bei längerem Fasten Ketonkörper bereitstellen',
  'Bei geringer Insulinwirkung gelangen vermehrt freie Fettsäuren zur Leber. Anhaltendes Fasten begünstigt die Ketonkörperbildung.',
  'Über die Sinusoide werden Fettsäuren zugeführt und gebildete Ketonkörper abtransportiert.',
  'Hepatozyten wandeln mitochondrial aus der β-Oxidation stammendes Acetyl-CoA über Acetoacetat in exportierbare Ketonkörper um.',
  'HMGCS2 bildet HMG-CoA und HMGCL setzt Acetoacetat frei. Die humane Enzymzuordnung wird durch Varianten- und Expressionsstudien gestützt; diese bestimmen keine Fastenrate. Nach neuer Nahrungszufuhr sinkt der ketogene Antrieb mit steigender Insulinwirkung.',
  ['P54868', 'P35914'], pubmed(21952825));
ketogenesis.sources.unshift(pubmed(29030856), pubmed(2656157));

const gastricSignal = step('gastrin', 'Gastrin und Histamin mobilisieren', 'Magen',
  'Eine Mahlzeit regt die Säuresekretion des Magens an.',
  'Die Antrumschleimhaut gibt Signale an die säurebildende Magenschleimhaut weiter.',
  'G-Zellen setzen Gastrin frei. Enterochromaffinähnliche Zellen der Fundusschleimhaut antworten mit Histaminfreisetzung.',
  'CL:0000164',
  'Gastrin (GAST) aktiviert den CCK₂-Rezeptor (CCKBR). Seine Kopplung an die Histaminfreisetzung wurde in primären ECL-Zellkulturen von Ratten gezeigt. Beim Menschen ist die histaminabhängige Komponente durch H₂-Blockade messbar.',
  ['P01350', 'P32239'], [], pubmed(7524350));
gastricSignal.sources.unshift(pubmed(2858363));
const gastricAcid = step('protonenpumpe', 'Protonen ins Magenlumen befördern', 'Magenschleimhaut',
  'Säure im Magenlumen begünstigt den Beginn der Eiweißverdauung.',
  'Fundus und Korpus enthalten säurebildende Drüsen.',
  'Belegzellen antworten auf Histamin und verstärken den Protonentransport in die sekretorischen Kanälchen.',
  'CL:0000162',
  'Histamin aktiviert den H₂-Rezeptor (HRH2). Die H⁺/K⁺-ATPase mit ATP4A als katalytischer Untereinheit pumpt Protonen in das Lumen. H₂- und Pumpenblockade belegen den jeweiligen Beitrag in Humanexperimenten.',
  ['P25021', 'P20648'], [], pubmed(2889528));
gastricAcid.sources.unshift(pubmed(2598968));
const pancreaticSignal = step('pankreasreiz', 'Sekretin und CCK steuern das Pankreas', 'Zwölffingerdarm und Pankreas',
  'Saurer Chymus im Duodenum stimuliert die Bicarbonatsekretion. Fette und Proteinprodukte fördern die Enzymabgabe.',
  'Die Duodenalschleimhaut meldet die Zusammensetzung des Chymus an das exokrine Pankreas. Die Gallenblase reagiert ebenfalls auf das CCK-Signal.',
  'Duodenale S-Zellen geben Sekretin ab. I-Zellen geben CCK ab. Gangepithel und Azinuszellen tragen unterschiedliche Anteile zur Antwort bei.',
  'CL:0000163',
  'Sekretin (SCT) unterstützt die Bicarbonatabgabe. CCK (CCK) steigert die Enzymsekretion und fördert die Gallenblasenentleerung. Humanversuche mit Sekretin und einem CCK-Analogon sowie CCK-Rezeptorblockade belegen die Organantwort, nicht den Anteil jedes einzelnen Zellwegs.',
  ['P09683', 'P06307'], [], pubmed(549430));
pancreaticSignal.sources.unshift(pubmed(2019374));
const pancreaticProteases = step('trypsin', 'Trypsinogen im Dünndarm aktivieren', 'Pankreas und Zwölffingerdarm',
  'Das exokrine Pankreas gibt Proteasevorstufen in den Dünndarm ab.',
  'Die Aktivierung erfolgt im proximalen Dünndarm an der Grenze zwischen Bürstensaum und Lumen.',
  'Azinuszellen sezernieren das Zymogen. Enterozyten stellen membrangebundene Enteropeptidase bereit.',
  'CL:0000584',
  'Enteropeptidase (TMPRSS15) spaltet Trypsinogen (PRSS1) zu Trypsin. Aktives Trypsin aktiviert weitere Proteasevorstufen. Humane Varianten mit Enteropeptidaseverlust belegen den Einstieg in die Kaskade.',
  ['P98073', 'P07477'], [], pubmed(11719902));
const micellarLipids = step('mizellen', 'Fett spalten und in Mizellen lösen', 'Gallenblase, Pankreas und Dünndarm',
  'Galle und Pankreassekret gelangen in das Duodenum. Gallensalze begünstigen die Verfügbarkeit hydrophober Spaltprodukte.',
  'An Tröpfchenoberflächen werden Triglyceride hydrolysiert. Gemischte Mizellen transportieren Fettsäuren und Monoacylglycerole in der wässrigen Phase zum Bürstensaum.',
  'Azinuszellen liefern Pankreaslipase. Enterozyten nehmen die von den Mizellen angelieferten Lipidprodukte auf.',
  'CL:0000066',
  'Pankreaslipase (PNLIP) hydrolysiert Triglyceride an der Lipid-Wasser-Grenze. Eine Kristallstruktur beschreibt das humane Enzym; Untersuchungen von Darminhalt bei Erkrankten und Kontrollen verbinden Lipase und Gallensalze mit der Mizellenbildung.',
  ['P16233'], [], pubmed(2106079));
micellarLipids.sources.unshift(pubmed(964035));
const chylomicronExport = step('chylomikronen', 'Chylomikronen in die Lymphe abgeben', 'Dünndarmwand',
  'Langkettige Lipidprodukte werden in Enterozyten wieder verestert und überwiegend über die Lymphe abtransportiert. Die einzelnen Lymphkapillaren der Zotten sind nicht markiert.',
  'Chylomikronen gelangen aus dem Epithel in die zentralen Lymphgefäße der Zotten.',
  'Enterozyten beladen ApoB48-haltige Partikel mit neu aufgebauten Triglyceriden.',
  'CL:0019033',
  'ApoB48 entsteht aus dem APOB-Transkript und bildet das Gerüst intestinaler Lipoproteine. Humane Tracerstudien unterscheiden ApoB48-haltige Partikel von hepatisch abgegebenen ApoB100-Partikeln.',
  ['P04114'], [], pubmed(31846520));
const peptideUptake = step('peptide', 'Peptide spalten und aufnehmen', 'Dünndarmwand',
  'Die Spaltprodukte der Eiweißverdauung gelangen über das Dünndarmepithel in den Organismus.',
  'Bürstensaumpeptidasen verkürzen verbleibende Peptide bis zu kurzen Peptiden und freien Aminosäuren.',
  'Enterozyten nehmen Di- und Tripeptide auf. Intrazelluläre Peptidasen setzen weitere Aminosäuren frei.',
  'CL:0019033',
  'Aminopeptidase N (ANPEP) spaltet Peptide am Bürstensaum. PEPT1 (SLC15A1) nutzt den Protonengradienten für die Peptidaufnahme. Humane Biopsien und Transporterstrukturen ergänzen funktionelle Befunde aus Zellkulturen und Mausmodellen.',
  ['P15144', 'P46059'], [], pubmed(34730990));
peptideUptake.sources.unshift(pubmed(2869093), pubmed(31394017));
const gastricFeedback = step('rueckwirkung', 'Säuresekretion rückkoppeln', 'Magen und Zwölffingerdarm',
  'Mit zunehmender Ansäuerung des Antrums wird die weitere Gastrinfreisetzung gebremst. Duodenales Bicarbonat puffert den sauren Chymus.',
  'Die antrale Schleimhaut vermittelt lokale Rückkopplung zwischen säuresensitiven endokrinen Zellen und G-Zellen.',
  'D-Zellen geben Somatostatin ab. Es hemmt die Freisetzung von Gastrin und damit einen Teil des säurefördernden Signals.',
  'CL:0000173',
  'Somatostatin (SST) begrenzt die Gastrin- und Säureantwort. Beim Menschen führte experimentelle Ansäuerung zur Zunahme von Somatostatin und weniger Gastrin. Pankreassaftmessungen zeigen die zusätzliche Bicarbonatantwort auf Sekretin.',
  ['P61278'], [], pubmed(1971245));
gastricFeedback.sources.unshift(pubmed(64051), pubmed(549430));

eisenhaushalt1.targetIDs = ["TA2:2944:M", "female:node:499", "female:node:501", "female:node:503", "female:node:504"];
eisenhaushalt2.targetIDs = ["TA2:2944:M", "female:node:499", "female:node:501", "female:node:503", "female:node:504"];
eisenhaushalt4.targetIDs = ["org1:organ:spleen", "female:node:945", "female:node:946", "female:node:947", "female:node:948", "female:node:949", "TA2:3023:M", "female:node:528", "female:node:529"];
eisenhaushalt5.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
glucagonSensor.targetIDs = ["TA2:3114:M", "female:node:554", "female:node:555", "female:node:556", "female:node:557", "female:node:558"];
glucagonFeedback.targetIDs = ["TA2:3114:M", "female:node:554", "female:node:555", "female:node:556", "female:node:557", "female:node:558"];
glucagonReceptor.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
glucagonGlycogen.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
glucagonNewGlucose.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
fertilisationCapacitation.targetIDs = ["female:node:435", "female:node:443"];
fertilisationAcrosome.targetIDs = ["female:node:435", "female:node:443"];
fertilisationZona.targetIDs = ["female:node:435", "female:node:443"];
fertilisationFusion.targetIDs = ["female:node:435", "female:node:443"];
fertilisationBlock.targetIDs = ["female:node:435", "female:node:443"];
fertilisationCleavage.targetIDs = ["female:node:435", "female:node:443", "female:node:473", "female:node:474", "female:node:477", "female:node:478"];
fertilisationImplant.targetIDs = ["female:node:473", "female:node:474", "female:node:477", "female:node:478"];
fertilisationLuteal.targetIDs = ["female:node:469", "female:node:470"];
hepaticStorage.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
hepaticMobilization.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
gluconeogenesis.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
ureaCycle.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
bilirubinConjugation.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
hepaticLipoproteins.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
ketogenesis.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
henleDescending.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
henleAscending.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
henleUrea.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
henleVasaRecta.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
henleDistal.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
henleWater.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
renin.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
angiotensin.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
saltPotassium.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
reninFeedback.targetIDs = ["org1:organ:kidney-left", "org1:organ:kidney-right"];
aldosterone.targetIDs = ["TA2:3874:L", "TA2:3874:R"];
gastricSignal.targetIDs = ["org1:organ:stomach"];
gastricAcid.targetIDs = ["org1:organ:stomach"];
gastricFeedback.targetIDs = ["org1:organ:stomach", "TA2:2944:M", "female:node:499"];
pancreaticSignal.targetIDs = ["TA2:3114:M", "female:node:554", "TA2:2944:M", "female:node:499"];
pancreaticProteases.targetIDs = ["TA2:3114:M", "female:node:554", "TA2:2944:M", "female:node:499"];
micellarLipids.targetIDs = ["TA2:3081:M", "female:node:560", "org1:organ:small-intestine"];
chylomicronExport.targetIDs = ["org1:organ:small-intestine"];
peptideUptake.targetIDs = ["org1:organ:small-intestine"];
antigenPresentation.targetIDs = ["org1:organ:spleen", "female:node:945"];
helperActivation.targetIDs = ["org1:organ:spleen", "female:node:945"];
antibodyResponse.targetIDs = ["org1:organ:spleen", "female:node:945"];
cytotoxicResponse.targetIDs = ["org1:organ:spleen", "female:node:945"];
immuneFeedback.targetIDs = ["org1:organ:spleen", "female:node:945"];
baroStretch.targetIDs = ["gefaesse:12", "za-2ad830978b8c83ea", "female:node:835", "TA2:4367:detail:male", "TA2:4367:detail:female"];
baroSinus.targetIDs = ["org1:organ:heart", "female:node:678"];
baroVentricle.targetIDs = ["org1:organ:heart", "female:node:678"];
baroVessels.targetIDs = ["TA2:3900:detail:male", "TA2:3900:detail:female"];
phrenicDrive.targetIDs = ["kms2:muscle:2327:M", "org1:organ:lung-left", "org1:organ:lung-right", "female:node:855", "female:node:871"];
ventilationFeedback.targetIDs = ["org1:organ:lung-left", "org1:organ:lung-right", "female:node:855", "female:node:871"];
wachstumshormon2.targetIDs = ["TA2:3855:M"];
wachstumshormon5.targetIDs = ["TA2:3855:M"];
wachstumshormon3.targetIDs = ["TA2:3023:M", "female:node:528", "female:node:529"];
hunger_saettigung2.targetIDs = ["org1:organ:stomach"];
hunger_saettigung5.targetIDs = ["TA2:2944:M", "female:node:499", "female:node:501", "female:node:503", "female:node:504"];
vegetatives_nervensystem3.targetIDs = ["org1:organ:heart"];
vegetatives_nervensystem4.targetIDs = ["org1:organ:heart"];
vegetatives_nervensystem6.targetIDs = ["org1:organ:heart"];
vegetatives_nervensystem5.targetIDs = ["TA2:3874:L", "TA2:3874:R"];
auge_mittelohr1.targetIDs = ["geoorg-71175898a70b9e64", "geoorg-4339d36068e15606", "female:node:39", "female:node:66"];
auge_mittelohr3.targetIDs = ["geoorg-417115d34db70a17", "geoorg-908c59d5b3f87221", "female:node:45", "female:node:60"];
auge_mittelohr5.targetIDs = ["TA2:6964:detail:male", "TA2:6964:detail:female"];
proximal.targetIDs = ['org1:organ:kidney-left', 'female:node:723'];
collecting.targetIDs = ['org1:organ:kidney-left', 'female:node:581', 'female:node:569', 'female:node:565'];
depolarization.targetIDs = ['org1:organ:heart', 'female:node:677', 'female:node:679'];
repolarization.targetIDs = depolarization.targetIDs;
tension.targetIDs = depolarization.targetIDs;
relaxation.targetIDs = depolarization.targetIDs;
erythro.targetIDs = ['org1:organ:kidney-left', 'female:node:565'];
clearance.targetIDs = ['org1:organ:spleen', 'female:node:945'];
skin.targetIDs = ['geohaut:86dfc7b59ac02957', 'female:skin'];
uv.targetIDs = skin.targetIDs;
sweat.targetIDs = skin.targetIDs;
inflammation.targetIDs = skin.targetIDs;
proliferation.targetIDs = skin.targetIDs;
remodeling.targetIDs = skin.targetIDs;
bone.targetIDs = ['kms2:bone:femur-l:L', 'female:node:1028'];
formation.targetIDs = bone.targetIDs;
resorption.targetIDs = bone.targetIDs;
reversal.targetIDs = bone.targetIDs;
touch.targetIDs = ['nerven:medianus-l', 'za-6ac62e71c269551e'];
for (const phase of photoPhases) {
  phase.targetIDs = ['bodyparts3d:FMA58608:male', 'bodyparts3d:FMA58607:male', 'female:node:25', 'female:node:50'];
}

export const mechanisms = {
  'verdauung-fett-eiweiss': [gastricSignal, gastricAcid, pancreaticSignal, pancreaticProteases,
    micellarLipids, chylomicronExport, peptideUptake, gastricFeedback],
  leberstoffwechsel: [hepaticStorage, hepaticMobilization, gluconeogenesis, ureaCycle,
    bilirubinConjugation, hepaticLipoproteins, ketogenesis],
  'erworbene-immunantwort': [antigenPresentation, helperActivation, antibodyResponse, cytotoxicResponse,
    classicalComplement, terminalComplement, immuneFeedback],
  'henle-gegenstrom': [henleDescending, henleAscending, henleUrea, henleVasaRecta, henleDistal, henleWater],
  atemregelung: [centralChemoreception, peripheralChemoreception, breathingRhythm, phrenicDrive, ventilationFeedback],
  baroreflex: [baroStretch, baroNts, baroSinus, baroVentricle, baroVessels],
  "wachstumshormon": [wachstumshormon1, wachstumshormon2, wachstumshormon3, wachstumshormon4, wachstumshormon5],
  "hunger-saettigung": [hunger_saettigung1, hunger_saettigung2, hunger_saettigung3, hunger_saettigung4, hunger_saettigung5],
  "vegetatives-nervensystem": [vegetatives_nervensystem1, vegetatives_nervensystem2, vegetatives_nervensystem3, vegetatives_nervensystem4, vegetatives_nervensystem5, vegetatives_nervensystem6],
  "auge-mittelohr": [auge_mittelohr1, auge_mittelohr2, auge_mittelohr3, auge_mittelohr4, auge_mittelohr5, auge_mittelohr6],
  "eisenhaushalt": [eisenhaushalt1, eisenhaushalt2, eisenhaushalt3, eisenhaushalt4, eisenhaushalt5],
  glukagon: [glucagonSensor, glucagonReceptor, glucagonGlycogen, glucagonNewGlucose, glucagonFeedback],
  befruchtung: [fertilisationCapacitation, fertilisationAcrosome, fertilisationZona, fertilisationFusion,
    fertilisationBlock, fertilisationCleavage, fertilisationImplant, fertilisationLuteal],
  raas: [renin, angiotensin, aldosterone, saltPotassium, reninFeedback],
  heart: [filling, sinus, atrium, tension, ejection, relaxation],
  'heart-detail': [filling, atrium, tension, ejection, relaxation],
  breathing: [inspiration, expiration],
  atemmechanik: [inspiration, expiration, exchange],
  pulmonary: [pulmonaryExchange],
  circulation: [artery, hemoglobin],
  pulswelle: [pulse],
  gefaessfluss: [artery],
  'herzzeitvolumen': [ejection, filling],
  'ventrikulaerer-kalziumtransport': [tension, relaxation],
  'ventrikulaere-erregung': [depolarization, tension, repolarization],
  kidney: [
    {
      ...apply(ureter, 'nierenbecken', 'Nierenbecken und Übergang zum Harnleiter',
        'Harn sammelt sich im Nierenbecken. An seinem Übergang zum Harnleiter setzen sich Kontraktionswellen in Richtung Blase fort.',
        ['Nierenbecken']),
      structure: 'Nierenbecken und proximaler Harnleiter',
    },
    ureter, bladder,
  ],
  'glomerulaere-filtration': [glomerulus],
  'proximaler-glukosetransport': [proximal],
  'renale-glukosebilanz': [proximal],
  'sammelrohr-vasopressin': [collecting],
  wasserhaushalt: [collecting],
  miktion: [bladder],
  digestion: [passage, stomach, enterocyte, colon],
  darmmotilitaet: [passage],
  'verdauung-resorption': [stomach, enterocyte, colon],
  naehrstoffresorption: [enterocyte],
  'darmmikrobiom-fettsaeuren': [microbial],
  liver: [
    apply(bileStorage, 'fuellen', 'Speichern / Füllen', 'Bei geringer Gallenblasenmotorik sammelt sich Galle in der Blase.'),
    bileStorage, bileEjection,
    apply(bileStorage, 'nach-mahlzeit', 'Nach der Mahlzeit · entleert', 'Nach der Entleerung nimmt die Gallenblase wieder zufließende Galle auf.'),
  ],
  gallensekretion: [bileSecretion, bileStorage, bileEjection],
  lymph: [lymphEntry, lymphPump, lymphNode],
  lymphatisch: [lymphNode],
  sauerstoffbindung: [hemoglobin],
  'saeure-basen': [exchange, bicarbonate],
  zyklus: [menses, follicle, ovulation, luteal, lateLuteal],
  blutzuckerregelung: [insulin, glucoseUptake],
  hormone: [insulin],
  'hormone-examples': [adrenaline,
    {...insulin, matches:['Insulinfreisetzung', 'insulin']},
    {...collecting, matches:['Wasserrückgewinnung', 'adh']}],
  nerve: [neural],
  'nerve-examples': [neural],
  reflex: [
    apply(reflexSensory, 'reiz', 'Schlag auf die Kniescheibensehne', 'Der Schlag auf die Patellarsehne dehnt den Quadrizeps kurz.'),
    reflexSensory, reflexSpinal,
    apply(motor, 'efferent', 'Efferent: Rückenmark → N. femoralis → Muskel', 'Der Impuls läuft vom Rückenmark durch den N. femoralis zum Quadrizeps.'),
    apply(muscle, 'quadrizeps', 'M. quadriceps femoris zuckt', 'Der Quadrizeps zieht an der Patella und streckt kurz das Knie.'),
    apply(skeletalPhases[0], 'reflex-ruhe', 'Ruhe', 'Nach der Reflexantwort sinkt die aktive Spannung des Quadrizeps auf das Ausgangsniveau.'),
  ],
  'reflexe-motorik': nmjPhases,
  propriozeption: [reflexSensory, reflexSpinal, motor],
  skelettmuskelkontraktion: skeletalPhases,
  muskelmechanik: [muscle],
  'muskel-energie': [muscle, muscleRecovery],
  muskelfasertypen: [slowFiber, fastFiber],
  combined: [ejection, inspiration, collecting, passage],
  'blutgerinnung-fibrinolyse': [
    thrombInitiation,
    clotAmplification,
    thrombPropagation,
    fibrin,
    fibrinolysis,
  ],
  erythropoese: [erythro, clearance],
  immunantwort: [
    step('rollen', 'Fangen und Rollen', 'Postkapilläre Venole',
      'Ein Leukozyt wird aus dem Blutstrom abgefangen und rollt an der Wand entlang.',
      'Das aktivierte Endothel präsentiert Selektine auf der luminalen Seite.',
      'Neutrophile bilden und lösen kurzlebige Bindungen unter Scherbelastung.', 'CL:0000775',
      'P-Selektin bindet glykosyliertes PSGL-1 und vermittelt vorübergehende Zellkontakte.',
      ['P16109', 'Q14242'], ['venenwand', 'zelle-blutgefaess-endothelzelle']),
    step('integrine', 'Integrine aktivieren', 'Postkapilläre Venole',
      'Chemokine an der Venolenwand bereiten den Übergang vom Rollen zur festen Adhäsion vor.',
      'Das aktivierte Venolenendothel präsentiert lokale Chemokinsignale.',
      'Rollende neutrophile Granulozyten reagieren auf Chemokine mit der Aktivierung ihrer β₂-Integrine.', 'CL:0000775',
      'CXCL1 aktiviert CXCR2. Das Signal erhöht die Bindungsbereitschaft von LFA-1 und Mac-1.',
      ['P25025', 'P09341', 'P20701', 'P05107'], ['venenwand', 'zelle-blutgefaess-endothelzelle', 'physiopruef1-p25025'],
      pubmed(11600420)),
    immune, immuneExit,
  ],
  'haut-uv-vitamin-d': [uv],
  temperaturregelung: [warm, apply(sweat, 'waermeabgabe', 'Wärme abgeben',
    'Die Haut gibt über eine höhere Durchblutung und die Verdunstung von Schweiß Wärme ab.'), cold, vasoconstriction],
  'kalzium-phosphat': [parathyroid, calcitriol, fgf23, sodiumPhosphate, calcitonin],
  beruehrung: [touch],
  geburt: [birth],
  gehirn: corticalPhases,
  gleichgewicht: [vestibular],
  'hautbarriere-wundheilung': [apply(fibrin, 'haemostase', 'Hämostase',
    'Nach einer Hautverletzung verschließt ein Gerinnsel die eröffneten Gefäße.'), inflammation, proliferation, remodeling],
  hoeren: [
    apply(cochlea, 'hoch', 'Hoher Ton', 'Bei hohen Tönen liegt das Maximum der Wanderwelle nahe der Basis der Cochlea.'),
    apply(cochlea, 'tief', 'Tiefer Ton', 'Bei tiefen Tönen liegt das Maximum der Wanderwelle weiter in Richtung Cochleaspitze.'),
  ],
  knochenumbau: [
    apply(bone, 'aktivierung', 'Aktivierung', 'Der Umbau beginnt lokal an belasteten oder geschädigten Knochenabschnitten.'),
    resorption,
    reversal,
    formation,
  ],
  laktation: [milk],
  nebennierenachse: [...adrenalAxis, adrenal, adrenalFeedback],
  'riechen-schmecken': [smell, taste],
  schilddruesenachse: [...thyroidAxis, thyroid, thyroidFeedback],
  'schlaf-wach-regulation': [sleep],
  schmerzleitung: [pain],
  sehen: photoPhases,
  spermatogenese: [germ],
  'gelenkmechanik-knie': [cartilage],
  knochenfestigkeit: [bone],
  'hautbarriere-wasserverlust': [skin],
  'haut-thermoregulation': [sweat],
  'haut-mechanorezeptoren': [touch],
};

// Materialzuordnung je Ablauf und Schritt. null lässt die bestehende Zuordnung stehen.
mechanisms['hautbarriere-wundheilung'][0].targetIDs = skin.targetIDs;

const praeparate = [
  ["heart","sinus","histologie-sinusknoten-he","histologie-sinusknoten-he"],
  ["circulation","arteriell","histologie-arterienwand-elastin",null],
  ["pulswelle","druckwelle","histologie-arterienwand-elastin",null],
  ["gefaessfluss","arteriell","histologie-arterienwand-elastin",null],
  ["temperaturregelung","kaelte-kern","histologie-arterienwand-elastin",null],
  ["circulation","o2-bindung","blutausstrich-histologie",null],
  ["sauerstoffbindung","o2-bindung","blutausstrich-histologie",null],
  ["kidney","harnleiter","ureter-praeparat","physiomol2-ureter-muskularis"],
  ["proximaler-glukosetransport","rueckresorption","zelle-proximaler-tubulus-pas",null],
  ["renale-glukosebilanz","rueckresorption","zelle-proximaler-tubulus-pas",null],
  ["saeure-basen","rueckresorption","zelle-proximaler-tubulus-pas",null],
  ["digestion","peristaltik","histologie-oesophagus-wand",null],
  ["darmmotilitaet","peristaltik","histologie-oesophagus-wand",null],
  ["combined","peristaltik","histologie-oesophagus-wand",null],
  ["lymph","lymphknoten","histologie-lymphknoten-normal",null],
  ["lymphatisch","lymphknoten","histologie-lymphknoten-normal",null],
  ["zyklus","follikelreifung",null,"histologie-ovarialfollikel-antral-he"],
  ["blutzuckerregelung","insulin","histologie-insel-he",null],
  ["hormone","insulin","histologie-insel-he",null],
  ["hormone-examples","insulin","histologie-insel-he",null],
  ["blutzuckerregelung","aufnahme-glukose","histologie-skelettmuskel",null],
  ["nerve","leitung","histologie-nervenbuendel",null],
  ["nerve-examples","leitung","histologie-nervenbuendel",null],
  ["blutgerinnung-fibrinolyse","propagation","histologie-thrombus-gewebe","blutausstrich-thrombozyten"],
  ["blutgerinnung-fibrinolyse","fibrin","histologie-thrombus-gewebe","blutausstrich-thrombozyten"],
  ["hautbarriere-wundheilung","haemostase","histologie-thrombus-gewebe","blutausstrich-thrombozyten"],
  ["erythropoese","erythropoese","histologie-knochenmark-haematopoese","histologie-retikulozyten-supravital"],
  ["immunantwort","rollen","histologie-venole-klappe",null],
  ["immunantwort","integrine","histologie-venole-klappe",null],
  ["immunantwort","feste-adhaesion","histologie-venole-klappe",null],
  ["immunantwort","diapedese","histologie-venole-klappe",null],
  ["temperaturregelung","waermesignal","histologie-haut",null],
  ["temperaturregelung","kaeltesignal","histologie-haut",null],
  ["temperaturregelung","waermeabgabe","histologie-ekkrine-schweissdruese",null],
  ["haut-thermoregulation","schwitzen","histologie-ekkrine-schweissdruese",null],
  ["kalzium-phosphat","parathormon","histologie-nebenschilddruese",null],
  ["hautbarriere-wundheilung","entzuendung","histologie-venole-klappe",null],
  ["hautbarriere-wundheilung","remodellierung","",null],
  ["hoeren","hoch","histologie-corti",null],
  ["hoeren","tief","histologie-corti",null],
  ["knochenumbau","aktivierung","histologie-kompakta",null],
  ["knochenfestigkeit","last","histologie-kompakta",null],
  ["laktation","synthese",null,"mammary-lactating-mark"],
  ["nebennierenachse","cortisol","histologie-nebenniere-rindenzonen",null],
  ["riechen-schmecken","geruch",null,"histologie-riechschleimhaut-human-he-detail"],
  ["schilddruesenachse","tr-feedback","histologie-adenohypophyse-pars-distalis",null],
  ["schlaf-wach-regulation","melatonin","histologie-zirbeldruese-pinealozyten",null],
  ["blutgerinnung-fibrinolyse","amplifikation","histologie-thrombus-gewebe",null],
  ["nebennierenachse","gr-feedback","histologie-adenohypophyse-pars-distalis",null],
  ["liver","entleeren",null,"gallenblase-schleimhaut-mark"],
  ["gallensekretion","entleeren",null,"gallenblase-schleimhaut-mark"],
  ["lymph","aufnahme","physiomol2-lymphkapillare",null],
  ["lymph","transport","physiomol2-lymphsammler",null],
  ["zyklus", "menstruation", null, "histologie-endometrium-proliferativ"],
  ["reflex", "reiz", null, "histologie-spinalganglion-thorakal"],
  ["reflex", "afferent", null, "histologie-spinalganglion-thorakal"],
  ["propriozeption", "afferent", null, "histologie-spinalganglion-thorakal"],
  ["temperaturregelung", "waermesignal", null, "histologie-spinalganglion-thorakal"],
  ["temperaturregelung", "kaeltesignal", null, "histologie-spinalganglion-thorakal"],
  ["schmerzleitung", "nozizeption", null, "histologie-spinalganglion-thorakal"],
  ["hormone-examples", "adrenalin", "histologie-nebennierenmark-he", null],
];

for (const [mode, id, tissue, cell] of praeparate) {
  const {stages} = mechanisms[mode].find(step => step.id === id);
  if (tissue !== null) stages[1].material = tissue || undefined;
  if (cell !== null) stages[2].material = cell;
}

for (const entry of new Set(Object.values(mechanisms).flat())) {
  const cell = entry.stages[2];
  if (entry.stages[1].material === 'histologie-venole-klappe') {
    entry.stages[1].text += ' Das Vergleichspräparat zeigt die Wand einer Venole außerhalb des Entzündungsmodells.';
  }
  if (entry.stages[1].material === 'histologie-grosshirnrinde-neurone-maus') {
    entry.stages[1].text += ' Das Vergleichspräparat zeigt eine Großhirnrinde der Maus.';
  }
  if (cell.material === 'zelle-geschmacksknospe-maus') {
    cell.text += ' Das Vergleichspräparat zeigt eine Geschmacksknospe der Maus.';
  }
  if (cell.material === 'histologie-spinalganglion-thorakal') {
    cell.text += ' Das Vergleichspräparat zeigt sensible Ganglienneurone ohne Bestimmung des funktionellen Subtyps.';
  }
  if (cell.material === 'histologie-endometrium-proliferativ') {
    cell.text += ' Das Vergleichspräparat zeigt das Stroma in der Proliferationsphase.';
  }
}

// Struktur und Primärbeleg für die dargestellte Funktion.
const leitstrukturen = [
  ["heart","sinus","physiomol2-q9y3q4","Q9Y3Q4","HCN4","HCN4 trägt zum hyperpolarisationsaktivierten Schrittmacherstrom im Sinusknoten bei.",16407510],
  ["ventrikulaere-erregung","depolarisation","physiomol2-q14524","Q14524","NaV1.5","NaV1.5 vermittelt den schnellen Natriumeinstrom beim ventrikulären Aufstrich.",1309946],
  ["ventrikulaere-erregung","repolarisation","physiomol2-q12809","Q12809","hERG","hERG bildet die Kanalpore des schnellen verzögerten Kaliumstroms IKr.",7736582],
  ["kidney","nierenbecken","physiomol2-p35749","P35749","MYH11","Glattmuskuläres Myosin setzt die calciumabhängige Aktivierung in Kraft um.",22427244],
  ["kidney","harnleiter","physiomol2-p35749","P35749","MYH11","Glattmuskuläres Myosin setzt die calciumabhängige Aktivierung in Kraft um.",22427244],
  ["lymph","transport","physiomol2-q13936","Q13936","CaV1.2","CaV1.2 ist in menschlichen Lymphgefäßmyozyten nachweisbar. Nifedipin hemmt die Kontraktion isolierter Gefäße, im Humanversuch zeigte sich keine entsprechende Hemmung.",25172950],
  ["zyklus","menstruation","physiomol2-p03956","P03956","MMP-1","Nach Progesteronentzug spaltet MMP-1 fibrilläres Kollagen in der endometrialen Matrix.",8856511],
  ["reflex","umschaltung","physiomol2-p42261","P42261","GluA1","Der AMPA-Rezeptor leitet den postsynaptischen Kationenstrom bei glutamaterger Erregung.",1311100],
  ["propriozeption","umschaltung","physiomol2-p42261","P42261","GluA1","Der AMPA-Rezeptor leitet den postsynaptischen Kationenstrom bei glutamaterger Erregung.",1311100],
  ["reflexe-motorik","einstrom","physiomol2-o00555","O00555","CaV2.1","Ein Calciumstrom über CaV2.1 koppelt präsynaptische Depolarisation an die Transmitterfreisetzung.",14694040],
  ["reflexe-motorik","fusion","physiopruef1-q8n9i0","Q8N9I0","Synaptotagmin-2","Synaptotagmin-2 koppelt den Calciumreiz an die schnelle Freisetzung von Acetylcholin aus der motorischen Nervenendigung.",32776697],
  ["reflexe-motorik","rezeptor","physiomol2-p02708","P02708","nAChR-α1","Die α1-Untereinheit gehört zum nikotinischen Muskelrezeptor, der nach Acetylcholinbindung einen Kationenstrom auslöst.",21444659],
  ["reflexe-motorik","ende","physiomol2-p22303","P22303","Acetylcholinesterase","Acetylcholinesterase beendet das synaptische Signal durch Hydrolyse von Acetylcholin.",1732764],
  ["skelettmuskelkontraktion","ca","physiomol2-q13698","Q13698","CaV1.1","CaV1.1 ist der Spannungssensor, der die Calciumfreisetzung aus dem sarkoplasmatischen Retikulum auslöst.",28012042],
  ["blutgerinnung-fibrinolyse","initiation","physiomol2-p13726","P13726","Gewebefaktor","Der membranständige Gewebefaktor bindet Faktor VIIa und fördert die Aktivierung von Faktor X.",2302175],
  ["blutgerinnung-fibrinolyse","propagation","physiomol2-p00734","P00734","Prothrombin","Faktor Xa und sein Cofaktor Va wandeln Prothrombin in Thrombin um.",23940050],
  ["blutgerinnung-fibrinolyse","fibrin","physiomol2-p02671","P02671","Fibrinogen α","Thrombin spaltet Fibrinopeptid A von der Fibrinogen-α-Kette ab und ermöglicht damit die Fibrinpolymerisation.",27933517],
  ["hautbarriere-wundheilung","haemostase","physiomol2-p02671","P02671","Fibrinogen α","Thrombin spaltet Fibrinopeptid A von der Fibrinogen-α-Kette ab und ermöglicht damit die Fibrinpolymerisation.",27933517],
  ["immunantwort","rollen","physiomol2-p16109","P16109","P-Selektin","P-Selektin bindet PSGL-1. In Flussversuchen mit menschlichen Neutrophilen hemmte die Blockade von PSGL-1 das Rollen auf P-Selektin.",7532174],
  ["immunantwort","feste-adhaesion","physiomol2-p05362","P05362","ICAM-1","Endotheliales ICAM-1 bindet aktiviertes LFA-1 und stabilisiert die Adhäsion.",3315233],
  ["schmerzleitung","nozizeption","physiomol2-q8ner1","Q8NER1","TRPV1","Bei potenziell schädigender Hitze vermittelt TRPV1 einen erregenden Kationenstrom in Nozizeptoren.",36454632],
  ["temperaturregelung","kaeltesignal","physiomol2-q7z2w7","Q7Z2W7","TRPM8","Kühlung öffnet TRPM8 und depolarisiert die sensorische Endigung.",15306801],
  ["gehirn","ruhepotential","physiomol2-p05023","P05023","Na⁺/K⁺-ATPase α1","Die Na⁺/K⁺-ATPase erhält den Natrium- und Kaliumgradienten, auf dem die elektrische Erregbarkeit beruht.",30388404],
  ["gehirn","erregbarkeit","physiomol2-q9uqd0","Q9UQD0","NaV1.6","Nach Erholung von der Inaktivierung steht NaV1.6 wieder für den Natriumeinstrom beim nächsten Impuls zur Verfügung.",36696443],
  ["gehirn","schwelle","physiomol2-q9uqd0","Q9UQD0","NaV1.6","NaV1.6 vermittelt axonalen Natriumeinstrom und seine Inaktivierung begrenzt die sofortige Wiedererregbarkeit.",36696443],
  ["gehirn","depolarisation","physiomol2-q9uqd0","Q9UQD0","NaV1.6","NaV1.6 vermittelt axonalen Natriumeinstrom und seine Inaktivierung begrenzt die sofortige Wiedererregbarkeit.",36696443],
  ["gehirn","refraktaer","physiomol2-q9uqd0","Q9UQD0","NaV1.6","NaV1.6 vermittelt axonalen Natriumeinstrom und seine Inaktivierung begrenzt die sofortige Wiedererregbarkeit.",36696443],
  ["gehirn","repolarisation","physiomol2-q14721","Q14721","Kv2.1","Kv2.1 trägt zum verzögert aktivierten Kaliumausstrom bei.",25164438],
  ["knochenumbau","resorption","physiomol2-p43235","P43235","Cathepsin K","Osteoklastisches Cathepsin K spaltet Typ-I-Kollagen in der Resorptionslakune.",10571690],
  ["nebennierenachse","gr-feedback","physiomol2-p04150","P04150","Glucocorticoidrezeptor","Cortisol aktiviert den Glucocorticoidrezeptor, der die POMC-Transkription in Corticotrophen hemmt.",2839542],
  ["schilddruesenachse","tr-feedback","physiomol2-p10828","P10828","THRβ","Der T3-bindende Schilddrüsenhormonrezeptor β trägt zur negativen Rückkopplung auf TSH bei.",2510172],
  ["sehen","hyperpolarisation","physiomol2-p29973","P29973","CNGA1","Im Stäbchen schließen bei cGMP-Abfall die CNGA1-haltigen Kanäle und die Zelle hyperpolarisiert.",34699778],
  ["darmmikrobiom-fettsaeuren", "fermentation", "physiomol2-g2syc0", "G2SYC0", "Bakterielle Butyryl-CoA:Acetat-CoA-Transferase", "Die bakterielle CoA-Transferase des Darmkommensalen Roseburia hominis A2-183 trägt zur Bildung von Butyrat bei.", 16385128],
  ["hautbarriere-wundheilung", "entzuendung", "alphafold-q86vb7", "Q86VB7", "CD163", "CD163 vermittelt die Aufnahme von Hämoglobin-Haptoglobin und trägt in Makrophagen zur entzündungsauflösenden Antwort bei.", 14656926],
];

for (const [mode, id, material, accession, name, role, pmid] of leitstrukturen) {
  const entry = mechanisms[mode].find(step => step.id === id);
  const stage = entry.stages[3];
  stage.material = material;
  stage.ids = [...new Set([accession, ...stage.ids])];
  stage.text = role + ' Struktur: ' + name + ' (' + accession + ').';
  entry.sources = [...new Set([pubmed(pmid), uniprot(accession), ...entry.sources])];
}

// Beschriftete Funktionsschemata für die Stationen ohne passendes Präparat.
const diagrams = [
  [pulse, 4, ['Dehnung der Media', 'Elastinlamellen speichern Energie', 'Elastische Rückstellung']],
  [muscleRecovery, 4, ['Kreatin + ATP', 'Muskel-Kreatinkinase (CKM)', 'Kreatinphosphat + ADP']],
  [slowFiber, 4, ['ATP-Umsatz', 'Langsames Myosin (MYH7) am Aktin', 'Kraftentwicklung der Typ-I-Faser']],
  [fastFiber, 4, ['ATP-Umsatz', 'Schnelles Myosin (MYH2) am Aktin', 'Kraftentwicklung der Typ-IIa-Faser']],
  [fibrinolysis, 4, ['Fibringebundener t-PA + Plasminogen', 'Plasmin', 'Spaltung von Fibrin']],
  [clearance, 4, ['Alterungsantigen aus Band 3', 'Bindung von Autoantikörpern', 'Erkennung des Erythrozyten']],
  [warm, 4, ['Milde Wärme im Mausmodell', 'TRPM2-abhängige Antwort', 'Sensible Afferenz']],
  [sweat, 3, ['Acetylcholin am Sekretknäuel', 'Calciumsignal in Sekretzellen', 'Abgabe von Primärschweiß']],
  [calcitriol, 4, ['25-Hydroxyvitamin D', '1α-Hydroxylase (CYP27B1)', 'Calcitriol']],
  [fgf23, 4, ['FGF23-Gabe im Mausversuch', 'Weniger NaPi-IIa im Nierengewebe', 'Geringere Phosphatrückresorption']],
  [sodiumPhosphate, 4, ['Parathormon im Rattenversuch', 'Endozytose von NaPi-IIa', 'Geringere Phosphatrückresorption']],
  [calcitonin, 4, ['Calcitonin', 'Calcitoninrezeptor am Osteoklasten', 'Hemmung der Knochenresorption']],
  [proliferation, 4, ['Frühe mesenchymale Zellen', 'COL3A1-Ketten', 'Typ-III-Kollagen in der frühen Wundmatrix']],
  [skin, 3, ['Differenzierender Keratinozyt', 'Profilaggrin wird verarbeitet', 'Filaggrin in der Verhornung']],
  [skin, 4, ['Funktionsverlustvarianten in FLG', 'Filaggrinmangel', 'Ichthyosis vulgaris']],
];
for (const [entry, level, labels] of diagrams) {
  Object.assign(entry.stages[level - 1], { material: `schema-${entry.id}-${level}`, diagram: labels });
}

// Ergänzende Strukturmodelle je Ablauf und Schritt. Bestehende Primäransichten
// bleiben an erster Stelle, auch wenn zu demselben Schritt weitere Proteine gehören.
const molekuelmodelle = {
  'verdauung-fett-eiweiss': {
    'protonenpumpe': ['alphafold-p20648'],
    'trypsin': ['alphafold-p07477'],
  },
  'leberstoffwechsel': {
    'glykogenaufbau': ['alphafold-p54840'],
  },
  'henle-gegenstrom': {
    'abstieg': ['alphafold-p29972'],
  },
  'atemregelung': {
    'zwerchfell': ['physiomol2-p02708'],
  },
  'baroreflex': {
    'dehnung': ['alphafold-q9h5i5-physio'],
  },
  'wachstumshormon': {
    'hypophyse': ['alphafold-p01241'],
    'rueckwirkung': ['alphafold-p01241'],
  },
  'hunger-saettigung': {
    'darm-vagus': ['alphafold-p32238-physio'],
  },
  'vegetatives-nervensystem': {
    'eingang': ['alphafold-q9h5i5-physio'],
  },
  'auge-mittelohr': {
    'akkommodation': ['alphafold-p20309'],
    'pupille': ['alphafold-p20309'],
    'schallleitung': ['alphafold-p02458'],
    'stapedius': ['physiomol2-p02708'],
  },
  'glukagon': {
    'rueckwirkung': ['alphafold-p01308'],
  },
  'herzzeitvolumen': {
    'fuellung': ['alphafold-p16615-physio'],
  },
  'ventrikulaerer-kalziumtransport': {
    'anspannung': ['physiomol2-q13936'],
    'entspannung': ['alphafold-p45379'],
  },
  'ventrikulaere-erregung': {
    'anspannung': ['physiomol2-q13936'],
  },
  'proximaler-glukosetransport': {
    'rueckresorption': ['physiomol2-p05023', 'alphafold-p29972'],
  },
  'renale-glukosebilanz': {
    'rueckresorption': ['physiomol2-p05023', 'alphafold-p29972'],
  },
  'sammelrohr-vasopressin': {
    'wasser': ['alphafold-p01185'],
  },
  'wasserhaushalt': {
    'wasser': ['alphafold-p01185'],
  },
  'miktion': {
    'harnblase': ['alphafold-p20309'],
  },
  'darmmotilitaet': {
    'peristaltik': ['alphafold-p35749'],
  },
  'verdauung-resorption': {
    'dickdarm': ['alphafold-p48764'],
  },
  'reflexe-motorik': {
    'impuls': ['physiomol2-p02708'],
  },
  'propriozeption': {
    'motorisch': ['physiomol2-p02708'],
  },
  'blutgerinnung-fibrinolyse': {
    'amplifikation': ['physiomol2-p00734'],
    'fibrin': ['physiomol2-p00734'],
  },
  'gehirn': {
    'repolarisation': ['physiomol2-q9uqd0'],
  },
  'hautbarriere-wundheilung': {
    'haemostase': ['physiomol2-p00734'],
  },
  'knochenumbau': {
    'resorption': ['alphafold-p02452'],
  },
  'sehen': {
    'dunkelstrom': ['physiomol2-p29973'],
    'photon': ['physiomol2-p29973'],
  },
  'gelenkmechanik-knie': {
    'lastverteilung': ['alphafold-p16112'],
  },
};
for (const [mode, steps] of Object.entries(molekuelmodelle)) {
  mechanisms[mode] = mechanisms[mode].map(entry => {
    const models = steps[entry.id];
    if (!models) return entry;
    const [organ, tissue, cell, molecule] = entry.stages;
    const [material, ...materials] = molecule.material ? [molecule.material, ...models] : models;
    return { ...entry, stages: [organ, tissue, cell, { ...molecule, material, materials }] };
  });
}

// DHT247MOLLADEN1 · ergänzende Molekülmodelle.
const newMolecularImages = {
  "auge-mittelohr": {
    "haarzelle": [
      [
        "alphafold-q8tdi8"
      ],
      []
    ]
  },
  "pulswelle": {
    "druckwelle": [
      [
        "alphafold-p15502"
      ],
      []
    ]
  },
  "gleichgewicht": {
    "gleichgewicht": [
      [
        "alphafold-q8tdi8"
      ],
      []
    ]
  },
  "hoeren": {
    "hoch": [
      [
        "alphafold-q8tdi8",
        "alphafold-p58743",
        "alphafold-p63261",
        "alphafold-q9h251",
        "alphafold-q96qu1"
      ],
      [
        "P58743",
        "P63261",
        "Q9H251",
        "Q96QU1"
      ]
    ],
    "tief": [
      [
        "alphafold-q8tdi8",
        "alphafold-p58743",
        "alphafold-p63261",
        "alphafold-q9h251",
        "alphafold-q96qu1"
      ],
      [
        "P58743",
        "P63261",
        "Q9H251",
        "Q96QU1"
      ]
    ]
  }
};
for (const [mode, steps] of Object.entries(newMolecularImages)) {
  mechanisms[mode] = mechanisms[mode].map(entry => {
    const addition = steps[entry.id];
    if (!addition) return entry;
    const [keys, addedIDs] = addition;
    const [organ, tissue, cell, molecule] = entry.stages;
    const [material, ...materials] = [...new Set(
      [molecule.material, ...(molecule.materials ?? []), ...keys].filter(Boolean))];
    const ids = [...new Set([...(molecule.ids ?? []), ...addedIDs])];
    const sources = [...new Set([...entry.sources, ...addedIDs.map(uniprot),
      ...(addedIDs.includes('P63261') ? [pubmed(19497859)] : [])])];
    return { ...entry, sources, stages: [organ, tissue, cell, { ...molecule, ids, material, materials }] };
  });
}
// Ende der ergänzenden Molekülmodelle.

export const physiologyMedia = {
  'heart-detail': {
    clip: 'herzzyklus',
    title: 'Herzzyklus',
    image: 'herz-kurze-achse',
  },
  'glomerulaere-filtration': {
    clip: 'glomerulaere-filtration',
    title: 'Glomeruläre Filtration',
  },
  darmmotilitaet: {
    clip: 'duenndarm-peristaltik',
    title: 'Peristaltik im Dünndarm',
  },
  atemmechanik: {
    clip: 'atemmechanik',
    title: 'Atemmechanik',
    note: 'Hub überzeichnet, Herz ausgeblendet',
  },
};

export const physiologyMediaViews = {
  'heart-detail': [
    {
      image: 'herz-vierkammerblick',
      title: 'Schnitt: apikaler Vierkammerblick',
      caption: 'Mit der Herzspitze oben liegen die rechte Kammer links und die dickwandige linke Kammer rechts im Bild, jeweils über ihrem Vorhof und in der Systole durch die geschlossene Trikuspidal- beziehungsweise Mitralklappe davon getrennt.',
    },
    {
      image: 'herz-klappenebene',
      title: 'Aufsicht: Klappenebene',
      caption: 'In der Diastole sind die Pulmonalklappe oben und die Aortenklappe in der Mitte geschlossen, während die Mitralklappe links und die Trikuspidalklappe rechts einen Spalt offen stehen.',
    },
    {
      clip: 'herz-kurze-achse-klappenspiel',
      title: 'Klappenspiel in der kurzen Achse',
      caption: 'In der Systole öffnen die mittige Aortenklappe und die Pulmonalklappe rechts oben, während die Trikuspidalklappe links schließt, und in der Diastole kehren sich diese Klappenstellungen um.',
      note: 'Die kurzen Phasen mit vier geschlossenen Klappen fehlen (isovolumetrische Anspannung und Entspannung).',
    },
  ],
  pulmonary: [
    {
      image: 'gasaustausch-lungenblaeschen',
      title: 'Schnitt: Blut-Luft-Schranke',
      caption: 'Unter dem Luftraum liegen Surfactantfilm, flache Typ-I-Pneumozyten und Kapillarendothel, links sitzt ein Typ-II-Pneumozyt und in der Kapillare wechseln die Erythrozyten von dunkel nach hellrot.',
      note: 'Die Blut-Luft-Schranke ist überzeichnet, die Anzahl der Punkte ist sinnbildlich (hellblau: Sauerstoff, bernsteinfarben: Kohlendioxid).',
    },
    {
      clip: 'gasaustausch-ablauf',
      title: 'Gasaustausch am Lungenbläschen',
      caption: 'Die Erythrozyten strömen von links nach rechts und werden heller, während Sauerstoff (hellblau) aus dem Luftraum ins Blut und Kohlendioxid (bernsteinfarben) in Gegenrichtung wandert.',
      note: 'Die Blut-Luft-Schranke ist überzeichnet, Anzahl und Tempo der Punkte sind sinnbildlich.',
    },
  ],
};
