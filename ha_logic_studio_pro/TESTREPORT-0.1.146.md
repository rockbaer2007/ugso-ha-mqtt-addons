# Logic Studio Pro 0.1.146 · Prüfbericht

Stand: 2. Dezember 2026. Vor Änderungen vollständige Git-Bundles von App und Doku erstellt und geprüft. Frische vollständige HA-Sicherung „Vor Logic Studio Pro 0.1.146 – 2026-12-02“ (370,85 MB) auf .193 abgeschlossen. Quellen und Optionen separat unter /share/ugso-before-math146 gesichert, ZIP-CRC geprüft. Vor Update 71 gespeicherte Projekte im UI erfasst.

198 Node- und 18 Python-Server-Tests erfolgreich. Enthalten: Mittelwertfenster und Aufwärmphase, unabhängige Namen/Projekte, extreme endliche Zahlen ohne Summenüberlauf, ungültige/numerische Zustandstexte, drei Rückgangsmodi, erster Zählerstand, W×Zeit→kWh, linke Methode/Trapezregel, positive/vorzeichenbehaftete Leistung, große Lücken, gleiche/rückläufige Zeit, Unterbrechung durch ungültige Messung, HA-Verbindungsabbruch, Zurücksetzen, Konfigurationswechsel und Ressourcenlimits.

Tatsächlicher Blockly-Generator und QuickJS-Simulation, JS/TS-Typprüfung und virtuelle Uhr sowie Speichern/Laden DE/EN/FR geprüft. Echte isolierte QuickJS-Runtime bestätigt alle vier APIs und Energie-Zeitbasis nach HA-Wiederverbindung. Keine echten HA-Zugriffe in lokalen Tests. Katalog: 225 Blocks JS und 179 Blocks A pro Sprache.

Ein npm-Frontend-Build ist in diesem Quellstand nicht verfügbar (referenziertes tools/build-web.mjs fehlt). Ausgelieferte Oberfläche mit AST-geprüftem Erweiterungswerkzeug aktualisiert; Produktions-Docker-Build und Live-Test erfolgreich, siehe unten.

## Live-Test .193 erfolgreich

- Vollbackup 370,85 MB, `e0b21664`; geprüfte separate Quellen-/Optionssicherung unter /share/ugso-before-math146. Supervisor bestätigt 0.1.146, started und exakt unveränderte Optionen.
- Funktionsstand `7b50293d0a261416a84938bd655ee0b0a2e60f2e`: 24 aktualisierte Dateien gegen Git-Blob-Prüfsummen geprüft und nur unter /addons/ha_logic_studio_pro bereitgestellt. Normales App-Update, kein HA-Core-Neustart und keine zusätzlichen Freigaben.
- JavaScript: Mittelwerte `[10,15,20,30]`; Zähler je Rückgangsmodus `[0,5,0]`, `[0,5,2]`, `[0,5,-103]`. Leistung 1000 → 2000 W über eine ausdrücklich vorgegebene Stunde liefert links 1 kWh und Trapez 1.5 kWh. Ungültiger Messpunkt verwirft Zeitbasis, Summe bleibt. Zurücksetzen liefert beim nächsten Mittelwert 33.25. Vorhandene eigene HA-Testzustände 1.25 und 2.25 lesend abgefragt, Mittelwert 1.75. Reale Pause und Runtime-Uhr: bei 3600 W nach 254 ms Ergebnis 0.000254 kWh. Keine HA-Zustände geschrieben, keine Geräte geschaltet.
- Tatsächliches Blocks JS über sichtbaren JSON-Dialog: Mittelwert 10/15, Zähler 0/1.5, Energie 0 und nach 1008 ms bei 3600 W 0.001008 kWh, danach Zurücksetzen und Mittelwert 33.25. Alle vier neuen Bausteine dargestellt und ausgeführt.
- Namen, Fenster, Zählermodus, Trapezregel, Vorzeichenmodus und Lücke 12.125 s nach Speichern/Neuladen erhalten. Alle 71 vorherigen Projektnamen erhalten; jetzt 73 gespeicherte Projekte. Beide eigenen Beispiele gestoppt und ohne Autostart.
- GitHub-Prüfung inklusive Produktions-Docker-Build erfolgreich, Lauf 46878209216.
- Nach konkreter Nutzerfreigabe Backup vor 0.1.143 gelöscht. Drei neueste vollständige Sicherungen vor 0.1.146/145/144 erhalten, PC-Sicherungen unverändert.

## Lokale Doku-Prüfung

Doku-Build und alle Prüfskripte für Navigation, Sprachinventar, technischen/semantischen Inhaltsabgleich mit gebauten Verweisen, Übersetzungen, Doku-Inventar und UIX erfolgreich. 1212 SVG-Dateien auf XML-Gültigkeit und SHA256 geprüft. Je Sprache 404 Tabellenzeilen; alle vier neuen Mathematikbausteine sowie die Energie-Erklärung DE/EN/FR im Browser ohne Seitenüberlauf geprüft. Vorhandene historische Bilder erhalten. Veröffentlichung auf beiden Domains wird nach tatsächlicher Bereitstellung separat bestätigt.
