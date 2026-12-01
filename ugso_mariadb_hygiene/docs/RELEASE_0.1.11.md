# 0.1.11–0.1.13 – Release verification / Veröffentlichungsprüfung

Stand: 01.12.2026. **Veröffentlichung und Nachricht mit 0.1.13 ausdrücklich freigegeben.**
Veröffentlichungsziel laut Nutzer: **UGSo-Sammelrepo `ugso-ha-mqtt-addons`**.
Das separate Fork-Repo bleibt Quell-/Entwicklungsrepo.
Der frühere Halteauftrag wurde nach SQLite-Lesetest und Übersetzungskorrektur
ausdrücklich aufgehoben. Keine Lösch- oder weitere HA-Installationsfreigabe daraus ableiten.

## Datenbankumfang

Die App bietet `db_typ: mariadb|sqlite`. MariaDB ist die Vorgabe. Der SQLite-
Analysepfad aus RS DB Hygiene Manager bleibt erhalten und öffnet die Quelle mit
`mode=ro` und `PRAGMA query_only=1`. SQLite dient zusätzlich intern für App-Caches
und fortsetzbare Prüfpunkte; das bedeutet keinen Wechsel der Recorder-Datenbank.

Lokale Regressionen prüfen SQLite-Analyse, HTTP-/Oberflächenfunktionen und den
Schreibschutz mit künstlichen Daten. Die vollständige SQLite-Löschkette auf echtem
HA ist bisher nicht qualifiziert. Kein Versprechen unveränderter vollständiger
SQLite-Unterstützung aus der bloßen Auswahlliste ableiten. Die MariaDB-spezifischen
Pausen und Abfragelimits sind keine nachgewiesene SQLite-Lastbegrenzung.

## Erneute lokale Prüfung

- 112 Python-Tests erfolgreich, echte isolierte MariaDB 11.4.5 ausschließlich auf
  Loopback-Port 13316. Einschließlich synthetischer Löschtransaktionen,
  Recorder-Aufgaben, Vorschau, Schutz gemeinsam verwendeter Daten,
  Verbindungsabschluss, SQLite und administrativer Rollback-Prüfung.
- SQL-Dump und Client explizit konfiguriert; Wiederherstellungstest nicht übersprungen.
- Alle 14 UI-/DOM-Tests mit künstlicher SQLite-HTTP-Vorschau erfolgreich, keine
  übersprungenen Tests. DOM-Prüfung ersetzt keinen HA-Live-Test.
- Python-Kompilierung und `git diff --check` erfolgreich.
- Keine Kundendaten in Testpaket, Nachricht oder Veröffentlichungs-ZIP aufnehmen.

## Tatsächlicher HA-Prüfstand

- SQLite auf .193 erfolgreich geprüft: Verbindung/Schema 53, Hauptanalyse in
  0,4 Sekunden, 97.208 Zustände, 507 Entitäten und 7.378 Ereignisse. Tabellen,
  Diagramme und Sprachwechsel geprüft, Deutsch wiederhergestellt. Vollsicherung
  1ce26637, Recorder-Konfiguration erhalten, Freigaben aus, keine Löschintegration.
  [Prüfung und Grenzen](SQLITE_LIVE_TEST_193.md).

- MariaDB auf zwei HA-2026.11.3-Installationen, Schema 53; App 0.1.11 startet und
  Verbindung sowie Oberfläche DE/EN/FR funktionieren. Einstellungen erhalten.
- Update auf .197 vorab mit App-Sicherung 99e37247 und zusätzlicher PC-Dateikopie
  gesichert. Options-Hash und Startverhalten nach Update unverändert. Alle vier
  Freigaben aus und Integration durch Benutzer deaktiviert am Ende dieses Tests.
  Dies ist ein zeitpunktbezogener Nachweis, keine Aussage über spätere Nutzeränderungen.
- Pi-Hauptanalyse lesend in 29,8 Sekunden abgeschlossen. Die gesonderte Migration
  erhielt 13 Tabellen; ursprüngliche SQLite-Datei als vorherige Kopie aufbewahrt.
  [Details](RECORDER_MIGRATION_177.md).
- Vorheriger begrenzter Test auf .197: genau eine alte 5-Minuten-Testzeile gelöscht,
  Schutzbestände unverändert. Kein Nachweis beliebiger vollständiger Löschläufe
  und keine allgemeine Freigabe. [Details](DELETE_SMOKE_RESULT_197.md).
- Früherer großer Attributlauf: 1.309.719 Gruppen, 16.700 identische Ausgabezeilen,
  acht beaufsichtigte Abschnitte in 28 Minuten 20 Sekunden. CPU-Stichproben maximal
  8,92 % App und 5,71 % MariaDB; keine Gesamtlastmessung oder CPU-Zusicherung.
  [Details](OUTPUT_TESTS.md).

## Vor Veröffentlichung offen

- Erledigt in lokalem 0.1.12: Hinweisstreifen, Analyse-/Attributdialog passen
  zu SQLite/MariaDB, neutral bei unbekanntem Typ. Keine Änderung von Freigaben,
  Datenbankzugriffen oder Einstellungen. DE/EN/FR geprüft; alle 112 Python-
  und 15 UI-Tests inklusive echter lokaler MariaDB und künstlicher SQLite-HTTP-
  Vorschau bestanden. Benutzer hat auf .193 anschließend 0.1.12 installiert.
- 0.1.12 live: SQLite-Hinweis und Hauptanalyse-Startdialog DE/EN/FR korrekt;
  Dialoge abgebrochen, keine neue Analyse oder Freigabeänderung. Englischer
  Übersetzungsfehler „Attributess“ anschließend in lokalem 0.1.13 korrigiert;
  alle 112 Python- und 16 UI-Tests bestanden. Attributdialog nur lokal geprüft.
  Die Datenbank-Analyse-Messwerte beziehen sich weiter auf 0.1.11.
- README DE/EN/FR und Nachrichtentwurf sind auf den tatsächlichen SQLite-Lesetest
  aktualisiert. Freigabe zur Veröffentlichung 0.1.13 liegt vor.
- Danach Code/Tag/ZIP und Sammelrepo veröffentlichen, CI beobachten. Die neuen
  GitHub-Prüfungen sind vor dem Push noch nicht ausgeführt.
- SQLite-HA-Löschprüfung und vollständige menschliche Sprachprüfung weiterhin
  separat ausweisen. Keine Schemafreigabe über Recorder-Schema 53 hinaus.
- Lokale Installation und Sammelrepo-Installation sind getrennte Apps; keine
  automatische Übernahme von Anmeldung, Regeln oder Prüfpunkten versprechen.

