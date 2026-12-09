# Festtags-Card-Editor 0.1.14

## Save verification after an update

The app copies new integration files at startup; HA loads them only after an
**HA restart**. An older loaded integration can discard timed actions despite a
successful save response, leaving the card empty. Version **0.1.14** detects this
missing support, blocks that save and shows a restart hint while retaining the
draft. After saving, the editor reads the actions back from HA and compares them
before confirming success. Lost actions or a failed readback keep the draft and
unsaved status. Compatible integrations from 0.1.13 remain supported. Verified
with 54 Python tests, 23 JavaScript tests and isolated old/new-integration browser checks.

## Daily timed actions: controls 6–9

Controls 1–5 retain their schedules, entity IDs and pause settings. Controls 6–9
each add two independent actions: entity, time and **On** (`turn_on`) or **Off**
(`turn_off`). Empty entities remain unused. Each action needs only one time and
runs daily, independently of the season. Both the web editor and HA integration
options expose them; the card shows their next execution and a pause switch.

For [HAIR](https://github.com/DAB-LABS/HAIR), select `switch.kerzen_aus`, **22:00**
and **On** if its `turn_on` service sends the learned off code. Leave the first
slot empty if unused. Map discrete codes, not a power-toggle code. The service
is called each day even if the virtual entity already has the desired state.
The scheduler never resets the target by sending an extra opposite command.

An execution claim is saved before sending to prevent duplicate attempts on
reload/restart or during the repeated DST hour. Missing spring-clock times move
to the first valid minute. Missed times are not caught up; failures or uncertain
interruptions are not retried automatically. Errors appear on the card. Sending
a command does not confirm that the IR device received it.

Back up HA, update the app, update its integration from the app, restart HA and
register the card resource again. Existing images, schedules and IDs remain.
Local tests cover all eight actions, preservation, restart deduplication, pause,
failures and DST. No physical IR test was performed for this version.

[Deutsch](../README.md) · [Français](README.fr.md)

**Chrome test confirmed on November 25, 2026:** Card 0.1.12 displayed a loaded
GIF and 30 moving snowflakes together. Chrome had still loaded resource 0.1.8;
**Register card resource** followed by a full dashboard reload resolved the stale
reference. With reduced motion active, also save **Animate snowfall anyway**.
[DE/EN/FR test record](TEST-197.md) · [Online guide](https://opensource.ugso-software.de/en/projects/festtags-card-editor/).

Home Assistant app, local scheduling integration and dashboard card. No cloud
or user-supplied credentials. Set up a region first, then a country: 47 countries
and a custom option. Choose western, Julian or both Christmas traditions.
Country presets suggest religious observances and customs, not a complete
statutory public-holiday calendar. Regional and family traditions can differ.

## Optional backgrounds and decoration

The editor offers Off, Image/GIF, Snowfall and Image with snowfall. Upload your
own files to `/local/weihnachtssteuerung/background`, corresponding to
`/config/www/weihnachtssteuerung/background` beside `bilder`. For a custom image
folder its sibling `background` is suggested. Created on first upload; no art is bundled.

Read the folder and choose a background file. Optionally enable a separate GIF
decoration. Both dropdowns keep showing all loaded files after selection.
**No file** clears a mapping without deleting a file.
Both have transparency (0% visible, 100% invisible), size and X/Y
position controls. Background size: 50–200%; decoration width: 5–100% of the card.
Position 0/0 is top left; 100/100 is bottom right. Backgrounds fill/crop while
decoration preserves its aspect ratio. Adjustable darkening improves readability.
Text and buttons remain above the effects, which do not intercept clicks.

Snowfall uses 6–40 CSS particles, default 12, pauses offscreen or in hidden tabs,
and becomes static with reduced motion. GIF bytes are preserved and their image
nodes are reused across normal HA state updates. Effects default to off and
remain separate from the existing observance-picture mappings.

With reduced motion enabled in the browser/system, snow is normally static.
**Animate snowfall anyway** explicitly overrides that preference for this card
only. It defaults to off, requires a snowfall mode and does not change global
browser preferences. Offscreen/hidden-page pausing remains active.

**Snowflake diameter (px)** sets the actual circular particle diameter from
1 to 20 CSS pixels, default 4 px, rather than a font size. Particle count and
darkening are independent of this setting.


## Controls

First Christmas Day (December 25) and Second Christmas Day (December 26) are
named explicitly. Saint Stephen's Day, Sinterklaas, Pakjesavond, Three Kings
and Epiphany each have separate entries. Different names may share a date;
each can be selected and assigned a picture independently. Existing IDs,
schedules and picture mappings stay intact; new entries start without pictures.

Open the **Entity** field and type under **Search**. Results show an icon, name,
area/device (when available) and entity ID. Matching includes these names and
is case-insensitive. The current target is marked; × clears it. Escape closes
the popup and arrow keys move focus. Select a result and save. Searching alone
preserves the selected target; clearing the search shows all available targets.

Enable **Show status icon** per control and save. The card shows a yellow
`mdi:lightbulb` for the actual on state and grey `mdi:lightbulb-outline` for off.
Unknown, unavailable or missing targets show a warning icon. It follows the
target even while scheduling is paused. Icons are display-only and do not switch
anything. This option defaults to off for existing and new controls.

Save errors appear in the top toolbar and retain the current draft. Do not
reload after a failed save; check the message first. Stale CSRF credentials
after an app restart are refreshed once after a new administrator check.

Configure up to five independent light, switch or input_boolean entities through
the integration options. Each gets its own on/off times and one of two modes:

- Daily within a date range, defaulting to first Advent Sunday through January
  10 inclusive. Override the range independently per entity if desired.
- Selected observances only, independent of the daily-mode date range.

Custom dates use `DD.MM.`. Advent and Thanksgiving are recalculated every year.
The year rollover requires no manual maintenance. February 29 is not supported
as a custom annual boundary. Equal on/off times and nonzero seconds are rejected.
An earlier off time means the next morning; the final eligible day's overnight
window is allowed to finish. HA's configured timezone applies. Nonexistent DST
times advance to the first valid minute; a repeated hour uses the first on and
last off instant to avoid oscillation.

The integration exposes current observance names (including simultaneous events),
next observance, its date, next switching time, season-active status and five
persistent enable/pause switches. Pause leaves the target untouched; enabling
reconciles it with the current schedule. Restart, configuration updates and
target recovery also reconcile the desired state. Ordinary minute ticks only
call services when the desired state changes. Unavailable targets are retried
after recovery. The integration's own control switches cannot be targets.

## Install

Install **Festtags-Card-Editor** from the shared **UGSo HA Apps** repository after
creating a full HA backup. Start the app. It installs only its own integration
and frontend files; updates back up existing own files into `/data/backups`.
Restart HA after the first installation or an update, then open the app UI.
On a fresh system, choose **Set up integration** once. Existing entries are not
changed; the initial safe configuration has no controlled entities. Then select
your preferred region and country in the editor.
The schedules continue inside HA Core even when the editor app is stopped.

The compact editor provides region/country selection, season rules and five
independent controls, only one expanded at a time. Save explicitly; unsaved
changes are indicated. Register/update only this card's resource using the
app's **Register card resource** button. Unrelated resources remain intact.

The editor is available only through Ingress to active HA administrators.
The actual user is checked; writes require a CSRF nonce. Supervisor credentials
stay on the server. There is no general-purpose HA API proxy.

### Own pictures

No pictures are bundled. Select a local `/local/` folder, upload your own PNG,
JPG, WebP or GIF files, then assign **region / country / observance / filename**.
Different countries may use different pictures for the same observance.
Enable pictures explicitly and save. Existing filenames are never overwritten;
duplicate uploads get a numeric suffix. Unassigning never deletes the image file.
Users must have the necessary rights to use their pictures.

Uploads are content-checked and limited to 5 MiB and 16 MP. GIF bytes are kept
unchanged. SVG files already placed in the directory can be assigned, but SVG
uploads are not accepted. Unrelated HA updates do not recreate image nodes.
Simultaneous observances can display separate images. Without a matching
observance picture, an assigned picture for the current Advent week may appear.
Missing pictures leave the text display intact.

### Optional manual installation without the app

Back up HA first. Copy `custom_components/weihnachtssteuerung` to
`/config/custom_components/weihnachtssteuerung` and the JS card from `www` to
`/config/www/weihnachtssteuerung/weihnachtssteuerung-card.js`. Restart HA. Add
**Weihnachtssteuerung** under Settings / Devices & services and use Configure
for the season and five channels. Empty entity slots remain unused.

Add a dashboard JavaScript module resource:
`/local/weihnachtssteuerung/weihnachtssteuerung-card.js?v=0.1.12`.

```yaml
type: custom:weihnachtssteuerung-card
title: Christmas control
```

The card auto-detects its observance sensor. Choose it explicitly in the visual
editor when multiple instances are installed. The compact card shows the
country, observances, season, entity states, individual schedules and next
switching times, with enable/pause buttons. UI and forms support German/English.

Other automations controlling the same target may conflict. HA cannot perform
switching while offline; startup applies the currently scheduled state. Review
selected observances after changing country/tradition.

## Local development

`python -m unittest discover -s tests -v` runs the pure calendar tests and isolated
runtime tests. `node --check www/weihnachtssteuerung-card.js` checks JavaScript
syntax. `python tools/build.py` generates complete form translations and the
installable ZIPs. The app is distributed through the shared UGSo HA Apps
repository. No user pictures, backups, credentials or test settings are bundled.
