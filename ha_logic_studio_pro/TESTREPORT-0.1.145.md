# Logic Studio Pro 0.1.145 · Prüfbericht

Stand: 2. Dezember 2026. Vor Änderungen vollständige Git-Bundles von App und Doku geprüft. Auf .193 frische vollständige HA-Sicherung „Vor Logic Studio Pro 0.1.145 – 2026-12-02“ (369,35 MB) abgeschlossen; App-Quellen und Optionen separat unter /share/ugso-before-sequence145 gesichert. Vor Update 69 gespeicherte Projekte erfasst.

180 Node- und 18 Python-Server-Tests erfolgreich. Enthalten: Reihenfolge, abgewartete Aktionen und Pausen, Listensnapshot und Duplikate, Fehlerzweig vor Fortsetzung, Standardabbruch, Fehler im Fehlerzweig, Eingabegrenzen, Abbruch bei Verbindungsverlust auch nach Wiederverbindung, vier aktive Abläufe und Freigabe nach Fehlern. Tatsächlicher Blockly-Generator und QuickJS-Simulation, verschachtelte Schleifen, Kontextprüfung, async-Prozeduren, JS/TS und Speichern/Laden DE/EN/FR geprüft. Echte isolierte QuickJS-Runtime bestätigt Pause, WRITE-Ablehnung und behandelbare HA-Aktionsfehler.

Katalog: 221 Blocks JS und 179 Blocks A pro Sprache. Native Blocks A unverändert. Ein npm-Frontend-Build ist in diesem Quellstand nicht verfügbar (referenziertes tools/build-web.mjs fehlt); die ausgelieferte Oberfläche wird mit einem AST-geprüften Erweiterungswerkzeug aktualisiert. Produktions-Docker-Build und Live-Test werden nach tatsächlichem Abschluss ergänzt.
