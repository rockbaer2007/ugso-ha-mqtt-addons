# Grafik Visual Studio 0.1.301 verification

Date: 2026-12-17. Scope: complete project archives and project versions.

## Backup and update

- Fresh completed full HA backup on .193 before the update: 382.92 MB, including
  Core, applications, local app sources, share, SSL and media.
- Updated the existing local app from 0.1.300 to 0.1.301. HA Core remains
  2026.12.2; no Core restart was performed for this update.
- Existing boot/watchdog/auto-update/sidebar settings were preserved.
- Health endpoint reports 0.1.301 and status `ok`.

## Local and CI results

- Node: 406 passed; 46 browser-fixture tests skipped without their environment.
- Python: 133 passed; one optional test skipped. Total: 539 passed.
- Dedicated archive/history tests cover checksum validation, traversal, duplicates,
  resource copies, entity mapping, package consent/version conflicts, missing
  resources, stale saves, retention, recovery and failed-write rollback.
- Local browser: resource-copy import, history comparison/restore and DE/EN/FR.
- GitHub Actions run 50036170030 passed, including the production Docker build
  and module import. Local Docker Desktop daemon was unavailable.

## Live .193 results

- Exported the existing project as a valid complete ZIP.
- Imported an own two-page project with a local SVG and autosave disabled.
  A new project ID and isolated media directory were created; settings survived.
- Exported the imported project and imported that ZIP again as another copy.
  Both archives passed ZIP integrity checks.
- Saved an own changed project. Reusing the previous revision returned HTTP 409.
- Inspected version comparison in the editor: `Version 2` to `Version 1`.
  Confirmed restore in the UI and verified the stored result through the API.
- Added and saved a text widget in the own project; the version dialog included
  the changed fields. New version dialogs were inspected in DE, EN and FR.
- Deleted and recovered an own test project through the app API, then removed
  both own active test projects. Normal recoverable history/media are retained.
- Final project list contains only the original project with its two pages.
  Original JSON before/after SHA-256 is identical:
  `2d4ff7097108c205978afd0050423435d8ca21746556f3e8265e939f37b1cecf`.
- No Home Assistant device actions were executed by the tests.

## Browser automation limit

The live automation reset the HA editor after file-chooser assignment, both in
the embedded editor and on its direct ingress page. The upload click-through
therefore remains unconfirmed in this browser session. Its complete server-side
archive round trip passed against the installed app; the local browser import
had passed before deployment. No browser policy or extension setting was changed.
The download event likewise did not provide a usable path in this live session;
the actual installed export endpoint produced valid archives during the API test.

## Kurzfassung / Résumé

DE: Auf .193 aktualisiert; Archiv-Rundlauf, Einstellungen, Konfliktschutz,
Versionsvergleich und Wiederherstellung geprüft. Original unverändert, eigene
aktive Tests bereinigt. Einschränkung: automatisierte Live-Dateiauswahl.

FR : Mise à jour sur .193 ; aller-retour d’archive, paramètres, conflits,
comparaison et restauration vérifiés. Projet initial inchangé, tests actifs
nettoyés. Limite : sélection automatisée de fichier dans le navigateur réel.
