# Logic Studio Pro 0.1.152 · Prüfstand

13. Dezember 2026. Gemeinsame HA-Verbindung und Bereitschaftsprüfung.

## Sicherungen

- Git-Bundles und Prüfprotokolle auf dem PC: `M:/backups/Logic-Studio-Pro-shared-ha-20261213/`.
- .193: abgeschlossene vollständige Sicherung „Vor Logic Studio Pro 0.1.152 – zentrale HA-Verbindung – 2026-12-13“, Slug `2e68acff`, 383,19 MB. HA Core 2026.12.2, App 0.1.151 und lokale Dateien enthalten.
- App-Quelldateien und Optionen zusätzlich unter `/share/ugso-before-shared-ha152/`; Projektbaum separat auf den PC exportiert.

## Lokal

- 271 Node-Tests und 20 Server-Tests erfolgreich, einschließlich aller bisherigen Regressionen.
- Tatsächliche JavaScript-, TypeScript- und FBD-Prozesse starten erst nach RUNNING und teilen eine einzige simulierte HA-WebSocket-Verbindung.
- Gemeinsame Abfrage auch ohne aktive Projekte; Abmeldung eines Projekts lässt andere Projekte und die Verbindung weiterlaufen.
- STARTING → RUNNING, erforderliches unavailable → 0, Snapshot-/Ereignis-Reihenfolge, deduplizierte Abonnements und getrennte Anfrage-IDs geprüft.
- Wiederverbindung lädt frische Zustände; unbestätigter Befehl wird nicht wiederholt. Verbindungsverlust während Bereitschaftsabfrage wird innerhalb des bestehenden Zeitlimits abgewartet.
- Ungültige lokale Berechtigung und zusätzliche, nicht freigegebene Ziele werden abgewiesen. Freigabedatei wird nicht umgeschrieben.
- Neustart des Verbindungsdienstes erhält den internen Endpunkt für bereits laufende Projektadapter.
- Python-/JavaScript-Syntaxprüfung erfolgreich. Lokaler Docker-Daemon nicht verfügbar; Produktionsbau wird auf der HA-Testinstanz geprüft.

## Live auf .193

Die gemeinsame Verbindung wurde im finalen Stand **0.1.153** auf .193 unter HA 2026.12.2 geprüft: zentrale Bereitschaft ohne laufende Projekte und nach App-Neuaufbau. Der Nutzer hatte zuvor selbst 0.1.152 installiert. Für den veröffentlichten gemeinsamen Stand und die zusätzlich geprüften Template-Dateioperationen siehe [Prüfbericht 0.1.153](TESTREPORT-0.1.153.md). Die ausführlichen Mehrprozess- und Fehlerfälle dieses Berichts wurden lokal mit simuliertem HA geprüft, nicht als zusätzliche physische Gerätests auf .193.

## Grenzen

- Geteilt wird die dauerhafte WebSocket-Verbindung. Einzelne REST-Abfragen und bestätigte Sensorschreibvorgänge bleiben normale Anfragen.
- Gemeinsame Startbereitschaft bedeutet HA RUNNING und ein vollständig geladenes Zustandsabbild, nicht die Erreichbarkeit jedes physischen Geräts. Benötigte Zustände werden weiterhin projektbezogen geprüft.
- Erfolgreiche Projektinitialisierungen werden bei Wiederverbindung nicht erneut ausgeführt; unbestätigte Aktionen werden nicht blind wiederholt.
- Keine Migration, keine Änderung vorhandener Projekt- oder Entitäts-IDs und keine zusätzliche Freigabe.
