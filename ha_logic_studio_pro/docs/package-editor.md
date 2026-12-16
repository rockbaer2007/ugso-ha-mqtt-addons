# Package-Editor · DE / EN / FR

## Deutsch

Ab **0.1.157** zusätzlich `input_select`, `input_button`, `counter`, `schedule` und
klassische `group:`-Definitionen mit eigenen Icons im Baum, Tab und Editor.
Auswahloptionen/Gruppenmitglieder stehen zeilenweise im Formular; Optionen wie
`on`, `off` und `0` bleiben Zeichenketten. Zähler verwenden Ganzzahlen und erhalten
`restore`. Wochenpläne bieten Zeitfenster je Wochentag; bis `24:00` ist erlaubt,
überlappende oder rückwärts laufende Fenster werden abgelehnt. Nachtschichten in
zwei Tage aufteilen. Vorhandenes `data` eines Fensters bleibt erhalten und ist im
YAML editierbar. Der Taster speichert nur seine Konfiguration; er wird nicht gedrückt.
`group:` meint klassische YAML-Gruppen, nicht `light:`/`sensor:` mit `platform: group`.
Durch Bearbeiten werden keine Gruppenmitglieder geschaltet.

Unter **Entwürfe** löscht der Papierkorb nach Bestätigung nur den Studio-Entwurf.
Die HA-YAML bleibt erhalten. Eingelesene Dateieinträge erhalten keine Datei-Löschaktion.
Leere vorhandene Tasterdefinitionen mit `null` oder `{}` sind ebenfalls bearbeitbar.

Ab 0.1.155 zeigt **Templates und Helfer → Packages → Datei** auch `input_datetime`,
`input_number`, `input_boolean`, `input_text`, `timer`, `utility_meter` und MQTT.
Die sieben eigenen Symbole erscheinen im Baum, Tab und Editorkopf. Die YAML-Dateien
behalten ihr YAML-Logo. Echte Template-Sensoren behalten ihren grafischen Editor.

Eine Definition anklicken: links Eigenschaften, rechts vollständiges Entitäts-YAML.
Beide Ansichten bearbeiten dieselbe Definition. Weitere Felder, verschachtelte
Optionen, MQTT-Availability und Wertvorlagen bleiben im YAML erhalten. Bestehende
Entitätsschlüssel, Unique-IDs und MQTT-Typen werden nicht umbenannt. `initial` ist
ein optionaler Startwert, kein Befehl zum Ändern des aktuellen Zustands. Neue Helfer
erhalten keinen unbeabsichtigten `initial`-Wert.

**Neue Logik → HA-Template** bietet zusätzlich diese sieben Bereiche. Für neue
Helfer sind nur vorhandene Packages oder eine neue Datei in einem tatsächlich
eingebundenen Package-Verzeichnis wählbar. `template.yaml` als Template-Liste ist
dafür kein Ziel. Vorhandene Abschnitte werden ergänzt; jeder Bereich steht nur
einmal auf oberster Ebene. Neue Dateien erhalten den gewählten Bereich, keinen
unnötigen `template:`-Wrapper. MQTT-Typ wählen und dessen erforderliche Optionen
im Formular bzw. YAML vervollständigen. Es wird keine Nachricht gesendet.

**Entwurf speichern** speichert nur das Studio-Projekt. **YAML-Code anzeigen**
zeigt die vollständige geplante Datei schreibgeschützt. **Änderungen prüfen**
zeigt Vorher/Nachher; erst **In HA speichern** schreibt. Dafür die bestehende
App-Option **Templates bearbeiten** bewusst aktivieren. Vor jedem Dateizugriff
wird gesichert. Eine geänderte Dateiversion blockiert das Speichern. Nach dem
Schreiben prüft HA die gesamte Konfiguration; ein Fehler stellt das Original
wieder her. Andere Abschnitte und unveränderte Kommentare bleiben bestehen.
Ungewöhnliche Flow-/Alias-Strukturen werden bei nicht verlustfreier Bearbeitung
abgelehnt. Include-/Secret-Tags bleiben erhalten, können nicht neu eingeschleust werden.

Nach gültiger Prüfung wird nur der jeweilige Bereich neu geladen. Falls HA kein
Reload anbietet, meldet der Editor die nötige manuelle Aktion. `utility_meter`
braucht einen geplanten Neustart; die App startet HA niemals automatisch neu.
Auch YAML-Zähler benötigen unter HA 2026.12.2 einen geplanten Core-Neustart:
Es gibt keine `counter.reload`-Aktion. Klassische Gruppen unterstützen `group.reload`.
Die Runtime-Freigaben werden nicht verändert. UI- und Discovery-Entitäten ohne
YAML-Definition werden nicht als Package-Einträge dargestellt.

Noch offen: moderne Plattformgruppen, weitere echte Template-Typen sowie eigene grafische Editoren für Attribute,
Trigger/Aktionen und Verzögerungen. Bestehende Sensor-/Binärsensor-Optionen bleiben
bereits im vollständigen YAML zugänglich.

## English

**0.1.157** additionally supports `input_select`, `input_button`, `counter`, `schedule`
and classic `group:` definitions with distinct icons in the tree, tab and editor.
Options/members use one line per entry; `on`, `off` and `0` remain strings. Counters
use integers and retain `restore`. Weekly schedules have per-day time blocks;
ending at `24:00` is allowed, overlaps and reversed blocks are rejected. Split
overnight blocks across days. Existing slot `data` is preserved and editable in
YAML. Editing never presses a button or controls group members. `group:` means
classic YAML groups, not `light:`/`sensor:` with `platform: group`.

The trash icon under **Drafts** deletes only the Studio draft after confirmation.
HA YAML remains intact. File-source rows do not expose file deletion. Existing
empty button definitions using `null` or `{}` can also be edited.

From 0.1.155, **Templates and helpers → Packages → file** also lists `input_datetime`,
`input_number`, `input_boolean`, `input_text`, `timer`, `utility_meter` and MQTT.
Seven distinct icons identify them in the tree, tab and editor header. Source files
keep their YAML logo. Actual template sensors keep their graphical editor.

Open a definition: properties on the left, full entity YAML on the right. Both
edit the same definition. Additional fields, nested options, MQTT availability
and value templates remain in YAML. Existing entity keys, unique IDs and MQTT
types cannot be renamed. `initial` is an optional startup value, not a command
to change the current state; new helpers do not get an implicit initial value.

**New logic → HA template** also offers these seven domains. New helpers can only
target existing packages or new files inside an actually included package folder,
never a template include list. Existing sections are extended without duplicate
domain keys. New files get the selected domain, without an unnecessary `template:`
wrapper. Choose the MQTT type and complete its required options in the form or YAML.
No MQTT message is sent by editing.

**Save draft** saves only the Studio project. **Show YAML code** displays the entire
planned file read-only. **Review changes** shows before/after; only **Save to HA**
writes, requiring the existing **Edit templates** option. Every file access is
backed up. Revision conflicts block saving. HA checks the whole configuration
after writing; failed validation restores the original. Unrelated sections and
unchanged comments remain intact. Unsafe flow/alias layouts are rejected when
lossless editing is impossible. Include/secret tags remain unchanged and cannot
be injected through entity fields.

After validation, only the affected domain reloads. If HA has no reload action,
the editor reports the manual step. `utility_meter` requires a planned restart;
the app never restarts HA automatically. Runtime permissions remain unchanged.
YAML counters also need a planned Core restart on HA 2026.12.2: there is no
`counter.reload` action. Classic groups support `group.reload`.
UI/discovery entities without YAML definitions are not package entries.

Still open: modern platform groups, further actual template types and dedicated graphical editing of attributes, shared
triggers/actions and delays. Existing sensor/binary-sensor options remain accessible
in full YAML already.

## Français

**0.1.157** ajoute `input_select`, `input_button`, `counter`, `schedule` et les
définitions classiques `group:`, avec des icônes distinctes dans l’arbre, l’onglet
et l’éditeur. Options/membres : une entrée par ligne ; `on`, `off` et `0` restent
des chaînes. Les compteurs utilisent des entiers et conservent `restore`.
Le planning hebdomadaire propose des plages par jour, avec fin à `24:00` possible.
Chevauchements et plages inversées sont refusés ; couper les plages nocturnes entre
deux jours. Le `data` existant reste conservé et modifiable en YAML. Modifier ne
déclenche aucun bouton et ne commande aucun membre. `group:` désigne les groupes
YAML classiques, pas `light:`/`sensor:` avec `platform: group`.

La corbeille dans **Brouillons** supprime seulement le projet Studio après confirmation.
Le YAML HA reste intact ; les lignes sources ne proposent pas de suppression de
fichier. Les boutons existants vides (`null` ou `{}`) sont également modifiables.

Depuis 0.1.155, **Modèles et assistants → Packages → fichier** affiche également
`input_datetime`, `input_number`, `input_boolean`, `input_text`, `timer`,
`utility_meter` et MQTT. Sept icônes distinctes apparaissent dans l’arbre, l’onglet
et l’éditeur. Les fichiers gardent leur logo YAML. Les vrais capteurs template
conservent leur éditeur graphique.

Ouvrir une définition affiche ses propriétés à gauche et son YAML complet à droite.
Les deux vues modifient la même définition. Les options supplémentaires, structures
imbriquées, disponibilités MQTT et modèles de valeur restent dans le YAML. Les clés
d’entité, identifiants uniques et types MQTT existants ne sont pas renommés.
`initial` est une valeur facultative au démarrage, pas une commande d’état actuelle.
Les nouveaux assistants ne reçoivent pas de valeur initiale implicite.

**Nouvelle logique → Template HA** propose ces sept domaines. Un nouvel assistant
vise uniquement un package existant ou un nouveau fichier dans un dossier inclus,
jamais une liste de templates. Les sections existantes sont complétées sans clé
de domaine en double. Un nouveau fichier reçoit le domaine choisi, sans enveloppe
`template:` inutile. Choisir le type MQTT et compléter ses options obligatoires
dans le formulaire ou YAML. Aucune modification n’envoie de message MQTT.

**Enregistrer le brouillon** conserve seulement le projet Studio. **Afficher le code
YAML** présente le fichier complet prévu en lecture seule. **Vérifier les modifications**
affiche avant/après ; seul **Enregistrer dans HA** écrit, avec l’option existante
**Modifier les templates**. Sauvegarde avant accès, contrôle des versions et
validation de toute la configuration HA sont obligatoires. En cas d’échec, le
fichier original est restauré. Les autres sections et commentaires non modifiés
restent intacts. Les structures flow/alias non modifiables sans perte sont refusées.
Les tags include/secret existants sont conservés sans permettre leur injection.

Après validation, seul le domaine concerné est rechargé. Sans action de rechargement,
l’éditeur indique l’étape manuelle. `utility_meter` nécessite un redémarrage planifié ;
l’application ne redémarre jamais HA automatiquement. Les autorisations runtime
restent inchangées. Les entités UI/discovery sans définition YAML ne figurent pas
comme entrées de package.

Les compteurs YAML nécessitent aussi un redémarrage Core planifié sous HA 2026.12.2 :
aucune action `counter.reload` n’existe. Les groupes classiques acceptent `group.reload`.

À venir : groupes de plateforme modernes, autres types template et édition graphique dédiée des attributs, déclencheurs/actions et délais.
Les options existantes des capteurs/binaires sont déjà accessibles dans le YAML complet.

## References

- [HA packages](https://www.home-assistant.io/docs/configuration/packages/)
- [HA Template](https://www.home-assistant.io/integrations/template/)
- [MQTT manual entities](https://www.home-assistant.io/integrations/mqtt/#manual-configured-mqtt-items)
