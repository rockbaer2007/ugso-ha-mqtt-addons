# Material-Attribute / Material attributes / Attributs Material — 0.1.323

**DE:** Material-Anzeigen mit `entityAttribute` fordern das ausgewählte Attribut jetzt bei der gemeinsamen HA-Live-Abfrage an. Zuvor kam nur der Zustand an; ein vorhandenes Attribut wie `sun.sun` → `elevation` oder `azimuth` erschien als „—“. Änderungen am Attributfeld aktualisieren die Editor-Vorschau sofort. Nur das ausgewählte Attribut wird übertragen, keine pauschale Attributfreigabe. Echte unbekannte oder fehlende Werte bleiben unbekannt. Projekte, IDs, Einstellungen und Paketstände werden nicht migriert; keine Geräteaktion.

**EN:** Material displays using `entityAttribute` now request that attribute through the shared HA live query. Previously only the state arrived, so an existing attribute such as `sun.sun` → `elevation` or `azimuth` appeared as “—”. Attribute edits refresh the editor preview immediately. Only the selected attribute is requested, without unrestricted attribute transfer. Genuinely unknown or missing values stay unknown. Projects, IDs, settings and package versions are not migrated; no device action.

**FR:** Les affichages Material utilisant `entityAttribute` demandent désormais cet attribut par la requête HA partagée. Auparavant, seul l’état était reçu ; un attribut existant tel que `sun.sun` → `elevation` ou `azimuth` apparaissait comme « — ». La modification de l’attribut actualise immédiatement l’aperçu. Seul l’attribut sélectionné est demandé, sans transfert global des attributs. Les valeurs inconnues ou absentes restent inconnues. Aucun changement de projets, identifiants, paramètres ou versions de paquets ; aucune action sur un appareil.

## Prüfstand / Verification / Vérification

555 Node tests passed (58 environment skips); 226 Python tests passed (1 environment skip). Four new regressions exercise the real app state request path and Material value resolution: selected numeric attributes, deduplication and unrelated-data exclusion, state-only/missing values, rebinding and entity-batch boundaries, and invalid selector limits.

Pi .179 / HA 2026.12.3: fresh full backup 601e08d3, 233.76 MB. Before the fix, actual HA sun attributes were available but absent in Material displays; normal states worked. Recorder chart correctly displayed no numeric data for the unknown backup-size sensor. No energy sensors, tariffs or energy statistics exist on this instance. The user explicitly deferred the energy part; no fabricated data or statistic imports were added. Live verification of 0.1.323 follows after the repository update.
