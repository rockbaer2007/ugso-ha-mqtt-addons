# 0.1.11 – Release preparation / Veröffentlichungsvorbereitung

Stand: 01.12.2026. **Nicht veröffentlicht; keine Nachricht an Upstream gesendet.**
Veröffentlichungsziel laut Nutzer: **UGSo-Sammelrepo `ugso-ha-mqtt-addons`**.
Das separate Fork-Repo bleibt Quell-/Entwicklungsrepo.
Nutzerauftrag: Veröffentlichung und Nachricht zurückhalten, SQLite auf .193 zuerst
prüfen, sobald der Nutzer diese Instanz als bereit meldet. Kein weiterer HA-Zugriff
oder Löschlauf durch diese lokale Vorbereitung.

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

- .193: auf Bereitschaftsmeldung warten; frisch sichern, tatsächlichen SQLite-
  Recorder und kompatibles Schema prüfen. Zunächst nur Verbindung, Analyse und
  Oberfläche; keine Löschfreigaben oder Löschläufe automatisch aktivieren.
- Nach dieser Prüfung README DE/EN/FR, diesen Bericht und Nachrichtentwurf auf den
  tatsächlich erreichten Umfang aktualisieren; erneute Freigabe zur Veröffentlichung.
- Danach Code/Tag/ZIP und Sammelrepo veröffentlichen, CI beobachten. Die neuen
  GitHub-Prüfungen sind vor dem Push noch nicht ausgeführt.
- SQLite-HA-Löschprüfung und vollständige menschliche Sprachprüfung weiterhin
  separat ausweisen. Keine Schemafreigabe über Recorder-Schema 53 hinaus.
- Lokale Installation und Sammelrepo-Installation sind getrennte Apps; keine
  automatische Übernahme von Anmeldung, Regeln oder Prüfpunkten versprechen.

