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
