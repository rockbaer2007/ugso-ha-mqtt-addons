# 0.1.14 — paketweise Hauptanalyse, 01.12.2026

## Anlass und Änderung

Auf .197 meldete die veröffentlichte Repo-App 0.1.13 Fehler 1969. Das vorhandene
Protokoll zeigte: Anmeldung und Schema 53 funktionieren; die große Gruppierung
der Zustandstabelle in Schritt 2 überschreitet das Fünf-Sekunden-SQL-Limit.
Die Untersuchung war lesend. Für 0.1.14 wurde nicht erneut auf HA analysiert.

MariaDB liest Zustände, Stundenstatistik, Kurzzeitstatistik und Ereignisse jetzt
mit Primärschlüsselbereich, ORDER BY und LIMIT, höchstens 5.000 Zeilen pro Paket.
Kein OFFSET und kein globales GROUP BY für diese vier Tabellen. Tageszahlen und
exakte erste/letzte Zeitstempel entstehen paketweise im eigenen SQLite-Prüfpunkt.
Cursor und Summen werden atomar gemeinsam gespeichert. Bei Fehler 1969 bleibt
das letzte vollständige Paket erhalten; der nächste bewusste Start verwendet
eine kleinere Paketgröße (mindestens 100). Keine automatische Sofort-Wiederholung.

Nach Abbruch oder dem unveränderten Drei-Minuten-Laufbudget setzt „Analyse starten“
den unvollständigen Lauf fort. Ein abgeschlossener Lauf beginnt beim nächsten Mal
neu. Prüfpunkte verfallen nach 24 Stunden, geändertem Ziel/Server/Schema/Zeitzone
oder zurückgegangenen oberen IDs. Die Startgrenzen je Tabelle schließen spätere
Inserts aus. Die Analyse bleibt eine Beobachtung über Zeit, keine konsistente
Transaktionsmomentaufnahme eines laufenden Recorders.

Die Strukturansicht übernimmt Ereignissummen und paketweise Payload-Zählungen.
Attributlängen und Spaltenstichproben lesen höchstens 500 Zeilen; die Oberfläche
kennzeichnet Attributlängen ausdrücklich als Stichprobe in Bytes (DE/EN/FR).
SQLite verwendet weiter den bisherigen Gruppierungspfad.

## Frisch lokal geprüft

- 119 Python-Tests erfolgreich, ohne übersprungene Tests, mit isolierter MariaDB
  11.4.5 auf 127.0.0.1:13316, einschließlich Dump-Wiederherstellung.
- 17 UI-Tests erfolgreich, ohne übersprungene Tests, einschließlich künstlicher
  SQLite-HTTP-Vorschau und neuer Stichprobenkennzeichnung in DE/EN/FR.
- Neue Tests vergleichen die Paket-Ergebnisse mit unabhängigen GROUP-BY-Abfragen,
  auch bei ID-Lücken, ID 0, leeren Zeitstempeln/Metadaten und unbekannten Ereignistypen.
- Abbruch vor/nach Paket-Commit, Wiederaufnahme ohne Doppelzählung, SQL-Zeitlimit,
  kleinere Folgepakete, neue Inserts, Zielwechsel und Ablauf des Prüfpunkts geprüft.
- Echter MariaDB-Gesamtlauf mit 280.000 zusätzlichen künstlichen Datensätzen:
  200.000 States, 40.000 Stundenstatistik, je 20.000 Kurzzeitstatistik und Events.
  **75,55 Sekunden**, einschließlich Strukturansicht, unter unverändertem
  Fünf-Sekunden-SQL-Limit und Drei-Minuten-Laufbudget. Alle Tageszahlen identisch
  zur unabhängigen Gruppierung. Dies ist keine Laufzeitgarantie für andere Daten.
- Compileall und git diff --check erfolgreich.

Die aktuelle vollständige Cache-Datei wird erst nach erfolgreicher Fertigstellung
ersetzt. Optionen, Passwortspeicherung, Regeln und Löschfreigaben sind unverändert.
Keine HA-Installation, keine Berechtigungsänderung und keine Recorder-Löschung.
Die Löschintegration ist für dieses Update nicht erforderlich.

## Sicherung und Update

Vor Änderungen: Quellarchiv und geprüftes vollständiges Git-Bundle unter
`M:/backups/UGSo-mariadb-hygiene-before-0.1.14-20261201/`.
Das Update ist für die vorhandene App aus dem UGSo-Sammelrepo bestimmt.
Beim Update derselben App bleiben ihre Einstellungen und App-Daten erhalten.

Die grundlegende Konzeption und Originalentwicklung bleiben Andreas Felsch /
Raketenschnecke zugeordnet. UGSo hat den RS DB Hygiene Manager erweitert und
angepasst; ursprüngliche MIT-Attribution und übersichtliche Ansichten bleiben erhalten.
