# Logic Studio Pro 0.1.162 – completed verification

- PC source/documentation archives created before edits. Installed 0.1.161 app source
  archived separately. .193 full HA backup 07674f21 completed on 17 December 2026,
  10:29, 382.87 MB: HA 2026.12.2, history, all apps, local apps, share, SSL and media.
- Original project export retained: 86 projects/five folders. Five original YAML
  SHA256 values captured; no original project or HA configuration has been changed.
- 316 Node and 78 Python tests passed: recipe generation/mapping/domain checks,
  local-edit detection, explicit overwrite, DE/EN/FR parity, deleted-project history,
  retention, baseline migration, user isolation, optimistic revision conflict,
  disk-write failure, ID reservation, restore blocked for dirty/running projects,
  runtime unavailability and concurrent writes. Single-project restoration retains
  other projects and disables target autostart.
- Local browser: mapped startup-read recipe, checked preview, opened as stopped draft,
  saved two definitions, selected first version and restored original source.
  Autostart stayed off. Simulator produced read/log without a device action.
- Restoring is a Studio project operation; no HA file, helper, device, statistics or
  runtime data is restored. Imported YAML remains a draft until manually deployed.
- Docker Desktop daemon unavailable locally. GitHub Actions 50023475822 passed all
  tests, production Docker build/import and saved Blockly generation in the container.
- Updated and running on .193 / HA 2026.12.2. Device filter correctly showed only the
  six Sun sensors; selected sensor.sun_next_dusk. Startup recipe waited for readiness
  and logged the actual state 2026-12-17T16:06:58+00:00. No HA write or device action.
- Saved own project 109 at revision339, changed its source at340, reviewed all three
  recipe panes. Update remained disabled until explicit replacement approval;341
  restored the shipped recipe. Restored340 and later339 as individual project versions.
  Running-project and unsaved-edit restoration both returned the expected blocker.
- Separate own project110 remained unchanged during restoration of109. Deleted109,
  confirmed its versions remained selectable, restored it without autostart. Deleted
  highest ID110 and reloaded: the next project received111, preserving ID/history separation.
- YAML recipe111 mapped existing 6.25-W sensor and existing input_boolean test helper;
  graphical preview and YAML syntax/basic structure check passed. Never linked to an
  HA automation and never executed. DE/EN/FR recipe dialogs checked; language restored to DE.
- All own projects109/110/111 removed from the active tree after stopping the read-only
  runtime. Their recoverable versions intentionally remain in normal project history.
  Final project export is exactly equal to the original:86 projects/five folders.
  All five original YAML SHA256 hashes equal; original permission flags/lists unchanged,
  template_editor_write remains false. No Core restart, no helper/statistics changes.
- DE/EN/FR documentation and live notes updated for publication on both domains.
