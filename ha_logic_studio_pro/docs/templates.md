# HA-Template-Editor · DE / EN / FR

## Deutsch

**Neue Logik erstellen → HA-Template** öffnet die Zielauswahl. Erlaubt sind nur
tatsächlich eingebundene Template-Dateien und Package-Verzeichnisse. Eine
bestehende Package-Datei darf noch ohne `template:`-Abschnitt sein. Bei einer
neuen Package-Datei wird der Name abgefragt; mit `!include_dir_named` ist sie
automatisch eingebunden. Andere Ordner des Projektbaums sind nicht auswählbar.

Übliche Einbindung in `configuration.yaml`:

```yaml
template: !include template.yaml
homeassistant:
  packages: !include_dir_named packages
```

Vorhandene `homeassistant:`-Abschnitte ergänzen, nicht doppelt anlegen. Die App
ändert diese Einbindung nicht automatisch. Auch eingebundene andere Dateinamen,
`!include_dir_merge_list` und Templates direkt in `configuration.yaml` werden
erkannt. Der erste grafische Ausgabeumfang umfasst `sensor` und `binary_sensor`.

Der Ordner **HA-Templates** listet Dateien und enthaltene Vorlagen. Seine Zeilen
verwenden denselben Stil wie die Projektliste. Beim Öffnen bleiben YAML und Jinja
zunächst unverändert. Unterstützte Ausdrücke werden zusätzlich in einen Plan
umgesetzt. **Bausteine → Code** ersetzt den Zustand erst ausdrücklich.
Vorhandene Verfügbarkeitsprüfungen bleiben standardmäßig erhalten.
Nach einer direkten Codeänderung weist der Editor auf den abweichenden Plan hin.
**Code → Bausteine** liest ihn neu ein; **Datei neu einlesen**
übernimmt die aktuelle Quelldatei. Der vorherige Entwurf bleibt in der Rückgängig-Historie.

| Kategorie | Wiederverwendete Bausteine |
| --- | --- |
| Home Assistant | STATE_IN für Zustand/Attribut, CONST |
| Logik | AND, OR, XOR, NOT |
| Vergleich | GT, GE, LT, LE, EQ, NE |
| Auswahl | SEL, LIMIT |
| Arithmetik | ADD, SUB, MUL, DIV, MIN, MAX, ROUND |
| Umwandlung | TO_BOOL, TO_INT, TO_REAL, TO_STRING, CONCAT |
| Struktur | COMMENT |
| Template | JINJA als Ausdruck, TEMPLATE_OUT als Ergebnis und optionale Verfügbarkeit |

Ein Mittelwert entsteht aus ADD und DIV. Für eine geschätzte Pumpenleistung:
STATE_IN mit BOOL → SEL.G; SEL.IN0 = 0 und SEL.IN1 = 150; SEL.OUT → TEMPLATE_OUT.IN.
Sensorname, Einheit W, Geräteklasse power und Zustandsklasse measurement festlegen.
Für eine UV-Lampe entsprechend 16 statt 150. Die generierte Vorlage aktualisiert
sich in HA; ein Projektstart-Auslöser oder eine laufende Studio-Runtime ist unnötig.

STATE_OUT, HA_READY, PROJECT_START, Timer, Zähler, MQTT und Geräteaktionen gehören
nicht zur Template-Palette. Historische Berechnungen benötigen geeignete native
HA-Helfer oder Integrationen. Komplexes Jinja mit Variablen, Schleifen oder
eigenen Funktionen bleibt im Code-Editor; es wird nicht als JavaScript ausgeführt.

**Entwurf speichern** speichert nur den Studio-Entwurf. **Änderungen prüfen** zeigt
die tatsächliche Datei vorher/nachher. Erst **In HA speichern und neu laden**
schreibt mit aktivierter App-Option **Templates bearbeiten**. Die Option ist
standardmäßig aus und getrennt von READ/WRITE/EVENT/MQTT. Vor dem Lesen werden
Quelldateien mit unverändertem Namen unter `/data/ha-template-backups` gesichert.
Zwischenzeitlich geänderte Dateien werden nicht überschrieben. Ungültige
HA-Konfiguration führt zur Rücknahme der Änderung; schlägt nur das Neuladen fehl,
bleibt die geprüfte Datei gespeichert und eine Warnung sichtbar.

Ein vorhandener Sensor behält seine Unique-ID. Ohne Unique-ID wird auch der Name
geschützt. Unbekannte Entitätsoptionen, Attribute, gemeinsame Auslöser/Aktionen
und andere Package-Abschnitte bleiben erhalten. Nicht sicher bearbeitbare
YAML-Strukturen werden abgewiesen. Die Zeichenfläche nutzt die Fensterhöhe;
Palette/Eigenschaften lassen sich einblenden, ausblenden und auf kleinen Flächen
automatisch einklappen. Zoom, Anordnen und Alles anzeigen bleiben verfügbar.

## English

**Create new logic → HA template** asks for the destination: an actually included
template file, any existing included package, or a new file inside an included
package directory. Existing packages may have no `template:` section yet. New
files are automatically included by `!include_dir_named`. Other project folders
are excluded. Configure the includes shown above without duplicating an existing
`homeassistant:` section; the app does not silently change configuration.yaml.
Other included file names, `!include_dir_merge_list` and inline root templates
are also discovered. The initial graphical output supports sensors and binary sensors.

The **HA templates** tree uses the same compact rows as projects. Opening a
template preserves its YAML/Jinja. Supported expressions additionally become
connected blocks; **Blocks → code** explicitly updates the state. Existing
availability checks are retained by default. After editing code, **Code → blocks**
refreshes the graph. **Reload source file** reads the current file while keeping
the previous draft in undo history. The table above lists the shared
function-plan block IDs. JINJA and TEMPLATE_OUT are template-specific additions.
Timers, counters, device actions, MQTT, STATE_OUT and startup blocks are excluded.

For fake pump power: STATE_IN with BOOL → SEL.G; SEL.IN0 = 0, SEL.IN1 = 150;
SEL.OUT → TEMPLATE_OUT.IN. Select W, power and measurement for the output sensor.
Use 16 for a UV lamp. HA automatically evaluates the template without a running
Studio project. Complex Jinja remains editable code and never runs as JavaScript.

**Save draft** only saves the Studio project. **Review changes** shows the actual
file before and after. **Save to HA and reload** requires **Edit templates**,
off by default and separate from runtime permissions. Files are backed up before
reading in `/data/ha-template-backups`, retaining their original relative names.
Stale revisions are rejected. Failed HA configuration validation restores the
original file. If only reloading fails, the validated file remains saved and a
warning is shown. Existing unique IDs, names without unique IDs, unknown options,
attributes, shared triggers/actions and unrelated package sections are preserved.
Unsafe YAML layouts are rejected. The canvas fills available window height;
panels collapse on narrow screens and can be toggled. Zoom and fit view remain available.

## Français

**Créer une logique → Template HA** demande le fichier cible : fichier template
réellement inclus, package existant inclus ou nouveau fichier dans un dossier
package inclus. Le package existant peut ne pas contenir de section `template:`.
`!include_dir_named` inclut automatiquement les nouveaux fichiers. Les autres
dossiers de projets sont exclus. Ajoutez les inclusions de l’exemple sans doubler
une section `homeassistant:` existante ; l’app ne modifie pas silencieusement
configuration.yaml. Les autres noms de fichiers inclus, `!include_dir_merge_list`
et les templates directement dans configuration.yaml sont également détectés.
La sortie graphique initiale couvre les capteurs et capteurs binaires.

L’arborescence **Templates HA** reprend les lignes compactes des projets. Ouvrir
un template conserve son YAML/Jinja. Les expressions prises en charge deviennent
également des blocs reliés ; **Blocs → code** modifie explicitement l’état.
Les contrôles de disponibilité existants sont conservés par défaut. Après modification du code, **Code → blocs** relit le graphe. **Relire le fichier source** charge le
fichier actuel et garde le brouillon précédent dans l’historique d’annulation. Le tableau
ci-dessus indique les identifiants des blocs réutilisés. JINJA et TEMPLATE_OUT
sont propres aux templates. Temporisateurs, compteurs, MQTT, actions sur les
appareils, STATE_OUT et blocs de démarrage sont exclus.

Puissance simulée d’une pompe : STATE_IN avec BOOL → SEL.G ; SEL.IN0 = 0,
SEL.IN1 = 150 ; SEL.OUT → TEMPLATE_OUT.IN. Choisissez W, power et measurement.
Pour une lampe UV, utilisez 16. HA actualise le template sans projet Studio actif.
Le Jinja complexe reste du code modifiable et n’est jamais exécuté en JavaScript.

**Enregistrer le brouillon** ne sauvegarde que le projet Studio. **Vérifier les
modifications** montre le fichier avant/après. **Enregistrer dans HA et recharger**
nécessite **Modifier les templates**, désactivé par défaut et distinct des droits
de la runtime. Sauvegarde avant lecture dans `/data/ha-template-backups` avec les
noms relatifs d’origine. Les versions périmées sont refusées. Une validation HA
échouée restaure l’original ; si seul le rechargement échoue, le fichier validé
reste enregistré avec un avertissement. Les identifiants uniques, noms sans
identifiant, options inconnues, attributs, déclencheurs/actions communs et autres
sections sont conservés. Les structures YAML non sûres sont refusées. La zone
graphique utilise la hauteur disponible ; les panneaux se replient sur petit
écran et restent accessibles. Zoom et ajustement de la vue sont conservés.


**YAML-Code anzeigen** öffnet den geplanten vollständigen Inhalt der Zieldatei in einem schreibgeschützten Popup, einschließlich vorhandener Einträge. Dabei wird nichts in HA gespeichert. Eine Include-Liste erhält keinen `template:`-Wrapper; bestehende und neue Packages enthalten den Abschnitt genau einmal. **Code → Bausteine** liest die Zustandsvorlage des Editors als Bausteine ein; **Bausteine → Code** übernimmt den Rechenplan in den Editor. Beide Aktionen ändern die HA-Datei erst nach gesondertem Prüfen und Speichern.

**Show YAML code** opens the planned complete destination file in a read-only popup, including existing entries. Nothing is saved to HA. An included list has no `template:` wrapper; existing and new packages contain that section exactly once. **Code → blocks** reads the editor state template into blocks; **Blocks → code** applies the graph to the editor. Neither action writes the HA file without a separate review and save.

**Afficher le code YAML** ouvre le contenu complet prévu du fichier cible dans une fenêtre en lecture seule, avec les entrées existantes. Rien n’est enregistré dans HA. Une liste incluse ne reçoit pas de section `template:` ; les packages existants et nouveaux en contiennent exactement une. **Code → blocs** relit le template d’état de l’éditeur sous forme de blocs ; **Blocs → code** applique le graphe à l’éditeur. Ces actions ne modifient le fichier HA qu’après vérification et enregistrement séparés.
