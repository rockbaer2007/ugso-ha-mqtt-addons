# Changelog

## UGSo 0.1.15 — automatische Hauptanalyse und korrekter Abschluss

- Paketweise MariaDB-Hauptanalyse nach jeweils drei Minuten mit abbrechbarer 30-Sekunden-Entlastungspause automatisch fortsetzen. Derselbe Job bleibt aktiv; kein wiederholtes Starten. SQL-Zeitlimit und Abfragepausen erhalten, keine automatische Wiederholung bei SQL-Fehler oder Benutzerabbruch.
- Kein abschließender Zeitbudget-Fehlalarm nach erfolgreichem Speichern. Separate schwere Attributanalyse mit eigenem Drei-Minuten-Budget; ihre Unterbrechung wird ausdrücklich von der abgeschlossenen Hauptanalyse unterschieden.
- Pausenhinweis und Statusmeldungen DE/EN/FR. SQLite, Optionen, Anmeldung, Regeln und Löschfreigaben unverändert; keine Recorder-Löschung.

## UGSo 0.1.14 — Hauptanalyse ohne große Gruppierungsabfrage

- MariaDB-Zustände, Statistik und Ereignisse in ID-Paketen mit höchstens 5.000 Zeilen lesen; Summen und Fortschritt gemeinsam in einem lokalen App-Prüfpunkt speichern. Bisheriger vollständiger Cache bleibt bis zum Abschluss erhalten.
- Fünf-Sekunden-Limit, Pausen und Drei-Minuten-Laufbudget bleiben aktiv. Mit „Analyse starten“ einen unvollständigen Lauf fortsetzen. Nach Fehler 1969 kleinere Pakete beim nächsten bewussten Start; keine sofortige automatische Wiederholung.
- Strukturansicht verwendet vorhandene Ereignissummen und paketweise Payload-Zählungen; Attributlängen und Spaltengrößen aus begrenzten Stichproben. Stichprobenkennzeichnung DE/EN/FR. SQLite-Abfragen erhalten.
- Optionen, Anmeldung, Regeln und Löschfreigaben unverändert. Kein HA-Zugriff und keine Recorder-Löschung für diese lokale Qualifizierung.
- 119 Python- und 17 UI-Tests bestanden. Echte lokale MariaDB: 280.000 zusätzliche künstliche Zeilen in 75,55 Sekunden einschließlich Strukturansicht; Fünf-Sekunden-SQL-Limit aktiv, Tageszahlen unabhängig gegengeprüft.

## UGSo 0.1.13 – Übersetzungskorrektur und Veröffentlichung im Sammelrepo

- Bereits übersetzte Fragmente vor erneuter Ersetzung schützen: „Attributess“ im englischen Dialog korrigiert, Original für Sprachwechsel erhalten. Gerenderte Dialoge und beide Backends geprüft.
- Alle 112 Python-Tests mit echter isolierter MariaDB und alle 16 UI-Tests inklusive kompletter künstlicher SQLite-HTTP-Vorschau bestanden. 0.1.13 lokal geprüft; HA-Analyseprüfung mit 0.1.11, neue HA-Hinweise mit 0.1.12.
- Grundlegende Konzeption und Originalentwicklung ausdrücklich Andreas Felsch / Raketenschnecke zugeordnet. UGSo hat RS DB Hygiene Manager erweitert und angepasst; ursprüngliche MIT-Attribution erhalten.
- Sammelrepo, ZIP und Doku DE/EN/FR. Wechsel von lokaler App zur Repo-App übernimmt Einstellungen/Regeln/App-Daten nicht automatisch; normale Updates derselben App erhalten sie.

## UGSo 0.1.12 – Passende Hinweise für SQLite und MariaDB

- Hinweisstreifen verwendet den Datenbanktyp aus dem vorhandenen Status; bis dahin neutral. Kein zusätzlicher Abruf, keine Zugangsdaten ausgegeben.
- SQLite-Startdialog verspricht keine MariaDB-Abfragezeitlimits/-Pausen; SQLite-Attributdialog keine fortsetzbaren MariaDB-Seiten. MariaDB-Hinweise bleiben erhalten. DE/EN/FR und Backend-/Sprachwechsel geprüft.
- Alle 112 Python-Tests mit echter isolierter MariaDB und alle 15 UI-Tests mit künstlicher SQLite-HTTP-Vorschau bestanden. Einstellungen, Datenbankzugriffe und Cache-Formate unverändert.
- Nur lokal vorbereitet; .193 bleibt auf der live geprüften 0.1.11. Veröffentlichung und Nachricht weiter zurückgestellt.

## UGSo 0.1.11 – Anmeldung und fehlendes Recorder-Schema unterscheiden

- Veröffentlichung für das UGSo-Sammelrepo lokal vorbereitet und auf Nutzerwunsch bis zur SQLite-Live-Prüfung sowie erneuten Freigabe zurückgestellt. Nachricht an das Originalprojekt nur als Entwurf.
- Erneut alle 112 Python-Tests mit echter MariaDB inklusive Dump-Wiederherstellung und alle 14 UI-Tests mit künstlicher SQLite-HTTP-Vorschau bestanden. 0.1.11 auch auf .197 geprüft: Einstellungen und Startverhalten erhalten, Verbindung/Schema 53 und DE/EN/FR erfolgreich, Löschintegration am Testende deaktiviert.

- Pi 5 .177: Recorder-Historie nach lokaler Qualifizierung vollständig auf MariaDB 11.8.9 übernommen, alle 13 Tabellen und historische Werte vor/nach Neustart geprüft, Original-SQLite behalten. Leseanalyse in 29,8 Sekunden, DE/EN/FR geprüft; Testintegration danach deaktiviert und drei Vollsicherungen erhalten. Administrative Einmalübernahme, keine automatische App-Migrationsfunktion.

- Erfolgreiche Verbindung mit leerer oder unvollständiger Datenbank meldet jetzt das fehlende Recorder-Schema. Fehlender Schema-Versionseintrag wird von Anmelde-/Transportfehlern getrennt.
- Nur Metadaten lesen; keine Initialisierung, Migration, Freigabeänderung oder Recorder-Umstellung. Treiberfehler weiterhin ohne Geheimnisse, Meldungen DE/EN/FR.
- 106 Python-Tests mit echter lokaler MariaDB bestanden: leere Datenbank unverändert, Teilschema, fehlender Versionsmarker und Geheimnisschutz. 13 UI-Tests bestanden, optionale Gesamtvorschau übersprungen.

## UGSo 0.1.10 – Oberfläche für die reine Zählvorschau

- Kompaktes Formular mit Statistik-ID, Vorschlägen aus der Analyse, lokaler Zeitgrenze und frischem Recorder-Ergebnis. Veraltete Ergebnisse bei Eingabeänderung ausblenden.
- Doppelte Anfragen sperren, widersprüchliche Antworten abweisen, keine automatische Wiederholung. DE/EN/FR sowie landesübliche Zahlen und Datumsanzeige.
- Alle 101 Python-Tests mit echter lokaler MariaDB und 14 UI-Tests bestanden. Einstellungen und Checkpoints unverändert; Live-Prüfungen separat dokumentiert.
- Auf .197 geprüft: Einstellungen erhalten, 191 passende alte Kurzzeitzeilen gezählt, 0 gelöscht, Integration wieder deaktiviert. MariaDB auf .177 installiert; Recorder-Migration zum Erhalt der Historie noch offen.

## UGSo 0.1.9 – Reine Zählvorschau aus der App

- Neue Ingress-Backend-Schnittstelle für genau eine Kurzzeit-Statistik und vergangene Zeitgrenze. Nur Zählmodus, kein Lösch-Worker, keine Metadatenbereinigung.
- Schreiboptionen, Muster, ungültige Grenzen, laufende Jobs, inaktive Dienste und widersprüchliche Antworten abweisen. Keine automatische Wiederholung oder Zugangsdaten in Fehlermeldungen.
- App-Dispatcher mit tatsächlichem Recorder-Aufgabencode und SQLAlchemy-Adapter gegen künstliche lokale MariaDB geprüft: Daten und Caches unverändert.
- 101 Python-Tests bestanden. Noch kein neuer Oberflächenknopf; nur lokal vorbereitet, .197 heute nicht verändert, keine weitere Löschung oder Veröffentlichung.

## UGSo 0.1.8 – Verbindung sauber schließen

- Gesondert freigegebener Einzeltest auf .197: HA/MariaDB/App frisch gesichert, Integration installiert, Recorder-Vorschau 192/0, genau eine alte Kurzzeit-Testzeile entfernt, Rest 191. Vergleichswerte erhalten; Integration danach deaktiviert, Dienste entfernt, Einstellungen unverändert. Keine Freigabe für allgemeine Löschläufe.
- Fertig gelesene Recorder-Verbindung vor der lokalen Attributausgabe regulär schließen.
- Bei Abbruch Streaming-Ergebnis ohne Nachlesen verwerfen. PyMySQL-Cursor und Ergebnis greifen bei der Freigabe nicht mehr auf den geschlossenen Socket zu; wiederholtes Aufräumen ist sicher.
- Warnung mit lokaler MariaDB reproduziert und behoben: gespeicherten Abschluss, reguläres Schließen, Abbruch und bereits geschlossenen Transport geprüft.
- 88 Python-Tests und neun UI-Tests bestanden; optionaler Vorschautest übersprungen. Auf .197 aktualisiert: fünf erfolgreiche Verbindungsprüfungen ohne neue Warnung. Einstellungen, Cache und Checkpoint erhalten; kein langer Scan wiederholt, keine Löschintegration installiert.

## UGSo 0.1.7 – Löschprüfung mit künstlichen Daten

- Lokale Attributauswertung und Cache-Aufbau in fortsetzbare, pausierende 500er-Pakete zerlegt. Fertige Datenbank-Lesephase bleibt erhalten.
- Geteilte Attribute per indexgestützter Existenzprüfung statt wiederholtem Vollzählen prüfen; alte Ausgabejournale sowie NULL-Schlüssel nach Wiederaufnahme abgesichert.
- 0.1.6 las live alle Datenbankblöcke; Lastwächter stoppte die lokale Ausgabe bei 25,23 Prozent App-CPU. Korrigierter Abschluss auf PC und .197 erfolgreich: 1.309.719 Gruppen, 16.700 identische Zeilen, keine doppelten Schlüssel und intakte Dateien. Einstellungen erhalten, alle Freigaben wieder aus.
- Acht überwachte Abschnitte in 28 Minuten 20 Sekunden. Je 112 CPU-Stichproben: App höchstens 8,92 Prozent, MariaDB 5,71 Prozent. Nicht fatale PyMySQL-Cursor-Warnung vor Veröffentlichung noch beheben.
- Ausgewählte Zeilen und unbenutzte Nutzdaten gemeinsam je Paket bestätigen; Recorder-Caches sofort danach aktualisieren, auch bei späteren Paketfehlern.
- Gemeinsam genutzte Daten, neueste States und Verweise ohne Zeitstempel erhalten. Endliche Grenzen und ganze Zeilenlimits prüfen.
- Statistik-Metadaten erst entfernen, wenn Langzeit- und Kurzzeitstatistik leer sind; kein Umgehen der Tabellen- oder Zeilengrenze.
- MariaDB: maximal 500 Zeilen je Löschaufruf, Pause außerhalb des Recorders und je SQL-Anweisung fünf Sekunden Laufzeit- sowie zwei Sekunden Sperrwarte-Limit.
- App auf .197 lesend geprüft; Löschintegration nicht installiert. Kein realer Löschlauf freigegeben.

## UGSo 0.1.6 – Laufzeit und Abbruchanzeige

- Laufzeit aus monotoner Serveruhr statt Differenz zwischen Browser- und Serveruhr.
- Abbruch ohne blockierenden Browserdialog; angeforderter Abbruch und angehaltener Lauf neutral sichtbar.
- Status nach Abbruch prüfen, Abfragen serialisieren und Timer auch nach Fehlern erneut setzen.
- EN „Auto“ korrigiert. Optionen, Anmeldungen und Attribut-Zwischenstände bleiben erhalten.
- 41 Python- und zehn UI-/DOM-Tests lokal erfolgreich. Noch kein Update auf .197.

## UGSo 0.1.5 – Fortsetzbare Attributanalyse

- MariaDB liest maximal 500 States je Primärschlüsselblock statt vollständiger Gruppen je Entität.
- Fertige Gruppen und Cursor gemeinsam lokal speichern; nach Abbruch manuell fortsetzen.
- Neueste Attribute in Blöcken prüfen, fertigen Cache erst nach Abschluss austauschen.
- Separater Knopf zum Starten/Fortsetzen mit DE/EN/FR; nur bei freigegebenen Attributen.
- Geänderte Ziele/Schemata, fertige oder über 24 Stunden alte Zwischenstände beginnen neu.
- Beobachtung über den Scanzeitraum, kein Transaktions-Snapshot. Lastschutz unverändert aktiv.

## UGSo 0.1.4 – Lastschutz für Analysen

- Automatische Analysen und schwere Attributanalyse standardmäßig aus.
- Analyse-Jobs mit fünf Sekunden SQL-Zeitlimit, Pausen und drei Minuten kooperativem Laufbudget.
- Abbruchknopf und Freigabe der Analyseverbindungen; fertige Ergebnisse und Einstellungen erhalten.
- Keine feste CPU-Quote. Große Analysen können unvollständig bleiben; keine automatische Wiederaufnahme.
- Nur lokal geprüft; .197 bleibt mit 0.1.3 gestoppt. Keine Löschintegration installiert.

## UGSo 0.1.3 – Attributanalyse je Entität

- MariaDB gruppiert Attribute je Entität statt in einer einzigen Abfrage über den gesamten Recorder. Lesender Zugriff und Statement-Zeitlimit bleiben erhalten.
- Den neuesten Zustand für alle Entitäten prüfen; ein verschachtelter Streaming-Cursor darf keine nachfolgenden Entitäten überspringen.
- Vergleich gegen SQLite einschließlich gemeinsam genutzter Attribute und verwaister/NULL-IDs ergänzt.
- Strukturkorrektur von 0.1.2 auf .197 erfolgreich geprüft; Live-Prüfung der Attributkorrektur steht noch aus.

## UGSo 0.1.2 – MariaDB-Strukturprüfung

- Native DATETIME-Werte von MariaDB für JSON-Strukturstände als kompatiblen Text zurückgeben.
- Echte DATETIME-Spalte in den lokalen Recorder-Testdaten ergänzen.
- Verbindung des Teststands 0.1.1 auf HA 2026.11.3 korrigiert und Schema 53 geprüft; 4.462 Entitäten lesend ausgewertet. Keine Löschintegration installiert.

## UGSo 0.1.1 – Linux-Paketierung

Linux-Zeilenenden beim Erstellen von ZIP und lokalem App-Ordner erzwingen.
Beim Vorabtest auf Windows erkannte CRLF-Zeilenenden im Startskript werden
vor dem Linux-Build korrigiert. Keine Änderung an Datenbankoperationen oder Freigaben.

## UGSo 0.1.0 – lokaler Teststand

MariaDB-Anbindung, eigene App-/Integrationskennung, UGSo-Oberfläche mit DE/EN/FR
und lokale Regressionstests. Keine HA-Installation. Einzelheiten im
[UGSo-Changelog](../CHANGELOG.md) und [Prüfbericht](../docs/LOCAL_TESTS.md).

## Historie des Originals (RS DB Hygiene Manager)

Die folgenden Versionsnummern und Einschränkungen beziehen sich ausschließlich
auf das Original und nicht auf die eigenständige UGSo-Version 0.1.0.

Kurzfassung je Version.
Alle 0.1.x-Versionen: nur Analyse und Probelauf – es wird nichts gelöscht.
Ab 0.2.0: Löschen der Kurzzeit-States per recorder.purge_entities, nur auf Knopfdruck und mit Hauptschalter.

## 0.7.0
Release mit den Betas seit 0.6.2 (0.6.3b1 bis 0.6.3b6); Einzelheiten in deren Abschnitten unten. Die Integration ändert sich nicht und bleibt 0.6.2; ein Update der Integration und ein HA-Neustart sind nicht nötig.
- **Neu:** Die App läuft auch auf 64-Bit-ARM (`aarch64`): Raspberry Pi 4/5 mit 64-Bit-HA-OS, Home Assistant Green/Yellow, Macs mit Apple Silicon (HA OS in einer VM). Hinweise zu kleinen Geräten im README (Abschnitt Hardware). 32-Bit-Systeme bleiben ausgeschlossen.
- **Neu:** Statusbericht mit Abschnitt „Veränderung zum Vergleichsstand“ (Kurzfazit und Tabelle) und als fertige Mail aus der App (`mail.betreff`, `mail.text`, `mail.html`); der Vergleich läuft über tägliche Stände statt über einen Stichtag.
- **Behoben:** keine wirkungslosen Attribut-Aufträge mehr im Löschlauf (bei vielen Entitäten Hunderte je Lauf); der Löschplan wird nicht mehr mehrfach gleichzeitig berechnet; Suchausdruck der Verwendungsanalyse ohne exponentielle Laufzeit (CodeQL); Zähler-Schutz in der Entitätentabelle sichtbar.
- **Achtung:** Die Beispiel-Automation für die Statusmail versendet jetzt nur noch `b.mail`; wer eine eigene Automation auf Basis der alten Vorlage nutzt, sollte sie prüfen. `stichtag_setzen` hat keine Wirkung mehr.
- Technisch: Basis-Image im Dockerfile statt `build.yaml` (die App wird beim Update neu gebaut); neue GitHub-Aktion baut und testet die App auf amd64 und aarch64.

## 0.6.3b6 (Beta)
- **Keine wirkungslosen Attribut-Aufträge mehr (Punkt 382):** Der Löschlauf plante bei vielen Entitäten Attribut-Aufträge, die nie etwas abtrennten (bei Andreas 684 je Lauf, rund 39 s und 1.370 Logzeilen). Die Attribut-Analyse zählte jede Attributzeile, die die Entität zuletzt vor der Grenze benutzt hat; die Integration lässt aber dem neuesten State jeder Entität seine Attribute und trennt nur ab, was danach kein State mehr braucht – auch keiner einer anderen Entität (Attribute werden geteilt). Die Attribut-Analyse zählt diese frei werdenden Zeilen jetzt eigens, der Plan nimmt Attribut-Aufträge nur noch damit auf. Wirkt ab der nächsten Attribut-Analyse; bis dahin wie bisher.
- **Löschplan nur einmal gleichzeitig (Punkt 383):** Fragten die App-Oberfläche, der Status der Integration und der Start des Laufs gleichzeitig nach dem Plan, rechnete jede Anfrage für sich (nach einer Analyse je 10–20 s, zwei bis drei auf einmal). Jetzt rechnet die erste, die anderen warten auf dasselbe Ergebnis.
- Log: Die Discovery-Meldung nennt ihre UUID nicht mehr (Punkt 384); „purge_states … für n Entitäten“ nennt die ersten fünf Entitäten (Punkt 385).
- Die Integration ändert sich nicht

## 0.6.3b5 (Beta)
- **Auch auf 64-Bit-ARM installierbar (Punkt 381):** Die App lief bisher nur auf `amd64`; auf Raspberry Pi 4/5 (64-Bit-HA-OS), Home Assistant Green/Yellow und Macs mit Apple Silicon (HA OS in einer VM) bot der Supervisor sie gar nicht erst an. Jetzt `arch: aarch64, amd64`. 32-Bit-Systeme bleiben ausgeschlossen, Home Assistant selbst unterstützt sie nicht mehr. Ob ein kleines Gerät die Analyse und die Löschläufe trägt, entscheidet jeder selbst; Hinweise dazu im README (Abschnitt Hardware).
- Das Basis-Image steht jetzt im Dockerfile (Multi-Arch-Image `ghcr.io/home-assistant/base:3.24`, weiter per Digest festgelegt); `build.yaml` entfällt, sie ist laut HA-Doku veraltet. Gleiche Alpine-Pakete wie bisher (`python3`, `py3-aiohttp`).
- Neue GitHub-Aktion „Build app“: baut das Image auf echten amd64- und aarch64-Runnern und prüft, dass die App startet und antwortet.
- Die Integration ändert sich nicht

## 0.6.3b4 (Beta)
- **Verwendungsanalyse kann nicht mehr hängen (CodeQL-Warnung „Inefficient regular expression“):** Der Suchausdruck für Bereichs-, Label- und Etagenziele (`area_id`, `area`, `label_id`, `floor_id`) konnte bei Texten mit vielen Kommentarzeilen und Windows-Zeilenumbrüchen (CR LF) ohne folgendes Listenelement exponentiell lange rechnen; betroffen waren nur Zeichenketten aus `.storage`. Der Ausdruck schließt das Wagenrücklaufzeichen jetzt in Kommentaren, Zitaten und Listenelementen aus. Die Ergebnisse bleiben gleich.
- Die Integration ändert sich nicht

## 0.6.3b3 (Beta)
- **Statusbericht als fertige Mail aus der App (Punkt 380):** Die Antwort der Aktion `rs_db_hygiene.bericht_erstellen` enthält jetzt das Feld `mail` mit `betreff`, `text` und `html`. Die App setzt den kompletten Bericht zusammen; die Automation versendet ihn nur noch (`smtp.send_message` mit `title: "{{ b.mail.betreff }}"`, `message: "{{ b.mail.text }}"`, `html: "{{ b.mail.html }}"`). Die Jinja-Vorlagen in der Automation entfallen, Änderungen am Aussehen kommen künftig mit App-Updates. Die App sendet weiterhin nichts ins Netz, der Bericht liegt nie in Sensor-Attributen. Sprache der Mail vorerst Deutsch; Zahlen mit Dezimalkomma.
- **Abschnitt „Veränderung zum Vergleichsstand“ (Punkt 380):** Oben ein Kurzfazit „Was hat sich seit … verändert?“ (nur Auffälliges: neue und weggefallene Entitäten, neue und entfernte Regeln, tote Regelmuster, Abdeckung ab 1 Prozentpunkt, Datenbank, Prognose ab 1 %, Zuwachs ab 20 %), darunter eine Tabelle Vergleichsstand – heute – Veränderung für Abdeckung, Regeln, Drift und Wirkung (grün = besser, rot = schlechter). Dafür sichert der Tagesstand jetzt auch die Kennzahlen des Berichts und die IDs der aktiven Regeln. Neuer Block `vergleich` in der Antwort. Stände älterer Versionen liefern nur die Entitäten; volle Vergleichswerte gibt es 7 Tage nach dem Update. Hat sich der Prognosezeitraum geändert, wird die Prognose nicht verglichen.
- Hinweis „Vergleich mit dem Tagesstand nur über n statt 7 Tage …“ nennt jetzt, dass Schreibratensprünge und Zuwachs unabhängig davon über volle Tage rechnen. Zeile „Neu seit TT.MM.JJJJ (n Tage)“ statt „Neu seit dem letzten Bericht“.
- Beispiel-Automation: Statusbericht sonntags 07:00 (nach Nachtlauf und Repack; `mode: queued` lässt ihn erst nach dem Nachtlauf laufen), Versand nur noch über `b.mail`.
- Die Integration ändert sich nicht

## 0.6.3b2 (Beta)
- **Statusbericht vergleicht ohne Stichtag-Flag (Punkt 379):** Bisher verglich der Bericht („Neu seit dem letzten Bericht“, Verdacht auf Umbenennung) nur gegen einen Stichtag, den ausschließlich ein Abruf mit `stichtag_setzen: true` setzte; ohne ihn stand dauerhaft „Erster Bericht – Vergleich ab dem nächsten.“ Jetzt legt die App nach jeder erfolgreichen Analyse selbst einen Tagesstand im Datenordner ab (`bericht_staende/`, eine Datei je Tag, die 14 jüngsten bleiben). Jeder Bericht vergleicht gegen den Stand von vor `zeitraum_tage` Tagen; ist der Verlauf kürzer, gegen den ältesten und mit dem Hinweis „Vergleich nur über n statt 7 Tage“. Neue Felder `stand.vergleich_zeit` und `stand.vergleich_tage`. Test-, Alarm- und Wochenbericht zeigen denselben Vergleich, der Sensor „neu ohne Regel“ ist ein gleitender Wert über 7 Tage und springt nicht mehr auf 0. `stichtag_setzen` wird weiter angenommen, hat aber keine Wirkung. Eine vorhandene `bericht_stichtag.json` wird einmal übernommen und bleibt liegen. Beta- und Release-App führen je einen eigenen Verlauf.
- Die Integration ändert sich nicht

## 0.6.3b1 (Beta)
- **Zähler-Schutz in der Entitätentabelle sichtbar (Punkt 378):** Bei Zählern (`state_class: total` bzw. `total_increasing`) greifen Integrations-, Muster-, Klassen-, unbenutzt- und Vielschreiber-Regeln nie. Bisher sah man in der Kurzzeit-Spalte dann nur „HA:standard“ und der Hinweis „!“ an der Entität verschwand bei langen IDs durch das Abschneiden. Jetzt zeigt die Kurzzeit-Zelle hinter dem Regel-Chip einen Chip „Z“; sein Tooltip nennt die übersprungenen Regeln und die Abhilfe (entity-Regel oder eigene Vorhaltezeit `E:`). Fehlt der Platz, wird in diesen Zellen der Regel-Chip mit „…“ gekürzt (volle Regel-ID im Tooltip, Klickverhalten unverändert). Der Tooltip am Hinweis „!“ nennt den Zähler-Schutz ausdrücklich, die Hilfe ist ergänzt.
- Die Integration ändert sich nicht

## 0.6.2
Release mit den Betas seit 0.6.0 (0.5.8b4, 0.6.1b2, 0.6.2b1); Einzelheiten in deren Abschnitten unten. Nach dem Update der Integration (HACS) HA neu starten.
- **Neu:** Statusbericht zum Regelwerk mit Beispiel-Automation für eine wöchentliche Mail aus HA (die App sendet nichts ins Netz); Löschen pausiert, wenn ein HA-Update den Aufbau der Datenbank ändert (Meldung in App, Status-Sensor und HA-Reparaturen); dynamische Regel „unbenutzt“ mit erweiterter Erkennung der Verwendung; Events-Tabelle mit Drilldown je Event-Typ; Zeitverlauf mit Auffälligkeiten je Eintrag und ein-/ausblendbaren Serien.
- **Achtung:** Der Sensor „Prognose“ der Integration rechnet jetzt über die neue Option `prognose_jahre` (Vorgabe 1 Jahr) statt über `purge_keep_days` – sein Wert ändert sich entsprechend.

## 0.6.2b1 (Beta)
- **Statusbericht zum Regelwerk (Punkt 376):** Die App berechnet einen Bericht darüber, wie gut das Regelwerk bei sich ändernden Entitäten noch greift: Ampel (grün/gelb/rot) mit Gründen, Abdeckung (aktive Entitäten mit eigener Regel, neue Entitäten ohne Regel), Drift (tote Regelmuster, Regeln ohne Treffer, Verdacht auf Umbenennung, Verwaiste, Schreibratensprünge), Wirkung (Datenbankgröße, Zuwachs gegen Prognose, gelöschte Zeilen je Regel), Läufe (ok, Fehler, Nächte ohne Lauf), Regelcheck und Empfehlungen. Neuer Endpunkt `/api/auto/bericht` (nur für die Integration, mit Schlüssel). Der Bericht wird nach jeder Analyse und Attribut-Analyse im Hintergrund vorberechnet; der Status liefert den Zähler `bericht_zaehler`. Die App sendet nichts ins Netz: Die Mail verschickt Home Assistant über die SMTP-Integration (Beispiel: `docs/automation_statusmail.yaml`). Standard `details: zahlen` liefert keine Entity-IDs und keine Regelmuster.
- **Umbenennungserkennung (Punkt 376):** Hat ein Registry-Eintrag dieselbe ID, aber eine andere `entity_id`, und nennt eine Regel die alte ID fest, steht der Fall als Verdacht im Bericht (Treffer: Regel, alte und neue ID).
- **Schwellwert-Optionen (Punkt 376):** Sechs optionale App-Optionen steuern die Ampel: `bericht_abdeckung_gelb_pct` (Vorgabe 80), `bericht_schreibrate_faktor` (3), `bericht_zuwachs_prognose_pct` (120), `bericht_top_n_ohne_regel` (10), `bericht_tote_muster_rot` (1), `bericht_regelcheck_rot` (1). Fehlende oder ungültige Werte gelten als Vorgabe.
- **Integration: Aktion und Sensoren (Punkt 376):** Neue Aktion `rs_db_hygiene.bericht_erstellen` mit Antwortdaten (Felder `zeitraum_tage`, `top_n`, `details`, `stichtag_setzen`; Antwort als `response_variable` nutzbar). Neue Sensoren `sensor.rs_db_hygiene_tote_muster`, `sensor.rs_db_hygiene_regelcheck_rot`, `sensor.rs_db_hygiene_neu_ohne_regel` und `sensor.rs_db_hygiene_ampel` für Alarme. Beispiel-Automation mit Nachtlauf, wöchentlicher Statusmail und Alarm: `docs/automation_statusmail.yaml`.
- **Prognosezeitraum für Sensor und Bericht (Punkte 376, 303):** Neue Option `prognose_jahre` (0,5 bis 20, Vorgabe 1). Über diesen Zeitraum rechnen der Sensor „Prognose“ der Integration (bisher `purge_keep_days`) und der Statusbericht die Prognose der Datenbankgröße; der Bericht auch die Ersparnis der Empfehlungen. Der Bericht nennt den Zeitraum im Feld `wirkung.prognose_tage`, zum Vergleich `wirkung.purge_keep_days`. Die Kacheln der App rechnen weiter mit dem Feld „Prognosezeitraum“ oben in der App (im Browser gemerkt); die Beispiel-Mail erklärt den Unterschied.
- **Empfehlungen im Bericht (Punkt 376):** Statt des internen Schlüssels steht je Vorschlagsart ein fester Klartext (z. B. „Einzelregel für eine Entität …“); das neue Feld `art` nennt den Schlüssel. Regel-IDs vom Typ `E:` (nach ihrer Entität benannt) werden bei `details: zahlen` durch eine laufende Nummer ersetzt.
- **Löschen pausiert bei nicht freigegebenem Datenbank-Aufbau (Punkt 302):** App und Integration führen je einen Bereich freigegebener Recorder-Schemas in `kompatibilitaet.json` (heute 53, geprüft mit HA 2026.11). Die App liest die Schema-Version nur lesend aus `schema_changes`; liegt sie außerhalb, sperrt sie jeden Löschlauf (manuell, aus HA, Nachtlauf), Analysen laufen weiter. Die Meldung nennt die Ursache in Alltagssprache: Integration veraltet, App veraltet, HA-Update noch nicht freigegeben oder HA zu alt. Sie steht als Chip in der App, als Sperre im Reiter Löschen und im Attribut `sperren` des Status-Sensors; die Integration legt beim Start eine Reparaturmeldung in HA an und schickt ihren Bereich im Kopf `X-DBH-Integration-Schema` an die App. Eigene Freigabe ohne Release: `/homeassistant/rs_db_hygiene_kompatibilitaet.json` (Vorrang, Chip „Eigene Freigabe aktiv“; ungültig → Löschen gesperrt). Ist der Aufbau der Datenbank nicht lesbar, bleibt das Löschen ebenfalls gesperrt.
- **Tooltips der Kachel-Köpfe ohne „Empfehlung“ (Punkt 377):** Die Tooltips der Spalten- und Zeilenköpfe im Cockpit zeigen nur noch Bedeutung und Erläuterung; die Empfehlung steht weiter im ⓘ-Dialog.
- Die Integration ändert sich (neue Integrationsversion, Neustart von HA zum Laden)

## 0.6.1b2 (Beta)
- **Dynamische Regel „unbenutzt“ (Punkt 372):** Neuer Regeltyp `unbenutzt`. Er trifft aktive Entitäten, die nirgends verwendet werden (Dashboards, Automationen, Skripte, Szenen, Templates, Helfer, Energie), sobald sie 7 Tage durchgehend unbenutzt waren (feste Karenz). Die Treffer bestimmt jede Analyse neu; wird eine Entität wieder verwendet, verlässt sie die Regel mit der nächsten Berechnung (spätestens der nächsten Analyse), die Karenz beginnt danach von vorn. Das Muster darf leer bleiben (alle unbenutzten Entitäten) oder die Treffer per Entity-Muster einschränken. Die Regel setzt nur Kurzzeit und Attribute, eine Langzeit ist gesperrt. Sie trifft nie Zähler, verwaiste oder deaktivierte Entitäten und nie die Domains `automation` und `script`. Rang: nach `integration`, vor `vielschreiber`. Lässt sich die Verwendung nicht bestimmen, trifft die Regel nichts und die Karenz läuft nicht weiter – bei Lesefehlern, wenn keine Referenzdatei (Dashboards, Helfer, Energie) oder weder eine Dashboard-Quelle noch eine YAML-Datei gelesen werden konnte, wenn die Entity-Registry nicht lesbar ist oder wenn die Zahl der verwendeten Entitäten gegenüber der letzten akzeptierten Analyse um mehr als 30 % sinkt (Plausibilitätssperre; gezählt werden Entitäten, nicht Wörter; ein bleibender Rückgang gilt ab der nächsten Analyse; die Sperre erkennt keinen schleichenden Rückgang in kleinen Schritten und hat beim ersten Lauf keine Vergleichsbasis). In solchen blinden Phasen läuft die Karenz tatsächlich nicht weiter: Die Zustandsdatei vermerkt den Beginn (`blind_ab`), bei der nächsten gültigen Auswertung rücken alle begonnenen Karenzen um die Dauer der Pause nach hinten. Zeiten, in denen die App nicht lief oder nicht gerechnet hat, werden nicht als blinde Phase erkannt und zählen als unbenutzte Zeit. Zeitangaben („seit“) in der Zustandsdatei werden nur übernommen, wenn sie plausibel sind. Der Grund steht im Reiter Regeln. Der Reiter Regeln zeigt die Zu- und Abgänge seit der vorigen Analyse und die Entitäten in der Karenz. Der Stand liegt in der neuen Datei `unbenutzt_halten.json` im Datenordner.
- **Empfehlungen (Punkt 372):** Statt der statischen Sammelregel (Typ `entity` mit fester Liste) schlägt die Empfehlung die dynamische Regel vor. Bereits angelegte Sammelregeln gelten weiter und können danach entfernt werden. Erkannt wird nur die Verwendung innerhalb von Home Assistant, externe Auswertungen (etwa andere Systeme, die Entitäten abfragen) und Custom-Integrationen nicht. Solange die dynamische Regel empfohlen wird oder besteht, entfallen die Einzel- und Bündelvorschläge, deren einziger Grund „nirgends verwendet“ ist; Vorschläge mit weiterem Grund (Vielschreiber, große Attribute, Uhrzeit …) bleiben.
- **Erweiterte Erkennung der Verwendung (Punkt 372):** Zusätzlich zu Dashboards, Automationen, Skripten, Szenen, Helfern und Energie liest die App ESPHome- und Blueprint-YAML, Python-Skripte (`python_scripts`, `pyscript`), Jinja-Makros, Personen und die Freigaben für Sprachassistenten, soweit sie in `homeassistant.exposed_entities` stehen. Dateien in `.storage` werden als JSON gelesen und zusätzlich zum Rohtext entschlüsselt (maskierte Anführungszeichen und Zeilenumbrüche in Templates); die Erkennung beachtet keine Groß-/Kleinschreibung. Templates in der Schreibweise `states.sensor.x.state` zählen für `sensor.x`. Indirekte Ziele werden über die Registry aufgelöst: Registry-ID einer Entität, `device_id` eines Geräts (alle Entitäten des Geräts), `area_id`/`label_id`/`floor_id` und `area_entities(…)`, `floor_areas(…)`, `floor_entities(…)`, `label_entities(…)`, `label_areas(…)` usw. (alle Entitäten des Bereichs, auch über das Gerät, auf der Etage bzw. mit dem Label an Entität, Gerät oder Bereich) sowie `integration_entities(…)`. Frei benannte Schlüssel (z. B. Blueprint-Eingaben) gelten als Ziel, wenn ihr Wert genau einer Bereichs-, Label- oder Etagen-ID oder einem solchen Namen entspricht – bewusst breit. Die YAML-Suche reicht bis zu sechs Ordnerebenen tief; ausgeschlossene Ordner (z. B. `backups`) werden gar nicht erst betreten, jeder Lesefehler wird mit seinem relativen Pfad im Log genannt. Im Zweifel gilt eine Entität als verwendet. Das wirkt auch auf die bestehenden Empfehlungen „nirgends verwendet“ (weniger Fehlvorschläge); lässt sich die Verwendung nicht verlässlich bestimmen, entfallen wie bisher alle Vorschläge, die auf Nichtverwendung beruhen (dynamische Regel, Einzelvorschläge „nirgends verwendet“, Diagnose-Gruppen, Langzeit). Die Bündelvorschläge je Klasse und je Integration prüfen weiter mit dem bis dahin Erkannten, auch wenn es unvollständig ist („von den übrigen werden X verwendet“; die Begründung nennt dann „Verwendung nur teilweise bestimmbar“).
- **Zeitverlauf: auffällige Einträge (Punkt 373):** ▲ kennzeichnet im Reiter Analyse nicht mehr nur den ganzen Tag, sondern auch die Einträge, die ihn verursachen – Integrationen, Geräte und Entitäten in der Liste unter dem Diagramm und die Serien im Balken-Tooltip. Maßstab wie beim Tag: Der Tageswert liegt über dem 2,5-Fachen des eigenen Medians der vollen Tage im Bild und macht mindestens 1 % der Tagessumme aus. Der Tooltip am Symbol nennt Wert, eigenen Median und Faktor; ohne gewählten Tag die auffälligen Tage des Eintrags.
- **Zeitverlauf: Serien aus- und einblenden (Punkt 374):** Ein Klick auf das Farbkästchen eines Eintrags blendet dessen Serie im Diagramm aus oder wieder ein; die Skala richtet sich nach den sichtbaren Serien. So werden kleine Verursacher neben einem großen erkennbar. „übrige“ hat einen eigenen Eintrag am Ende der Liste; bei „nach DB-Tabelle“ schaltet die Tabellen-Legende. Die Auswahl gilt, solange dieselben Serien gezeigt werden.
- **Zeitverlauf: nur eine Serie zeigen (Punkt 375):** Doppelklick oder Strg+Klick auf das Farbkästchen lässt nur diese Serie im Diagramm stehen; derselbe Griff noch einmal blendet wieder alle ein. Sind Serien ausgeblendet, steht über der Liste „alle einblenden“.
- **Korrektur Events aufschlüsseln (Punkt 371):** Die Überschrift der aufgeklappten Unterzeile (Dienst, Ø pro Tag, gestern …) blieb beim Scrollen im Tabellenkopf kleben und überlagerte ihn. Sie scrollt jetzt mit der Unterzeile.
- Die Integration ändert sich nicht

## 0.5.8b4 (Beta)
- **Events aufschlüsseln (Punkt 371):** Im Reiter Events lässt sich ein Event-Typ aufklappen (▸ vor dem Namen; derzeit `call_service`, `automation_triggered`, `script_started`, `logbook_entry`). Die Unterzeile zeigt die Untergruppen – bei `call_service` die Dienste (`domain.service`), bei Automationen und Skripten die Entität – mit Ø pro Tag, gestern, Ø der Tage davor und einer Auffälligkeit („neu“, „× Faktor“). Bei `call_service` zeigt ein Klick auf einen Dienst die Parameter (Entität, Topic oder Beginn der Meldung). So lässt sich ein Sprung der Event-Zahl auf seinen Verursacher zurückführen. Neuer Endpunkt `events/aufschluesselung` (nur lesend; die Abfrage wird erst beim Aufklappen gerechnet). Vorhaltezeiten je Dienst gibt es noch nicht
- Die Integration ändert sich nicht
## 0.6.0
Zusammenfassung der Testversionen 0.5.8b2 und 0.5.8b3 (Einzelheiten darunter). Die Integration ändert sich: Version 0.6.0.
- **Integration, Sicherheit (HACS-Review):** Die Dienste `purge`, `purge_states`, `loeschlauf_starten`, `analyse_starten` und `attribut_analyse_starten` werden mit `async_register_admin_service` registriert und sind nur noch für Administratoren aufrufbar (wie die Recorder-Dienste im Core). Aufrufe der App über den Supervisor und aus Automationen laufen unverändert. Nicht-Administratoren erhalten HTTP 401.
- **Entitäten:** Knopf „Regel erweitern …“ bei Mehrfachauswahl in der Entitätentabelle

## 0.5.8
Zusammenfassung der Testversion 0.5.8b1 (Einzelheiten darunter). Die Integration ändert sich nicht (bleibt 0.5.6).
- **Code-Scanning:** Sicherung lesen nimmt den Pfad aus der Verzeichnisliste statt aus der Eingabe (zwei offene CodeQL-Meldungen `py/path-injection`); Verhalten unverändert

## 0.5.8b3 (Beta)
- **Löschdienste nur für Administratoren (Punkt 370, HACS-Review):** Die Dienste `purge`, `purge_states`, `loeschlauf_starten`, `analyse_starten` und `attribut_analyse_starten` der Integration werden mit `async_register_admin_service` registriert. Nicht-Administratoren können sie nicht mehr aufrufen (wie die Recorder-Dienste im Core). Aufrufe der App über den Supervisor und aus Automationen laufen unverändert.
- Die Integration ändert sich (Release als neue Integrationsversion nötig, Neustart von HA zum Laden)

## 0.5.8b2 (Beta)
- **Regel erweitern (Punkt 369):** In der Entitätentabelle gibt es bei Mehrfachauswahl den Knopf „Regel erweitern …“. Die Maske schlägt die Regeln vor, die in der gefilterten Tabelle vorkommen (mit Trefferzahl), „alle Regeln mit Entitätenliste zeigen“ erweitert auf jede Regel vom Typ entity, glob oder schutz. Nach der Bestätigung stehen die Entitäten als feste Einträge in der Regel (neuer Endpunkt `regeln/entitaeten_hinzufuegen`, mit Sicherung der Regeln); `entitaeten?nur_ids=1` liefert dazu die Regelzähler
- Die Integration ändert sich nicht

## 0.5.8b1 (Beta)
- **Code-Scanning (Punkt 368):** Sicherung lesen (`regeln.lies_sicherung`) nimmt den Pfad aus der Verzeichnisliste und vergleicht nur den Namen mit der Eingabe. Die bisherige Prüfung per `realpath` erkannte CodeQL nicht als Schutz (zwei offene Meldungen `py/path-injection`, `regeln.py`). Verhalten unverändert.
- Die Integration ändert sich nicht

## 0.5.7
Zusammenfassung der Testversionen 0.5.7b1 bis 0.5.7b16 (Einzelheiten darunter). Die Integration ändert sich nicht (bleibt 0.5.6). Nach dem Update startet einmal eine neue Analyse.
- **Prognose:** Unterreiter „Tabelle“ und „Analyse“ (zoombarer Donut der Kurzzeit nach Vorhaltedauer, Regel, Integration, Entität); Tabellenblöcke „Ersparnis (Speicherplatz)“, „Ersparnis (Zeilen)“ und „Bestand nach Regel (Zeilen)“ mit „States : 5-Min“
- **Kacheln:** States und 5-Min getrennt, Spalte „DB-Größe“ entfällt; die Kacheln „Daten gesamt“ öffnen den Chart „Zuwachs-Prognose der DB“ bzw. den Zuwachs pro Tag; DB-Größe ohne Leerraum
- **Cockpit:** neuer Unterreiter „Bestand“ (Bestand im Zeitverlauf), „Zuwachs“ statt „Entwicklung“
- **Entitäten:** Spalten „Integration“, „Attribute (Zeilen)“ und „States : 5-Min (Bestand)“; Hinweis-, Label- und Datumsfilter; „Aus Regel entfernen …“ in der Mehrfachauswahl; „Bestand“ statt „Istzustand“
- **Regeln und Regelwerk-Check:** Rang-Filter, HA-Standard und Attribut-Standard als Chips, Lösung „Entitäten aus der Regel mit Vorrang herausnehmen“
- **Analyse und Löschprotokoll:** Summenzeile in der Analyse-Tabelle, Filter für Start und Dauer der Läufe
- **Härtung:** Maskierung in der Oberfläche, Prüfung schreibender Aufrufe, Testeinstellungen nur außerhalb des Add-ons, Cache-Header, GitHub-Workflows mit minimalen Rechten
- **Kleinigkeiten:** Tooltips (doppelt, nach Neuzeichnen), Prognose-Popup ohne Scrollbalken, Veraltet-Warnung der Analysen synchron

## 0.5.7b16 (Beta)
- **Ersparnis in Zeilen (Punkt 366):** In der Prognose-Tabelle zeigen jetzt beide Blöcke dieselbe Sicht: „Ersparnis (Speicherplatz)“ in GB und „Ersparnis (Zeilen)“ als eingesparte States- und 5-Min-Zeilen (Basis ohne Regeln minus Prognose mit Regel). Vorher zeigte der Zeilenblock den Endbestand nach der Regel. Der Endbestand nach der Regel bleibt als eigener Block „Bestand nach Regel (Zeilen)“ mit States, 5-Min und „States : 5-Min“ erhalten.
- **States : 5-Min im Bestand (Punkt 366):** Die Tabelle Entitäten hat im Block „Aktuell“ die Spalte „States : 5-Min (Bestand)“ – das Verhältnis der heutigen States- und 5-Min-Zeilen, mit Filter, Sortierung, Summe und CSV.
- **Kacheln States und 5-Min getrennt (Punkt 367):** Im Kachelraster ersetzt die Spalte „States, 5-Min“ zwei Spalten „States“ und „5-Min“ mit je eigenem Speicherbedarf und eigener Zeilenzahl (7 statt 6 Spalten); „Daten gesamt“ rechnet wie vorher.

## 0.5.7b15 (Beta)
- **DB-Größe ohne Leerraum (Punkt 360):** „Datei heute“, der Start der Prognose und der Sensor „DB-Größe“ zeigen die Dateigröße abzüglich der freien Seiten (wie nach einem Repack). Der Verlauf des Sensors vor dem Update enthält den Leerraum noch.
- **Verhältnis States : 5-Min (Punkt 365):** Die Spalte „5-Min je State“ heißt „States : 5-Min“ und zeigt das Verhältnis mit der kleineren Seite auf 1 gekürzt („14 : 1“, „1 : 3“) statt „×0,07“.
- **Spaltenblöcke (Punkt 364):** In der Prognose-Tabelle heißen die Blöcke „Prognose (Speicherplatz)“ und „Prognose (Zeilen)“.
- **Tooltip nach Neuzeichnen (Punkt 363):** Wird das Element unter dem Zeiger ersetzt (Bereich neu gezeichnet), übernimmt der eigene Tooltip das neue Element und der Browser-Tooltip bleibt aus; ein verwaister eigener Tooltip verschwindet.
- **Doppelter Tooltip (Punkt 362):** Setzt die Seite den title eines Elements neu, während der Zeiger darauf steht (Knopf „Analyse starten“ bei der Statusabfrage), blendet der Browser seinen Tooltip nicht mehr über den eigenen ein.
- **Prognose-Popup ohne Scrollbalken (Punkt 361):** Ragt das Popup über das Fenster, zeichnet es das Diagramm entsprechend niedriger (mindestens 200 Einheiten statt 380).
- **Legende „bisher“ (Punkt 358):** Die rote Legende im Prognose-Chart zeigt „Bestand“, den heutigen Wert und „seit 07.05.2025“.
- Die Integration ändert sich nicht

## 0.5.7b14 (Beta)
- **Prognose in Unterreitern (Punkt 354):** Der Reiter Prognose hat die Unterreiter „Tabelle“ (die bisherige Regeltabelle) und „Analyse“; sie bleiben beim Scrollen unter den Reitern stehen.
- **Analyse: Kurzzeit nach Vorhaltedauer (Punkt 355):** Zoombarer Donut der Kurzzeit-Prognose nach Vorhaltedauer, Regel, Integration und Entität (Ebenen umschaltbar), Maß Platz oder Zeilen. Der Außenring teilt jedes Segment nach Tabelle auf (States, 5-Min, Attribute; Schraffur in der Farbe des Segments). „5-Min je State“ zeigt das Missverhältnis, „weitere Entitäten“ lassen sich aufklappen, „… in Entitäten öffnen“ zeigt das gezoomte Segment im Tab Entitäten. Die Ansicht füllt die Fensterhöhe ohne Seiten-Scrollbalken.
- **Prognose-Tabelle (Punkt 356):** Neue Gruppe „Zeilen (Prognose)“ mit States-Zeilen, 5-Min-Zeilen und „5-Min je State“ je Regel.
- **Beschriftung (Punkt 357):** Spaltenüberschriften heißen „5-Min“ statt „5-Min-Statistik“; „Stand der Analyse“ entfällt in der Leiste des Reiters Analyse.
- Die Integration ändert sich nicht

## 0.5.7b13 (Beta)
- **Summenzeile in der Analyse (Punkt 350):** Die Tabelle unter Analyse hat unter den Spaltentiteln eine Summenzeile (Entitäten, Zuwachs, Bestand, Anteil, Platz, Geschützt) über die gezeigten Zeilen.
- **Rang-Filter (Punkt 351):** Regeln, Spalte Rang: Auswahl nach Stufe (z. B. 2 – entity).
- **Spalte Typ entfällt (Punkt 352):** Der Rang-Filter ersetzt sie. Die Platzhalter-Warnung steht in der Spalte Muster, das Schloss bei Schutz-Regeln vor dem Namen; „nur Event-Regeln“ filtert auf Stufe 8.
- **Bestand statt Istzustand (Punkt 353):** Die Kachelzeile heißt „Bestand“. Die Spaltengruppen heißen in Entitäten und Events „Aktuell“, in Regeln und Empfehlungen „Treffer“, in Statistik ohne Entität „Bestand“.
- Die Integration ändert sich nicht

## 0.5.7b12 (Beta)
- **Filter in Löschprotokolle › Läufe (Punkt 349):** Die Spalten Start und Dauer haben ein Filterfeld: Start als Datumsfilter mit Kalender (z. B. `<1.10.2026`, `1.10.2026-30.10.2026`, tagesgenau), Dauer als Zahlenfilter in Minuten (z. B. `>5`, `1-3`).
- Die Integration ändert sich nicht

## 0.5.7b11 (Beta)
- **Regelwerk-Check, Vorrang (Punkt 348):** Bei „Regel Rx: bei n Entitäten unwirksam – Ry hat Vorrang“ gibt es eine vierte Lösung: „Ry: n Entitäten herausnehmen“ entfernt aus Ry die Muster, die diese Entitäten treffen, sodass Rx dort greift (statt jede Entität einzeln zu löschen). Trifft ein Platzhalter weitere Entitäten, weist die Variante darauf hin; die Liste zeigt jede Änderung.
- Die Integration ändert sich nicht

## 0.5.7b10 (Beta)
- **Aus Regel entfernen (Punkt 343):** Tabelle Entitäten, Mehrfachauswahl: neuer Knopf „Aus Regel entfernen …“ (hinter „Regel aus Auswahl anlegen“). Der Dialog nennt die Regeln, die die gewählten Entitäten mit fester ID führen (Typ entity, glob, schutz), mit Trefferzahl; nach Rückfrage und mit Sicherung der Regeln werden die Einträge aus der gewählten Regel genommen. Bleibt einer Regel kein Muster, entfällt sie. Neuer Endpunkt `POST /api/regeln/entitaeten_entfernen`.
- **Hinweis-Filter (Punkt 344):** Die Spalte Entität hat über dem Textfeld eine Auswahl nach Hinweisen und Schutz (mit Hinweis oder Schutz, ohne Hinweis, geschützt, Langzeit kürzer als Kurzzeit, Attribute länger als Kurzzeit, Kurzzeit wirkt erst bei höherem purge_keep_days, Entitätsregel überstimmt, Zähler-Schutz greift nicht). Das Kästchen „nur mit Hinweis/Schutz“ entfällt.
- **Label-Auswahl (Punkt 345):** Die Spalte Labels hat eine Auswahl der vorkommenden Labels (genau, Entität oder Gerät) und „ohne Label“; ein Klick auf ein Label in der Tabelle setzt diese Auswahl statt der Textsuche.
- **Datumsfilter Events (Punkt 346):** Events, Spalte „ältestes (Event)“ mit Datumsfilter und Kalender (wie im Tab Entitäten).
- **Seite bleibt stehen (Punkt 347):** Jeder Reiter hält die Seite mindestens so hoch, dass der Reiterstreifen oben stehen bleibt; ein Filter mit wenigen Treffern schiebt die Seite nicht mehr zurück nach oben.
- Die Integration ändert sich nicht

## 0.5.7b9 (Beta)
- **Spalte Integration (Punkt 339):** Die Tabelle Entitäten hat zwischen „Gerät / Herkunft“ und „Klasse“ die Spalte „Integration“ (Plattform laut Entity-Registry) mit Auswahlfilter (auch „ohne Integration“), Sortierung und der Anzahl verschiedener Integrationen in der Summenzeile. Im CSV-Export steht sie als letzte Spalte.
- **Spaltenreihenfolge (Punkte 340, 342):** Entitäten, Istzustand: erster KZe, erster LZe, letzter, Zuwachs, States … – Events, Istzustand: ältestes, Zuwachs, Bestand.
- **Attribute (Zeilen) (Punkt 341):** Die Spalte „Bestand (Attribute · MB)“ zeigt jetzt die Anzahl Zeilen und heißt „Attribute (Zeilen)“; der Platz in MB steht im Tooltip der Summe. Eine gespeicherte Spaltenauswahl wird einmalig umgestellt.
- Die Integration ändert sich nicht

## 0.5.7b8 (Beta)
- **Analyse-Tabelle (Punkt 338):** Die Spalten Zuwachs und Bestand haben jetzt eine feste Reihenfolge (Zuwachs, Bestand, Anteil) und tauschen beim Wechsel der Sicht nicht mehr den Platz. Die Sicht bestimmt nur noch, worauf sich der Anteil bezieht.
- **Code-Scanning (Punkt 337):** Sicherung lesen prüft zusätzlich, dass die Datei im Sicherungsordner liegt; die GitHub-Workflows bekommen `permissions: contents: read`.
- Die Integration ändert sich nicht

## 0.5.7b7 (Beta)
- **Bestand im Zeitverlauf (Punkt 334):** Neuer Unterreiter Cockpit › Bestand (zwischen Zuwachs und Beziehungen); „Entwicklung“ heißt jetzt „Zuwachs“. Dieselbe Ansicht wie beim Zuwachs (Jahr → Monat → Woche → Tag, nach Integration, Gerät, Entität oder Tabelle, Zeilen oder Platz), aber als Stand am Ende des Zeitraums. Neue Datei `bestand.db`: Nach jeder Analyse wird der Bestand je Entität festgehalten (Attribute nach der Attribut-Analyse); beim ersten Lauf werden die Tage davor aus den Zuwachs-Tageswerten mit der heutigen Vorhaltezeit zurückgerechnet (blass, geschätzt; States, 5-Min und Events ab 30 Tage nach Beginn der Zuwachs-Daten, Stundenstatistik ganz, Attribute nur gemessen). Die letzten 90 Tage täglich, ältere je Sonntag und Monatsletztem; Speicherdauer wie beim Zuwachs.
- **Cache-Header (Punkt 332):** Die Seite wird bei jedem Laden beim Server nachgefragt (`no-cache`, 304 ohne Änderung), API-Antworten nie zwischengespeichert (`no-store`). Nach einem Update ist die neue Seite sofort da, ohne Strg+F5.
- **Cockpit (Punkt 333):** Nach dem Neuladen der Seite öffnet immer der Unterreiter „Datenmenge“.
- **Tooltips (Punkte 335, 336):** Erste Zeile im Tooltip der Balken mit fettem Gesamtwert („Oktober 2026: 780 MB · Stand …“); die Donut-Segmente nutzen die eigene Tooltip-Anzeige statt des Browser-Tooltips.
- Die Integration ändert sich nicht

## 0.5.7b6 (Beta)
- **Veraltet-Warnung synchron (Punkt 331):** Die nächtliche Analyse führt beide Analysen aus, deshalb gilt auch die Attribut-Analyse ab 26 Stunden als veraltet (vorher 7 Tage). Im Tooltip von „Analyse starten“ tragen dann beide Zeilen das „!“, mit einem gemeinsamen Hinweis „Beide Analysen sind älter als 26 h“.
- Die Integration ändert sich nicht

## 0.5.7b5 (Beta)
- **HA-Standard und Attribut-Standard als Chips (Punkt 330):** Die Regel HA:standard steht nicht mehr in der Regelliste, das Banner „Attribut-Standard“ im Reiter Regeln entfällt. Beide Standards sind Chips über den Reitern („HA-Standard: 10 Tage · Langzeit unbegrenzt“, „Attribut-Standard: wie Kurzzeit“), größer, mit Rand und ✎; ein Klick öffnet die Einstellungen. Die Trefferzahl von HA-Standard steht im Tooltip des Chips und im Dialog, die Wirkung des Attribut-Standards im Dialog. Der Chip „Schutz“ entfällt.
- Die Regeldaten ändern sich nicht (HA:standard bleibt eine Regel im Datenbestand), die Integration ändert sich nicht

## 0.5.7b4 (Beta)
- **Kacheln (Punkt 329, ergänzt Punkt 324):** Daten gesamt / Prognose öffnet den Chart „Zuwachs-Prognose der DB“, Daten gesamt / Istzustand das Popup „Daten gesamt – Zuwachs pro Tag (Zeilen)“. Daten gesamt / Löschmenge sofort öffnet nichts.
- Die Integration ändert sich nicht

## 0.5.7b3 (Beta)
- **Kacheln (Punkt 324):** Die Spalte „DB-Größe“ entfällt (6 statt 7 Spalten). Die drei Kacheln der Spalte „Daten gesamt“ öffnen den Chart „Zuwachs-Prognose der DB“. Der Zuwachs pro Tag über alle Entitäten ist über das Raster nicht mehr erreichbar; die Kachel Istzustand/Events öffnet weiter ihren Zuwachs pro Tag.
- **Chart „Zuwachs im Zeitverlauf“ (Punkt 325):** Die Reihenfolge der Einzelkategorien im Tooltip entspricht dem Balkenstapel von oben nach unten (samt Farbmarken).
- **Entitätenkarte (Punkt 326):** Das Chart öffnet bei jedem Öffnen der Karte auf „Gespeicherte Werte“, 30 Tage, alle Graphen eingeblendet. Chart und Regeldefinitionen stehen in zwei dezent abgesetzten Feldern. „Alternative Gruppenregeln:“ (vorher „Regel für gleichartige“) steht direkt unter „Herkunft“, mit ⓘ-Erläuterung. An „Kurzzeit“, „Attribute“ und „Langzeit“ erläutert je ein ⓘ die Auswahl; „akt. wirksam“ ersetzt „wirksam“; die Hinweise „gilt für States und 5-Min-Statistik“ und „leer = … (Attribut-Standard)“ und der Satz „Leer lassen = wie bisher …“ entfallen; mehr Abstand zwischen Text und Vorhaltezeiten.
- **Analyse, Reiter (Punkt 327):** Banner (Pfad, Filter) und Tabellenkopf bleiben beim Scrollen unter den Reitern und der Leiste stehen; die Tabelle scrollt in einer Box bis Fensterhöhe. Die Tabelle nutzt getrennte Zellränder, damit keine Zeilen durch den klebenden Kopf scheinen.
- **Regelmaske und Event-Regeln (Punkt 328):** ⓘ-Erläuterungen an den Vorhaltezeiten, Abstände angepasst, Hinweise unter den Feldern entfallen. Bei Event-Regeln stehen Chart und Regelfelder in zwei Feldern, und unter „Vorhaltezeit (Events)“ zeigt „akt. wirksam“, was für die vom Muster getroffenen Event-Typen gilt. Der Hilfetext zum Muster ist klein und gedämpft.
- Die Integration ändert sich nicht

## 0.5.7b2 (Beta)
- **Härtung (Punkte 322/323):** Die Test-Einstellungen `DBH_ERLAUBT` (zusätzlich erlaubte Client-IPs) und die Testdatei `states_test.json` wirken nur noch außerhalb des Add-ons, also ohne `SUPERVISOR_TOKEN`; im Add-on werden sie ignoriert (322). Das Basis-Image in `build.yaml` ist per Digest festgelegt, die GitHub-Actions der CI per Commit (323).
- Die Integration ändert sich nicht

## 0.5.7b1 (Beta)
- **Härtung (Punkte 319–321, aus der Risikoanalyse `docs/RISIKOANALYSE.md`):** Die Oberfläche maskiert in Texten aus der Datenbank auch `'` und `` ` `` (319). Schreibende Aufrufe der Oberfläche lehnt die App ab, wenn der Browser sie als „cross-site“ kennzeichnet (403), oder wenn sie einen Body ohne `application/json` mitschicken (415) (320). Der CSV-Export stellt Textzellen, die mit `=`, `+`, `-` oder `@` beginnen, ein `'` voran, damit Tabellenkalkulationen sie nicht als Formel ausführen (321). Zwei weitere Textstellen (Regeltyp, Attribut-Standard) laufen ebenfalls durch `esc()`. Die Meldung „Werte nicht lesbar“ zeigt keine Datenbank-Einzelheiten mehr (stehen im Protokoll der App).
- Die Integration ändert sich nicht
## 0.5.6
Zusammenfassung der Testversionen 0.5.6b1 bis 0.5.6b39 (Einzelheiten darunter). Nach dem Update startet einmal eine neue Analyse. Die Integration 0.5.6 ist schon veröffentlicht; ihr Update über HACS ist nur nötig, falls sie noch 0.5.5 ist (Attribute gezielt abtrennen, Punkt 295).
- **Neue Reiter:** Cockpit (Aufbau der Datenbank, Donut, Entwicklung im Zeitverlauf, Beziehungen, Platz, Tabellen) und Analyse (wer treibt die Datenmenge: Integration → Gerät → Entität, Pareto-Kurve, Erstauftreten)
- **Regelwerk-Check und Empfehlungen:** Regelwerk prüfen (tote Muster, Verdichtung, Konflikte), Vorschläge erweitern bestehende Regeln, Sammelregeln, Attribut-Empfehlung, Langzeit begrenzen
- **Attribute:** eigene Vorhaltezeit je Regel und Attribut-Standard; die Integration trennt Attribute gezielt ab, mit eigener Obergrenze
- **Charts:** Zuwachs pro Tag je Entität, für alle Entitäten und je Event-Typ (Zuwachs-Statistik mit einstellbarer Speicherdauer), neu das Chart „Gespeicherte Werte“ mit States, 5-Min und Langzeit
- **Kacheln und Tabellen:** Kacheln mit Speicherbedarf und Zeilen als Subtext; Knopfleisten über den Tabellen, Zeilenauswahl und Seitenwechsel, einstellbare Spaltenbreiten, Filter-Hervorhebung
- **Löschprotokoll:** Überhang und Plan je Lauf, Dauer samt Backup-Pause, einheitliche Spaltenfolge
- **Prognose und Löschmenge** rechnen mit den gemessenen Zeilengrößen der Analyse
- **Analyse:** Nachtlauf und Lauf nach einem Löschlauf führen Analyse und Attribut-Analyse aus; Vorgabe der Uhrzeit 00:05

## 0.5.6b39 (Beta)
- **Chart „Gespeicherte Werte“ (Punkt 312):** Im Dialog „Eigene Vorhaltezeiten“ lässt sich das Chart der Entität von „Zuwachs“ (Zeilen pro Tag) auf „Gespeicherte Werte“ umschalten: je ein Graph für States, 5-Min-Statistik und Langzeit mit den Werten, die die Datenbank heute enthält (Zähler: Zählerstand, sonst Mittelwert je Zeitfenster), mit Zeitraum 30 Tage/90 Tage/1 Jahr/alles, Einheit an der Y-Achse und im Tooltip. Neue Datei `werte.py`, neue Schnittstelle `GET /api/werte?entity=…&tage=…` (liest strikt lesend aus der HA-Datenbank, verdichtet auf höchstens 400 Zeitfenster).
- **Knopfleisten (Punkt 313):** Die Knopfleiste jeder Tabelle steht direkt über der Tabelle, Banner und Hinweise darüber, und klebt beim Scrollen unter den Reitern. „Filter zurücksetzen“ färbt sich, solange ein Filter wirkt. „Spaltenbreiten zurücksetzen“ und „Spalten …“ stehen rechts neben „Zeilen“ und CSV am rechten Rand, alles zum Inhalt links. Der Regelwerk-Check im Reiter Regeln bleibt beim Scrollen stehen (Punkt 315).
- **Empfehlungen (Punkt 314):** Auswahl „Zeilen“ (25, 50, 100, 200, alle, automatisch), Standard 25.
- **Kacheln (Punkte 316/317):** zeigen den Speicherbedarf (Zeilen × gemessene Zeilengröße) statt der Zeilenzahlen; die Zeilen stehen als Subtext darunter. „Datenzeilen gesamt“ heißt „Daten gesamt“, „Attribute (Zeilen)“ heißt „Attribute“.
- **Analysen (Punkt 318):** Der Nachtlauf und der Lauf nach einem Löschlauf führen die Analyse und danach die Attribut-Analyse aus (ein Job wie beim Knopf „Analyse starten“); bisher lief nur die Analyse, die Attribut-Daten blieben stehen. Die Vorgabe der Uhrzeit (`analyse_uhrzeit`) ist jetzt 00:05; ein gespeicherter Wert bleibt unverändert.
- Die Integration ändert sich nicht

## 0.5.6b38 (Beta)
- **Löschprotokoll, Plan der States (Punkt 311):** Die Spalten „geplant“ und „Überhang“ im Lauf-Dialog gelten jetzt auch für States-Pakete (Stufe A): Das Protokoll trägt je Paket und Entität den Plan laut Analyse (`geplant`, `geplant_je`). Bisher zeigten nur 5-Min-Statistik, Langzeit, Events und Attribute einen Plan, sodass die Spalte „geplant“ weit unter der Summe „gelöscht“ lag. Läufe vor 0.5.6b38 zeigen für States weiter „–“.

## 0.5.6b37 (Beta)
- **Analyse, Chart „Konzentration der Daten“ (Punkt 310):** Überschrift von „Wie konzentriert ist es?“ geändert; die X-Achse (Rang der Entität) ist linear statt logarithmisch (Beschriftung 0, ¼, ½, ¾, Maximum); der Satz unter dem Chart lautet „Die 460 größten von 8.339 Entitäten erzeugen 80 % des Aufkommens.“ und hat mehr Abstand zur Achsenbeschriftung.

## 0.5.6b36 (Beta)
- **Reiter „Dashboard“ heißt „Cockpit“, „Prognosen je Regel“ heißt „Prognose“** (Texte, Hilfe, Tooltips).
- **Entwicklung (Punkt 308, Fortsetzung):** Legende der Tabellenfarben über der Liste bei „nach DB-Tabelle“ (die Listenmarken sind dort neutral); Knopf „↗ Im Reiter Analyse öffnen“ übernimmt Vorhaltezeit, Integration und Gerät, in Cockpit und Entwicklung am rechten Rand; Text unter dem Diagramm gekürzt; das Diagramm zeichnet sich bei Größenänderung neu (Beschriftung der X-Achse blieb sonst abgeschnitten).
- **Analyse:** „↗ Integration in Entitäten öffnen“ ist ein Knopf in den Farben der Analyse; auf Entitäten-Ebene zusätzlich die Spalten Attribute und Langzeit (Vorhaltezeit mit Regel, wie Kurzzeit).
- **Entitäten (Punkt 309):** „erster“ ist getrennt in „erster KZe“ (States, 5-Min) und „erster LZe“ (Langzeit), mit Filter und Sortierung; die Summenzeile zeigt die jeweils frühesten Werte. `first_ts` bleibt in API und CSV.
- **Läufe:** Die Spalte „gezählt“ ist standardmäßig ausgeblendet (über „Spalten …“ zuschaltbar; neue Tabellenoption `standardAus`).
- Cockpit: Überschriften der Unterreiter größer, „Stand der Analyse“ neben den Überschriften und der Untertext bei „Was in welcher Tabelle steht“ entfallen.

## 0.5.6b35 (Beta)
- **Dashboard: neuer Unterreiter „Entwicklung“ (Punkt 308):** Zuwachs im Zeitverlauf als gestapelte Balken, per Klick hineinzoomen: Jahr → Monat → Woche (mindestens 12 Wochen) → Tag. Vor/zurück-Knöpfe verschieben den gezeigten Zeitraum. Darstellung nach Integration (folgt der Auswahl: Gerät, Entität) oder nach DB-Tabelle; Sicht Zeilen oder Platz (geschätzt); Vorhaltezeit Alle, Kurzzeit, Langzeit.
- **Aufschlüsselung und Filter:** Die Liste unter dem Diagramm zeigt, wer den gezeigten Zeitraum (oder den gewählten Tag) treibt; ein Klick darauf filtert die Balken. ▲ markiert auffällige Tage (über dem 2,5-Fachen des Tagesmedians), blasse Balken sind nicht ganz erfasste Zeiträume, Wochenenden sind hinterlegt.
- **Tooltips im Diagramm** im Design der eigenen Tooltip-Anzeige, mit Farbmarke je Serie.
- **Dashboard:** Überschriften der Unterreiter um etwa 30 % größer; „Stand der Analyse“ neben den Überschriften und der Untertext bei „Was in welcher Tabelle steht“ entfallen (stehen schon im Kopf).
- Neue Datei `verlauf.py`, neue Schnittstelle `GET /api/verlauf` (rechnet nur auf der Zuwachs-Statistik und dem Analyse-Cache). Die Integration ändert sich nicht.

## 0.5.6b34 (Beta)
- **Dashboard in Unterreitern (Punkt 307):** Datenmenge (Donut), Beziehungen, Wo der Platz liegt und Was in welcher Tabelle steht sind eigene Unterreiter, die die Höhe bis zum Fensterrand ohne Scrollbalken füllen (Diagramme skalieren, Texte werden bei Bedarf verkleinert). Der Browser merkt sich den gewählten Unterreiter. Die Legende des Donuts steht in Spalten, ihr Erklärtext liegt hinter dem ⓘ; die Statuszeile ist gekürzt.
- **Dezentere aktive Knöpfe:** im Dashboard (Unterreiter, Vorhaltezeit, Sicht) und im Reiter Analyse (abgetönte Fläche statt voller Füllung).
- **Analyse: Anteil bezogen auf die angezeigte Ebene:** Die Anteile der Zeilen ergeben 100 % (Integrationen: alle Entitäten, Geräte: die gewählte Integration, Entitäten: das gewählte Gerät); bisher bezogen sie sich immer auf alle Integrationen.
- **Analyse: Knopfleiste bleibt beim Scrollen stehen** (Vorhaltezeit, Sicht, Erstauftreten) unter den Reitern.

## 0.5.6b33 (Beta)
- **Dashboard: Donut als Hauptansicht (Punkt 306):** Oben im Reiter Dashboard steht ein zoombarer Donut über Integration → Gerät → Entität. Klick auf ein Segment oder einen Legendeneintrag zoomt hinein, die Mitte und der Pfad darüber gehen eine Ebene zurück. Vorhaltezeit (Alle, Kurzzeit, Langzeit) und Sicht (Zuwachs, Bestand) lassen sich umschalten, der Pfad bleibt dabei erhalten. Der Knopf „Im Reiter Analyse öffnen“ übernimmt Vorhaltezeit, Sicht, Integration und Gerät. Die Farben der größten Integrationen bleiben in allen Ansichten gleich.
- **Bisherige Dashboard-Inhalte einklappbar:** Beziehungen der Tabellen, Wo der Platz liegt und Was in welcher Tabelle steht sind jetzt Blöcke unter dem Donut, standardmäßig zu; der Browser merkt sich die geöffneten.
- **Analyse: Spaltenbreiten einstellbar:** Griff am Spaltenkopf ziehen, Doppelklick stellt die Standardbreite wieder her, „Spaltenbreiten zurücksetzen“ setzt alle zurück. Die Breiten werden je Ebene im Browser gemerkt.
- Neue Schnittstelle `GET /api/verursacher/baum` (Baum aus dem Analyse-Cache). Die Integration ändert sich nicht.

## 0.5.6b32 (Beta)
- **Neuer Reiter „Analyse“ (Punkt 305):** Zeigt, wer die Datenmenge treibt – nach Integration → Gerät → Entität (Klick auf eine Zeile führt eine Ebene tiefer, Pfad und aktive Filter als Chips über der Tabelle). Nur Entitätsdaten: States mit Attributen sowie 5-Min- und Stundenstatistik; Events, Statistik ohne Entität und die Verwaltungstabellen gehören nicht dazu. Der Reiter steht zwischen Dashboard und Entitäten und trägt das Rot der Marke (`--zf-ana`), damit er sich von Istzustand, Löschmenge und Prognose abhebt.
- **Sicht und Vorhaltezeit:** „Sicht“ schaltet zwischen Zuwachs je Tag (Standard, Ø der letzten 7 vollen Kalendertage) und Bestand. „Vorhaltezeit“ wählt Alle, Kurzzeit (States, 5-Min, Attribute) oder Langzeit (Stundenstatistik); Zuwachs, Bestand, geschätzter Platz und Erstauftreten folgen der Auswahl. In der Langzeit schreibt jede aktive Entität mit Statistik gleich viel, die Kurve ist dort flach.
- **Pareto-Kurve und Erstauftreten:** Die Kurve über alle Entitäten nennt, wie viele Entitäten 50, 80 und 90 % ausmachen. Die Balken „Seit wann gibt es die Entitäten?“ gruppieren nach der ersten Langzeitstatistik, nach Alter abgestuft (Tage, Wochen, Monate, Jahre); ein Klick filtert. Das Dropdown „Erstauftreten“ bietet seit 7, 30, 90 Tagen, 1 Jahr, ein Datum aus dem Kalender und „ohne Statistik (unbekannt)“.
- **Bedienung:** Spalten sortierbar wie in den anderen Tabellen (Klick, Umschalt+Klick), Spaltenköpfe mit Gruppenzeile, weißer Pfeil ↓ für den Drilldown, blaues ↗ öffnet den Tab Entitäten (eine Entität, alle einer Integration oder eines Geräts; vorherige Filter werden geleert).
- **Knopf „Analyse starten“** im Design des Reiters (Marken-Rot statt Signalrot).
- Neue Datei `verursacher.py`, neue Schnittstelle `GET /api/verursacher`; sie rechnet nur auf dem Analyse-Cache. Die Integration ändert sich nicht.

## 0.5.6b31 (Beta)
- **Dashboard: Balken je Spalte (Punkt 304):** In den Tabellenkarten steht rechts neben jeder Spalte ein Balken mit der geschätzten Größe der Spaltenwerte. Die Nulllinie liegt am rechten Kartenrand, die Balken wachsen nach links; Maßstab ist die größte Spalte der Karte, Größe und Byte je Zeile im Tooltip. Die Größen werden als Schritt 7 der Analyse aus einer Stichprobe der jüngsten 100.000 Zeilen je Tabelle auf die Zeilenzahl hochgerechnet (ca. 1 s, ohne Indizes) und im Tagesstand `struktur.db` gespeichert; bis zur nächsten Analyse zeigt das Dashboard noch keine Balken. Die Karten sind dafür etwas breiter

## 0.5.6b30 (Beta)
- **Vorhaltung im Löschplan (Punkt 299):** Die Spalte „Vorhaltung · in diesem Lauf“ schreibt die Tage wie sonst in der App ohne Leerzeichen und deutsch: „K 7T · L 7T“ statt „K 7 d · L 7 d“, ebenso „(Ziel 30T)“ und die Gruppen in der Rückfrage („12 × 7T“)
- **Warnung im Tooltip „Analyse starten“ (Punkt 300):** Zeigt der Knopf das gelbe Ausrufezeichen, beginnt die auslösende Zeile im Tooltip mit „! Analyse:“ bzw. „! Attribut-Analyse:“, fett in der Warnfarbe
- **Dashboard „Was in welcher Tabelle steht“ (Punkt 301):** Aufzählungen (Domains, häufigste Event-Typen, Statistik-Arten, Quellen, Einheiten, Schema-Versionen) stehen als eingerückte Liste „Kategorie: Wert“ statt als Fließtext
- **Integration 0.5.6 (Punkte 296–298):** heißt jetzt „RS DB Hygiene Manager“ (Integration, Eintrag, Gerät; Domain, Dienste und Entitäts-IDs bleiben), zeigt ihre Version in den Gerätedaten (`sw_version`) und als Diagnose-Sensor `sensor.rs_db_hygiene_version_integration`. Sie erscheint als Release 0.5.6 in HACS; die App 0.5.5 bleibt das aktuelle App-Release

## 0.5.6b29 (Beta)
- **Attribute gezielt abtrennen (Punkt 295, Integration):** Bei Regeln, die Attribute kürzer halten als die States, trennte die Integration bisher jeden alten State von seiner Attributzeile – auch wenn neuere States dieselbe Zeile weiter benutzen und sie deshalb gar nicht frei wird. Bei Sensoren mit gleichbleibenden Attributen hieß das: z. B. 213.000 geänderte States für eine einzige entfernte Attributzeile. Jetzt trennt die Integration nur noch States ab, deren Attributzeile danach wirklich frei wird; die übrigen alten States behalten ihre (noch gebrauchten) Attribute. Freigegeben wird genau so viel Platz wie vorher. Im Live-System sinkt die Arbeit dadurch von 247.811 auf 89.854 geänderte States (−64 %). Die Antwort von `rs_db_hygiene.purge` (Tabelle `states_attribute`) nennt zusätzlich `behalten`; Löschprotokoll und Laufdialog zeigen, wie viele alte States ihre Attribute behalten
- **Eigene Obergrenze fürs Abtrennen (Punkt 295):** Abgetrennte States zählten bisher auf die Obergrenze für Statistik und Events. Im Lauf vom 21.10. war sie damit voll (360.193 gelöscht + 1.639.807 abgetrennt = 2 Mio.); 202 Attribut-Aufträge blieben liegen und erschienen als Überhang – darunter genau die mit dem Platzgewinn (Adaptive Lighting, EnOcean). Neue App-Option `loeschen_max_zeilen_attr` „Höchstens abgetrennte States pro Lauf (Attribute)“, Vorgabe 2.000.000. Der Löschplan rechnet Attribut-Aufträge nicht mehr gegen die Grenze von Statistik und Events. Überhang-Begründung, Obergrenzen-Text und Hilfe nennen die neue Grenze; ältere Läufe behalten ihre bisherige Begründung
- Die Integration muss mit aktualisiert werden (HA-Neustart); mit der alten Integration trennt die App wie bisher pauschal ab, aber schon mit der eigenen Grenze

## 0.5.6b28 (Beta)
- **Zuwachs-Statistik aus einer alten Datenbank nachtragen (Punkt 294):** Neues Skript `nachtrag.py` zählt in einer Kopie der Recorder-Datenbank von vorher (etwa aus einem Backup) je vollem Kalendertag dieselben Werte wie die Analyse – States, 5-Min, Langzeit, Events je Typ und neue Attribute – und schreibt sie in `zuwachs.db`. So bekommen die Zuwachs-Charts die Tage zurück, die die App oder der Recorder schon gelöscht hatte. Werte werden nie kleiner (MAX), der erste und letzte Tag der Kopie bleiben außen vor, die Kopie wird nur gelesen. Aufruf im Container: `python3 nachtrag.py --alt <Kopie> --ziel /data/zuwachs.db [--probe]` (vorher `zuwachs.db` sichern; Zeitzone wie im Add-on)
- **Lücken in der Zuwachs-Statistik:** Liegen zwischen nachgetragenen und bisherigen Tagen Tage ohne Messung, merkt sich `zuwachs.db` sie als Lücke (`<quelle>_luecken`). Dort liefern `GET /api/zuwachs` und `GET /api/zuwachs/events` keinen Wert statt 0; die Linien der Zuwachs-Charts (auch Events und Event-Regelkarte) sind an diesen Tagen unterbrochen, der Tooltip zeigt „–“. Lücken vor der Speichergrenze (`zuwachs_monate`) entfallen mit ihren Tagen
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b27 (Beta)
- **Eigene Farben im Dashboard (Punkt 289):** Die Zweige im Reiter Dashboard nutzen nicht mehr die Farben der Zuwachs-Charts, sondern ein eigenes Schema, das sich von den Signalfarben der App abhebt (Istzustand rot, Löschmenge gelb, Prognose grün, Vorhaltezeiten blau, Tote Muster magenta): Zustandsverlauf Nachtblau, Event-Bus Purpur, Statistik Bronze, Verwaltung grau. Im hellen Modus dunkler, im dunklen heller als die Signalfarben; die Abstände sind gemessen (OKLab). Logische Verbindungen ohne Fremdschlüssel sind schwarz bzw. weiß gestrichelt statt rot, die Veränderung im Platzbalken steht in Textfarbe mit ▲/▼ statt gelb/grün
- **Anteil je Tabelle im Diagramm (Punkt 290):** Jeder Tabellenkasten im Reiter Dashboard zeigt oben rechts in einem Ring den Anteil der Tabelle am belegten Speicherplatz (Daten und Indizes); der Bogen wächst mit dem Anteil. Der Tooltip nennt den Platz und zum Vergleich den Anteil an allen Datenzeilen – der Speicherplatz ist der aussagekräftigere Wert, weil Zeilen je Tabelle sehr unterschiedlich groß sind
- **Ersparnis in der Regelkarte passt zu „Prognosen je Regel“ (Punkt 291):** Eine gespeicherte Regel zeigte in ihrer Karte „Ersparnis im Prognosezeitraum 0,00 MB“, während die Tabelle z. B. 21,5 GB auswies. Die Karte verglich mit dem heutigen Regelwerk, in dem die Regel selbst schon steckt; die Tabelle vergleicht mit „ohne Regeln“. Jetzt zeigt die Karte bei gespeicherten Regeln die Ersparnis wie die Tabelle und, sobald in der Maske etwas geändert ist, „davon durch die Änderung …“ (mit der Aufteilung Kurzzeit/Attribute/Langzeit). Neue Regeln heißen „zusätzliche Ersparnis“ (gegenüber den heutigen Regeln). Der Tooltip erklärt den Vergleich
- **Zuwachs-Chart in der Event-Regelkarte (Punkt 292):** Regeln vom Typ event haben direkt unter der Überschrift der Karte den aufklappbaren Bereich „Zeilen pro Tag (Zuwachs)“ wie die Entitäten-Karte. Er zeigt die neuen Event-Zeilen pro Tag aller Event-Typen, auf die die Muster passen (bei `script_*` die Summe aller passenden Typen; gleiche Prüfung wie die Regel selbst), dazu wie in der Kachel Events auf Knopfdruck die Einzelverläufe (Top 5, Top 10, alle). Bei einem genauen Namen trägt die Linie den Namen des Event-Typs. Darüber: Zahl und Namen der passenden Typen und der Schnitt der letzten 7 Tage. Lädt erst beim Aufklappen und folgt Änderungen der Muster. `GET /api/zuwachs/events` nimmt dafür `?muster=…` (kommagetrennt)
- **Gemessene Zeilengrößen (Punkt 293):** Prognose, Löschmenge sofort, Prognose-Verlauf und Empfehlungen rechnen nicht mehr mit festen Größen je Zeile vom 10.10.2026, sondern mit den Werten der letzten Analyse aus `struktur.db` (Platz der Tabelle samt Indizes ÷ Zeilen): States, 5-Min, Langzeit, Events (events + event_data je Event-Zeile) und der Attribut-Faktor (Platz samt Index ÷ JSON-Länge). Fehlt eine Messung oder ist sie unplausibel (unter 10.000 Zeilen oder außerhalb fester Grenzen), gilt für diesen Wert weiter der Festwert. Der Reiter Dashboard nennt unter „Wo der Platz liegt“, womit gerechnet wird. Im Testsystem: States 175 B statt 181 B, Events 150 B statt 145 B, Attribute ×1,23 statt ×1,15 – die Prognose sinkt um 2,7 %, die Löschmenge sofort steigt um 6,5 %. Die Prognosezahlen ändern sich dadurch nach jeder Analyse leicht mit
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b26 (Beta)
- **Reiter „Dashboard“ (Punkt 288):** ganz links, graue Oberkante, öffnet sich beim Laden der Seite (bisher Entitäten); zeigt den Aufbau der Recorder-Datenbank mit den Zahlen der letzten Analyse: die Beziehungen der Tabellen als Diagramm (Zustandsverlauf, Event-Bus, Statistik, mit Zeilen je Tabelle und den Verbindungen ohne Fremdschlüssel), „Wo der Platz liegt“ (Daten und Indizes je Tabelle, Tooltip mit den einzelnen Indizes, Veränderung gegenüber dem Stand davor) und „Was in welcher Tabelle steht“ (je Tabelle Begriff, Inhalt, Zeitraum, Zeilen und Platz)
- Die Analyse erfasst dafür als Schritt 7 einen Tagesstand in `struktur.db` (Platz per `dbstat`, ca. 10–20 s; Zeilen der großen Tabellen aus den Tageszahlen der Analyse, die kleinen per Zählung). Die Datei wird fortgeschrieben, Stände älter als die Speicherdauer der Zuwachsdaten (`zuwachs_monate`) entfallen. Fehlt die Datei beim Start, läuft einmal sofort eine Analyse. Neue Schnittstelle `GET /api/struktur`
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b25 (Beta)
- **Zuwachs-Chart der Kachel „Datenzeilen gesamt“ (Punkt 283):** Ein Klick auf die Kachel Istzustand / Datenzeilen gesamt öffnet „Neue Zeilen pro Tag“ über alle Entitäten (States, 5-Min-Statistik, Langzeit, Attribute, Events) im Stil des Entitäten-Charts. Die Y-Achse hat jetzt Schritte bis in die Milliarden und kürzt ab einer Million als „2 Mio.“ (vorher blieb bei Summen nur eine abgeschnittene Marke)
- **Events in der Zuwachs-Statistik (Punkt 284):** `zuwachs.db` führt die Event-Zeilen pro Tag als fünfte Quelle „events“ je Event-Typ (Kennung `ev:<Typ>`); sie zählen nur in der Summe über alle Entitäten. Eine ältere Datei bekommt die Spalte bei der nächsten Analyse nachgerüstet, die Daten bleiben. Events reichen nur so weit zurück, wie die Events-Tabelle der Datenbank Zeilen hält
- **Einheitliche Spaltenfolge (Punkt 285):** Summe | States | 5-Min | Attribute | Langzeit | Events – im Tab Löschen, im Löschprotokoll (Läufe, Monatssumme, Einzellauf), in den Prognosen je Regel (Ersparnis) und im Kachelraster oben (Attribute vor Langzeit und Events). Gilt ab jetzt statt der Folge aus 0.5.6b6 (Punkt 243)
- **Event-Chart je Typ (Punkt 286):** Die Kachel Istzustand / Events öffnet „Events – Zuwachs pro Tag“: die Summe aller Event-Typen und auf Knopfdruck die Einzelverläufe der Top 5, Top 10 oder aller Event-Typen (Rangfolge nach den Zeilen im gewählten Zeitraum), mit Legende zum Ein- und Ausblenden und Tooltip. Neue Schnittstelle `GET /api/zuwachs/events`. Jede der drei Kacheln öffnet genau ein Popup
- **Speicherdauer der Zuwachsdaten (Punkt 287):** Neue App-Option `zuwachs_monate` („Speicherung Zuwachsdaten (Monate)“, 1 bis 240, Vorgabe 24). Ältere Tageswerte entfernt die nächste Analyse und kürzt die Abdeckung der Charts; entfernte Tage werden nicht wieder aus dem Analyse-Cache geholt. Beide Zuwachs-Dialoge nennen die Einstellung, dazu ein FAQ-Eintrag in der Hilfe
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b24 (Beta)
- **Dauer und Backup-Pause in einer Spalte (Punkt 282):** Im Löschprotokoll entfällt die Spalte „Backup-Pause (davon)“. Hat ein Lauf auf ein HA-Backup gewartet, steht seine Dauer als gelber Chip; der Tooltip nennt die Pause (Länge, Zahl der Pausen) und erklärt sie. Läufe ohne Pause zeigen die Dauer wie bisher. Sortierung nach der Gesamtdauer; der CSV-Export behält beide Werte als „Dauer (s)“ und „davon Backup-Pause (s)“. Hilfetexte angepasst
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b23 (Beta)
- **Banner Regelwerk-Check aufgeräumt:** Chips und Haken erscheinen nur noch, wenn sie Werte haben; ohne jeden Eintrag verschwindet das ganze Banner. Der Text „alle Vorschläge übernommen: Regeln … → …“ und der Chip „keine Befunde“ entfallen. Reihenfolge: rot, magenta (Tote Muster), gelb, grau; rot und magenta fett, auch in der Spalte „Empfehlung“. Tote Muster zählen nicht mehr als Hinweis (grau), sondern für sich; neuer Filterwert „Tote Muster“. Der Knopf „Tote Muster (n) …“ zählt alle Regeln, auch passive
- **Aktivität im Dialog:** Der blaue Knopf jedes Dialogs zeigt nach dem Klick einen drehenden Ring, bis die Aktion fertig ist; ein zweiter Klick wird ignoriert
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b22 (Beta)
- **Tote Muster in Regeln (Punkt 281):** Der Regelwerk-Check prüft Muster mit genauer Entity-ID (entity, E:, glob und schutz ohne Platzhalter) jetzt live gegen Registry und HA-Zustände; bisher galt nur „fehlt in der Analyse“, umbenannte oder gelöschte Entitäten mit Altdaten wurden nicht erkannt. Fallback bei nicht erreichbarem HA: letzte Analyse (verwaiste zählen als tot). Deaktivierte Entitäten gelten als lebendig
- **Knopf „Tote Muster …“ im Regelwerk-Check:** Liste über alle Regeln (auch passive) mit Befund (in der Registry gelöscht / nirgends bekannt) und den Daten, die noch in der DB liegen; Auswahl per Haken, Entfernen mit Rückfrage und Sicherung der Regeln. Regeln ohne Muster entfallen. Neue Schnittstellen `GET /api/regeln/tote`, `POST /api/regeln/tote/entfernen`
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b21 (Beta)
- **Zuwachs-Chart ohne Statistik (Punkt 280):** Entitäten ohne `state_class` (und ohne Statistikzeilen) haben in Home Assistant keine 5-Min- und keine Langzeit-Statistik. Das Chart „Zeilen pro Tag (Zuwachs)“ zeigte dafür bisher 0 und wirkte wie ein Fehler. Jetzt entfallen diese beiden Linien, die Legendenknöpfe sind ausgegraut („Keine Statistik: Die Entität hat keine state_class“), und über dem Chart steht ein Hinweis
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b20 (Beta)
- **Wartesignal beim Laden (Punkt 278):** Bis die ersten Tabellen geladen sind, zeigt die Seite in der Mitte das Piktogramm mit einem dezent pulsierenden Glimmen in seiner Form und „please wait…“ – die Seite wirkt nicht mehr defekt. Blendet von selbst aus, ist nicht im Weg und läuft bei „Bewegung reduzieren“ ohne Animation
- **Neue Spalten trotz gemerkter Spaltenauswahl (Punkt 279):** Wer in einer Tabelle schon Spalten abgewählt hatte, sah neue Spalten nie (so fehlte „Überhang“ in den Läufen). Eine neue Spalte erscheint jetzt einmal von selbst; danach gilt wieder die eigene Auswahl
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b19 (Beta)
- **Löschprotokoll: neue Spalte „Überhang“ (Punkt 277):** zeigt, was ein Lauf geplant, aber nicht gelöscht hat (Zeilen und Attributzeilen). Roter Chip: Aufträge, die wegen der Obergrenze gar nicht begonnen wurden; gelber Chip: nur teilweise abgearbeitete Aufträge. Der Tooltip nennt den Grund (z. B. „Obergrenze Statistik/Events 2.000.000 = 222.187 gelöscht + 1.777.813 States abgetrennt“) und wie viel nach dem Lauf insgesamt noch fällig ist. Die Spalte steht als rote Gruppe zwischen Langzeit und Aufrufe und ersetzt „Rest danach“
- **Einzellauf:** Kasten „Überhang“ mit den Gründen, nicht begonnene Aufträge stehen jetzt in der Liste, Spalten „geplant“ und „Überhang“ je Auftrag (die Plan-Zahl je Auftrag trägt das Protokoll erst ab dieser Version, die Gründe werden auch für ältere Läufe angezeigt)
- Kopfzeile des Einzellaufs ohne „purge_keep_days“ und „Grenze lokale Mitternacht“
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b18 (Beta)
- **Tabellen mit Zeilenauswahl und Seitenwechsel (Punkt 276):** Regeln, Löschen, Prognosen je Regel, Läufe und Gelöscht je Entität und Monat haben vor „CSV“ bzw. über der Tabelle die Auswahl „Zeilen“ (Regeln, Löschen, Prognosen: 25, 50, 100, 250; Läufe und Monatssumme wie bisher) und unter der Tabelle den Seitenwechsler ‹ › wie im Tab Entitäten
- **Neue Stufe „automatisch“:** zeigt so viele Zeilen, wie in die Tabellenbox passen – ohne senkrechte Leiste, der Kopf bleibt stehen; rechnet bei Fenstergröße und Reiterwechsel neu. Regeln und Prognosen reichen bis zum unteren Fensterrand
- **Reiter Regeln:** der Textblock „Ohne eigene Kurzzeit …“ und der Rang-Hinweis unter der Tabelle entfallen; das Banner „Attribut-Standard“ steht zwischen Chips und Knöpfen und scrollt weg, die Knopfleiste bleibt oben stehen
- **Abstände:** Reiter → Chips → Knopfleiste auf allen Reitern gleich groß (ca. 12 px); die Kopfleiste ist dafür in Reiter plus Chips und die Knopfleisten geteilt
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b17 (Beta)
- **Zuwachs-Statistik (neue Datei `zuwachs.db`):** Nach jeder Analyse schreibt die App je Entität und abgeschlossenem Kalendertag vier Zahlen fort: neue Zeilen in States, 5-Min-Statistik, Langzeit und Attributen. Anders als der Cache wird die Datei nie neu aufgebaut, die Tageswerte bleiben also auch nach Purge und Löschläufen erhalten (ein erfasster Tag wird nie kleiner). Abruf: `GET /api/zuwachs?entity=sensor.x&von=2026-09-01&bis=2026-10-01` (ohne `entity` die Summe aller Entitäten; `null` = Tag außerhalb der Abdeckung der Quelle, `0` = keine neuen Zeilen)
- Beim ersten Lauf wird übernommen, was die Recorder-Datenbank noch hat (ohne den angeschnittenen ältesten Tag); was die App vorher schon gelöscht hat, ist zu niedrig erfasst. Attribute lassen sich nicht rückwirkend ermitteln und werden erst ab dem übernächsten Tag nach dem ersten Lauf erfasst. Chart „Zeilen pro Tag (Zuwachs)“ im Dialog einer Entität (aufklappbar; 30 Tage, 90 Tage, 1 Jahr, alles; Linien per Klick auf die Legende ein-/ausblenden). Aufbewahrung unbegrenzt (ca. 30–50 MB pro Jahr bei 3.000 Entitäten)
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b16 (Beta)
- **Status-Chips auf den Reitern mit Entitäten (Punkte 270 bis 272):** unter der Tab-Leiste (Entitäten, Empfehlungen, Regeln, Löschen, Löschprotokolle, Prognosen je Regel) stehen jetzt Chips: **Lösch-Standard** (Regel HA:standard: „Lösch-Standard: 90 Tage · Langzeit 1 Jahr“ bzw. orange „global 7.300 Tage“ bei passiver Regel), **Attribute** („wie Kurzzeit“ oder „Standard 30 Tage“), **Schutz** (Regeln, Entitäten, ob die Attribute mitgeschützt sind) und – nur bei Auffälligem – **Veraltet** (Analyse oder Attribut-Analyse älter als 26 Stunden), **Integration** (fehlt, zu alt) und **Sperre** („Löschen aus“, „Automatik aus“). Ein Klick öffnet bzw. zeigt, was dahintersteht. Der Kasten „Attribut-Standard“ im Reiter Regeln aktualisiert sich nach dem Speichern und nennt die Wirkung
- **Integration (Punkt 272):** schickt ab dieser Version ihre Versionsnummer mit jeder Anfrage an die App; die App zeigt im Chip, wenn sie zu alt für das Löschen der Attribute ist (Betas der Integration müssen von Hand nach HA kopiert werden)
- **Tabelle Entitäten (Punkte 273, 274):** Klick auf den Chip der Herkunft (Gerät, UI, YAML …) wählt die Herkunftsart im Spaltenkopf und filtert; Klick auf den Regel-Chip bzw. „Std.“ in Kurzzeit, Attribute und Langzeit filtert nach dieser Regel bzw. nach „nur Standard“ (Umschalt+Klick öffnet die Regel wie bisher)
- **Warnung vor dem Löschlauf (Punkt 268):** „Die App läuft im HA-Standard“ erscheint nur noch, wenn der Lauf HA:standard anfasst (alle aktiven Regeln oder diese Regel), nicht bei einem Lauf für eine einzelne andere Regel
- **Attribute in der Regelmaske (Punkt 269):** die leere Option heißt auch bei den Attributen „– nicht gesetzt –“

## 0.5.6b15 (Beta)
- **„gezählt“ bei Attribut-Läufen genau (Punkt 267):** die Spalte „gezählt“ im Löschprotokoll und der Banner zählen bei Attribut-Aufträgen nur noch die Attributzeilen, die nach dem Abtrennen wirklich wegfallen – also ohne die, die ein neuerer State derselben Entität, der neueste State oder eine andere Entität noch benutzt. „gezählt“ entspricht damit genau dem, was danach unter „gelöscht“ steht (bisher stand dort bis zu doppelt so viel)
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b14 (Beta)
- **Löschprotokoll und Banner bei Attribut-Läufen (Punkt 266):** „gezählt“ und „gelöscht“ rechnen bei Attribut-Aufträgen jetzt beide in Attributzeilen (bisher stand bei „gezählt“ die Zahl der abgetrennten States, bei „gelöscht“ die der Attributzeilen); der Banner und der Fortschritt zählen die entfernten Attributzeilen gegen „geplant“ und „gezählt“. „gelöscht“ kann kleiner als „gezählt“ sein, wenn neuere States dieselbe Attributzeile noch benutzen (Tooltip der Spalte)
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b13 (Beta)
- **Plan nach einem Attribut-Lauf (Punkt 260):** nach einem Lauf nimmt die App die erledigten Attributzeilen selbst aus der Attribut-Analyse (`attribute.db`), sodass Plan, Kasten und Löschmenge sofort stimmen – bisher zeigte der Plan bis zur nächsten Attribut-Analyse die alten Zahlen; neben „Analyse“ steht im Tab Löschen ein Chip mit dem Stand der Attribut-Analyse, und „Plan neu laden“ meldet „berechne …“ und „✓ neu berechnet“
- **Recorder beschäftigt (Punkt 261):** dauert ein Auftrag mindestens 60 s bei wenig Arbeit, steht im Löschprotokoll „Recorder war beschäftigt (vermutlich Repack oder Backup)“ (und im App-Log) – etwa wenn eine HA-Automation nach dem Lauf ein `VACUUM` startet
- **Events-Prognose (Punkt 255):** der Tageszuwachs der Events wird durch die Zahl der Tage geteilt, für die es Daten geben kann (bei einer 7-Tage-Regel 6, höchstens 7), statt fest durch 7 – die Prognose lag dort etwa 14 % zu niedrig; die States rechnen unverändert fest durch 7 (Punkt 192)
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b12 (Beta)
- **Attribute in der Oberfläche (Punkte 258, 262):** der Dialog „Eigene Vorhaltezeiten“ für einzelne Entitäten hat jetzt einen Block „Attribute“ (Regel `E:<Entität>` mit Attribut-Wert); die Live-Vorschau der Regelmaske hält einen reinen Attribut-Wert nicht mehr für „kein Wert“; der Block heißt „Attribute“, der Hinweis darunter „leer = wie Kurzzeit“ (bzw. die Dauer des Attribut-Standards)
- **Rückfrage und Kasten im Tab Löschen (Punkt 259):** Attributzeilen werden als gelöscht beschrieben („die States bleiben erhalten, verlieren aber ihre Attribute“) und zählen in der Zeilensumme mit
- **Oberfläche (Punkte 263 bis 265):** Popups 15 % breiter, Titeltext doppelt so groß; die Auswahlfelder der Wertblöcke (Kurzzeit, Attribute, Langzeit) stehen nebeneinander auf einer Höhe; ID, Name und Typ in der Regelmaske stehen bündig
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b11 (Beta)
- **Anzeige beim Abtrennen der Attribute (Punkt 257):** während eines Laufs mit Attribut-Aufträgen stand der Fortschritt auf „0 von … Zeilen gelöscht“, obwohl die Attribute abgetrennt wurden – die abgetrennten States zählen jetzt im Fortschritt mit („… Zeilen gelöscht bzw. States von ihren Attributen abgetrennt“), und das App-Log nennt „States abgetrennt“ samt entfernter Attributzeilen statt „gelöscht“
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b10 (Beta)
- **Löschplan und Protokoll (Punkt 256):** Attribut-Aufträge (Attribute von den States trennen) zählen nicht mehr in „geplant“, Überhang und „Läufe nötig“ – sie trennen ab und löschen nicht, deshalb stand bisher dauerhaft die Zahl der Attributzeilen als Differenz zwischen „geplant“ und „gelöscht“. Der Plan führt sie getrennt (`attr_getrennt`); im Tab Löschen nennen Kasten und Rückfrage „Attribute … werden von den States getrennt (die States bleiben)“, auch wenn sonst nichts gelöscht wird
- **Integration zu alt (Punkt 256):** kennt die Integration die neue Tabelle nicht, bricht der Lauf die Attribut-Aufträge nach dem ersten Fehler ab und schreibt einen Sammelhinweis („– N weitere Attribut-Aufträge übersprungen“) statt hunderter Einträge; die übrigen Aufträge laufen weiter
- Die Integration ändert sich nur in der Versionsnummer (der Dienst für die Attribute kam mit 0.5.6b9)

## 0.5.6b9 (Beta)
- **Attribut-Standard und Attribut-Wert je Regel (Punkt 254):** Attribute haben wieder eine eigene Frist. Im Reiter Regeln gibt es unter der Tabelle den Kasten „Attribut-Standard“ (Voreinstellung „wie Kurzzeit“, z. B. 30 Tage einstellbar); jede Regel kann einen eigenen Attribut-Wert setzen (leer = Standard, nie länger als die Kurzzeit). Nach der Frist trennt der Löschlauf die Attribute von den States (die States bleiben bis zu ihrer Kurzzeit) und entfernt die danach unbenutzten Attributzeilen. Schutz-Regeln haben die Option „Attribute mitschützen“ (Voreinstellung an, wie bisher)
- **Neue Empfehlung „Attribute“ (Punkt 254):** Sammelregel nur mit Attribut-Wert 14 Tage für Entitäten mit großem Attribut-Zuwachs (ab 100 MB im Prognosezeitraum je Entität); die Kurzzeit bleibt. Ersetzt den bisherigen Grund „große Attribute“ bei den Kurzzeit-Vorschlägen
- **Regelwerk-Check und Empfehlungen** rechnen die Attribute mit (Gewinn und Überstimmung, wirksame Tage, Ersparnis und Löschmenge der Attribute getrennt ausgewiesen); Spalte „Attribute“ in den Tabellen Entitäten und Regeln, Teil „A“ im Löschplan, Namenssuffix „– A 14T“ bei reinen Attribut-Regeln
- **Integration:** neue Tabelle `states_attribute` im Dienst `rs_db_hygiene.purge` (setzt `states.attributes_id` alter States auf NULL, löscht unbenutzte `state_attributes`-Zeilen, bereinigt den Cache des Recorders). **Die Integration muss mit aktualisiert werden** (HACS, danach HA-Neustart); ohne sie meldet der Löschlauf bei Attribut-Aufträgen „Integration zu alt“ und lässt die übrigen Aufträge laufen

## 0.5.6b8 (Beta)
- **„Ansehen“ bei mehreren Entitäten (Punkt 251):** in Empfehlungen mit mehr als einer Entität (z. B. Langzeit nirgends verwendeter Entitäten, Sammelregeln) zeigt „Ansehen“ jetzt nur die betroffenen Entitäten; Chip „Empfehlung: …“ mit ✕ über der Tabelle
- **Langzeit-Empfehlung (Punkt 252):** der Vorschlagswert für die Langzeit nirgends verwendeter Entitäten ist 1 Jahr statt 90 Tage
- **Ersparnis in MB und getrennt (Punkt 253):** die Vorschau „Neue Regel“ zeigt die Ersparnis ab unter 1 GB in MB und getrennt nach Kurzzeit und Langzeit; ebenso die Ersparnis im Kasten „Wer schreibt am meisten?“

## 0.5.6b7 (Beta)
- **Langzeit begrenzen (Punkt 249):** die Regel HA-Standard hat jetzt auch eine einstellbare Langzeit (Dauer oder unbegrenzt) und wird damit zum „Lumpensammler“ für alle Entitäten ohne eigene Langzeit-Regel. Zähler behalten ihre Langzeit immer. Neue Empfehlung der Art „Langzeit“: Sammelregel mit 90 Tagen Langzeit für alle nirgends verwendeten Entitäten (ohne Kurzzeit); Spalte „Wirkt auf“ in den Empfehlungen
- **Ersparnis mit Langzeit (Punkt 248):** die Vorschau „Neue Regel“ und die Empfehlungen rechnen die Langzeit jetzt in die Ersparnis ein (bisher nur in „sofort löschbar“)
- **Tabelle Empfehlungen (Punkt 249):** Spalte „Zuwachs“ entfernt (bei Langzeit-Vorschlägen irreführend), Spaltenköpfe wie im Reiter Regeln, Summe bei „Treffer“ entfällt; Tooltips von Zeilen, Speicher und Ersparnis nennen die Langzeit; Hilfe um die FAQ „Wie begrenze ich die Langzeitstatistik?“ ergänzt
- **Tooltips (Punkt 250):** nach einem Klick, einer Taste oder dem Mausrad erscheint nicht mehr der Browser-Tooltip, bis der Zeiger das Element verlässt

## 0.5.6b6 (Beta)
- **Löschtabellen einheitlich (Punkt 243):** Spaltenfolge in allen Löschtabellen Summe | States | 5-Min | Attribute | Events | Langzeit (Plan, Läufe, Lauf-Details, Monatssumme, Entitäten; bei Prognosen je Regel Summe | States | Attribute | Events | Langzeit). Die Summe enthält jetzt immer die Attribute; im Plan keine „≤“-Kennzeichnung mehr, in den Lauf-Details entfällt „Rest“. Läufe aus früheren Versionen bleiben unverändert (Summe ohne Attribute)
- **Vorhaltedauer im Löschprotokoll (Punkt 242):** die Spalte „keep_days“ heißt „Vorhaltedauer“ und zeigt „K 7T/L 1J“ (K = States, 5-Min, Attribute, Events; L = Langzeit; Einheit wie in der Regel gewählt, „alle“ bei vollständigem Löschen); ältere Läufe zeigen Tage
- **„integration“ statt „herkunft“ (Punkt 246):** der Regeltyp heißt in der Anzeige „integration“ (Typ-Spalte, Filter, Regelmaske, Rang-Texte, Empfehlungen, Regelwerk-Check); der interne Schlüssel „herkunft“ bleibt, keine Migration
- **Integration (Punkt 244):** der Sensor „DB-Größe“ übernimmt neue Werte höchstens alle 30 Minuten

## 0.5.6b5 (Beta)
- **Hilfe überarbeitet (Punkt 247):** Reiter „Hilfe“ auf den aktuellen Stand gebracht, u. a. FAQ „In welcher Reihenfolge lege ich Regeln an?“ (6 Schritte), neues Kapitel „Regelwerk-Check“, Sprungziele jetzt unter der klebenden Leiste sichtbar; Erwähnungen von purge_keep_days und configuration.yaml verlinken auf „Home Assistant vorbereiten“; Versionsangaben aus dem Hilfetext entfernt
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b4 (Beta)
- **Korrektur Löschprotokolle:** die Tabelle „Läufe“ war seit 0.5.6b3 auf ihre Mindesthöhe geschrumpft und zeigte keine Zeilen; die Höhenbegrenzung aus Punkt 240 gilt jetzt nur für die letzte Tabelle eines Reiters
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b3 (Beta)
- **Regelnamen (Punkt 241):** beim Speichern bekommt der Name das Suffix der Vorhaltedauer „– 30T/2J“ (Kurzzeit/Langzeit, ∞ = unbegrenzt, Event-Regeln „– 7T“); ein altes Suffix wird ersetzt. Gilt für alle Regeln, auch Schutz und HA-Standard („HA-Standard – 90T/∞“), und für alle Namen aus Empfehlungen und Regelwerk-Check
- **Tab Löschen (Punkt 229):** Umfang-Auswahl und „Plan neu laden“ stehen direkt neben „Jetzt ausführen“, der Umfang-Text daneben entfällt
- **5-Min-Statistik (Punkt 230):** wird im Löschlauf immer mit demselben keep_days wie die States der Entität gelöscht (auch bei Obergrenze); die Spalte Vorhaltung zeigt nur noch K und L
- **Löschprotokolle (Punkt 228):** nach einem neuen Lauf stehen Sortierung und Filter der Tabellen wieder im Ausgangszustand – auch nach dem Nachtlauf
- **Empfehlungen:** Regel für verwaiste Entitäten erscheint immer, solange keine aktive verwaist-Regel existiert (Punkt 239); Tabellenkopf bleibt beim Scrollen sichtbar, nach dem Speichern springt die Seite nicht mehr nach oben (Punkt 240)
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b2 (Beta)
- **Erweitern statt neu (Punkt 232):** passt ein Vorschlag in eine bestehende Regel gleichen Typs, bietet der Reiter Empfehlungen „In Rxx aufnehmen …“ an (⚠, wenn die Zielregel die Langzeit kürzt); bei der Massenauswahl fragt die App, ob aufgenommen oder neu angelegt wird
- **Sammelregel (Punkte 233/234):** ist eine Klassen- oder Integrationsregel nicht sicher (zu viele der Entitäten werden verwendet, oder sie verlängert die Kurzzeit anderer), schlagen die Empfehlungen eine Regel mit allen unbenutzten Entitäten der Klasse bzw. Integration vor
- **Integrationsregeln:** Kurzzeit wie bei den Einzelvorschlägen statt fest 30 Tage, Verwendungsprüfung wie bei Klassen, schon ab 3 Einzelvorschlägen
- **Wenig schreibende unbenutzte Entitäten (Punkt 236):** ab 100 Zeilen je Tag zählen sie für Klassen-, Integrations- und Sammelregeln mit; eigene Karten weiter erst ab 500
- **Diagnosewerte (Punkt 237):** Gruppen auch aus der HA-Kategorie „Diagnose“ (nur unbenutzte, Muster trifft nur solche), deutsche Endungen wie `_signalstarke` oder `_paket_id`
- **Regelwerk-Check (Punkt 238):** beim Zusammenlegen keine doppelte Notiz mehr
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.6b1 (Beta)
- **Regelwerk-Check im Reiter Regeln (Punkt 232):** prüft das bestehende Regelwerk – Gegenstück zum Reiter Empfehlungen, der nur neue Regeln vorschlägt. Kasten über der Tabelle mit Zählern und „Regeln vorher → nachher“, neue Spalte „Empfehlung“ mit einem Chip je Befund
  - rot: Regel unwirksam (setzt nirgends einen Wert) oder teilweise unwirksam (ein anderer Regeltyp hat Vorrang und setzt einen anderen Wert)
  - gelb: Muster doppelt, Regeln gleichen Typs mit gleichen Werten zusammenlegen, lange ID-Listen als Platzhalter, Event-Liste als `*`
  - grau: Muster ohne Entität, überflüssige Regel, meist überstimmt
- **Dialog je Befund:** Begründung, Vorschläge zur Wahl (bei „teilweise unwirksam“ ohne Vorauswahl: Ausnahme-Regel oder Werte angleichen), Liste „Änderungen am Regelwerk“ (gelöschte, neue, geänderte Regeln), Wirkung – „wirkungsneutral“ oder die betroffenen Entitäten mit Werten vorher und nachher. Der Knopf heißt wie die Aktion, z. B. „Regel R28 löschen“. Vor jeder Übernahme wird das Regelwerk gesichert; „Bewusst so“ blendet einen Befund aus
- Die Integration ändert sich nur in der Versionsnummer

## 0.5.5
Zusammenfassung der Testversionen 0.5.5b1 bis 0.5.5b14 (Einzelheiten darunter). Nach dem Update startet einmal eine neue Analyse (neuer Aufbau des Analyse-Speichers).
- **Neue Regeltypen:** `herkunft` (alles einer Integration, z. B. `unifi`) und `vielschreiber` (ab einer Schwelle in Zeilen je Tag, mit Hysterese – wer dazugehört, bleibt bis unter 80 % der Schwelle)
- **HA-Standard als Auffangregel:** Kurzzeit einstellbar; Hinweis im Reiter Empfehlungen nur bei der Grundeinstellung 10 Tage
- **Empfehlungen:** Vorschläge je Integration und je Geräteklasse statt vieler Einzelregeln; Kasten „Wer schreibt am meisten?“; Mehrfachauswahl mit „als passive Regeln anlegen“, „als aktive Regeln anlegen …“ (mit Warnprüfung) und „zu einer Regel zusammenfassen …“; Ersparnis unter 1 GB in MB; FAQ „In welcher Reihenfolge lege ich Regeln an?“
- **Prognose-Chart** an den DB-Größe-Kacheln, mit Vergangenheit und HA-Standard
- **Rangnummer der Regeln** (Stufe.Position) und einheitlich „X hat Vorrang vor: Y – Wert“
- **Tab Löschen:** Rückstand in Läufen, Spalte „Überhang (weitere Läufe)“ statt „fällig“ (zählte die States nicht), „Summe (excl. Attribute)“, Status als farbige Chips, Erklärung „Integration fehlt“
- **Reiter Events:** eine Spalte „Vorhaltezeit“ (Wert, Regel, wirksame Tage); Hinweis auf Event-Typen ohne eigene Event-Regel
- **Tooltips:** eigene Anzeige nach dem Schema „**Thema:** Inhalt“, kontextbezogen, Bedienhinweise je in eigener Zeile
- Zuwachs je Tag aus den 7 vollen Tagen vor heute; deaktivierte Entitäten mit eigenem Status; Spalte „Speicher frei (MB)“
- Die Integration ändert sich nur in der Versionsnummer; ihr Update über HACS ist optional

## 0.5.5b14 (Beta)
- **„hat Vorrang vor“ (Punkt 225):** einheitlich statt „überstimmt“ bzw. „gewinnt vor“, mit dem Wert der unterlegenen Regel – z. B. „EV:alle hat Vorrang vor: HA:standard – 90 Tage“; in der Regelmaske „R07 hat Vorrang (bei 12 Entitäten)“
- **Reiter Events (Punkte 226/227):** Regel, Vorhaltezeit und wirksame Tage in einer Spalte „Vorhaltezeit“ wie im Tab Entitäten, mit gemeinsamem Filter; Spalte Prognose entfällt
- **Reiter Prognosen je Regel (Punkt 224):** Block „Löschmenge sofort“ entfällt
- **Tooltips (Punkt 223):** Bedienhinweise wie „Klick:“ oder „Umschalt+Klick:“ stehen je in eigener Zeile, die Aktion fett

## 0.5.5b13 (Beta)
- **Löschplan: Überhang statt „fällig“ (Punkte 219, 222):** Die Spalte zählte die States nicht mit (Fehler seit 0.5.0). Jetzt „Überhang (weitere Läufe)“ – was dieser Lauf wegen der Obergrenzen nicht schafft; als eigene rote Spaltengruppe. Übersprungenes (Integration fehlt) zählt nicht dazu
- **Löschplan: Summe und Attribute (Punkt 221):** „Summe (excl. Attribute)“, „Attributzeilen (zus. zu Summe)“ direkt hinter der 5-Min-Statistik
- **„Integration fehlt“ erklärt (Punkt 222):** Tooltip – 5-Min-Statistik, Langzeit und Events löscht die App nur über die installierte und betriebsbereite Integration RS DB Hygiene
- **Event-Typen ohne eigene Regel (Punkt 204):** Hinweis im Reiter Events, unabhängig von der Menge, mit Knopf „Event-Regel für diese anlegen …“
- Tooltip-Thema auch unter fixierten Spalten richtig (Punkt 220)

## 0.5.5b12 (Beta)
- **Vielschreiber ohne Pendeln (Punkt 201):** Wer zu einer vielschreiber-Regel gehört, bleibt dabei, bis sein Zuwachs unter 80 % der Schwelle fällt (Hysterese, Stand je Analyse)
- **Empfehlungen per Massenauswahl (Punkte 212/213):** „als aktive Regeln anlegen …“ mit Warnprüfung vorab; „zu einer Regel zusammenfassen …“ – gleiche Regeltypen werden eine Regel, entity und glob eine glob-Regel, bei verschiedenen Kurzzeiten die längste oder je Kurzzeit eine Regel; ergibt sich genau eine Regel, öffnet sich die Regelmaske
- **Rückstand in Läufen (Punkt 200):** Tab Löschen schätzt, wie viele Läufe der Rückstand braucht; Tabelle Läufe mit Spalte „Rest danach (≈ Läufe)“
- **Tooltips (Punkte 215–218):** eigene Tooltip-Anzeige, überall nach dem Schema „**Thema:** Inhalt“ und kontextbezogen (Status-Chip im Löschplan, Kacheln nur ihre Zeile); Status im Löschplan als farbige Chips (grün vollständig, gelb teilweise, rot übersprungen)
- **Kleinigkeiten:** Spalten „Speicher frei (MB)“ / „Speicher (MB)“ statt „Platz“ (Punkt 209); Notiz der Empfehlungen „Empfehlung des RS DB HM“, ausgeschrieben im Tooltip (Punkt 211); neue FAQ „In welcher Reihenfolge lege ich Regeln an?“, verlinkt neben „Wer schreibt am meisten?“ (Punkt 214)

## 0.5.5b11 (Beta)
- **Empfehlungen je Integration (Punkt 205):** Ab 5 Einzelvorschlägen einer Integration (z. B. proxmoxve, unifi) kommt eine herkunft-Regel mit 30 Tagen statt vieler einzelner Regeln; nicht für Sammel-Integrationen wie mqtt, esphome oder template
- **Empfehlungen je Klasse (Punkt 208):** Mehrere Vorschläge derselben Geräteklasse (z. B. `sensor|frequency`) werden zu einer klasse-Regel, wenn die übrigen Entitäten der Klasse kaum verwendet werden; Uhrzeit-Sensoren (`time_date`) mit 1 Tag. Vorschläge für Integration oder Klasse entfallen, wenn sie eine heute kürzere Kurzzeit verlängern würden
- **„Nirgends verwendet“ nicht mehr für Automationen und Skripte (Punkt 206)**
- **Ersparnis in MB (Punkt 207):** unter 1 GB in MB, auch in der Summenzeile; „Ansehen“ filtert im Tab Entitäten nach Integration bzw. Klasse
- **Hinweis „HA-Standard aktiv“ (Punkt 210):** nur noch bei aktiver Regel mit 10 Tagen
- HACS-Prüfung (Validate) prüft wieder die Brand-Bilder

## 0.5.5b10 (Beta)
- **Rangnummer der Regeln (Punkt 199):** Jede Regel trägt ihren Rang als Stufe.Position – 0 Schutz, 1 E:, 2 entity, 3 glob, 4 klasse, 5 herkunft, 6 vielschreiber, 7 verwaist, 8 event, 99 HA-Standard. Zu sehen in der Löschtabelle (Spalte „Regel (Rang)“, Tooltip: gegen welche Regeln sie je Wert gewonnen hat) und im Reiter Regeln (Sortierung nach Rang = tatsächliche Vorrangfolge; ▲ verschiebt innerhalb der Stufe)
- **Statistik ohne Entität erklärt (Punkt 198):** Hinweis oben im Reiter – nur Anzeige, nie gelöscht, zählt nicht in Löschmenge und Prognose; endgültig entfernen in HA unter Entwicklerwerkzeuge → Statistiken

## 0.5.5b9 (Beta)
- **Regeltyp vielschreiber (Punkt 193):** Muster ist eine Schwelle in Zeilen je Tag (z. B. `1000`), optional mit Entity-Mustern als Einschränkung. Trifft aktive Entitäten ab dieser Schreibrate (ohne Zähler) – dynamisch nach jeder Analyse. Rang nach herkunft, vor verwaist
- **Regeltyp herkunft (Punkt 196):** alles einer Integration (z. B. `unifi`, `mobile_app`), Auswahl als Liste wie bei klasse; ohne Zähler und verwaiste, Rang nach klasse. Der Analyse-Cache kennt dafür die Integration je Entität (neuer Aufbau → nach dem Update einmal neue Analyse)
- **Wer schreibt am meisten? (Punkt 194):** Kasten im Reiter Empfehlungen – Top 10/25/50/100/250 mit Anteil am Zuwachs, Schwelle und Ersparnis bei wählbarer Kurzzeit; je Stufe „als Vielschreiber-Regel“ oder „als entity-Regel“
- **Empfehlungen mit Mehrfachauswahl (Punkt 195):** Auswahlspalte und Banner „als passive Regeln anlegen“ / „ignorieren“
- **Zuwachs je Tag aus 7 vollen Tagen (Punkt 192):** Spalte Zuwachs, Prognose und Empfehlungen rechnen mit dem Mittel der 7 vollen Kalendertage vor heute (fest ÷ 7) statt mit den letzten 24 Stunden; Events ebenso
- **Spalte „Platz frei (MB)“ (Punkt 197):** ersetzt im Tab Entitäten die Spalte „Attribute (MB)“ – Platz der ganzen Löschmenge sofort (States, 5-Min, Langzeit, Attribute), direkt neben der Summe

## 0.5.5b8 (Beta)
- **Prognose-Chart mit HA-Standard (Punkt 191, ersetzt Punkt 180):** Gelb und Grün rechnen die Regel HA:standard in ihrer eingestellten Kurzzeit mit – Grün immer, Gelb nur, wenn sie aktiv ist (oder mit Haken „passive Regeln mitrechnen“). Grau („nur HA-Standard“) bleibt fest bei 10 Tagen als Vergleich mit HA in der Grundeinstellung

## 0.5.5b7 (Beta)
- **HA-Standard als Auffangregel (Punkt 190):** Die Kurzzeit der Regel HA:standard ist einstellbar (Klick auf die Regel, nur Dauer; gilt auch für die Events, Langzeit bleibt unbegrenzt). Mit z. B. 90 Tagen fängt sie alles ohne eigene Regel auf – mit niedrigstem Rang und auch für Zähler, anders als eine glob-Regel `*`, die alle klasse-Regeln überstimmt. Die Linie „nur HA-Standard“ im Prognose-Verlauf rechnet weiter mit 10 Tagen
- **GUI hängt nach Wechsel des Prognosezeitraums (Punkt 189):** Gleichzeitige Anfragen rechnen denselben Probelauf nicht mehr mehrfach parallel; Rechnungen laufen nacheinander, wartende Anfragen übernehmen das Ergebnis

## 0.5.5b6 (Beta)
- **Prognose-Chart mit Vergangenheit (Punkt 188):** Links von „heute“ zeigt eine rote, durchgezogene Linie die bisherige DB-Größe aus der Langzeitstatistik des Integrations-Sensors „DB-Größe“ (Tagesmittel, höchstens 2 Jahre); eigener Legendeneintrag, per Klick ausblendbar, Tooltip je Tag. Die Prognoselinien sind gestrichelt und 1 px dick, „ohne Regeln“ ist violett statt rot

## 0.5.5b5 (Beta)
- **Deaktivierte Entitäten (Punkte 185/186):** Eigener Entitäts-Status „deaktiviert“ (in der Registry abgeschaltet, ohne Zustand) statt „aktiv“; Filter, Summenzeile und Hilfe kennen ihn. Die Regelart `deaktiviert` im Typ verwaist trifft sie (`alle` gilt nur für echte Verwaiste). Ihr Statistik-Eintrag bleibt auch bei Langzeit „keine“ erhalten; die Prognose rechnet keinen Zuwachs mehr für sie
- **Klasse und Einheit ohne Zustand (185):** Bei Entitäten ohne Zustand (deaktivierte) kommen device_class, state_class und Einheit aus der Registry – die Spalte Klasse ist gefüllt, klasse-Regeln und der Zähler-Schutz greifen. Die erste Analyse nach dem Update läuft automatisch (Cache-Aufbau 6)

## 0.5.5b4 (Beta)
- **Logo:** Der Schriftzug „DB Hygiene Manager“ im Kopf ist im dunklen Modus jetzt kräftig dunkelrot statt hellrot

## 0.5.5b3 (Beta)
- **Prognose-Chart:** Die Linien „eigene Regeln“ (gelb, grün) rechnen ohne die Regel HA-Standard – sie zeigen, was die eigenen Regeln allein bewirken
- **Empfehlungen:** Hinweis, solange HA-Standard aktiv ist – dann entfallen alle Vorschläge mit mehr als 10 Tagen; neue FAQ dazu im Reiter Hilfe
- **Regeln verwalten:** Stände mit genau dem Inhalt der Startregeln tragen den Vermerk „= Startregeln“ (aktuell und in der Sicherungsliste)
- **Regelmaske:** Beim Typ entity zeigt die Vorschlagsliste bei Platzhaltern „trifft keine Entität“ mit Knopf „Typ auf glob ändern“; neuer Knopf „alle … als Entity-IDs übernehmen“ übernimmt alle Treffer eines Musters als genaue IDs – auch Zähler

## 0.5.5b2 (Beta)
- **Prognose-Chart:** Klick auf eine Kachel der Spalte „DB-Größe“ zeigt die erwartete Entwicklung der DB in Monatsschritten über den Prognosezeitraum – ohne Regeln, nur HA-Standard, eigene aktive Regeln (passive mit Haken „passive Regeln mitrechnen“) und eigene Regeln aktiv + passiv; Monatswerte beim Überfahren, Linien per Legende ausblendbar

## 0.5.5b1 (Beta)
- **Beta-Version, nur auf dem Branch `beta`:** Stand wie 0.5.4, Grundlage für die nächsten Testversionen (noch keine neuen Punkte)

## 0.5.4
Zusammenfassung der Testversionen 0.5.4b1 bis 0.5.4b7 und des Nachtrags (Einzelheiten darunter).
- **Neuer Reiter „Empfehlungen“:** Regelvorschläge aus der letzten Analyse – gleichartige Entitäten als ein Muster, Vielschreiber, große Attribute, nirgends verwendete und deaktivierte Entitäten, verwaiste ohne Regel, Event-Typen ohne Event-Regel; je mit Treffern, Löschmenge sofort und Ersparnis, Hinweis auf passende passive Regeln. „Übernehmen …“ öffnet die Regelmaske ausgefüllt und passiv, „ignorieren“ merkt sich die App. Nie für Zähler, geschützte Entitäten oder Quellen von Energie-Dashboard und Helfern; die Langzeit bleibt unverändert
- **Einfachere Regelanlage:** Live-Vorschau mit Treffern, Löschmenge sofort und Ersparnis; viele einzelne IDs werden zu Mustern verdichtet; „Regel für gleichartige“ im Entitäts-Dialog; Autovervollständigung im Musterfeld; Schnellknöpfe für die Werte; Regeltypen im Klartext, der Typ ergibt sich aus den Mustern; beim Typ „klasse“ Auswahl aus allen vorhandenen Klassen
- **Neue Spalte „Klasse“** (device_class) im Tab Entitäten, auch im CSV-Export
- **Auswahl im Tab Entitäten** gilt nur für den aktuellen Filter
- **Verbindungswächter:** Ist die App nicht erreichbar, zeigt die Oberfläche ein rotes Banner und sperrt ändernde Knöpfe; neben dem Logo steht die Version
- **Logo und Icons:** neues Logo in der Oberfläche (Schrift im Rot des Piktogramms), eigene Icons für App und Integration (bei der Integration ab Home Assistant 2026.3)
- Tab Löschen: die Knöpfe zur Tabelle stehen direkt über der Tabelle
- Die Integration ändert sich nur bei Icons und Logo; ihr Update über HACS ist dafür nötig, sonst optional

## Nachtrag zu 0.5.4 (nach 0.5.4b7, ohne eigene Beta)
- Logo: Schrift „DB Hygiene Manager“ im Rot des Piktogramms (#5c0000; im dunklen Modus bleibt das hellere Rot); Reiter „Optimierungen“ heißt jetzt „Empfehlungen“

## 0.5.4b7 (Beta)
- **Neuer Reiter „Optimierungen“ (Punkt 176):** Regelvorschläge aus der letzten Analyse – Gruppen gleichartiger Entitäten als ein Muster, Vielschreiber, große Attribute, nirgends verwendete und deaktivierte Entitäten, verwaiste ohne Regel, Event-Typen ohne Event-Regel. Je Vorschlag Treffer, Zuwachs, Löschmenge sofort und Ersparnis im Prognosezeitraum; Hinweis, wenn eine passive Regel die Daten schon abdeckt. „Übernehmen …“ öffnet die Regelmaske ausgefüllt und passiv, „ignorieren“ merkt sich die App. Nie vorgeschlagen werden Zähler, geschützte Entitäten und Quellen des Energie-Dashboards oder von Helfern; die Langzeit bleibt unverändert
- **Live-Vorschau in der Regelmaske (Punkt 170):** Treffer, Überstimmungen, zusätzliche Löschmenge sofort und Ersparnis erscheinen beim Eingeben; der Knopf „Treffer anzeigen“ entfällt
- **Auswahl zu Mustern verdichten (Punkt 171):** Bei vielen einzelnen IDs schlägt die Maske Muster mit Platzhaltern vor, die genau dieselben Entitäten treffen
- **„Regel für gleichartige“ (Punkt 172):** Im Entitäts-Dialog Knöpfe für gleiches Präfix, gleiche Endung und gleiche Klasse, je mit Trefferzahl
- **Autovervollständigung (Punkt 173)** im Musterfeld, **Schnellknöpfe (Punkt 174)** für Kurzzeit und Langzeit, **Regeltypen im Klartext (Punkt 175)**; bei neuen Regeln ergibt sich der Typ aus den Mustern
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.4b6 (Beta)
- **Auswahl gilt nur für den aktuellen Filter (Punkt 169):** Ändert sich ein Filter im Tab Entitäten (Spaltenfilter, Domain, Regel-Filter, „nur mit Hinweis/Schutz“, Gerät), werden ausgewählte Entitäten abgewählt, die nicht mehr passen; die Leiste meldet, wie viele. Sortieren und Blättern lassen die Auswahl unverändert. „Regel/Schutz aus Auswahl anlegen“ und „Auswahl als CSV“ nehmen damit keine ausgefilterten Entitäten mehr mit
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.4b5 (Beta)
- **Regelmaske, Typ klasse (Punkt 168, Korrektur zu 166):** Eine lange Klassen-Auswahl macht die Maske nicht mehr breiter als das Fenster (ID, Name und Typ blieben sonst unerreichbar). Beim Wechsel auf „klasse“ werden Entity-IDs (z. B. aus „Regel aus Auswahl anlegen“) in ihre Klassen umgesetzt statt als ungültige Muster übernommen; beim Wechsel zurück stehen die vorherigen Muster wieder da
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.4b4 (Beta)
- **Neue Spalte „Klasse“ (Punkt 167):** Tab Entitäten, Gruppe Stammdaten, hinter „Gerät / Herkunft“: die `device_class` der Entität. Sortierbar, Filter als Auswahl (alle vorkommenden Klassen oder „ohne Klasse“); sichtbar in den Ansichten Standard und States & Statistik. Auch im CSV-Export und im Regel-Dialog der Entität
- **Klassen-Auswahl in der Regelmaske (Punkt 166):** Beim Typ „klasse“ werden die Klassen nicht mehr eingetippt, sondern aus einer aufklappbaren Liste gewählt (Mehrfachauswahl, mit Suche). Je Klasse steht die Anzahl aktiver Entitäten, davon Zähler (vom Zähler-Schutz ausgenommen). Gespeicherte Klassen, die die Analyse nicht mehr kennt, bleiben markiert in der Liste
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.4b3 (Beta)
- **Logo (Punkt 165):** Die Oberfläche zeigt oben das neue Logo statt der Überschrift, daneben die Version; der Knopf „Analyse starten“ ist genauso hoch wie das Logo
- **Icons:** App und Integration haben eigene Icons und Logos (im App-Store bzw. ab Home Assistant 2026.3 bei der Integration)
- Die Integration ändert sich sonst nicht; ihr Update über HACS ist nur für das Icon nötig

## 0.5.4b2 (Beta)
- **Verbindungswächter (Punkt 164):** Ist die App nicht erreichbar (gestoppt, Neustart), zeigt die Oberfläche ein rotes Banner und sperrt alle ändernden Knöpfe; Speichern wird abgewiesen. Sobald die App wieder antwortet, verschwindet das Banner und die Daten werden neu geladen
- **Kennung (Punkt 164):** Neben der Überschrift steht die Version, bei der Beta auffällig als „Beta 0.5.4b2“; der Fenstertitel der Beta endet auf „(Beta)“
- **Tab Löschen (Punkt 163):** „Filter zurücksetzen“, „Spaltenbreiten zurücksetzen“, „Spalten …“ und „CSV“ stehen jetzt direkt über der Tabelle; oben bleiben „Umfang“ und „Plan neu laden“
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.4b1 (Beta)
- **Beta-Version, nur auf dem Branch `beta`:** Stand wie 0.5.3, Grundlage für die nächsten Testversionen (noch keine neuen Punkte)

## 0.5.3
Zusammenfassung der Testversionen 0.5.3b1 bis 0.5.3b7 (Einzelheiten darunter).
- **Neue Startregel HA-Standard:** bildet das Löschverhalten von Home Assistant in der Grundeinstellung ab (10 Tage, Langzeit unbegrenzt); bei bestehenden Installationen passiv ergänzt, nicht löschbar
- **Prüfung der Recorder-Einrichtung:** Banner mit Verweis auf die neue Hilfe-FAQ „Erstinbetriebnahme“, wenn `auto_purge`/`auto_repack` nicht auf false stehen oder `purge_keep_days` unter 10 Jahren liegt
- **Nachtlauf nach Mitternacht:** Stammt die Analyse vom Vortag, analysiert die App vor dem Lauf neu
- **Neues Aussehen aller Tabellen:** farbige Spaltengruppen passend zu den Kacheln, zweizeilige Spaltenköpfe, schlanke Summenzeile, fixierte erste Spalte(n), Spaltendialog nach Gruppen mit Ansichten; neue Spalte „5-Min (Zeilen)“
- **Regel-Chips** öffnen die Regel; eigene Regeln erscheinen als „E“
- **Bedienung:** Reiter mit farbiger Oberkante in neuer Reihenfolge („Löschprotokolle“), Knopf „Analyse starten“ im Kachel-Stil, im Tab Löschen bleibt „Jetzt ausführen“ beim Scrollen stehen und erklärt im Tooltip den Umfang
- Kürzere Spaltentitel; der CSV-Export der Tabellen übernimmt sie
- Die Integration ändert sich nicht, nur ihre Versionsnummer; ihr Update über HACS ist optional

## 0.5.3b7 (Beta)
- **Tab Löschen:** Der Knopf „Jetzt ausführen“ erklärt im Tooltip, dass er den ganzen Plan des gewählten Umfangs löscht und die Tabellenfilter nur die Anzeige betreffen; ist im Umfang eine einzelne Regel gewählt, steht daneben ein Hinweis (Punkt 161). Der Text „Letzter Lauf …“ neben dem Knopf entfällt (Punkt 162)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.3b6 (Beta)
- **Behoben (Punkt 160):** Bei eigenen Regeln (E:…) verdrängte die lange Regel-ID im Chip die Vorhaltezeit in den Spalten Kurzzeit/Langzeit. Der Chip zeigt jetzt nur „E“ (volle ID im Tooltip); Chips sind höchstens etwa 8 Zeichen breit
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.3b5 (Beta)
- **Reiter (Punkt 158):** neue Reihenfolge Entitäten, Events, Statistik ohne Entität, Regeln, Löschen, Löschprotokolle, Prognosen je Regel; „Regeln“ mit gelber Oberkante wie Löschen; „Löschprotokoll“ heißt jetzt „Löschprotokolle“
- Behoben: In der Überschrift wurden „g“ und „y“ unten abgeschnitten (Punkt 159)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.3b4 (Beta)
- **Alle Tabellen im Look & Feel des Tabs Entitäten (Punkte 144–151):** Events, Regeln, Prognosen je Regel, Statistik ohne Entität, Löschen, Löschprotokoll (Läufe, Lauf-Details, Monatssumme) haben jetzt farbige Spaltengruppen (Stammdaten/Lauf blau, Vorhaltezeiten/Wirkung/Plan zweites Blau, Istzustand rot, Löschmenge/Gelöscht gelb, Prognose grün), zweizeilige Spaltenköpfe, eine schlanke Summenzeile, Filter in zwei Ebenen, fixierte erste Spalte(n) und einen nach Gruppen geordneten Spaltendialog
- Kürzere Spaltentitel nach dem Muster „Titel / Zusatz“ (z. B. „States“ statt „davon States“); der CSV-Export übernimmt die neuen Titel
- Tab Events: Regel-Chip öffnet die Regel
- Knopf „Analyse starten“ im Stil der Kacheln (rot, Rahmen signalrot), 40 px breiter, unten bündig mit der Unterkante des „g“ der Überschrift und rechts bündig mit den Kacheln (Punkt 156)
- Reiter: Oberkante in der Farbe ihres Inhalts wie Kacheln und Spaltengruppen (Istzustand rot, Regeln blau, Prognosen grün, Löschen gelb) (Punkt 157)
- Tab Löschen: Beim Scrollen bleibt der Knopf „Jetzt ausführen“ oben stehen, der Text darüber verschwindet (Punkt 155)
- Tab Entitäten: Die Ansicht „Attribute“ im Spaltendialog zeigt auch die Kurzzeit (sie gilt für die Attribute) und die Attributzeilen, die mit den States wegfallen (Punkt 154)
- Zwischen den Knöpfen oben und der Tabelle bleiben immer 8 px Abstand, auch beim Scrollen (Punkte 152/153)
- Die Zeile mit Anzahl und Bereich über den Tabellen entfällt (die Anzahl steht in der Summenzeile); sie erscheint nur noch für Gerätefilter, Warnungen und die Auswahl „Zeilen“ (Punkt 153)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.3b3 (Beta)
- **Tab Entitäten:** Summenzeile schlanker – je Spalte nur noch ein Wert, die Gesamtzahl in Klammern nur bei gesetztem Filter, Details im Tooltip (Punkt 139). Die Spalte „Entität“ bleibt beim Scrollen nach rechts stehen (Punkt 140). Dezente Trennlinie in der Gruppenfarbe zwischen Kopf und Daten, Kopf etwas kräftiger getönt (Punkt 142)
- **Regel-Chip:** Ein Klick auf den Chip einer Regel (z. B. „R32“) in Kurzzeit/Langzeit öffnet jetzt die Maske dieser Regel statt der Filtermaske; „Std.“ ist nicht mehr anklickbar; der Chip wird nicht mehr abgeschnitten (Punkt 143)
- **HA-Standard:** Symbol von Home Assistant (Material Design Icons) im HA-Blau statt Haus-Emoji (Punkt 141)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.3b2 (Beta)
- **Prüfung der Recorder-Einrichtung (Punkt 133):** Beim Start, bei jeder Änderung der configuration.yaml und vor jeder Analyse prüft die App, ob `auto_purge: false`, `auto_repack: false` und `purge_keep_days` (mindestens 3650 Tage) gesetzt sind und `db_url` – falls vorhanden – auf die SQLite-Datei zeigt. Fehlt etwas, erscheint ein Banner mit Verweis auf die Hilfe. `recorder: !include …` wird mitgelesen
- **Hilfe:** neue erste FAQ „Erstinbetriebnahme“ mit Beispielen für die configuration.yaml und die beiden Automationen Löschlauf und Verdichten (Punkt 134)
- **Tab Entitäten (Punkt 132):** jede Spaltengruppe in eigener Farbe (Stammdaten und Vorhaltezeiten blau, Istzustand rot und Löschmenge sofort gelb wie die Kachelzeilen), Gruppennamen größer, Spaltenköpfe zweizeilig (Titel, darunter Zusatz bzw. Einheit). Die Gruppe „Aktuell“ heißt jetzt „Istzustand“. Die Statusspalte heißt „Entitäts-Status“ (Punkt 128)
- **Tab Entitäten (Punkt 135):** neue Spalte „5-Min (Zeilen)“, neue Ansicht „States & Statistik“ im Spaltendialog; der Dialog ist nach Gruppen geordnet, die Ansichtsknöpfe sind deutlicher und zeigen, welche Ansicht gerade gilt
- **Tab Entitäten (Punkt 136):** In der Filterzeile stehen Auswahlfelder oben und Textfelder unten, jeweils auf einer Linie
- **Tab Entitäten (Punkt 137):** Die Auswahlspalte (☐) gehört farblich zum Block Stammdaten
- **Hilfe (Punkt 138):** In der FAQ sind die Antworten unter jeder Frage eingerückt
- Behoben: Seit 0.5.3b1 fehlten im Tab Entitäten die Griffe zum Ändern der Spaltenbreite an der richtigen Stelle (die Gruppenzeile war die erste Kopfzeile)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.3b1 (Beta)
- **Beta-Version, nur auf dem Branch `beta`:** Normale Nutzer sehen sie nicht; die Integration ist als GitHub-Pre-Release vorgesehen
- **Neue Startregel HA-Standard (Punkt 127):** Regel `HA:standard` bildet das Löschverhalten von Home Assistant in der Grundeinstellung ab (10 Tage für States, 5-Min-Statistik, Attribute und Events, Langzeit unbegrenzt). Sie ist bei einer Neuinstallation aktiv, bei bestehenden Installationen wird sie passiv ergänzt. Name, Muster und Werte sind fest; sie lässt sich nicht entfernen, nur passiv schalten. Niedrigster Rang: Jede andere Regel geht vor. Ist sie aktiv, warnt die App vor einem Löschlauf aus dem Tab Löschen, dass sie im HA-Standard läuft
- **Lauf aus HA nach Mitternacht (Punkt 126):** Stammt die Analyse von einem früheren Kalendertag, analysiert die App vor dem Lauf neu. Bisher überging der Nachtlauf Regeln, die am Vortag schon bereinigt waren, und holte sie erst in der folgenden Nacht nach
- **Tab Entitäten:** neue Spaltenreihenfolge in vier Gruppen (Stammdaten, Vorhaltezeiten, Aktuell, Löschmenge sofort) mit Gruppenzeile über den Spaltenköpfen (Punkt 130). Die Statusspalte heißt wie im Tab Löschen „Entität“ und hat einen Tooltip (Punkt 128). Klick auf das Label in Kurzzeit/Langzeit öffnet die Filtermaske der Spalte, vorbelegt mit dem angeklickten Wert (Punkt 129)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer

## 0.5.2
- **Regeln verwalten (Punkte 123, 124):** neuer Knopf im Reiter Regeln. Darüber lassen sich die Regeln als JSON exportieren und importieren (mit Prüfung, Vorschau und Rückfrage), auf die Startregeln zurücksetzen und frühere Stände wiederherstellen. Vor jedem Ersetzen sichert die App die bisherigen Regeln; die letzten 10 Sicherungen bleiben. Solange ein Löschlauf läuft, ist das Ersetzen gesperrt
- **Knopf „Analyse starten“ (Punkt 125):** doppelt so breit wie hoch. Der Stand-Text daneben entfällt; der Stand steht jetzt im Tooltip und in der Rückfrage. Ist eine Analyse veraltet, zeigt ein gelbes Ausrufezeichen am Knopf das an
- Hilfe: zwei neue FAQ (Regeln von vorn, Regeln mitnehmen)
- Nur die App ändert sich. Die Integration bekommt nur die neue Versionsnummer; der HA-Neustart für ihr HACS-Update kann bis zum nächsten geplanten Neustart warten

## 0.5.1
- **Häkchen und Scrollbalken im App-Design (Punkt 122):** Checkboxen zeigen das Blau der App, Scrollbalken den Grauton der Reiterränder; im dunklen Modus sind beide dunkel statt weiß
- Nur die Web-GUI ändert sich. Die Integration bekommt nur die neue Versionsnummer; ihr Update in HACS ist inhaltlich gleich, der dafür gemeldete HA-Neustart kann bis zum nächsten geplanten Neustart warten

## 0.5.0
- **Neue Heimat GitHub:** App über das App-Store-Repository, Integration über HACS – Updates kommen ab jetzt über HA bzw. HACS
- App und Integration haben ab jetzt dieselbe Versionsnummer
- Funktional unverändert gegenüber App 0.4.12 und Integration 0.4.5
- **Umstieg von der lokalen App:** neue App-Kennung, deshalb einmalig Regeln und Löschprotokoll übernehmen; die Integration findet die neue App selbst

## 0.4.12
- **Löschen nach vollen Kalendertagen (Punkt 121):** Die Grenze ist jetzt immer Mitternacht (Ortszeit) statt „jetzt minus N × 24 Stunden“. Vorhaltung 14 Tage = heute plus 14 volle Tage; Kurzzeit „keine“ = alles vor heute 0:00. Gilt für States, 5-Min-Statistik, Langzeit und Events
- **Braucht die Integration RS DB Hygiene 0.4.5 und danach einen HA-Neustart.** Bis dahin löscht die App wie bisher („Grenze: jetzt − keep_days“ im Tab Löschen)
- Analyse und Plan zählen in lokalen Kalendertagen statt in UTC-Tagen; nach dem Update läuft einmal automatisch eine Analyse

## 0.4.11
- **„erster“ und „letzter“ über alle Datenarten (Punkte 118, 120):** Die Spalten im Tab Entitäten heißen jetzt „erster/letzter (States, 5-Min, Langzeit)“ und zeigen den frühesten bzw. spätesten Zeitstempel aus States, 5-Min-Statistik und Langzeit (bisher nur States); der Tooltip der Zelle zeigt die Zeiten je Datenart, das CSV hat sie als eigene Spalten. Nach dem Update läuft einmal automatisch eine Analyse (neuer Cache-Aufbau)
- **Hilfe (Punkt 119):** Verweise im Text springen direkt zum Thema (Abschnitt öffnet sich, Ziel wird kurz hervorgehoben); „Häufige Fragen“ heißt jetzt „FAQ“

## 0.4.10
- **Spalte „Labels“ im Tab Entitäten (Punkt 115):** HA-Labels der Entität und ihres Geräts, Tooltip „an der Entität“ / „am Gerät“; Klick auf ein Label filtert danach, sortierbar, im CSV – so lassen sich z. B. alle Präsenzmelder auf einmal auswählen
- **Löschtabelle (Punkte 113, 114):** Tooltip je Zelle „Vorhaltung · in diesem Lauf“ erklärt die Kürzel mit den Werten der Zeile; Spalte „Status“ heißt jetzt „Entität“ und zeigt „verwaist (gelöscht)“
- **Backup-Pause im Löschprotokoll (Punkt 116):** neue Spalte „davon Backup-Pause“; auch in den Einzelheiten und im Tab Löschen beim letzten Lauf
- **Ruhigeres App-Protokoll (Punkt 117):** langsame Schritte erst ab 10 s als Warnung, darunter als Info
- **Hilfe:** neue Fragen zu „passiv“ in der Löschtabelle und zu Backups während eines Laufs; Backup-Zeile berichtigt

## 0.4.9
- **Reiter „Hilfe“ (Punkt 112):** rechts in der Reiterleiste – Einstieg, Datenarten, Werte einer Vorhaltezeit, Regeln und Rangfolge, Löschlauf, Sicherheit, häufige Fragen
- **Regeltyp „Schutz“ (Punkt 111):** Entitäten nie kürzen – höchster Rang (auch vor E:-Regeln), Kurzzeit global und Langzeit unbegrenzt fest, Platzhalter erlaubt, gilt auch für Verwaiste und Zähler; 🔒 in den Tabellen; „Schutz aus Auswahl anlegen“ im Tab Entitäten
- **Backups (Punkt 110):** Läuft ein Backup, wartet ein Löschlauf (bis 2 h), statt nach 10 min mit „Stillstand“ abzubrechen; ein neuer Lauf startet erst danach
- **Gesprächigeres App-Protokoll (Punkt 109):** Löschlauf jede Minute mit Fortschritt, Analysen je Schritt und alle 30 s ein Lebenszeichen
- **Status für HA hängt nicht mehr (Punkt 108):** Die App antwortet sofort aus dem letzten Stand und rechnet im Hintergrund nach; langsame Schritte stehen im Protokoll
- **Platzhalter bei Typ entity (Punkt 106):** Rückfrage beim Speichern („auf glob ändern?“) und Hinweis in der Regeltabelle
- **Knopf „Analyse starten“ rot (Punkt 107)**, lange IDs in Dialogen brechen um (Punkt 105)
- **Integration 0.4.4:** einzelne Aussetzer der App machen die Entitäten nicht mehr sofort „nicht verfügbar“ (erst nach 3 Fehlschlägen), Fehlermeldungen mit Typ – **HA-Neustart nötig**

## 0.4.8
- **Werte ändern in der Mehrfachauswahl (Punkt 104):** Tab Regeln, „Werte ändern …“ setzt Kurzzeit und/oder Langzeit aller ausgewählten Regeln in einer Maske („unverändert lassen“, „nicht setzen“ oder ein Wert), mit Rückfrage und Warnungen je Regel
- **„wirksam“ und Löschmenge sofort mit purge_keep_days (Punkt 102):** Bisher rechneten sie mit dem Prognosezeitraum (z. B. „wirksam 365“ bei Events trotz purge_keep_days 7300). Jetzt gilt überall purge_keep_days wie im Löschlauf; nur die Prognose rechnet höchstens mit dem Prognosezeitraum
- **Untergrenze 1 Tag (Punkt 100):** Kurzzeit „keine“ zählt in Kacheln, Prognosen und Entitäten wie im Löschlauf erst ab 1 Tag; der Tab Löschen nennt Zeilen, die deshalb noch warten
- **configuration.yaml hat Vorrang (Punkt 103):** Die App-Option purge_keep_days wirkt nur noch, wenn sie kleiner ist; ein größerer Wert wird ignoriert (Hinweis im Banner). Neuer Hilfetext, empfohlen ist 0
- **Prognosen je Regel (Punkt 101):** Spalten heißen „Entitäten mit Kurzzeit/Langzeit aus dieser Regel“
- Integration unverändert (0.4.3) – kein HA-Neustart nötig

## 0.4.7
- **Regeln direkt öffnen (Punkt 97):** Im Tab Löschen öffnet ein Klick auf einen Regel-Chip die Regel zum Bearbeiten, in „Prognosen je Regel“ ein Klick auf die Zeile bzw. den Chip
- **Kopfzeile (Punkt 98):** 10 px mehr Abstand zum Kachelblock; „Analyse starten“ als quadratischer Knopf (zweizeilig) in der Höhe der Überschrift, alles senkrecht mittig
- **Reiter (Punkt 99):** Schrift größer (16,5 px)
- Integration unverändert (0.4.3) – kein HA-Neustart nötig

## 0.4.6
- **Regeln entfernen (Punkt 93):** in der Mehrfachauswahl im Tab Regeln der Knopf „Entfernen“, mit Rückfrage; es ändert sich nur die Regeldatei, keine Daten
- **Tabellenköpfe (Punkt 94):** Titel etwas größer (14,5 px) und immer oben ausgerichtet
- **Reiter (Punkt 95):** Text aller Reiter fett
- **Kopfzeile (Punkt 96):** „Analyse starten“ ganz rechts, der Stand links davor in derselben Zeile („Analyse Stand … · vor … · **Laufzeit**“), mittig zwischen Seitenrand und Kachelblock. Bei schmalen Fenstern bleibt alles rechts; Überschrift und Stand werden gekürzt, der volle Text steht im Tooltip
- Integration unverändert (0.4.3) – kein HA-Neustart nötig

## 0.4.5
- **Ein Knopf „Analyse starten“ (Punkt 90):** rechts in der Kopfzeile; führt die Analyse und direkt danach die Attribut-Analyse aus (Fortschritt „Schritt 1/2“, „2/2“). Darunter der Stand der zuletzt gelaufenen Analyse und fett die Laufzeit beider zusammen; orange, wenn die Attribut-Analyse älter als 7 Tage ist. Überschrift jetzt „RS DB Hygiene Manager“. Die Knöpfe der Integration in HA bleiben getrennt
- **Massenauswahl in Entitäten und Events (Punkt 91):** Spalte „Auswahl“ mit Kästchen; im Kopf wählt es bei Entitäten die angezeigte Seite, in der Leiste gibt es „alle N gefilterten auswählen“. Aktionen: „Regel aus Auswahl anlegen“ und „Auswahl als CSV“ (Entitäten), „Event-Regel aus Auswahl anlegen“ (Events). Im Tab Regeln entfällt „Auswahl aufheben“
- **Tabellenköpfe (Punkt 92):** Titel in allen Tabellen größer, fett und in Textfarbe; ein Klammerteil bleibt klein und grau
- Integration unverändert (0.4.3) – kein HA-Neustart nötig

## 0.4.4
- **Fehler behoben (Punkt 87):** Die Konfiguration ließ sich nach dem Update auf 0.4.3 nicht speichern („Missing option loeschen_max_zeilen_b“). Die Option ist jetzt optional; ohne Wert gilt 2.000.000
- **Banner (Punkte 88, 89):** je Hinweis ein eigenes Banner, der Titel fett („Löschen gesperrt:“, „Automatik gesperrt:“, „purge_keep_days:“, „Regeln länger als purge_keep_days:“); richtige Fälle im Text („mit 7.300 Tagen“)
- **Reiterleiste ohne senkrechten Scrollbalken (Punkt 80)**; bei schmalen Fenstern bleibt das waagerechte Blättern
- **Lange Spaltenköpfe** brechen in allen Tabellen um, statt abgeschnitten zu werden (Punkt 78)
- **Tab Löschen (Punkt 75):** „Dieser Lauf“, Rückfrage und Sensor „Geplante Zeilen“ nennen je Tabelle nur, was in diesem Lauf gelöscht wird; dazu „Insgesamt fällig (alle Tabellen)“
- **Monatssumme (Punkt 76):** Bei Paketen mit genau einer Entität bzw. einem Event-Typ zählt die tatsächlich gelöschte Zahl (gilt für neue Läufe)
- **Texte (Punkt 77):** Startmeldung, Beschreibung und Hauptschalter nennen die Läufe aus HA (Automatik)
- Die Integration bleibt 0.4.3 – kein HA-Neustart nötig

## 0.4.3
- **Kachelraster oben (Punkt 86):** 3 Zeilen (Istzustand, Löschmenge sofort, Prognose) × 7 Spalten (DB-Größe, Datenzeilen gesamt, States/5-Min, Langzeit, Events, Attribute, Verwaist) mit dezent rot/gelb/grün abgestuften Rahmen. Kein waagerechtes Scrollen: Bei schmalen Fenstern werden Zahlen und Köpfe gekürzt, der volle Wert steht im Tooltip
- **Prüfung purge_keep_days (Punkt 85):** Der Infotext „HA Recordereinstellung …“ im Kopf entfällt. Ist purge_keep_days in der configuration.yaml kleiner als die App-Option oder als die Kurzzeit bzw. Event-Vorhaltezeit aktiver Regeln, erscheint ein Hinweis im gelben Banner mit Lösungsweg (auch beim Start im App-Log)
- **Statistik und Events mit eigener Obergrenze (Punkt 82):** neue Option „Höchstens gelöschte Zeilen pro Lauf (Statistik und Events)“, Standard 2.000.000. Stufe B läuft zuerst und kommt so auch bei großem States-Rückstand an die Reihe
- **Frischer Plan (Punkt 83):** Läufe aus HA analysieren vorher neu, wenn die Analyse älter als 6 h ist oder sich purge_keep_days geändert hat. Darf der Lauf danach nicht starten, steht „nicht gestartet“ im Löschprotokoll (die Automation bekommt trotzdem ihr Ende-Event). Im Tab Löschen sperrt ein geänderter purge_keep_days bis zur nächsten Analyse
- **Verwaiste, die wieder auftauchen (Punkt 84):** Der Lauf prüft vor jedem Paket, ob verwaiste Entitäten inzwischen wieder in HA existieren (z. B. Blitz- oder Waldbrand-Meldungen), und überspringt sie; das Protokoll nennt sie
- **Integration 0.4.3 (Punkt 81):** Sensor „Prognose DB Größe (Vorhaltezeit)“ statt „(1 Jahr)“ mit den Attributen tage und jahre. Für die Integration ist ein HA-Neustart nötig

## 0.4.2
- **20 Jahre Vorhaltung (Punkt 79):** Kurzzeit, 5-Min-Statistik, Langzeit und Events lassen sich jetzt bis 7300 Tage löschen (bisher States höchstens 365, Statistik und Events höchstens 3650 Tage). Damit wirken z. B. Regeln „5 Jahre“, wenn purge_keep_days 7300 ist
- Tab Regeln: neuer Hinweis, wie viele aktive Entitäten keine eigene Kurzzeit haben, also „global“ = purge_keep_days, und was sich davon in dieser Zeit ansammelt
- Tage ab einem Jahr mit Jahresangabe, z. B. „7.300 Tage (20 Jahre)“; Prognosezeitraum bis 20 Jahre; App-Option purge_keep_days bis 7300
- Für die Integration RS DB Hygiene 0.4.2 (keep_days bis 7300) ist ein HA-Neustart nötig

## 0.4.1
- **Mehrfachsortierung** in allen Tabellen: Klick sortiert nach einer Spalte, Umschalt+Klick fügt eine Stufe hinzu (nochmals: umkehren, ein drittes Mal: entfernen); Anzeige „↓1“, „↑2“. Die Sortierung bleibt je Tabelle gemerkt, „Filter zurücksetzen“ setzt sie zurück
- Löschprotokoll: Zeilenauswahl für „Läufe“ (10/25/50/250) und die Monatssumme (50/250/1000/2500); „Einzelheiten je Lauf“ mit Filtern und Summen
- Prognosezeitraum bleibt im Browser gemerkt
- Gelber Hinweis oben nur noch, wenn „Löschen freigegeben“ oder „Automatik freigegeben“ aus ist; Tab „Löschen“ mit Chip „Automatik an/aus“ und neuer Erläuterung; leerer Plan zeigt „nichts zu löschen“
- Einheitliche Beschriftung: Kurzzeit (States, 5-Min, Attribute), Langzeit (Stundenstatistik, 1 h), Vorhaltezeit (Events)
- Kopfzeile: „HA Recordereinstellung: 365 Tage (configuration.yaml/recorder/purge_keep_days)“
- Sperrtexte nennen den Ort der Schalter; ein Neustart der App ist nach dem Umschalten nicht nötig
- Für die Integration RS DB Hygiene 0.4.1: Attribut-Analyse aus HA starten (Knopf, Dienst), Sensor „Letzte Attribut-Analyse“ – dafür ist ein HA-Neustart nötig

## 0.4.0
- **Automatisierung:** Die App meldet sich bei HA (Discovery). Die Integration RS DB Hygiene 0.4.0 stellt das Gerät „RS DB Hygiene“ bereit: Knöpfe (Löschlauf starten, Analyse starten, Abbrechen), Sensoren (Status, Fortschritt, geplante Zeilen, letzter Lauf, DB-Größe, Prognose), Binärsensor „Läuft“, Dienst rs_db_hygiene.loeschlauf_starten und Event rs_db_hygiene_lauf_beendet
- Neue Option „Automatik freigegeben“ (ab Werk aus): erlaubt Läufe aus HA heraus, zusätzlich zu „Löschen freigegeben“
- Beispiel-Automation für den Nachtlauf mit anschließendem Purge und wöchentlichem Repack (Projektordner)
- Alle Tabellen mit Löschmengen im gleichen Aufbau: gelöschte Zeilen | davon States | 5-Min | Langzeit | Events | Attributzeilen (mit den States, nicht in der Summe)
- Tab „Löschen“: eine Zeile je Entität bzw. Event-Typ; Rückfrage mit Attributzeilen
- Löschprotokoll: Attributzeilen im Lauf gemessen, Spalte „Auslöser“ (manuell/automatik)
- Prognosen je Regel: Attribut-Ersparnis wieder bei der Kurzzeit-Regel
- Für die neue Integration ist ein HA-Neustart nötig

## 0.3.4
- Attribute haben keine eigene Vorhaltezeit mehr: Sie werden immer mit den Kurzzeit-States gelöscht (Eingabe „Attribute“ und die Spalte „Attribute“ entfallen; ein gesetzter Wert wird beim Laden verworfen)
- Angaben zu den Attribut-Datenmengen bleiben: Kacheln, Spalten im Tab Entitäten (Ansicht „Attribute“), „davon Attribute“ in Prognosen je Regel
- Texte und Hinweise angepasst („inkl. Attribute – sie werden mit den States gelöscht“)

## 0.3.3
- Rückfrage „Löschlauf starten“ mit Knopf „Starten“; sie nennt je Tabelle nur, was wirklich gelöscht wird
- Neue Event-Regeln bekommen die ID EV:<Event-Typ>; Warnung, wenn eine andere Event-Regel dasselbe Muster hat
- Löschprotokoll: „geplant (Schätzung)“ und neue Spalte „gezählt“ als Vergleich zu „gelöscht“

## 0.3.2
- Neuer Reiter „Events“ (Übersicht je Event-Typ, Knopf „Neue Event-Regel“); im Tab Regeln Schnellfilter „nur Event-Regeln“
- Warnungen vor dem Speichern bzw. Aktivschalten einer Regel: Energie-Dashboard und Zähler (Langzeit), Kurzzeit unter 7 Tagen, Quellen von Helfern mit Verlauf (history_stats, statistics, filter, trend), breite Event-Muster
- Tab „Löschen“: „Risiken dieses Laufs“
- Obergrenze: Entitäten, die genau gezählt nicht mehr passen, werden mit größerem keep_days nachgezogen statt übersprungen; ist schon der älteste Tag größer als die Grenze, kann sie für einen Lauf einmalig überschritten werden
- Integration unverändert, kein HA-Neustart nötig

## 0.3.1
- Events in der Regelliste: neuer Regeltyp „event“ (Muster = Event-Typen, auch mit *, Wert = Vorhaltezeit); aktiv/passiv, Treffer, Vorschau und Prognosen je Regel wie bei anderen Regeln
- Die bisherige Event-Einstellung wird automatisch zur Regel EV:call_service (7 Tage)
- „Events je Typ“ zeigt die gültige Regel; Klick öffnet sie oder legt eine an
- Ohne aktive Integration zählt Stufe B nicht mehr in die geplante Menge („übersprungen“)
- Integration unverändert, kein HA-Neustart nötig

## 0.3.0
- **Stufe B:** löscht zusätzlich 5-Min-Statistik, Langzeitstatistik und Events, über die neue Integration „RS DB Hygiene“ (Dienst rs_db_hygiene.purge, läuft in der Warteschlange des Recorders)
- Integration einmalig einrichten: nach dem HA-Neustart unter Einstellungen → Geräte & Dienste → „RS DB Hygiene“ hinzufügen; ohne sie überspringt die App Stufe B
- Events: Vorhaltezeit je Event-Typ im Tab Regeln („Events je Typ“), Startwert call_service 7 Tage, sonst global; neue Kachel „Löschmenge sofort: Events“
- Langzeit „keine“: alle Stundenwerte löschen (bei Verwaisten samt Meta)
- Tab „Löschen“ mit Spalte Tabelle und Umfang „Events“; Obergrenze gilt für alles zusammen
- Löschprotokoll und Monatssumme getrennt nach States / 5-Min / Langzeit / Events
- Erster Start analysiert neu (Events je Typ, ca. 50 s)

## 0.2.1
- Neuer Reiter „Löschprotokoll“: alle Läufe mit Filtern und CSV, dazu „Gelöscht je Entität und Monat“
- Aufbewahrung des Protokolls einstellbar (App-Option protokoll_tage, Standard 365 Tage); die Monatssumme bleibt immer erhalten
- Reiter deutlicher abgesetzt; „Löschen“ und „Löschprotokoll“ mit roter Linie
- Tab „Löschen“: Hinweis auf verwaiste Entitäten, die eine glob-Regel nicht erfasst, mit Knopf „Regel ‚verwaist' anlegen“; Zeile „Nicht in diesem Lauf“ (Langzeit, 5-Min-Statistik, Attribute, Events)
- Bei Attribute und Langzeit: „wird noch nicht gelöscht (Stufe B)“
- Laufhinweis zählt gelöschte Zeilen live und zeigt die genau gezählte Menge
- Kopfzeile: purge_keep_days „laut configuration.yaml“; Sperrgründe mit Klarnamen

## 0.2.0
- **Löschfunktion Stufe A:** neuer Tab „Löschen“ mit Plan, „Jetzt ausführen“ (alle aktiven Regeln oder eine Regel) und Protokoll der letzten Läufe
- Gelöscht werden nur Kurzzeit-States über den HA-Dienst recorder.purge_entities; Statistik, Events und Recorder-Einstellungen bleiben unberührt, die App schreibt nicht selbst in die DB
- Hauptschalter „Löschen freigegeben“ in der App-Konfiguration (ab Werk aus), Obergrenze 5 Mio. Zeilen pro Lauf (einstellbar)
- Nur aktive Regeln, nur Kurzzeit unter purge_keep_days, Untergrenze 1 Tag; vor jedem Paket wird nachgezählt
- Laufhinweis mit Fortschritt und Abbruch; danach startet automatisch eine Analyse
- Kein Nachtlauf zum Löschen – die nächtliche Analyse bleibt nur lesend

## 0.1.7
- Eingabe der Vorhaltezeiten aufgeräumt: Einstellung in Zeile 1, Zahl und Einheit nebeneinander in Zeile 2, alle drei Spalten auf gleicher Höhe
- Eigene Vorhaltezeiten (E:-Regeln) haben immer Vorrang – unabhängig von ihrer Position; Warnung, wenn eine weitere Entitätsregel dieselbe Entität nennt
- Nachvollziehbar: Der Entitäts-Dialog zeigt je Wert die gewinnende und die überstimmten Regeln; die Regel-Vorschau zeigt, wo eine Regel überstimmt wird
- E:-Regeln gelten weiter, wenn die Entität verwaist (Hinweis „Entität verwaist“ an der Regel)
- Erstmals mit Changelog im Update-Dialog

## 0.1.6
- Begriffe: „Löschmenge sofort“ (Bestand) und „Ersparnis (Dauerbetrieb)“ (Zufluss); Tab heißt „Prognosen je Regel“, mit ⓘ-Erklärung
- Attribute separat: Kachelgruppe „Attribute“, fünf Attributspalten in der Tabelle Entitäten, Ersparnis aufgeteilt in States / Attribute / Langzeit
- Spaltenauswahl „Spalten …“ in allen Tabellen (Ansichten Standard / Attribute / Alle)
- Prognosezeitraum in Jahren (Standard 1 Jahr); Langzeitstatistik rechnet über denselben Zeitraum
- Neue Regel: ID-Vorschlag (nächste R-Nummer)
- Neuer Regeltyp „verwaist“ (alle / gelöscht / ohne Spur, Vorlage 30 Tage; Kurzzeit „keine“ nur mit Rückfrage)

## 0.1.5
- Tab Regeln: Schalter aktiv/passiv, Massenauswahl mit „Aktiv setzen / Passiv setzen“
- Alle Tabellen mit Sortierung, Spaltenfiltern, Summen, Spaltenbreiten und CSV
- Begriffe: „passiv“ statt „vorgemerkt“, „Löschpotenzial“ statt „löschbar“

## 0.1.4
- Spaltenbreiten ziehbar, Summenzeile im Tabellenkopf, Zebramuster, Kalender für Datumsfilter
- Neue Spalte „Gerät / Herkunft“ (Gerät, Integration, UI-Helfer, YAML-Datei:Zeile, gelöscht …); Klick auf ein Gerät filtert seine Entitäten
- Tooltips für Prognosezeitraum und passive Regeln

## 0.1.3
- Kacheln gruppiert, mit Tooltips und ⓘ; Stand beider Analysen am jeweiligen Knopf
- Zeilenauswahl 100 / 500 / 1000 / 5000 / alle, fixierter Tabellenkopf, Spaltenfilter
- Fehler behoben: Laufhinweis blieb nach Ende der Analyse stehen

## 0.1.2
- Prognose: Entitäten, die nicht mehr schreiben, bekommen keinen Attribut-Zuwachs mehr (vorher deutlich zu hoch)

## 0.1.1
- Hinweis bei laufender Analyse mit Fortschritt; eigene Rückfragen statt Browser-Dialogen (die im HA-Fenster unterdrückt wurden)

## 0.1.0
- Erste Version: Analyse, Attribut-Analyse, Regeln mit Kurzzeit / Attribute / Langzeit, Probelauf mit Größenprognose
