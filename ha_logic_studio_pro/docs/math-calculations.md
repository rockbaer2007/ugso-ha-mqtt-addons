# Messwerte berechnen · 0.1.146

## Deutsch

**Blocks JS → Mathematik** bietet drei Wertebausteine und **Berechnungsreihe zurücksetzen**. Jede Reihe hat einen Namen; verschiedene Namen und Berechnungsarten bleiben getrennt. Maximal 32 Reihen pro Projekt, Namen mit 1–128 Zeichen. Einstellungen einer bestehenden Reihe erst nach Zurücksetzen ändern. Bei Projekt-/App-Neustart beginnt alles neu. Keine automatische Sensoranlage, dauerhafte Speicherung oder HA-Statistiken; vorhandene Projekte und Freigaben bleiben erhalten. Blocks A behält seine nativen HA-Funktionen.

- **Gleitender Mittelwert:** letzte 1–1000 gültige Zahlen, zu Beginn alle vorhandenen Werte. Jeder Aufruf fügt eine Messung hinzu; mehrfaches Aufrufen mit demselben Messwert zählt mehrfach. Nicht zeitgewichtet. Beispiel mit Fenster 3: 10, 20, 30, 40 ergibt 10, 15, 20, 30.
- **Zählerstandsdifferenz:** aktueller minus letzter gültiger, nichtnegativer Stand in derselben Einheit. Erster Wert 0. Bei Rückgang **0 ausgeben**, **neuen Stand zählen** oder **negative Differenz** wählen. Danach gilt der neue Stand als Referenz. Beispiel 100 → 105 → 2: 0, 5 und je Modus 0 / 2 / −103. Ungültige Messungen ändern die Referenz nicht; die nächste gültige Differenz kann den Zeitraum dazwischen mit enthalten. Keine automatische Erkennung eines Zählerüberlaufs.
- **Energie aus Leistung · kWh:** integriert W mit dem Zeitabstand zwischen Aufrufen. `kWh = W × Millisekunden / 3 600 000 000`. **Links** verwendet die vorherige Leistung; **Trapezregel** den Mittelwert beider Messpunkte. Erster Messpunkt 0; die angezeigte Summe ist die Energie seit Beginn dieser Reihe. Standard: maximal 300 Sekunden Lücke, nur positive Leistung. Die Lücke ist auf 0,001–86 400 Sekunden einstellbar. Positive Leistung begrenzt negative Messpunkte auf 0; mit Vorzeichen ist auch negative Nettoenergie möglich. Das Verfahren ist eine Näherung anhand der Messpunkte.
- **Zurücksetzen:** löscht nur die internen Mittelwert-, Zähler- und Energiereihen dieses Namens. Keine HA-Entität oder Historie wird gelöscht.

Zahlen und numerische Zustandstexte mit Dezimalpunkt werden akzeptiert; `unknown`, `unavailable`, leere Texte, boolesche Werte und ungültige Zahlen ergeben `null`. Mittelwert/Zähler behalten ihre bisherigen Werte. Energie behält die Summe, verwirft aber die Zeitbasis; der nächste gültige Messpunkt beginnt ein neues Intervall. Große Zeitlücken und rückläufige Uhr integrieren nichts und setzen eine neue Basis. Ein gleicher Zeitstempel wird ignoriert. HA-Verbindungsabbruch verwirft ebenfalls die Energie-Zeitbasis; keine nachträgliche Berechnung der Ausfallzeit.

Die Bausteine rechnen beim Erreichen im Ablauf. Für laufende Messungen einen Änderungsauslöser oder regelmäßigen Timer verwenden, mit Abstand kleiner als der maximalen Lücke. Zum Erkennen ungültiger HA-Zustände **Zustand von Entität** direkt anschließen; eine vorgeschaltete Umwandlung zu 0 kann diese Information verlieren. Reine Berechnungen benötigen keine neuen Freigaben; Lesen und Ausgeben benötigen weiterhin READ/WRITE. Ergebnisse können über die vorhandenen Sensor-/Datenpunktbausteine ausgegeben werden. Für dauerhafte Energiezähler und das HA-Energiedashboard zusätzlich passende Sensor-Metadaten und Wiederherstellung vorsehen; diese Berechnung erledigt das nicht automatisch.

## English

**Blocks JS → Math** offers three value blocks and **Reset calculation series**. Each series has a name; different names and calculation kinds remain independent. At most 32 series per project, names of 1–128 characters. Reset before changing an existing series configuration. Project/app restarts start fresh. No automatic sensor creation, persistence or HA statistics; existing projects and permissions are preserved. Blocks A retains native HA features.

- **Moving average:** last 1–1000 valid numbers, initially all available samples. Each call adds a measurement; repeated calls with the same reading count repeatedly. Not time-weighted. Window 3 example: 10, 20, 30, 40 returns 10, 15, 20, 30.
- **Counter difference:** current minus previous valid nonnegative reading in the same unit. First sample 0. On decrease choose **return 0**, **count new reading** or **negative difference**. The new reading then becomes the baseline. Example 100 → 105 → 2: 0, 5 and, by mode, 0 / 2 / −103. Invalid readings retain the baseline; the next valid difference may include the intervening period. No automatic counter rollover detection.
- **Energy from power · kWh:** integrates W over elapsed time between calls. `kWh = W × milliseconds / 3 600 000 000`. **Left** uses previous power; **trapezoidal** averages both samples. First sample 0; the displayed total is energy since this series started. Defaults: maximum 300-second gap, positive power only. Gap range: 0.001–86,400 seconds. Positive mode clips negative samples to 0; signed mode permits negative net energy. The method is an approximation based on samples.
- **Reset:** clears only the internal average, counter and energy series of that name. No HA entity or history is deleted.

Numbers and numeric state text with a decimal point are accepted; `unknown`, `unavailable`, empty text, booleans and invalid numbers return `null`. Average/counter retain previous samples. Energy retains its total but discards the time baseline; the next valid sample starts a new interval. Long gaps and a backwards clock add no energy and establish a new baseline. A duplicate timestamp is ignored. HA disconnection also discards the energy baseline; downtime is never backfilled.

Blocks calculate when reached. Use a change trigger or regular timer for ongoing measurements, with an interval shorter than the gap limit. Connect **State of entity** directly to detect invalid HA readings; converting to 0 first may lose that information. Pure calculations require no new permissions; reading and output still require READ/WRITE. Existing sensor/data-point blocks can publish the results. Persistent counters and the HA energy dashboard additionally require appropriate sensor metadata and restoration; this calculation does not provide those automatically.

## Français

**Blocks JS → Mathématiques** propose trois blocs de valeur et **Réinitialiser la série de calcul**. Chaque série possède un nom ; noms et types de calcul restent indépendants. Au plus 32 séries par projet, noms de 1 à 128 caractères. Réinitialiser avant de modifier les options d’une série existante. Tout recommence au redémarrage du projet ou de l’app. Sans création automatique de capteur, persistance ni statistiques HA ; projets et autorisations existants conservés. Blocks A garde ses fonctions HA natives.

- **Moyenne glissante :** 1 à 1000 dernières valeurs numériques valides ; au début, toutes les mesures disponibles. Chaque appel ajoute une mesure ; les appels répétés avec la même valeur comptent plusieurs fois. Non pondérée dans le temps. Fenêtre de 3 : 10, 20, 30, 40 donne 10, 15, 20, 30.
- **Différence de compteur :** relevé actuel moins précédent relevé valide non négatif, dans la même unité. Première mesure 0. En cas de baisse, choisir **renvoyer 0**, **compter le nouveau relevé** ou **différence négative**. Le nouveau relevé devient ensuite la référence. Exemple 100 → 105 → 2 : 0, 5 puis, selon le mode, 0 / 2 / −103. Les mesures invalides conservent la référence ; la différence suivante peut inclure la période intermédiaire. Aucune détection automatique du débordement d’un compteur.
- **Énergie depuis la puissance · kWh :** intègre les W sur le temps écoulé entre appels. `kWh = W × millisecondes / 3 600 000 000`. **Gauche** utilise la puissance précédente ; **trapèzes** fait la moyenne des deux mesures. Première mesure 0 ; le total représente l’énergie depuis le début de la série. Par défaut : intervalle maximal de 300 secondes, puissance positive uniquement. Intervalle réglable de 0,001 à 86 400 secondes. Le mode positif limite les mesures négatives à 0 ; le mode signé permet une énergie nette négative. La méthode est une approximation à partir des mesures.
- **Réinitialiser :** efface uniquement les séries internes de moyenne, compteur et énergie de ce nom. Aucune entité HA ni historique supprimé.

Nombres et états numériques avec point décimal acceptés ; `unknown`, `unavailable`, texte vide, booléens et nombres invalides donnent `null`. Moyenne/compteur conservent leurs mesures précédentes. L’énergie conserve le total mais abandonne la référence temporelle ; la prochaine mesure valide commence un nouvel intervalle. Un grand intervalle ou une horloge reculant n’ajoute aucune énergie et établit une nouvelle référence. Un horodatage identique est ignoré. Une déconnexion HA abandonne aussi la référence énergétique ; aucune énergie n’est ajoutée pour la durée de l’interruption.

Les blocs calculent lorsqu’ils sont atteints. Utiliser un déclencheur de changement ou une minuterie régulière, avec un intervalle inférieur à la limite. Connecter directement **État de l’entité** pour reconnaître les états HA invalides ; une conversion préalable en 0 peut perdre cette information. Les calculs purs n’exigent aucune nouvelle autorisation ; lecture et sortie nécessitent toujours READ/WRITE. Les blocs de capteur/point de données existants peuvent publier les résultats. Un compteur persistant et le tableau de bord énergétique HA demandent aussi des métadonnées et une restauration adaptées ; ce calcul ne les fournit pas automatiquement.

## JS / TS

```js
log(ha.movingAverage('temperature', 20, 3)); // 20
log(ha.movingAverage('temperature', 22, 3)); // 21
log(ha.counterDelta('meter', 100));         // 0
log(ha.counterDelta('meter', 101.5));       // 1.5

// Deterministic time example: 1000 W for one hour = 1 kWh.
// Without explicit timestamps, the current runtime clock is used.
const options = {method: 'left', maxGapMs: 3600000, positiveOnly: true};
log(ha.energyFromPower('energy', 1000, options, 0));       // 0
log(ha.energyFromPower('energy', 1000, options, 3600000)); // 1
ha.resetCalculation('energy');
```
