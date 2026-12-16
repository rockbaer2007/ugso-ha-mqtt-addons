# Logic Studio Pro 0.1.158 – sensor platform verification

Six native sensor platforms: integration, derivative, statistics, filter, min_max,
history_stats. Distinct icons/forms, shared HA source picker, structured durations,
filter chain editing, existing/new/inline/include-list discovery and lossless saves.
Identity and statistic-defining settings protected; unknown siblings retained.
Permission/review/revision/configuration validation and rollback preserved.
Actual platform reload routing verified by HTTP tests; no automatic HA restart.

Local checks: 288 Node tests and all 58 Python tests passed, including HTTP
reload routing, permission denial, identity protection and unchanged-file checks.

PC source and docs backups created before editing under
M:/backups/Logic-Studio-Pro-platforms-158-20261216.

## Live .193 · HA Core 2026.12.2 · 16 December 2026

- Fresh full HA backup before installation: 382.39 MB, including settings/history,
  all apps, local app sources, share, media and SSL. Original app sources, complete
  project export and five original YAML files also backed up on the PC.
- Updated the existing local app to 0.1.158 with options retained. Template write
  permission temporarily enabled for the approved test; runtime permissions unchanged.
- Loaded six isolated native platforms and virtual helper sources. Opened all six
  editors, reviewed and saved real option changes with HA configuration validation:
  integral interval 5→12 s, derivative precision 4→3, statistics sample limit 20→30,
  lowpass constant 2→3, Min/Max precision 3→2 and History Stats minimum duration 1 s.
- derivative, statistics, filter, min_max and history_stats reloaded successfully.
  HA 2026.12.2 has no integration.reload action. Its save correctly requests a
  planned manual reload/restart; a separately approved Core restart loaded the change.
- Source A 100→200 W, source B 50 W: Min/Max sum 150→250 W, statistics mean 150 W,
  lowpass output 133.333 W and positive derivative 0.663 W/s observed. Integral
  accumulated kWh; History Stats counted one on interval without switching devices.
- Created a new package containing Min/Max, then appended a derivative through the
  editor. Preview and actual YAML contained exactly one sensor: section and both
  definitions. Created sum immediately showed 250 W. HA source picker selected the
  actual virtual source, including its current value.
- Existing-name alteration through full YAML was refused before writing. Form
  identity/unit controls were locked. DE/EN/FR labels verified; German restored.
- Integral was 0.015028 kWh before an actual Core restart and 0.016477 kWh afterwards:
  accumulated value and entity ID survived. Helper source returned to its configured
  initial 100 W, confirming the actual restart rather than only app reload.
- Template write permission switched off, app restarted; reopening and reviewing a
  saved project leaves Save to HA disabled. Unit/HTTP tests additionally cover
  server-side 403 denial and unchanged files after permission/identity failures.
- Own test YAML files archived and removed; eight own Studio projects removed.
  Final complete project export is identical: 86 original projects, five folders
  and expertMode preserved. All five original YAML SHA256 hashes remain identical.
- After the cleanup restart, removed only the 13 own restored test registrations.
  The state filter ugso158 now shows no entities. Final options match the original
  runtime flags/lists, template write access is off, and central HA readiness is back.

No recorder purge, statistics deletion, existing entity rename or physical-device
action was performed. Recorder retention limits History Stats; source/calculation
changes can affect future measurements, so statistic-defining settings are locked.

## Build checks

288 Node + 58 Python tests passed locally. GitHub run 49857977983 passed both
suites, Docker build, server import/start check and saved Blockly generation in
the production container. git diff --check passed. Local Docker was not required;
the actual container build and execution were verified by GitHub CI.
