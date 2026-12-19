# Widget-Abgleich mit VIS-2 / Widget review / Revue des widgets

## Deutsch

Prüfdatum: 19.12.2026. Studio-Arbeitsstand 0.1.312. Abgleich der tatsächlichen
UGSo-Adaptionen mit festgehaltenen Originalständen, nicht die Behauptung eines
unveränderten React-Ports. Die Originalentwicklung bleibt bei den verlinkten Autoren.

| Original und geprüfter Commit | Originalstand | Vergleich mit Studio |
| --- | --- | --- |
| [VIS-2](https://github.com/ioBroker/ioBroker.vis-2/tree/7a11a19b7104d42e1136e8553c458dba233ba25d) | Release v2.20.19; master 7a11a19b7104 | Basic 48 Typen, Geräte 22 Typen und eigene HA-Logik vorhanden. Neue Player-Optionen und Standard-Optik stehen im Original unter WORK IN PROGRESS; nicht als veröffentlicht ausgeben. |
| [Material Design von typhosj](https://github.com/typhosj/ioBroker.vis2-materialdesign/tree/b40dd70bc47b17c65d5bc3b9b4139e4513a01ec7) | 2.1.0; master b40dd70bc47b | Dies ist das Vorbild unseres externen Material-Design-Pakets 1.1.0 mit 49 Typen. Neue Tastatur-Details und Vorlagenauswahl sind abzugleichen; Vorlagen stehen upstream unter WORK IN PROGRESS. |
| [Inventwo](https://github.com/inventwo/ioBroker.vis-2-widgets-inventwo/tree/7b3ae20f9deb210c69d15854d3d4a57ceb5b42da) | 3.4.2; main 7b3ae20f9deb | Unser Interaktiv-Set hat elf Typen. Neu gegenüber dem früheren 1.10.0-Abgleich: Effects, Digital-/Flip-Uhr, Themen und animierte Rahmen. Input, Segment-Uhr und Tabellen-Zellbedingungen sind WORK IN PROGRESS. |
| [Gauges](https://github.com/ioBroker/ioBroker.vis-2-widgets-gauges/tree/ff1f718d3343330919ac3ae573e13665d62c1a95) | 3.0.3; ff1f718d3343 | Alle zehn Typen haben ein Studio-Gegenstück. Neue Originaldetails: Beschriftungs-/Einheitsfarben, mehrzeilige Radialbeschriftung und Skalenpräzision. Gezielter Variantenvergleich nötig; gleiche Typanzahl bedeutet keine vollständige Detailgleichheit. |
| [Technic von Sefina-DS](https://github.com/Sefina-DS/ioBroker.vis-2-widgets-technic/tree/fadd867f7235248613c9e4b5149181a276800d10) | 0.2.1; fadd867f7235 | Sieben Studio-Typen vorhanden. Offen: Textzeilen samt Präfix/Suffix und Großschreibung von ON/OFF. Zahlen-/Bool-Zeilen und HA-Recorder-Historie bleiben eigenständig. |
| [Energy](https://github.com/ioBroker/ioBroker.vis-2-widgets-energy/tree/cd8df19214d6d056f58a2755b644db24169dd51f) | 3.0.3; cd8df19214d6 | Acht Studio-Typen vorhanden, seit 0.1.308 native HA-Statistiken und getrennte Tarife. Kleine Verteilung, separate Einspeisung und Einheiten bleiben gezielte Regressionsthemen. |
| [Wetter und Heizung](https://github.com/rg-engineering/ioBroker.vis-2-widgets-weather-and-heating/tree/15c8c1b26dd66eb7a94f5567bb48a7214df1f1df) | 1.5.0; master 15c8c1b26dd6 | Acht Studio-Typen vorhanden. Room Selector ist im Original WORK IN PROGRESS und fehlt als eigener Studio-Typ. React-/MUI-Abhängigkeitswechsel werden nicht übernommen. |

Das separate [ioBroker Material-Set](https://github.com/ioBroker/ioBroker.vis-2-widgets-material/tree/1a169757a5f900c462f84f65456d1cd707757108)
(2.0.4) wurde zusätzlich gesichtet. Es ist **nicht** das Vorbild unseres Pakets
`ugso.materialdesign`; seine TV-Erweiterung ist daher kein versehentlich fehlendes
Update desselben Pakets. Solar, Printer, Calendar+ und Industrial haben andere
oder eigene Vorbilder und wurden beim lokalen Rauchtest mitgeprüft, nicht als
VIS-2-Adaptionen umetikettiert.

### Prüfung und Grenzen

Im lokalen Browser wurden 192 deklarierte Typen in 14 Sets mit sicheren
Standardwerten geöffnet: Basis 48, Geräte 22, Interaktiv 11, Spezial 4,
Datenfluss 3, Gauges 10, Calendar+ 1, Energy 8, Industrial 16, Printer 1,
Solar 4, Technic 7, Wetter/Heizung 8 und Material Design 49. Kein isolierter
Rendererfehler bei diesen Standardkonfigurationen. Ein Spezialtyp und die drei
Datenfluss-Typen werden in der Runtime absichtlich nicht gezeichnet.
Zwei künstlich defekte Widgets wurden getrennt von einem gesunden Nachbarn geprüft.

Dies ist ein Quell-/Changelog-Abgleich plus Studio-Rauchtest. Keine laufende
ioBroker-Installation, keine Pixelgleichheit, keine vollständige Prüfung aller
Optionen, Browser und physischen Geräte. Der gleiche Standardwert-Rauchtest wurde mit 0.1.312 auf .193 / HA 2026.12.2
erfolgreich wiederholt; Details im Release-Prüfbericht. Bestehende Projekte,
Paketversionen, IDs und Industrial-Gehäuse wurden für diesen Vergleich nicht migriert.

### Vorschläge nach Punkt 14

1. Technic-Textzeilen mit Präfix/Suffix und einheitlicher ON/OFF-Auswertung.
2. Material-Design-Tastatur und Textziel-Schreibwerte mit dem Original 2.1.0 vergleichen; Ziffernfolgen in Texthelfern als Text erhalten.
3. Optionale Material-Vorlagen mit Vorschau und Schutz bestehender Werte; upstream derzeit Entwicklung, nicht Release.
4. HA-Mediaplayer um Shuffle/Repeat, Album und optionale Größen ergänzen; Stopp ist im Geräte-Set bereits vorhanden. Neue Original-Playerfelder sind noch Entwicklung.
5. Wetter-/Heizungs-Raumauswahl mit HA-Bereichen statt ioBroker-Adapterobjekten entwerfen; Original noch Entwicklung.
6. Gezielte Variantenprüfung für kleine Gauge-/Energy-Flächen und separate Einspeisequellen, mit simulierten Zuständen und ohne Geräteschaltung.
7. Interaktiv mit Inventwo 3.4.2 ergänzend vergleichen: Effects und Themen, digitale/Flip-Uhr, animierte Rahmen und sichere Rücksetzung auf den vorherigen Wert. Input, Segment-Uhr und Tabellen-Zellbedingungen als Entwicklungsvorschläge getrennt führen.
8. Gauge-Beschriftungen, Einheitsfarben, Zeilenumbrüche und Skalenpräzision gegen 3.0.3 gezielt prüfen und optional ergänzen; vorhandene Projekte nicht umgestalten.

Diese Liste ist ein Befund, keine automatische Freigabe zur Übernahme aller
Änderungen. Punkt 14 wird im eigenen [Prüfbericht](runtime-health-0.1.312.md)
behandelt. Bestehende Darstellung und Einstellungen werden nicht durch neue
Original-Standardwerte überschrieben.

## English

Reviewed on 19 December 2026 against the pinned source commits above. The actual
Material Design reference is typhosj, not the separate ioBroker Material set.
192 types across 14 Studio sets loaded locally with safe defaults; this is a
smoke test and source/changelog comparison, not visual parity or exhaustive
hardware/option testing. Original releases and WORK IN PROGRESS are distinguished.
Inventwo 3.4.2 and Gauges 3.0.3 were also pinned: effects/themes and digital clocks,
plus label/unit colours and scale precision merit follow-up. Input/segment-clock
and table cell conditions remain upstream development items.
Findings: Technic text rows and uppercase Boolean values, Material keyboard/text
targets and optional presets, player shuffle/repeat/album, weather room selector,
and focused small-gauge/feed-in regressions. Presets, player changes and room
selector are upstream development items. No existing package/project is migrated
by this review. The same smoke test passed live on .193 / HA 2026.12.2 with original data preserved.

## Français

Comparaison du 19 décembre 2026 avec les commits figés ci-dessus. La référence
Material Design est typhosj, distincte de l’ensemble Material d’ioBroker.
192 types de 14 ensembles Studio ont été chargés localement avec des valeurs
sûres. Il s’agit d’un test de chargement et d’une comparaison du code/journal,
pas d’une équivalence visuelle ni d’un test exhaustif des appareils/options.
Inventwo 3.4.2 et Gauges 3.0.3 sont aussi figés : effets/thèmes, horloges
numériques, couleurs des libellés/unités et précision des échelles à comparer.
Input, horloge à segments et conditions des cellules restent en développement.
Pistes : lignes texte Technic, booléens majuscules, clavier/cibles texte et
modèles Material, lecteur shuffle/repeat/album, sélection de pièce et petites
jauges/injection. Modèles, lecteur et sélection de pièce sont encore en
développement upstream. Aucun projet ou paquet existant n’est migré par cette
revue ; même test réussi sur .193 / HA 2026.12.2, données initiales conservées.
