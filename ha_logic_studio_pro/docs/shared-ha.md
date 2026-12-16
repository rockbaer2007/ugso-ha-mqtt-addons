# Gemeinsame HA-Verbindung / Shared HA connection / Connexion HA partagée

## Deutsch

Ab **0.1.152** startet die HA-App einen dauerhaften Verbindungsdienst, auch wenn
kein Projekt läuft. JavaScript, TypeScript, Blocks JS, Funktionsplan und die
Sensorzustand-Brücke teilen eine authentifizierte HA-WebSocket-Verbindung,
ein aktuelles Zustandsabbild und die Abfrage von HA `RUNNING`.

Jedes Projekt behält seine eigene Ausführungsumgebung, Timer und Fehlerbehandlung.
Ein Projektstopp beendet die gemeinsame Verbindung nicht. Der Browser darf
geschlossen sein. Nur bereits für Autostart markierte Projekte starten automatisch.

- Ein Projekt verbindet sich erst nach HA `RUNNING` und dem vollständigen ersten
  Zustandsabbild. Eine feste Startverzögerung ist nicht nötig.
- **Beim Projektstart** wartet weiterhin zusätzlich auf die darin benötigten
  Eingangszustände. Fehlende Entitäten, `unknown` und `unavailable` gelten nicht
  als bereit; `off`, `false` und `0` sind gültig. Das bisherige Zeitlimit dieser
  zusätzlichen Entitätsprüfung bleibt erhalten.
- **HA_READY**, **PROJECT_START** und **STATE_OUT** behalten ihre Anschlüsse und
  Bedeutungen. `RUNNING` bestätigt nicht die Erreichbarkeit jedes physischen Geräts.
- Nach einer Trennung werden Zustände neu geladen und Abonnements wiederhergestellt.
  Unbestätigte Schaltbefehle werden nicht automatisch wiederholt. Ein erfolgreicher
  Projektstart wird nicht nochmals ausgeführt.
- Die Anzeige links zeigt Bereitschaft, Verbindung oder Warten auf HA-Start.
  `api/ha-runtime` enthält nur Status und Zähler, keine Zugangsdaten.

Projekte, IDs, Ordner, Optionen und Autostart-Auswahl bleiben erhalten. READ-,
WRITE-, EVENT- und MQTT-Freigaben werden weiterhin geprüft, auch am zentralen
Dienst. Sein Zugang nutzt nur die App-interne Loopback-Verbindung mit zufälliger
lokaler Berechtigung. Es entstehen kein externer Port und kein zusätzlicher
HA-Benutzer; keine Freigabe wird erweitert.

Geteilt wird die dauerhafte WebSocket-Verbindung. Einzelne REST-Abfragen und
bestätigte Sensorschreibvorgänge bleiben normale Anfragen. Native HA-YAML-
Automationen aus Blocks A laufen weiter in HA; nur ihre Sensorzustand-Brücke
verwendet den gemeinsamen Dienst.

## English

From **0.1.152**, the HA app starts a persistent connection service even without
running projects. JavaScript, TypeScript, Blocks JS, function plans and the
sensor-state bridge share one authenticated HA WebSocket, a current state
snapshot and the HA `RUNNING` check.

Each project retains its own execution environment, timers and error handling.
Stopping a project does not close the shared connection. The browser may be
closed. Only projects already marked for autostart start automatically.

- Projects connect after HA reports `RUNNING` and the complete initial snapshot
  has loaded. No fixed startup delay is needed.
- **When project starts** additionally waits for its required inputs. Missing
  entities, `unknown` and `unavailable` are not ready; `off`, `false` and `0` are
  valid. The existing timeout for this additional entity check remains unchanged.
- **HA_READY**, **PROJECT_START** and **STATE_OUT** retain their pins and meaning.
  `RUNNING` does not mean every physical device is reachable.
- Reconnection refreshes states and restores subscriptions. Unconfirmed commands
  are not automatically replayed. A successful project-start action is not rerun.
- The sidebar shows readiness, connection or waiting for HA startup.
  `api/ha-runtime` exposes only status/counters, never credentials.

Projects, IDs, folders, options and autostart selections are preserved. READ,
WRITE, EVENT and MQTT permissions remain enforced, including at the shared
service. Access is app-internal loopback with a random local capability: no
external port or extra HA user. No permission is expanded.

The persistent WebSocket is shared. Individual REST queries and confirmed sensor
writes remain normal requests. Native HA-YAML automations from Blocks A still
run in HA; their sensor-state bridge uses the shared service.

## Français

Depuis **0.1.152**, l’application HA démarre un service de connexion permanent,
même sans projet actif. JavaScript, TypeScript, Blocks JS, les plans fonctionnels
et la passerelle d’état des capteurs partagent une connexion WebSocket HA
authentifiée, un instantané des états et le contrôle de HA `RUNNING`.

Chaque projet conserve son environnement d’exécution, ses temporisateurs et sa
gestion des erreurs. Arrêter un projet ne ferme pas la connexion partagée. Le
navigateur peut être fermé. Seuls les projets déjà sélectionnés démarrent automatiquement.

- Les projets se connectent après HA `RUNNING` et le chargement complet de
  l’instantané initial. Aucun délai fixe de démarrage n’est nécessaire.
- **Au démarrage du projet** attend aussi les entrées nécessaires. Les entités
  absentes, `unknown` et `unavailable` ne sont pas prêtes ; `off`, `false` et `0`
  sont valides. Le délai limite existant de ce contrôle supplémentaire reste inchangé.
- **HA_READY**, **PROJECT_START** et **STATE_OUT** gardent leurs connexions et leur
  signification. `RUNNING` ne garantit pas la disponibilité de chaque appareil.
- Après une coupure, les états sont rechargés et les abonnements rétablis. Les
  commandes sans confirmation ne sont pas renvoyées automatiquement. Une action
  de démarrage déjà réussie n’est pas exécutée une seconde fois.
- La barre latérale indique la disponibilité, la connexion ou l’attente du
  démarrage de HA. `api/ha-runtime` expose des états et compteurs, jamais des identifiants.

Projets, identifiants, dossiers, options et choix de démarrage automatique sont
conservés. Les autorisations READ, WRITE, EVENT et MQTT restent contrôlées,
y compris par le service partagé. Il utilise uniquement la boucle locale
interne et une autorisation aléatoire : aucun port externe ni utilisateur HA
supplémentaire. Aucune autorisation n’est étendue.

La connexion WebSocket permanente est partagée. Les requêtes REST ponctuelles
et écritures confirmées des capteurs restent des requêtes normales. Les
automatisations HA-YAML natives de Blocks A restent dans HA ; leur passerelle
d’état des capteurs utilise le service partagé.
