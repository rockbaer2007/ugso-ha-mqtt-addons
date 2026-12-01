# Publication 0.1.13 — 2026-12-01

The original design and fundamental development belong to Andreas Felsch /
Raketenschnecke and RS DB Hygiene Manager. UGSo extended and adapted that work;
the original MIT attribution remains intact.

## Published packages

- Collection release and four verified assets: https://github.com/rockbaer2007/ugso-ha-mqtt-addons/releases/tag/ugso-mariadb-hygiene-v0.1.13
- Source release: https://github.com/rockbaer2007/UGSo-mariadb-hygiene-manager/releases/tag/v0.1.13
- Source release commit: `e682f8a632ca879ade225d407b6dd1d03244d7d5`.
- Collection release commit: `3693f29c1e066c06d519f75a5548cb1499bea059`.

Local verification: 112 Python tests passed with isolated real MariaDB, including
dump restoration; 16 UI tests passed, including synthetic SQLite HTTP preview.
Release CI passed: source hassfest, validation, database/UI tests and Docker
amd64/aarch64 builds; collection Docker builds and smoke checks passed.

## Documentation and upstream message

DE/EN/FR documentation includes original ownership, actual extensions, measured
load limitations, backend-specific qualification and installation transfer:

- https://opensource.ugso-software.de/projects/mariadb-hygiene-manager/
- https://ugso-opensource.net/projects/mariadb-hygiene-manager/

The same paths are available below `/en/` and `/fr/`. Documentation commit
`b727a5e864cc5b601400d2a414f4d9187a7ba506` passed the build, content, locale,
navigation and translation guards; the primary deployment and mirror publish
workflow succeeded (run `46666412556`).

The authorized message was sent as an issue because upstream Discussions are
disabled: https://github.com/Raketenschnecke/rs-db-hygiene-manager/issues/1
This records submission, not whether the recipient has read or accepted it.

## Deliberate limits

Publishing did not install 0.1.13 on any HA instance or change its settings.
The latest live SQLite text check was 0.1.12; SQLite attribute and deletion
operations on real HA remain unqualified. A local App and a collection App are
separate installations: credentials, rules, caches and checkpoints are not
automatically migrated. Recorder history remains in the existing database.
