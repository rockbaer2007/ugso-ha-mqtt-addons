# Logic Studio Pro 0.1.147 · Prüfbericht

Stand: 2. Dezember 2026. Vor Änderungen vollständige Git-Bundles von App und Doku erstellt und geprüft. Frische vollständige HA-Sicherung „Vor Logic Studio Pro 0.1.147 – 2026-12-02“ (372,39 MB) auf .193 abgeschlossen. Quellen und Optionen separat unter `/share/ugso-before-text147` gesichert.

209 Node- und 18 Python-Server-Tests erfolgreich. Enthalten: benannte/wiederholte Platzhalter, Reihenfolge, leere Werte, 0/false/null, fehlende Namen, literale Klammern, Unicode, unveränderte eingesetzte Texte, keine Codeausführung, keine geerbten Schlüssel oder Getter, Datentyp- und Ressourcenlimits. Tatsächlicher Blockly-Generator und QuickJS-Simulation, JS/TS-Typprüfung und native HA/Jinja-Ausgabe geprüft. Zahnrad-Umsortieren sowie JSON-/XML-Speichern/Laden in DE/EN/FR bestätigen erhaltene Namen und Verbindungen. Katalog: 226 Blocks JS und 180 Blocks A je Sprache.

Ein npm-Frontend-Build ist in diesem Quellstand nicht verfügbar (referenziertes `tools/build-web.mjs` fehlt). Ausgelieferte Oberfläche mit AST-geprüftem Erweiterungswerkzeug aktualisiert. Live-Test und Produktions-Docker-Build werden nach tatsächlicher Prüfung ergänzt.
