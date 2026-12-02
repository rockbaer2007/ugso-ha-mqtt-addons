# Logic Studio Pro 0.1.143 · Prüfbericht

Stand: 2. Dezember 2026. Gesicherte vollständige Git-Bundles von App- und Doku-Repository vor Änderungen.

JSON-Pfad-Tests prüfen verschachtelte Objekte/Listen, Dezimalwerte, Erhalt von null/falsch/0/leerem Text, fehlende Zwischenobjekte, keine Mutation, keine vererbten Schlüssel oder Getter-Aufrufe, Ablehnung ungültiger Pfade und Größenlimits. Tatsächlicher Blockly-Generator, QuickJS-Simulation JS/TS, TypeScript-Prüfung, DE/EN/FR-Speichern/Laden und die echte Live-QuickJS-Runtime ohne HA-Transport sind abgedeckt.

158 Node- und 18 Python-Server-Tests erfolgreich. Die vollständigen Kataloge enthalten pro Sprache 216 JS- und 179 A-Einträge. Insgesamt 1185 SVG-Bilder/Beschreibungen für DE/EN/FR aus den tatsächlichen Definitionen exportiert.

- GitHub Actions „Logic Studio Pro checks“, Lauf 46856914323, erfolgreich inklusive Produktions-Docker-Build.
- .193 nach frischer HA-Sicherung „Vor Logic Studio Pro 0.1.143 – 2026-12-02“ (365,02 MB, 4eadf8ed) und separater privater App-/Optionssicherung mit dem veröffentlichten ZIP aktualisiert.
- Supervisor bestätigt 0.1.143, started und exakt unveränderte Optionen. Alle 66 bisherigen Projektnamen nach Update unverändert vorhanden. Neues eigenes JavaScript-Beispiel „UGSO 143 JSON-Pfad · Beispiel“ gespeichert, gestoppt und ohne Autostart behalten.
- Simulation und tatsächliche Runtime auf .193 bestätigen `[33.25,0.5,99,0,false,"",null]`. Das Beispiel greift nur auf lokale Objektdaten zu, ohne HA-Entitäten zu lesen oder zu verändern. Actual Blockly generation and JS/TS are verified locally; live example uses JavaScript.
- Neuer Block im HA-Katalog über technische ID gefunden: ein Treffer, Bild geladen, Erklärung und Zahlenersatz sichtbar. Alle 395 Bildtypen in DE/EN/FR für die Doku exportiert.
- Nach konkreter Nutzerfreigabe ältestes Backup vor 0.1.140 entfernt; genau die drei neueren Sicherungen vor 0.1.143, 0.1.142 und 0.1.141 behalten.
- Release-ZIP: 225 Dateien, CRC fehlerfrei, SHA256 `bce0548dadf5acddcebedc96017fac8002bbb73377aa944bf6f476946a0402e9`. Finaler Bericht separat als Release-Asset; ursprüngliches ZIP unverändert.

## Doku-Veröffentlichung abgeschlossen

- Doku-Commit `e8804660fabbe3e8553a7e32122d79b376cbcbe6`: eigener Menüpunkt Bausteinübersicht, pro Sprache 395 Einträge in 37 Kategorietabellen mit Bild und Funktionsbeschreibung.
- `npm run docs:build`, Menü-/Sprachinventar, Inhalts- und semantische Prüfungen mit gebauten lokalen Verweisen, Übersetzungs-, Doku- und UIX-Prüfungen erfolgreich. Vorhandene offene Übersetzungsprüfungen außerhalb dieser Änderung bleiben im Doku-Inventar vermerkt.
- 1185 SVG-Dateien auf XML-Gültigkeit und SHA256 geprüft. DE/EN/FR im Browser mit je 395 Tabellenzeilen und Bildern ohne Seitenüberlauf geprüft; neues JSON-Pfad-Bild sichtbar und geladen.
- GitHub-Doku-Build und Bereitstellung auf beiden Domains erfolgreich. Auf jeder Domain alle 1185 öffentlichen SVG-Prüfsummen und neun aktualisierten DE/EN/FR-Seiten geprüft. Die zweite Domain bestätigt exakt den Doku-Commit in deployment.json.
- [Domain 1](https://opensource.ugso-software.de/projects/logic-studio/block-catalog) · [Domain 2](https://ugso-opensource.net/projects/logic-studio/block-catalog). Vorschläge 9–16 bleiben offen; Vorschlag 8 und die Doku-Übersicht sind abgeschlossen.
