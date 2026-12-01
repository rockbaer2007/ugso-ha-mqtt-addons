# UGSo MariaDB Hygiene Manager

**The fundamental design and original development belong to Andreas Felsch
(Raketenschnecke), author of [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager).
UGSo has extended and adapted that work; this is a fork, not an independently developed replacement.**

MariaDB support and a multilingual UGSo interface for the Home Assistant Recorder.
Fork of [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager)
by Andreas Felsch (Raketenschnecke). His excellent groundwork provides the cockpit,
charts, rule engine and detailed database views that this fork preserves. The
original [MIT license and copyright](LICENSE) are retained.

[Deutsch](README.de.md) · [Français](docs/fr/README.md)

## Version 0.1.15 — automatic main-analysis continuation

The paged MariaDB main analysis now continues automatically after an interruptible
30-second rest every three minutes. The same job stays active; no extra click is
needed. Five-second SQL limits, small pages and inter-query pauses remain active.
SQL errors and deliberate cancellation are never automatically retried.

A final deadline check no longer misreports a successfully published result as
stopped. The separate heavy attribute analysis receives its own three-minute
budget and still requires explicit permission. If it stops, the interface clearly
distinguishes the completed main analysis from the stopped attribute phase.
SQLite is unchanged. The update preserves settings, rules and Recorder data.

Verified on .197 on 1 December 2026: one main-analysis start completed in 46:54
minutes with automatic rests, without manual continuation or a false stop message.
Results survived an App restart; all original options were restored and nothing
was deleted. All 124 Python and 19 UI tests passed locally.
[Test evidence and limitations](docs/RELEASE_0.1.15.md).

### Previous version 0.1.14 — bounded main analysis

MariaDB main analysis now reads primary-key pages of at most 5,000 rows for states,
both statistics tables and events instead of grouping entire tables in one query.
The App saves each page and its aggregates together in its own local checkpoint.
After cancellation or the three-minute budget, **Analyse starten / Start analysis**
resumes the incomplete scan; there is no automatic immediate retry. A timed-out
page is not counted and the next explicit run uses a smaller page.

The five-second SQL limit and pauses remain active. Only a completed result
replaces the previous main cache. Inserts above initial upper IDs belong to the
next scan; this is not a transaction snapshot of live data. Checkpoints older than
24 hours, for another target or after completion start a fresh scan. SQLite keeps
its inherited query path. MariaDB structural attribute lengths are now explicitly
labelled as a sample of at most 500 recent rows, in bytes.

Same-App repository updates retain options, credentials, rules and existing data.
No deletion integration installation or Recorder deletion is required.
Local verification: 119 Python and 17 UI tests passed; a real isolated MariaDB
run with 280,000 additional synthetic rows completed in 75.55 seconds with the
five-second SQL limit active. [Detailed evidence and limits](docs/RELEASE_0.1.14.md).

### Previous release 0.1.13

Fix composed translations being translated again (English “Attributess”). Already
translated fragments are protected; original text remains available for language
switching. All 112 Python and 16 UI tests passed, including the complete synthetic
SQLite UI and both backends' dialog regression. This text fix is locally qualified;
the most recent HA text verification used 0.1.12.

### Backend-specific notices since 0.1.12

Backend-specific notice and analysis/attribute confirmation texts in DE/EN/FR.
SQLite no longer implies MariaDB query limits or resumable pages; before status
loads, the notice stays neutral. All 112 Python and 15 UI tests passed locally.
0.1.12 is also installed on .193: SQLite notice and main-analysis confirmation
verified in DE/EN/FR without starting another analysis; all permissions remain off.
The database-analysis measurements below used 0.1.11.

- MariaDB is the default backend. The inherited SQLite analysis path remains selectable.
  SQLite connection, main analysis, tables, charts and DE/EN/FR controls were also
  verified on HA 2026.11.3: 97,208 states, 507 entities, 0.4-second main analysis.
  SQLite attribute analysis and deletion on real HA are not yet qualified.
  [SQLite live check](docs/SQLITE_LIVE_TEST_193.md).
- Preserved cockpit, summary tiles, charts, entity/event tables, rules, previews and
  forecasts; compact UGSo interface with Auto / Light / Dark and DE / EN / FR.
- Read-only database analysis, separate attribute permission, count-only preview,
  credential redaction and a separate, explicitly enabled Recorder deletion integration.
- Successful database login is distinguished from missing or incomplete Recorder schema.
  The connection check never initializes tables or changes Recorder.
- 0.1.11 runs on both live test installations with MariaDB and schema 53. Settings
  were preserved, connection and DE/EN/FR checked; deletion integration disabled at
  the end of those tests. [Current verification](docs/RELEASE_0.1.11.md).
- All 13 historical tables on the Raspberry Pi were verified before and after the
  separately performed Recorder migration. The old SQLite file remains a pre-cutover
  copy. This administrative operation is **not an automatic App migration feature**.
  [Migration report](docs/RECORDER_MIGRATION_177.md).

## Load management

Startup/nightly analysis and heavy attribute analysis default to off. MariaDB
analysis statements have a five-second limit, adaptive pauses of 0.5–30 seconds,
and automatic main-analysis continuation after a 30-second rest every three
minutes. The separate attribute analysis retains a cooperative three-minute
budget with cancellation. Attribute reads use
500-state primary-key pages and 100-entity pages; saved checkpoints allow manual
resume, including paused local aggregation/output. Complete caches are published
only when finished. PyMySQL connection cleanup was corrected.

These controls are **not a CPU quota**. A running statement can still cause a
load spike. During one supervised large attribute run, sampled CPU peaked at
8.92% for the App and 5.71% for MariaDB; these are per-App samples, not total
host load or a guarantee for other hardware. The Pi's read-only main analysis
completed in 29.8 seconds. [Detailed measurements](docs/OUTPUT_TESTS.md).

## Installation

Add the [UGSo HA Apps repository](https://github.com/rockbaer2007/ugso-ha-mqtt-addons)
in Home Assistant's App store, then install UGSo MariaDB Hygiene Manager.
[Add repository](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Frockbaer2007%2Fugso-ha-mqtt-addons)

**Moving from a local App to the repository App does not automatically transfer settings.**
A prior local installation and an installation from that repository are separate
App instances: back up first and transfer settings deliberately. Do not remove the
working instance before verifying the new one. The separate deletion integration
is optional for analysis and is not activated automatically.

Back up the old App first, configure the same Recorder source and credentials in
the new App, and transfer rules using their export/import controls. Analysis caches,
checkpoints and App logs are not automatically copied. A complete App-data transfer
needs a separately verified migration; it is not supplied by this release. Keep the
old App and its backup until the new one is verified. Ordinary updates of the same
installed App preserve its settings and data. Recorder history stays in the existing
MariaDB/SQLite database. [Documentation](https://opensource.ugso-software.de/projects/mariadb-hygiene-manager/).

## What is retained

The cockpit, summary tiles, table relationships, ring charts, entity/event tables,
recommendations, rule checks, deletion previews, logs and forecasts are retained.
The UGSo header provides Auto / Light / Dark and DE / EN / FR buttons, with saved
preferences, compact controls and a full-width workspace.

The DE/EN/FR bundles are shipped locally, including help fragments and HA metadata.
EN/FR were machine-assisted, with reviewed primary controls and placeholder/key
checks; a full human linguistic review of every inherited help paragraph is pending.
No translation service is contacted by the installed application.

## Database access

- Choose `mariadb` (default) or the compatible SQLite read path.
- Configure `db_host`, `db_port`, `db_name`, `db_benutzer` and `db_passwort` in App options.
- The official MariaDB App normally uses `core-mariadb:3306`.
- Use a separate account with **SELECT only** on the Recorder database.
- `db_tls_ca` optionally enables TLS with CA and hostname verification.
- The App uses read-only MariaDB sessions, bounded query time and streaming reads.
- Passwords are excluded from browser status responses and database error messages.
- Internal application caches, rules and logs remain in the App's own data directory.

Recorder credentials are not copied automatically. Keep the existing Recorder
`db_url`; this App does not migrate or replace the Recorder database.

Table/index sizes are **estimates** from `information_schema`, not filesystem
measurements. Deleted InnoDB rows may leave reusable space without reducing the
server's files. No automatic `OPTIMIZE TABLE` is performed. SQLite VACUUM/repack
instructions in the historical documentation apply only to SQLite.

## Controlled deletion

The separate integration domain and App slug are `ugso_mariadb_hygiene`.
The upstream `rs_db_hygiene` installation and data are not overwritten or imported.
MariaDB deletion requires the UGSo integration, an enabled deletion switch, an
up-to-date analysis, a supported Recorder schema and a reviewed preview.

Writes run through Home Assistant's Recorder queue and its connection. The target
database name and MariaDB server ID are checked against the analysis target.
Changing the connection invalidates the previous analysis for deletion. Shared
event/attribute data and Recorder cache eviction retain the upstream protections.
The initial schema allowlist remains **53**; other schemas fail closed for deletion.

Keep HA's existing automatic purge enabled until the replacement policy and
scheduled cleanup are qualified. Retention rules cannot restore data HA already purged.

## Local development and checks

```sh
python -m venv .venv
# Activate the virtual environment for your operating system.
python -m pip install -r requirements-dev.txt
npm ci
python -m unittest discover -s tests -v
npm run test:ui
```

For real MariaDB tests, use an **isolated local test server** with an empty root
password and set `UGSO_TEST_MARIADB_PORT` to its loopback port. Tests create and
remove only their synthetic database/account. Never point this suite at a customer's server.
Without that variable the MariaDB tests are explicitly skipped.

`python scripts/preview.py` starts a synthetic UI/API preview on
`http://127.0.0.1:4189/` without Supervisor discovery or HA connections. While it
is running, set `UGSO_PREVIEW_TEST=1` and run `node --test tests/preview.test.mjs`.
DOM tests do not replace visual verification in a real HA browser.

See [local verification](docs/LOCAL_TESTS.md), [roadmap](ROADMAP.md) and
[changelog](CHANGELOG.md). No HA installation or GitHub release is performed by these commands.
