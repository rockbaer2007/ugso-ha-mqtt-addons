# Logic Studio Pro 0.1.145 · Prüfbericht

Stand: 2. Dezember 2026. Vor Änderungen vollständige Git-Bundles von App und Doku geprüft. Auf .193 frische vollständige HA-Sicherung „Vor Logic Studio Pro 0.1.145 – 2026-12-02“ (369,35 MB) abgeschlossen; App-Quellen und Optionen separat unter /share/ugso-before-sequence145 gesichert. Vor Update 69 gespeicherte Projekte erfasst.

180 Node- und 18 Python-Server-Tests erfolgreich. Enthalten: Reihenfolge, abgewartete Aktionen und Pausen, Listensnapshot und Duplikate, Fehlerzweig vor Fortsetzung, Standardabbruch, Fehler im Fehlerzweig, Eingabegrenzen, Abbruch bei Verbindungsverlust auch nach Wiederverbindung, vier aktive Abläufe und Freigabe nach Fehlern. Tatsächlicher Blockly-Generator und QuickJS-Simulation, verschachtelte Schleifen, Kontextprüfung, async-Prozeduren, JS/TS und Speichern/Laden DE/EN/FR geprüft. Echte isolierte QuickJS-Runtime bestätigt Pause, WRITE-Ablehnung und behandelbare HA-Aktionsfehler.

Katalog: 221 Blocks JS und 179 Blocks A pro Sprache. Native Blocks A unverändert. Ein npm-Frontend-Build ist in diesem Quellstand nicht verfügbar (referenziertes tools/build-web.mjs fehlt); die ausgelieferte Oberfläche wird mit einem AST-geprüften Erweiterungswerkzeug aktualisiert. Produktions-Docker-Build und Live-Test erfolgreich, siehe unten.

## Live-Test .193 erfolgreich

- Vollbackup 369,35 MB, `274517bd`; separate geprüfte Quellen-/Optionssicherung unter /share/ugso-before-sequence145. Supervisor bestätigt 0.1.145, started und exakt unveränderte Optionen.
- Funktionsstand `337a5c3340b21e929a8b74ed3ca4fcbda24163f2`: alle 24 aktualisierten Dateien gegen Git-Blob-Prüfsummen geprüft, ausschließlich unter /addons/ha_logic_studio_pro bereitgestellt und normales App-Update ausgeführt. Kein HA-Core-Neustart, keine zusätzlichen Freigaben.
- JavaScript mit zwei eigenen virtuellen Zahl-Datenpunkten: doppelte ID nur einmal, gesetzte Werte 1.25 und 2.25 unmittelbar danach gelesen, Fehler beim zweiten Eintrag behandelt, Ergebnis processed 1 / failed 1, gemessene Pause mindestens 250 ms. Standardabbruch: nur ein Eintrag, dann Handler und gefangener Fehler. Absichtlich unpassende light-Aktion auf eigene Sensor-ID abgefangen, ohne HA-Geräteaktion.
- Tatsächliches Blocks JS: JSON-Entwurf über sichtbaren Import geöffnet; HA-Mehrfachauswahl mit Suche „UGSO 145 Liste“, beide eigenen Sensoren einzeln markiert und gemeinsam übernommen. Mit 0.25 s und fortsetzen: erste ID, behandelter Aktionsfehler, zweite ID, behandelter Aktionsfehler, Abschluss. Mit abbrechen: nur erste ID und Fehlerzweig, kein zweiter Eintrag oder Abschluss. Wieder auf fortsetzen gestellt und erfolgreich abgeschlossen.
- Auswahl, Pause und Modus nach Speichern/Neuladen unverändert. Alle 69 vorherigen Projektnamen erhalten; jetzt 71 gespeicherte Projekte. Beide eigenen Beispiele gestoppt und ohne Autostart. Keine vorhandene Entität verändert; eigene Werte bleiben als Beispiel erhalten.
- GitHub-Prüfung inklusive Produktions-Docker-Build für Funktionsstand erfolgreich, Lauf 46873482453.
- Nach konkreter Nutzerfreigabe ältestes Backup vor 0.1.142 gelöscht; drei neueste vollständige Sicherungen vor 0.1.145/144/143 erhalten. PC-Sicherungen unverändert.

## Doku-Prüfung

Doku-Build und alle Prüfskripte für Navigation, Sprachinventar, technischen/semantischen Inhaltsabgleich mit gebauten Verweisen, Übersetzungen, Doku-Inventar und UIX erfolgreich. 1200 SVG-Dateien auf XML-Gültigkeit und SHA256 geprüft. Je Sprache 400 Tabellenzeilen; neue Schleifenzeile und Erklärungen DE/EN/FR im Browser ohne Seitenüberlauf geprüft. Abschließende Standardvorgabe für die dynamische Aktion auf light.turn_on passend zur Beispiel-ID light.flur abgestimmt; die 180 Node-Tests danach erneut erfolgreich. Doku-Veröffentlichung wird nach tatsächlicher Bereitstellung bestätigt.

Finaler Funktionsstand `18c4d749df3dda77fc75da111ec54035d36cbbb7`: Standardvorgabe auf .193 eingespielt und App neu gebaut. Tatsächlicher Blocks-JS-Lauf am 2. Dezember um 12:51 Uhr erneut erfolgreich bis „finished sequence“, anschließend gestoppt. Optionen erneut exakt mit der Sicherung verglichen, unverändert; App läuft. GitHub-Prüfung inklusive Docker-Build erfolgreich, Lauf 46875067985.
