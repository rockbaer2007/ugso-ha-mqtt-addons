# Beim Projektstart / When project starts / Au démarrage du projet

## Deutsch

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
