# STATE_OUT und Startbereitschaft / Sensor output and startup / Sortie capteur et démarrage

## Deutsch

Ab **0.1.151** bietet `STATE_OUT` den Ausgangsmodus **Sensorzustand** (`SENSOR_STATE`). Einen vorhandenen `sensor.*` über die HA-Auswahl wählen und einen Zahlenausgang an `IN` verbinden. `0.5`, `33.25`, negative Zahlen und der Zahlenwert `0` bleiben unverändert; ungültige Zahlen wie NaN/Infinity werden abgelehnt. Der Eingang ist `REAL`; `INT` lässt sich ebenfalls verbinden. Attribute wie Name, Einheit und Geräteklasse bleiben erhalten.

Voraussetzungen in den App-Einstellungen: `homeassistant_api: true` ist bereits im Paket gesetzt. Unter **WRITE – einzelne Ziele** die Sensor-ID freigeben, oder die vorhandene Freigabe **WRITE – alle Ziele** verwenden. READ allein reicht nicht. Für Eingänge zusätzlich READ freigeben; WRITE schließt das Lesen dieses Ziels bereits ein. Kein zusätzlicher EVENT-/MQTT-Schalter und keine Löschintegration nötig. Entitätsauswahl erteilt keine Freigabe. Die App muss laufen, der Zielsensor bereits vorhanden sein. Die Zustandsänderung ist kein Gerätebefehl; Integrationen oder ein HA-Neustart können sie ersetzen.

`STATE_OUT` besitzt zusätzlich `EN` (BOOL). Ohne Verbindung gilt weiterhin `TRUE`; alte Pläne arbeiten unverändert. Mit `FALSE` wird nicht geschrieben.

- **HA_READY / HA bereit:** `Q` zeigt den abgefragten HA-Core-Status `RUNNING`. Dies garantiert nicht die Erreichbarkeit jedes einzelnen Geräts. In der Simulation gilt der Demowert. Native YAML-Ausgabe dieses Bausteins wird ausdrücklich abgelehnt; im JavaScript-Export muss der Host `isHAReady()` bereitstellen.
- **PROJECT_START / Beim Projektstart:** ein `Q`-Impuls beim Start der Plan-Runtime, erst nach `RUNNING` und verfügbaren `STATE_IN`-Entitäten. `Q` an `STATE_OUT.EN`, Zahl oder Rechnung an `IN` anschließen. Der Impuls bleibt bis zum bestätigten Schreiben erhalten. Nach Erfolg kein weiterer Impuls bei Zustandsänderungen oder Wiederverbindung. Ein expliziter Projektneustart initialisiert neu.

Für eine Initialisierung beispielsweise `CONST REAL 33.25 → STATE_OUT.IN` und `PROJECT_START.Q → STATE_OUT.EN`. Der Ausgang verwendet **Sensorzustand** und eine eigene Test-Sensor-ID. Für dauernde Berechnung `EN` frei lassen. Die Live-Runtime wartet auf die Schreibbestätigung, verarbeitet überlappende Auswertungen nacheinander und schreibt unveränderte Ausgaben nicht erneut. Fehler erscheinen in der Diagnose.

Blocks JS **Beim Projektstart** wartet jetzt ebenfalls vor seiner ersten Bedingung auf `RUNNING` und die verwendeten Zustände (maximal 60 Sekunden, danach sichtbarer Fehler). Sensoren, die der Startblock selbst initialisiert, werden nicht als bereits gültige Eingangswerte vorausgesetzt. Ein teilweise ausgeführter Blockly-Start wird nicht blind wiederholt. Native Blocks A behalten ihren HA-Startauslöser.

YAML-Export für Sensorzustände verwendet die bestehende Studio-Ereignisbrücke: Die App muss laufen und WRITE erlauben; ein abgesendetes Ereignis ist keine synchrone Schreibbestätigung. JavaScript-Export benötigt einen `setSensorState(entity, value)`-Host, der sein Promise erst nach HA-Bestätigung erfüllt. PROJECT_START erfordert beim nativen Export eine Automation; im JavaScript-Host wird das boot-Flag bereitgestellt. Keine Zugangsdaten im Export. Die Simulation schreibt nicht nach HA.

## English

**0.1.151** adds **Sensor state** (`SENSOR_STATE`) to `STATE_OUT`. Select an existing `sensor.*` using the HA picker and connect a numeric output to `IN` (REAL, also accepts INT). Values such as `0.5`, `33.25`, negative numbers and numeric zero are preserved; NaN/Infinity are rejected. Existing attributes remain intact.

The package already enables `homeassistant_api`. Allow the sensor under **WRITE – individual targets**, or use an existing **WRITE – allow all targets** permission. READ alone is insufficient. Inputs require READ; WRITE already includes reading that target. No extra EVENT/MQTT permission or deletion integration is required. Selection never grants access. The app must run and the sensor must exist. This changes HA state, without sending a device command; an integration or HA restart may replace it.

`STATE_OUT.EN` is BOOL and defaults to TRUE, preserving existing plans. FALSE suppresses writes. **HA_READY** outputs whether core reports `RUNNING`, not whether every device is online; simulation uses its demo setting. Native YAML export is rejected for HA_READY; JavaScript hosts provide `isHAReady()`.

**PROJECT_START** produces one pulse after core is RUNNING and all STATE_IN inputs are available. Connect `Q → STATE_OUT.EN`, with the calculation or `CONST REAL 33.25 → IN`. The pulse is consumed only after confirmed writes. Reconnection or input changes do not repeat it; explicitly restarting the project initializes again. Leaving EN unconnected preserves continuous output. Runtime writes await confirmation, overlapping scans are serialized, unchanged outputs are skipped and errors are reported.

Blocks JS **When project starts** now waits before its first condition for RUNNING and required states, for up to 60 seconds with a visible timeout error. Sensors initialized by that body are not required to have a valid prior value. A partially executed Blockly initialization is never blindly replayed. Native Blocks A retain their HA startup trigger.

Sensor YAML export uses the existing Studio event bridge and requires the running app and WRITE permission; firing an event is not synchronous confirmation. JavaScript export requires `setSensorState(entity, value)` resolving after confirmation. PROJECT_START native export requires an automation; the runtime/JavaScript host supplies the boot flag. Credentials are excluded; simulation never writes to HA.

## Français

**0.1.151** ajoute **État du capteur** (`SENSOR_STATE`) à `STATE_OUT`. Choisir un `sensor.*` existant dans le sélecteur HA et relier une sortie numérique à `IN` (REAL, accepte aussi INT). `0.5`, `33.25`, les nombres négatifs et zéro sont conservés ; NaN/Infinity sont refusés. Les attributs existants restent intacts.

Le paquet active déjà `homeassistant_api`. Autoriser l’ID dans **WRITE – cibles individuelles**, ou utiliser une autorisation globale WRITE existante. READ seul ne suffit pas. Les entrées nécessitent READ ; WRITE inclut déjà la lecture de sa cible. Aucune autorisation EVENT/MQTT supplémentaire ni intégration de suppression n’est nécessaire. La sélection n’accorde aucun accès. L’application doit fonctionner et le capteur doit exister. Le changement d’état n’est pas une commande matérielle ; une intégration ou un redémarrage HA peut remplacer la valeur.

`STATE_OUT.EN` est BOOL, avec TRUE par défaut pour préserver les anciens plans. FALSE empêche l’écriture. **HA_READY** indique si le cœur est `RUNNING`, sans garantir la disponibilité de chaque appareil ; la simulation utilise sa valeur de démonstration. Son export YAML natif est refusé ; un hôte JavaScript fournit `isHAReady()`.

**PROJECT_START** émet une impulsion après RUNNING et disponibilité des entrées STATE_IN. Relier `Q → STATE_OUT.EN` et un calcul ou `CONST REAL 33.25 → IN`. L’impulsion n’est consommée qu’après confirmation des écritures. Une reconnexion ou un changement d’entrée ne la répète pas ; un redémarrage explicite du projet réinitialise. Sans connexion EN, la sortie reste continue. Les écritures attendent la confirmation ; les évaluations simultanées sont sérialisées, les sorties inchangées ignorées et les erreurs signalées.

Blocks JS **Au démarrage du projet** attend maintenant RUNNING et les états requis avant sa première condition, pendant au maximum 60 secondes puis signale une erreur. Les capteurs initialisés par ce bloc n’ont pas besoin d’une valeur préalable valide. Une initialisation Blockly partiellement exécutée n’est jamais répétée aveuglément. Blocks A conserve son déclencheur HA natif.

L’export YAML utilise le pont événementiel Studio existant : application active et WRITE requis ; l’événement ne confirme pas l’écriture de façon synchrone. L’export JavaScript nécessite `setSensorState(entity, value)` résolu après confirmation. L’export natif de PROJECT_START nécessite une automatisation ; la runtime/l’hôte JavaScript fournit le drapeau boot. Aucun identifiant secret dans l’export ; la simulation n’écrit pas dans HA.
