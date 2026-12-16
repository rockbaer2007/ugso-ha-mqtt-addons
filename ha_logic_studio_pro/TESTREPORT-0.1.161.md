# Logic Studio Pro 0.1.161 – completed verification

- Source and documentation archived before changes; existing settings/projects untouched.
- 309 Node and 74 Python tests passed, including real isolated worker stop/restart,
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
- Updated and running on .193 under HA 2026.12.2. Container CI passed.
- Live stop/restart: armed 15-second old timer never wrote 99; replacement wrote
  75 after a calculated 150-ms pause and logged NEW_ONCE once. After the old deadline
  the value remained 75 and no old callback appeared. Own project stopped afterwards.
- Blockly live import: declared-variable wait plus connected-variable timeout/interval
  produced PAUSE_OK, TIMEOUT_OK and INTERVAL_OK; interval cancelled itself after one
  callback. No device action.
- JSON import created only own input_text.ugso161_json_test, initialized it to compact
  {"ok":true,"value":16}, mapped both references and logged that same text in runtime.
  Oversized and malformed JSON visibly disabled helper creation before any HA request.
- All four own projects, JSON helper and numeric helper/package removed. Helper filter
  ugso161 empty; final HA configuration check passed. All 86 original projects/five folders
  identical after export; five original YAML SHA256 hashes identical. Original permission
  flags/lists unchanged; template_editor_write remains false. No Core restart.
