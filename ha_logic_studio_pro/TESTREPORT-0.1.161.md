# Logic Studio Pro 0.1.161 – prepared verification

- Source and documentation archived before changes; existing settings/projects untouched.
- 309 Node and 74 Python tests cover real isolated worker stop/restart,
  delayed HTTP completion, stop during restored subscription, variable timer import,
  calculated pause, invalid durations, JSON boundaries and DE/EN/FR diagnostics.
- Original text-field variable names import for wait/timeout/interval with units;
  unsupported expressions remain placeholders. Dynamic pause propagates await through
  procedures. Catalog contains 236 JS and 193 YAML blocks in all three locales.
- Fixed a reproduced Blockly connection-type failure for imported timer variables.
- Local browser: variable timer XML imported, visible connected variable and simulated
  callback at 75 ms. JSON import/tree show compact text-helper representation; oversized
  JSON visibly disables creation. DE/EN/FR diagnostics covered in DOM tests.
- No physical devices operated. .193 full backup completed: 383.05 MB at 21:18,
  including HA 2026.12.2, history, all apps, share/media/SSL/local apps.
  Separate installed 0.1.160 source archive, original YAML hashes and project export
  prepared. Runtime flags unchanged; template write permission remains off.
- Live verification of 0.1.161 pending; .193 still runs 0.1.160.
- Publication will follow the .193 test. No live success claimed yet.
