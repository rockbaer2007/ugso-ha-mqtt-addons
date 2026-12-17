# Roadmap für HA Logic Studio Pro

Offene Aufgaben nach 0.1.162. Die Änderungen stehen im [Changelog](CHANGELOG.md).

## Prioritäten

1. **Studio-Bereiche prüfen.** Zusätzliche Regressionstests für Protokoll und ungespeicherte Änderungen beim Aus-/Einblenden.
2. **Moderne Plattformgruppen.** Neben klassischem group: weitere Gruppenarten wie light/sensor mit platform: group getrennt bewerten; bestehende Definitionen erhalten.
3. **Weitere echte Template-Typen.** Neben sensor/binary_sensor: switch, light, cover, number, select, button, climate, fan, lock, weather, event, image, device_tracker, media_player, alarm_control_panel, update, vacuum und water_heater. Typbezogene Aktionen und Ausgänge brauchen eigene Validierung; nicht mit input_*-Helfern gleichsetzen.

Details stehen in der [Blocks-JS-Roadmap](roadmap/blocks.md).
