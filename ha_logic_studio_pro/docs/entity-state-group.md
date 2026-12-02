# Mehrere Entitäten auf einen Zustand prüfen · 0.1.144

## DE

In **Blocks JS → Logik → Entitäten prüfen** die Entitäten mit der HA-Suche mehrfach auswählen. Zwischen **alle**, **mindestens eine** und **keine** wählen und den exakten Zustandstext eintragen, beispielsweise `on`, `off` oder `halb`. Das Ergebnis ist ein Logikwert für falls/sonst. Beispiel: Pumpe und Lampe beide `off` → alle ist wahr; nur eine `off` → mindestens eine ist wahr; beide `on` → keine ist wahr.

1–100 Entitäten; doppelte IDs werden zusammengefasst. Leer oder ungültig ist ein Eingabefehler. Fehlt eine gewählte Entität oder ist sie `unknown`/`unavailable`, ergibt **jeder Modus falsch**, auch „keine“. READ muss für alle ausgewählten Entitäten freigegeben sein. Der Baustein liest Zustände und schaltet nichts. Er prüft beim Erreichen im Ablauf; für spätere Änderungen einen passenden Trigger verwenden. `on`/`off` sind hier Zustandstexte, keine wahr/falsch-Werte.

In JavaScript und TypeScript: `ha.entitiesMatch(['switch.pumpe', 'switch.lampe'], 'off', 'all')`. Modi: `all` (Standard), `any`, `none`. Vergleiche beachten Groß-/Kleinschreibung. Blocks A nutzt weiterhin seine nativen Zustandsbedingungen mit UND/ODER/NICHT; der neue Baustein gehört zu Blocks JS.

## EN

In **Blocks JS → Logic → Check entities**, select multiple entities using the HA search, choose **all**, **at least one** or **none**, and enter exact state text such as `on`, `off` or `half`. The result is a Boolean for if/else. Example: both pump and light `off` → all is true; only one `off` → at least one is true; both `on` → none is true.

1–100 entities; duplicate IDs are merged. Empty or invalid selections are input errors. If any selected entity is missing or `unknown`/`unavailable`, **every mode returns false**, including none. READ must permit every selected entity. The block only reads states; it never switches devices. It checks when reached; use a suitable trigger for subsequent changes. Here `on`/`off` are state text, not true/false values.

JavaScript and TypeScript: `ha.entitiesMatch(['switch.pump', 'switch.light'], 'off', 'all')`. Modes: `all` (default), `any`, `none`. Comparisons are case-sensitive. Blocks A retains native state conditions with AND/OR/NOT; the new block belongs to Blocks JS.

## FR

Dans **Blocks JS → Logique → Vérifier des entités**, sélectionner plusieurs entités avec la recherche HA, choisir **toutes**, **au moins une** ou **aucune**, puis saisir le texte d’état exact, par exemple `on`, `off` ou `moitié`. Le résultat est un booléen pour si/sinon. Exemple : pompe et lampe toutes deux `off` → toutes est vrai ; une seule `off` → au moins une est vrai ; toutes deux `on` → aucune est vrai.

1 à 100 entités ; les identifiants en double sont regroupés. Une sélection vide ou invalide est une erreur de saisie. Si une entité sélectionnée est absente ou `unknown`/`unavailable`, **chaque mode renvoie faux**, y compris aucune. READ doit autoriser chaque entité. Le bloc lit les états sans commander les appareils. Il vérifie à cet instant ; utiliser un déclencheur adapté pour les changements suivants. Ici `on`/`off` sont des textes d’état, pas des valeurs vrai/faux.

JavaScript et TypeScript : `ha.entitiesMatch(['switch.pompe', 'switch.lampe'], 'off', 'all')`. Modes : `all` (par défaut), `any`, `none`. La comparaison respecte la casse. Blocks A conserve ses conditions natives avec ET/OU/NON ; le nouveau bloc appartient à Blocks JS.
