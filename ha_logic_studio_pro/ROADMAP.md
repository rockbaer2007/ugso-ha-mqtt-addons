# Roadmap für HA Logic Studio Pro

Offene Aufgaben nach 0.1.130. Die Änderungen stehen im [Changelog](CHANGELOG.md).

## Prioritäten

1. **Blocks-JS-Import weiter verbessern.** Weitere Zuordnungen anhand echter ioBroker-Exporte priorisieren und konkrete Codeanpassungen ausweisen.
2. **Popup „Virtuelle Datenpunkte“.** Einen aufklappbaren Baum nach dem Vorbild von ioBroker `0_userdata.0` vorsehen. Zu jedem Eintrag Name, Datentyp, aktueller Wert und zugeordnete HA-Entität anzeigen. Offene Zuordnungen sichtbar machen und die vorhandenen Optionen zum Zuordnen oder Anlegen eines HA-Helfers einbinden.

Details stehen in der [Blocks-JS-Roadmap](roadmap/blocks.md).

## Für die nächste Arbeitssitzung am 2. Dezember 2026 vorgemerkt

Nutzerwunsch vom 1. Dezember 2026: Die offenen Vorschläge 8–16 erhalten ihre
ursprüngliche Nummerierung. Vorschläge 1–7 sind umgesetzt; diese Liste enthält
nur die noch offenen Erweiterungen.

| Nr. | Blockly-Kategorie | Offener Vorschlag |
| --- | --- | --- |
| 8 | Objekt | Verschachtelte JSON-Pfade lesen, beispielsweise `daten.solar.leistung`, mit Ersatzwert bei fehlendem Pfad. |
| 9 | Logik | Prüfen, ob alle, mindestens eine oder keine der ausgewählten Entitäten einen bestimmten Zustand haben. |
| 10 | Schleifen | Entitätenlisten nacheinander bearbeiten, mit optionaler Pause und Fehlerbehandlung. |
| 11 | Mathematik | Gleitender Mittelwert, Zählerstandsdifferenzen und Energie aus Leistung berechnen, beispielsweise W nach kWh. |
| 12 | Text | Textvorlagen mit benannten Platzhaltern, beispielsweise `Die Leistung beträgt {leistung} W`. |
| 13 | Listen | Entitätenlisten anhand von Bereichen, Geräten oder Labels zusammenstellen. |
| 14 | Farbe | Farbtemperatur-Komfortbausteine in Kelvin und passende Umrechnungen; niedrigere Priorität. |
| 15 | Variablen | Projektvariablen optional über App-Neustarts hinweg dauerhaft speichern und wiederherstellen. |
| 16 | Funktionen | Wiederverwendbare Funktionen mit benannten Eingängen und Rückgabewert definieren und aufrufen. |

### Eigener Doku-Menüpunkt „Bausteinübersicht“

Auf beiden Open-Source-Domains zusätzlich zur vorhandenen App-Übersicht einen
eigenen Menüpunkt unter Logic Studio anbieten. Alle verfügbaren Blocks A und
Blocks JS nach Kategorie als Tabelle mit Bausteinname, Bild und
Funktionsbeschreibung darstellen. Die Dokumentation in DE/EN/FR pflegen;
Bausteinbilder und Beschreibungen mit den tatsächlichen App-Definitionen
abgleichen. Dies ist eine offene Doku-Aufgabe, noch keine veröffentlichte Seite.
