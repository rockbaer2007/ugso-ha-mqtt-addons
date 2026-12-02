# Logic Studio Pro 0.1.147 · Prüfbericht

Stand: 2. Dezember 2026. Vor Änderungen vollständige Git-Bundles von App und Doku erstellt und geprüft. Frische vollständige HA-Sicherung „Vor Logic Studio Pro 0.1.147 – 2026-12-02“ (372,39 MB) auf .193 abgeschlossen. Quellen und Optionen separat unter `/share/ugso-before-text147` gesichert.

209 Node- und 18 Python-Server-Tests erfolgreich. Enthalten: benannte/wiederholte Platzhalter, Reihenfolge, leere Werte, 0/false/null, fehlende Namen, literale Klammern, Unicode, unveränderte eingesetzte Texte, keine Codeausführung, keine geerbten Schlüssel oder Getter, Datentyp- und Ressourcenlimits. Tatsächlicher Blockly-Generator und QuickJS-Simulation, JS/TS-Typprüfung und native HA/Jinja-Ausgabe geprüft. Zahnrad-Umsortieren sowie JSON-/XML-Speichern/Laden in DE/EN/FR bestätigen erhaltene Namen und Verbindungen. Katalog: 226 Blocks JS und 180 Blocks A je Sprache.

Ein npm-Frontend-Build ist in diesem Quellstand nicht verfügbar (referenziertes `tools/build-web.mjs` fehlt). Ausgelieferte Oberfläche mit AST-geprüftem Erweiterungswerkzeug aktualisiert. GitHub-Prüfung inklusive Produktions-Docker-Build erfolgreich, Lauf 46888283579.

## Live-Test .193 erfolgreich

- 25 Dateien aus Commit `8657e444f0cda14caf3c639e2e1b39a062d977c1` anhand ihrer Git-Blob-Prüfsummen kontrolliert und ausschließlich unter `/addons/ha_logic_studio_pro` aktualisiert. Normales App-Update, kein HA-Core-Neustart. Supervisor bestätigt 0.1.147, started und exakt unveränderte Optionen.
- Tatsächlicher JS-Lauf: `Leistung 33.25 W, Zustand on, 33.25` und `0|false||{missing}|{w}`. Zahlen, wiederholte Namen, unveränderter Text, false, null, fehlende Namen und literale Klammern bestätigt.
- Tatsächlicher Blocks-JS-Lauf mit drei benannten Eingängen: `Leistung 33.25 W · Zustand on · 33.25 · {missing} · {power}`. Natives Zahnrad mit drei Einträgen geöffnet. Vorlage, Namen und angeschlossene Werte 33.25/on/0 nach Speichern und Neuladen erhalten. Beide ausgeführten Beispiele gestoppt, Autostart aus; zusätzlich bleibt das eigene leere Blocks-Ausgangsprojekt erhalten. 73 vorherige Projekte erhalten, jetzt 76 Projekte.
- Der von Blocks A erzeugte native Jinja-Ausdruck wurde über die HA-Template-API auf .193 gerendert: `Leistung 33.25 W, true, , {missing}, {w}`. Keine Automation installiert, keine HA-Zustände geschrieben, keine Geräte geschaltet und keine zusätzlichen Freigaben eingerichtet.
