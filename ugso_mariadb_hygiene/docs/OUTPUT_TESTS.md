# Fortsetzbarer Attribut-Abschluss 0.1.7

Stand 30.11.2026. 0.1.7 ist auf .197 installiert; der gespeicherte Abschluss ist
erfolgreich geprüft. Alle Analyse-/Löschfreigaben sind wieder aus. Keine Veröffentlichung.

## Anlass

Der überwachte Langtest auf .197 las alle Recorder-Blöcke und 4.440 Metadatensätze.
Beim lokalen Auswerten von 1.309.719 Gruppen stoppte der Lastwächter die App bei
25,23 Prozent eigener CPU. MariaDB lag über den Lauf höchstens bei 5,43 Prozent.
Der gesicherte Zwischenstand ist intakt und steht bereits in phase=output.

## Änderung

- Auswertung von höchstens 500 lokalen Gruppen je Paket, mit Pausen und dem
  vorhandenen kooperativen Drei-Minuten-Budget. Fortschritt auch in DE/EN/FR sichtbar.
- Recorder-Verbindung vor der rein lokalen Abschlussphase schließen.
- Teilsummen und Auswertungscursor gemeinsam in derselben SQLite-Transaktion sichern.
- Gemeinsame Attribute per indexgestützter Existenzprüfung erkennen, statt alle
  Referenzen für jede Gruppe erneut vollständig zu zählen.
- Auch den Aufbau der noch unveröffentlichten Datei in 500er-Paketen fortsetzen.
  Eingefügte Zeilen und Veröffentlichungscursor werden gemeinsam bestätigt.
- NULL-Schlüssel werden bei Wiederaufnahme nicht doppelt eingefügt. SQLite
  übernimmt die Wiederherstellung alter temporärer Journale nach Prozessabbruch.
- Fertigen Cache erst nach komplettem Abschluss atomar austauschen. Die bisherige
  Datenbank-Lesephase und frühere fertige Ergebnisse bleiben erhalten.

## Nachweise

- Sechs gezielte Tests: Übernahme alter Ausgabe, Abbruch nach fertigen Paketen,
  Fehler innerhalb eines Pakets, Wiederaufnahme der Veröffentlichung mit NULL-Werten,
  Drei-Minuten-Budget/Pausen sowie Prozessabbruch mit tatsächlich heißem Journal.
- Gesamtsuite: 85 Python-Tests einschließlich echter lokaler MariaDB; zehn UI-/DOM-Tests.
- Zusätzlicher Durchlauf auf einer **PC-Kopie** des echten .197-Zwischenstands,
  ohne jede Verbindung zum Recorder: 10,005 Sekunden pausierend, 0,188 Sekunden
  Prozess-CPU, 9.000 Gruppen bestätigt. Danach bewusst abgebrochen, bisheriger
  Testcache unverändert. Das ist eine PC-Messung, keine HA-CPU-Quote.
- Verbleibende Gruppen auf dem PC anschließend ohne künstliche Pausen verarbeitet,
  um das gesamte Ergebnis zu prüfen: 35,437 Sekunden; 1.309.719 Gruppen abgeschlossen,
  16.700 Ausgabezeilen, keine doppelten Schlüssel. Beide SQLite-Dateien sind intakt.
- Anzahl und Byte-Summen für erste/letzte Verwendung sowie freie Gruppen gegen
  die gespeicherten Quellgruppen abgeglichen; Übereinstimmung bestätigt.
- Messnachweis privat unter `M:/backups/UGSo-attribute-output-local-proof-20261130.json`.

## Abschlussprüfung auf .197

- Vor Update eigene App gesichert (`0f1ffa5b`), vor Test erneut (`ee07834c`).
  Vorhandene HA-/MariaDB-Sicherungen erhalten. Nur eigene App auf 0.1.7 aktualisiert.
- Temporäre Teststeuerung ausdrücklich auf Version 0.1.7 begrenzt; sechs isolierte
  Steuerungstests bestanden. Nach regulärem Drei-Minuten-Stopp jeweils 30 Sekunden Pause.
- Acht Abschnitte, sieben reguläre Pausen; vollständig beendet in 1.700,4 Sekunden
  einschließlich Steuerung, Pausen und Nachsicherung. Kein Laststopp.
- Je 112 CPU-Stichproben: Hygiene-App höchstens 8,92 Prozent, MariaDB 5,71 Prozent.
  Maximaler gemessener RAM: 150.097.920 bzw. 315.285.504 Bytes. Keine feste CPU-Quote,
  keine Aussage zur gesamten Hostlast oder zu ungemessenen Spitzen.
- Nachsicherung `05481d9d`: Checkpoint complete=1, cursor=upper=352237907,
  4.440 neueste Metadatensätze und output_count=1.309.719. Keine erneute Quelllesephase.
- Fertiger Cache: 16.700 Zeilen, keine doppelten Schlüssel; alle Zeilen einschließlich
  Anzahl und Bytes exakt gleich der lokalen Referenz. Beide SQLite-integrity_check: ok.
- Alle Optionen einschließlich Anmeldung per vollständiger Prüfsumme unverändert.
  Alle vier Freigaben wieder false; App läuft. UI: Verbindung erfolgreich, Schema 53,
  Cockpit/Kennzahlen geladen, Lösch-/Automatik-Sperren sichtbar, Attributknopf ausgeblendet.
- Keine Recorder-Daten gelöscht, keine Löschintegration installiert, kein Neustart
  von HA, MariaDB, MQTT oder Zigbee. Nur eigene App neu gestartet.
- Private Mess- und Ergebnisnachweise unter `M:/backups/UGSo-db-outputtest-20261130.json`
  und `M:/backups/UGSo-attribute-output-live-proof-20261130.json`.

## Warnung im Live-Test 0.1.7

PyMySQL meldet beim Freigeben eines Streaming-Cursors nach vorzeitig geschlossenem
Socket eine nicht fatale Deallocator-Warnung (`NoneType ... settimeout`). Der Job
läuft weiter und das vollständige Ergebnis ist nachgewiesen. Das ist kein fehlerfreies
Protokoll: sauberes Schließen der fertig gelesenen Verbindung separat korrigieren
und gezielt prüfen. Den ausdrücklich freigegebenen 0.1.7-Teststand nicht still ändern.

Nachtrag: in 0.1.8 lokal behoben und mit echter MariaDB geprüft, siehe
[CONNECTION_CLEANUP_TESTS.md](CONNECTION_CLEANUP_TESTS.md). Anschließend 0.1.8 auf .197
aktualisiert und Verbindungsabschluss fünfmal ohne neue Warnung geprüft. Fertiger
Cache und Checkpoint bytegenau erhalten; kein erneuter vollständiger Scan.
