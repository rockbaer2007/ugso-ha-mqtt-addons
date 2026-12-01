# Recorder-Migration mit erhaltener Historie – .177, 01.12.2026

## Ergebnis

Home Assistant 2026.11.3 auf Raspberry Pi 5 (.177, HTTP-Port 80) verwendet nun
MariaDB 11.8.9 aus der offiziellen App 4.0.0. UGSo MariaDB Hygiene Manager 0.1.11
läuft mit getrenntem SELECT-Benutzer. Die bisherige Historie wurde vollständig
übernommen und vor sowie nach dem Core-Neustart geprüft. Keine Recorder-Zeile
gelöscht, keine Bereinigungsregel ausgeführt und nichts veröffentlicht.

Die Hygiene-Integration 0.1.11 wurde eingerichtet und geladen geprüft, nach dem
Test wieder deaktiviert; purge/purge_states und die übrigen eigenen Dienste sind
nicht mehr registriert. Alle vier App-Freigaben bleiben false. Die manuelle
Leseanalyse und das Cockpit funktionieren unabhängig von den Löschdiensten.

## Lokale Qualifizierung vor dem Eingriff

- Browserdownload abgeschlossen: 7.385.088 Bytes, SHA-256 identisch zur geprüften
  HA-Kopie `a8a0ca5f157d4910b439a59ae7e764aaca3ac5c738f88f17948597673130ff88`.
  SQLite integrity_check und foreign_key_check bestanden.
- Die MariaDB-DDL stammt aus den versionsgebundenen SQLAlchemy-Deklarationen von
  [Home Assistant 2026.11.3](https://github.com/home-assistant/core/blob/2026.11.3/homeassistant/components/recorder/db_schema.py).
  Quelldatei vor Auswertung mit festem SHA-256 geprüft. Keine Übernahme der
  SQLite-Typnamen als ungenaue MariaDB-Typen: BIGINT, unsigned Hashes, DOUBLE,
  DATETIME(6), Binärdaten, utf8mb4_bin und InnoDB entsprechen dem HA-Schema.
- Vollständiges künstliches Schema mit Daten in allen 13 Tabellen geprüft,
  einschließlich 0,5/33,25, genauer DOUBLE-Darstellung, Mikrosekunden, Unicode,
  NUL/Anführungszeichen, 16-Byte-Kontexten und NULL-Werten.
- Echte private Historiekopie in isolierter Loopback-MariaDB importiert. Für jede
  Tabelle Anzahl und typisierte Zeilen-Hashes identisch, alle Spalten, HA-Indizes,
  Zeitpräzision und Referenzen geprüft. Die Quelldatei blieb unverändert.
- Import in ein nicht leeres Ziel verweigert und dessen vollständigen Bestand
  danach erneut unverändert geprüft. Neue Zustands-ID per HA-SQLAlchemy-Tabelle
  geschrieben, gelesen und zurückgerollt; ursprünglicher Bestand danach identisch.
- Vollständigen MariaDB-Dump in eine neue lokale Datenbank zurückgespielt und
  erneut alle 13 Tabellen geprüft. Private Beweise liegen unter
  `M:/backups/UGSo-177-migration-qualification-20261201/`, keine Kundendaten im Repo.
- 106 bestehende Python-Tests mit echter lokaler MariaDB sowie sechs zusätzliche
  Ablauf-/Rückfalltests bestanden. Letztere prüfen Startreihenfolge, Importfehler,
  teilweise Konfigurationsänderung, ungültige Konfiguration, Fehler nach Neustart
  und Neustartversuch trotz Fehler beim Wiederherstellen.

## Live-Ablauf und Erhalt

Vor Änderung native Vollsicherung **6565f53b**. Danach Core kontrolliert angehalten,
eine frische konsistente SQLite-Schlusskopie erzeugt und nur in das zuvor leere
MariaDB-Ziel importiert. 200 Zeilen pro Batch, 0,1 Sekunden Pause, fünf Sekunden
SQL- und zwei Sekunden Lock-Limit. Kopierprozess mit niedrigerer Priorität.
Keine automatische Wiederholung und kein DROP/DELETE zum Leeren eines Ziels.

Die frische Schlusskopie enthält mehr aktuelle Daten als der zuvor heruntergeladene
Prüfstand; deshalb sind die folgenden Zahlen die maßgeblichen Live-Bestände:

| Tabelle | Übernommene Zeilen |
| --- | ---: |
| states | 30.358 |
| events | 5.764 |
| state_attributes | 813 |
| event_data | 417 |
| states_meta | 38 |
| event_types | 14 |
| recorder_runs | 6 |
| statistics_runs | 4.399 |
| schema_changes | 1 |
| statistics_meta | 0 |
| statistics | 0 |
| statistics_short_term | 0 |
| migration_changes | 0 |

Vor Core-Start alle Werte, Indizes und Beziehungen geprüft. Nur db_url über einen
neuen !secret-Eintrag ergänzt; vorhandene configuration.yaml- und secrets.yaml-Bytes
blieben als Präfix erhalten und sind separat privat gesichert. Bestehende Retention-
und Auto-Purge-Standards unverändert. HA-Konfigurationsprüfung bestanden.

Nach Start schrieb der Recorder in MariaDB bis state_id 141353. Alle zuvor
übernommenen Zeilen und Werte erneut erhalten; auch bei normalen Recorder-
Metadatenfeldern wurden im Vergleich keine Änderungen festgestellt. Die HA-
Verlaufs-API lieferte 1.514 historische Einträge für eine vorhandene Entität.
Gesamtablauf 88 Sekunden. Privater Statusnachweis:
`/share/ugso177-recorder-cutover-20261201/status.json`.

Ursprüngliche SQLite-Datei auf HA erhalten; alle Tabellen weiterhin identisch zur
Schlusskopie. Sie enthält den Stand vor der Umstellung. Neue Recorder-Daten liegen
ab jetzt in MariaDB; die SQLite-Datei wird nicht parallel fortgeschrieben.

## App-, Integrations- und Abschlussprüfung

- Verbindung aus der App erfolgreich: MariaDB, Schema 53; Oberfläche DE/EN/FR
  mit echten Analysedaten geprüft und Deutsch wiederhergestellt.
- Begrenzte manuelle Leseanalyse erfolgreich, **29,8 Sekunden**. Schwere
  Attributanalyse nicht freigegeben. Keine feste CPU-Grenze oder Lastspitze daraus
  ableiten; abschließende Momentaufnahme beider Apps 0,0 % CPU.
- Hygiene-Integration eindeutig eingerichtet, Zustand loaded und alle sechs
  erwarteten Dienste geprüft. Reine Zählvorschau mit nicht vorhandener Test-
  Statistik meldet korrekt „Statistik-ID wurde im Recorder nicht gefunden“.
  Es wurden dafür keine künstlichen Statistiken in die Historie geschrieben.
- Integration danach deaktiviert, Dienste entfernt, alle App-Freigaben aus.
  MariaDB startet automatisch mit dem System; App-Bootverhalten manual erhalten.
- Abschließende Vollsicherung **4d85969e** erstellt. Drei echte vollständige
  HA-Backups erhalten: **0088fbdc, 6565f53b, 4d85969e**. Keine Bereinigung nötig.
  Frühere Teilbackups unangetastet.
- Nach dieser Sicherung App-Verbindung erneut erfolgreich mit Schema 53.
  In einem achtsekündigen Fenster gab es keine natürliche Zustandsänderung;
  das allein ist kein Recorder-Fehler. Deshalb genau ein eindeutig benanntes
  Probeereignis `ugso_recorder_migration_probe` über HAs Ereignis-API gesendet:
  anschließend genau eine passende Zeile in MariaDB gefunden. Kein Geräteservice
  aufgerufen, keine Entität oder Statistik erzeugt und keine Daten gelöscht.
  Privater Nachweis `/config/atlas_backups/ugso177-recorder-after-backup.json`.
- .197 bleibt auf dem zuvor geprüften App-Stand 0.1.10: Zählvorschau 191/0,
  Integration deaktiviert. Kein erneuter Löschlauf oder unnötiger Vollscan.

Diese administrative Einmalübernahme ist keine allgemeine automatische
Migrationsfunktion der App. Home Assistant unterstützt Datenbankmigrationen
[nicht offiziell](https://www.home-assistant.io/integrations/recorder/).
Der konkrete Stand wurde deshalb separat qualifiziert und gesichert. Die benutzten
HA-Schemadeklarationen stehen unter Apache-2.0; das private Werkzeugpaket enthält
Herkunftshinweis und Lizenz sowie die MIT-Lizenz des unveränderten PyMySQL 1.2.4.
