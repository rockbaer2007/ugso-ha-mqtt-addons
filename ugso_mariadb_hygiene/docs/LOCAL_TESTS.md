# Lokale Prüfung – UGSo MariaDB Hygiene Manager 0.1.0

Stand: 29.11.2026. Ausschließlich dieser Windows-PC, Loopback und künstliche Daten.
Keine Installation, Verbindung oder Änderung auf einem Home-Assistant-System.

## Sicherung

Vor der Umsetzung wurde der vollständige Git-Stand als Bundle gesichert:
`M:/backups/UGSo-mariadb-hygiene-manager-before-implementation-20261129.bundle`.
Der unveränderte Upstream-Stand wurde zusätzlich als Bundle gesichert und verifiziert.
Die MIT-Lizenz von Andreas Felsch und die Upstream-Historie bleiben erhalten.

## Datenbank und HTTP

- Isolierte portable MariaDB **11.4.5**, ausschließlich `127.0.0.1:13316`, kein Windows-Dienst.
- Download aus dem offiziellen MariaDB-Archiv; SHA-256 gegen die Herstellerliste geprüft:
  `b7c11d38657f16b837e68199d73670510aadb78f42dfa5d5fdea31a7aab342e3`.
- 29 Python-Tests erfolgreich, einschließlich echter MariaDB-Zugriffe, SQLite,
  HTTP-Endpunkte und isolierter Prüfung der tatsächlichen Recorder-Schutzfunktionen.
- MariaDB-Analyse, Tagesgruppierung, Struktur/Größen, Attribut-Analyse, Wachstumsdaten,
  Werteverlauf, Event-Aufschlüsselung und Löschvorschau mit künstlichem Schema 53.
- Leserechte zusätzlich vom Server erzwungen; Schreibversuche abgewiesen.
- Begrenztes Löschen von Statistiken und Events geprüft; gemeinsam verwendete
  Eventdaten und Attribute bleiben erhalten.
- Sicherung mit mariadb-dump und Wiederherstellung in eine zweite künstliche
  Datenbank geprüft; Zustandsanzahl und Schema stimmen überein.
- Passwortfilterung, abweichende Datenbank/Server/Host und Schemafreigabe geprüft.
- DE/EN/FR-Schlüssel und technische Platzhalter in HA-Metadaten abgeglichen.

## Oberfläche

- 5 Node/DOM-Tests erfolgreich: Syntax, erhaltene Ansichten/Diagrammfunktionen,
  Sprachdateien, Sprachwechsel, Darstellung, gespeicherte Präferenzen und dynamische Texte.
- Ein zusätzlicher vollständiger DOM-Test lädt das originale Frontend mit der
  synthetischen HTTP-Vorschau und prüft Cockpit, Tabellen, Diagrammdaten, Navigation
  sowie DE/EN/FR. Keine Kommunikation mit HA oder externen Servern in diesem Test.
- 3.194 lokale Schlüssel je Sprache. EN/FR maschinell unterstützt, zentrale
  Bedienelemente nachbearbeitet. Keine vollständige menschliche Sprachzertifizierung.

## Ausstehend und Grenzen

- Echte Browserdarstellung, Größen und Tablet-Layout sind noch visuell zu prüfen;
  DOM-Tests ersetzen keine Pixel-/Browserprüfung.
- Keine Live-Prüfung der Integration in HA oder der Recorder-Warteschlange bisher.
- Docker-Image lokal nicht gebaut: Docker-Desktop-Linux-Daemon ist nicht verfügbar.
- Der vorbereitete CI-Test für MariaDB 10.11 und 11.4 wurde noch nicht ausgeführt.
  Lokal tatsächlich geprüft wurde 11.4.5.
- Vor realen Löschläufen auf **192.168.178.197**: eigene Freigabe, vollständige HA-
  und MariaDB-Sicherung, Verbindungstest und Vergleich der Vorschau. Anfangs nur Analyse.
- Auf .193 wird für dieses Projekt nicht installiert. .197 ist das vom Nutzer
  benannte spätere Ziel, weil dort MariaDB vorhanden ist.
