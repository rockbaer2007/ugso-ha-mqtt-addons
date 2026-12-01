# SQLite-Live-Prüfung .193 – 01.12.2026

App 0.1.11, Home Assistant 2026.11.3, HAOS 18.4, amd64. Benutzer hat die
installierte App nach Einrichtung selbst gestartet. Keine Veröffentlichung.

- Echten SQLite-Recorder und Schema 53 vorab nur lesend geprüft. Quelldatei
  21.692.416 Bytes; native Vollsicherung **1ce26637** vollständig abgeschlossen.
- Ausschließlich `db_typ` von MariaDB auf SQLite geändert. Passender Pfad
  `/homeassistant/home-assistant_v2.db` bereits vorhanden. HA-Recorder-Konfiguration
  einschließlich ihrer bisherigen Standardaufbewahrung unverändert (SHA-Vergleich).
- Alle vier Freigaben aus: automatische Analyse, schwere Attribute, Löschen,
  Automatik. Manuelle lesende Hauptanalyse ausdrücklich gestartet.
- Verbindung erfolgreich: **sqlite · Schema 53**. Hauptanalyse laut App-Protokoll
  **0,4 Sekunden**, **97.208 Zustände**, **507 Entitäten**, **7.378 Ereignisse**.
- Cockpit, Ringdiagramm, Tabellenbeziehungen, Entitäten- und Eventtabelle mit echten
  Daten geprüft. Hauptbedienelemente und Sprachwechsel DE/EN/FR geprüft; Deutsch
  wiederhergestellt. Keine vollständige linguistische Zertifizierung.
- Nachkontrolle: App gestartet, Freigaben aus, keine eigenen Löschdienste registriert,
  keine Integrationsdateien installiert, keine Fehler/Tracebacks im App-Protokoll.
  Die laufende HA-Aufzeichnung erhöhte den Zustandsbestand auf 98.755 Zeilen.
  Dies ist kein unveränderlicher Datenbank-Snapshot; keine App-Löschfunktion aufgerufen.
- Privater Nachweis auf HA: `/share/ugso-193-sqlite-result-20261201.json`.
  Keine Zugangsdaten oder Recorder-Inhalte in diesen Bericht übernommen.

## Grenzen und beobachtete Anzeigehinweise

- Schwere Attributanalyse und sämtliche SQLite-Löschläufe nicht ausgeführt.
  Kurz-/Langzeitstatistiken sind auf dieser Instanz leer; dies qualifiziert keine
  befüllten SQLite-Statistiken oder deren Löschintegration.
- Im SQLite-Modus bleibt der allgemeine Hinweisstreifen fälschlich mit „MariaDB“
  beschriftet. Der Startdialog erläutert MariaDB-Limits, die nicht als SQLite-
  Lastgarantie gelten. In 0.1.12 backendabhängig korrigiert; anschließend auch auf
  .193 wie unten beschrieben geprüft.
- Gelbe Recorder-Einrichtungsmeldung folgt der unveränderten HA-Standardaufbewahrung.
  Für einen lesenden Test wurde weder die Aufbewahrung verlängert noch HA-Purge
  ausgeschaltet. App-Status/Größenanzeigen in GB runden die kleine Datei auf 0,0 GB.
- App bleibt laufend und das geprüfte Cockpit geöffnet. Kein HA-Neustart, keine
  Löschung, keine Installation oder Aktivierung der Löschintegration.

## Nachtest 0.1.12 – 01.12.2026

- Benutzer hat aktualisiert; Oberfläche bestätigt laufende 0.1.12. SQLite-Verbindung
  erneut erfolgreich, Schema 53; vorhandene Analysedaten weiterhin angezeigt.
- Hinweisstreifen nennt korrekt SQLite und den ausschließlich lesenden Dateizugriff.
  Analyse-Startdialog erklärt in DE/EN/FR, dass MariaDB-Zeitlimits und -Pausen nicht
  für SQLite gelten. Alle drei Dialoge mit Abbrechen geschlossen; kein neuer Job.
- Deutsch wiederhergestellt. Konfigurationsseite bestätigt `db_typ: sqlite` und
  alle vier Freigaben aus. Keine Einstellungen geändert oder Löschintegration installiert.
- Attributdialog wegen ausgeschalteter Freigabe nicht live geöffnet; seine
  backendabhängigen Texte sind durch die lokalen 15 UI-Tests abgedeckt.
- Kleiner englischer Sprachfehler im zusammengesetzt übersetzten Dialog beobachtet:
  „Attributess“. Keine Auswirkung auf SQLite-Verbindung oder Analysesteuerung;
  als Sprachkorrektur offen. Keine vollständige linguistische Freigabe behaupten.
- Keine zusätzliche Sicherung nötig: dieser Nachtest hat nur Oberfläche und
  Verbindung gelesen, keinen App-/Recorder-Stand verändert. Bestehende Vollsicherung
  1ce26637 erhalten. Veröffentlichung und Nachricht bleiben gesperrt.
