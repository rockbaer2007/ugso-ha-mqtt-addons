# ioBroker-Import und virtuelle Datenpunkte · DE / EN / FR

## Deutsch

Seit **0.1.150** unterstützt Blocks JS Workspace-XML, einzelne exportierte Blöcke, JavaScript-Dateien mit eingebetteten Blockly-Daten und ioBroker-Skriptobjekte als JSON. Auch Listen und Objektabbildungen mit `script.js.*` sind möglich. Bei mehreren Blockly-Skripten eines ausdrücklich auswählen. Höchstens 1 MB und 100 Skripte pro Datei. Reiner JavaScript-Code wird nicht ausgeführt oder automatisch in Blöcke umgewandelt; ZIP-Archive werden nicht importiert.

Im Projektmenü **Expertenmodus** einschalten. **Expertenwerkzeuge → ioBroker-Export einfügen** oder **Blöcke importieren** öffnen, danach **Import prüfen**. Deaktivierte Blöcke aus alten und aktuellen Blockly-Versionen bleiben deaktiviert; eingeklappte Blöcke, Kommentare und Blockdaten bleiben erhalten. Nicht unterstützte Bausteine und fehlende Zuordnungen weiterhin prüfen. Ein Import öffnet einen neuen Entwurf und überschreibt kein vorhandenes Projekt.

**Virtuelle Datenpunkte · Baumansicht** öffnet die Übersicht in der Importprüfung. Im gespeicherten Blocks-JS-Projekt steht **Virtuelle Datenpunkte** neben **Entitäts-ID**. Der Baum zeigt importierte IDs unter `0_userdata.0.*` und `javascript.<Instanz>.*`, mit Name, erkanntem Typ, aktuellem HA-Wert und zugeordneter HA-Entität. Der Startwert steht gesondert und wird nicht als aktueller Wert ausgegeben. Projektvariablen und neu definierte Studio-Datenpunkte sind nicht Teil dieses Importbaums.

- Nach Name, Quell-ID oder HA-Entität suchen; Zweige einzeln oder alle auf-/zuklappen. **Nur offene Zuordnungen** zeigt auch widersprüchliche oder inkompatible Ziele.
- **Zuordnen** öffnet die HA-Entitätenauswahl. Erlaubte Zieltypen richten sich nach allen verwendenden Blöcken. Alle Referenzen derselben Quell-ID werden gemeinsam angepasst; im Editor als ein Rückgängig-Schritt. Erst **Speichern** übernimmt die Projektänderung dauerhaft.
- **Helfer anlegen** ist bei einer unterstützten `create`-Definition für HA-Administratoren verfügbar. Name prüfen und **Anlegen bestätigen** wählen. Boolean → `input_boolean`, Zahl → `input_number`, Text → `input_text`. Der feste Startwert wird einmal gesetzt. Berechnete/unklare Definitionen müssen manuell zugeordnet werden.
- Angelegte HA-Helfer bleiben nach Schließen/Abbrechen des Importdialogs erhalten. Ohne HA-Verbindung sind aktuelle Werte und Helferanlage nicht verfügbar. **Aktualisieren** liest die Anzeige neu. Runtime-READ/WRITE-Freigaben werden nicht erweitert; vor dem Start wie gewohnt prüfen.

## English

Since **0.1.150**, Blocks JS accepts workspace XML, individual exported blocks, JavaScript files containing embedded Blockly data and ioBroker script-object JSON, including arrays and maps keyed by `script.js.*`. Explicitly select one script when several Blockly scripts are present. Limit: 1 MB and 100 scripts per file. Plain JavaScript is never executed or converted to blocks; ZIP archives are not imported.

Enable **Expert mode** in the project menu. Open **Expert tools → Paste ioBroker export** or **Import blocks**, then review the import. Disabled blocks from both old and current Blockly versions stay disabled; collapsed state, comments and block data are retained. Review unsupported blocks and missing mappings. Import opens a new draft and does not overwrite existing projects.

Open **Virtual data points · Tree view** during import review or **Virtual data points** beside **Entity ID** in Blocks JS. The tree covers imported IDs under `0_userdata.0.*` and `javascript.<instance>.*`. It shows name, inferred type, current HA value and mapped entity. Initial value is separate, never presented as a current value. Project variables and newly defined Studio data points are outside this import tree.

- Search by name, original ID or HA entity; expand/collapse individual branches or all. The unmapped filter also includes conflicting or incompatible targets.
- **Map** opens HA entity selection with compatible target domains. All references to the same original ID change together, in one editor undo group. **Save** the project to retain the mapping.
- **Create helper** requires HA administrator rights and a supported `create` definition. Review the name and confirm explicitly. Boolean → `input_boolean`, number → `input_number`, text → `input_text`; fixed initial value is applied once. Map computed/ambiguous definitions manually.
- Created HA helpers remain after closing/cancelling the import dialog. Without HA, current values and helper creation are unavailable. Use **Refresh** to update the display. Runtime READ/WRITE permissions are unchanged; review them before starting.

## Français

Depuis **0.1.150**, Blocks JS accepte le XML d’un espace Blockly, un bloc exporté seul, les fichiers JavaScript contenant les données Blockly et les objets de scripts ioBroker JSON, y compris les listes et les objets indexés par `script.js.*`. Choisir explicitement un script si plusieurs scripts Blockly sont présents. Limites : 1 Mo et 100 scripts par fichier. Le JavaScript seul n’est jamais exécuté ni converti en blocs ; les archives ZIP ne sont pas importées.

Activer le **mode expert** dans le menu du projet. Ouvrir les outils experts pour coller un export ioBroker ou importer des blocs, puis vérifier l’import. Les blocs désactivés des anciennes et nouvelles versions Blockly restent désactivés ; repliage, commentaires et données des blocs sont conservés. Vérifier les blocs non pris en charge et les associations manquantes. L’import crée un nouveau brouillon sans écraser les projets existants.

Ouvrir **Points de données virtuels · Arborescence** dans la vérification d’import ou **Points de données virtuels** près de **ID d’entité** dans Blocks JS. L’arbre couvre les ID importés `0_userdata.0.*` et `javascript.<instance>.*` : nom, type reconnu, valeur HA actuelle et entité associée. La valeur initiale est distincte de la valeur actuelle. Les variables de projet et les nouveaux points définis dans Studio ne font pas partie de cet arbre d’import.

- Rechercher par nom, ID d’origine ou entité HA ; développer/replier les branches individuellement ou toutes ensemble. Le filtre des associations manquantes inclut les cibles contradictoires ou incompatibles.
- **Associer** ouvre la sélection d’entités HA avec les types compatibles. Toutes les références au même ID sont modifiées ensemble, en une étape d’annulation. **Enregistrer** le projet pour conserver l’association.
- **Créer un assistant** nécessite un administrateur HA et une définition `create` prise en charge. Vérifier le nom et confirmer explicitement. Booléen → `input_boolean`, nombre → `input_number`, texte → `input_text` ; valeur initiale fixe appliquée une fois. Associer manuellement les définitions calculées/ambiguës.
- Les assistants HA créés restent après fermeture/annulation du dialogue. Sans connexion HA, valeurs actuelles et création sont indisponibles. **Actualiser** recharge l’affichage. Les autorisations READ/WRITE restent inchangées ; les vérifier avant le démarrage.
