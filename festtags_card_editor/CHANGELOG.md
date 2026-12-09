# Changelog

## 0.1.14

- Geladene ältere Integrationen ohne Einzelaktionen erkennen und klar auf den nötigen HA-Neustart nach dem App-Update hinweisen.
- Speichern erst nach erneutem Lesen und Abgleich der Einzelaktionen bestätigen. Bei verworfenen Werten oder fehlgeschlagener Rückleseprüfung bleibt der Entwurf erhalten.
- Kompatible Integrationen ab 0.1.13 akzeptieren; normalisierte Uhrzeiten `22:00`/`22:00:00` gleich behandeln.
- Vier Regressionstests und isolierten Browserfall mit alter Integration ergänzt; 54 Python- und 23 JavaScript-Tests erfolgreich.

## 0.1.13

- Steuerung 1–5 mit vorhandenen Zeitplänen, IDs und Pauseneinstellungen erhalten.
- Steuerung 6–9 mit je zwei unabhängigen täglichen Einzelaktionen: Entität, Uhrzeit und Ein/Aus. Keine Anfangs-/Endzeit nötig; unabhängig von der Saison.
- Diskrete HAIR-Codes täglich auch bei bereits gleichem virtuellem Zustand senden, ohne automatischen Schalter-Reset.
- Gespeicherte Ausführungsmerker gegen doppelte Sendungen bei Neuladen und Zeitumstellung; keine nachgeholten oder automatisch wiederholten Fehleraktionen.
- Einzelaktionen im Web-Editor, in den HA-Integrationsoptionen, der Card und dem Sensor für die nächste Schaltung anzeigen.
- Lokale Tests für alle acht Aktionen, Bestandserhalt, Pausieren, Fehlerfälle und Sommer-/Winterzeit ergänzt. Kein IR-Hardwaretest dieser Version.

## 0.1.12

- Tatsächlichen Schneeflocken-Durchmesser von 1 bis 20 CSS-Pixeln einstellen,
  Standard 4 px. Kreisförmige Elemente statt eines schriftabhängigen Punktzeichens.
- Enthält Schneefall trotzdem animieren; vorhandene Flockenzahl, Abdunklung,
  Bilder und sonstige Einstellungen bleiben erhalten.

## 0.1.11

- Schneeflockengröße im Editor als Klein, Mittel oder Groß wählbar.
- Mittel entspricht den bisherigen Größen; bestehende Einstellungen erhalten.
- Enthält die Option Schneefall trotzdem animieren aus 0.1.10.

## 0.1.10

- Editoroption Schneefall trotzdem animieren als ausdrückliche Ausnahme von
  der Browser-/Systemvorgabe Bewegung reduzieren, ausschließlich für diese Card.
- Standard aus; unsichtbare Card und versteckte Seite pausieren weiterhin.
- Vorhandene Hintergründe, Dekorationen, Flockenzahl und Abdunklung erhalten.

## 0.1.9

- Hintergrund- und Dekorationsdateien als feste Auswahllisten statt gefilterter
  Dateivorschläge. Nach Auswahl bleiben alle eingelesenen Dateien verfügbar.
- Bestehende Dateizuordnungen bleiben auch vor erneutem Ordnereinlesen erhalten.
- Auswahl Keine Datei zum Leeren; vorhandene Einstellungen und Dateien unverändert.

## 0.1.8

- Optionale Hintergründe: Aus, Bild/GIF, Schneefall oder Bild mit Schneefall.
- Separate GIF-/Bilddekoration mit Transparenz, Breite und X-/Y-Position.
- Hintergrund ebenfalls mit Transparenz, Größe, Position und Abdunklung einstellbar.
- Eigener Upload-/Dateiordner `background` neben `bilder`; keine Motive im Paket.
- Begrenzter CSS-Schneefall, Pausieren außerhalb des sichtbaren Bereichs,
  Rücksicht auf reduzierte Bewegung. Effekte blockieren keine Bedienelemente.
- GIF-Layer bleiben bei Statusänderungen erhalten; vorhandene Einstellungen
  und Bildzuordnungen unverändert. Effekte standardmäßig aus.

## 0.1.7

- Je Steuerung Statussymbol optional im App-Editor und in den HA-Optionen aktivieren.
- Card zeigt neben dem Namen `mdi:lightbulb` für Ein und
  `mdi:lightbulb-outline` für Aus; unbekannte/nicht verfügbare Zustände mit Warnsymbol.
- Anzeige folgt dem tatsächlichen HA-Zustand, auch bei pausierter Steuerung.
  Statussymbole sind reine Anzeige und lösen keine Schaltbefehle aus.
- Bestehende Einstellungen erhalten; Statussymbol zunächst ausgeschaltet.

## 0.1.6

- Weihnachten heißt jetzt 1. Weihnachtstag; der 26. Dezember heißt 2. Weihnachtstag.
- Stephanstag, Pakjesavond und Epiphanias sind eigenständige Einträge statt
  zusammengefasster Namen. Sinterklaas und Heilige Drei Könige bleiben separat.
- Bestehende Festtags-IDs, Termine, Steuerungen und Bildzuordnungen erhalten.
  Neue Einträge können unabhängig ausgewählt und mit Bildern versehen werden.

## 0.1.5

- Speicher- und Fehlermeldungen bleiben in der oberen Buttonleiste sichtbar.
- Ein durch App-Neustart veralteter CSRF-Nachweis wird nach erneuter
  Administratorprüfung einmalig erneuert; der Entwurf bleibt dabei unverändert.
- Fehlgeschlagene Speicherversuche behalten alle Eingaben im Editor.
- Gleichzeitige doppelte Speicherversuche werden verhindert.

## 0.1.4

- Entitätsauswahl im HA-Stil: aufklappbares Suchfeld, Treffer mit Symbol,
  Anzeigename, Bereich/Gerät und Entitäts-ID sowie markierter aktueller Auswahl.
- Auswahl über × entfernen; Escape, Pfeiltasten und Tab unterstützen die Bedienung.
- Suche berücksichtigt jetzt auch Bereich und Gerätename.

## 0.1.3

- Entitätsauswahl mit sofortiger Suche nach Anzeigename und Entitäts-ID.
- Treffer werden direkt unter dem Suchfeld angezeigt; Groß-/Kleinschreibung
  spielt keine Rolle. Die Suche verändert keine gespeicherte Auswahl.

## 0.1.2

- Eigener Festtags-Card-Editor als HA-App mit Ingress und DE-/EN-Oberfläche.
- Region/Land, jährliche Saisonregeln und fünf unabhängige Zeitpläne.
- Festtagssensoren, Pause-Schalter und Anzeige-Card.
- Eigene Bilder hochladen und pro Land/Festtag zuordnen; keine Bilder im Paket.
- Geprüfte Bildinhalte, Dateierhalt und unveränderte GIF-Animationen.
- App und HA-Steuerung getrennt: Zeitpläne laufen ohne Editor-App weiter.

## Interne Entwicklungsstände 0.1.0 / 0.1.1

- Lokale Erstimplementierung, Kalender-/Laufzeitprüfungen und Schaltversuch auf .193.
- Keine eigenständigen öffentlichen Releases dieser Entwicklungsstände.
