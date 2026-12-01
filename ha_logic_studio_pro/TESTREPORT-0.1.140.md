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

Am 1. Dezember 2026 auf .193 mit dem veröffentlichten ZIP geprüft;
SHA-256 vor Installation identisch, installierte Version 0.1.140 bestätigt.
Verwendet wurden ausschließlich der eigene virtuelle Helfer
`input_boolean.logic_studio_runtime_test` und `sensor.ugso_sensor_state_133`.
Keine physischen Geräte geschaltet und keine Freigaben erweitert.

- Aktionsbestätigung mit aktuellem HA-Feedback erfolgreich; Status `on` und
  Ein-Zweig ausgeführt. Separate Rückmelde-Entität erzeugt erwarteten Timeout.
- Absichtlich unpassende Aktion liefert `action_error`; das Projekt läuft weiter.
  Fehlende Entität führt in den Unbekannt-Zweig.
- Kontrollierte Wertefolge `90, 101, 99, 101`, danach `95, 101`: Schwelle
  über 100 mit Hysterese 5 löst zweimal aus. 99 schaltet nicht erneut scharf,
  95 schon. Haltezeit feuert erst nach ununterbrochenem letzten Zustand 101.
- Pro Wertefolge je ein Entprell- und Drosselaufruf: Drosseln verwendet den
  ersten Wert 90 bzw. 95, Entprellen den letzten Wert 101.
- Gestoppter Entprellfilter erzeugt keine Ausgabe. Insgesamt 15 erwartete
  Protokollzeilen, keine unerwartete Ausgabe.
- Danach nur eigenes Testprojekt gestoppt und dessen Autostart ausgeschaltet.
  Ursprüngliche Zustände und sämtliche Attribute beider Testentitäten
  wiederhergestellt; App-Optionen mit der Sicherung identisch.
- Alle 64 zuvor vorhandenen Projekte weiterhin vorhanden; keine bearbeitet,
  gestartet oder gestoppt. Zwei eigene neue Beispiele bleiben erhalten.

Live geprüft wurden die oben genannten Pfade in Blocks JS. JS-/TS-API,
Reconnect und weitere Grenzfälle sind zusätzlich durch lokale Tests abgedeckt.

## Grenzen

Diese Ergänzung betrifft Blocks JS und JS/TS. Native Blocks-A-Funktionen bleiben
erhalten. Keine neue Integration, keine automatische Rechteerweiterung.
HA-Zielzustände bestätigen keine unabhängige physische Gerätebewegung bei
optimistischen Entitäten. Timeout nimmt keine bereits gestartete Aktion zurück.
Timer und Haltezeiten sind nicht neustartfest; wartende Filter werden bei
Verbindungsverlust verworfen. Laufende Aktionen werden nicht rückgängig gemacht.
