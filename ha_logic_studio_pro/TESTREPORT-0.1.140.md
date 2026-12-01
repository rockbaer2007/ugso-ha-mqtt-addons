# Logic Studio Pro 0.1.140 – Zustandswerkzeuge

## Sicherung und Erhalt

Vor Änderungen: geprüftes vollständiges Git-Bundle und unverändertes ZIP 0.1.139
unter `M:/backups/Logic-Studio-Pro-before-state-tools-20261201/`.
Keine Projekt-/Optionenmigration. Bestehende Bausteine und Freigaben unverändert.

Vor dem HA-Update auf .193: frische Sicherung `22a0dc2f`,
„Vor Logic Studio Pro 0.1.140 – 2026-12-01“, 20:37, 356.57 MB.
HA-Einstellungen/Verlauf, Medien, Share, lokale Apps und alle Apps ausgewählt;
lokaler Abschluss in HA bestätigt. Optionen und ursprüngliche Zustände des
eigenen Testsensors und Testhelfers zusätzlich privat auf .193 gesichert.
Kein Wiederherstellungstest dieser HA-Sicherung.

## Lokale Prüfung

- 121 Node- und 17 Python-Server-Tests erfolgreich, ohne übersprungene Tests.
- Neue Tests: Status on/off/unknown, Aktionsannahme und tatsächliches HA-Feedback
  in unterschiedlicher Reihenfolge, Ablehnung, READ-/WRITE-Verweigerung,
  Timeout ohne Retry oder spätere Erfolgsfortsetzung, anderer Rückmelde-Sensor.
- Haltezeit ohne Startimpuls, Reset bei Zustandswechsel, kein Reset durch reine
  Attributänderung, einmalige Ausführung, Null-Haltezeit und Abmelden geprüft.
- Schwellen über/unter, exklusive Grenzen, Hysterese, erneutes Scharfschalten,
  ungültige Werte und Wiederaufnahme mit gültigem Ausgangswert geprüft.
- Entprellen letzter Aufruf, Drosseln erster Aufruf ohne Nachlauf/Überlappung,
  unabhängige Namen, Stoppen, begrenzte Ressourcen und Verbindungsabbruch geprüft.
- Echter QuickJS-Live-Runner mit isolierten HA-Socket-/HTTP-Antworten:
  Erfolg, Aktionsablehnung ohne Projektstopp, Timeout, Haltezeit/Schwelle,
  Entprellen/Drosseln, READ/WRITE und tatsächlicher Reconnectpfad geprüft.
- Simulator erzeugt ausdrücklich virtuelle Änderungen und verschiebt virtuelle
  Zeit. Kein echter Netzwerk-/Gerätezugriff im Testlauf.
- Alle neun neuen Bausteine speichern/laden in DE/EN/FR mit Entitäts-IDs,
  Dezimalzeiten und Zweigen unverändert. TypeScript-Signaturen geprüft.
- Neuer Wartebaustein in eigener Blockly-Funktion: Definition und Aufruf warten
  korrekt; die Folgeaktion läuft erst nach dem Ergebnis. JS-only-Bausteine
  werden nicht als native Blocks-A-Aktionen interpretiert.
- Lokale Chrome-Oberfläche: Kategorien Aktionen, Konvertierung, Trigger und
  Timeouts mit neuen Bausteinen; Aktionsbausteine in DE/EN/FR sichtbar.

## HA-Prüfung

Live-Prüfung des veröffentlichten Pakets auf .193 steht noch aus.
Vorhandener eigener Helfer `input_boolean.logic_studio_runtime_test` und
`sensor.ugso_sensor_state_133` vorgesehen. Keine physischen Geräte erforderlich.

## Grenzen

Diese Ergänzung betrifft Blocks JS und JS/TS. Native Blocks-A-Funktionen bleiben
erhalten. Keine neue Integration, keine automatische Rechteerweiterung.
HA-Zielzustände bestätigen keine unabhängige physische Gerätebewegung bei
optimistischen Entitäten. Timeout nimmt keine bereits gestartete Aktion zurück.
Timer und Haltezeiten sind nicht neustartfest; wartende Filter werden bei
Verbindungsverlust verworfen. Laufende Aktionen werden nicht rückgängig gemacht.
