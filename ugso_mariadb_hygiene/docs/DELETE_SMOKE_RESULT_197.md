# Ein-Zeilen-Löschtest auf .197 – 0.1.8

30.11.2026, ausdrücklicher Nutzerauftrag: Integration installieren, höchstens eine
alte 5-Minuten-Statistikzeile von `sensor.fake_wecker` löschen, vorher sichern,
Einstellungen erhalten und anschließend sämtliche Freigaben wieder ausschalten.

## Sicherung und Installation

- Frische native Sicherung **298705aa**, „Vor UGSo Ein-Zeilen-Loeschtest - 2026-11-30“.
  HA, MariaDB und eigene App enthalten; Archivmitglieder geprüft, 6.811.955.200 Bytes.
  Ältere Sicherungen einschließlich PC-Kopie 99208f81 erhalten. Keine HA-Wiederherstellung getestet.
- 24 neue Dateien nach `/config/custom_components/ugso_mariadb_hygiene` kopiert und
  bytegenau gegen Quelle 0.1.8 geprüft. Vorher kein Integrationsordner vorhanden.
- `configuration.yaml` auf dem PC gesichert und nachher per SHA-256 unverändert.
  Konfigurationsprüfung erfolgreich; ein expliziter HA-Neustart zum Laden der Integration.
- Eigener neuer Integrationseintrag eingerichtet, keine bestehende Integration
  bearbeitet. Für diesen Test nur direkte Admin-Dienste, keine App-Discovery-Brücke
  eingerichtet. Kein App-Schalter musste dafür eingeschaltet werden.

## Zählmodus über den echten Recorder

- Zielprüfung: `core-mariadb:3306`, `homeassistant`, Server-ID 1, Schema 53 / HA 2026.11.3.
- Nur `statistics_short_term`, Statistik-ID `sensor.fake_wecker`, Metadaten-ID 2425,
  strikt vor `1795906800` (29.11.2026 00:00 MEZ), `max_zeilen=1`, `alle=false`,
  `mit_meta=false`, zuerst `nur_zaehlen=true`.
- Echte Recorder-Warteschlange antwortet: **vorher 192, gelöscht 0, Rest 192**,
  keine unbekannten Namen, 0,01 Sekunden. Gesicherte Vergleichswerte danach unverändert.
- Erste Snapshot-Prüfung hielt vor jedem Dienstaufruf wegen binärer Context-ID-Felder
  in alten States an. Testhelfer auf verlustfreie Byte-Darstellung angepasst, vier
  isolierte Tests erfolgreich. Kein Produktcode dafür verändert.

## Einziger Schreibaufruf

- Exklusiver Marker vor Anfrage verhindert Wiederholung auch nach einem Timeout.
  Nur ein Aufruf mit identischer Auswahl und `nur_zaehlen=false`.
- Recorder-Antwort: **vorher 192, gelöscht 1, Rest 191**, 0,01 Sekunden.
- Entfernt wurde exakt **ID 48063804**, 28.11.2026 08:00 MEZ, mean/min/max jeweils 1.
  Exakte frühere Feldwerte liegen im privaten Vorher-Snapshot und in der Sicherung.
- Alle übrigen 191 alten Kurzzeitzeilen entsprechen dem Vorher-Snapshot vollständig.
- Zusätzlich unverändert: Metadatenzeile 2425, 16 alte Langzeitzeilen, 44 alte States
  des Testsensors und 30 benachbarte Kurzzeitzeilen anderer Metadaten-IDs.
- Kein Metadaten-, Event-, Attribut- oder weiterer Löschauftrag. Die Prüfung umfasst
  diese gezielten Vergleichsmengen, keinen vollständigen Vergleich der laufenden DB.

## Abschlusszustand

- Integration bleibt installiert, ist aber **durch Benutzer deaktiviert**.
  Eigene `purge`-/`purge_states`-Dienste danach nicht mehr in HA registriert.
- Alle vier App-Freigaben false, sämtliche App-Optionen einschließlich Anmeldung
  identisch zur Prüfsumme vor Sicherung. App 0.1.8 läuft, YAML unverändert.
- Recorder schreibt weiter: in etwa zwölf Sekunden steigt die letzte State-ID
  von 352625475 auf 352625589. Keine ERROR-Zeile der eigenen Integration im Core-Log.
- Eigenen temporären Testhelfer nach exaktem Inhaltsvergleich entfernt; installierte
  Integration und private Prüfdateien bleiben erhalten. Keine Veröffentlichung.
- App-Analysecache nicht neu aufgebaut; seine älteren Kennzahlen sind keine
  unmittelbare Live-Anzeige des gelöschten Datensatzes.

## Umfang und Grenzen

Damit sind Installation, Zielprüfung, Zählmodus, ein bestätigtes MariaDB-Löschpaket
über HA und anschließende Sperre live geprüft. Kein allgemeiner Löschlauf, keine
Automatik, kein Langzeit-/Event-/Attribut-Löschtest, keine App-Dispatcher-Vollprüfung
und keine HA-Wiederherstellung behauptet. Weitere Zeilen benötigen einen neuen Auftrag.

Private Nachweise: `M:/backups/UGSo-single-row-live-20261130/`, einschließlich
Vorher-/Nachher-Snapshots, Dienstantworten, Versuchssperre und Abschlusszustand.
Vorbereitung: [DELETE_SMOKE_PLAN_197.md](DELETE_SMOKE_PLAN_197.md).
HA-Schnittstellen abgeglichen mit [Core 2026.11.3](https://github.com/home-assistant/core/blob/2026.11.3/homeassistant/components/config/config_entries.py).
