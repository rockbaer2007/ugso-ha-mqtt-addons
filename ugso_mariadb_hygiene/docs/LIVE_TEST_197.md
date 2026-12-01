# Testauftrag .197 – ausschließlich lesende Prüfung

Auftrag vom 29.11.2026: Vorher Home Assistant und MariaDB sichern, den lokalen
Teststand installieren und Verbindung, Analyse und Oberfläche prüfen.
Keine Recorder-Daten löschen und bestehende Einstellungen erhalten.

## Vorbereiteter Stand

- Lokaler Quellstand: `3efb598af36a3dbaedcad1c5e106ad18eb269347` (0.1.0).
- Git-Bundle vor der Installation erstellt und verifiziert.
- Z: zeigt auf `\\Homeassistant2\addons`; Homeassistant2 wurde als .197 aufgelöst.
- Neue App kommt in einen eigenen Ordner; vorhandene Apps werden nicht überschrieben.
- Die HA-Integration mit Löschdiensten wird für diese erste Analyseprüfung nicht installiert.
- `loeschen_freigegeben` und `automatik_freigegeben` bleiben auf `false`.
- Recorder-Konfiguration, vorhandene MariaDB-Benutzer und Rechte bleiben unverändert.

## Sicherung

- Native manuelle Sicherung gestartet:
  „Vor UGSo MariaDB Hygiene 0.1.0 – HA und MariaDB – 2026-11-29“.
- Home Assistant, alle Apps einschließlich MariaDB 4.0.0, Medien und Share ausgewählt.
- Ziel: ausschließlich „Dieses System“, keine zusätzlichen Cloud-/SFTP-Übertragungen.
- Supervisor-Aufgabe `a2feeed2`: HA-Konfiguration abgeschlossen; MariaDB-Teilbackup
  um 21:25:30 Serverzeit erfolgreich abgeschlossen. Das laufende Gesamtarchiv
  enthält `core_mariadb.tar.gz` mit 1.747.910.605 Bytes.
- Gesamtsicherung erfolgreich abgeschlossen: `a2feeed2`, 7,46 GB. Native HA-
  Detailansicht bestätigt Einstellungen und Verlauf 2026.11.3 sowie MariaDB 4.0.0.
  Alle Apps, SSL, Medien und Share sind enthalten; verschlüsselt auf diesem System.
- Die offizielle MariaDB-App verwendet für ihre Sicherung Lock-/Unlock-Hooks.
  Es wird kein zusätzlicher Wartungs- oder Löschlauf ausgeführt.

## Noch auszuführen

- Erfolgreichen Backup-Abschluss und enthaltene MariaDB-App dokumentieren.
- App-Dateien bereitstellen, native Installation/Build und lesende Verbindung konfigurieren.
- Verbindung und Schema prüfen; danach Analyse, erhaltene Übersichten und DE/EN/FR.
- Keine Bereinigungsfunktion, keine Änderungen an Aufbewahrung oder Recorder-Purge.

## Linux-Paketvorbereitung 0.1.1

Vor dem Kopieren wurde CRLF im Windows-Arbeitsverzeichnis erkannt. Die Paketierer
normalisieren jetzt ausschließlich generierte Shell-/Docker-Dateien auf LF.
42 App-Dateien wurden in den neuen Ordner Z:/ugso_mariadb_hygiene kopiert und
gegen die erwarteten Bytes geprüft. Der native App-Store erkennt 0.1.1.
Nach konkreter Nutzerbestätigung nativ installiert und gestartet (siehe unten).
Keine Integration mit Löschdiensten bereitgestellt. Beide Freigaben sind false.

## Lesender Konfigurationsbefund

Der Recorder-Hauptblock in configuration.yaml verwendet mysql / core-mariadb /
homeassistant. Zusätzlich ist ein Recorder-Eintrag unter bluetooth vorhanden;
dieser verursacht einen bereits bestehenden HA-Protokollhinweis. Die Datei wurde
nicht verändert. Zugangsdaten werden nicht in diesem Bericht gespeichert.

## Installation und erster Start 0.1.1

- Native lokale App erfolgreich als `local_ugso_mariadb_hygiene` gebaut,
  installiert und gestartet; HA bestätigt Version 0.1.1 und „Wird ausgeführt“.
- Vorhandene MariaDB-Konfiguration nur gelesen; Benutzer, Passwort und Rechte
  der MariaDB-App wurden nicht geändert.
- Ingress-Oberfläche mit UGSo-Kopfbereich, Sprach-/Designbuttons und allen
  bisherigen Übersichtsreitern geladen. Beide Löschfreigaben sind aus.
- Verbindung und Analyse noch nicht erfolgreich: Der Browser liefert beim
  Auslesen des vorhandenen Passwortfelds einen maskierten Platzhalter. Dieser
  wurde zunächst versehentlich als App-Passwort gespeichert. MariaDB meldet
  entsprechend „Access denied“. Es wurden keine Recorder-Daten verändert.
- Der anschließende Versuch einer direkten Übernahme per Zwischenablage wurde
  durch ein geöffnetes Chrome-Erweiterungsfenster unterbrochen. Die tatsächliche
  Anmeldung muss noch in die neue App übernommen und gespeichert werden; danach
  Verbindung, vollständige Analyse und DE/EN/FR auf echten Daten prüfen.
- Keine Löschintegration installiert, keine Löschfunktion verwendet und keine
  Recorder-/Aufbewahrungseinstellungen geändert. HA wurde nicht neu gestartet.

## Nach manueller Passwortspeicherung erneut geprüft

Der Nutzer meldete die Passwortspeicherung und bestätigte beide Löschsperren.
Nur die neue App wurde neu gestartet, damit Supervisor die gespeicherten Optionen
in den Container übernimmt. Home Assistant und MariaDB wurden nicht neu gestartet.

### Verbindung und Analyse

- Ziel im nativen Optionsformular: `core-mariadb:3306`, Datenbank und Benutzer
  jeweils `homeassistant`. Beide Löschfreigaben weiterhin nachweislich aus.
- Verbindungsprüfung nach App-Neustart erneut fehlgeschlagen. Das MariaDB-
  Serverprotokoll meldet weiterhin `Access denied` für `homeassistant` vom
  App-Container. Netzwerk/Server sind erreichbar; Passwort oder hostbezogene
  Kontoberechtigung werden vom Server zurückgewiesen. Welche dieser Ursachen
  zutrifft, ist mit diesem Befund allein nicht entschieden.
- Analyse samt Attribut-Analyse ausdrücklich über die Oberfläche gestartet;
  scheitert bereits am Verbindungsaufbau. Keine auswertbaren Echtdaten vorhanden.
- Keine weiteren Passwortübernahmen, Benutzer-/Rechteänderungen oder Löschläufe.

### Oberfläche

- Cockpit, Analyse, Entitäten, Events, Statistik ohne Entität, Empfehlungen,
  Regeln und Prognose lassen sich öffnen. Tabellen und lokale Standardregeln
  erscheinen; echte Kennzahlen/Diagramme bleiben mangels Analyse ungeprüft.
- Sprachwechsel DE/EN/FR und Hell/Dunkel/Auto funktionieren. Anschließend wieder
  DE und Auto eingestellt. Keine fachlichen Regeln oder Optionen geändert.
- Offene Mängel: EN übersetzt Auto fälschlich mit „Car“; dynamische Hinweise und
  mehrere Hilfetexte bleiben gemischtsprachig; FR übersetzt den Produktnamen
  uneinheitlich. Im hellen Design ist die Beschriftung von „Analyse starten“
  kontrastarm. Deshalb keine vollständige Oberflächenfreigabe.
- Der Browser meldet außerdem Fehler aus einer Chrome-Erweiterung und der
  HA-Frontend-IndexedDB; diese sind kein belegter Fehler im App-JavaScript.

Offen bleiben ein vom Server akzeptierter Zugang und danach die vollständige
Analyse-/Diagrammprüfung sowie die genannten Übersetzungs-/Kontrastkorrekturen.

## Verbindung repariert und Echtdaten gelesen

Die abschließende Diagnose ersetzt die obige vorläufige Fehlerzuordnung:

- Der HA-2026.11.3-Recorder verwendet SQLAlchemy mit MySQL/MariaDB und utf8mb4.
  Die MariaDB-App 4.0.0 erstellt konfigurierte Benutzer als `Benutzer@%`.
  Ein generelles Zugriffsverbot für andere App-Container besteht dort nicht.
- Ein Vergleich innerhalb von .197 bestätigte weiterhin einen wörtlich gespeicherten
  Passwortplatzhalter in der Hygiene-App. Das echte Passwort wurde nicht ausgegeben,
  in Shellargumente eingefügt oder auf dem PC gespeichert.
- Beim separaten MariaDB-CLI-Test störten lokale Clientvorgaben; mit `--no-defaults`
  funktionierte der vorhandene MariaDB-Zugang. Das war ein Diagnose-Clientproblem,
  kein zusätzlicher Fehler des Datenbankkontos oder des HA-Recorders.
- Vor der Korrektur eigene lokale App-Sicherung erstellt: `2277c951`,
  „Vor UGSo MariaDB Anmeldungskorrektur 0.1.1 - 2026-11-29“.
  Die vorher geprüfte HA-/MariaDB-Gesamtsicherung `a2feeed2` bleibt erhalten.
- Ausschließlich `db_passwort` der Hygiene-App direkt innerhalb von .197 aus der
  vorhandenen MariaDB-Konfiguration übernommen. Alle anderen Optionswerte vor und
  nach der Übernahme auf Gleichheit geprüft; beide Löschfreigaben false.
- Nur die Hygiene-App neu gestartet. Verbindungstest danach erfolgreich:
  `mariadb · Verbindung erfolgreich · Schema 53`.
- Hauptanalyse in 35,5 Sekunden; anschließend Zuwachs und Bestand verarbeitet.
  Bestand meldet 4.462 Entitäten. Cockpit zeigt Kennzahlen und echte Ringdiagramme.
- Verbleibender Fehler in 0.1.1: `schema_changes.changed` wird von MariaDB als
  datetime geliefert und kann deshalb nicht im JSON-Strukturstand gespeichert
  werden. Kennzahlen funktionieren, die Strukturansicht ist noch nicht freigegeben.
- 0.1.2 konvertiert native DATETIME-Ergebnisse wie SQLite in Text. Regressionstest
  mit Mikrosekunden und echter DATETIME-Spalte im lokalen MariaDB-Testbestand:
  alle 30 Python- und 5 UI-Tests erfolgreich, ohne ausgelassene Python-Tests.
  Keine Testdatenbanken zurückgeblieben; lokalen Testserver wieder beendet.
  Live-Prüfung von 0.1.2 steht noch aus. EN/FR-/Kontrastmängel bleiben offen.
- Keine Änderungen an HA-Konfiguration, MariaDB-Konto, Passwort oder Rechten,
  keine Recorder-Löschung und keine Löschintegration.

Geprüfte Primärquellen:

- [HA Recorder 2026.11.3](https://github.com/home-assistant/core/blob/2026.11.3/homeassistant/components/recorder/core.py)
- [MariaDB-App 4.0.0: Benutzer und Rechte](https://github.com/home-assistant/app-mariadb/blob/4.0.0/mariadb/rootfs/etc/s6-overlay/s6-rc.d/mariadb-post/run)
- [Supervisor: Optionen und App-Neustart](https://contributors.home-assistant.io/apps/supervisor-api/apps/)

## Gesicherter Übergabestand auf Nutzerwunsch

Der Nutzer beendet die Sitzung; Teststand auf .197 ausdrücklich stehen lassen.

- Installiert und laufend bleibt 0.1.1 mit reparierter Anmeldung und eingelesenen
  Echtdaten. Beide Löschfreigaben aus, keine Löschintegration.
- 0.1.2 ist lokal getestet, als ZIP gesichert und mit vier geänderten Dateien in
  Z:/ugso_mariadb_hygiene vorbereitet, aber nicht installiert oder gestartet.
  Keine Update-/Neuaufbauaktion ausführen, bevor der Nutzer fortsetzen möchte.
- ZIP: M:/backups/UGSo-mariadb-hygiene-manager-0.1.2-local-test.zip.
- Vorherige bereitgestellte App-Dateien zusätzlich gesichert unter
  M:/backups/UGSo-mariadb-hygiene-0.1.1-staged-before-0.1.2.zip.
- Git-Bundle vor der Korrektur:
  M:/backups/UGSo-mariadb-hygiene-manager-before-connection-fix-20261129.bundle.
- Fortsetzung: 0.1.2 nach Freigabe aktualisieren; Haupt- und Attribut-Analyse
  einschließlich Struktursnapshot auf .197 prüfen. Danach EN/FR-/Kontrastmängel.
  Bestehende Anmeldedaten nicht erneut aus maskierten Browserfeldern übernehmen.
- Nichts veröffentlicht. Lokaler MariaDB-Testserver ist beendet; keine künstlichen
  lokalen Testdatenbanken zurückgeblieben. Alle HA-Backups erhalten.

## Fortsetzung am 30.11.2026 – 0.1.2 vom Nutzer installiert

- Native HA-Seite bestätigt installiert und laufend: 0.1.2. Verbindungstest
  weiterhin erfolgreich mit Schema 53; keine erneute Anmeldeübernahme.
- Beide Löschfreigaben in der Oberfläche aus. Keine Löschintegration installiert.
- Strukturansicht erfolgreich: Stand 30.11.2026 00:05, 4.414 registrierte
  Recorder-Metadatensätze, ca. elf Millionen Zustände und geschätzte 5,0 GB
  Tabellengröße. Schemaänderung 53 wird mit Datum angezeigt. Der DATETIME-Fehler
  ist im echten Betrieb behoben. Die Zahlen sind ein Analysezeitpunkt, keine
  Behauptung eines unveränderlichen Datenbestands.
- Hauptkennzahlen vorhanden; vollständige Attributanalyse meldet Fehler 1969,
  `max_statement_time exceeded`. Keine erneute belastende Wiederholung derselben
  Gesamtgruppierung gestartet.
- Ursache im Code: einmalige Gruppierung des gesamten Recorders nach Attribut
  und Entität. Zusätzlich schloss eine verschachtelte Abfrage den äußeren
  Streaming-Cursor der Metadatenliste; dadurch fehlten spätere neueste Zustände.
- Lokale Korrektur 0.1.3: Gruppierung je metadata_id, einschließlich verwaister
  und NULL-IDs. Den neuesten Zustand für alle Entitäten prüfen. Lesende Sessions
  und Zeitlimit bleiben unverändert; keine DB-Indizes oder Serveroptionen ändern.
- Neuer Vergleichstest gegen SQLite prüft Gruppierung, Tage und freie Attribute,
  einschließlich gemeinsam genutzter Attribute und neuester Zustände mehrerer
  Entitäten. 31 Python- und 5 UI-Tests erfolgreich; lokaler MariaDB-Testserver
  beendet, keine synthetischen Testdatenbanken zurückgeblieben.
- Zusätzliche lokale App-Sicherung vor der Korrektur erfolgreich: `e2aadd81`,
  „Vor UGSo MariaDB Attributkorrektur 0.1.3 - 2026-11-30“.
- Anschließend nach konkreter Nutzerfreigabe 0.1.3 installiert und gestartet.
  Verbindung weiter erfolgreich, keine Anmeldung geändert.
- Hauptanalyse am 30.11.2026 um 09:22 erfolgreich in 34,9 Sekunden, 4.434 Entitäten.
  Attributanalyse ab 09:22:45; nach knapp einer Minute erst 36 von 4.386 IDs.
- Nutzer meldet bis zu 80 Prozent CPU-Last sowie Betätigung eines Fingerbots und
  eines Zigbee-Steckers. Ein ursächlicher Zusammenhang oder auslösender
  Schaltbefehl ist nicht nachgewiesen; keine Zigbee-/MQTT-Einstellungen geändert.
- Eigene Hygiene-App umgehend gestoppt. Native HA-Ansicht bestätigt 0.1.3
  „Gestoppt“. Keine vollständige Attributanalyse qualifiziert. Keine weiteren
  produktiven Lasttests, kein HA-/MariaDB-Neustart und keine Löschintegration.
- Separater kleiner SELECT-Vergleich war bereits beendet. Ein vorhandener
  Recorder-Index wird verwendet; Voraggregation war nicht durchgehend schneller.
  Keine Indizes oder MariaDB-Serveroptionen geändert.

## Lokaler Lastschutz 0.1.4

- Git-Sicherung vor Änderungen: M:/backups/UGSo-mariadb-hygiene-manager-before-load-limits-20261130.bundle.
- Automatische Analysen und schwere Attribute standardmäßig aus, auch bei alten
  Optionen ohne neue Schlüssel. Separater Abbruch, Pausen, fünf Sekunden SQL-Limit
  und drei Minuten kooperatives Budget für Analyse-Jobs. Keine feste CPU-Quote.
- Große Analysen sind damit noch nicht garantiert vollständig ausführbar.
  Wiederaufnehmbare kleine Zeilenblöcke und eine Live-Lastmessung bleiben offen.
- Lokale Tests verwenden ausschließlich künstliche Daten und Loopback.
  39 Python-Tests (einschließlich MariaDB 11.4.5) und fünf UI-Tests erfolgreich;
  zusätzlich Python-Kompilierung und git diff --check. SQL-Zeitüberschreitung
  mit SELECT SLEEP(6) gegen das fünfsekündige Sessionlimit geprüft.
  0.1.4 ist nicht auf .197 installiert; dort bleibt 0.1.3 gestoppt.
- Anmeldedaten, HA-/MariaDB-Backups, Optionen und abgeschlossene Ergebnisse erhalten.
  Übersetzungs- und Kontrastmängel des Altbestands weiter offen. Nichts veröffentlicht.

## Fortsetzbare Attributblöcke 0.1.5 – nur lokal

- Sicherung: M:/backups/UGSo-mariadb-hygiene-manager-before-resumable-scan-20261130.bundle.
- MariaDB: höchstens 500 States über den Primärschlüssel pro Block, neueste
  Attribute über maximal 100 Metadatensätze. Kein GROUP BY über alle States einer Entität.
- Cursor und Gruppen je Block atomar im eigenen SQLite-Zwischenstand. Abbruch
  nach einem gespeicherten Block und Fortsetzung gegen MariaDB 11.4.5 geprüft;
  Ergebnis identisch mit neuem vollständigen Testlauf, keine doppelt gezählten Gruppen.
- Alter fertiger Cache bleibt während Abbruch erhalten. Neue States oberhalb der
  Start-ID-Grenze gehen in den nächsten Scan. NULL-/verwaiste IDs und geteilte
  Attribute mit der SQLite-Referenz verglichen. Fremde/alte/fertige Checkpoints
  werden verworfen und neu aufgebaut; keine Anmeldedaten oder Attribut-JSONs darin.
- Ein aufgedeckter offener Handle beim Lesen ungültiger alter Cachedateien ist
  korrigiert; der atomare Austausch funktioniert damit auch unter Windows.
- 40 Python- und fünf UI-Tests erfolgreich, Python-Kompilierung und Diff-Prüfung.
  Lokale synthetische Testdatenbanken werden bereinigt, lokaler Testserver beendet.
- Separater Start-/Fortsetzen-Knopf mit DE/EN/FR nur bei Attributfreigabe.
- Weder CPU-Quote noch Transaktions-Snapshot: Änderungen/Purges während eines
  längeren Scans bleiben möglich. Hauptanalyse noch nicht fortsetzbar.
- Kein Zugriff auf .197 in diesem Arbeitsschritt, keine Installation oder
  Veröffentlichung. Dort bleibt 0.1.3 gestoppt; alle Freigaben/Einstellungen erhalten.

## Installation 0.1.5 auf .197 – Start, Verbindung und Oberfläche

- Nutzerfreigabe „leg los“ nach konkreter Frage zu Sicherung, Update und Prüfung
  ohne Analyse oder Löschfreigaben. Keine neue Vollanalyse oder Belastungsprobe.
- Eigene App-Sicherung `cfcfded2`, Name „Vor UGSo MariaDB Hygiene 0.1.5 - 2026-11-30“:
  erfolgreich, ca. 43,95 MB; Backup-Details bestätigen App 0.1.3.
  Vorhandene HA-/MariaDB-Vollsicherung und andere Sicherungen bleiben erhalten.
- Bisherige bereitgestellte Dateien zusätzlich gesichert als
  M:/backups/UGSo-mariadb-hygiene-0.1.3-staged-before-0.1.5.zip, CRC geprüft.
- 44 App-Dateien nach Z:/ugso_mariadb_hygiene kopiert und per Hash verifiziert;
  keine vorhandenen Zusatzdateien entfernt. Keine Integrationsdateien installiert.
- Lokalen Katalog neu eingelesen, natives HA-Update von 0.1.3 auf 0.1.5 ausgeführt.
  Native Info bestätigt 0.1.5 und „Wird ausgeführt“.
- Vorher-/Nachher-Prüfsumme bestätigt Erhalt aller bisherigen Optionen einschließlich
  der Anmeldung; kein Passwort aus einem maskierten UI-Feld gelesen oder neu gesetzt.
- `analyse_automatisch`, `attribut_analyse_freigegeben`, `loeschen_freigegeben` und
  `automatik_freigegeben` sind false bzw. ohne gespeicherten Wert wirksam false.
  Systemstart, Watchdog, automatische Updates und Seitenleistenschalter unverändert aus.
- Verbindung über „Verbindung prüfen“ erfolgreich: mariadb, Schema 53. Keine Analyse.
  Startprotokoll zeigt keine gestartete Analyse; Abbruchknopf und Attributstart ausgeblendet.
- Cockpit zeigt erhaltene Kennzahlen und Ringdiagramm aus dem Stand 30.11.2026 09:22.
  Keine Behauptung neuer Analysewerte. DE/EN/FR schalten um; abschließend wieder DE.
  Offener EN-Fehler: Auto-Darstellungsmodus heißt „Car“. Weitere Altübersetzungen und
  heller Kontrast bleiben Gegenstand späterer Nacharbeit.
- Nach neu geladener nativer App-Info im Leerlauf abgelesen: 0,1 Prozent App-CPU,
  ca. 98 MB App-RAM. Einzelner Zeitpunkt, kein Belastungstest und keine Zusage
  zur gesamten Hostlast oder zu Lastspitzen während einer späteren Analyse.
- Recorder-Warnungen zu auto_purge und purge_keep_days 7 sind unverändert. Kein
  Recorder-/MariaDB-/HA-/Zigbee-/MQTT-Neustart und keine Änderung dieser Einstellungen.
- Noch offen: kurzer freigegebener Attributlauf mit Lastbeobachtung, Abbruch und
  Fortsetzung auf .197. Dafür keine Freigabe in diesem Schritt erteilt. Nichts veröffentlicht.

## Attribut-Kurztest auf .197 – Abbruch und Fortsetzung

- Anschließend Nutzerfreigabe „mach weiter“ für den angekündigten Kurztest.
- Frische App-Sicherung `8355124a`, Name „Vor UGSo Attribut-Kurztest 0.1.5 - 2026-11-30“.
  Frühere Voll-/App-Sicherungen erhalten. Keine Löschintegration installiert.
- Nur `attribut_analyse_freigegeben` vorübergehend true gesetzt. Supervisor-Optionen
  werden hier erst beim Containerstart in /data/options.json übernommen; deshalb
  nur die eigene Hygiene-App neu gestartet. HA/MariaDB/Zigbee/MQTT nicht neu gestartet.
- Ausgangswerte: App-CPU 0,0 Prozent, MariaDB 0,03 Prozent; App-RAM ca. 98 MB.
- Nur separaten Attributknopf verwendet, keine Haupt-/Vollanalyse gestartet.
  Serverprotokoll: erster Lauf 14:56:46,107 bis 14:56:56,604 (ca. 10,5 s), zweiter
  Lauf 14:58:26,642 bis 14:58:39,161 (ca. 12,5 s). Beide explizit abgebrochen.
- Drei Stichproben je Lauf, gemeldet durch Supervisor-App-Statistiken:
  erster Lauf App 0,31/0,99/0,0 Prozent, MariaDB 0,24/0,26/0,08 Prozent;
  zweiter Lauf App 0,8/0,85/1,16 Prozent, MariaDB 0,15/0,17/0,09 Prozent.
  App-RAM ca. 98–101 MB. Keine Aussage über gesamte Host-CPU oder Spitzen zwischen
  Stichproben; kein vollständiger Scan und keine langfristige Lastqualifizierung.
- Nach jedem Abbruch eigene App-Sicherung zur beweisbaren Checkpoint-Prüfung:
  `356e2b5f` (Zwischenstand 1), `c8db1f08` (Zwischenstand 2).
  Lokale Kopien M:/backups/UGSo-attribute-test-0.1.5-checkpoint-1.tar und -2.tar.
  Nur data/attribute.db.scan daraus in eigene lokale SQLite-Dateien gelesen.
- Verifiziert: gleiche Zielkennung, Startzeit und obere ID-Grenze 352237907;
  Cursor steigt von 341723768 auf 341733768, Gruppen von 1.817 auf 3.649.
  Beide complete=0 und phase=states. Damit Fortsetzung desselben Scans bestätigt;
  kein fertiger Attributcache publiziert. Metadaten-/Abschlussphase noch nicht live geprüft.
- Nach Test Attributfreigabe auf false zurückgesetzt, alle sonstigen Optionen
  einschließlich Anmeldung per Prüfsumme unverändert. Nur Hygiene-App neu gestartet,
  beide Analyseknöpfe für laufenden Job/Attribute ausgeblendet. App bleibt im Leerlauf.
- Aufgefallen: UI zeigt mehrere Minuten Laufzeit bei wenigen echten Sekunden;
  vermutlich Uhrabweichung, noch zu prüfen. Nach zweitem Abbruchdialog erst nach
  Neuladen korrekte Anzeige. Serverlog und Checkpoints belegen korrektes Stoppen.
- Alle Freigaben abschließend aus. Nichts gelöscht oder veröffentlicht.

## Lokale Korrektur 0.1.6 – noch nicht auf .197

- Git-Sicherung vor Änderung:
  M:/backups/UGSo-mariadb-hygiene-manager-before-status-fix-20261130.bundle.
- API liefert die Laufzeit aus monotoner Serveruhr; Frontend verwendet keine
  Differenz aus Browserzeit und Job-Startzeit mehr. Cache-/Datumsangaben unverändert.
- Abbruchanfrage ohne blockierendes alert; Button zeigt Anfrage bis zur nächsten
  Statusmeldung. Abgebrochener bzw. budgetbedingt angehaltener Lauf neutral anzeigen.
- Statusabfragen serialisiert; Timer wird auch bei Fehlern neu gesetzt. Nach
  Abbruch Status sofort abfragen, ohne Neuladen der Seite.
- EN-Darstellungsmodus heißt nun Auto statt Car. Neue Texte DE/EN/FR vorhanden.
- 41 Python-Tests einschließlich MariaDB 11.4.5 und zehn UI-/DOM-Tests erfolgreich,
  darunter vollständige Loopback-Vorschau ohne Zugriff auf HA sowie gezielte Tests
  mit abweichender Browseruhr, Abbruch und fehlgeschlagener Statusanfrage.
- Python-Kompilierung und Diff-Prüfung erfolgreich. Lokale Testdienste werden
  beendet und künstliche Datenbanken bereinigt. Checkpoint-Format nicht verändert.
- Kein Zugriff/Update auf .197 in diesem Schritt. Dort läuft weiterhin 0.1.5
  ohne Analysefreigaben und ohne Löschintegration. Nichts veröffentlicht.

## Live-Prüfung 0.1.6 auf .197

- Nutzer bestätigt „ja“ zur Sicherung, Aktualisierung und kurzem Abbruchtest.
  App-Sicherung `e373ac09` vor dem Update; bisherige Quellen als
  M:/backups/UGSo-mariadb-hygiene-0.1.5-staged-before-0.1.6.zip gesichert (CRC geprüft).
- 44 Quelldateien nach Z:/ugso_mariadb_hygiene bereitgestellt und Hash geprüft,
  keine Zusatzdateien entfernt. Nutzer meldet währenddessen „ist aktualisiert“.
  Kein zweites Update ausgelöst; native HA-Info und CLI bestätigen 0.1.6 laufend.
- Options-Prüfsumme vor/nach Update identisch, Anmeldung unverändert. Nur Attribute
  für den Test temporär freigegeben und eigene App zum Einlesen neu gestartet.
- Ein kurzer Attributlauf, keine Hauptanalyse: Serverlog 15:17:32,789 bis
  15:17:41,422, ca. 8,6 Sekunden. UI zeigt zunächst 0 s, dann 8 s statt mehrerer Minuten.
- Nach Klick „Analyse abbrechen“ kein JavaScript-Dialog. Ohne Neuladen sofort
  „Analyse angehalten“ und Hinweis auf gespeicherte Blöcke. Abbruchknopf ausgeblendet,
  Fortsetzen wieder bedienbar. Damit Laufzeit und verzögerte Endanzeige live korrigiert.
- Drei CPU-Stichproben: Hygiene-App 0,67/0,97/0,0 Prozent, MariaDB 0,11/0,17/0,04
  Prozent. App-RAM ca. 99 MB. Keine Langzeit-/Hostlast- oder Volllaufqualifizierung.
- Eigene Fortschrittssicherung `f5775134`; lokale Kopie
  M:/backups/UGSo-attribute-test-0.1.6-checkpoint.tar und eigene ausgelesene SQLite-Datei.
  Gegen letzten 0.1.5-Zwischenstand gleiche Zielkennung, Startzeit und obere ID 352237907.
  Cursor nun 341740268, 4.677 Gruppen, complete=0, phase=states. Vorhandener Scan
  wurde fortgesetzt; weiterhin kein fertiger Attributcache veröffentlicht.
- Freigabe abschließend false gesetzt, komplette Options-Prüfsumme wieder identisch.
  Nur eigene App neu gestartet. Keine HA-/MariaDB-/Zigbee-/MQTT-Neustarts.
- Nach vollständigem Laden EN mit „Auto“ geprüft, abschließend DE wiederhergestellt.
  Verbindung erneut erfolgreich mit Schema 53. App im Leerlauf, keine laufende Analyse,
  Attributknopf ausgeblendet. Andere Analyse- und Löschfreigaben unverändert aus.
- Beim Öffnen mitten im App-Neustart können externe UI-Assets fehlen; Sprachbuttons
  waren zunächst ohne Wirkung und funktionierten nach regulärem Neuladen nach dem
  Neustart. Das betrifft nicht den erfolgreich ohne Neuladen geprüften Abbruch.
- Keine Löschintegration installiert, nichts gelöscht oder veröffentlicht.

## Drei-Minuten-Abschnitt auf .197 – 0.1.6

- Nutzerfreigabe „leg los“ zum angekündigten vollständigen Analyseabschnitt bis
  zum Drei-Minuten-Limit. Keine Freigabe zum automatischen Fortsetzen weiterer Abschnitte.
- Vorherige App-Sicherung `a998be22`, „Vor UGSo 0.1.6 Drei-Minuten-Test - 2026-11-30“.
  Nur Attribute vorübergehend freigegeben und eigene App zum Einlesen neu gestartet.
- Start über separaten Attributknopf. Serverlog 15:31:38,122 bis 15:34:38,123:
  automatisches Ende nach 180,001 Sekunden mit „Analyse nach drei Minuten beendet;
  keine automatische Wiederholung“. Kein manueller Abbruch. UI zeigt sofort
  angehaltenen Lauf und ermöglicht manuelle Fortsetzung.
- Separate Statistikbeobachtung über Supervisor mit konservativem Lastwächter:
  Bei mehr als 25 Prozent Hygiene-App- oder 50 Prozent MariaDB-App-CPU wäre nur
  die Hygiene-App gestoppt worden. Der Wächter hat nicht ausgelöst.
- Je 23 Stichproben innerhalb der ersten 180 Sekunden: Hygiene-App min. 0,68,
  max. 1,51, Mittel 1,063 Prozent; MariaDB min. 0,16, max. 0,86, Mittel 0,365 Prozent.
  Maximaler App-RAM 105.484.288 Bytes. Insgesamt 74 Stichproben einschließlich
  Nachlauf; API-Latenz verlängert die Messung auf ca. 292 Sekunden, nicht die Analyse.
  Keine feste CPU-Quote, keine Aussage zur gesamten Hostlast oder zu ungemessenen Spitzen.
- Vollständige Messdaten lokal gesichert:
  M:/backups/UGSo-db-three-minute-stats-20261130.json.
- Nach Ende Attributfreigabe false, komplette Options-Prüfsumme wieder identisch.
  Nur eigene App neu gestartet. Automatische Analysen und beide Löschfreigaben
  blieben aus. UI bestätigt keine laufende Analyse und ausgeblendeten Attributknopf.
- Anschließende App-Sicherung `71026fa2`, „Nach UGSo 0.1.6 Drei-Minuten-Test - Fortschritt“;
  lokale Kopie M:/backups/UGSo-attribute-test-0.1.6-three-minute.tar und ausgelesene SQLite-Datei.
  Gleiche Zielkennung, Startzeit und obere ID 352237907 wie vor dem Test. Cursor
  steigt von 341740268 auf 341904268, Gruppen von 4.677 auf 30.613.
  complete=0 und phase=states, weiterhin kein fertiger Attributcache publiziert.
- Zeitlimit und Erhalt des Fortschritts sind damit live geprüft. Gesamter Scan
  einschließlich Metadaten-/Abschlussphase bleibt offen. Im Herzschlag steht noch
  „0 Zuordnungen“, obwohl die Block-ID weiterläuft; Fortschrittsbeschriftung nacharbeiten.
- Keine HA-/MariaDB-/Zigbee-/MQTT-Neustarts, keine Löschintegration, nichts gelöscht.
- Zusätzlich Nutzerwunsch zur späteren Veröffentlichung im Sammelrepo, wertschätzender
  Nachricht an Andreas Felsch und ausdrücklicher Würdigung der hervorragenden
  RS-Vorarbeit in der Doku dauerhaft in ROADMAP.md festgehalten. Noch nichts versendet/veröffentlicht.

## Vollständiger Attribut-Lesetest – Laststopp am 30.11.2026

- Auftrag „mach die tests und dann geh die löschfunktion an“. Vorbereitete temporäre
  Teststeuerung auf dem PC geprüft, fünf isolierte Tests erfolgreich.
- Frische eigene App-Sicherung `4647ed6e`, „Vor UGSo vollständigem Attributtest 0.1.6 - 2026-11-30“.
- Einmalig bestehende App-Anmeldung aus dieser Sicherung im Arbeitsspeicher der
  vorhandenen SSH-App verwenden, ausschließlich am festen eigenen App-Host.
  Keine neue Anmeldung, kein Token im Browser oder im Testprotokoll speichern.
- Nur Attributanalyse vorübergehend freigeben; automatische Analysen und beide
  Löschfreigaben bleiben aus. App 0.1.6 und bestehende Einstellungen erhalten.
- Nach regulärem 180-Sekunden-Stopp 30 Sekunden Ruhe, dann den Checkpoint fortsetzen.
  Bei anderen Fehlern keine Wiederholung. Maximal sechs Stunden Testdauer.
- Lastwächter stoppt ausschließlich die Hygiene-App bei über 25 Prozent eigener
  oder über 50 Prozent MariaDB-App-CPU. Keine feste CPU-Quote oder Aussage über
  sämtliche ungemessenen Spitzen. HA, MariaDB, MQTT und Zigbee nicht neu starten.
- Fortschritt ohne Zugangsdaten unter `/share/ugso-db-fulltest-20261130/progress.json`;
  Datei `STOP` im selben Testordner beendet den Ablauf nach dem nächsten Prüftakt.
- Reguläre Pausen und erneuter Start mehrerer Abschnitte bestätigt.
  **Vollständiger Abschluss ist noch nicht bestätigt.** Der gesicherte Endstand
  und die zurückgesetzten Freigaben sind im folgenden Abschnitt dokumentiert.
- Löschänderungen 0.1.7 bleiben separat lokal; siehe [Löschprüfbericht](DELETE_TESTS.md).

### Ergebnis und gesicherter Abschlussstand

- 64 Segmente, davon 63 reguläre Zeitlimit-Stopps mit Pause und Fortsetzung.
  Gesamtdauer der Teststeuerung rund 3 Stunden 46 Minuten. Keine SQL-Fehlermeldung
  als Abbruchursache: Der externe Lastwächter stoppte im 64. Segment die Hygiene-App.
- Die letzte Stichprobe ist absichtlich unvollständig, weil der Wächter nach der
  eigenen App-Prüfung stoppte: **893 Hygiene-Proben, Maximum 25,23 Prozent**;
  **892 MariaDB-Proben, Maximum 5,43 Prozent**. Das sind App-Metriken, keine gesamte Hostlast.
- Danach Attributfreigabe false und übrige Optionen per Prüfsumme unverändert.
  Nur eigene App neu gestartet. Nachsicherung `1c1d068c`, „Nach UGSo vollständigem
  Attributtest 0.1.6 - Fortschritt“. Keine Löschintegration, nichts gelöscht.
- Lokale Sicherung `M:/backups/UGSo-attribute-fulltest-0.1.6-20261130.tar`;
  vollständige Messdaten `M:/backups/UGSo-db-fulltest-20261130.json`.
- SQLite-Zwischenstand per `integrity_check` bestätigt: cursor=upper=352237907,
  meta_cursor=9048, 4.440 Metadatensätze, 1.309.719 Gruppen, phase=output, complete=0.
  Es gibt noch keinen veröffentlichten fertigen Attributcache auf .197.
- Damit sind alle Quellblöcke bereits gelesen. Die lokale Ausgabe war noch nicht
  pausierend/fortsetzbar genug. Korrektur ausschließlich lokal in 0.1.7 vorbereitet;
  vorhandener Zwischenstand wird weiterverwendet, keine erneute vierstündige Lesephase nötig.
- Abschließende Browserkontrolle: 0.1.6 läuft im Leerlauf, Attributknopf ausgeblendet,
  Lösch-/Automatik-Sperren sichtbar; Verbindung erneut erfolgreich mit Schema 53.
- Lokale Prüfung der korrigierten Abschlussphase: [OUTPUT_TESTS.md](OUTPUT_TESTS.md).

## 0.1.7 – gespeicherten Abschluss erfolgreich fortgesetzt

- Nutzerfreigabe für Update und Fortsetzung auf .197; Einstellungen erhalten,
  nichts löschen und keine Löschintegration installieren.
- Vor Update Sicherung `0f1ffa5b`, vor Test `ee07834c`, nach Abschluss `05481d9d`.
  Alte App-Dateien zusätzlich auf dem PC gesichert; nur 44 eigene App-Dateien aktualisiert.
- Acht Abschnitte in 28 Minuten 20 Sekunden einschließlich Pausen/Nachsicherung.
  1.309.719 Gruppen vollständig verarbeitet; 16.700 Cache-Zeilen exakt wie lokale
  Referenz, keine doppelten Schlüssel, beide SQLite-Dateien intakt, complete=1.
- Je 112 CPU-Stichproben: App höchstens 8,92 Prozent, MariaDB 5,71 Prozent.
  Externer Wächter musste nicht eingreifen; keine Aussage über gesamte Hostlast.
- Vollständige Options-Prüfsumme einschließlich Anmeldung identisch zum Stand vor
  Update. Analyse-/Attribut-/Lösch-/Automatik-Freigaben wieder false, App gestartet.
  boot=manual, watchdog=false, auto_update=false unverändert.
- Verbindung in der Oberfläche erneut erfolgreich (Schema 53), Cockpit geladen.
  Keine Löschintegration installiert und keine Recorder-Daten gelöscht. Keine HA-,
  MariaDB-, MQTT- oder Zigbee-Neustarts. Noch keine Veröffentlichung.
- Nicht fatale PyMySQL-Warnung bei Cursor-Freigabe nach geschlossenem Socket im
  Protokoll beobachtet; trotz vollständigem Ergebnis vor Veröffentlichung beheben.
  Details und private Nachweise: [OUTPUT_TESTS.md](OUTPUT_TESTS.md).

## 0.1.8 – Verbindungsabschluss geprüft

- Mit Nutzerfreigabe auf .197 aktualisiert; Sicherungen `8f5c8506` vorher und
  `9fc2141e` nachher. Alle Einstellungen einschließlich Anmeldung erhalten.
- Fünf erfolgreiche Verbindungsprüfungen über HA-Ingress, Schema 53.
  Keine PyMySQL-Warnung oder Tracebacks seit dem neuen App-Start um 20:31:23.
  Ältere Fehler aus 0.1.7 bleiben im historischen Protokoll sichtbar.
- Cache und Abschlussdatei per SHA-256 bytegenau unverändert; kein langer
  Attributscan wiederholt, kein Analysejob aktiv, alle Freigaben false.
- Keine Datenlöschung oder Löschintegration, keine Veröffentlichung. Einzelne
  CPU-Stichprobe: App 1,95 Prozent, MariaDB 0,03 Prozent; keine Lastmessreihe.
- Grenzen und vollständige Nachweise: [CONNECTION_CLEANUP_TESTS.md](CONNECTION_CLEANUP_TESTS.md).

## Löschtest vorbereitet, nicht ausgeführt

- Nutzerauftrag: begrenzten Test vorbereiten, vorher sichern, Einstellungen erhalten;
  nichts löschen und keine Löschintegration installieren.
- Sicherung `99208f81`: HA, MariaDB und eigene App, 6.811.893.760 Bytes.
  PC-Kopie und Archivinhalt geprüft; physische MariaDB-Tabellen vorhanden.
  Keine Wiederherstellungsprüfung auf HA durchgeführt.
- Vollständige Options-Prüfsumme einschließlich Anmeldung unverändert. Cache
  und Abschlussdatei bytegenau erhalten; alle Freigaben aus, Integration fehlt.
- Vorgeschlagen: höchstens eine alte Kurzzeitstatistikzeile von `sensor.fake_wecker`,
  strikt vor 29.11.2026 00:00 MEZ. Keine Regel oder Dienstmaske aktiviert.
- Bestandsansicht zeigt die Testentität; Zahlen stammen aus Analyse 30.11.09:22,
  keine frische Recorder-Löschvorschau. SQL-Vorlage nur lesend vorbereitet, nicht ausgeführt.
- Nach Sicherung Verbindung/Schema 53 und aktive Sperren in der UI bestätigt.
  [Konkreter Entwurf mit Grenzen und offenen Voraussetzungen](DELETE_SMOKE_PLAN_197.md).

## Frische Zählvorschau für sensor.fake_wecker

- 30.11.2026 20:50 MEZ, ausdrücklicher Nutzerauftrag, vorhandener MariaDB-Client.
  Server bestätigt schreibgeschützte Transaktion; nur SELECTs, danach ROLLBACK.
- `core-mariadb:3306`, `homeassistant`, Server-ID 1, Schema 53, Metadaten-ID 2425.
- 729 Kurzzeitzeilen, davon 192 vor 29.11.2026 00:00 MEZ; daneben 60 Langzeitzeilen
  und 53 States. Erster Kandidat ID 48063804 vom 28.11.2026 08:00 MEZ.
- Exakte Werte des ersten und zweiten Kandidaten privat gesichert. Finale Abfrage
  samt Optionsvergleich 0,057 Sekunden. Kein neuer Vollscan.
- Einstellungen unverändert, alle Freigaben aus, keine Löschintegration, nichts gelöscht.
  Kein Integrationstest oder Löschauftrag; Details im [Testplan](DELETE_SMOKE_PLAN_197.md).

## Erster freigegebener Ein-Zeilen-Test erfolgreich

- Frische Sicherung 298705aa (HA, MariaDB, eigene App); Integration 0.1.8 installiert,
  YAML unverändert, Konfigurationsprüfung und ein HA-Neustart erfolgreich.
- Echte Recorder-Zählvorschau: 192 Kandidaten, 0 Änderungen. Danach genau ein
  Schreibaufruf mit maximal einer Zeile: ID 48063804 entfernt, Rest 191.
- Alle übrigen alten Kurzzeitwerte sowie die gezielt gesicherten Metadaten-,
  Langzeit-, State- und Nachbarzeilen unverändert. Recorder schreibt weiter.
- Neue Integration danach deaktiviert, Löschdienste nicht mehr registriert.
  Alle App-Freigaben aus und Optionen einschließlich Anmeldung unverändert.
- [Umfang, Nachweise und Grenzen](DELETE_SMOKE_RESULT_197.md). Keine Veröffentlichung
  und keine Freigabe für einen weiteren oder allgemeinen Löschlauf.
