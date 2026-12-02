# Projektvariablen und Funktionen · DE / EN / FR

## Deutsch

Seit **0.1.149** sind die Vorschläge 15 und 16 abgeschlossen.

**Auf .193 erfolgreich geprüft (02.12.2026):** 33.25 nach echtem App-Neustart wiederhergestellt, flüchtige Variable wieder 0. Benannter Funktionsaufruf und native HA/Jinja-Ausdrücke korrekt. Alle 79 bisherigen Projekte, Ordner und Optionen unverändert; eigenes Beispiel gestoppt, ohne Autostart. 239 Node- und 18 Server-Tests erfolgreich. Keine Geräteaktionen oder HA-Zustandsschreibaufträge.

**Variablen → Projektvariable laden / anlegen, speichern, lesen.** Eigene Namen im Format `zaehler`, maximal 48 ASCII-Zeichen, beginnend mit einem Kleinbuchstaben. Normale Blockly-Variablen werden nicht automatisch gespeichert.

**Blocks JS:** Erst laden/anlegen, anschließend lesen oder speichern. Zahlen einschließlich 0.5 und 33.25, Text, wahr/falsch und null. „Dauerhaft“ erhält den Wert über Projekt- und App-Neustarts. Der Startwert gilt nur bei einem neuen Namen. Ohne Haken beginnt jeder Projektlauf neu. Kein HA-Helfer, keine Entität und keine zusätzliche Freigabe erforderlich. 64 Namen pro Projekt, Text maximal 4096 Zeichen, gespeichertes Dokument maximal 64 KiB. Schreibvorgänge werden nacheinander bestätigt; ein anschließendes Lesen sieht den gespeicherten Wert. Ein geänderter Name oder eine Projektkopie erhält einen eigenen Speicher. Derselbe Projektname nach Umbenennen behält seinen Speicher, solange die Projekt-ID gleich bleibt. Export/Import überträgt Bausteine und Startwerte, keine gespeicherten Laufzeitwerte. Keine Geheimnisse darin speichern.

```javascript
await ha.defineVariable('zaehler', 0, true);
await ha.setVariable('zaehler', Number(ha.getVariable('zaehler')) + 0.5);
log(ha.getVariable('zaehler'));
```

**Blocks A:** Vorhandenen `input_text`-Helfer über die HA-Auswahl zuordnen. Ein eigener Helfer pro unabhängigem Wert/Projekt, maximale Länge 255, ohne YAML-`initial`, damit HA wiederherstellt. Laden liest JSON aus dem Helfer und setzt die lokale HA-Variable; bei leerem/ungültigem Helfer gilt der angeschlossene Startwert. Speichern schreibt den angeschlossenen Wert als JSON; danach erneut laden, wenn die lokale Variable aktualisiert werden soll. JSON-Anführungszeichen zählen zur Helferlänge. Der Helfer wird nicht automatisch angelegt; die erzeugte HA-Automation benötigt Zugriff darauf.

**Funktionen:** Die vorhandenen nativen Blockly-Funktionsblöcke verwenden: Namen am Block bearbeiten, benannte Eingänge über das Zahnrad hinzufügen, Parameter mit Variablenblöcken lesen und einen Rückgabewert anschließen. Der passende Aufruf erscheint in derselben Kategorie; die Argumente stehen mit Namen am Aufruf. Blocks JS unterstützt Aktionen und asynchrone Aufrufe; nachfolgende Blöcke warten auch innerhalb eigener Funktionen auf Speicherbestätigungen. Blocks A exportiert Wertfunktionen als native Jinja-Ausdrücke ohne Aktionen und ohne Rekursion (höchstens acht eindeutige ASCII-Parameter). Aktionsfunktionen ohne Rückgabewert bleiben verfügbar. Funktionsdefinitionen sind projektbezogen; für JS/TS stehen zusätzlich die vorhandenen gemeinsamen Skriptbibliotheken bereit.

## English

Since **0.1.149**, proposals 15 and 16 are complete.

**Successfully verified on .193 (2026-12-02):** 33.25 restored after an actual app restart, volatile variable reset to 0. Correct named function call and native HA/Jinja expressions. All 79 existing projects, folders and options unchanged; own example stopped without autostart. 239 Node and 18 server tests passed. No device actions or HA state writes.

**Variables → Load / define project variable, save, read.** Names such as `counter`: at most 48 ASCII characters, starting with a lowercase letter. Ordinary Blockly variables are not persisted automatically.

**Blocks JS:** Define/load before reading or saving. Supports finite numbers including decimals, text, booleans and null. With “persistent” checked, values survive project/app restarts; initial value only applies to a new name. Unchecked variables start fresh each run. No HA helper, entity or added permission. At most 64 names per project, text 4096 characters and storage 64 KiB. Writes are acknowledged in sequence, so subsequent reads see confirmed values. Renaming a key or copying a project starts separate storage; renaming a project retains storage when its ID stays unchanged. Export/import transfers blocks and initial values, not stored runtime values. Do not store secrets. JS/TS example above.

**Blocks A:** Select an existing `input_text` helper through the HA picker. Use a separate helper per independent value/project; maximum length 255, without YAML `initial` for HA restoration. Load reads JSON and sets the local HA variable; empty/invalid helper uses the supplied initial value. Save writes JSON; load again afterwards to refresh the local variable. JSON quotes count towards the helper limit. Helpers are not created automatically; the exported HA automation must have access.

**Functions:** Existing native Blockly definition/call blocks: edit name, add named inputs with the gear, read parameters using variable blocks and connect a return value. Calls appear in the same category with named arguments. Blocks JS supports actions and awaited asynchronous calls, including variable storage inside functions. Blocks A expands value functions into native Jinja, without actions or recursion, up to eight unique ASCII parameters. Action functions without a return remain available. Definitions belong to the project; JS/TS can additionally use existing shared script libraries.

## Français

Depuis **0.1.149**, les propositions 15 et 16 sont terminées.

**Vérifié avec succès sur .193 (02.12.2026) :** 33.25 restauré après un véritable redémarrage de l’app, variable volatile remise à 0. Appel de fonction nommé et expressions natives HA/Jinja corrects. Les 79 projets existants, dossiers et options sont inchangés ; exemple arrêté sans démarrage automatique. 239 tests Node et 18 tests serveur réussis. Aucune commande physique ni écriture d’état HA.

**Variables → Charger / définir une variable du projet, enregistrer, lire.** Nom tel que `compteur` : 48 caractères ASCII maximum, première lettre minuscule. Les variables Blockly ordinaires ne sont pas sauvegardées automatiquement.

**Blocks JS :** charger/définir avant lecture ou écriture. Nombres finis, décimales incluses, textes, booléens et null. Option persistante : conservation après redémarrage du projet/de l’app ; valeur initiale seulement pour un nouveau nom. Sans cette option : nouveau départ à chaque exécution. Sans assistant HA, entité ou autorisation supplémentaire. 64 noms par projet, textes de 4096 caractères et document de 64 KiB maximum. Écritures confirmées dans l’ordre ; la lecture suivante voit la valeur confirmée. Nouveau nom de clé ou copie du projet : stockage indépendant ; renommer le projet conserve le stockage si son identifiant reste identique. Export/import : blocs et valeurs initiales uniquement, sans valeurs d’exécution enregistrées. Ne pas enregistrer de secrets. Exemple JS/TS ci-dessus.

**Blocks A :** choisir un assistant `input_text` existant via le sélecteur HA. Un assistant par valeur/projet indépendant, longueur maximale 255, sans YAML `initial` pour restauration HA. Charger lit le JSON et définit la variable locale ; assistant vide/invalide : valeur initiale fournie. Enregistrer écrit le JSON ; recharger ensuite pour actualiser la variable locale. Les guillemets JSON comptent dans la limite. Aucun assistant créé automatiquement ; accès requis pour l’automatisation HA exportée.

**Fonctions :** blocs Blockly natifs de définition/appel : modifier le nom, ajouter les entrées nommées via engrenage, lire les paramètres avec les blocs de variable et connecter le retour. Appels proposés dans la même catégorie avec arguments nommés. Blocks JS : actions et appels asynchrones attendus, y compris sauvegarde de variables dans les fonctions. Blocks A : développement en Jinja natif, sans actions ni récursion pour les fonctions de valeur, huit paramètres ASCII distincts maximum. Fonctions d’action sans retour conservées. Définitions propres au projet ; bibliothèques de scripts partagées également disponibles en JS/TS.
