# HA Logic Studio Pro

HA Logic Studio Pro is a Home Assistant app for creating, checking and running automations and logic. Projects and folders are stored per Home Assistant user. The interface supports German, English and French.

**Version 0.1.162** · [GitHub release with ZIP and changelog](https://github.com/rockbaer2007/ugso-ha-mqtt-addons/releases/tag/ha-logic-studio-pro-v0.1.162) · [Deutsch](README.md)

## New in 0.1.162

**Recipe library** and **Project versions** have dedicated sidebar entries. Four shipped HA recipes provide device/entity mapping and a code preview. Updates compare the old template, local project and new template; local edits require explicit replacement approval. Compare and restore up to 30 saved versions per project, including deleted projects. Restoring starts nothing, disables autostart for the selected project and never writes HA files. History starts with this release and does not replace an HA backup. [DE/EN/FR guide](docs/recipes-versions.md).

**0.1.162 live test on .193 / HA 2026.12.2:** Device mapping, actual reads after HA readiness, template comparison, overwrite guard and single-project restoration including deleted projects passed. Running and unsaved projects are protected; new IDs remain separate from deleted histories. YAML was checked, never executed. All 86 original projects, five folders, original YAML files and app options retained; template write permission stays off. 316 Node and 78 Python tests plus container CI passed. [Test report](TESTREPORT-0.1.162.md).

## New in 0.1.161

Project stop/restart guards against late results and overlapping workers. Variable timeouts and intervals import correctly; pauses and timers validate integer milliseconds in simulation and runtime. JSON points are explained and validated as bounded text helpers, not a separate HA helper type. Existing projects, IDs and permissions remain intact. [DE/EN/FR guide](docs/lifecycle-import.md) · [Test report](TESTREPORT-0.1.161.md).

## New in 0.1.160

**Entity usage** next to project search scans Studio projects including unsaved edits. Matches open the project and select the JavaScript/TypeScript line or Blockly/function-plan block. Other structured fields show their field path. External HA configuration and dynamically assembled IDs are not fully covered; text matches may be comments.

**AVG and PLAUS** under Arithmetic: 2–16 measurement inputs, mean or plausibility check with DELTA and MIN/MAX/AVG/ERR. Simulation, live function plans, JavaScript and HA-YAML exports share the same semantics. Searching never saves a project or operates a device. [DE/EN/FR guide](docs/usage-math.md) · [Test report](TESTREPORT-0.1.160.md).

## New in 0.1.159

**Template options** in the visual editor: typed attributes, binary-sensor on/off delays and sensor `last_reset` with `state_class: total`. Edit shared triggers, conditions, actions, variables and trigger variables as structured fields and ordered lists. Complex structures are retained; full YAML remains available.

The dialog lists all entities affected by the shared block. Shared changes require confirmation; block prefixes and existing IDs are preserved. Actions run in HA after approved saving/reloading, never while editing. Backups, exact full-file review, conflict detection and HA configuration checking remain mandatory. [DE/EN/FR guide](docs/template-options.md) · [Test report](TESTREPORT-0.1.159.md).

## New in 0.1.158

Edit or create native `sensor:` platforms `integration`, `derivative`, `statistics`, `filter`, `min_max` and `history_stats` using distinct icons and forms in packages or included sensor lists. HA source selection, structured durations and editable filter chains complement the complete YAML.

Existing names, IDs, platforms and statistic-defining units/characteristics are protected. Untouched sections and comments remain intact. Reviewed diffs, backups, conflict detection and HA configuration validation remain mandatory. Reload targets the actual platform where supported; a required Core restart never happens automatically. [DE/EN/FR guide](docs/sensor-platforms.md) · [Test report](TESTREPORT-0.1.158.md).

## New in 0.1.157

Edit `input_select`, `input_button`, `counter`, `schedule` and classic `group:` entries with distinct icons. Options and members use one line per entry; counters have integer fields and weekly schedules have time blocks per day. Additional data remains in YAML. Saving checks options, bounds and overlapping slots; existing IDs and permissions are preserved.

A trash icon under **Drafts** removes only the Studio project after confirmation. Saved HA YAML remains intact. The editor never presses buttons or controls group members. [DE/EN/FR guide](docs/package-editor.md).

**Verified on .193 / HA 2026.12.2:** Editing/saving five helper types, new/existing packages, conflicts, time blocks and draft deletion across reload. 285 Node and 49 Python tests passed. All 86 original projects and options preserved; write permission off and Save disabled. Selection, button and schedule confirmed as HA states. After a backed-up Core restart, counter `7 → 10 → 13 → 10`, reset to `7` and a classic group requiring all members on also passed. `group.reload` works; HA 2026.12.2 has no `counter.reload` action, so counter YAML changes need a planned Core restart. [Test report](TESTREPORT-0.1.157.md) · [Runtime follow-up](RUNTIME-TESTREPORT-0.1.157.md).

## New in 0.1.156

Imported icon names are restricted to known helper types. This corrected update supersedes 0.1.155; package features and existing projects remain intact. [Test report](TESTREPORT-0.1.156.md).

## New in 0.1.155

**Templates and helpers** adds `input_datetime`, `input_number`, `input_boolean`, `input_text`, `timer`, `utility_meter` and MQTT entities to the package tree, each with its own icon. Open existing definitions or create helpers in an existing/new package using **New logic → HA template**. Forms and YAML edit the same definition; advanced options remain accessible in YAML.

Backups, exact change review, conflict detection and HA configuration checking remain mandatory. Existing IDs and unrelated package content are preserved. Helpers reload their own domain; Utility Meter requires a deliberately scheduled HA restart. The existing **Edit templates** option covers these domains and remains off by default. No runtime write permissions are required. [DE/EN/FR guide](docs/package-editor.md).

Verified locally. .197 was inspected read-only: no file changes, update installation or helper reloads there.

## New in 0.1.154

YAML files in the template tree now use the YAML logo instead of a folder icon. Package files are indented, with their templates one level deeper. YAML and template symbols share a light/dark theme color. Settings and file contents are preserved.

## New in 0.1.153

**HA template** adds a visual editor using the function-plan canvas, grid, connections and block colors. Included template files and individual packages appear in the same compact folder tree as projects. The editor fills the available screen height; the palette and properties panels can be collapsed.

Create sensors and binary sensors or edit existing templates. Append new entries to `template.yaml`, an existing package without a template section, or a new file in an included package directory. Simple Jinja expressions become connected blocks; complex templates remain editable code. Shared triggers, actions and unrelated package sections are retained.

Enable **Edit templates** separately to write files. Files are backed up before reading. Saving requires an exact change review, file revision check, successful HA configuration check and template reload. Failed validation restores the original file. Existing unique IDs are preserved and runtime permissions remain unchanged. The resulting calculation runs directly in HA.

**Verified on .193 with HA 2026.12.2 (16 December 2026):** appending to a template list without a `template:` wrapper; adding the section to an existing package; extending an existing section without duplication; and creating a new package with exactly one `template:` section. HA confirmed 33.25, 41.25, 51.5 and 63.75, plus automatic updates from 6.25 to 8.5. Conflict protection, source reload and DE/EN/FR verified. All 82 existing projects, five folders and options preserved; four examples added. Write permission disabled again after testing.

[DE/EN/FR guide](docs/templates.md) · [Test report](TESTREPORT-0.1.153.md).

**Show YAML code** opens the complete planned destination file in a read-only popup. Existing entries and the `template:` structure are visible before saving. **Code → blocks** and **Blocks → code** identify the transfer direction inside the editor; neither saves to HA.

## New in 0.1.152

The app maintains one shared HA WebSocket even without running projects. JavaScript, TypeScript, Blocks JS, function plans and the sensor-state bridge share states and readiness checks. Projects connect after HA `RUNNING` and the complete initial snapshot. **When project starts** still additionally checks required entities; missing states, `unknown` and `unavailable` wait, while `off` and `0` are valid.

Projects remain isolated. Stopping a project does not close the shared connection. Reconnection refreshes states and subscriptions; unconfirmed commands are not automatically replayed. A successful project-start action is not run again. Projects, IDs, folders, options, permissions and autostart selections are preserved. The sidebar status supports DE/EN/FR. Individual REST requests remain unchanged; native Blocks A automations still run in HA.

<!-- shared-ha-live-result -->
Verified in the final 0.1.153 build on .193 with HA 2026.12.2: shared HA readiness without running projects and after rebuilding the app. Local multi-process, startup, permission and reconnect tests passed; existing autostart selections preserved.

[DE/EN/FR](docs/shared-ha.md) · [TESTREPORT-0.1.152](TESTREPORT-0.1.152.md).

## New in 0.1.151

**STATE_OUT → Sensor state** writes decimals such as `0.5` and `33.25` directly to existing sensors while preserving attributes. New **HA_READY** and **PROJECT_START** function blocks, optional **EN** input and ordered, confirmed writes. Blocks JS waits for HA `RUNNING` and required states before initialization. Existing plans and permissions are preserved.

**Successfully verified on .193 (2026-12-04):** actual sensor values `0.5` and `33.25 W`, preserved attributes, `HA_READY = true` and a single start pulse. An app restart automatically initialized the value from `-1` to `33.25`. All 81 existing projects, folders and options unchanged. DE/EN/FR checked; own example stopped with autostart disabled. 262 Node and 18 server tests passed.

**Also verified on .193 with HA Core 2026.12.0:** updated after a fresh full backup; core reports RUNNING. STATE_OUT writes 33.25 W with preserved attributes, HA_READY is true, and PROJECT_START initializes -1 to 33.25 after an app restart. All 81 existing projects, folders and options unchanged; example then stopped with autostart disabled.

[DE/EN/FR](docs/fbd-sensor-start.md) · [TESTREPORT-0.1.151](TESTREPORT-0.1.151.md).

## New in 0.1.150

**Successfully verified on .193 (2026-12-02):** helper created with 33.25, shared mapping, HA selection and undo verified. Actual runtime skips disabled blocks; mappings survive reload. All 80 existing projects, folders and options unchanged. 255 Node and 18 server tests passed.

**ioBroker import:** individual blocks, workspace XML, embedded Blockly data in JavaScript and script-object JSON with explicit script selection. Disabled blocks, comments and block data are preserved. **Virtual data points:** collapsible tree in import review and Blocks JS, with search, type, current HA value and mapping. Map all references through HA entity selection or explicitly create a compatible helper. Existing projects and permissions are preserved. [Guide DE/EN/FR](docs/import-virtual-tree.md) · [Test report](TESTREPORT-0.1.150.md).

## New in 0.1.149

**Variables:** optionally persistent project variables, with load/define, save and read blocks. Blocks JS stores values in project-local app storage; Blocks A uses a selected `input_text` helper. Ordinary Blockly variables remain unchanged. **Functions:** native definitions with named inputs and return values, the parameter gear, ordered asynchronous calls and additional catalog entries. Proposals 1–16 are now implemented. [Guide DE/EN/FR](docs/project-variables-functions.md).

**Successfully verified on .193 (2026-12-02):** 33.25 restored after an actual app restart, volatile variable reset to 0, correct named function call and native HA/Jinja expressions. All 79 existing projects, folders and options unchanged; own example stopped without autostart. 239 Node and 18 server tests passed. [Test report](TESTREPORT-0.1.149.md).

## New in 0.1.148

**Lists:** select entities belonging to an area, device or label through the HA picker, with an optional domain filter. Membership is queried when execution reaches the block. **Colour:** convert Kelvin ↔ Mired and clamp Kelvin to a range. Five new blocks in each of Blocks A and Blocks JS, plus typed JS/TS functions. Existing projects and settings are preserved. [Instructions DE/EN/FR](docs/selection-colour.md).

**Verified on .193:** 222 Node and 18 server tests passed, plus actual JS/Blocks JS runs, HA selection dialogs and native Blocks A/Jinja results. Full backup beforehand; unchanged options and existing projects preserved. Own examples stopped with autostart disabled. No device actions or sensor writes. [Test report](TESTREPORT-0.1.148.md).

## New in 0.1.147

**Text → Text template** in Blocks A and Blocks JS implements proposal 12: named placeholders such as `{power}`, additional inputs through the gear, and names retained with their values when reordered. Numbers such as 33.25, text and booleans; missing names stay visible, null becomes empty. Escape literal braces with `{{`/`}}`; templates never execute as code. JS/TS: `ha.templateText(text, values)`. Blocks A exports native HA/Jinja expressions.

**209 Node and 18 server tests passed**; DE/EN/FR catalog with 226 Blocks JS and 180 Blocks A. Existing projects and options are preserved. [Guide DE/EN/FR](docs/text-templates.md) · [Test report](TESTREPORT-0.1.147.md).

**Verified on .193, 2 December 2026:** Updated after full HA and app/options backups. Actual JS and Blocks JS runs confirm 33.25, on, false, null, repeated/missing placeholders and literal braces. Native gear opened with three inputs; names and values retained after save/reload. Native Blocks A output rendered successfully through HA/Jinja. All 73 previous projects and options preserved; own examples stopped, without autostart. No device actions or HA state writes. 209 Node and 18 server tests and GitHub checks including Docker build passed.

## New in 0.1.146

**Math** implements proposal 11: **Moving average** of the last N valid samples, **Counter difference** with selectable decrease handling, and **Energy from power · kWh** using actual elapsed time, the left or trapezoidal method and a gap limit. **Reset calculation series** starts a named series fresh. Calculations run when reached; use a trigger or timer for ongoing measurements.

For Blocks JS and JS/TS: `ha.movingAverage`, `ha.counterDelta`, `ha.energyFromPower`, `ha.resetCalculation`. Invalid samples return `null`; energy never bridges invalid values, long gaps or HA disconnects. Series exist only during the current project run, without persistence or automatic sensor creation. Existing projects and permissions are preserved; native Blocks A unchanged. **198 Node and 18 server tests passed**; DE/EN/FR catalog with 225 Blocks JS and 179 Blocks A. [Guide DE/EN/FR](docs/math-calculations.md) · [Test report](TESTREPORT-0.1.146.md).

**Verified on .193, 2 December 2026:** Updated after full HA and app/options backups. JS confirms average 10/15/20/30, all counter decrease modes, 1 kWh left and 1.5 kWh trapezoidal, invalid samples, reset and the actual runtime clock. Existing HA test readings 1.25/2.25 yield 1.75 without writes. Actual Blocks JS runtime verifies all four blocks and energy over one second; names, methods, sign mode and 12.125 s gap retained after reload. All 71 previous projects and options unchanged; two new examples stopped, without autostart. GitHub checks including Docker build passed.

## New in 0.1.145

**Loops → Process entities sequentially** implements proposal 10: 1–100 entities using HA multiselection, an action branch per entry, a pause between entries and an error branch with **stop / continue**. **Current list entity** provides its ID; **List error · text** supplies the error in the error branch. Connect the ID to **Actions → HA action with entity value**. Each step is awaited. Default: stop after the error branch; no automatic retries. Disconnection aborts the sequence.

For Blocks JS and JS/TS: `await ha.forEachEntity(ids, callback, options)` and `await ha.callEntityAction(action, id, data)`. READ/WRITE remain enforced. Blocks A retains native repeats. **180 Node and 18 server tests passed**; DE/EN/FR catalog with 221 Blocks JS and 179 Blocks A. [Guide DE/EN/FR](docs/entity-sequence.md) · [Test report](TESTREPORT-0.1.145.md).

**Verified on .193, 2 December 2026:** Updated after full HA and app/options backups. JS sets own sensors to 1.25/2.25 and verifies the pause, continuation and default stop. Blocks JS verifies HA multiselection, both error branches and subsequent completion; stop mode never reaches the second target. Selection, pause and mode retained after reload. All 69 previous projects and options unchanged; two new examples stopped, without autostart. No device action executed. GitHub checks including Docker build passed.

## New in 0.1.144

**Logic → Check entities** implements proposal 9: select multiple entities using HA search, enter state text such as `on`, `off` or `half`, and choose **all / at least one / none**. Returns true/false. Missing or unknown/unavailable entities make every mode return false. READ required for each target; no device actions or new permissions. For Blocks JS and as `ha.entitiesMatch(ids, state, mode)` in JS/TS. Blocks A retains its native state conditions.

166 Node and 18 server tests passed. DE/EN/FR catalog: 217 Blocks JS and 179 Blocks A. [Guide DE/EN/FR](docs/entity-state-group.md) · [Test report](TESTREPORT-0.1.144.md).

**Verified on .193, 2 December 2026:** Updated after full HA and separate app/options backups. Actual Blocks JS runtime with two own virtual sensors: all → false, at least one → true, none → false for on/off. JavaScript additionally verifies both on, both half and unknown. Multiselection and mode retained after reload. All 67 previous projects and options unchanged; two own examples stopped, without autostart. No device actions.

## New in 0.1.143

**Object → Read JSON path** implements proposal 8: read nested values such as `daten.solar.leistung` or `devices[0].value`, with a fallback for missing paths. Existing `0`, `false`, empty text and `null` are preserved. Own keys and nonnegative list indices only; no wildcards, function calls or code evaluation. JS/TS: `ha.jsonPath(data, 'devices[0].value', 0)`. For Blocks JS and JS/TS; Blocks A retains native object/Jinja blocks.

The in-app catalog now contains **216 Blocks JS and 179 Blocks A entries**, with more precise DE/EN/FR descriptions. The dedicated documentation **Block catalog** menu entry shows all 395 blocks by category with images and function descriptions: [Domain 1](https://opensource.ugso-software.de/en/projects/logic-studio/block-catalog) · [Domain 2](https://ugso-opensource.net/en/projects/logic-studio/block-catalog). Existing projects and permissions are preserved. [Guide DE/EN/FR](docs/json-path.md) · [Test report](TESTREPORT-0.1.143.md).

**Verified:** 158 Node and 18 server tests passed; GitHub checks including Docker build passed. Updated on .193 after HA and separate app/options backups on 2 December 2026: simulation and actual runtime return `[33.25,0.5,99,0,false,"",null]`. New block image/description present in the HA catalog. All 66 previous projects and app options unchanged; new example saved, stopped and without autostart. No HA entities read or changed.

## New in 0.1.142

The dedicated **Block catalog** entry beside the project list opens a reference for **215 Blocks JS and 179 Blocks A blocks**. Filter by category or search by name, function and block ID, switch editors and click current block images to enlarge them. Descriptions, value/statement type and gear hints appear below; import/compatibility blocks form a separate category. Fully available in DE/EN/FR.

Images use the shipped Blockly definitions with safe example data. The reference executes no actions and reads no HA entities. Opening it preserves the mounted editor, including unsaved drafts. **Locally verified:** 150 Node and 18 server tests; all 394 images loaded successfully in the browser. [Guide DE/EN/FR](docs/block-catalog.md) · [Test report](TESTREPORT-0.1.142.md).

**Verified on .193:** Updated from the published 0.1.142 ZIP on 1 December 2026 after HA and separate app/options backups. All 394 images also loaded through HA ingress; search, categories, DE/EN/FR and enlargement passed. An unsaved test draft survived opening/closing and was then discarded. All 66 saved projects and app options unchanged; app running. GitHub checks including Docker build passed.

## New in 0.1.141

Blocks JS and JS/TS: project-owned virtual data points with name, type, unit, initial value and persistence; Companion notifications with one to three response branches configured through a gear; read-only calendar queries with time range and title filter. Eight new blocks in System, Sendto and Date and time. Existing projects and permissions are preserved; Blocks A retains native HA features.

**Locally verified:** 141 Node tests and 18 server tests passed, including real QuickJS execution, restored decimal values, response correlation, gear reordering with connected actions and calendar filtering. [Guide DE/EN/FR](docs/project-services.md) · [Test report](TESTREPORT-0.1.141.md).

**Verified on .193:** After backup on 1 December 2026, the released package passed checks for data points 33.25, true and “halb”, restoring 33.25 after an app restart instead of initial 0.5, two calendar events and one title-filter match. Notification errors are handled and execution continues. No Companion service exists there; phone delivery/clicks were not live-tested. Settings and all saved projects are preserved. The new example remains stopped with autostart disabled.

Data points are app-managed HA states, not registered integration sensors. Values restore on the next project definition; back up app data. Notifications require a configured Companion service and WRITE/EVENT permissions. Calendar queries require READ. The block catalog is available since 0.1.142.

## New in 0.1.140

Blocks JS and JS/TS gain four additions:

- **Actions:** run an action and await the current HA target state. Separate action/feedback entity selectors; success and timeout/error branches, result value and no automatic retry.
- **Conversion:** on/off/unknown branches and an on/off/unknown status value. Unavailable entities are never coerced to true. Existing value/state blocks are unchanged.
- **Triggers:** hold a state for a duration; cross a numeric threshold with hysteresis. No startup pulse; invalid numbers never trigger. Hold times start on a transition and reset when interrupted.
- **Timeouts:** debounce runs the latest call after a quiet period; throttle runs the first with no trailing call. Names are project-local; pending filters can be cancelled. Outer following blocks do not wait for these callbacks.

Existing projects, options and permissions are preserved. No additional integration; Blocks A retains native HA functionality. UI durations use seconds, JS/TS milliseconds. Disconnects discard pending filters and hold times; no persistence across app restarts. An optimistic HA entity cannot independently confirm a physical device movement.

**Locally verified:** 121 Node tests and 17 server tests passed, including real QuickJS execution with isolated HA communication, permissions, timeout, reconnection, nested procedures and save/load in DE/EN/FR. [Guide DE/EN/FR and JS/TS example](docs/state-tools.md) · [Test report](TESTREPORT-0.1.140.md).

**Verified on .193:** Version 0.1.140 passed controlled tests after backup on 1 December 2026: action confirmation, timeout, error without stopping the project, on/off/unknown, stable state, hysteresis and debounce/throttle/cancel. Only virtual test entities were used; their states and attributes were restored afterwards. App options are unchanged and all 64 existing projects preserved. New examples remain stopped with autostart disabled.

## New in 0.1.139

**Trigger → When project starts** runs its contents once per Blocks JS project start: read current entity states, check them with If/Else and set sensor values. Actions run from top to bottom and await write confirmation. Normal change triggers handle subsequent changes. Reloading the editor, state changes and reconnections do not repeat initialization. Stop and Play runs it once again, as does saved app autostart.

**Blocks A:** Put the block in the native automation's trigger input and actions in its normal action input. It exports `homeassistant` / `start`, firing when HA starts. Blocks A has no independent Studio Play runtime. App restarts, opening the editor and automation reloads do not fire it. Save and enable the automation in HA. Existing projects and permissions are preserved. [Test report](TESTREPORT-0.1.139.md).

### Practical test and entity values · 1 December 2026

The user successfully tested **When project starts** in the “teich fake” project: the current switch value is evaluated at startup and the associated sensors receive the intended values. In the shown setup, the pump check sets `150` for true and `0` for false; the lamp check sets `16` or `0`, respectively. The user confirmed that it works correctly. This is a user-reported practical test, not an additional automated test.

Home Assistant reports switch states as `on` and `off`. The Blocks JS blocks expose them differently:

| Block | Switch on | Switch off | Matching comparison |
| --- | --- | --- | --- |
| **Value of entity** | `true` | `false` | true / false |
| **State of entity** | `"on"` | `"off"` | text on / off |

Logic Studio performs the conversion; the entity itself is unchanged. “Convert to boolean” is unnecessary for this switch value but may remain. Do not compare a boolean value with the text `on` or `off`. This mapping applies to these switch states, not to all sensor values.

Place initialization checks and actions inside **When project starts**. After editing, **Save → Stop → Play**. **Run when the app starts** enables saved app autostart. Use a separate change trigger for later switch changes. Debug inside a branch runs only when its condition matches; debug after the complete If/Else block reads after the confirmed sensor write.

**Controlled test on .193:** On 1 December 2026, after backup, version 0.1.139 passed checks for initialization once, sensor value `33.25` before debug, later value changes without reinitialization, editor reload, Stop/Play and app restart with saved autostart. Afterwards the test sensor and its attributes were restored, the example stopped and its autostart disabled. Existing projects and app options were preserved. 94 Node tests and 17 server tests passed. Blocks A: YAML output checked; no actual HA startup for this test.

## New in 0.1.138

**Blocks JS** now also offers **Run when the app starts**. Enable it once in the desired project and **Save**: after an app restart or update, the saved Blockly workspace is regenerated without an open browser and started with the existing runtime permissions. Play alone does not enable autostart. Existing projects without the option remain disabled; function-plan, JS and TS autostart is preserved. Invalid blocks produce a visible startup error. 88 Node tests and 17 server tests passed, including persisted autostart, a new server instance and the error case. No HA update for this version. [Test report](TESTREPORT-0.1.138.md).

## New in 0.1.137

Blocks A and Blocks JS show a fine dotted grid. The mouse wheel pans the workspace; Shift + wheel pans horizontally. Ctrl + wheel zooms; zoom buttons and pinch zoom are also available. Free positioning remains possible without forced snapping. Saved block positions, projects and permissions are preserved. 87 Node tests and 14 server tests passed; both editor grids, wheel panning and zoom were checked locally in Chrome. No live HA test of 0.1.137; .193 was tested with 0.1.136. [Test report](TESTREPORT-0.1.137.md).

## New in 0.1.136

Both JS sensor blocks wait for HA write confirmation before subsequent read/debug blocks run. Normal HA outputs wait for request acceptance. Timers and explicitly asynchronous callback blocks remain separate continuations. In handwritten JS/TS, use `await ha.setSensorState(...)` or `await ha.callAction(...)` for ordered execution. HA acceptance does not confirm a physical device movement.

**Trigger → When entity value changes** selects one entity and its **State** or an **Attribute**. Edit the default on/off branches. Use the gear editor to add **another state** and an optional **else** branch. Choose **Text** (such as `half`) or **Number** (such as `50` for `current_position`) for each branch. A change runs the matching branch; duplicate values are rejected before starting. Initial startup does not itself trigger a branch.

The comparison dropdown now includes on/off strings beside true/false booleans. Field edits commit on leaving without Enter. A warning marks running code that needs **Save → Restart runtime**. **Clear log** removes this project's messages without stopping the process; new messages are retained.

**Verified:** 85 Node tests and 14 server tests passed (99 total), with 289 registered blocks and 52 direct entity fields checked. A live test on 28 November 2026, after a full backup, additionally confirmed the published 0.1.136 package on Home Assistant 2026.11.3 (.193, port 80): `on → 1.5`, `off → 0`, each immediately followed by the correct debug value. The number field accepted `33.25` without Enter and retained it after reloading. The previous-runtime-code warning and clearing the log while the script kept running worked. Attribute branches for number `50`, text `halb` and the fallback were confirmed. Test values and attributes were restored; existing projects, options and permissions were preserved. Both new examples remain saved and stopped. [Test report](TESTREPORT-0.1.136.md) · [Guide DE/EN/FR](docs/state-branches.md) · [ioBroker source comparison](docs/iobroker-review-2026-11-28.md).

## New in 0.1.135

**“If entities … changed”** now has an HA-style multi-entity selector: search by name or ID, select or deselect entities, then **Apply**. Existing comma/whitespace-separated lists remain readable and retain their saved IDs.

Single-entity, multiple-entity and attribute change triggers use compact vertical rows inspired by ioBroker. Long captions are shortened only visually. Field names, conditions, connections and saved mappings are retained. The ioBroker acknowledgement filter is not offered because HA state events do not implement the ioBroker ack model.

**Verified:** 285 registered blocks and all 51 direct entity fields in Blocks A/JS; 68 Node tests and 12 server tests passed. Selection, searching, deselection, applying, cancelling, save/load and trigger layout were checked locally in DE/EN/FR. No HA installation or live test for 0.1.135. [Test report](TESTREPORT-0.1.135.md).

For automatic reactions, put the logic and debug output inside the change trigger, save and start **Play**. Standalone blocks run once at startup. Selecting entities grants no runtime permissions; existing READ/WRITE options are unchanged.

## New in 0.1.134

**System** in Blocks A and Blocks JS now also includes **Set sensor state · Decimal number**. A direct number field beside the sensor selector defaults to `0.5`. Enter values such as `33.25` using a decimal point. Fractions are retained through saving and reopening.

The existing value-input block remains available. Both variants use the same WRITE permission and retain sensor attributes. Blocks A requires the running Studio app. [Test report 0.1.134](TESTREPORT-0.1.134.md).

**Verified:** 60 Node tests and 12 server tests passed. After backup on Home Assistant 2026.11.3, Blocks JS wrote exactly `0.5` and `33.25` W. Blocks A generated both values as YAML numbers; its event data was executed through the Studio bridge and the HA states were confirmed. Both number fields retained `33.25` after saving and reloading. Sensor attributes, projects and user permissions were preserved; the original sensor value was restored. Both saved examples remain stopped. No startup automation was enabled.

## New in 0.1.133

**Set sensor state** is available under **System** in both Blocks A and Blocks JS. Select an existing `sensor.*` and connect a number, text or calculation block. Unit, device class and other attributes are retained. The sensor requires WRITE permission in the app configuration. Its owning integration may overwrite the value. This sets a Home Assistant state; it does not control a device or create a persistent sensor.

Blocks JS uses `ha.setSensorState("sensor.example", 42)`. Blocks A exports the native event `logic_studio_set_sensor_state` with `entity_id` and `state`. The running Studio app receives this event and checks the same WRITE permission. No general EVENT permission is required for this internal input. Without the running app, the event is not processed. Bridge errors appear in the app log. Firing an event does not itself confirm that the write succeeded. YAML previews and JS test runs do not perform live writes.

**New function plan** now always opens the name and folder dialog. Each new plan starts empty and is saved independently. Existing plans and their folder assignments remain intact. Stopped plans can be deleted like other projects.

**Verified:** 50 Node tests and 12 server tests, plus a live test on Home Assistant 2026.11.3 after backup. Blocks JS wrote 40 + 2 as 42 W. The event data generated by Blocks A set 43 W. Attributes were preserved. After revoking WRITE permission, a subsequent write was rejected. Two new function plans remained separate after reloading.

[Usage notes DE/EN/FR](docs/sensor-state.md) · [Test report](TESTREPORT-0.1.133.md)

## Installation and updates

1. Open **Settings → Apps → App store → ⋮ → Repositories** in Home Assistant and add `https://github.com/rockbaer2007/ugso-ha-mqtt-addons`.
2. Select **HA Logic Studio Pro**, install it and start it. Supported architectures: `amd64` and `aarch64`.
3. Open the app's web interface and choose **New project** and an editor.

For an existing installation, create a backup, check for app updates and update HA Logic Studio Pro. Projects, settings and existing permission lists are preserved.

## Editors

| Editor | Purpose |
| --- | --- |
| Function plan | Connect logic blocks, simulate signals, timers and counters, and run plans on the HA server. |
| Rules | Build trigger, condition, THEN and ELSE sequences and export HA YAML. |
| Blocks A | Build native Home Assistant automations visually and export YAML. |
| Blocks JS | Build JavaScript logic with blocks, simulate it and run it on the HA server. |
| JavaScript | Edit scripts with completion and HA API signatures. |
| TypeScript | Write typed scripts with diagnostics at the relevant source line. |
| HA YAML | Edit, check and export automations and scripts with a visual preview. |

## Entity selection

All seven editors and ioBroker import mappings use searchable HA-style entity selection. Search by name or ID, and by area or device name when available. Results show an icon, name, area/device, ID and state. Keyboard navigation and additional result pages are supported. Saved IDs remain visible when an entity is unavailable. Attribute selection, output modes, multiple selections and manual IDs remain supported.

Selecting an entity does not grant runtime permissions.

## Runtime permissions

Under **App → Configuration**, four independent switches are available:

| Switch | List used when the switch is off |
| --- | --- |
| READ: `runtime_read_all` | `runtime_read_entities` |
| WRITE: `runtime_write_all` | `runtime_write_entities` |
| EVENT: `runtime_events_all` | `runtime_events` |
| TOPICS: `runtime_mqtt_all` | `runtime_mqtt_topics` |

All switches default to off. Enabling one ignores only its corresponding list; saved entries remain intact and apply again when disabled. HA's standard form keeps these lists editable. The switches are labeled and described in DE/EN/FR.

READ grants reading, WRITE grants supported output operations, EVENT grants supported event types, and TOPICS grants publishing to concrete MQTT topics. They do not enable each other. Identifier, action and format validation still applies. MQTT wildcards `+` and `#` remain unsupported for publishing, and script-generated events remain restricted to `logic_studio_*`.

Save configuration changes and restart the affected project, or restart the app when required by Home Assistant.

## Simulation and live execution

**Test run** uses simulated states and events. **Play** starts a saved function plan, Blocks JS, JavaScript or TypeScript project on the HA server with the configured permissions. YAML exported from Rules, Blocks A and HA YAML can be installed in Home Assistant after review.

## ioBroker imports

Blockly XML can be imported from the expert tools. The import review lists entity mappings and required changes. Unsupported blocks remain visible and prevent execution until replaced. Computed `state_exists_var` IDs are checked against their mapped HA entities. Imported `control_instance` retains the adapter and action but requires migration to the appropriate HA operation; it does not restart an ioBroker adapter.

## Documentation

- [Deutsch](https://opensource.ugso-software.de/projects/logic-studio/user-guide)
- [English](https://opensource.ugso-software.de/en/projects/logic-studio/user-guide)
- [Français](https://opensource.ugso-software.de/fr/projects/logic-studio/user-guide)
- [Changelog](CHANGELOG.md)
- [Roadmap](ROADMAP.md)
