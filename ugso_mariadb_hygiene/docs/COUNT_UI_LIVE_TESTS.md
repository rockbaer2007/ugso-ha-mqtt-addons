# Zählvorschau 0.1.10 und Raspberry-Vorbereitung – 01.12.2026

**Aktueller Folgestand:** Download vollständig geprüft, Migration mit Historie auf
.177 erfolgreich abgeschlossen. Details im [Migrationsnachweis](RECORDER_MIGRATION_177.md).
Die Abschnitte unten dokumentieren die vorangegangenen Prüfschritte chronologisch.

## Lokale Prüfung

Vor Änderungen vollständiges Git-Bundle unter
`M:/backups/UGSo-mariadb-hygiene-before-0.1.10-20261201.bundle` geprüft.
101 Python-Tests mit echter lokaler MariaDB 11.4.5 und 14 UI-Tests bestanden,
einschließlich synthetischer Gesamtvorschau. Neue DOM-Tests prüfen ausschließlich
Zählpayload, doppelte Anfragen, ungültige Antworten, deaktivierte Integration,
Vorschläge, Sprachwechsel und das Verwerfen veralteter Ergebnisse.

## Sicherungen und Testgrenzen

.197: App-Sicherung `50d809dd`, ursprüngliche Version 0.1.8, Einstellungen-Hash
privat gesichert, alle vier Freigaben aus. Frühere HA/MariaDB-Sicherungen erhalten.

.177: manuelle Vollsicherung vom 01.12.2026 09:43, 195.38 MB, einschließlich
Einstellungen und Verlauf, aller sechs bestehenden Apps, Medien, Share und
lokaler Apps. Im Frontend als `Custom backup 2026.11.3` gespeichert.
Offizielle MariaDB-App 4.0.0 installiert, Recorder noch nicht umgestellt.

Nutzerauftrag: Historie erhalten; Migration zuerst prüfen. Home Assistant weist
ausdrücklich darauf hin, dass Datenbankwechsel die Historie verlieren können und
Migration nicht unterstützt wird:
https://www.home-assistant.io/integrations/recorder/

Keine weitere Recorder-Löschung freigegeben. Keine automatische Übernahme einer
leeren Datenbank. Live-Ergebnisse erst nach tatsächlicher Prüfung ergänzen.

## .197 – erfolgreich

App 0.1.10 gestartet; ursprünglicher Einstellungen-Hash unverändert, alle vier
Freigaben aus. Integration 0.1.8 unverändert vorhanden. Bei deaktivierter Integration
verweigert die App die Vorschau mit verständlichem Hinweis.

Nach ausdrücklicher Nutzerbestätigung kurz aktiviert. Die neue Oberfläche zählte
für `sensor.fake_wecker` strikt vor dem 29.11.2026 00:00 CET **191 passende alte
Zeilen, 0 gelöscht**. Ergebnis und Zeitgrenze in DE/EN/FR geprüft; deutsche
Oberflächensprache wiederhergestellt. Integration anschließend wieder deaktiviert;
Frontend bestätigt „Durch Benutzer deaktiviert“. Kein allgemeiner Löschlauf,
keine erneute Vollanalyse und kein HA-Neustart auf .197.

## .177 – Migration noch offen

Vorhandener Recorder verwendet SQLite ohne explizite recorder/db_url-Konfiguration.
Präzisierte Dateigröße: **7.385.088 Bytes, rund 7,4 MB** (nicht 73,9 MB).
Schema 53, letzter state_id bei Prüfung 141189, keine Langzeitstatistikzeile.
Rund 167 GB frei. Konsistente Kopie mit SQLite-Backup-API erstellt, Original
nur lesend geöffnet. Kopien auf HA:

- `/share/ugso-177-before-migration-20261201.db`
- `/config/atlas_backups/ugso-177-migration-copy.bin`

Die Erweiterung `.bin` macht die Kopie im vorhandenen Code-Server-Dateibaum
sichtbar; Inhalt bleibt SQLite. Keine Änderung der laufenden Recorder-Konfiguration.
MariaDB 4.0.0 installiert, noch gestoppt und nicht eingebunden. Eigene App und
Integration auf .177 noch nicht installiert: Pakettransfer zum PC-Port 4192
lief in einen Verbindungs-Timeout; deshalb keine Dateien daraus bereitgestellt.
Der anschließend über Code Server gestartete Download der Historiekopie liegt
auf dem PC bislang nur als `.crdownload` vor und wird nicht als geprüfte Sicherung
oder Migrationsquelle verwendet. Browsersteuerung danach unterbrochen; zur Prüfung
des Downloads an den Nutzer übergeben. Vollsicherung auf HA bleibt erhalten.

Der Nutzer hat ausdrücklich dem eigenen `/config`-Ordner im vorhandenen Studio
Code Server vertraut, damit das Terminal genutzt werden kann. Keine weitere
Sicherheitsfunktion geändert, kein neuer SSH-Dienst oder Netzwerkport auf HA geöffnet.
Zwei HA-Backups sichtbar, daher derzeit keine Bereinigung erforderlich.

## Fortsetzung nach Download-Rückmeldung

Testpaket 0.1.10 per vorhandenem Code-Server-Upload auf .177 übertragen,
SHA-256 geprüft; 45 eigene App-Dateien und 24 eigene Integrationsdateien in
zuvor nicht vorhandene Zielordner geschrieben. Vorhandene Dateien unverändert.
MariaDB 4.0.0 und App 0.1.10 gestartet, alle vier App-Freigaben aus.
Integration nur als Dateien installiert, noch kein HA-Neustart oder Konfigurationseintrag.

Frische MariaDB-Vorgaben enthielten den Benutzernamen `homeassistant`, aber kein
Passwort. Einmalig starke getrennte Anmeldungen für Recorder und `ugso_reader`
erzeugt, per Supervisor-Konfiguration gespeichert; Leser nur mit SELECT-Rechten
auf `homeassistant`. Private Kopie der erzeugten Anmeldungen unter `/share/`
mit Dateimodus 0600. Keine Zugangsdaten ausgegeben oder in dieses Repo übernommen.

Unabhängige Prüfung mit vorhandenem MariaDB-Client: Verbindung als `ugso_reader`
erfolgreich, MariaDB **11.8.9**, Sitzungsmodus `tx_read_only=1`, **0 Tabellen**.
Die leere Zieldatenbank ist erwartbar; der Recorder wurde nicht umgestellt.
Der bisherige App-Test meldete diesen Zustand irreführend als Verbindungsfehler.
Diagnosekorrektur 0.1.11 daher vorbereitet; 106 Python-Tests mit echter lokaler
MariaDB bestanden, 13 UI-Tests bestanden und die optionale Gesamtvorschau übersprungen.

SQLite-Backupkopie auf HA: `PRAGMA quick_check` = `ok`, SHA-256
`a8a0ca5f157d4910b439a59ae7e764aaca3ac5c738f88f17948597673130ff88`.
Exakte Bestände: 30.257 States, 5.723 Events, 808 Attributzeilen, 408 Event-Payloads,
37 States-Metadaten, 14 Event-Typen, 6 Recorder-Läufe, 4.387 Statistik-Läufe,
ein Schema-Eintrag, keine Kurz-/Langzeitstatistiken oder Statistik-Metadaten.
Die zuvor genannte Zahl 141189 ist die höchste state_id, nicht die Zeilenanzahl.
Der laufende Recorder erreichte inzwischen state_id 141237; configuration.yaml
hat weiterhin weder einen recorder-Abschnitt noch db_url.

Die lokale Historiedatei ist weiterhin nur `.crdownload`. Nicht umbenannt,
geöffnet oder als fertige Migrationsquelle verwendet. Rückfrage an den Nutzer,
ob Chrome den Download tatsächlich abgeschlossen oder anderswo gespeichert hat.
Keine Migration, kein Wechsel auf eine leere Datenbank und keine Löschung.

## .177 – 0.1.11 live geprüft

Vor Update native **Vollsicherung 0088fbdc** vom 01.12.2026 10:15:43 CET
erstellt. Supervisor führt diese ausdrücklich als `full`. Die früheren Sicherungen
e07c5643 (25.11.) und 479c7d67 (01.12. 09:43) werden technisch als `partial` geführt;
der frühere Ausdruck „Vollsicherung“ für die per Oberfläche zusammengestellte
479c7d67 war insofern ungenau. Aktuell drei Sicherungen insgesamt, daher nichts
bereinigt. Die neue echte Vollsicherung enthält den eingerichteten Stand.

69 eigene Paketdateien SHA-geprüft aktualisiert, App auf 0.1.11 gestartet.
Options-Hash und configuration.yaml-Hash vor/nach Update identisch. Alle vier
Freigaben aus. Integrationsdateien 0.1.11 vorhanden, aber mangels nötiger
Recorder-Umstellung noch kein HA-Neustart und keine Aktivierung vorgenommen.

App-Knopf **Verbindung prüfen** meldet jetzt korrekt „Datenbank verbunden,
aber das Recorder-Schema fehlt oder ist unvollständig“. EN/FR-Übersetzung an der
laufenden Oberfläche geprüft und DE wiederhergestellt. Keine Tabellen angelegt.
Vollanalyse bewusst nicht gestartet, solange das Ziel keine Recorder-Daten hat.
Abschließende Supervisor-Prüfung: MariaDB und App gestartet, jeweils 0,0 % CPU
als Momentaufnahme; Speicher etwa 77 MB bzw. 41 MB. Kein Belastungstest daraus
ableiten. Einstellungs-/Konfigurationsnachweise privat auf HA erhalten.

.197 unverändert auf dem zuvor geprüften App-Stand 0.1.10, Integration deaktiviert.
Keine weitere Löschzeile und keine Veröffentlichung. Offener Schritt bleibt
die vom Browser vollständig freigegebene Historiekopie auf dem PC und danach
die isolierte Migrationsprüfung. Eine `.crdownload` wird dafür nicht verwendet.
