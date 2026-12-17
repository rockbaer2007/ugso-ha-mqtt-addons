# Roadmap für HA Logic Studio Pro

Offene Aufgaben nach 0.1.161. Die Änderungen stehen im [Changelog](CHANGELOG.md).

## Prioritäten

1. **Vorschlag 6 – Live-Abnahme 0.1.162.** Rezeptbibliothek mit Geräte-/Entitätszuordnung, Vorschau und Vergleich lokaler Änderungen sowie Einzelprojekt-Versionsverlauf sind implementiert und lokal geprüft. Installation und Live-Abnahme auf .193 sowie anschließende Veröffentlichung von ZIP und Doku DE/EN/FR stehen noch aus. Bestehende Projekte und Einstellungen erhalten.
2. **Studio-Bereiche prüfen.** Zusätzliche Regressionstests für Protokoll und ungespeicherte Änderungen beim Aus-/Einblenden.
3. **Moderne Plattformgruppen.** Neben klassischem group: weitere Gruppenarten wie light/sensor mit platform: group getrennt bewerten; bestehende Definitionen erhalten.
4. **Weitere echte Template-Typen.** Neben sensor/binary_sensor: switch, light, cover, number, select, button, climate, fan, lock, weather, event, image, device_tracker, media_player, alarm_control_panel, update, vacuum und water_heater. Typbezogene Aktionen und Ausgänge brauchen eigene Validierung; nicht mit input_*-Helfern gleichsetzen.

Details stehen in der [Blocks-JS-Roadmap](roadmap/blocks.md).
