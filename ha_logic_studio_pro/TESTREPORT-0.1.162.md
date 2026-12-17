# Logic Studio Pro 0.1.162 – verification in progress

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
- Docker Desktop daemon unavailable locally; production container verification is
  delegated to the repository's existing GitHub Actions workflow.
- .193 install/start/live recipe, device mapping, update comparison, restoration,
  recovery after deletion and final preservation checks are still pending.
- Documentation DE/EN/FR prepared for both domains; not yet published.
