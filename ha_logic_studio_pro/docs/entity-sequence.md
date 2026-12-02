# Entitätenlisten nacheinander · 0.1.145

## Deutsch

Blocks JS: **Schleifen → Entitäten nacheinander bearbeiten**. Über die HA-Suche 1–100 Ziele auswählen. Doppelte IDs werden einmal verarbeitet, in der ausgewählten Reihenfolge. Die Liste ist eine Momentaufnahme; während des Laufs hinzugefügte Ziele gehören nicht dazu.

In **je Entität** die Aktionen anschließen. **Aktuelle Listenentität** liefert die aktuelle ID, beispielsweise als Ziel für **Aktionen → HA-Aktion mit Entitätswert**. Dessen optionale Daten sind ein Objekt, z. B. `{brightness: 80}` für `light.turn_on`. Domäne und Dienst müssen zum Ziel passen. WRITE bleibt erforderlich; READ benötigen die tatsächlich verwendeten Lesebausteine. Die Schleife selbst liest keine Zustände.

**Pause dazwischen**: 0–3600 Sekunden, auch Dezimalzahlen. Nur zwischen Einträgen, nie vor dem ersten oder nach dem letzten. Jeder Aktions- und Fehlerzweig wird vollständig abgewartet; Folgebausteine nach der Schleife laufen erst anschließend. **Bei Fehler** wird zuerst ausgeführt; dort liefert **Listenfehler · Text** die Fehlermeldung. **abbrechen** ist Standard; **fortsetzen** arbeitet nach Fehlerzweig und Pause den nächsten Eintrag ab. Ein Fehler im Fehlerzweig beendet immer den Ablauf. Kein Retry und kein automatisches Wiederholen nach Wiederverbindung. Ein bereits an HA übergebener Auftrag lässt sich durch den Abbruch nicht zurücknehmen.

Die neue **HA-Aktion mit Entitätswert** meldet Ablehnungen an den Fehlerzweig zurück. Bestehende Bausteine behalten ihre bisherige Fehlerpolitik; schwerwiegende Runtime-Fehler können das gesamte Projekt stoppen. Die Kontextwerte gelten nur innerhalb der nächsten umgebenden Listenschleife, der Fehlertext nur in deren Fehlerzweig. Maximal vier aktive, auch verschachtelte Abläufe. Keine Persistenz über Projekt-/App-Neustarts. Blocks A verwendet weiterhin die nativen HA-Wiederholungen.

## English

Blocks JS: **Loops → Process entities sequentially**. Select 1–100 targets through HA search. Duplicate IDs run once in selected order. The list is a snapshot; later additions are excluded.

Connect actions inside **for each entity**. **Current list entity** provides the ID, for example as the target of **Actions → HA action with entity value**. Optional data is an object, e.g. `{brightness: 80}` for `light.turn_on`. The domain and service must match the target. WRITE remains required; actual read blocks require READ. The loop itself reads no states.

**Pause between entries**: 0–3600 seconds, including decimals. Only between entries, never before the first or after the last. Each action and error branch is awaited; blocks after the loop run when it finishes. **On error** runs first and **List error · text** supplies the message there. **stop** is the default; **continue** proceeds after the error branch and pause. An error in the error branch always aborts. No retry or automatic restart after reconnect. Aborting cannot undo an action already submitted to HA.

The new **HA action with entity value** returns rejections to the error branch. Existing blocks retain their error policies; fatal runtime errors may stop the entire project. Context values belong to the nearest enclosing sequence; error text is restricted to its error branch. At most four active, including nested, sequences. No persistence across project/app restarts. Blocks A keeps native HA repeats.

## Français

Blocks JS : **Boucles → Traiter les entités une par une**. Sélectionner 1 à 100 cibles avec la recherche HA. Les doublons sont traités une seule fois dans l’ordre choisi. La liste est un instantané ; les ajouts ultérieurs sont exclus.

Connecter les actions dans **pour chaque entité**. **Entité actuelle de la liste** fournit l’ID, par exemple comme cible de **Actions → Action HA avec une valeur d’entité**. Les données facultatives sont un objet, par exemple `{brightness: 80}` pour `light.turn_on`. Domaine et service doivent correspondre à la cible. WRITE reste requis ; les blocs de lecture nécessitent READ. La boucle elle-même ne lit aucun état.

**Pause entre les entrées** : 0 à 3600 secondes, décimales comprises. Uniquement entre entrées, jamais avant la première ni après la dernière. Chaque action et branche d’erreur est attendue ; les blocs suivants attendent la fin de la boucle. **En cas d’erreur** s’exécute d’abord ; **Erreur de liste · texte** y fournit le message. **arrêter** est le mode par défaut ; **continuer** passe à l’entrée suivante après la branche d’erreur et la pause. Une erreur dans cette branche arrête toujours la boucle. Aucune nouvelle tentative ni reprise automatique après reconnexion. L’arrêt ne peut pas annuler une action déjà transmise à HA.

Le nouveau bloc **Action HA avec une valeur d’entité** transmet les refus à la branche d’erreur. Les blocs existants conservent leur politique d’erreur ; une erreur fatale peut arrêter tout le projet. Les valeurs de contexte appartiennent à la boucle englobante la plus proche ; le texte d’erreur est limité à sa branche d’erreur. Au plus quatre boucles actives, imbriquées comprises. Aucune persistance après redémarrage du projet ou de l’app. Blocks A conserve ses répétitions HA natives.

## JS / TS

```js
const result = await ha.forEachEntity(
  ['light.flur', 'light.wohnzimmer'],
  async (entity, index) => {
    await ha.callEntityAction('light.turn_on', entity, {brightness: 80});
    log(index + ': ' + entity);
  },
  {
    pauseMs: 250,
    errorMode: 'continue',
    onError: async (error, entity, index) => log(index + ': ' + entity + ': ' + error)
  }
);
log(result); // {processed: successful entries, failed: failed entries}; index starts at 1
```

Das Beispiel schaltet echte Leuchten; Ziele und Freigaben vor Verwendung prüfen. / This example switches real lights; check targets and permissions first. / Cet exemple commande de vraies lampes ; vérifier les cibles et autorisations.
