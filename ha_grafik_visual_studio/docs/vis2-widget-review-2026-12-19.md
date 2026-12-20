# Widget-Abgleich mit VIS-2 / Widget review / Revue des widgets

## Sieben Paketstände im Katalog abgeglichen — Pi .179

[Paketversionen, additive Prüfung, 94 Widgets auf 15 Seiten und Testgrenzen DE/EN/FR](package-catalog-sync-2026-12-20.md). Die sieben neueren Originalpakete sind im Katalog veröffentlicht und auf .179 geprüft. Studio bleibt bei 0.1.322; Wetter und Heizung bei 1.7.1. Keine Geräte geschaltet; Originalprojekt und Optionen erhalten.

## Abschluss Punkt 15 — 0.1.321

Die französische Studio-Oberfläche ist vollständig ergänzt und mit automatischer DE/EN/FR-Erkennung, Sprachwechseln, Originaldaten und auf .193 geprüft. Alte Beschriftungen präzisiert. Damit sind die bisherigen Punkte 1–15 und die ausgewählten Widgetpack-Erweiterungen abgeschlossen. Externe Pakete/Anbietertexte brauchen eigene Übersetzungen. Historische Befunde unten bleiben als Verlauf erhalten.

[Bedienung, Grenzen und Prüfstand DE/EN/FR](french-ui-0.1.321.md).


## Tabellen-Zellbedingungen 0.1.320 / Cell conditions / Conditions des cellules

Aktueller Abgleich vom 20.12.2026: Inventwo main weiterhin 7b3ae20f9deb210c69d15854d3d4a57ceb5b42da, Release v3.4.2. Geprüft: docs/en/widgets/table-widget.md und src-widgets/src/InventwoWidgetTable.tsx. Alle passenden Zellregeln, spätere Eigenschaften vor früheren, Zellfarben vor Zeilenfarben; eigenständige HA-Implementierung mit Roh-/Formelwerten und sicheren Schwellen bei unknown/unavailable. Kein vollständiger vis-1-Import zugesagt.

[Bedienung, Grenzen und lokale/native Testergebnisse DE/EN/FR](table-cells-0.1.320.md). Die bisher vorgeschlagenen Widgetpack-Erweiterungen sind damit abgeschlossen. Vollständige FR-Studio-Oberfläche bleibt ein separates offenes Vorhaben. Die folgenden älteren Befunde sind historische Stände.


## Input und Segment-Uhr: erneuter Vergleich 20.12.2026

[Umsetzung, Grenzen und Prüfstand DE/EN/FR](input-segment-0.1.319.md). Input und Segment-Uhr sind mit 0.1.319 umgesetzt. Tabellen-Zellbedingungen bleiben offen. Die folgenden älteren Befunde sind historische Vergleichsstände.

Referenz: [Inventwo](https://github.com/inventwo/ioBroker.vis-2-widgets-inventwo/tree/7b3ae20f9deb210c69d15854d3d4a57ceb5b42da), Release v3.4.2. Geprüft: docs/en/widgets/input-widget.md, docs/en/widgets/universal/content-types.md, src-widgets/src/InventwoWidgetInput.tsx und InventwoWidgetUniversal.tsx. Neue Input-/Segment-Funktionen upstream WORK IN PROGRESS. Eigenständige HA-Implementierung, kein kopierter Widget-Code.


## HA-Bereiche 0.1.318 / HA areas / Zones HA

**DE:** Wetter-/Heizungs-Raumauswahl anhand von HA-Bereichen. Siehe / See / Voir [DE/EN/FR](ha-areas-0.1.318.md).

**EN:** Weather/heating selection by HA area. 535 Node/220 Python; Chrome DE/EN/FR; .193 / HA 2026.12.2. Read-only catalog, explicit entity selection; no automatic runtime reassignment. Original project/options preserved; no device switching.

**FR:** Sélection météo/chauffage par zone HA. Siehe / See / Voir [DE/EN/FR](ha-areas-0.1.318.md).


## Mediaplayer-Nachtrag 0.1.317 / Update / Actualisation

**DE:** Original am 20.12.2026 erneut geprüft: master 06b5e8d1e83aa182386fe8eae8011b7a1efe90c0, Release weiterhin v2.20.19. README und `packages/iobroker.vis-2/src-vis/src/Vis/Widgets/Standard/devices/mediaDevice.tsx`: Player-Änderungen #757 weiterhin WORK IN PROGRESS. Eigene HA-Umsetzung mit zunächst ausgeschalteten Gruppen für Shuffle/Repeat, Titel/Interpret/Album und Größen. HA-native Boolean-/Enum-Befehle, serverseitig erneute Fähigkeitsprüfung; keine automatische Migration oder übernommener VIS-2-Code. 531 Node-/220 Python-Tests und separater Chrome-Test erfolgreich. Live auf .193 / HA 2026.12.2 mit zehn eigenen Widgets und vier temporären Mediaplayer-Zuständen geprüft: Speichern/Neuladen, optionale Größen, unveränderte Altansicht, Grundriss-Popup sowie automatische Attributaktualisierung und Ausfall/Wiederverbindung erfolgreich. Alle Testwidgets nur lesend; ungültige Befehle serverseitig abgewiesen. Originalprojekt bytegenau, Optionen und Paketbestand erhalten; eigener Projekt-/Versionsverlauf exportiert und Testobjekte bereinigt. Keine Geräteschaltungen, kein Core-Neustart; .197 unverändert.

**EN:** Original rechecked on 20 December 2026: master 06b5e8d1e83aa182386fe8eae8011b7a1efe90c0, latest release still v2.20.19. README and mediaDevice.tsx keep player changes #757 under WORK IN PROGRESS. Original HA implementation with opt-in shuffle/repeat, title/artist/album and sizes. Native typed commands and server capability checks; no migration or copied VIS-2 code. 531 Node/220 Python tests plus separate Chrome test passed. Tested live on .193 / HA 2026.12.2 with ten own widgets and four temporary media-player states: save/reload, optional sizes, unchanged legacy appearance, floor-plan popup, automatic attribute updates and loss/recovery passed. All test widgets read-only; invalid commands rejected by the server. Original project bytes, options and package inventory retained; own project/version history exported and test objects cleaned up. No device switching or Core restart; .197 unchanged.

**FR :** Original revérifié le 20 décembre 2026 : master 06b5e8d1e83aa182386fe8eae8011b7a1efe90c0, dernière version toujours v2.20.19. README et mediaDevice.tsx : changements #757 toujours WORK IN PROGRESS. Réalisation HA originale avec groupes facultatifs aléatoire/répétition, titre/interprète/album et tailles. Commandes typées et capacités revérifiées par le serveur ; aucune migration ni copie du code VIS-2. 531 tests Node/220 Python et test Chrome séparé réussis. Testé sur .193 / HA 2026.12.2 avec dix widgets propres et quatre états multimédias temporaires : enregistrement/rechargement, tailles facultatives, ancienne présentation inchangée, fenêtre du plan, actualisation automatique des attributs et perte/reprise réussis. Widgets de test en lecture seule ; commandes invalides refusées par le serveur. Projet initial conservé octet par octet, options et paquets inchangés ; projet/historique exportés et tests nettoyés. Aucun appareil commandé ni redémarrage de Core ; .197 inchangé.

## Material-Nachtrag 0.1.316 / Update / Actualisation

**DE:** Original am 20.12.2026 erneut geprüft: typhosj/Scrounger weiterhin b40dd70bc47b17c65d5bc3b9b4139e4513a01ec7; Presets im README weiterhin WORK IN PROGRESS. Eigene begrenzte HA-Umsetzung mit drei Profilen, schematischer Vorschau, aktiven Gruppen, Bestätigung, einem Undo-Schritt und unveränderten Farben/Entitäten/Aktionen. 523 Node-/216 Python-Tests plus separater Chrome-Test erfolgreich. Live auf .193 / HA 2026.12.2 mit 58 eigenen Widgets erfolgreich; Originalprojekt bytegenau, Optionen und Pakete erhalten, eigene Testobjekte exportiert/bereinigt. Keine Geräteschaltungen. Das bestehende Material-Paket 1.1.0 wird nicht ersetzt.

**EN:** Original rechecked on 20 December 2026: same typhosj/Scrounger commit; README presets remain WORK IN PROGRESS. Original bounded HA implementation: three profiles, schematic preview, active groups, confirmation, one Undo step and preserved colours/entities/actions. 523 Node/216 Python tests plus separate Chrome test passed. Live .193 / HA 2026.12.2 test with 58 own widgets passed; original project bytes, options and packages retained, own test data exported/cleaned up. No device switching. Existing Material package 1.1.0 unchanged.

**FR :** Original revérifié le 20 décembre 2026 : même commit typhosj/Scrounger ; préréglages toujours WORK IN PROGRESS. Réalisation HA originale limitée : trois profils, aperçu schématique, groupes actifs, confirmation, un retour arrière, couleurs/entités/actions conservées. 523 tests Node/216 Python et test Chrome séparé réussis. Test .193 / HA 2026.12.2 avec 58 widgets propres réussi ; projet initial, options et paquets conservés, tests exportés/nettoyés. Aucun appareil commandé. Paquet Material 1.1.0 inchangé.

## Fortschreibung bis 0.1.315 / Update / Actualisation

**DE:** 0.1.313 erledigt Technic-Textzeilen, Material-Textwerte und optionale Gauge-Details. 0.1.314 ergänzt Interaktiv um acht Effekte, fünf Theme-Vorlagen, Digital-/Flip-Uhren und Rahmen (14 Interaktiv-Typen). Die Haltewert-Rücksetzung war bereits in 0.1.295 umgesetzt. 0.1.315: 72 lokale Gauge-/Energy-Größenfälle und Korrekturen für separate Einspeisung, unbekannte Exportquellen, Attribut-/Einheitenquellen und schmale Energy-Karten. Nach Bestätigung der Fehler in 0.1.314 sind Installation und Abschlusstest mit 39 eigenen Widgets in 0.1.315 auf .193 erfolgreich: Originalprojekte bytegenau, Optionen/Pakete erhalten und eigene Tests bereinigt. Bestandsprojekte, IDs und Statistiken werden nicht migriert.

**EN:** 0.1.313 completed Technic text rows, Material text writes and optional gauge details. 0.1.314 added bounded Interactive effects/themes, digital/flip clocks and borders (14 Interactive types); hold-value restoration already existed in 0.1.295. 0.1.315 covers 72 local size cases and fixes separate export, missing export, attribute/unit sources and narrow Energy cards. Issues confirmed on running 0.1.314 on .193; final 0.1.315 live testing passed with 39 own widgets, original bytes/options/packages preserved and own fixtures cleaned. Existing projects, IDs and statistics are not migrated.

**FR :** 0.1.313 complète textes Technic/Material et détails facultatifs des Gauges. 0.1.314 ajoute effets/thèmes bornés, horloges et bordures (14 types interactifs) ; retour à la valeur précédente déjà présent en 0.1.295. 0.1.315 : 72 cas locaux et corrections d’injection séparée/inconnue, sources attributs/unités et petites cartes Energy. Erreurs confirmées sur .193 en 0.1.314 ; test final 0.1.315 réussi avec 39 widgets propres, originaux/options/paquets conservés et tests nettoyés. Projets, identifiants et statistiques conservés.

Die folgenden Originalstände und der Rauchtest mit 192 Typen sind historische Befunde zu 0.1.312. Es wurde für diesen Nachtrag kein neuer Upstream-Releasevergleich und kein erneuter Volltest aller Typen behauptet. Mit den drei neuen Interaktiv-Typen umfasst der bekannte Bestand nun 195 Typen; die neue Variantenprüfung betrifft gezielt Gauges/Energy.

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

### Verbleibende Vorschläge aus dem Widgetpack-Vergleich

Wetter-/Heizungs-Raumauswahl anhand von HA-Bereichen ist mit 0.1.318 abgeschlossen.

Der letzte Vergleichspunkt ist mit 0.1.318 abgeschlossen. Material-Vorlagen sind mit 0.1.316 und Mediaplayer-Erweiterungen mit 0.1.317 lokal und auf .193 abgeschlossen. Vor einer Umsetzung den aktuellen Originalstand erneut prüfen. Input, Segment-Uhr und Tabellen-Zellbedingungen bleiben getrennte Entwicklungsideen. Die ursprünglichen Befunde zu Technic, Material-Texteingaben, Interaktiv und Gauge-Details sind durch 0.1.313/0.1.314 erledigt; die Variantenprüfung und Korrekturen sind in 0.1.315 lokal und auf .193 abgeschlossen. Kein Anspruch auf vollständige Original-/Pixelgleichheit.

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
