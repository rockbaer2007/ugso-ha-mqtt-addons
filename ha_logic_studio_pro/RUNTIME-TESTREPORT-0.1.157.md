# Logic Studio Pro 0.1.157 – runtime follow-up, 16 December 2026

The user explicitly approved an HA Core restart on .193 after the initial editor
verification. This completes the previously open counter/classic-group runtime scope.

## Backup and preservation

- Fresh full HA backup `4d5b08f6`, 382.18 MB: configuration/history (HA 2026.12.2),
  all apps/data, local apps folder, media, SSL and share.
- Separate PC backup: `M:/backups/Logic-Studio-Pro-runtime-157-20261216`.
- Exported all projects before and after. Entire JSON exports compare identical:
  86 projects, five folders and expert-mode preference, including ordering.
- All five existing YAML files compare identical by SHA256. No existing entities
  were renamed or changed by the test. No physical devices were controlled.
- `template_editor_write` remained false throughout. All runtime options/lists
  matched their pre-test values. No additional Studio projects were created.

## Actual HA checks

- Added one separate disposable package containing only a counter, two virtual
  input_boolean members and a classic YAML group using `all: true`.
- HA configuration validation passed before the approved Core restart.
- HA reported fully started. Counter loaded with initial 7, step 3 and bounds 0–100.
- Native `counter.increment` twice: 7 → 10 → 13. `counter.decrement`: 13 → 10.
  `counter.reset` restored 7.
- Group off with both members off; still off with only member A on; on with both
  members on; off again after switching off the two virtual members.
- Native `group.reload` succeeded and retained member entity IDs and off state.
- `counter.reload` is absent even after the counter domain is loaded in HA 2026.12.2.
  Counter YAML changes therefore require a planned Core restart. This is not merely
  a missing first-load service. The editor's manual-action fallback remains correct.
- Studio's shared HA connection recovered and reported `HA: bereit (zentral)`.

## Cleanup and final state

- Removed only the own disposable package, after retaining its PC copy.
- An additional Core restart removed the counter's active YAML definition, since
  HA has no counter reload action. Removed only the three own orphaned registry
  entries (test counter and its two virtual group members).
- Final HA state filter for `ugso157` contains no entities. Final configuration
  validation passed; shared Studio HA connection ready; write permission still off.
- Existing HA backups retained. No app/code update was needed: the published
  0.1.157 ZIP and checksum remain unchanged. This report supplements its original
  initial-test report and is attached separately to the release.
