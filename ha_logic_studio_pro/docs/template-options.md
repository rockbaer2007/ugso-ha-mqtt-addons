# Template-Optionen · Template options · Options du template

## Deutsch

Ab **0.1.159** öffnet **Template-Optionen** in der Werkzeugleiste des grafischen
Template-Editors einen eigenen Dialog. Das Funktionsplan-Raster bleibt erhalten;
die Optionen werden in kompakten, einklappbaren Abschnitten bearbeitet.

- **Einzelne Entität:** Attribute hinzufügen, umbenennen oder entfernen. Werte
  behalten ihren Typ: Text/Jinja, Zahl, Logikwert, Objekt, Liste oder Leerwert.
  Verschachtelte Werte bleiben über Felder bearbeitbar. Jinja wird nicht ausgeführt.
- **Binärsensor:** `delay_on` und `delay_off` jeweils zuschalten. Sekunden als Zahl,
  HH:MM:SS/Jinja als Text oder eine Dauer wie `seconds: 2` als Objekt eingeben.
- **Sensor:** `last_reset` zuschalten und im selben Dialog `state_class: total`
  wählen. Zustand muss numerisch sein und Einheit/Geräteklasse müssen passen.
  Der Editor setzt keinen aktuellen Zählerstand zurück und löscht keine Statistiken.
- **Gemeinsamer Block:** `triggers`, `conditions`, `actions`, `variables` und
  `trigger_variables` bearbeiten. Der Dialog nennt alle betroffenen Entitäten,
  auch wenn sie in anderen Tabs oder gar nicht geöffnet sind. Änderungen gelten
  für den ganzen Block und müssen ausdrücklich bestätigt werden.

Für Trigger, Bedingungen und Aktionen einen Typ auswählen und einen Eintrag
hinzufügen; dessen Felder und verschachtelte Objekte/Listen bearbeiten. Einträge
können entfernt oder nach oben/unten verschoben werden. Neue Schlüssel müssen
eindeutig sein. Komplexe vorhandene HA-Aktionen bleiben erhalten. Die vollständige
HA-Konfigurationsprüfung entscheidet, welche Optionskombination gültig ist.

Bestehende Singular-Schlüssel `trigger`/`condition`/`action` bleiben erhalten;
neue Abschnitte verwenden die Pluralformen. Andere gemeinsame Felder werden nicht
verändert. Ein vorhandener Block-`unique_id`-Präfix und Entitäts-IDs bleiben geschützt.
Felder mit `!secret` oder Includes werden nicht umgeschrieben.

Trigger-Variablen verwenden eingeschränkte Templates ohne etwa `states()` und werden
beim Laden ausgewertet. Gemeinsame Variablen werden bei zustandsbasierten Templates
beim Laden, bei triggerbasierten Templates vor den Aktionen ausgewertet. Eine Aktion
kann weitere Variablen für die anschließende Entitätsberechnung bereitstellen.

**Wichtig:** Der Editor führt beim Bearbeiten oder in der Zustandsvorschau keine
Aktionen aus. Nach **In HA speichern** und `template.reload` übernimmt HA aber
Trigger und Aktionen; diese können dann entsprechend ihrer Auslöser laufen.
Die Live-Vorschau wertet nur die Zustandsvorlage aus, ohne den Trigger-/Aktionskontext
nachzubilden. **Bausteine → Code** ersetzt weiterhin nur `state` und gegebenenfalls
`availability`, keine Attribute oder gemeinsamen Optionen.

**Sicher speichern:** Entwurf speichern bleibt im Studio. YAML-Code anzeigen zeigt
die gesamte geplante Datei. Änderungen prüfen, aktuelle Schreibfreigabe, Sicherung,
Dateiversionsprüfung und HA-Konfigurationsprüfung sind vor dem Speichern nötig.
Fehler stellen das Original wieder her. Andere geöffnete Projekte desselben Blocks
müssen nach einer gemeinsamen Änderung neu eingelesen werden. Neue Templates bilden
einen neuen Block; sie ändern den bestehenden gemeinsamen Block nicht automatisch.

Referenz: [HA Template](https://www.home-assistant.io/integrations/template/).

## English

From **0.1.159**, **Template options** opens a dedicated dialog in the visual
template editor toolbar. The function-plan canvas remains available; collapsible
sections provide compact structured editing.

- **Individual entity:** add, rename or remove attributes. Values retain their
  types: text/Jinja, number, boolean, object, list or null. Nested structures remain
  editable through fields. Editing does not execute Jinja.
- **Binary sensor:** enable `delay_on`/`delay_off` separately. Use numeric seconds,
  HH:MM:SS/Jinja text, or a duration object such as `seconds: 2`.
- **Sensor:** enable `last_reset` and choose `state_class: total` in the same dialog.
  Use a numeric state with matching unit/device class. No current accumulated value
  is reset and no statistics are deleted by the editor.
- **Shared block:** edit `triggers`, `conditions`, `actions`, `variables` and
  `trigger_variables`. All affected entities are listed, including entities not open
  in the editor. Changes apply to the entire block and require explicit confirmation.

Select a trigger/condition/action type and add an entry, then edit its fields and
nested objects/lists. Remove or move entries up/down; new keys must be unique.
Existing complex HA actions are preserved. HA configuration checking determines
whether the complete combination is valid.

Legacy singular keys `trigger`/`condition`/`action` are retained; new sections use
plural forms. Other shared fields remain unchanged. Existing block unique-ID
prefixes and entity IDs are protected. Fields containing secret/include tags are
not rewritten.

Trigger variables use limited templates without functions such as `states()` and
are evaluated on loading. Shared variables resolve on loading for state-based
templates and before actions for trigger-based templates. Actions may supply
additional variables for the subsequent entity calculation.

Editing and the state preview never execute actions. After **Save to HA** and
`template.reload`, HA activates the configured triggers/actions, which may then run
when triggered. Live preview evaluates only the state expression without recreating
the trigger/action context. **Blocks → code** still replaces only `state` and
optionally `availability`, preserving attributes and shared options.

Saving requires the current write permission, backup, exact full-file review,
revision guard and HA configuration check. Failed validation restores the original.
Draft saving remains inside Studio; full YAML preview shows the planned destination.
Reload other open projects in the same block after shared changes. New templates
create a new block instead of silently joining an existing shared block.

Reference: [HA Template](https://www.home-assistant.io/integrations/template/).

## Français

Depuis **0.1.159**, **Options du template** ouvre un dialogue depuis la barre du
plan graphique. Le canevas reste disponible ; des sections repliables permettent
une modification structurée et compacte.

- **Entité individuelle :** ajouter, renommer ou supprimer des attributs. Les types
  restent texte/Jinja, nombre, booléen, objet, liste ou null. Les structures imbriquées
  sont modifiables par champs. Aucune exécution Jinja pendant la modification.
- **Capteur binaire :** activer `delay_on`/`delay_off` séparément. Secondes numériques,
  texte HH:MM:SS/Jinja ou objet de durée tel que `seconds: 2`.
- **Capteur :** activer `last_reset` et choisir `state_class: total` dans le même
  dialogue. État numérique, unité/classe adaptés nécessaires. L’éditeur ne remet pas
  les cumuls à zéro et ne supprime aucune statistique.
- **Bloc partagé :** modifier `triggers`, `conditions`, `actions`, `variables` et
  `trigger_variables`. Toutes les entités concernées sont listées, même celles qui
  ne sont pas ouvertes. Les changements communs exigent une confirmation explicite.

Choisir un type de déclencheur/condition/action, ajouter une entrée puis modifier
ses champs et objets/listes imbriqués. Supprimer ou déplacer les entrées ; les clés
doivent être uniques. Actions complexes existantes conservées. La validation HA
détermine si la combinaison complète est valide.

Clés historiques singulières `trigger`/`condition`/`action` conservées ; nouvelles
sections au pluriel. Autres champs communs inchangés. Préfixes unique-ID du bloc et
identifiants des entités existants protégés. Champs secret/include non réécrits.

Les variables de déclencheur utilisent des templates limités sans `states()` et sont
évaluées au chargement. Les variables communes sont résolues au chargement pour les
templates d’état, avant les actions pour les templates déclenchés. Les actions peuvent
fournir d’autres variables au calcul des entités.

Aucune action exécutée pendant la modification ou l’aperçu d’état. Après
**Enregistrer dans HA** et `template.reload`, HA active les déclencheurs/actions,
qui peuvent ensuite fonctionner. L’aperçu évalue seulement l’état sans reproduire
le contexte déclencheur/action. **Blocs → code** remplace seulement `state` et
éventuellement `availability`, en conservant attributs et options communes.

Enregistrement avec autorisation d’écriture actuelle, sauvegarde, aperçu exact du
fichier, contrôle de version et validation HA. Un échec restaure l’original.
Le brouillon reste dans Studio. Relire les autres projets du même bloc après une
modification commune. Un nouveau template crée un nouveau bloc sans rejoindre
silencieusement un bloc partagé existant.

Référence : [HA Template](https://www.home-assistant.io/integrations/template/).
