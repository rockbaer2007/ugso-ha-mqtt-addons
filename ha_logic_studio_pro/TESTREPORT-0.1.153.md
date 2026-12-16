# Prüfbericht 0.1.153 · HA-Template-Editor

Stand: 16.12.2026. **Lokal und auf .193 unter HA 2026.12.2 geprüft.**

## Sicherungen

- Ausgangsquelle, vorbereiteter 0.1.152-Diff und Git-Bundle unter
  `M:\backups\Logic-Studio-Pro-templates-20261216` gesichert.
- Frische HA-Vollsicherung auf .193: `21d51657`,
  „Vor Logic Studio Pro 0.1.153 - HA-Template-Editor - 2026-12-16“,
  384,14 MB, HA Core 2026.12.2. App-/Core-Information separat gesichert.
- Ausgangspunkt war die vom Nutzer installierte 0.1.152. Für isolierte Tests
  wurden eigene Template-/Package-Dateien eingebunden. Andere Konfiguration,
  vorhandene Projekte und Runtime-Freigaben wurden erhalten.

## Lokale Ergebnisse

- **279 Node-Tests erfolgreich**, einschließlich bestehender Runtime-/Blockly-/
  Funktionsplan-Prüfungen und neuer Template-Compiler-/Baumtests.
- **36 Python-Tests erfolgreich**, einschließlich Server, Dateiänderungen,
  Konfigurationsprüfung/Rücknahme, Jinja-Parser und HTTP-Schreibfreigabe.
- Alle **49** Sensor-/Binärsensor-Einträge aus der vom Nutzer bereitgestellten
  `template.yaml` ohne Änderung bytegleich durch die Vorschau geführt.
  **37** Zustandsvorlagen als einzelne Funktionsbausteine erkannt; komplexe
  Vorlagen bleiben Code. Die Originaldatei wurde nicht verändert.
- Importierte Berechnungen gegen ursprüngliche Jinja-Ergebnisse verglichen:
  Addition, Reihenfolge von Rundung/Division, Ein/Aus-Auswahl, Attribut und Vergleich.
- Kein Ausführen von Jinja durch die App. Live-Vorschau wird nur an HA übergeben.
- Dateiziele auf tatsächlich eingebundene Quellen beschränkt; Pfadwechsel,
  doppelte IDs, fremde Dateiversion, Cross-Origin-POST und fehlende Schreibfreigabe
  abgewiesen. Vorhandene Unique-IDs bleiben erhalten.
- Anhängen an Package ohne Template-Abschnitt und an vorhandene Template-Liste;
  optionale Felder ergänzen/entfernen, fehlender abschließender Zeilenumbruch,
  Erhalt anderer Package-Abschnitte und Kommentare geprüft.
- Browser lokal: Ordnerbaum im Projektstil, vorhandene Templates öffnen,
  berechnete Bausteine anzeigen, Entwurf speichern und Vorher-/Nachher-Vorschau.
- Dynamische Höhe: Arbeitsbereich entspricht der Fensterhöhe, freie Höhe wird
  der Zeichenfläche zugeordnet. 1024 × 768 und 390 × 844 ohne horizontalen
  Überlauf; einklappbare Seitenflächen.
- DE/EN/FR mit sichtbaren Schaltflächen nach abgeschlossenem Sprachwechsel geprüft.
- Doku-Build DE/EN/FR erfolgreich (VitePress, 131,15 Sekunden).
- Python-/JavaScript-Syntax und `git diff --check` erfolgreich.
- Lokaler Docker-Daemon nicht erreichbar. Der Container wurde stattdessen
  erfolgreich auf .193 gebaut, gestartet und nach Korrekturen erneut geprüft.

## Live-Test auf .193

Mit Nutzerbestätigung wurde der neue HA-Konfigurationsmount aktiviert und die
App-Option `template_editor_write` vorübergehend eingeschaltet. Vier eigene
Beispiele wurden angelegt. Keine physischen Geräte wurden geschaltet.

| Fall | Geprüftes Ergebnis |
| --- | --- |
| Bestehende Include-Liste | Neuer Sensor angehängt, kein `template:`-Wrapper, Originalsensor unverändert |
| Bestehendes Package ohne Templates | Bisheriger `input_number` samt Optionen erhalten, ein `template:`-Abschnitt ergänzt |
| Bestehendes Package mit Templates | Sensor angehängt, genau ein `template:`-Abschnitt, vorhandener Sensor unverändert |
| Neue Package-Datei | Automatisch eingebunden, Wurzel `template:` genau einmal |

HA lieferte **33.25**, **41.25**, **51.5** und **63.75** für die vier neuen
Templates. Nach Änderung des eigenen Eingangs von **5.25** auf **7.5** wechselte
der bestehende Testsensor automatisch von **6.25** auf **8.5**. Eingang anschließend
auf **5.25** zurückgesetzt. Live-Vorschau und grafisch eingelesene Konstante
zeigten ebenfalls **33.25**.

Eine externe Kommentaränderung nach dem Öffnen wurde beim Prüfen abgewiesen.
Nach **Datei neu einlesen** blieben Kommentar und **63.75** erhalten. Die eigene
Konfliktmarkierung wurde anschließend entfernt. Unique-IDs und ursprüngliche
Template-Einträge blieben unverändert.

Im Live-Test erkannte Fehler vor Veröffentlichung korrigiert:

- HTTP ohne `crypto.randomUUID`: vorhandene kompatible ID-Funktion wiederverwenden;
  zusätzlicher Regressionstest erfolgreich.
- Wertefeld und YAML: direkte Eingaben sofort synchronisieren, ohne Fokusverlust.
  Der echte Speicherlauf bestätigte den Dezimalwert.
- Nach Codeänderung alten Funktionsplan nicht versehentlich zurückschreiben;
  ausdrückliches Neueinlesen des Plans und der Quelldatei geprüft.

Die DE/EN/FR-Bedienung, der Containerstart sowie die zentrale HA-Bereitschaft
auch ohne laufende Projekte und nach Neuaufbau wurden geprüft. Ein zusätzlicher
physischer Geräte-/Wiederverbindungstest wird nicht behauptet; diese Fehlerfälle
sind durch die lokalen Runtime-Tests abgedeckt.

**Erhaltung:** Export vorher/nachher verglichen. Alle **82** bisherigen Projekte
und **fünf** Ordner byte-/datengetreu erhalten, Expertenoption unverändert.
Vier neue Beispiele sind ausdrücklich gekennzeichnet. Die bisherigen App-Optionen
bleiben gleich; die zusätzliche Template-Schreibfreigabe wurde wieder ausgeschaltet.
Abschließende HA-Konfigurationsprüfung erfolgreich.

## YAML-Kontrolle vor dem Speichern

„YAML-Code anzeigen“ auf .193 in DE/EN/FR geprüft: schreibgeschütztes Popup
mit vollständiger geplanter Zieldatei, vorhandenen Einträgen und Dateipfad.
Der SHA-256 der Include-Datei blieb beim Öffnen unverändert:
`d3d407fa661aa67f17045d09eadc983092a5552a4409b86fcb2f58221dd4365a`.
Prüfung bei ausgeschalteter Schreibfreigabe. Die Richtung der Übernahme ist
mit „Code → Bausteine“ und „Bausteine → Code“ ausdrücklich beschriftet.
