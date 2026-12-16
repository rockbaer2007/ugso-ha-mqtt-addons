# Logic Studio Pro 0.1.157 – prepared test build, 16.12.2026

## Implemented and locally checked

- input_select, input_button, counter, schedule and classic group definitions:
  discovery, existing/new package insertion, distinct icons, property forms and full YAML.
- Lists preserve string values (on/off/0), counters use integers, weekly slots preserve
  additional data and reject overlap/reversed time ranges; 24:00 endpoints accepted.
- Existing empty button definitions (null / {}) retain comments and can be named.
- Draft trash icon removes only the Studio draft after translated confirmation;
  HA file-source rows have no file deletion action.
- Multiline fields do not assign the read-only HTMLTextAreaElement.type property.
- 285 Node tests and 49 Python tests passed locally. No real devices switched.

## Backup and live-test preparation

- Source archive/diff and .193 original app-source ZIP saved under
  M:/backups/Logic-Studio-Pro-helpers-157-20261216.
- Full HA backup f8d7e6c2 completed: 381.99 MB, HA Core 2026.12.2, all app data,
  configuration/history, local apps, media, SSL and share folder included.
- 86 existing projects and five folders exported separately. Original options and
  configuration.yaml copied before changes. Original app is still 0.1.153.
- Live .193 installation, temporary template_editor_write permission and functional
  tests are pending action-time confirmation. No 0.1.157 HA file write or update yet.
- Doku DE/EN/FR and ZIP prepared for publication after the live test; no public
  release or documentation publication is claimed by this report.

## Planned .193 checks

Use only a dedicated ugso157 sample package and virtual helpers. Check five helper
types through the editor, full-file preview, reload/state behavior, existing IDs,
untouched package sections, DE/EN/FR labels and draft deletion/cancel behavior.
Compare all original projects/options/configuration afterwards. Restore the original
template write option to false. Never press or switch existing devices.
