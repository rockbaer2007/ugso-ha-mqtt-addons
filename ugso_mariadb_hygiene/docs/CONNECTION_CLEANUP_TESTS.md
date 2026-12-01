# Verbindungsfreigabe 0.1.8 – lokale Prüfung

Stand 30.11.2026. Korrektur lokal geprüft und anschließend mit ausdrücklicher
Nutzerfreigabe als 0.1.8 auf .197 aktualisiert. Keine Löschintegration, keine Veröffentlichung.

Das beschreibt die damalige Verbindungsprüfung. Der später gesondert freigegebene
Ein-Zeilen-Löschtest samt anschließend deaktivierter Integration ist im
[separaten Ergebnisbericht](DELETE_SMOKE_RESULT_197.md) dokumentiert.

## Sicherung und Ursache

- Sauberen Git-Stand ca9a4ad vor Änderung vollständig gesichert:
  `M:/backups/UGSo-mariadb-hygiene-before-0.1.8-20261130.bundle`, Bundle geprüft.
- Gespeicherte Einstellungen, Anmeldung und echte Analyse-/Checkpoint-Dateien
  nicht verändert. Testzugriffe nur auf 127.0.0.1:13316 mit künstlichen Daten.
- Warnung mit PyMySQL und echter lokaler MariaDB 11.4.5 reproduziert: nach dem
  erneuten Lesen von MAX(state_id) bleibt bei Wiederaufnahme der Ausgabe ein
  Streaming-Cursor offen. Sein Destruktor versucht nach Socket-Schließung weiterzulesen.

## Korrektur

- Nach abgeschlossener Lesephase Cursor regulär schließen, Lesetransaktion
  zurückrollen und Verbindung vor der lokalen Ausgabe freigeben.
- Bei Abbruch keine ungelesenen Zeilen nachladen. Socket schließen und dessen
  PyMySQL-Streaming-Ergebnisse/Cursor vom Transport lösen. So lesen auch spätere
  Destruktoren nicht vom geschlossenen Socket; keine Warnung bloß unterdrücken.
- Die gezielte Ergebnis-Invalidierung verwendet PyMySQL-1.x-interne Felder;
  bei einem Treiberwechsel müssen diese Regressionstests erneut laufen.
- Wiederholter Abschluss und bereits durch Lastschutz geschlossener Transport
  werden korrekt behandelt. Keine Änderung an SQL-Auswahl, Berechnungen,
  Checkpoint-Format, Anmeldeoptionen oder Löschfreigaben.

## Nachweise

- Neuer Regressionstest für gespeicherten Abschluss schlug vor Korrektur mit
  `NoneType ... settimeout` fehl. Danach erfolgreich; Recorder-Verbindung ist
  bereits geschlossen, bevor die lokale Ausgabe beginnt.
- Reguläres Schließen, Abbruch mit ungelesenen Zeilen und bereits geschlossener
  Socket mit echtem Treiber geprüft. Beim Abbruch ist Paketlesen im Test verboten.
- `sys.unraisablehook` erfasst Destruktorfehler; nach Freigabe und Garbage Collection
  keine solchen Fehler. Bestehende Tests prüfen weiter Zeitlimit, Abbruch,
  Wiederaufnahme sowie erhaltene fertige Ergebnisse.
- Gesamtsuite: 88 Python-Tests mit lokaler MariaDB einschließlich künstlicher
  Transaktions-/Wiederherstellungsprüfungen erfolgreich, kein Test übersprungen.
- UI: neun Tests erfolgreich, ein optionaler vollständiger Vorschautest ohne
  gestarteten Vorschauserver übersprungen. Keine UI-Funktionsänderung.
- Keine Recorder-Daten oder vorhandenen Nutzerdateien gelöscht. Nur isolierte
  künstliche Testdatenbanken werden durch den vorhandenen Testaufbau aufgeräumt.

## Live-Prüfung auf .197

- Frische App-Sicherung `8f5c8506` vor dem Update; alte App-Dateien zusätzlich
  auf dem PC als ZIP mit geprüfter CRC gesichert. Nur 44 eigene App-Dateien
  übertragen, keine Integration kopiert. Natives Update auf 0.1.8 erfolgreich.
- Fünf erfolgreiche Verbindungsprüfungen in der Oberfläche über regulären
  HA-Ingress: MariaDB, Schema 53. Dabei wird der fertige Streaming-Cursor
  regulär geschlossen; kein erneuter langer Attributscan gestartet.
- Separater direkter API-Aufruf dieses Oberflächenendpunkts wurde mit 403
  abgewiesen. Die Ingress-Sperre blieb erhalten; Tests danach ausschließlich
  über den vorgesehenen Oberflächenknopf. Kein Sicherheitsmechanismus umgangen.
- App-Protokoll ab neuem Start um 20:31:23: keine `settimeout`-Warnung,
  kein Destruktorfehler, kein Traceback. Ältere 0.1.7-Fehler stehen weiterhin im
  historischen Log und wurden nicht gelöscht oder als neue Fehler gezählt.
  Vorhandene Recorder-Aufbewahrungswarnungen bleiben unverändert.
- Nachsicherung `9fc2141e`: vollständige Options-Prüfsumme einschließlich
  Anmeldung unverändert. `attribute.db` und `attribute.db.scan` sind bytegenau
  identisch zur Sicherung vor Update; fertiges Ergebnis und Checkpoint erhalten.
- App gestartet, kein Analysejob aktiv, alle vier Freigaben false.
  Keine Recorder-Daten gelöscht, keine Löschintegration installiert, nur eigene
  App neu gestartet. Keine HA-, MariaDB-, MQTT- oder Zigbee-Neustarts.
- Einzelne abschließende CPU-Stichprobe: App 1,95 Prozent, MariaDB 0,03 Prozent.
  Das ist keine Lastmessreihe und keine Garantie für längere Analysen.
- Privater Nachweis: `M:/backups/UGSo-018-live-proof-20261130.json`;
  Vor-/Nachsicherung ebenfalls auf dem PC erhalten.

Die vollständige gespeicherte Ausgabe einschließlich Abbruchpfaden wurde lokal
mit echter MariaDB regressionsgeprüft. Auf HA wurde der reguläre Verbindungsabschluss
geprüft; der bereits abgeschlossene 1,3-Millionen-Gruppen-Lauf wurde nicht wiederholt.
Sein erfolgreicher 0.1.7-Prüfbericht bleibt erhalten.
