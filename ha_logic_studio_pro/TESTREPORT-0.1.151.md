# Logic Studio Pro 0.1.151 · Prüfstand

4. Dezember 2026. STATE_OUT Sensorzustand, HA_READY und PROJECT_START.

## Sicherungen

- PC-Git-Bundles und Prüfprotokolle: `M:/backups/Logic-Studio-Pro-state-out-sensor-20261204/`.
- .193: HA-Sicherung „Vor Logic Studio Pro 0.1.151 – 2026-12-04“, 380,78 MB (Supervisor-Typ partial), abgeschlossen. App-Quellen und Optionen zusätzlich in `/share/ugso-before-stateout151/` gesichert. Projektbaum vor dem Test auf den PC exportiert.
- Zusätzlicher Docker-Datenexport vom SSH-Terminal ist durch dessen Schutzmodus gesperrt. Der Schutzmodus bleibt unverändert; die HA-Sicherung enthält die App-Daten. Vor dem zusätzlichen Core-Update wurde eine neue vollständige Sicherung erstellt.

## Lokal

- Gezielte Tests: Dezimalzahlen, ungültige Zahlen, ältere Pläne ohne EN, Freigaben, numerische HA-Auswahl, Simulation und Export.
- Echte FBD-Runtime mit simuliertem HA: erste Schreibanfrage mit HTTP 503 abgelehnt, nächster Durchlauf bestätigt 33.25 mit unveränderten Attributen; Startimpuls danach verbraucht, keine weiteren Schreibaufträge.
- Readiness-Prüfung mit STARTING → RUNNING und unavailable → off, gültiger Nullwert und Zeitlimit geprüft. Tatsächlicher QuickJS-Start liest aktuelle Zustände, wartet auf Sensorbestätigung und führt die Initialisierung bei späteren Änderungen nicht erneut aus.
- Abschließender Gesamtlauf: 262 Node- und 18 Server-Tests erfolgreich. `git diff --check` erfolgreich.
- Regression für neue Funktionspläne ohne gespeicherten Modus/Zyklus: Laufzeit nutzt auto / 1000 ms, explizite ungültige Werte werden weiterhin abgelehnt.

## Live auf .193

- Supervisor auf ausdrücklichen Nutzerwunsch von 2026.11.0 auf 2026.12.0 aktualisiert, healthy=true. HA Core blieb 2026.11.3. App 0.1.151 installiert, Katalogversion ebenfalls 0.1.151.
- STATE_OUT über HA-Auswahl auf eigenen Sensor eingestellt: Modus Sensorzustand; 0.5 und 33.25 W in tatsächlichen HA-Zuständen bestätigt. Name, Einheit, device_class und state_class erhalten.
- PROJECT_START.Q mit STATE_OUT.EN verbunden: Initialisierung bestätigt, Impuls danach false; HA_READY.Q=true.
- Eigener Sensor vor App-Neustart manuell auf -1 gesetzt; Projekt-Autostart stellt 33.25 nach Neustart wieder her. Danach eigenes Beispiel gestoppt, Autostart deaktiviert und gespeichert.
- Oberfläche DE/EN/FR geprüft, anschließend Deutsch wiederhergestellt.
- Projektbaum vor/nach verglichen: alle 81 bisherigen Projekte, Ordner und Expertenmodus unverändert. Ein neues gestopptes FBD-Beispiel erhalten. App-Optionen separat verglichen: unverändert.
- Keine realen Geräte geschaltet. Nur eigener Testsensor beschrieben.

## Zusätzlicher Test mit HA Core 2026.12.0

- Neue vollständige HA-Sicherung: „Vor HA Core 2026.12.0 - Logic Studio Pro 0.1.151 - 2026-12-04“, Slug 02069058, Typ full, 385,43 MB. Supervisor bestätigt completed. Konfigurationsprüfung erfolgreich.
- HA Core von 2026.11.3 auf 2026.12.0 aktualisiert; /api/config bestätigt Version 2026.12.0 und state RUNNING. Supervisor 2026.12.0 healthy=true.
- Derselbe eigene FBD-Plan schreibt 33.25 W, HA_READY.Q=true, PROJECT_START.Q nach Erfolg false. Attribute erhalten.
- Sensor erneut auf -1 gesetzt und App neu gestartet: Autostart stellt 33.25 W wieder her. App-Optionen unverändert.
- Projektbaum nach dem Core-Update erneut exportiert: alle 81 bisherigen Projekte, Ordner und Expertenmodus unverändert. Eigenes Beispiel gestoppt und Autostart wieder aus.

## Grenzen

- HA_READY bedeutet Core RUNNING, nicht Bereitschaft jedes Geräts; benötigte Eingangszustände werden zusätzlich geprüft.
- Native YAML-Ausgabe von HA_READY wird abgelehnt. Sensor-YAML nutzt die vorhandene App-Ereignisbrücke und bietet keine synchrone Schreibbestätigung.
- Blocks-JS-Readiness einschließlich verzögertem Start und Fehlerpfaden lokal geprüft; der Live-Neustarttest in diesem Prüfstand betrifft den Funktionsplan.
- Das historische npm-build-Skript verweist auf eine nicht vorhandene tools/build-web.mjs; die App liefert ihre Module direkt aus. Container-Bau und Produktionsgenerator werden zusätzlich durch GitHub CI geprüft.
