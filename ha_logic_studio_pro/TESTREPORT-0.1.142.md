# Logic Studio Pro 0.1.142 · Prüfbericht

Stand: 1. Dezember 2026.

- Vor Änderung: vollständiges geprüftes Git-Bundle und unverändertes ZIP 0.1.141 in privater PC-Sicherung.
- 150 Node-Tests und 18 Python-Server-Tests erfolgreich. Vollständigkeit aller sechs Kataloge (DE/EN/FR × JS/A), eindeutige IDs, Eingabeprüfung und Erhalt ungespeicherter Entwürfe geprüft.
- Lokaler Chrome: alle 215 JS- und 179 A-Bilder geladen, keine Bildfehler. Suche, Sprachwechsel, leere Trefferliste und Bildvergrößerung geprüft. Layoutkonflikt mit dem Editor-Hauptgrid behoben.
- Die Übersicht verwendet eigene isolierte Blockly-Arbeitsflächen und sichere Beispieldaten. Keine Projektzugriffe, HA-Abfragen oder ausgeführten Aktionen.
- Auf .193 (Port 80): frische HA-Sicherung „Vor Logic Studio Pro 0.1.142 – 2026-12-01“, 362,04 MB, abgeschlossen. Optionen und App-Quelldateien zusätzlich privat gesichert und ZIP geprüft.
- Veröffentlichtes Paket anhand SHA256 geprüft, in der bestehenden lokalen App aktualisiert; Supervisor bestätigt Version 0.1.142 und Zustand started. Optionen stimmen exakt mit der Sicherung überein.
- Alle 394 Bilder im HA-Ingress fehlerfrei geladen. Kategorie Trigger + Suche Hysterese ergeben einen Treffer; Bildvergrößerung visuell bestätigt, DE/EN/FR-Titel geprüft.
- Ungespeicherte Namensänderung am eigenen Beispiel bleibt nach Öffnen/Schließen erhalten; anschließend mit Abbrechen vollständig verworfen. Alle 66 gespeicherten Projekte unverändert vorhanden. Kein Projekt gestartet und keine HA-Aktion für diesen Test ausgeführt.
- GitHub Actions „Logic Studio Pro checks“, Lauf 46741810986, erfolgreich einschließlich Produktions-Docker-Build und headless Blockly-Ausgabe.
- Release-ZIP: 218 Dateien, CRC fehlerfrei, SHA256 `05306768343a60134df1191281647f9ee70e41dc8ce39f2f62868b9db8914359`. Der finale Prüfbericht wird zusätzlich als separates Release-Asset veröffentlicht; das ursprüngliche ZIP bleibt unverändert.
