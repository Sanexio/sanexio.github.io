# Herzmuskelzelle

Ein Depolarisationsreiz wird über Ca²⁺-induzierte Ca²⁺-Freisetzung in Kontraktion übersetzt.

Das Herzmuskelfoto zeigt das kontraktile Gewebe. Der Herzzyklus ist der Organanker. Kalziumflüsse stammen aus isolierten Ratten-Ventrikelmyozyten.

## Kurvenmodell

Verstärkungskette: Sättigung einer normierten Triggerstufe x/(1+x), dann verstärkte SR-Freisetzung und Kooperativität der vereinfachten Filamentantwort. g ist ein Flussverhältnis am Referenzpunkt 0 mV und außerhalb dieses Punkts spannungsabhängig. Die Umsetzung des normierten Flusses in eine Aktivierungsgröße und der Hill-Exponent 2 sind Lehrsetzungen.

`(g * x / (1 + x)) ** 2 / (k ** 2 + (g * x / (1 + x)) ** 2)`

## Molekulare Schritte

- CaV1.2 liefert lokalen Trigger-Ca²⁺-Einstrom.
- Lokales Ca²⁺ öffnet RyR2.
- RyR2 verstärkt das Signal über Ca²⁺-Freisetzung aus dem SR.
- Ca²⁺-Bindung an Troponin C aktiviert die Myofilamente.
- SERCA2 transportiert cytosolisches Ca²⁺ ins SR zurück.

## Parameter

- `g` = 16 1, Bereich 16–16. Gerundete Flussverstärkung am gemessenen Referenzpunkt 0 mV. Abstract: Verhältnis maximaler SR-Freisetzungsfluss zu maximalem L-Typ-Einstrom etwa 16 bei 0 mV in isolierten Ratten-Ventrikelmyozyten. Abruf 2026-12-24 (UTC). [Wier et al. · Local control of excitation-contraction coupling in rat heart cells](https://pmc.ncbi.nlm.nih.gov/articles/PMC1160337/)
- `x` = 1 1, Bereich 0–4. Normierter Lehreingang. 1 ist der Halbwert der Triggerstufe. Abstract: Verhältnis maximaler SR-Freisetzungsfluss zu maximalem L-Typ-Einstrom etwa 16 bei 0 mV in isolierten Ratten-Ventrikelmyozyten. Abruf 2026-12-24 (UTC). [Wier et al. · Local control of excitation-contraction coupling in rat heart cells](https://pmc.ncbi.nlm.nih.gov/articles/PMC1160337/)
- `k` = 8 1, Bereich 8–8. Lehrhalbwert der nachgeschalteten Filamentantwort in normierten Freisetzungseinheiten. Abstract: Verhältnis maximaler SR-Freisetzungsfluss zu maximalem L-Typ-Einstrom etwa 16 bei 0 mV in isolierten Ratten-Ventrikelmyozyten. Abruf 2026-12-24 (UTC). [Wier et al. · Local control of excitation-contraction coupling in rat heart cells](https://pmc.ncbi.nlm.nih.gov/articles/PMC1160337/)
