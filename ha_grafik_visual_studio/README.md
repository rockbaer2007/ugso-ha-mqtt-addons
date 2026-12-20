# HA Grafik Visual Studio

**Neu in 0.1.323:** Material-Anzeigen lesen ausdrücklich ausgewählte HA-Attribute korrekt und aktualisieren die Vorschau nach Attributänderungen. [DE/EN/FR und Prüfstand](docs/material-attributes-0.1.323.md).

**Neu in 0.1.322:** Widget- und Tool-Katalog verwenden die tatsächliche Version der laufenden App. Passende Pakete werden nicht mehr durch den alten Wert 0.1.260 gesperrt; Mindestversionen gelten weiterhin. [DE/EN/FR](docs/package-version-0.1.322.md).

**Neu in 0.1.321:** Vollständige französische Studio-Oberfläche, automatische DE/EN/FR-Erkennung und bereinigte Alttexte. Eigene Inhalte und technische Werte bleiben erhalten. [DE/EN/FR und Prüfstand](docs/french-ui-0.1.321.md).

**Neu in 0.1.320:** Tabellen-Zellbedingungen mit unabhängigen Text-/Hintergrundfarben, Prüf- und Zielspalte. [DE/EN/FR und Prüfstand](docs/table-cells-0.1.320.md).

**Neu in 0.1.319:** HA Input und Segment-Uhr im Interaktiv-Set. [DE/EN/FR und Prüfstand](docs/input-segment-0.1.319.md).

**Neu in 0.1.318:** Wetter-/Heizungsentitäten über HA-Bereiche auswählen, ohne bestehende Bindungen automatisch zu ändern. [DE/EN/FR und Prüfstand](docs/ha-areas-0.1.318.md).


**Neu in 0.1.317:** HA-Mediaplayer mit optionalem Shuffle/Repeat, Titel/Interpret/Album und eigenen Größen. [DE/EN/FR: Bedienung und Prüfstand](docs/media-player-0.1.317.md). Live auf .193 / HA 2026.12.2 mit zehn eigenen Widgets und vier temporären Mediaplayer-Zuständen geprüft: Speichern/Neuladen, optionale Größen, unveränderte Altansicht, Grundriss-Popup sowie automatische Attributaktualisierung und Ausfall/Wiederverbindung erfolgreich. Alle Testwidgets nur lesend; ungültige Befehle serverseitig abgewiesen. Originalprojekt bytegenau, Optionen und Paketbestand erhalten; eigener Projekt-/Versionsverlauf exportiert und Testobjekte bereinigt. Keine Geräteschaltungen, kein Core-Neustart; .197 unverändert.


**Neu in 0.1.316:** Material-Darstellungsvorlagen mit schematischer Vorschau, Bestätigung vorhandener Werte und einem Rückgängig-Schritt. [DE/EN/FR: Bedienung und Prüfstand](docs/material-presets-0.1.316.md). 523 Node-/216 Python-Tests, separater Chrome-Test und Live-Test auf .193 / HA 2026.12.2 mit 58 eigenen Widgets erfolgreich. Originalprojekt, Optionen und Pakete erhalten, eigene Tests exportiert/bereinigt; keine Geräteschaltungen.


**Neu in 0.1.315:** Gauge-/Energy-Varianten, korrigierte separate Einspeisung und originale Attribut-/Verlaufsquellen. [DE/EN/FR: Bedienung und Prüfstand](docs/gauge-energy-variants-0.1.315.md). 517 Node-/216 Python-Tests und zwei Chrome-Tests erfolgreich, einschließlich 72 Größenfällen. Live auf .193 / HA 2026.12.2 mit 39 eigenen Widgets geprüft; Originalprojekte, Optionen und Pakete erhalten, Testobjekte bereinigt, keine Geräteschaltungen.


**Neu in 0.1.314:** Interaktiv-Effekte, fünf Theme-Vorlagen, Digital-/Flip-Uhr und animierte Rahmen. [DE/EN/FR: Bedienung und Prüfstand](docs/interactive-design-0.1.314.md). 513 Node-/216 Python-Tests und drei Chrome-Tests erfolgreich. Auf .193 / HA 2026.12.2 mit 16 eigenen Widgets, automatischer Effektsteuerung, gespeicherten Themes und DE/EN/FR geprüft. Originalprojekte, Optionen und Pakete erhalten; eigene Testobjekte bereinigt, keine Geräteschaltungen.


**Neu in 0.1.313:** Technic-Textzeilen, sichere Material-Texteingaben und optionale Gauge-Beschriftungsdetails. [DE/EN/FR: Bedienung und Prüfstand](docs/widget-details-0.1.313.md). 508 Node-/216 Python-Tests und separater Chrome-Test erfolgreich; auf .193 mit echten Texthelfer-Aktionen, gespeicherten Optionen und erhaltenem Originalbestand geprüft.

**Neu in 0.1.312:** Widget-Fehlerisolierung, Runtime-Diagnose und projektweite Browserdienste in DE/EN/FR. [Bedienung und Prüfstand](docs/runtime-health-0.1.312.md). 500 Node-/216 Python-Tests sowie Live-Test auf .193 / HA 2026.12.2 erfolgreich: 192 Typen, Fehlertrennung, Live-Werte und erhaltene Projekte/Optionen. [Aktueller VIS-2-Widget-Abgleich](docs/vis2-widget-review-2026-12-19.md). English: Widget isolation and browser services verified locally/live; own fixtures cleaned up. Français : Isolation et services vérifiés localement et sur .193 ; tests nettoyés.

**Neu in 0.1.311:** Runtime-/Tablet-Fernsteuerung aus HA: Seitenwechsel, Aktualisieren, Neuladen und Textmeldung, mit App-/Browser-Freigabe und nativer HA-Admin-Aktion. [DE/EN/FR: Einrichtung, Grenzen und Prüfstand](docs/runtime-remote-0.1.311.md). 490 Node-/216 Python-Tests und Live-Test auf .193 / HA 2026.12.2 erfolgreich. Projekte und Einstellungen erhalten; beide Freigaben wieder ausgeschaltet. English: HA remote control locally/live verified; permissions disabled afterwards. Français : Télécommande HA vérifiée localement et sur .193 ; autorisations ensuite désactivées.

**Neu in 0.1.310:** Serverseitige Projekt-, Seiten-, Editor- und Aktionsrechte, zunächst ausgeschaltet. [DE/EN/FR: Bedienung, Sicherung und Grenzen](docs/access-rights-0.1.310.md). 482 Node-/197 Python-Tests sowie Live-Test auf .193 / HA 2026.12.2 erfolgreich. Projekte und Einstellungen erhalten; Rechte nach Test wieder ausgeschaltet, Testregeln entfernt. English: Opt-in permissions tested locally and live; previous access restored. Français : Droits facultatifs vérifiés localement et sur .193 ; accès initial rétabli.

**Neu in 0.1.309:** Projektweite Stilvorlagen mit lokalen Ausnahmen in DE/EN/FR; bestehende Einzelwerte und Industrial-Gehäuse erhalten. [Bedienung, Grenzen und Prüfstand](docs/project-styles-0.1.309.md). 479 Node-/173 Python-Tests und Live-Test auf .193 / HA 2026.12.2 erfolgreich. Projekte, Optionen und Industrial erhalten. English: Named project styles and local overrides, locally and live verified; original values retained. Français : Modèles de style et exceptions locales vérifiés localement et sur .193 ; valeurs initiales conservées.

**Neu in 0.1.308:** Native HA-Langzeitstatistik und getrennte Energietarife in DE/EN/FR. [Bedienung, Grenzen und Prüfstand](docs/energy-statistics-0.1.308.md). 469 Node-/172 Python-Tests und Live-Prüfung auf .193 / HA 2026.12.2 erfolgreich. Zwei Archivstunden nativ abgeglichen; Tageskosten bleiben bei Datenlücken unbekannt. Projekte/Optionen erhalten. English: Native archived energy statistics and independent tariffs; positive complete totals locally simulated. Français : Statistiques archivées natives et tarifs distincts ; totaux complets positifs vérifiés en simulation locale.

**Neu in 0.1.307:** Gemeinsamer Aktionseditor für Szenen, Skripte und Taster in DE/EN/FR. [Bedienung, Grenzen und Prüfstand](docs/action-editor-0.1.307.md). 460 Node-/164 Python-Tests sowie Live-Test auf .193 / HA 2026.12.2 mit künstlichen Zuständen erfolgreich; keine Geräteschaltungen, Projekte und Einstellungen erhalten. English: Shared native scene/script/button action editor, verified locally and on .193 with state-only fixtures. Français : Éditeur commun d’actions scène/script/bouton, vérifié localement et sur .193 avec des états artificiels.

**Neu in 0.1.306:** Sechs weitere HA-Gerätedomänen, Kacheln und Grundrisssymbole, DE/EN/FR, Fähigkeitsprüfung und bestätigtes Entriegeln. Projekte bleiben erhalten. [Bedienung und Grenzen](docs/device-domains-0.1.306.md). Lokal und auf .193 mit HA 2026.12.2 ohne Geräteschaltungen erfolgreich geprüft; Projekte und Einstellungen erhalten.

**English:** Six more device domains, capability-aware controls and confirmed unlock. **Français :** Six domaines supplémentaires, capacités vérifiées et déverrouillage confirmé. Local and .193 tests passed, projects/settings preserved. / Tests locaux et sur .193 réussis, projets/réglages conservés.

**Neu in 0.1.305:** **Seiten → Aus HA erzeugen** ergänzt neue
Seiten aus HA-Bereichen, Etagen, Labels oder Geräten. Auswahl und Vorschau in
DE/EN/FR; bestehende Seiten bleiben erhalten, Kacheln starten mit Nur lesen.
[Bedienung, Grenzen und Prüfstand](docs/page-generator-0.1.305.md).
Lokal und auf .193 mit HA 2026.12.2 erfolgreich geprüft; Projekte und Einstellungen erhalten.

**English:** 0.1.305 adds page generation from HA registries; local and .193 tests passed, with existing projects/settings preserved.
**Français :** 0.1.305 ajoute la génération de pages à partir des registres HA ; tests locaux et sur .193 réussis, projets/réglages conservés.

**Neu in 0.1.304:** Grafische Eigenschaftsbindungen, verschachtelte
Mehrfachbedingungen und Live-Vorschau in DE/EN/FR. Neue Regeln starten deaktiviert;
Grundwerte, Schaltziele und Projekte bleiben erhalten. Auf .193 mit HA 2026.12.2
erfolgreich geprüft.
[Bedienung, Grenzen und Prüfstand](docs/property-bindings-0.1.304.md).

**English:** 0.1.304 adds graphical property bindings and nested conditions.
**Français :** 0.1.304 ajoute les liaisons de propriétés et conditions imbriquées.
Local and live tests on .193 passed / Tests locaux et réels sur .193 réussis.

**Neu in 0.1.303:** Responsive Sektionen, automatische Auflösungsprofile und
Seiteneinstellungen mit DE/EN/FR-Dialog. Freie Positionen und bestehende Projekte
bleiben erhalten. [Bedienung, Grenzen und Prüfstand](docs/responsive-layout-0.1.303.md).

**English:** 0.1.303 adds opt-in wrapping sections, resolution profiles and page
settings. **Français :** 0.1.303 ajoute des sections adaptatives, profils et réglages
de page optionnels. Verified on .193 / Vérifié sur .193, HA 2026.12.2.

**Neu in 0.1.302:** Gemeinsame serverseitige HA-Verbindung mit Push-Cache,
Bereitschaftsanzeige und automatischer Wiederanmeldung. Unter **Projekte →
Entitätsverwendung** gespeicherte Projekte durchsuchen und das Zielwidget öffnen.
Neue Anzeigen und Suchdialoge unterstützen DE/EN/FR. Projekte, IDs und Einstellungen
bleiben erhalten. [Bedienung und Prüfstand](docs/ha-session-usage-0.1.302.md).

**English:** 0.1.302 adds a shared HA push session, readiness indicator and saved
project entity-usage search with direct editor links. Existing data are preserved.

**Français :** 0.1.302 ajoute une connexion HA partagée, l’état de disponibilité et
la recherche d’utilisation des entités avec liens directs. Données existantes conservées.

**Neu in 0.1.301:** Vollständige Projektpakete mit Medien, Widget-Paketen und
Entitätszuordnung sowie automatische Projektversionen, Vergleich und
Wiederherstellung. Speicherkonflikte erhalten den eigenen Entwurf.
[Bedienung, Grenzen und Prüfstand DE/EN/FR](docs/project-library-0.1.301.md).

**English:** 0.1.301 adds complete project packages, media/dependencies/entity
mapping, automatic project history and revision-checked restore.

**Français :** 0.1.301 ajoute les paquets de projet complets, médias/dépendances,
correspondance des entités, historique et restauration avec contrôle de révision.

**Neu in 0.1.299:** „Zuletzt benutzt“ unter der Suche, bis zu zwölf unterschiedliche Widgettypen, einklappbar und browserlokal gespeichert. Miniaturen und Beschreibungen entsprechen der Palette; UGSo bleibt namensbasiert. Enthält außerdem die bisher lokal geprüfte dreispaltige Palette und Start/Stopp neben den Seitenreitern aus 0.1.298. Projekte und Einstellungen bleiben erhalten.

**English:** 0.1.299 adds a collapsible, browser-local Recently used section with up to twelve distinct widget types and the same palette previews. Includes the three-column palette and inline runtime start/stop tested in 0.1.298. Existing projects/settings are preserved.

**Français :** La version 0.1.299 ajoute Utilisés récemment, repliable et enregistré dans le navigateur, avec douze types distincts et les mêmes aperçus. Inclut la palette à trois colonnes et le démarrage/arrêt intégré testés dans 0.1.298. Projets/réglages conservés.

**Neu in 0.1.297:** Eigenes Geräte-Set mit Kacheln und Grundriss-Markern, Tablet-Rückkehr, Inaktivitäts-Startseite, Überschriftenstatus, bedarfsgerechte Renderer und Paketaktualisierung. [Anleitung DE/EN/FR und Prüfstand](docs/devices-tablet-0.1.297.md). Vorhandene Projekte bleiben gültig. Die vorherigen [Erweiterungen in 0.1.296](docs/widgets-0.1.296.md) bleiben enthalten.

**English:** 0.1.297 adds native device tiles/floorplan markers, tablet return refresh, optional idle home navigation, live heading values, demand-loaded renderers and package refresh. Existing projects and settings remain valid. Device properties/runtime support DE/EN/FR; the general Studio shell remains DE/EN.

**Français :** La version 0.1.297 ajoute des tuiles et marqueurs d’appareils, l’actualisation au retour de la tablette, une page d’accueil après inactivité, des valeurs dans les titres, le chargement à la demande et l’actualisation des paquets. Projets et réglages conservés. Propriétés/messages des appareils en DE/EN/FR ; interface générale en DE/EN.

**Neu in 0.1.295:** Material-Icons füllen den Rahmen. Universal bietet zusätzliche Bedienungen und Inhalte; Radialregler unterstützen Farbverläufe. Alte Taster bleiben im bisherigen Zyklusmodus. [Anleitung DE/EN/FR](docs/universal-0.1.295.md).

**English:** Material previews fill their frames. Universal adds interactions/content and radial sliders accept gradients. Legacy cycle buttons and settings are preserved. See the DE/EN/FR guide.

**Français :** Les icônes Material remplissent leur cadre. Universal propose de nouvelles actions/contenus et les curseurs radiaux acceptent les dégradés. Les anciens cycles et réglages sont conservés. Voir le guide DE/EN/FR.

**Neu in 0.1.294:** Alle elf Interaktiv-Widgets mit Inventwo VIS-2 verglichen; verbleibende Unterschiede stehen im [Vergleich](docs/inventwo-interactive-audit-2026-10-12.md). Die Vorschauen füllen jetzt ihren Rahmen in Seitenleiste und Widget-Auswahl. Einstellungen bleiben erhalten.

**English:** All eleven Interactive widgets reviewed against Inventwo VIS-2; see the linked comparison. Previews now fill their sidebar/selector frame. Existing settings remain intact.

**Français :** Comparaison des onze widgets interactifs avec Inventwo VIS-2 dans le rapport ci-dessus. Les aperçus remplissent leur cadre dans la barre latérale et le sélecteur. Les réglages existants sont conservés.

**Neu in 0.1.293:** Basic-Widgets erhalten die Ergänzungen aus dem VIS-2-Vergleich: Zahlenformatierung und Qualitätsklassen, Bestätigungsquelle, zusätzliche HA-Ziele, Darstellungsmodi, Vollbildicons, Unteransichten, Sprachaufnahme und Runtime verlassen. Basic-Einstellungen und Hinweise sind separat DE/EN/FR wählbar. Alte Projekte behalten ihre bisherigen Modi. [Anleitung DE/EN/FR](docs/basic-widgets-0.1.293.md).

**English:** Basic widgets in 0.1.293 add number/quality formatting, acknowledgment sources, extra HA targets, appearance modes, fullscreen icons, subviews, speech recognition and runtime exit. Basic properties and guidance offer DE/EN/FR independently; existing projects keep their previous modes. See the linked guide.

**Français :** Les widgets Basic de 0.1.293 ajoutent formats numériques/qualité, sources de confirmation, cibles HA supplémentaires, apparence, plein écran, sous-vues, reconnaissance vocale et sortie de l’exécution. Réglages et conseils Basic proposent DE/EN/FR séparément ; les anciens projets conservent leurs modes. Consultez le guide ci-dessus.

Studio **0.1.292** erweitert das externe **Material Design 1.1.0** in Richtung des ioBroker-Originals: echte Switches, Button-Zustände und Mehrziel-Aktionen, Regler-/Eingabeformen, Tabellen-/Listenoptionen, Diagramme mit mehreren Achsen und Stacks sowie App Bar mit Drawer und erhaltenen Ansichten. Alte Projekte und Standardwerte werden nicht umgeschrieben. Der bisherige State-Multi-Wertezyklus und die bisherigen View-Zuordnungen bleiben nutzbar. Material-Sprache: automatisch aus Studio oder separat DE/EN/FR. Die Studio-Gesamtoberfläche bleibt DE/EN.

**English:** Studio 0.1.292 supports the additive Material Design 1.1.0 upgrade with switches, original-style controls, explicit multiple-target actions, data/chart layouts and drawer navigation. Existing projects/defaults are retained, including legacy value cycles and view mappings. Material widgets offer DE/EN/FR independently; the overall Studio interface remains DE/EN.

**Français :** Studio 0.1.292 prend en charge Material Design 1.1.0 : interrupteurs, commandes proches de l’original, actions multicibles, listes/tableaux/graphiques et navigation avec panneau latéral. Les anciens projets et valeurs restent conservés, y compris les cycles et associations de vues. Les widgets Material proposent DE/EN/FR séparément ; l’interface générale du Studio reste DE/EN.

[DE](https://opensource.ugso-software.de/projects/grafik-visual-studio/materialdesign) · [EN](https://opensource.ugso-software.de/en/projects/grafik-visual-studio/materialdesign) · [FR](https://opensource.ugso-software.de/fr/projects/grafik-visual-studio/materialdesign)

Studio **0.1.291**: **Strg+C / Strg+X / Strg+V** kopieren, schneiden aus und fügen Widgets ein, auch bei Mehrfachauswahl. Nutzt dieselbe interne Widget-Zwischenablage wie Toolbar und Kontextmenü; Rückgängig bleibt möglich. In Textfeldern gelten die normalen Text-Tastenkürzel. / **Ctrl/Cmd+C / X / V** copy, cut and paste selected widgets using the shared internal widget clipboard, including multiple selection and undo. Text fields retain their native shortcuts.

Studio **0.1.290**: Ausgewählte Widgets mit **Entf** löschen. Derselbe Bestätigungsdialog wie beim Papierkorb erscheint; Abbrechen und Rückgängig funktionieren auch bei Mehrfachauswahl. In Eingabefeldern, offenen Dialogen und der Runtime werden damit keine Widgets gelöscht. / Delete selected widgets with the **Delete** key using the existing confirmation dialog, including multiple selection, cancellation and undo. Text fields, open dialogs and runtime keep their normal keyboard behaviour.

Studio **0.1.266** ergänzt das eigene externe [Calendar + Widgetset](packages/calendar-plus/README.md): alle Home-Assistant-Kalender automatisch erkennen, einzeln ausblenden, Farben und Hintergründe je Kalender, Terminliste und Detail-Popup mit automatischer DE/EN-Sprache. Eigenständige Umsetzung, inspiriert von [xBourner/calendar-card-plus](https://github.com/xBourner/calendar-card-plus) (MIT). / Independent external calendar widget with automatic discovery, per-calendar visibility/colors, upcoming events and a details popup.

Studio **0.1.262** unterstützt das eigenständige externe [Printer-Set](packages/printer/README.md): Druckerstatus mit Animation, bis zu sechs gleichmäßig verteilte Patronen-/Tonergrafiken, Entitätenauswahl, Farben und Warnschwelle. Neu: eigenes Druckerfoto per URL, `/local/...` oder Datei, Modellbezeichnung, Patronen in voller/halber Größe und Weboberflächen-Link (manuell/auto). Das bestehende Paket muss dafür nicht neu installiert werden. Vorbild: [ADNPolymerase/ha-printer-card](https://github.com/ADNPolymerase/ha-printer-card), MIT. / Independent printer widget set with up to six evenly spaced cartridges and read-only Home Assistant entity bindings. Studio 0.1.262 adds custom printer photos, model labels, full/half-size cartridges and a manual/automatic web interface link, including for already installed packages.

Studio **0.1.255** unterstützt das optionale externe [Energy-Set](packages/energy/README.md) mit acht Energie-Widgets und lesendem HA-Recorder-Zugriff. Vorbild: [ioBroker.vis-2-widgets-energy](https://github.com/ioBroker/ioBroker.vis-2-widgets-energy), MIT, bluefox und Mitwirkende. Eigenständige Anpassung von rockbaer2007. / Optional independent eight-widget Energy set with read-only Home Assistant history, inspired by the MIT-licensed ioBroker project.

Studio **0.1.224** adds the housing snap point color in Settings, individual Industrial corner snap points with shared spacing, and CSS corner radius support for the housing. The existing Industrial 0.1.0 package remains usable. / Studio **0.1.224** ergänzt die Gehäuse-Snappunktfarbe in den Einstellungen, einzeln aktivierbare Industrie-Eckpunkte mit gemeinsamem Abstand und den CSS-Eckenradius am Gehäuse. Das vorhandene Industrie-Paket 0.1.0 bleibt verwendbar.

Studio **0.1.223** supports the optional external [Industrial set](packages/industrial/README.md): Gauge/Poti – 270° with tick scale or color ring, entity/dataflow input, numeric output, and industrial housing. / Studio **0.1.223** unterstützt das optionale externe [Industrie-Set](packages/industrial/README.md): Gauge/Poti – 270° mit Strichskala oder Farbring, Entitäts-/Datenfluss-Eingang, numerischem Ausgang und Industriegehäuse.

Studio 0.1.222 uses a gray editor canvas with anthracite grid lines in the light theme and slightly brighter grid lines in the dark theme. Saved page backgrounds remain visible in runtime. / Studio 0.1.222 zeigt im hellen Theme eine graue Arbeitsfläche mit anthrazitfarbenen Rasterlinien und im dunklen Theme etwas hellere Rasterlinien. Gespeicherte Seitenhintergründe bleiben in der Runtime sichtbar.

Studio 0.1.221 follows the browser's light/dark theme automatically. The editor shell, dialogs and native fields update immediately when the preference changes. Saved page and widget colors remain unchanged. / Studio 0.1.221 übernimmt automatisch das Hell-/Dunkel-Theme des Browsers. Oberfläche, Dialoge und Eingabefelder wechseln auch während der Nutzung; gespeicherte Seiten- und Widgetfarben bleiben erhalten.

Studio 0.1.204 adds Local / Catalog / GitHub sources to widget and tool package settings. The catalog uses `https://visualstudio.ugso-software.de/api/v1/catalog`, lists licenses and installed versions, verifies SHA-256, and preserves the open settings dialog after installation. GitHub accepts direct public `.wg` / `.tp` file links (blob, raw or release download), not repository homepages. All installations use the existing data-only package validators and require a risk confirmation. Tool updates require a newer version. Standalone tools such as the Packer are linked to the catalog rather than installed into Studio.

For an isolated local catalog preview only, set `HA_GRAFIK_CATALOG_URL=http://127.0.0.1:8140` before starting Studio. The normal default stays the HTTPS subdomain. No Home Assistant credentials are sent to the catalog or GitHub. Technic 1.6.0 still contains all seven technical widgets; see [Technic package](packages/technic/README.md).

Studio 0.1.198 extends the external Technic set to 1.1.0 with Switch – Boolean alongside Window – Wall. See [Technic package](packages/technic/README.md).

Ab **0.1.197** steht **Technic 1.0.0** als externes installierbares Set bereit. Das erste Widget **Window – Wall** zeigt Fensterkontakt, Rollo und optionalen Auto-/Manuell-Helfer. Ein Runtime-Dialog steuert verfügbare `cover`-Positionen und den Modus; alle Invertierungen und Anzeigeoptionen bleiben im Export erhalten. [Paket und Anleitung](packages/technic/README.md). Inspiriert von den [ioBroker-Technic-Widgets von Sefina-DS](https://github.com/Sefina-DS/ioBroker.vis-2-widgets-technic); eigene HA-Umsetzung mit MIT-Lizenz und Herkunftshinweisen im Paket. Die sechs weiteren Widgets folgen separat.

Ab 0.1.195 bleiben Beschriftungen beim Schalten erhalten: Leere Zustandstexte im **Universal Element** übernehmen den Standardtext, danach den optionalen Titel. **Checkbox** und **Schalten** übernehmen bei einem leeren Zustandstext den anderen Text, danach den Titel. Eigene Texte pro Zustand bleiben möglich; vollständig leere Beschriftungen bleiben leer.

Ab 0.1.194 ergänzt **Wetter und Heizung 1.7.0** **Allgemeine Heizparameter**: acht unabhängige HA-Entitäten für Heizperiode, Feiertag, Anwesenheit, Party, Gäste, Urlaub zu Hause/abwesend und Kaminmodus. Verfügbare `input_boolean`- und `switch`-Entitäten sind in der Runtime schaltbar; Sensoren bleiben Anzeigen. Fehlende Werte sind unbekannt. Dazu kommen eine optionale gewählte Raumanzeige, globale Option **Schreibgeschützt**, **Ohne Karte** und Editor-Vorschauwerte. Das Widget implementiert keine eigene Heizregelung.

Ab 0.1.193 ergänzt **Wetter und Heizung 1.6.0** **Meinen Vermieter informieren**: Formular mit Information/Wichtig/Dringend, Nachrichtentyp und expliziter HA-Benachrichtigungsaktion. `notify.send_message` benötigt eine ausgewählte `notify.*`-Entität; alternativ ist eine benannte `notify.*`-Aktion möglich. Empfänger und Anbieter werden in HA eingerichtet. Versand erfolgt nur durch **Senden** in der Runtime; Priorität und Überschrift werden als Nachrichtentext mitgegeben. Die Annahme durch HA bestätigt keine Zustellung. Entwürfe bleiben im Formular, nicht im Projekt oder Export. Die sechs bisherigen Widgets bleiben unverändert.

Ab 0.1.192 ergänzt **Wetter und Heizung 1.5.0** die **Fensterstatus-Übersicht**: JSON-Raumliste aus HA-Zustand oder Attribut, optionale Anzahl offener Räume, sieben Farbeinstellungen und **Ohne Karte**. Die Liste verwendet `room`, `sinceText`, `changed` und `isOpen`; ohne Bindung gibt es eine bearbeitbare Vorschau. Fehlende Live-Werte bleiben unbekannt. Die fünf bisherigen Widgets bleiben unverändert.

Ab 0.1.191 ergänzt **Wetter und Heizung 1.4.0** das **METEORED-Wetter-Widget** mit Widget-ID, **Ohne Karte** und standardmäßig aktiviertem stündlichem Neuladen. Die Runtime lädt den offiziellen Meteored-Loader in einem separaten Frame mit `sandbox="allow-scripts"`; im Editor erscheint eine Konfigurationsvorschau. Eine gültige Widget-ID und die passende Domain-Freigabe bei Meteored sind erforderlich. Die vier bisherigen Paket-Widgets bleiben unverändert.

Ab 0.1.190 ergänzt **Wetter und Heizung 1.3.0** die **Übersicht über Heizräume**: eine fertige HTML-Raumtabelle aus einem HA-Zustand oder Attribut, lesend und ohne Schreibaktionen. Ohne Entitätsbindung gibt es eine bearbeitbare Vorschau. Überschriftenfarbe und **Ohne Karte** sind einstellbar. Passive Tabellenelemente und ausgewählte Formatierungen werden übernommen; ausführbare Inhalte und externe Ressourcen werden entfernt.

Ab 0.1.189 ergänzt **Wetter und Heizung 1.2.0** das **Wetter-Widget**: HA-Vorhersage, JSON-Array oder einzelne Sensoren; fünf Tageswerte oder 24 Stundenwerte; Temperatur, Regen, Wolken/Sonnenanteil und Regenwahrscheinlichkeit mit Farben, Achsen und getrennten Diagrammen. Der lesende HA-Vorhersageabruf verwendet `weather.get_forecasts` über die Supervisor-Anbindung und wird fünf Minuten zwischengespeichert. Das lokale Paket-Update erhält die vorhandenen Diagrammdefinitionen.

Ab 0.1.188 ergänzt **Wetter und Heizung 1.1.0** das **Balkendiagramm für zwei Wochen** mit 14 Tagesentitäten, Vorschau-/Live-Auswahl, Farben, Einheit und Y-Achse links/rechts. Das aktualisierte `.wg` lässt sich über denselben lokalen Import installieren, auch wenn das allgemeine Diagramm bereits verwendet wird. Updates dürfen nur neue Widgets ergänzen und keine vorhandene Definition verändern.

Ab 0.1.187 ist **Wetter und Heizung** als optionales [Widget-Paket](packages/weather-heating/ugso.weather-heating.wg) nachinstallierbar: zunächst **Allgemeines Diagramm** mit bis zu zehn JSON-Reihen, Linien/Balken, zwei Wertachsen und lesenden HA-Zustands-/Attributbindungen. Funktionsreferenz: [ioBroker.vis-2-widgets-weather-and-heating](https://github.com/rg-engineering/ioBroker.vis-2-widgets-weather-and-heating). Weitere Wetter-/Heizungswidgets sind noch nicht enthalten. Installation: **Einstellungen → Widget-Pakete → Lokales .wg / .wg.zip installieren**. Externe Sets erhalten eine freie Farbe, deren Zuordnung im Browser erhalten bleibt. Der [Diagrammvertrag 0.2](docs/widget-rules.md#widget-paket-schnittstelle-02) ergänzt den weiterhin gültigen Textvertrag 0.1.

Ab 0.1.186 enthält **HA Grafik – Gauges** zehn eigenständige SVG-Instrumente: Farbmesser, Wasserstand, Batterie, Bogenmesser, Kompass, Linearmesser, Rundinstrument, Ringe, Tank und Thermometer. Funktionsreferenz: [ioBroker.vis-2-widgets-gauges](https://github.com/ioBroker/ioBroker.vis-2-widgets-gauges/tree/main/src-widgets/src). Die Instrumente lesen HA-Zustände, verwenden ohne Entität Vorschauwerte und speichern ihre Bereiche, Farbstufen, Darstellungsoptionen und zusätzlichen Entitätsbindungen im Projekt-/Widget-JSON. Sie benötigen keine ioBroker-Installation. Die ursprünglichen Basis-Widgets bleiben erhalten.

Grafik Visual Studio bietet einen grafischen Home-Assistant-Editor mit Widgets und getrennter Runtime. Offene Erweiterungen werden in der [Roadmap](ROADMAP.md) geführt.

Regeln und Entwürfe für spätere Erweiterungen stehen in [docs/widget-rules.md](docs/widget-rules.md) und [docs/tool-rules.md](docs/tool-rules.md).

Der Einstellungen-Dialog hat die Tabs **Allgemein**, **Widget-Pakete** und **Tools**. Unter **Widget-Pakete** lassen sich ab 0.1.80 lokale, deklarative `*.wg.zip`-Pakete mit 1 bis 30 Widgets installieren, anzeigen und bei Nichtverwendung entfernen. Paket- und Widget-Bilder dürfen geprüfte SVG- oder PNG-Dateien sein; ohne eigenes Widget-Bild erscheint das integrierte SVG-Textsymbol. [Widget-Schnittstelle 0.1](docs/widget-rules.md#widget-paket-schnittstelle-01) beschreibt das geprüfte Manifest und den derzeit auf Textdarstellung begrenzten Vertrag. Unter **Tools** lassen sich ab 0.1.82 lokale `.tp.zip`-Pakete mit genau einem Tool installieren; die erste [Tool-Schnittstelle 0.1](docs/tool-rules.md#tool-paket-schnittstelle-01) bietet eine bestätigte Seitenhintergrund-Aktion mit Vorschau und Rückgängig. Installierte Tools erscheinen als Symbolaktionen in zwei Reihen der Editor-Werkzeugleiste und öffnen dort ihre Vorschau. Das Verwaltungssymbol führt direkt zum Tool-Tab. Auch Tool- und Tool-Paketbilder dürfen SVG oder PNG sein. Die Studio-Buttons verwenden weiterhin SVG-Symbole. GitHub-Installation, Updates und weitere Fähigkeiten folgen später.

Eigenständiges Home-Assistant-App-Projekt für eine grafische Visualisierung mit getrenntem Editor und Runtime. Das Paket ist ein frühes Grundgerüst, keine fertige VIS2-Alternative.

Seit 0.1.89 akzeptiert der lokale Paket-Import zusätzlich `.wg` und `.tp`. Beide Endungen enthalten weiterhin ein geprüftes ZIP-Archiv; `.wg.zip` und `.tp.zip` bleiben kompatibel.

Das Add-on enthält `icon.svg` und `logo.svg` als editierbare Markengrafiken sowie daraus gerenderte PNG-Dateien für den Home-Assistant-App-Store.

## Aktueller Stand

- **UGSo Colorpicker 1.2.0** bietet Farbkreis, Helligkeit, HEX, Farbnamen, Kopieren und bis zu 15 gemeinsame HA-Admin-Favoriten. Pro Favorit gibt es HEX-Kopieren und Löschen als SVG-Buttons; bisherige lokale Favoriten können übernommen werden. Benötigt Studio 0.1.112 oder neuer. [Download und Installation](https://github.com/rockbaer2007/ugso-ha-mqtt-addons/releases/tag/grafik-colorpicker-v1.2.0).

- Slider können Min-/Max-Werte und Zwischenmarkierungen oberhalb oder unterhalb der Reglerenden anzeigen. Die Anzahl der Zwischenmarkierungen ist von 0 (aus) bis zur aufgerundeten Wertespanne minus 1 einstellbar; ihre Zahlenwerte sind optional. Bei 0–100 erzeugen 9 Zwischenmarkierungen die Werte 10 bis 90. Die Schrittweite des Reglers bleibt unabhängig davon.

- **Neuer Tab** unter Runtime öffnet das aktuelle Projekt und die aktuelle Seite direkt in einem eigenen Browser-Tab ohne Home-Assistant-Kopf- und Seitenleiste. Beim Add-on wird die vorhandene authentifizierte Ingress-Sitzung verwendet.

- Home Assistant App-Store-Paket für dieses gemeinsame App-Repository.
- Visualisierungsprojekte werden getrennt unter `/data/projects/` gespeichert; vorhandene Projekte aus `/data/project.json` werden beim ersten Start übernommen.
- Jedes Projekt hat eigene Seiten, Einstellungen und getrennte Editor- sowie Runtime-Links.
- Die Leiste bietet Widget-Auswahl, Projekteinstellungen, Projektverwaltung, einen Dateienbrowser für Dateien unter `/config/www` und einen Entitätenbrowser. Der Entitätenbrowser liest Entitäten, Geräte und aktuelle Zustände beim Öffnen sowie auf Anforderung neu über den Home-Assistant-WebSocket-Proxy ein; Geräte lassen sich aufklappen und die Entity-ID kann gesucht, kopiert oder direkt in ein Widget-Feld eingefügt werden. Dafür ist die Add-on-Berechtigung `homeassistant_api` aktiviert; das Supervisor-Token bleibt serverseitig.
- Der Dateienbrowser verwendet ausschließlich `/config/www/studio` als Stammordner. Im Add-on entspricht dies dem eingebundenen Pfad `/homeassistant/www/studio` (alternativ `/homeassistant_config/www/studio`). Der Ordner wird beim Öffnen automatisch erstellt; bei fehlenden Schreibrechten erscheint ein Hinweis zum manuellen Erstellen. Vorhandene Dateien außerhalb von `studio` werden nicht verschoben.
- Die Dateiauswahl steht in Icon-/Bildfeldern sowie bei Hintergrundbild und Runtime-Favicon direkt zur Verfügung.
- Der Dateienbrowser erlaubt Mehrfachuploads unterstützter Bilder, Code-/JSON-, Text-, Audio- und Videodateien bis 20 MB in den offenen www-Ordner. Der Dateitypfilter begrenzt sowohl die Dateiliste als auch die Typen im Upload-Auswahldialog. Ausgewählte `/local/...`-Pfade lassen sich kopieren; Bilddateien können einzeln in das aktive Feld übernommen werden. Für Uploads benötigt das Add-on Schreibzugriff auf die Home-Assistant-Konfiguration.
- Dateien erscheinen als Liste mit Miniaturansicht beziehungsweise Dateitypsymbol und Dateigröße. Jede Datei kann über die Aktionssymbole heruntergeladen oder nach Bestätigung gelöscht werden. Ordner lassen sich erstellen und die Dateiliste neu laden.
- Die Aktionen und Dateitypen im Dateien-Dialog verwenden lokale SVG-Symbole.
- Ein Ansichtsbutton schaltet im Dateien-Dialog zwischen Liste und Kacheln mit größeren Bildvorschauen um.
- Ein Projekt kann mehrere benannte Seiten mit jeweils eigener Größe, eigenem Hintergrund und eigenen Widgets enthalten. Das linke Seitenmenü kann Seiten hinzufügen, umbenennen, duplizieren, ausblenden und löschen; die Runtime bietet die sichtbaren Seiten zur Auswahl an.
- Im Editor findet die Widget-Auswahl neben dem Seitenmenü Elemente anhand ihres Namens und Typs; die Auswahl markiert das Widget und öffnet seine Eigenschaften.
- Das ausgewählte Widget kann um eine Ebene nach vorn oder hinten verschoben, als JSON exportiert oder aus einem JSON-Widgetpaket importiert werden.
- Erste eigene, HA-orientierte Widget-Definitionen sind nach Kategorien registriert.
- Das Widget-Register ist separat; weitere eigene Widget-Sets können später unabhängig ergänzt werden.
- Auto-Save speichert Editoränderungen standardmäßig fünf Sekunden nach der letzten Änderung. Unter Einstellungen lässt es sich abschalten und die Wartezeit auf 1 bis 300 Sekunden setzen. Manuelles Speichern bleibt verfügbar; die Runtime speichert nicht automatisch.
- Die Oberfläche folgt automatisch der Home-Assistant-Sprache: Deutsch, Englisch oder Französisch, einschließlich regionaler Varianten; andere Sprachen verwenden Englisch. Unter **Einstellungen → Sprache → App-Sprache** sind **Automatisch**, **Deutsch**, **English** und **Français** wählbar. Die Auswahl gilt für diesen Browser. Die getrennte **Widget-Sprache** gehört zum Projekt und kann der App-Sprache folgen oder ausdrücklich festgelegt bleiben.
- Seitengrößen Desktop, Tablet und Telefon können im Editor gewählt werden.
- Das Text-Widget ist ein freies Textfeld ohne Entitätsbindung oder Entitäts-Fehlermeldung.
- Widgets sind frei platzierte HTML-Elemente; Auswahl zeigt ihre Widget-ID und einen blauen Rahmen mit Resize-Griff. Jedes Element hat standardmäßig z-index 0; z-index lässt sich je Widget einstellen.
- Widget-Namen sind optional. Ein grafischer Schalter kann ohne eigene Beschriftung angezeigt und bei Bedarf mit einem separaten Text-Widget beschriftet werden.
- Icon- und Bildfelder bieten eine kleine Vorschau und eine MDI-Auswahl. Andere Home-Assistant-Iconset-Namen wie `atlas:home` oder `custom:home` sowie Grafikpfade wie `/local/icons/home.png` können direkt eingetragen werden; die jeweilige Iconset-Integration muss in Home Assistant installiert sein.
- Zustandsgebundene Widgets können bis zu neun Signalbild-Overlays mit Bedingung, Bild, kleinem Symbol, Größe, Position, Blinkverhalten, CSS-Stil und optionalem Text konfigurieren.
- Alle Widgets außer Industrial stellen die vollständigen CSS-Gruppen für Position/Layout, Text, Hintergrund, Rahmen sowie Schatten und Abstände bereit. Diese Regel gilt auch für neue Widgetsets. Industrial verwendet seine eigenen Gehäuse-Einstellungen. Neu ergänzte optionale CSS-Gruppen sind zunächst deaktiviert.
- Die Basispalette enthält VIS-inspirierte native Widgets mit unveränderten englischen Namen: Number (getrennt von Red Number), String, HTML, Bild-URL aus einem Wert, Zeit-/Zeitstempelwerte, Wertelisten als Text/HTML/HTML mit Stil, Bool-HTML-Anzeige und -Steuerung, Auswahl, Table, Full Screen, Bar, HTML navigation und filter - dropdown. Dazu kommen Switch mit direktem Ein-/Aus-Zustand, Bool Checkbox, Bulb on/off, Border sowie eigene Widgets wie Slider und Text.
- Das eigenständige Widget-Set „HA Grafik – Interaktiv“ startet mit einem Zustands-Element: bis zu fünf Werte können unterschiedliche Icons, Bilder, Texte oder HTML anzeigen. Icongröße und Farbe, Bildgröße und -anpassung sowie Inhaltsanordnung sind je Zustand einstellbar. Schalter- und Button-Modus lassen sich in der Runtime lokal testen; die echte Entity-Bindung ist noch nicht enthalten.
- HTML-Felder bieten über den Stift einen mehrzeiligen Code-Editor mit Zeilennummern, Speichern und Abbrechen. HTML-Elemente, Attribute und Formatierungen werden ohne die frühere Whitelist übernommen. Zahlen, Zeiten, Tabellen und Wertelisten verwenden aktuell lokale Testwerte; die Entitätsauswahl ist verfügbar, die Live-Zustandsbindung in Widgets steht noch aus. Eine sinnvolle Home-Assistant-Abbildung der ioBroker-AckFlag-Anzeige bleibt zu prüfen.
- Drei Punkte öffnen die Entitäts-, Icon-/Bild- oder multi-views-Seitenauswahl. Slider bieten zusätzlich eine synchronisierte Zahleneingabe. Der Attributbereich bleibt bei aufgeklappten Gruppen scrollbar.
- Der Filter-Dropdown filtert Widgets anhand des Felds „Filterwort“ in deren Eigenschaften. Navigation öffnet eine sichere URL oder einen relativen Home-Assistant-Pfad; ein Wechsel zwischen mehreren Projektseiten folgt mit der Mehrseiten-Unterstützung.
- Der Seitenhintergrund unterstützt eine Farbe oder ein Bild mit Kachel-, Zentriert- und Stretch-Darstellung.
- Der rechte Eigenschaftenbereich orientiert sich an VIS2s Reitern für Ansicht, Widget, CSS und Skripte; Widget-Metadaten, Sichtbarkeit, Inhalt und CSS sind getrennt gruppiert.
- Der CSS-Reiter enthält projektweite CSS-Regeln für alle Widgets; CSS-Felder für das aktuell ausgewählte Widget stehen in dessen Widget-Eigenschaften.
- Zahlenwerte bieten erste Formatoptionen wie Nachkommastellen, Multiplikator, Dezimalkomma sowie Vor- und Nachsilbe. Entitätsfelder im Widget-Editor lassen sich über die Entitätenauswahl befüllen. In der Runtime lesen Sensor, String, Red Number, Bar, Gauge und Bool HTML gebundene HA-Zustände alle fünf Sekunden. Ein Switch-Widget mit `switch`, `light` oder `input_boolean` sendet Schaltbefehle über den HA-Dienst; andere Steuer-Widgets und Datenbindungen folgen später.
- CSS-Eigenschaften umfassen Schrift, Farbe, Hintergrund, Rahmen, Eckenradius, Schatten, Abstand und Deckkraft.

## Geplante nächste Bausteine

- Echte Home-Assistant-Entity-Auswahl und Zustandsbindung für Schalter und andere Widgets.
- Widget-Sets als getrennte, installierbare Erweiterungen.
- Optionales Editor-Plugin zum Importieren eines ioBroker-VIS-Widget-Pakets per URL. Der Importer soll das Paket analysieren, unterstützte Widget-Definitionen in das native HA-Grafik-Widget-Format überführen und nicht unterstützte Eigenschaften mit verständlichen Hinweisen melden.
- Importvorschau mit Zuordnung der Entity-Felder zu Home-Assistant-Entities sowie Prüfung und Bestätigung, bevor ein konvertiertes Widget-Set installiert wird.
- Native Home-Assistant-Integration, die Runtime und Editor als separate Sidebar-Panels registriert.
- Projekte, Import/Export, Vorschau und responsives Verhalten.

## Inspiration und Widget-Import

Bedienung und Funktionsumfang orientieren sich als Inspiration an ioBroker VIS: getrennte Runtime und Editor, Widget-Sets, eine gestaltbare Arbeitsfläche sowie kontextbezogene Eigenschaften. HA Grafik Visual Studio bleibt eine eigenständige Home-Assistant-Entwicklung und übernimmt keinen VIS-Quellcode oder VIS-Widget-Pakete.

Der geplante Widget-Paket-Importer soll eine vom Nutzer angegebene Paket-URL einlesen und zunächst analysieren, welche Teile sich in native Home-Assistant-Widgets übersetzen lassen. Er soll keine fremden Skripte oder Pakete beim Import ausführen. Die Konvertierung wird vor dem Übernehmen angezeigt; nicht unterstützte Funktionen bleiben gekennzeichnet, statt stillschweigend falsch umgesetzt zu werden. Vor einer Übernahme müssen außerdem die Lizenzbedingungen des Quellpakets geprüft werden. Der Importer soll eigene, neu erzeugte HA-Widget-Definitionen erstellen und keine inkompatiblen ioBroker-Objekt- oder Laufzeitbindungen voraussetzen.

Die App-Oberfläche stellt momentan einen einzigen Ingress-Eintrag in der Home-Assistant-Seitenleiste bereit. Zwei eigenständige Sidebar-Einträge benötigen zusätzlich eine Home-Assistant-Integration; das wird nicht durch die App-Store-Installation allein erledigt.

### Getrennte Sidebar-Einträge für Editor und Runtime

Das Add-on stellt weiterhin den normalen Ingress-Eintrag bereit. Für zwei separate Seitenleisteneinträge kann die optionale Integration aus `custom_components/ha_grafik_visual_studio` installiert werden. Sie registriert **HA Grafik Editor** und **HA Grafik Runtime** und öffnet beide über die authentifizierte Add-on-Ingress-Sitzung.

1. Diese optionale Sidebar-Integration setzt Home Assistant OS oder Home Assistant Supervised mit Supervisor voraus. Kopiere den Ordner `custom_components/ha_grafik_visual_studio` nach `/config/custom_components/ha_grafik_visual_studio`.
2. Ergänze in `/config/configuration.yaml` den Integrationsschlüssel (vorhandene YAML-Schlüssel auf oberster Ebene nicht doppelt anlegen):

   ```yaml
   ha_grafik_visual_studio:
   ```

3. Starte Home Assistant neu.
4. Öffne die beiden neuen Einträge in der Seitenleiste. Die Integration sucht das installierte Add-on anhand seines Slugs; der Supervisor-Zugriff ist auf Administratoren beschränkt.
5. Wenn du nur die zwei neuen Einträge verwenden möchtest, deaktiviere **In Seitenleiste anzeigen** in den Add-on-Einstellungen. Das Add-on selbst muss weiterlaufen.

Bei Fehlern kannst du den Integrationsordner entfernen und Home Assistant neu starten; der normale Add-on-Ingress bleibt verfügbar.

Die Entitätenauswahl funktioniert auch im normalen Add-on-Ingress. Die optionale Integration ist nur für separate Einträge **HA Grafik Editor** und **HA Grafik Runtime** erforderlich. Nach Updates dieser Integration müssen Änderungen im Ordner `custom_components/ha_grafik_visual_studio` erneut nach `/config/custom_components/ha_grafik_visual_studio` kopiert und Home Assistant neu gestartet werden.

## Vorgemerkter Ausbau: Kalender-JSON-Integration

Eine eigene Home-Assistant-Integration soll später HA-Kalender zusammenführen und
Terminlisten für Kalender-Widgets und andere Verbraucher bereitstellen. Geplant:
Terminanzahl als Sensorzustand, vollständige JSON-Terminliste im Attribut `events`,
konfigurierbarer Zeitraum und Aktualisierung. Die Widget-Anbindung an `calendar.*`
ist bereits vorhanden; diese wiederverwendbare Integration ist noch nicht implementiert.

## VIS2 als Referenz

VIS2 wurde auf Paket- und Quellcodeebene untersucht. Es trennt Editor (`Editor.tsx`) und Runtime (`Runtime.tsx`), lädt Widget-Sets über einen Widget-Katalog und unterstützt unter anderem mehrere Ansichten, Widget-Eigenschaften, Seitenauflösungen sowie absolute und rasterbasierte Layouts. Dieses Projekt übernimmt nur diese allgemeinen Produktideen. Es enthält keinen VIS2-Code, keine VIS2-Widgets und keine VIS2-Ressourcen. Die Widget-Registrierung ist für eigenständige Home-Assistant-Widgets vorgesehen. Ein späterer Importer ist als Konvertierungshilfe geplant, nicht als Möglichkeit, VIS-Widgets samt Abhängigkeiten direkt in Home Assistant auszuführen.
