# Roadmap für HA Logic Studio Pro

Offene Aufgaben nach 0.1.155. Die Änderungen stehen im [Changelog](CHANGELOG.md).

## Prioritäten

1. **HA-Vorlagen und Rezepte bewerten.** Zuordnung, Vorschau und Vergleich lokal geänderter Projekte.
2. **Studio-Bereiche prüfen.** Zusätzliche Regressionstests für Protokoll und ungespeicherte Änderungen beim Aus-/Einblenden.
3. **Weitere Package-Helfer.** input_select, input_button, counter, schedule und group mit passenden Formularen und Symbolen bewerten.
4. **Weitere echte Template-Typen.** Neben sensor/binary_sensor: switch, light, cover, number, select, button, climate, fan, lock, weather, event, image, device_tracker, media_player, alarm_control_panel, update, vacuum und water_heater. Typbezogene Aktionen und Ausgänge brauchen eigene Validierung; nicht mit input_*-Helfern gleichsetzen.
5. **Template-Optionen grafisch erweitern.** Attribute, delay_on/delay_off, last_reset mit state_class total sowie gemeinsame triggers, conditions, actions, variables und trigger_variables. Vorhandenes YAML bereits erhalten; keine ungeprüfte Übernahme als universeller Rechenbaustein.

Details stehen in der [Blocks-JS-Roadmap](roadmap/blocks.md).
