# Beim Projektstart / When project starts / Au démarrage du projet

## Deutsch

### Praxistest und Entitätswerte · 1. Dezember 2026

Der Nutzer hat **Beim Projektstart** im Projekt „teich fake“ erfolgreich geprüft: Der aktuelle Schalterwert wird beim Start ausgewertet und die zugehörigen Sensoren erhalten die vorgesehenen Werte. Im gezeigten Aufbau setzt die Pumpenprüfung bei wahr `150`, bei falsch `0`; die Lampenprüfung setzt entsprechend `16` oder `0`. Der Nutzer bestätigte: „funktioniert sauber“. Dies ist ein Nutzer-Praxistest, kein zusätzlicher automatisierter Test.

Home Assistant liefert für Schalter die Zustände `on` und `off`. Die Blocks-JS-Bausteine unterscheiden sich:

| Baustein | Ergebnis bei eingeschaltetem Schalter | Ergebnis bei ausgeschaltetem Schalter | Passender Vergleich |
| --- | --- | --- | --- |
| **Wert von Entität** | `true` (wahr) | `false` (falsch) | wahr / falsch |
| **Zustand von Entität** | `"on"` | `"off"` | Text on / off |

Die Umwandlung erfolgt in Logic Studio, nicht in der Entität. „Nach Logikwert“ ist bei diesem Schalterwert nicht nötig, darf aber bleiben. Einen booleschen Wert nicht mit dem Text `on` oder `off` vergleichen. Diese Zuordnung gilt für die genannten Schalterzustände, nicht pauschal für alle Sensorwerte.

Für die Initialisierung die Prüfungen und Aktionen in **Beim Projektstart** einhängen. Nach Änderungen **Speichern → Stoppen → Play**. Die Option **Beim Start der App ausführen** aktiviert den gespeicherten App-Autostart. Spätere Schalteränderungen benötigen einen separaten Änderungsauslöser. Debug im Zweig läuft nur, wenn dessen Bedingung erfüllt ist; Debug unter dem gesamten Falls-/Sonst-Block liest nach der bestätigten Sensor-Ausgabe.

Blocks JS: **Trigger → Beim Projektstart**, Aktionen in den Block einhängen.
Beispiel: Zustand eines Schalters lesen, bei `on` den Test-Sensor auf `1`, sonst
auf `0` setzen und danach den Sensorzustand protokollieren. Dies läuft einmal
pro Play-/Autostart. Zustandsänderungen anschließend mit einem separaten
Änderungsauslöser behandeln. Startwerte stammen aus der aktuellen HA-Verbindung;
READ und WRITE müssen wie bisher freigegeben sein. Der Init-Block erteilt keine
zusätzlichen Rechte. Sensorwerte können von ihrer Integration überschrieben werden.

Blocks A: **Auslöser → Beim Projektstart** in **Wenn** der nativen Automation,
Aktionen in **Dann**. Das YAML nutzt `trigger: homeassistant`, `event: start`.
Die Automation muss in HA eingerichtet und aktiviert sein. Dieser native Start
ist ein HA-Start, kein Start beim Öffnen des Blocks-A-Editors, App-Neustart oder
Neuladen von Automationen. Die native Reihenfolge der Aktionen bleibt erhalten.

## English

### Practical test and entity values · 1 December 2026

The user successfully tested **When project starts** in the “teich fake” project: the current switch value is evaluated at startup and the associated sensors receive the intended values. In the shown setup, the pump check sets `150` for true and `0` for false; the lamp check sets `16` or `0`, respectively. The user confirmed that it works correctly. This is a user-reported practical test, not an additional automated test.

Home Assistant reports switch states as `on` and `off`. The Blocks JS blocks expose them differently:

| Block | Switch on | Switch off | Matching comparison |
| --- | --- | --- | --- |
| **Value of entity** | `true` | `false` | true / false |
| **State of entity** | `"on"` | `"off"` | text on / off |

Logic Studio performs the conversion; the entity itself is unchanged. “Convert to boolean” is unnecessary for this switch value but may remain. Do not compare a boolean value with the text `on` or `off`. This mapping applies to these switch states, not to all sensor values.

Place initialization checks and actions inside **When project starts**. After editing, **Save → Stop → Play**. **Run when the app starts** enables saved app autostart. Use a separate change trigger for later switch changes. Debug inside a branch runs only when its condition matches; debug after the complete If/Else block reads after the confirmed sensor write.

Blocks JS: **Trigger → When project starts**, attach initialization actions.
Read a switch's current state, set a test sensor to `1` for `on` or otherwise
`0`, then log the sensor state. This runs once per Play/autostart. Use a separate
change trigger for later changes. Existing READ/WRITE permissions still apply;
the block grants no new access. An integration may overwrite its sensor state.

Blocks A: **Triggers → When project starts** in the native automation trigger
input; actions go into its action input. Export uses `trigger: homeassistant`,
`event: start`. Save and enable the automation in HA. This is HA startup, not
opening the editor, restarting the app or reloading automations.

## Français

### Test pratique et valeurs des entités · 1er décembre 2026

L’utilisateur a testé avec succès **Au démarrage du projet** dans le projet « teich fake » : la valeur actuelle de l’interrupteur est évaluée au démarrage et les capteurs associés reçoivent les valeurs prévues. Dans la configuration montrée, la vérification de la pompe définit `150` pour vrai et `0` pour faux ; celle de la lampe définit respectivement `16` ou `0`. L’utilisateur a confirmé le bon fonctionnement. Il s’agit d’un test pratique rapporté par l’utilisateur, pas d’un test automatisé supplémentaire.

Home Assistant fournit les états `on` et `off` des interrupteurs. Les blocs de Blocks JS les exposent différemment :

| Bloc | Interrupteur allumé | Interrupteur éteint | Comparaison adaptée |
| --- | --- | --- | --- |
| **Valeur de l’entité** | `true` (vrai) | `false` (faux) | vrai / faux |
| **État de l’entité** | `"on"` | `"off"` | texte on / off |

La conversion est effectuée par Logic Studio ; l’entité reste inchangée. La conversion en booléen est inutile pour cette valeur d’interrupteur, mais peut rester. Ne pas comparer un booléen au texte `on` ou `off`. Cette correspondance concerne ces états d’interrupteur, pas toutes les valeurs des capteurs.

Placer les vérifications et actions d’initialisation dans **Au démarrage du projet**. Après modification : **Enregistrer → Arrêter → Play**. **Exécuter au démarrage de l’application** active le démarrage automatique enregistré. Un déclencheur de changement séparé est nécessaire pour les changements ultérieurs. Le débogage dans une branche ne s’exécute que si sa condition est remplie ; après le bloc Si/Sinon complet, il lit la valeur après confirmation de l’écriture du capteur.

Blocks JS : **Trigger → Au démarrage du projet**, puis ajouter les actions.
Lire l’état actuel d’un interrupteur, définir un capteur de test à `1` pour `on`
ou sinon à `0`, puis journaliser sa valeur. Une exécution par Play/démarrage
automatique. Utiliser un déclencheur de changement séparé pour la suite.
Les autorisations READ/WRITE existantes restent nécessaires. Le bloc n’accorde
aucun nouvel accès. Une intégration peut remplacer la valeur du capteur.

Blocks A : placer **Au démarrage du projet** dans les déclencheurs de
l’automatisation native, puis les actions dans la séquence normale. Le YAML
utilise `trigger: homeassistant`, `event: start`. Enregistrer et activer dans HA.
Il s’agit du démarrage de HA, pas de l’ouverture de l’éditeur, du redémarrage de
l’application ou du rechargement des automatisations.
