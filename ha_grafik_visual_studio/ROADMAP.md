# HA Grafik Visual Studio – offene Aufgaben

Der Vergleich vom 17.12.2026 bezieht sich auf vis-2 v2.20.19 und Studio 0.1.300.
Projektpakete und Projektversionen sind in 0.1.301 umgesetzt; die zentrale
HA-Verbindung und Entitätsverwendungssuche sind in 0.1.302 umgesetzt. Responsive
Sektionen, Auflösungsprofile und Seiteneinstellungen sind in 0.1.303 auf .193 geprüft.
Grafische Eigenschaftsbindungen und Mehrfachbedingungen sind in 0.1.304 auf .193 geprüft.
Der HA-Seitengenerator ist in 0.1.305 auf .193 geprüft.
Das erweiterte Geräte-Set ist in 0.1.306 auf .193 mit künstlichen Zuständen geprüft.
Der gemeinsame Aktionseditor ist in 0.1.307 auf .193 ohne Geräteschaltungen geprüft.
Native Langzeitstatistik und getrennte Tarife sind in 0.1.308 auf .193 mit zwei Archivstunden geprüft; vollständige Tarifkosten lokal simuliert.
Details siehe `docs/energy-statistics-0.1.308.md`.
Projektweite Stilvorlagen mit lokalen Ausnahmen sind in 0.1.309 auf .193 geprüft; Industrial-Gehäuse unverändert.
Details siehe `docs/project-styles-0.1.309.md`.
Serverseitige Projekt-/Seiten-/Editor-/Aktionsrechte sind in 0.1.310 lokal und auf .193 geprüft; bisheriger ausgeschalteter Modus wiederhergestellt.
Details siehe `docs/access-rights-0.1.310.md`.
Runtime-/Tablet-Fernsteuerung ist in 0.1.311 lokal und auf .193 geprüft; App-/Browser-Freigaben nach Test wieder aus.
Details siehe `docs/runtime-remote-0.1.311.md`.
Widget-Fehlerisolierung und projektweite Browserdienste sind in 0.1.312 lokal und auf .193 geprüft; Originalbestand und ausgeschaltete Freigaben erhalten.
Details siehe `docs/runtime-health-0.1.312.md` und aktueller Widget-Abgleich `docs/vis2-widget-review-2026-12-19.md`.
Alle Punkte 1–15 des bisherigen Vergleichs sind umgesetzt. Die vollständige französische Oberfläche und bereinigte Alttexte sind in 0.1.321 lokal und auf .193 geprüft. Details: `docs/french-ui-0.1.321.md`. Neue Anforderungen bei Bedarf gesondert priorisieren.

## Widgetpack-Vergleich: offene Folgeschritte

Keine weiteren offenen Punkte aus dem bisherigen Widgetpack-Vergleich. Neue Originaländerungen bei Bedarf erneut vergleichen.

## Weitere Praxisprüfung

- Weitere Tablet-Abdeckung: genaues Modell/Android-/Browser-Version des erfolgreichen Android-Praxistests ergänzen, falls verfügbar; iPadOS, andere Geräte sowie längere Doze-, Roaming- und Anmeldungsablauffälle bei Bedarf prüfen. Der einzelne Android-Browser-Test ist dokumentiert in `docs/android-tablet-pi179-20261221.md`.
- Getrennte Tageskosten mit den vorhandenen echten MQTT-Zählern nach mindestens einer abgeschlossenen Statistikstunde eines vollständig ab Mitternacht erfassten Tages prüfen. Recorder-Fortschreibung, erste native Zählerstatistik und Tarifzuordnungen sind geprüft; der Anlagetag hat erwartete Morgenlücken. Siehe `docs/meter-recorder-tariffs-20261222.md`.
