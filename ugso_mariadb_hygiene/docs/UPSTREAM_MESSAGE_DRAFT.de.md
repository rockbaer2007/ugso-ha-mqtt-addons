# Nachricht an Raketenschnecke – zur Veröffentlichung 0.1.13 freigegeben

Ziel: neues Issue bei Raketenschnecke/rs-db-hygiene-manager, da dort keine
GitHub Discussions aktiviert sind. Freigabe vom 01.12.2026 liegt vor. Erst nach
tatsächlicher Veröffentlichung senden; Links und Testergebnisse abschließend prüfen.

## Betreff

Danke für RS DB Hygiene Manager – MariaDB-Fork und lastschonendere Analyse

## Nachricht

Hallo Andreas,

ich habe mir erlaubt, auf Basis deines RS DB Hygiene Managers eine Variante mit
MariaDB-Unterstützung zu erstellen: **UGSo MariaDB Hygiene Manager 0.1.13**.

Vielen Dank für deine hervorragende Vorarbeit! Gerade das übersichtliche Cockpit,
die Diagramme, Tabellen, Regeln und Prognosen sind eine sehr gute Grundlage.
Dadurch ließ sich die Variante wesentlich leichter entwickeln. Diese Ansichten
sind erhalten; die ursprüngliche MIT-Lizenz, dein Copyright und der Verweis auf
dein Originalprojekt bleiben bestehen.

In README und Doku DE/EN/FR steht ausdrücklich hervorgehoben: Die grundlegende
Konzeption und Entwicklung stammen von dir; UGSo hat lediglich erweitert und
angepasst. Es ist dein ursprüngliches Projekt als Fork, keine neue Eigenentwicklung.

Der Anlass war mein HA-Recorder mit MariaDB. Beim Ausprobieren mit einer großen
Datenbank zeigte sich außerdem, dass besonders die Attributanalyse deutlich Last
erzeugen kann. Die Anpassungen betreffen deshalb vor allem den neuen MariaDB-Pfad:

- Lesender MariaDB-Adapter mit gestreamten Ergebnissen, SQL-/Datentypanpassungen,
  Recorder-Schema-Prüfung und geschätzten Tabellen-/Indexgrößen. Eine erfolgreiche
  Anmeldung an einer leeren Datenbank wird vom fehlenden Recorder-Schema unterschieden.
- Start-/Nachtanalyse standardmäßig aus; Attributanalyse separat freizugeben.
  MariaDB-Analyseabfragen haben ein Fünf-Sekunden-Zeitlimit und adaptive Pausen
  zwischen 0,5 und 30 Sekunden. Ein kooperatives Drei-Minuten-Laufbudget und ein
  Abbruchknopf verhindern weitere Abfragen nach dem Stop.
- Attributlesung in Primärschlüsselseiten mit maximal 500 Zuständen und 100
  Entitäten; gespeicherte Prüfpunkte für manuelles Fortsetzen. Auch lokale
  Aggregation und Cache-Ausgabe laufen in pausierten Seiten. Vollständige Caches
  werden erst nach Abschluss ersetzt; der PyMySQL-Verbindungsabschluss ist korrigiert.
- Das ist keine feste CPU-Grenze. Einzelabfragen können weiterhin Lastspitzen
  verursachen. Die beaufsichtigte große Attributprüfung ergab in Stichproben
  maximal 8,92 % App-CPU und 5,71 % MariaDB-CPU; das sind keine Gesamtlastwerte
  und keine Zusicherung für andere Hardware.
- Löschanbindung über die Recorder-Warteschlange und Recorder-Verbindung, begrenzte
  Transaktionspakete, Datenbank-/Server-Abgleich, Schutz gemeinsam verwendeter
  Daten und Aktualisierung der Recorder-Caches. Reine Zählvorschau ohne Löschung;
  eigene Freigaben und getrennte Integrations-/App-Kennung.
- Kompakte UGSo-Oberfläche mit Sprachbuttons DE/EN/FR und Hell/Dunkel/Automatik.
  Die übersichtlichen Anzeigen des Originals bleiben erhalten. EN/FR sind
  maschinell unterstützt; eine vollständige menschliche Sprachprüfung steht aus.
- Mit lokalem 0.1.12 sind auch die Hinweis-/Analyse-/Attributdialogtexte an den
  tatsächlichen Datenbanktyp angepasst. SQLite verspricht keine MariaDB-Limits
  oder fortsetzbaren MariaDB-Seiten. Hinweisstreifen und Hauptanalyse-Dialog sind
  anschließend auf SQLite-HA mit 0.1.12 in DE/EN/FR geprüft, ohne neuen Analysestart;
  der Attributdialog ist lokal geprüft. Die englische Sprachkorrektur ist in 0.1.13
  lokal mit einem Regressionstest für tatsächlich gerenderte Dialoge abgeschlossen.

MariaDB ist auf zwei HA-2026.11.3-Systemen mit Schema 53 geprüft. Die lokale Suite
hat 112 Python-Tests mit echter isolierter MariaDB bestanden, einschließlich
Transaktionen und Dump-Wiederherstellung; alle 16 UI-/DOM-Tests sind ebenfalls
erfolgreich. Ein ausdrücklich begrenzter HA-Test
entfernte genau eine alte 5-Minuten-Testzeile; das ist keine vollständige Freigabe
aller Löschszenarien. Der geerbte SQLite-Analysepfad bleibt auswählbar und ist nun
auch auf echtem HA lesend geprüft: Verbindung/Schema 53, Hauptanalyse in 0,4 Sekunden
mit 97.208 Zuständen und 507 Entitäten sowie Tabellen, Diagramme und Sprachwechsel.
SQLite-Attributanalyse und echte SQLite-Löschläufe sind damit nicht qualifiziert.

Fork: https://github.com/rockbaer2007/UGSo-mariadb-hygiene-manager

Installation über das UGSo-Sammelrepo:
https://github.com/rockbaer2007/ugso-ha-mqtt-addons/tree/master/ugso_mariadb_hygiene

Doku: https://opensource.ugso-software.de/projects/mariadb-hygiene-manager/

Falls einzelne Anpassungen auch für dein Original interessant sind, stelle ich
sie gern getrennt zur Verfügung. Mit dieser Nachricht ist noch kein Pull Request
oder die Erwartung verbunden, dass du den MariaDB-Pfad übernehmen musst.

Noch einmal vielen Dank für die wirklich gute Grundlage!

Viele Grüße
Uwe / UGSo
