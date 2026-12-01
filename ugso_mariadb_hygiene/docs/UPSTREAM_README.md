# RS DB Hygiene Manager – historical upstream documentation

Original SQLite documentation retained for reference and attribution. These installation links and screenshots describe the upstream project, not the UGSo MariaDB test build. See [current UGSo instructions](../README.md).

[![Marketplace](https://img.shields.io/badge/Marketplace-Default-41BDF5.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Raketenschnecke&repository=rs-db-hygiene-manager&category=integration)
[![Release](https://img.shields.io/github/v/release/Raketenschnecke/rs-db-hygiene-manager)](https://github.com/Raketenschnecke/rs-db-hygiene-manager/releases/latest)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-%E2%89%A5%202026.10.0-18BCF2.svg)](https://www.home-assistant.io/)
[![Validate](https://img.shields.io/github/actions/workflow/status/Raketenschnecke/rs-db-hygiene-manager/validate.yml?branch=main&label=validate)](https://github.com/Raketenschnecke/rs-db-hygiene-manager/actions/workflows/validate.yml)
[![hassfest](https://img.shields.io/github/actions/workflow/status/Raketenschnecke/rs-db-hygiene-manager/hassfest.yml?branch=main&label=hassfest)](https://github.com/Raketenschnecke/rs-db-hygiene-manager/actions/workflows/hassfest.yml)
[![License](https://img.shields.io/github/license/Raketenschnecke/rs-db-hygiene-manager)](LICENSE)

Retention times per entity for the Home Assistant recorder database.

The repository consists of two parts that share one version number:

- **App** `rs_db_hygiene/`: web interface (Ingress) with analysis, rules, dry run and deletion run.
- **Integration** `custom_components/rs_db_hygiene/`: device “RS DB Hygiene” with sensors, buttons and services. It deletes statistics and events through the recorder queue.

> **Important – two installations needed:** the **Marketplace** (Settings → Marketplace, built into Home Assistant since 2026.11; formerly HACS) can only install the **integration**. The **app** (the actual web interface and analysis) is not available through the Marketplace; it is installed separately through the Home Assistant **App Store** (add-on store) by adding this repository there. The integration alone does nothing useful: it needs the running app. See [Installation](#installation).

Requirements: Home Assistant OS or Supervised 2026.10 or later (the app needs the Supervisor, so Home Assistant Container and Core installations cannot run it), recorder with SQLite, 64-bit system (`amd64` or `aarch64`, for example a Raspberry Pi 4/5 with 64-bit Home Assistant OS, Home Assistant Green/Yellow or an Apple Silicon Mac running Home Assistant OS in a VM). See [Hardware](#hardware) for small devices.

Note: the app's user interface is currently in German.

## Screenshots

Click an image to open it in full size. The version shown is noted under each image.

<table>
  <tr>
    <td width="50%" align="center"><a href="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/01-cockpit.png"><img src="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/01-cockpit.png" alt="Cockpit with tiles and data volume by integration, device and entity"></a><br><sub>Cockpit: stock, immediate deletion and forecast per table; data volume by integration, device and entity (0.7.0)</sub></td>
    <td width="50%" align="center"><a href="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/02-recommendations.png"><img src="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/02-recommendations.png" alt="Recommendations with suggested rules"></a><br><sub>Recommendations with suggested rules (0.5.5)</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/03-events.png"><img src="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/03-events.png" alt="Events tab with retention times and breakdown per event type"></a><br><sub>Events tab: retention times, growth and breakdown per event type (0.7.0)</sub></td>
    <td width="50%" align="center"><a href="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/04-rules-check.png"><img src="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/04-rules-check.png" alt="Rules tab with rule-set check, retention times, hits and recommendations"></a><br><sub>Rules with rule-set check (“Regelwerk-Check”), retention times, hits and recommendations (0.7.0)</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/05-forecast-per-rule.png"><img src="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/05-forecast-per-rule.png" alt="Forecast per rule"></a><br><sub>Forecast per rule (0.5.5)</sub></td>
    <td width="50%" align="center"><a href="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/06-growth-forecast.png"><img src="https://raw.githubusercontent.com/Raketenschnecke/rs-db-hygiene-manager/main/docs/screenshots/06-growth-forecast.png" alt="Growth forecast of the database (2 years); marked: period since the RS DB Hygiene Manager has been active (10 Oct 2026)"></a><br><sub>Growth forecast (2 years, 0.7.0). Marked: since 10 Oct 2026 the Hygiene Manager has been deleting – from about 22 GB to 4 GB</sub></td>
  </tr>
</table>

## Installation

Both parts are installed in different places. Install the app first, then the integration.

| Part | Installed via | Purpose |
|---|---|---|
| **App** “RS DB Hygiene Manager” | Home Assistant **App Store** (add the repository URL below) – **not** the Marketplace | Web interface, analysis, rules, deletion run |
| **Integration** “RS DB Hygiene” | **Marketplace** (formerly HACS) | Device with sensors, buttons and services for automations |

1. **App (via the App Store, not the Marketplace):** Settings → Apps → App Store → ⋮ → Repositories → add `https://github.com/Raketenschnecke/rs-db-hygiene-manager`. Then install and start the app “RS DB Hygiene Manager”.

   Or use this button:

   [![Add the app repository to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FRaketenschnecke%2Frs-db-hygiene-manager)

2. **Integration (via the Marketplace):** open Settings → Marketplace, search for “RS DB Hygiene Manager” and download it. The Marketplace installs only the integration, not the app. Restart Home Assistant after the download. As soon as the app is running, it announces itself via discovery; confirm the integration under Settings → Devices & services. On Home Assistant 2026.10 (before the Marketplace) the same works through HACS.

   Or use this button:

   [![Open the repository in the Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Raketenschnecke&repository=rs-db-hygiene-manager&category=integration)


## Quick start

**Manual mode:**
Let the Hygiene Manager analyse the Home Assistant database → review the results in the tabs “Entitäten” (entities) and “Events” and derive deletion rules (or adopt suggestions from the tab “Empfehlungen”, recommendations) → assess the forecast deletion results in the tab “Prognose” (forecast, sub-tab “Tabelle”) → start the manual deletion run in the tab “Löschen” (delete) → done.

**Automatic mode:**
Create an automation in HA that starts a deletion run through the RS DB Hygiene integration (action `rs_db_hygiene.loeschlauf_starten`) → done.

Data is only deleted if “Löschen freigegeben” (deletion enabled, the main switch) is switched on in the app configuration; for control by an automation, “Automatik freigegeben” (automation enabled) must be switched on as well.

## Recommended setup

The idea: Home Assistant keeps everything for a long time by default, and the Hygiene Manager shortens specifically what you don't need for that long. This takes three steps.

### 1. Recorder in `configuration.yaml`

```yaml
recorder:
  purge_keep_days: 3650   # example and recommendation: 10 years as the upper limit for everything without its own rule (up to 7300 possible)
  auto_purge: false       # HA's nightly purge off – data is only deleted according to your rules
  auto_repack: false      # HA's monthly repack off – handled by the "Repack" automation
```

- **`purge_keep_days`** is the longest retention time; 3650 days (10 years) is an example and our recommended starting value. Everything without its own rule (“global”) stays in the database this long. Rules can only shorten it; a rule with a longer time is capped at this value.
- **`auto_purge: false`** switches off HA's own purge at 04:12. The database is then managed solely by the Hygiene Manager and its deletion run.
- **`auto_repack: false`** switches off HA's own repack on the 2nd Sunday of the month (it only runs together with `auto_purge` anyway). The repack is done by the “Repack” automation on the same schedule.
- Important: only switch off `auto_repack` once the “Repack” automation is in place, otherwise the file never shrinks after deletion runs. After the change, check the configuration and restart HA.

### 2. Automation “Deletion run”

Starts a deletion run in the RS DB Hygiene Manager every night (and thus merely automates “pressing the delete button” by hand).

```yaml
alias: RS DB Hygiene – Deletion run
mode: single
triggers:
  - trigger: time
    at: "03:00:00"
conditions:
  - condition: state
    entity_id: sensor.rs_db_hygiene_status
    state: bereit
actions:
  - action: rs_db_hygiene.loeschlauf_starten
  - wait_for_trigger:
      - trigger: event
        event_type: rs_db_hygiene_lauf_beendet
    timeout: "03:00:00"
    continue_on_timeout: true
  - action: persistent_notification.create
    data:
      title: RS DB Hygiene
      message: >-
        {% if wait.trigger %}Deletion run {{ wait.trigger.event.data.status }}:
        {{ wait.trigger.event.data.geloescht }} rows in {{ wait.trigger.event.data.dauer_s }} s.
        {% else %}Deletion run not finished after 3 h.{% endif %}
```

The notification at the end is optional. The event `rs_db_hygiene_lauf_beendet` also provides `attributzeilen` (attribute rows), `umfang` (scope) and `fehler` (error). The state `bereit` of `sensor.rs_db_hygiene_status` is shown as “ready” in the UI; in automations the internal value `bereit` is used.

### 3. Automation “Repack”

**Why a repack?** SQLite does not return space freed by deletion to the file system. Deleted rows leave free pages in the file, which new data gradually fills again. The file `home-assistant_v2.db` therefore stays as large after a deletion run as before, even if millions of rows are gone. Only a repack (SQLite `VACUUM`) rewrites the database without gaps; afterwards the file is smaller.

This is useful or necessary above all:

- **after large deletion runs**, e.g. the first run with new rules that removes years of data. Without a repack, the space on the storage stays occupied;
- **for backups:** HA backs up the database file including its free pages. A smaller file makes every backup smaller and faster;
- **against fragmentation:** after many delete and write operations the data is scattered across the file. A repack reorders it, and queries for history and statistics often become faster again.

If, on the other hand, the database stays roughly the same size because about as much is deleted each day as is newly written, a repack achieves little. Once a month is then entirely sufficient.

```yaml
alias: RS DB Hygiene – Repack
mode: single
triggers:
  - trigger: time
    at: "05:00:00"
conditions:
  # once a month: 2nd Sunday (like HA's own auto_repack)
  - condition: template
    value_template: "{{ now().weekday() == 6 and 8 <= now().day <= 14 }}"
actions:
  # if a deletion run is still active, wait for it to finish first
  - wait_template: "{{ not is_state('sensor.rs_db_hygiene_status', 'loeschlauf') }}"
    timeout: "03:00:00"
  - action: recorder.purge
    data:
      repack: true
```

- HA has no service just for the repack; it runs through `recorder.purge` with `repack: true`. Without `keep_days`, the service only deletes what is older than `purge_keep_days`, i.e. nothing your setting does not already allow.
- A repack locks the recorder for a few minutes, with large databases also longer. The recorder buffers new values during this time and writes them afterwards.
- It temporarily needs free space the size of the database. Do not run it at the same time as a backup.

## Status report (weekly mail)

From version 0.6.2 the app can summarise how well your rules still work while entities change: a traffic light (green/yellow/red) with reasons, coverage (entities with their own rule, new entities without one), drift (dead rule patterns, suspected renames, write-rate jumps), effect (database size, growth versus forecast, deleted rows), runs and recommendations. The app computes it after every analysis and never sends anything to the network. Home Assistant sends the mail itself through the [SMTP integration](https://www.home-assistant.io/integrations/smtp/) (action `smtp.send_message`).

- Integration action `rs_db_hygiene.bericht_erstellen` returns the report as response data (`zeitraum_tage`, `top_n`, `details`; `stichtag_setzen` has no effect since 0.7.0).
- From 0.7.0 the response also contains the finished mail in `mail.betreff`, `mail.text` and `mail.html` (German). The automation only sends it, e.g. `smtp.send_message` with `title: "{{ b.mail.betreff }}"`, `message: "{{ b.mail.text }}"`, `html: "{{ b.mail.html }}"`. The report is never stored in sensor attributes.
- Comparison ("new since …"): after every analysis the app stores a daily snapshot in its data folder (last 14 days): active entities, registry, active rule IDs and (from 0.7.0) the report figures. A report compares against the snapshot from `zeitraum_tage` days ago, or the oldest one if the history is shorter, and shows a short summary plus a table "then – now – change" (block `vergleich`). Beta and release app each keep their own history.
- Sensors for alarms: `sensor.rs_db_hygiene_tote_muster`, `sensor.rs_db_hygiene_regelcheck_rot`, `sensor.rs_db_hygiene_neu_ohne_regel`, `sensor.rs_db_hygiene_ampel`.
- A complete example (nightly run, Sunday mail after the repack, alarm in one automation) is in [`docs/automation_statusmail.yaml`](docs/automation_statusmail.yaml). Thresholds are optional app options `bericht_*`.
- Privacy: the content of the mail reaches your mail provider. The default `details: zahlen` contains numbers and rule names only, no entity IDs or rule patterns.

## Updates

- **App:** appears as an update in the App Store or under Settings → Updates.
- **Integration:** appears in the Marketplace or under Settings → Updates; restart Home Assistant afterwards.
- Changes are listed in [`rs_db_hygiene/CHANGELOG.md`](rs_db_hygiene/CHANGELOG.md) (German).

## Notes

- Deletion runs are only possible with the main switch enabled in the app configuration. Without it, the app deletes nothing.
- The value `purge_keep_days` in `configuration.yaml` determines the maximum retention time of states and 5-minute values in the database. If you switch off `auto_purge`, the manager or an automation takes over managing HA's SQLite data.

## Hardware

The app runs on `amd64` and `aarch64` (64-bit ARM). 32-bit systems (`armv7`, `armhf`, `i386`) are not supported, as Home Assistant itself no longer supports them. The `aarch64` build is tested automatically on GitHub (build, start, web interface), but not on real devices such as a Raspberry Pi.

Whether a small device is up to the job is your decision. Points to consider:

- Analysis, deletion runs and the repack read and write large parts of the recorder database. On a Raspberry Pi with an SD card and 1–4 GB RAM this can take much longer than on an x86 machine and slow down Home Assistant while it runs.
- A repack (`recorder.purge` with `repack: true`) needs free disk space of about the size of the database.
- With a large database, start with smaller limits per run (`loeschen_max_zeilen`, `loeschen_max_zeilen_b`, `loeschen_max_zeilen_attr`) and schedule runs at night.

## License

MIT, see [LICENSE](LICENSE).
