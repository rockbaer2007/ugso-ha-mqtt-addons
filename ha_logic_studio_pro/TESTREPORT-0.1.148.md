# Logic Studio Pro 0.1.148 · Prüfbericht

2. Dezember 2026. App- und Doku-Git-Bundles vor Änderungen angelegt; HA-Vollsicherung „Vor Logic Studio Pro 0.1.148 – 2026-12-02“ (374,05 MB) auf .193 abgeschlossen. App-Quellen und Optionen zusätzlich unter `/share/ugso-before-selection148` gesichert. Nur .193 als ausdrücklich freigegebenes HA-Testziel verwendet.

## Lokale Prüfung

- 222 Node- und 18 Python-Server-Tests erfolgreich. Neue Tests: Kelvin/Mired, Dezimalwerte und Rundung, Grenzen, ungültige Datentypen, sortierte eindeutige Entitätenlisten, Domänenfilter, READ-Filter, Größenlimits, Transportfehler, JS/TS, tatsächliche Generatoren und QuickJS sowie Blockly-JSON-/XML-Erhalt in DE/EN/FR.
- Neue Registry-Dialoge auch in Blocks JS freigegeben; im Live-Test gefundene bisherige YAML-Beschränkung korrigiert und mit Regressionstest abgesichert.
- Bausteinkatalog: 231 Blocks JS und 185 Blocks A je Sprache. 1248 SVG-Einträge aus den tatsächlichen DE/EN/FR-Definitionen gerendert.
- Ein npm-Frontend-Build ist in diesem Quellstand nicht verfügbar: das referenzierte `tools/build-web.mjs` fehlt. Mitgeliefertes Bundle über AST-geprüfte Werkzeuge erweitert und im echten Browser getestet. GitHub-Prüfungen inklusive Produktions-Docker-Build erfolgreich: 46899655343, 46900304171 und 46901032614.

## Live-Test .193

- Reguläres Update von 0.1.147 auf 0.1.148 und anschließend Neubau für die Dialogkorrektur. Supervisor bestätigt `started`, Version 0.1.148 und exakt unveränderte Optionen. Keine HA-Core-Neustarts.
- JS-Lauf: 4000 K → 250 Mired; 250 Mired → 4000 K; Begrenzung 7000 auf 2000–6500 → 6500. Label liefert die beiden passenden Entitäten; unbekannter Bereich liefert `[]`.
- Tatsächlicher Blocks-JS-Lauf: 250 und 6500, Label mit Domäne `input_boolean` liefert nur `input_boolean.logic_studio_runtime_test`; Geräteauswahl „Home Assistant Supervisor“ liefert `update.home_assistant_supervisor_update`.
- HA-Auswahldialoge für Bereiche, Geräte und Labels geöffnet und anhand vorhandener Namen/IDs geprüft. Importiertes Beispiel gespeichert, nach App-Neubau wieder geöffnet: Felder, Domäne und angeschlossene Werte erhalten.
- Vom Blocks-A-Generator erzeugte native Jinja-Ausdrücke über die echte HA-Template-API gerendert: dieselbe Label-/Geräteliste und dieselben Farbtemperaturen 250/6500. Keine Automation installiert.
- 76 vorhandene Projekte bleiben erhalten, nach drei eigenen Beispielen jetzt 79 Projekte. Darunter ein leeres Blocks-Ausgangsprojekt. Beide tatsächlich ausgeführten Beispiele gestoppt, Autostart aus. Keine Geräte geschaltet, keine HA-Sensorzustände geschrieben und keine Freigaben erweitert.
- Ältestes Backup vor 0.1.145 nach konkreter Nutzerbestätigung entfernt. Die drei Sicherungen vor 0.1.148, 0.1.147 und 0.1.146 erhalten. Eigenes temporäres natives Test-JSON nach der Prüfung entfernt; alle PC-Sicherungen erhalten.

Labels bedeuten ausschließlich direkt markierte Entitäten. Blocks JS: maximal 100 READ-freigegebene Ergebnisse; Blocks A verwendet native HA-Rechte. Farbtemperaturbausteine rechnen nur und erzeugen keine Lichtaktionen. Diese Grenzen sind in DE/EN/FR dokumentiert.
