# Textvorlagen / Text templates / Modèles de texte

## Deutsch

Ab **0.1.147**: **Text → Textvorlage** in Blocks A und Blocks JS. Beispiel: `Die Leistung beträgt {leistung} W` mit dem Eingang `leistung = 33.25` ergibt `Die Leistung beträgt 33.25 W`.

1. Vorlage eintragen und am Eingang einen eindeutigen Namen vergeben, ohne Klammern.
2. Zahlen-, Text- oder Entitätswert anschließen. Für unverändertes `on`/`off` **Zustand von Entität** verwenden; **Wert von Entität** liefert bei diesen Zuständen wahr/falsch.
3. Über das **Zahnrad** weitere benannte Werte hinzufügen, entfernen oder umsortieren. Name und angeschlossener Wert bleiben beim Umsortieren zusammen. Namen sind groß-/kleinschreibungsabhängig: Buchstaben A–Z/a–z, Ziffern und Unterstrich, keine Ziffer am Anfang; maximal 64 Zeichen. Doppelte Namen werden beim Erzeugen abgewiesen.
4. Fehlende Namen bleiben als `{name}` sichtbar. `null`/`undefined` ergeben leeren Text, 0 bleibt `0`, falsch wird `false`, wahr wird `true`. Ein Platzhalter darf mehrfach vorkommen. Eingesetzte Texte werden nicht erneut als Vorlage ausgewertet.
5. `{{` und `}}` stehen für einzelne literale Klammern: `{{leistung}}` ergibt `{leistung}`. Keine Jinja-/JavaScript-Codeausführung aus der Vorlage. Formatierung/Rundung vorher mit den vorhandenen Text-/Zahlenbausteinen erledigen.

**Blocks JS und JS/TS:** `ha.templateText('Leistung {w} W, Zustand {s}', {w: 33.25, s: 'on'})`. Bis zu 32 Werte, 8192 Vorlagenzeichen und 32768 Ergebniszeichen. Unterstützt Text, endliche Zahlen, Boolean und null/undefined; Objekte/Listen, Getter und reservierte Objektnamen werden abgewiesen. Nur eigene benannte Eigenschaften werden gelesen. Keine HA-Verbindung oder Freigabe für diese reine Textoperation erforderlich; angeschlossene Entitätsleser behalten ihre READ-Prüfung.

**Blocks A:** exportiert native HA/Jinja-Ausdrücke für Text, Zahlen, Boolean und null. Keine zusätzliche Integration oder laufende Studio-Runtime für die Textvorlage erforderlich. Die Werte werden nach HA/Jinja-Regeln in Text umgewandelt; die oben genannten Ergebnisgrenzen gelten für JS/TS. Die Vorlage einmal beim Erreichen auswerten; für spätere Änderungen einen Trigger verwenden. Bestehende Projekte und Optionen werden nicht verändert.

## English

Since **0.1.147**: **Text → Text template** in Blocks A and Blocks JS. Example: `Power is {power} W` with `power = 33.25` produces `Power is 33.25 W`.

1. Enter a template and give each input a unique name without braces.
2. Connect a number, text or entity value. Use **State of entity** for unchanged `on`/`off`; **Value of entity** converts those states to true/false.
3. Add, remove or reorder named values through the **gear**. Names move with their connected values. Names are case-sensitive: A–Z/a–z, digits and underscore, no leading digit; at most 64 characters. Duplicate names are rejected during generation.
4. Missing names stay visible as `{name}`. `null`/`undefined` produce empty text; zero stays `0`, booleans become `false`/`true`. Placeholders may repeat. Inserted text is never processed as another template.
5. `{{` and `}}` escape literal braces: `{{power}}` produces `{power}`. No Jinja/JavaScript execution from template text. Format or round values with the existing text/number blocks first.

**Blocks JS and JS/TS:** `ha.templateText('Power {w} W, state {s}', {w: 33.25, s: 'on'})`. Up to 32 values, 8192 template characters and 32768 output characters. Supports text, finite numbers, booleans and null/undefined; objects/arrays, getters and reserved object names are rejected. Only own named properties are read. This pure text operation needs no HA connection or permission; connected entity readers retain their READ checks.

**Blocks A:** exports native HA/Jinja expressions for text, numbers, booleans and null. No extra integration or running Studio runtime is needed for templates. HA/Jinja rules apply when converting values to text; the output limits above apply to JS/TS. Evaluated when reached; use a trigger for subsequent changes. Existing projects and options are preserved.

## Français

Depuis **0.1.147** : **Texte → Modèle de texte** dans Blocks A et Blocks JS. Exemple : `Puissance {puissance} W` avec `puissance = 33.25` donne `Puissance 33.25 W`.

1. Saisir le modèle et donner à chaque entrée un nom unique sans accolades.
2. Connecter un nombre, un texte ou une valeur d’entité. **État de l’entité** conserve `on`/`off` ; **Valeur de l’entité** les convertit en vrai/faux.
3. Ajouter, supprimer ou réordonner les valeurs via l’**engrenage**. Le nom reste associé à sa valeur connectée. Noms sensibles à la casse : A–Z/a–z, chiffres et souligné, sans chiffre initial ; au plus 64 caractères. Doublons refusés lors de la génération.
4. Les noms absents restent visibles sous la forme `{name}`. `null`/`undefined` donnent du texte vide ; zéro reste `0`, les booléens deviennent `false`/`true`. Un paramètre peut se répéter. Le texte inséré n’est jamais réinterprété comme modèle.
5. `{{` et `}}` donnent des accolades littérales : `{{puissance}}` donne `{puissance}`. Aucune exécution Jinja/JavaScript depuis le texte. Formater ou arrondir les valeurs avec les blocs existants au préalable.

**Blocks JS et JS/TS :** `ha.templateText('Puissance {w} W, état {s}', {w: 33.25, s: 'on'})`. Au plus 32 valeurs, 8192 caractères de modèle et 32768 caractères de résultat. Texte, nombres finis, booléens et null/undefined acceptés ; objets/listes, accesseurs et noms d’objet réservés refusés. Seules les propriétés propres nommées sont lues. Cette opération textuelle ne nécessite ni connexion HA ni autorisation ; les lecteurs d’entités connectés conservent leurs contrôles READ.

**Blocks A :** exporte des expressions HA/Jinja natives pour texte, nombres, booléens et null. Sans intégration supplémentaire ni moteur Studio actif. Conversion selon les règles HA/Jinja ; les limites de résultat ci-dessus concernent JS/TS. Évaluation lorsque le bloc est atteint ; utiliser un déclencheur pour les changements ultérieurs. Projets et options existants conservés.
