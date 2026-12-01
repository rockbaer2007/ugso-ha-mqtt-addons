# 0.1.15 — automatische Hauptanalyse, 01.12.2026

## Änderung

Die paketweise MariaDB-Hauptanalyse behält denselben Hintergrundjob und alle
Prüfpunkte. Nach drei Minuten folgt eine 30 Sekunden lange, abbrechbare
Entlastungspause; danach arbeitet sie automatisch weiter. Es gibt keinen
zweiten parallelen Lauf und keine automatische Wiederholung fehlgeschlagener
SQL-Abfragen. Das Fünf-Sekunden-Abfragelimit und adaptive Abfragepausen bleiben
aktiv. Keine feste CPU-Grenze oder Laufzeitgarantie.

Die Hauptanalyse veröffentlicht ihren vollständigen Cache atomar. Ein letzter
Zeitbudget-Test nach erfolgreicher Veröffentlichung entfällt. Eine nachfolgende
schwere Attributanalyse erhält ein frisches Drei-Minuten-Budget, bleibt separat
freigabepflichtig und setzt nicht automatisch fort. Ihre Unterbrechung wird als
„Hauptanalyse abgeschlossen; Attributanalyse angehalten“ angezeigt. Benutzerabbruch
und SQL-Zeitlimit bleiben echte Stopps mit erhaltenem Prüfpunkt. SQLite bleibt
beim bisherigen Ablauf.

## Lokale Prüfung

- 124 Python-Tests mit echter isolierter MariaDB 11.4.5 auf Loopback, einschließlich
  Dump/Wiederherstellung, erfolgreich und ohne übersprungene Tests.
- Der reale paketweise MariaDB-Gesamtlauf überschreitet im Test mehrfach künstlich
  verkürzte Zeitabschnitte. Ergebnisdaten stimmen anschließend mit unabhängiger
  SQLite-Gruppierung überein; SQL-Antworten werden nicht simuliert.
- Abbruch während der Pause, keine Wiederholung von SQL-Stopps, frisches
  Folgebudget, verspätete erfolgreiche Rückgabe und getrennte Attribut-Unterbrechung
  durch gezielte Regressionstests abgedeckt.
- UI-Prüfung umfasst Pausenstatus, gesperrten zweiten Start, weiterhin verfügbaren
  Abbruchknopf, erfolgreiche Abschlussanzeige und getrennte Attribut-Unterbrechung.
- 19 UI-Tests erfolgreich, ohne übersprungene Tests, einschließlich vollständiger
  künstlicher SQLite-HTTP-Vorschau und DE/EN/FR. Compileall und diff-check erfolgreich.

## Live-Prüfung auf .197

Am 01.12.2026 wurde die bestehende Repo-App auf 0.1.15 aktualisiert. Die
Hauptanalyse wurde genau einmal gestartet und um 19:27 Uhr nach 2813,7 Sekunden
(46:54 Minuten) vollständig abgeschlossen. Mehrere automatische
30-Sekunden-Pausen und Fortsetzungen im selben Job wurden beobachtet; kein
weiterer Startklick und kein SQL-Timeout waren erforderlich. Das Abschlussprotokoll
meldet „Analyse fertig“, die Oberfläche zeigt keinen falschen Analysestopp.

Die neue Auswertung enthält rund 10,9 Millionen Zustände, 2,1 Millionen
5-Minuten-Statistikzeilen, 3,5 Millionen Stundenstatistikzeilen und 527.000
Ereignisse. Das Cockpit zeigt den neuen Stand mit 4.498 Entitäten. Dies sind
gerundete Anzeigen, keine unabhängige Vollzählung des weiterlaufenden Recorders.
Neue IDs oberhalb der Startgrenzen gehören zum nächsten Lauf.

Die schwere separate Attributanalyse war mit Genehmigung vorübergehend aus,
damit ausschließlich die Hauptanalyse geprüft wird. Danach wurde die Freigabe
wiederhergestellt und die App neu gestartet. Der vollständige Optionen-Hash
entspricht exakt dem Stand vor dem Test; Ergebnisse und Diagramm bleiben nach
dem Neustart vorhanden. Der noch fehlende separate Attributlauf wird weiterhin
ehrlich angezeigt. Diese Prüfung qualifiziert keine Attributanalyse oder Löschung.

Lastwerte wurden nur stichprobenartig je App gelesen, ohne feste CPU-Garantie.
Weder Recorderdaten noch Backups wurden gelöscht, keine Löschintegration wurde
installiert oder aktiviert.

## Sicherung und Erhalt

Quellarchiv und geprüftes Git-Bundle vor Änderungen unter
`M:/backups/UGSo-before-0.1.15-20261201/`. Gleiche App-Identität im Sammelrepo;
kein Migrationsschritt für Optionen, Anmeldung, Regeln oder vorhandene Caches.
Keine Löschintegration erforderlich und keine Recorder-Löschung für diesen Test.
Vor dem HA-Update wurde außerdem eine lokale HA-Sicherung mit HA-Einstellungen
und allen Apps einschließlich MariaDB erfolgreich abgeschlossen
(`f1cac735`, Typ partial, 7604,41 MB). Eine echte HA-Wiederherstellung war nicht
Teil dieses Tests; Dump/Wiederherstellung wurden lokal isoliert geprüft.

Grundlegende Konzeption und Originalentwicklung: Andreas Felsch / Raketenschnecke,
RS DB Hygiene Manager. UGSo erweitert und adaptiert diese Vorarbeit.
