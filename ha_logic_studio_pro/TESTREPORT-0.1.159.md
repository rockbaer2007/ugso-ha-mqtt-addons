# Logic Studio Pro 0.1.159 – template option verification

Entity attributes, binary delays and last_reset/state_class total; structured
shared triggers/conditions/actions/variables/trigger_variables with explicit scope
confirmation. Block prefixes, identities, sibling definitions and comments protected.
Secret/include fields are not rewritten. Existing projects remain compatible.

Local full suites passed: 293 Node and 68 Python tests, including secret preservation
and nested attribute/action/trigger comment preservation. Targeted UI tests passed
again after compact layout changes.
Local browser confirmed the option dialog and rejection of unconfirmed shared edits.
GitHub/container verification passed (runs 49871681647 and 49873466404).

## Live .193 / HA Core 2026.12.2, 16 December 2026

- Full HA backup completed before updating: 382.94 MB, 19:21; app/source/options
  and project export also backed up on the PC.
- Updated and rebuilt 0.1.159, using only isolated virtual test entities.
- Edited all five shared sections graphically; unconfirmed shared changes rejected.
  Reviewed full-file diff, saved and reloaded successfully. Both affected sensors
  changed from 4.0 to 6.0 on the new templated event; a zero-valued event was rejected
  by the changed condition and both sensors remained 6.0.
- Graphical attributes and action variables appeared as `grafisch`; `last_reset`
  appeared with state_class total. Block/entity IDs and sibling calculation stayed
  intact. Inline comments survived nested scalar changes.
- Edited binary delay_on to 3 seconds and delay_off to 4 seconds, saved and reloaded.
  Both transitions retained the previous state initially and changed after the delay.
- Template write permission restored to off and app restarted; runtime permissions
  and lists unchanged. No Core restart needed.
- Own fixture, drafts and three restored template registrations cleaned up; helper
  removed through reload. No physical devices operated, existing statistics untouched.
- Final project export is byte-identical to the baseline: 86 projects, five folders.
  SHA256 of configuration.yaml and all four original included YAML files unchanged.

PC source/documentation backups created before editing under
M:/backups/Logic-Studio-Pro-template-options-159-20261216.
