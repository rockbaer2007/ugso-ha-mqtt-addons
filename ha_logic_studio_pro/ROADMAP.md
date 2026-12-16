# Roadmap für HA Logic Studio Pro

Offene Aufgaben nach 0.1.159. Die Änderungen stehen im [Changelog](CHANGELOG.md).

## Prioritäten

1. **HA-Vorlagen und Rezepte bewerten.** Zuordnung, Vorschau und Vergleich lokal geänderter Projekte.
2. **Studio-Bereiche prüfen.** Zusätzliche Regressionstests für Protokoll und ungespeicherte Änderungen beim Aus-/Einblenden.
3. **Moderne Plattformgruppen.** Neben klassischem group: weitere Gruppenarten wie light/sensor mit platform: group getrennt bewerten; bestehende Definitionen erhalten.
4. **Weitere echte Template-Typen.** Neben sensor/binary_sensor: switch, light, cover, number, select, button, climate, fan, lock, weather, event, image, device_tracker, media_player, alarm_control_panel, update, vacuum und water_heater. Typbezogene Aktionen und Ausgänge brauchen eigene Validierung; nicht mit input_*-Helfern gleichsetzen.

Details stehen in der [Blocks-JS-Roadmap](roadmap/blocks.md).
