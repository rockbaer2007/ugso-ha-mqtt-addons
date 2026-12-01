# Zustandswerkzeuge / State tools / Outils d’état · 0.1.140

## Deutsch

Die neuen Bausteine gelten für **Blocks JS** und die JS-/TS-Runtime. Blocks A
behält seine nativen HA-Aktionen, Wartefunktionen sowie Zustands-/Zahlenauslöser.
Bestehende Projekte werden nicht umgebaut. Vorhandene Lesefreigaben und
WRITE-Freigaben gelten weiterhin; die Auswahl einer Entität erteilt keine Rechte.

### Aktionen

**Aktion ausführen und Zustand abwarten:** Aktionsziel und Aktion wählen,
bei Bedarf einen Daten-/Objektbaustein anschließen. Unter **Beobachte** die
Rückmelde-Entität wählen, Zielzustand als HA-Text (z. B. `on`) und Zeitlimit
in Sekunden einstellen. Die Rückmeldung darf von einer anderen Entität stammen.
**erreicht** läuft erst nach Annahme der Aktion und beobachtetem aktuellem
Zielzustand. **Zeitlimit / Fehler** fängt Timeout, Ablehnung und Verbindungsabbruch
ab. **Ergebnis der Zustandsaktion** liefert innerhalb dieser Zweige `success`,
`timeout`, `action_error` oder `disconnected`. Danach geht der äußere Ablauf weiter.
Es gibt keinen automatischen Wiederholungsversuch. Ein Timeout nimmt keine
bereits gestartete Aktion zurück. Eine optimistische HA-Entität kann keine
unabhängige Bestätigung der physischen Gerätebewegung liefern.

### Konvertierung

**Ein/Aus-Zustand prüfen** besitzt die Zweige **on**, **off** und
**unbekannt / nicht verfügbar**. Er prüft beim Erreichen des Bausteins, ist kein
Trigger. **Ein/Aus-Zustand von** liefert den Text `on`, `off` oder `unknown`.
Alle anderen, fehlenden oder nicht verfügbaren Zustände ergeben `unknown`.
Die vorhandenen Bausteine bleiben unverändert: **Wert von Entität** wandelt
Schalterzustände in wahr/falsch um; **Zustand von Entität** liefert den Rohtext.

### Trigger

- **Wenn Zustand bestehen bleibt:** Entität, gewünschten Textzustand und
  Haltezeit wählen. Erst ein nachfolgender Wechsel in diesen Zustand startet die
  Zeit. Einmal nach ununterbrochener Haltezeit ausführen. Andere Zustände brechen
  die Zeit ab; reine Attributänderungen setzen sie nicht zurück. `0` bedeutet
  Ausführung direkt beim Wechsel. Kein impliziter Projektstart-Auslöser.
- **Wenn Zahlenwert eine Schwelle kreuzt:** **über** oder **unter**, Schwelle
  und nichtnegative Hysterese einstellen. Beispiel über `100`, Hysterese `5`:
  auslösen bei `>100`, erst bei `<=95` wieder scharfschalten. Unter `100`:
  auslösen bei `<100`, erst bei `>=105` wieder scharfschalten. Kein Startimpuls;
  leere, unbekannte oder nicht numerische Werte lösen nicht aus. Nach ungültigen
  Werten beginnt die Beobachtung mit einem gültigen Ausgangswert neu.

### Timeouts

- **Entprellen:** Letzten Aufruf nach einer Ruhezeit ausführen. Weitere Aufrufe
  desselben Namens verschieben die Zeit und ersetzen den wartenden Inhalt.
- **Drosseln:** Ersten Aufruf sofort ausführen, weitere im Zeitraum ignorieren.
  Kein Nachlauf; ein noch laufender Callback desselben Namens wird nicht überlappt.
- **Zeitfilter stoppen:** Wartendes Entprellen oder eine Drosselsperre aufheben.
  Bereits laufende Aktionen können nicht zurückgenommen werden.

Namen gelten pro Projekt; für unabhängige Abläufe unterschiedliche Namen wählen.
Die äußeren Blöcke nach einem Zeitfilter warten nicht auf dessen Callback.
Innerhalb des Callbacks bleiben Aktionen von oben nach unten geordnet.
UI-Zeiten sind Sekunden, JS-/TS-Zeiten Millisekunden; höchstens 24 Stunden.
Live-Timer werden ungefähr alle 50 ms geprüft, ohne Echtzeitgarantie. Projektstopp
verwirft Timer. Verbindungsverlust verwirft wartende Filter und Haltezeiten und
beendet Zustandsaktionen mit `disconnected`. Nach Wiederverbindung beginnt eine
neue Beobachtung; keine nachgeholten Start-/Schwellwertimpulse. Keine persistente
Zeitmessung über App-Neustarts.

**Testlauf** verwendet virtuelle Zeit und ausdrücklich simulierte Zustandswechsel,
keine echten Geräte. Der simulierte Erfolg ersetzt keinen Test der Rückmeldung
eines realen Geräts. Neue API-Namen stehen auch unter **Skript-API anzeigen**.

## English

The new blocks apply to **Blocks JS** and the JS/TS runtime. Blocks A retains
native HA actions, waits and state/numeric triggers. Existing projects are not
converted. Existing read permissions and WRITE permissions still apply;
selecting an entity grants no access.

### Actions

**Run action and await state:** select the action target and action, optionally
connect an object/data block. Select the feedback entity under **Observe**, its
raw HA target state (such as `on`) and a timeout in seconds. Feedback may come
from another entity. **reached** runs after both action acceptance and observation
of the current target state. **timeout / error** handles timeout, rejection and
disconnection. **State action result**, inside these branches, returns `success`,
`timeout`, `action_error` or `disconnected`. The outer sequence then continues.
No automatic retry. A timeout does not undo an action already started. An
optimistic HA entity cannot independently confirm a physical device movement.

### Conversion

**Check on/off status** has **on**, **off** and **unknown / unavailable** branches.
It checks when reached; it is not a trigger. **On/off status of** returns the
string `on`, `off` or `unknown`. Other, missing and unavailable states return
`unknown`. Existing blocks are unchanged: **Value of entity** converts switch
states to true/false; **State of entity** returns the raw text.

### Triggers

- **When state remains stable:** select an entity, target text state and hold
  time. A subsequent transition into that state starts the timer. Runs once
  after an uninterrupted hold time. Other states cancel it; attribute-only
  changes do not reset it. `0` runs immediately on transition. No startup event.
- **When a numeric value crosses a threshold:** choose **above** or **below**,
  threshold and nonnegative hysteresis. Above `100`, hysteresis `5`: trigger at
  `>100`, rearm only at `<=95`. Below `100`: trigger at `<100`, rearm at `>=105`.
  No startup pulse. Empty, unknown and nonnumeric values never trigger. After
  invalid values, observation restarts with a valid baseline.

### Timeouts

- **Debounce:** run the latest call after a quiet period. Further calls with
  the same name postpone execution and replace its pending contents.
- **Throttle:** run the first call immediately, ignore further calls during
  the interval. No trailing call; no overlap with an active callback of that name.
- **Cancel time filter:** cancel pending debounce or remove a throttle lock.
  Already running actions cannot be undone.

Names are project-local; use different names for independent sequences. Outer
blocks following a time filter do not wait for its callback. Within callbacks,
actions retain their top-to-bottom order. UI durations are seconds, JS/TS
durations milliseconds; maximum 24 hours. Live timers are checked roughly every
50 ms, without a real-time guarantee. Project stop discards timers. Disconnects
discard pending filters and hold times and finish state actions with
`disconnected`. Reconnection starts a new observation, with no catch-up startup
or threshold pulses. Timers do not persist across app restarts.

**Test run** uses virtual time and explicitly simulated state changes, not real
devices. Simulated success does not replace checking a real device's feedback.
New API names also appear under **Show script API**.

## Français

Les nouveaux blocs concernent **Blocks JS** et le runtime JS/TS. Blocks A conserve
les actions, attentes et déclencheurs d’état/numériques natifs de HA. Les projets
existants ne sont pas convertis. Les autorisations de lecture et WRITE restent
nécessaires ; sélectionner une entité n’accorde aucun accès.

### Actions

**Exécuter une action et attendre l’état** : choisir la cible et l’action,
connecter éventuellement un bloc de données/objet. Choisir l’entité de retour
sous **Observer**, son état HA brut (par exemple `on`) et le délai maximal en
secondes. Le retour peut provenir d’une autre entité. **atteint** s’exécute après
l’acceptation et l’observation de l’état cible actuel. **délai / erreur** gère
l’expiration, le refus et la déconnexion. **Résultat de l’action d’état**, dans
ces branches, renvoie `success`, `timeout`, `action_error` ou `disconnected`.
La séquence extérieure continue ensuite. Aucun nouvel essai automatique.
Un délai expiré n’annule pas une action déjà lancée. Une entité HA optimiste ne
confirme pas indépendamment un mouvement physique.

### Conversion

**Vérifier l’état marche/arrêt** contient **on**, **off** et
**inconnu / indisponible**. Il vérifie quand il est atteint, sans déclencheur.
**État marche/arrêt de** renvoie `on`, `off` ou `unknown`. Les états autres,
absents ou indisponibles donnent `unknown`. Les blocs existants restent inchangés :
**Valeur de l’entité** convertit les états d’interrupteur en vrai/faux ;
**État de l’entité** fournit le texte brut.

### Déclencheurs

- **Si un état reste stable** : choisir l’entité, le texte cible et la durée.
  Un changement ultérieur vers cet état démarre la durée. Une seule exécution
  après maintien continu. Autres états : annulation ; changements d’attributs
  seuls : aucun redémarrage de la durée. `0` exécute au changement. Aucun
  déclenchement initial.
- **Si une valeur numérique franchit un seuil** : choisir **au-dessus** ou
  **en dessous**, seuil et hystérésis positive ou nulle. Au-dessus de `100`,
  hystérésis `5` : déclencher à `>100`, réarmer à `<=95`. En dessous de `100` :
  déclencher à `<100`, réarmer à `>=105`. Aucune impulsion initiale ; valeurs
  vides, inconnues ou non numériques ignorées. Après une valeur invalide,
  l’observation reprend avec une valeur initiale valide.

### Minuteurs

- **Anti-rebond** : dernier appel après une période calme. Un nouvel appel du
  même nom repousse l’exécution et remplace le contenu en attente.
- **Limiter la fréquence** : premier appel immédiat, suivants ignorés pendant
  l’intervalle. Aucun appel final ni chevauchement avec un callback encore actif.
- **Annuler le filtre temporel** : supprimer l’anti-rebond en attente ou le
  verrou de limitation. Les actions déjà lancées ne peuvent pas être annulées.

Noms propres au projet : choisir des noms distincts pour des séquences indépendantes.
Les blocs extérieurs suivants n’attendent pas le callback ; à l’intérieur,
l’ordre des actions reste de haut en bas. Durées UI en secondes, JS/TS en
millisecondes ; maximum 24 heures. Vérification des minuteurs réels environ
toutes les 50 ms, sans garantie temps réel. L’arrêt du projet supprime les minuteurs.
Une déconnexion supprime filtres et durées en attente et termine les actions
d’état avec `disconnected`. La reconnexion démarre une nouvelle observation,
sans impulsion de rattrapage. Aucune persistance des durées après redémarrage.

**Test** utilise du temps virtuel et des changements explicitement simulés,
aucun appareil réel. Un succès simulé ne valide pas le retour d’un appareil réel.
Les nouvelles API figurent aussi dans **Afficher l’API du script**.

## JS / TS

```js
const result = await ha.actionAndWait('input_boolean.turn_on', 'input_boolean.example', {
  entity: 'input_boolean.example', state: 'on', timeoutMs: 5000,
});
ha.log(result.reason);
ha.log(ha.binaryStatus('input_boolean.example'));
ha.onStateFor('binary_sensor.example', 'on', 3000, async () => {
  ha.log('stable');
});
ha.onThreshold('sensor.example_power', 'above', 100, 5, async () => {
  ha.log('threshold');
});
ha.debounce('example-debounce', 1000, async () => { ha.log('latest'); });
ha.throttle('example-throttle', 1000, async () => { ha.log('first'); });
ha.cancelGate('example-debounce', 'debounce');
```
