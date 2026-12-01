# UGSo MariaDB Hygiene Manager

**Die grundlegende Konzeption und Entwicklung stammen von Andreas Felsch
(Raketenschnecke), dem Autor von [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager).
UGSo hat diese Arbeit erweitert und angepasst. Dies ist ein Fork, keine eigenständig entwickelte Neuentwicklung.**

MariaDB-Unterstützung und eine dreisprachige UGSo-Oberfläche für den HA-Recorder.
Fork von [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager)
von Andreas Felsch (Raketenschnecke). Seine hervorragende Vorarbeit bildet die
Grundlage für Cockpit, Diagramme, Regelwerk und detaillierte Datenbankansichten,
die dieser Fork erhält. [MIT-Lizenz und Urheberrecht](LICENSE) bleiben erhalten.

[English](README.md) · [Français](docs/fr/README.md)

## Version 0.1.15 — Hauptanalyse automatisch fortsetzen

Die paketweise MariaDB-Hauptanalyse läuft jetzt nach jeweils drei Minuten mit
einer abbrechbaren Entlastungspause von 30 Sekunden automatisch weiter. Kein
erneuter Klick nötig; derselbe Job bleibt aktiv. Das Fünf-Sekunden-SQL-Limit,
kleine Pakete und Pausen zwischen Abfragen bleiben bestehen. SQL-Fehler und
bewusster Abbruch lösen keine automatische Wiederholung aus.

Ein erfolgreich gespeichertes Ergebnis wird durch einen abschließenden
Zeitbudget-Test nicht mehr irrtümlich als „angehalten“ gemeldet. Die separate
schwere Attributanalyse erhält ein eigenes Drei-Minuten-Budget und benötigt
weiterhin ihre ausdrückliche Freigabe. Hält sie an, zeigt die Oberfläche
„Hauptanalyse abgeschlossen; Attributanalyse angehalten“. SQLite bleibt unverändert.
Einstellungen, Regeln und Recorderdaten werden durch das Update nicht geändert.

Auf .197 am 01.12.2026 geprüft: Einmal gestartete Hauptanalyse in 46:54 Minuten
vollständig abgeschlossen, mit automatischen Pausen, ohne manuelle Fortsetzung
oder falsche Stoppmeldung. Ergebnisse nach App-Neustart erhalten, alle
Originaloptionen wiederhergestellt, nichts gelöscht. Lokal bestanden alle
124 Python- und 19 UI-Tests. [Prüfbericht und Einschränkungen](docs/RELEASE_0.1.15.md).

### Vorherige Version 0.1.14 — Hauptanalyse in Paketen

Die MariaDB-Hauptanalyse liest Zustände, beide Statistiktabellen und Ereignisse
jetzt in Primärschlüssel-Paketen mit höchstens 5.000 Zeilen statt mit einer großen
Gruppierungsabfrage. Jedes Paket und seine Summen werden gemeinsam in einem
lokalen App-Prüfpunkt gespeichert. Nach Abbruch oder dem Drei-Minuten-Laufbudget
setzt **Analyse starten** den unvollständigen Lauf fort. Es gibt keinen sofortigen
automatischen Wiederholungsversuch. Bei einem SQL-Zeitlimit wird das unvollständige
Paket nicht gezählt; der nächste ausdrücklich gestartete Lauf liest kleinere Pakete.

Fünf-Sekunden-SQL-Limit und Pausen bleiben aktiv. Nur ein vollständiges Ergebnis
ersetzt den bisherigen Analyse-Cache. Neue IDs oberhalb der Startgrenzen gehören
zum nächsten Lauf; dies ist keine Transaktionsmomentaufnahme der laufenden Datenbank.
Nach Abschluss, Zielwechsel oder mehr als 24 Stunden beginnt eine neue Analyse.
SQLite behält seinen bisherigen Abfragepfad. Die MariaDB-Strukturansicht kennzeichnet
Attributlängen ausdrücklich als Stichprobe aus höchstens 500 jüngsten Zeilen in Bytes.

Beim Update derselben Repo-App bleiben Optionen, Anmeldung, Regeln und vorhandene
Daten erhalten. Weder Löschintegration noch Recorder-Löschung sind dafür nötig.
Lokal bestanden: 119 Python- und 17 UI-Tests. Ein echter isolierter MariaDB-Lauf
mit 280.000 zusätzlichen künstlichen Zeilen war in 75,55 Sekunden fertig, bei
aktivem Fünf-Sekunden-SQL-Limit. [Prüfbericht und Grenzen](docs/RELEASE_0.1.14.md).

### Vorherige Version 0.1.13

Korrigiert die erneute Übersetzung bereits übersetzter Textteile („Attributess“).
Übersetzte Fragmente bleiben geschützt; das Original bleibt für den Sprachwechsel
erhalten. Alle 112 Python- und 16 UI-Tests bestanden, einschließlich kompletter
künstlicher SQLite-Oberfläche und Dialogprüfung beider Backends. Die Korrektur ist
lokal geprüft; die letzte HA-Textprüfung lief mit 0.1.12.

### Backendabhängige Hinweise seit 0.1.12

Hinweisstreifen sowie Analyse-/Attributdialog passen sich in DE/EN/FR an den
Datenbanktyp an. SQLite verspricht keine MariaDB-Abfragelimits oder fortsetzbaren
Seiten; vor dem ersten Status bleibt der Hinweis neutral. Lokal alle 112 Python-
und 15 UI-Tests bestanden. 0.1.12 ist auch auf .193 installiert: SQLite-Hinweis
und Hauptanalyse-Startdialog in DE/EN/FR geprüft, ohne neue Analyse; alle Freigaben
aus. Die folgenden Analyse-Messwerte stammen aus 0.1.11.

- MariaDB ist die Vorgabe. Der geerbte SQLite-Analysepfad bleibt auswählbar.
  SQLite-Verbindung, Hauptanalyse, Tabellen, Diagramme und Sprachwechsel DE/EN/FR
  sind auch auf HA 2026.11.3 geprüft: 97.208 Zustände, 507 Entitäten, 0,4 Sekunden
  Hauptanalyse. SQLite-Attributanalyse und Löschung auf echtem HA sind nicht qualifiziert.
  [SQLite-Live-Prüfung](docs/SQLITE_LIVE_TEST_193.md).
- Cockpit, Kennzahlen, Diagramme, Entitäten-/Eventtabellen, Regeln, Vorschauen und
  Prognosen erhalten; kompakte UGSo-Oberfläche mit Auto / Hell / Dunkel und DE/EN/FR.
- Lesende Datenbankanalyse, eigene Attributfreigabe, reine Zählvorschau,
  Passwortfilterung und getrennte, ausdrücklich freizugebende Löschintegration.
- Die Verbindungsprüfung unterscheidet erfolgreiche Anmeldung von fehlendem oder
  unvollständigem Recorder-Schema. Sie legt keine Tabellen an und stellt HA nicht um.
- 0.1.11 läuft auf beiden geprüften HA-Systemen mit MariaDB und Schema 53.
  Einstellungen erhalten, Verbindung und DE/EN/FR geprüft; Löschintegration am Ende
  dieser Tests deaktiviert. [Aktueller Prüfstand](docs/RELEASE_0.1.11.md).
- Alle 13 Historientabellen auf dem Raspberry vor/nach der gesonderten Recorder-
  Migration geprüft. Die ursprüngliche SQLite-Datei bleibt als vorherige Kopie.
  Dies ist **keine automatische Migrationsfunktion der App**.
  [Migrationsbericht](docs/RECORDER_MIGRATION_177.md).

## Lastbegrenzende Maßnahmen

Start-/Nachtanalyse und schwere Attributanalyse sind standardmäßig aus.
MariaDB-Analyseabfragen haben fünf Sekunden Zeitlimit, adaptive Pausen von
0,5–30 Sekunden. Die Hauptanalyse setzt nach drei Minuten mit 30 Sekunden
Entlastungspause automatisch fort; für die gesonderte Attributanalyse gilt
weiterhin ein kooperatives Drei-Minuten-Budget mit Abbruch.
Attribute werden in Primärschlüsselseiten mit 500 Zuständen und Seiten mit
100 Entitäten gelesen. Gespeicherte Prüfpunkte erlauben manuelles Fortsetzen,
auch bei der pausierten lokalen Aggregation/Ausgabe. Vollständige Caches werden
erst am Ende veröffentlicht. Der PyMySQL-Verbindungsabschluss wurde korrigiert.

Dies ist **keine feste CPU-Grenze**. Einzelne laufende Abfragen können weiterhin
Lastspitzen verursachen. Bei einer beaufsichtigten großen Attributanalyse lagen
die gemessenen App-Spitzen bei 8,92 % für die App und 5,71 % für MariaDB:
App-Stichproben, keine Gesamtlast oder Zusicherung für andere Hardware.
Die lesende Hauptanalyse auf dem Pi dauerte 29,8 Sekunden.
[Messbericht](docs/OUTPUT_TESTS.md).

## Installation

Das [UGSo-HA-Apps-Sammelrepo](https://github.com/rockbaer2007/ugso-ha-mqtt-addons)
im HA-App-Store hinzufügen und UGSo MariaDB Hygiene Manager installieren.
[Repository hinzufügen](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Frockbaer2007%2Fugso-ha-mqtt-addons)

**Beim Wechsel von der lokalen App zur Sammelrepo-App werden Einstellungen nicht automatisch übernommen.**
Eine vorhandene lokale Installation und die Sammelrepo-Installation sind getrennte
Apps. Vorher sichern und Einstellungen bewusst übertragen; den funktionierenden
Stand erst nach Prüfung der neuen Installation entfernen. Die separate
Löschintegration ist für Analyse nicht nötig und wird nicht automatisch aktiviert.

Zuerst die alte App sichern, in der neuen App dieselbe Recorder-Quelle und Anmeldung
einrichten und Regeln über Export/Import übertragen. Analyse-Caches, Prüfpunkte und
App-Protokolle werden nicht automatisch kopiert. Eine vollständige App-Datenübernahme
muss gesondert geprüft werden; dieses Release enthält dafür keinen Migrationsassistenten.
Die alte App samt Sicherung bis zum erfolgreichen Vergleich behalten. Normale Updates
derselben installierten App erhalten ihre Einstellungen und Daten. Die Recorder-Historie
bleibt in der vorhandenen MariaDB-/SQLite-Datenbank.
[Dokumentation](https://opensource.ugso-software.de/projects/mariadb-hygiene-manager/).

## Oberfläche und Anzeigen

Cockpit, Kennzahlen, Tabellenbeziehungen, Ringdiagramme, Entitäten, Events,
Empfehlungen, Regelwerk-Check, Löschvorschau, Protokolle und Prognosen bleiben erhalten.
Neu sind der UGSo-Kopfbereich, Türkis-Akzente, volle Arbeitsbreite und die Buttons
Auto / Hell / Dunkel sowie DE / EN / FR. Sprache und Darstellung werden gespeichert.

Die Sprachdateien liegen lokal bei. EN/FR sind maschinell unterstützt übersetzt;
Hauptbedienelemente und technische Platzhalter sind geprüft. Die vollständige
menschliche Sprachprüfung aller übernommenen Hilfetexte steht noch aus.
Im Betrieb wird kein Übersetzungsdienst kontaktiert.

## MariaDB

In den App-Optionen Datenbanktyp, Host, Port, Datenbankname, eigenen Lesebenutzer
und dessen Passwort eintragen. Die offizielle MariaDB-App ist normalerweise unter
`core-mariadb:3306` erreichbar. Der Benutzer benötigt ausschließlich SELECT auf
der Recorder-Datenbank. Eine optionale CA-Datei aktiviert TLS mit Zertifikats-
und Hostnamenprüfung. Die vorhandene Recorder-URL bleibt erhalten.

Die Analyse arbeitet lesend. Passwörter werden nicht an die Weboberfläche oder in
Datenbank-Fehlermeldungen ausgegeben. Tabellen- und Indexgrößen sind MariaDB-
Schätzwerte; freier InnoDB-Speicher ist nicht automatisch freier Dateispeicher.
Es gibt kein automatisches OPTIMIZE TABLE und kein MariaDB-VACUUM.

## Bereinigung und Trennung vom Original

App und Integration verwenden die eigene Kennung `ugso_mariadb_hygiene`.
Vorhandene RS-Einstellungen und Daten werden nicht überschrieben oder importiert.
Löschaufträge laufen über den HA-Recorder. Datenbankname und Server-ID werden mit
der Analysequelle abgeglichen; nach einer Verbindungsänderung ist eine neue Analyse
nötig. Schemafreigabe, Mengenbegrenzung, Schutzregeln und Vorschau bleiben wirksam.
Die anfängliche Schemafreigabe umfasst weiterhin nur Recorder-Schema 53.

Die bestehende HA-Bereinigung erst nach geprüfter Datenbanksicherung, Vorschau und
zuverlässiger Einrichtung des Ersatzes deaktivieren. Bereits gelöschte Verläufe
werden durch längere Regeln nicht wiederhergestellt.

Lokale Prüfungen und die Vorschau sind in [README EN](README.md) und
[LOCAL_TESTS.md](docs/LOCAL_TESTS.md) beschrieben. Die Vorschau auf
`http://127.0.0.1:4189/` verwendet nur künstliche Daten und verbindet sich nicht mit HA.
