# Logic Studio Pro 0.1.157 – verification, 16.12.2026

Follow-up after the initial test below: the user subsequently approved the .193
Core restart. Counter and classic group runtime checks passed; see the separate
[runtime follow-up report](RUNTIME-TESTREPORT-0.1.157.md). The initial scope and
original release ZIP remain recorded unchanged below.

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

## Backup and live test on .193

- Source archive/diff and .193 original app-source ZIP saved under
  M:/backups/Logic-Studio-Pro-helpers-157-20261216.
- Full HA backup f8d7e6c2 completed: 381.99 MB, HA Core 2026.12.2, all app data,
  configuration/history, local apps, media, SSL and share folder included.
- 86 existing projects and five folders exported separately. Original options and
  configuration.yaml copied before changes. Updated the existing local app from
  0.1.153 to 0.1.157 with the user's explicit approval.
- Temporarily enabled template_editor_write for an isolated, virtual ugso157 package.
  All five new helper types opened, edited and saved with successful HA configuration
  checks. Lists retained on/off/0 strings, null-button comments and schedule data
  were preserved, counter step remained an integer, group member IDs stayed unchanged.
- Created a new package containing input_button without a template wrapper, then
  appended counter without duplicate domain keys or changing the button definition.
- HA states confirmed input_select=off with three options; button=unknown (never
  pressed); schedule=on with test_marker=preserve_157. Counter and classic group
  were not previously loaded on this HA instance: their reload services were absent.
  The editor correctly reported the manual reload/restart requirement. Their first
  HA runtime load is outside this test; no HA Core restart was performed.
- Stale file revision and overlapping schedule blocks were rejected before writing.
  DE/EN/FR helper forms and weekly labels were checked in HA ingress.
- Own disposable draft: cancelling deletion retained it; confirming removed it,
  including after page reload. Saved HA YAML stayed intact; source-file rows have
  no deletion action. No existing draft or project was deleted.
- Restored all original options, including template_editor_write=false, and restarted
  the app. A server write attempt was denied. Fixed a stale frontend permission
  display: opening an editor refreshes permission and review checks it again.
  The rebuilt app now shows the write-option hint and disables Save to HA.
- All 86 original projects, five folders and five original YAML files compared
  identical with the pre-test export/hashes. No physical devices were controlled.
- Removed only the two own temporary sample files and seven own editor projects
  after archiving the tested examples and the intermediate project export on PC.
  Reloaded select/button/schedule; the HA state filter contains no ugso157 entities.
  Final HA configuration check passed. All original options remain unchanged.

## Runtime scope

An app restart does not replace the first HA Core load of a previously unused
domain. Counter/group configurations passed HA validation and editor save tests;
their first-load runtime behavior was not claimed. A separate Core restart was
requested from the user and was not assumed from elapsed time.
