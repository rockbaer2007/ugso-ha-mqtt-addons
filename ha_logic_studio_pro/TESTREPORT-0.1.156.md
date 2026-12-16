# Logic Studio Pro 0.1.156 – 16.12.2026

Corrected package-editor update after 0.1.155. Imported icon names are restricted
to the seven known helper domains before SVG markup is constructed; malformed or
unknown names use the MQTT fallback. Regression assertion covers injected attributes.

The seven package domains, distinct icons, forms/full YAML, exact change review,
backups, conflict detection, HA check/rollback, domain reload and manually scheduled
Utility Meter restart remain unchanged. See [initial report](TESTREPORT-0.1.155.md).

- Full suite: 283 Node tests and 47 Python tests. The icon regression is included
  in the existing package-model test.
- A local credential-redacted copy of .197 detected 15 sources: 58 template sensors,
  8 template binary sensors and 110 helper/MQTT definitions. All 110 helper/MQTT
  entries passed unchanged review round-trips.
- Live .197 configuration.yaml content and metadata of all 14 package files were
  unchanged at completion. No HA write, update installation, reload or restart.
- Local browser verified the tree, form, YAML and whole-file popup. Existing
  projects and settings are preserved; the write option remains off by default.
- Local Docker engine unavailable; GitHub workflow builds the image and checks
  its Python imports/startup and production Blockly generation.
