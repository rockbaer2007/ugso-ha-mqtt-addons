# Logic Studio Pro 0.1.160 – completed verification

Entity usage search and original AVG/PLAUS implementation aligned with the documented
ioBroker 10.7.4 semantics. No upstream source copied.

- Before editing: source and documentation archives and clean working diff backed up.
- Local: 300 Node tests and 68 Python tests passed; five rendered native Jinja cases
  agree with JavaScript (strict DELTA, fallback, zero and AVG).
- Browser: unsaved JS occurrence found and line focused. FBD target found and block
  selected. AVG 1.2 and PLAUS AVG 2.5 simulated. Three measurement inputs plus DELTA
  correctly shown. New descriptions checked in DE/EN/FR.
- HA .193 full backup completed: 383.04 MB, 20:34, HA 2026.12.2, all apps and folders.
  Separate installed-app archive and fresh project export (86 projects/five folders)
  and original YAML hashes saved on PC.
- Updated and started on .193 under HA 2026.12.2 after the full backup.
  Live AVG returned 1.2 for -1.4, 2.8, 2.2. PLAUS returned AVG 2.5 / ERR false
  at DELTA 3, AVG 1.2 / ERR true at DELTA 0.1, and AVG 1.2 / ERR false at DELTA 0.
- Downloaded native script validated, reloaded and executed in HA: AVG and PLAUS
  both 1.2, ERR false at DELTA 0. This verifies HA's native Jinja mapping outputs.
- Live usage search found the FBD target and selected its output block; unsaved
  JavaScript found line 2 and focused the editor. Existing Blockly references were
  found and their block selected without editing or starting that project.
- Container/verification CI passed. Own live projects, helpers, script and orphan
  script registry entry removed; no physical devices operated and no Core restart.
- Fresh export after cleanup: all 86 original projects and five folders identical.
  All five original YAML SHA256 hashes identical. Runtime option lists and flags
  unchanged; template_editor_write remains false. Original statistics untouched.

Backup: M:/backups/Logic-Studio-Pro-usage-math-160-20261216-202808.
