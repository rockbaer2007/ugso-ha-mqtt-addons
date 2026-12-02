# Logic Studio Pro 0.1.149 · Prüfstand

2. Dezember 2026. Vorschläge 15 und 16: Projektvariablen und benannte Funktionen.

## Sicherungen

- Git-Bundles von App- und Doku-Repository unter `M:/backups/Logic-Studio-Pro-block15-16-20261202/`.
- Auf .193 vollständiges HA-Backup „Vor Logic Studio Pro 0.1.149 – 2026-12-02“, 375,69 MB, abgeschlossen.
- App-Quellen und private Optionen zusätzlich in `/share/ugso-before-variables149/` gesichert. Ausgangsversion 0.1.148 gestartet. Keine vorhandenen Projekte oder Optionen geändert.

## Lokal erfolgreich

- 239 Node-Tests und 18 Python-Server-Tests. Neue Fälle: atomare geordnete Speicherung, Neustart über zwei tatsächliche Runtime-Prozesse, projektbezogene Trennung, falsy-Werte, ungültige Werte vor JSON-Transport, Eigentümer-/Dateiprüfung, Speichergrenzen, optional flüchtige Werte und Lauf ohne HA-Verbindung.
- Echte Blockly-Generatoren, JS-/TS-Simulation und QuickJS-Ausführung: benannte Eingänge, Rückgabewert sowie abgewartete Speicherung innerhalb einer eigenen Funktion. Blocks A erzeugt native Jinja-Ausdrücke und input_text-Aktionen.
- JSON-/XML-Erhalt von Namen, Persistenzoption, Helfer-ID und Funktionsparametern geprüft. Normale Blockly-Variablen bleiben unverändert.
- Bausteinübersicht: 234 Blocks JS und 193 Blocks A je Sprache. 1281 SVG-Bilder in DE/EN/FR im lokalen Browser aus den tatsächlichen Definitionen erzeugt.
- VitePress-Build der Doku erfolgreich. Dokumentation und Katalog in DE/EN/FR aktualisiert, technische Verweise und Sprachinventar geprüft.
- Der vorhandene npm-App-Build verweist weiterhin auf das fehlende `tools/build-web.mjs`. Das ausgelieferte Bundle wurde wie bisher über ein AST-geprüftes Erweiterungswerkzeug angepasst, lokal gerendert und mit tatsächlichen Generatoren getestet.

## Live-Test .193 erfolgreich

- Nach aktueller Nutzerfreigabe auf .193 regulär von 0.1.148 auf 0.1.149 aktualisiert. Der PC-Download war nicht erreichbar; die vorhandene App-Freigabe wurde per DNS eindeutig .193 zugeordnet und zur Übertragung verwendet. Keine Netzwerkeinstellungen geändert.
- Supervisor bestätigt Version 0.1.149, Zustand `started` und exakt unveränderte Optionen, auch nach dem zusätzlichen App-Neustart. Kein HA-Core-Neustart.
- Tatsächliches Blocks-JS-Beispiel mit benanntem Funktionsparameter `eingang` und Rückgabe: erster Lauf 16:32:26 `restored=0`, `stored=33.25`, `volatile=0`. Nach App-Neustart und erneutem Start desselben Projekts 16:33:09 `restored=33.25`, `stored=33.25`, `volatile=0`.
- Die wirkliche Blockly-Palette bietet alle drei neuen Variablenblöcke und den erzeugten Aufruf `echo mit: eingang`. Import/Speichern/Neuladen erhält Namen, Felder, Checkboxen und Funktionsparameter.
- Native HA-Template-API bestätigt den erzeugten Funktionsausdruck 33.25, den Lade-Fallback 0 für einen nicht vorhandenen Helfer und JSON-Ausgabe `33.25`. Keine native Automation installiert; kein tatsächlicher input_text-Schreibauftrag im Live-Test. Diese Aktion ist durch den Generator-Regressionstest und die native HA-Ausgabe abgedeckt.
- Projektbaum vor/nach verglichen: alle 79 bisherigen Projekte und alle Ordner exakt unverändert. Ein eigenes gespeichertes Beispiel ergänzt, jetzt 80 Projekte. Beispiel gestoppt, Autostart aus. Keine Geräte geschaltet, keine HA-Zustände geschrieben, keine Freigaben erweitert.
- Ältestes Backup vor 0.1.146 nach konkreter Nutzerbestätigung gelöscht. Nur die drei neueren Vollsicherungen vor 0.1.149, 0.1.148 und 0.1.147 bleiben auf .193; PC- und separate App-Sicherungen erhalten.
