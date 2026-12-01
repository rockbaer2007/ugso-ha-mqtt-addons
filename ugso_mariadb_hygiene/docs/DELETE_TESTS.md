# Lokale Löschprüfung 0.1.7

Stand 30.11.2026. Ausschließlich künstliche Recorder-Daten, SQLite und portable
MariaDB 11.4.5 auf `127.0.0.1:13316`. Keine Löschintegration auf .197 installiert,
keine Recorder-Daten dort gelöscht. Damaliger Stand: 0.1.6. Inzwischen ist 0.1.8
auf .197 geprüft; nach gesondertem Auftrag ein einzelner bestätigter Löschtest
durchgeführt und Integration danach deaktiviert. Dieser Abschnitt beschreibt
weiterhin die ursprünglichen lokalen Tests. [Live-Ergebnis](DELETE_SMOKE_RESULT_197.md).

## Sicherung und Prüfumfang

Vor den Änderungen: verifiziertes Git-Bundle
`M:/backups/UGSo-mariadb-hygiene-manager-before-full-test-20261130.bundle`.
85 Python-Tests erfolgreich, davon 33 neue Lösch-/Anbindungstests, fünf Tests
für die temporäre Teststeuerung und sechs für den fortsetzbaren lokalen Abschluss.
Zehn UI-/DOM-Tests einschließlich vollständiger synthetischer Vorschau mit allen
Ansichten, Diagrammen und DE/EN/FR ebenfalls erfolgreich. Syntax- und Diff-Prüfung bestanden.

- Vorschau verändert keine Quelltabelle und keinen Recorder-Cache.
- Explizite Auswahl, unbekannte Namen und exakte Zeitgrenze; andere Entitäten,
  andere Tabellen und Daten direkt auf der Grenze bleiben erhalten.
- Mehrere Pakete mit 500 Zeilen, Grenze 501 bei 503 künstlichen Datensätzen.
- Gemeinsam genutzte Eventdaten und Attribute bleiben erhalten, solange eine
  andere Zeile darauf verweist; neueste States und Verweise ohne Zeitstempel geschützt.
- Fehler im zweiten Paket: erstes Paket samt Nutzdaten bleibt bestätigt;
  aktuelles Paket wird zurückgerollt. Bereits entfernte Nutzdaten sind zuvor
  aus dem Recorder-Cache entfernt. Kein automatischer Wiederholungsversuch.
- Fehler beim Commit: keine Cache-Eviction, Rollback erhält alle betroffenen Daten.
- Die tatsächliche SQLAlchemy-Adapterklasse läuft gegen lokale MariaDB;
  fünf Sekunden Abfrage- und zwei Sekunden Sperrwarte-Limit geprüft.
  Die Einstellungen gelten nur je Anweisung und bleiben danach unverändert.
- Vollständiger SQL-Dump vor dem Löschen, Wiederherstellung in eine zweite
  künstliche Datenbank, Vergleich sämtlicher Werte in neun Recorder-Tabellen.
- Statistik-Metadaten erst nach leerer Kurzzeit- **und** Langzeitstatistik entfernen.
  Andernfalls Metadaten erhalten und im Ergebnis/Protokoll ausweisen.
- App verteilt MariaDB-Aufträge auf maximal 500 Zeilen und pausiert außerhalb
  des Recorder-Threads. Überdimensionierte direkte Löschaufrufe werden abgewiesen.
  Dienstmaske und Standardaufrufe verwenden ebenfalls 500; DE/EN/FR erläutern die Grenze.
- Hauptschalter aus: manueller API-Aufruf startet keinen Lösch-Worker.

Die Recorder-Aufgabe wird im Test mit der tatsächlichen Task-Methode und
Cachepflege, aber simuliertem HA-Rahmen ausgeführt. Das ersetzt keine Prüfung
einer installierten Integration samt echter Recorder-Warteschlange.

## Abgleich mit den Herstellerquellen

- [HA 2026.11.3 Recorder-Aufgaben](https://github.com/home-assistant/core/blob/2026.11.3/homeassistant/components/recorder/tasks.py)
- [HA 2026.11.3 Statistik und Kurzzeit-Cache](https://github.com/home-assistant/core/blob/2026.11.3/homeassistant/components/recorder/statistics.py)
- [HA 2026.11.3 Statistik-Metadaten](https://github.com/home-assistant/core/blob/2026.11.3/homeassistant/components/recorder/table_managers/statistics_meta.py)
- [MariaDB: Einstellungen je Anweisung](https://mariadb.com/docs/server/reference/sql-statements/administrative-sql-statements/set-commands/set-statement)

SQL-Zeitlimits sind keine CPU-Quote und kein garantiert sekundengenauer Abbruch.
Die Integration nutzt Recorder-internen Code; HA-Updates müssen erneut geprüft werden.

## Vor echten Löschläufen weiterhin offen

- Konkreter Ein-Zeilen-Test inzwischen mit gesonderter Nutzerfreigabe ausgeführt:
  [DELETE_SMOKE_PLAN_197.md](DELETE_SMOKE_PLAN_197.md). Ziel ist ausschließlich
  eine alte 5-Minuten-Statistikzeile des künstlichen Sensors `sensor.fake_wecker`.
  Genau eine Zeile entfernt, anschließend Integration deaktiviert;
  [Ergebnis](DELETE_SMOKE_RESULT_197.md). Keine Freigabe für weitere Zeilen.
- Korrigierte Abschlussphase 0.1.7 auf .197 erfolgreich geprüft; Nachweise in
  [OUTPUT_TESTS.md](OUTPUT_TESTS.md). PyMySQL-Warnung in 0.1.8 lokal behoben;
  Verbindungsabschluss danach auf .197 ohne neue Warnung geprüft, ohne langen Scan.
- Frische Hauptanalyse, konkrete kleine Auswahl und Vergleich von Vorschau und
  tatsächlich gewählter Datenbank. Hauptanalysen sind noch nicht fortsetzbar.
- Erst danach separat über Installation und einen konkret begrenzten HA-Test
  entscheiden. Vor realem Löschen HA und MariaDB frisch sichern.
- Eine vollständige Wiederherstellung auf HA selbst und Belastung während echter
  Recorder-Löschaufträge sind noch nicht geprüft. Keine Veröffentlichung.
