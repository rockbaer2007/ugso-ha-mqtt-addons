# Entitätenlisten und Farbtemperatur · DE / EN / FR

## Deutsch

**Auf .193 erfolgreich geprüft (02.12.2026):** 222 Node- und 18 Server-Tests, echte JS-/Blocks-JS-Läufe, HA-Auswahldialoge für Bereiche/Geräte/Labels und native Blocks-A-/Jinja-Ausgaben. Vollsicherung vorher; Optionen unverändert und vorhandene Projekte erhalten. Eigene Beispiele gestoppt, Autostart aus. Keine Geräteaktionen oder Sensor-Schreibaufträge.

Seit **0.1.148**: **Listen → Entitätenliste aus Bereich / Gerät / Label**. Ziel im HA-Dialog auswählen. Domäne leer lassen für alle oder etwa `light`, `sensor`, `switch` eintragen. Das Ergebnis ist sortiert und ohne Duplikate; keine Treffer ergeben `[]`. Die Zuordnung wird beim Erreichen des Bausteins neu abgefragt. Für spätere Änderungen bleibt ein Trigger erforderlich. Labels gelten nur direkt an Entitäten (`label_entities`), nicht von Geräten/Bereichen geerbt.

Blocks JS liefert nur READ-freigegebene Ziele, einschließlich vorhandener WRITE-Ziele. Mehr als 100 zulässige Ergebnisse: Fehler, Domäne oder Freigaben eingrenzen. Keine zusätzlichen Schreibrechte. Abfragen sind asynchron; nachfolgende Schritte warten. Blocks A erzeugt natives Jinja mit den Rechten der ausführenden HA-Automation, ohne Studio-Freigaben. Ergebnisse an Listen-/Schleifenbausteine anschließen. Der vorhandene Baustein „Entitäten nacheinander“ behält seine eigene feste Auswahl.

**Farbe → Farbtemperatur:** Kelvin ↔ Mired = `1000000 / Wert`, ohne Rundung. Der Begrenzungsbaustein liefert ganze Kelvin innerhalb Min/Max, .5 wird aufgerundet. Zahlen 1–1000000; Min/Max ganzzahlig und aufsteigend. Texte, Boolean, 0 und nicht endliche Zahlen sind ungültig. Keine RGB-Ausgabe oder Geräteansteuerung. HA-Lichtaktionen verwenden `color_temp_kelvin`; Lampengrenzen können mit den vorhandenen Attributbausteinen `min_color_temp_kelvin` und `max_color_temp_kelvin` gelesen werden.

```javascript
const lamps = await ha.entitiesBy('area', 'wohnzimmer', 'light');
log(lamps.join(', '));
log(ha.temperatureConvert(4000)); // 250 Mired
log(ha.temperatureClamp(7000, 2000, 6500)); // 6500 Kelvin
```

Lokale Simulation: ID `demo`, Bereich = `light.flur`, `binary_sensor.bewegung`; Gerät = `sensor.demo_temperature`; Label = `light.flur`. Andere IDs ergeben dort leere Listen. Echte Zuordnungen nur im HA-Lauf. Bestehende Projekte, Optionen und Autostart-Einstellungen bleiben erhalten.

## English

**Successfully verified on .193 (2026-12-02):** 222 Node and 18 server tests, actual JS/Blocks JS runs, HA area/device/label selection dialogs and native Blocks A/Jinja results. Full backup beforehand; unchanged options and existing projects preserved. Own examples stopped with autostart disabled. No device actions or sensor writes.

Since **0.1.148**: **Lists → Entity list from area / device / label**. Choose an ID through the HA picker. Domain empty = all; examples: `light`, `sensor`, `switch`. Sorted unique IDs; no matches = `[]`. Membership is queried when reached; use a trigger for subsequent changes. Labels mean directly labelled entities only (`label_entities`), without inherited device/area labels.

Blocks JS filters to READ-permitted entities, including existing WRITE targets. More than 100 permitted results is an error; narrow the domain or permissions. No write permission is granted. Asynchronous queries are awaited by following steps. Blocks A emits native Jinja under the HA automation's permissions, without Studio allowlists. Feed results to ordinary list/loop blocks. The existing sequential-entity block retains its own fixed selection.

**Colour → Colour temperature:** Kelvin ↔ Mired = `1000000 / value`, without rounding. Clamp returns rounded integer Kelvin between inclusive integer min/max bounds; .5 rounds up. Values 1–1000000; reject strings, booleans, zero and nonfinite numbers. No RGB output or light control. HA light actions use `color_temp_kelvin`; read limits through existing attribute blocks using `min_color_temp_kelvin` and `max_color_temp_kelvin`. JS/TS examples above.

Simulation fixtures use ID `demo`: area = `light.flur`, `binary_sensor.bewegung`; device = `sensor.demo_temperature`; label = `light.flur`. Other IDs produce empty simulated lists. Real membership requires HA runtime. Existing projects, options and autostart settings are preserved.

## Français

**Vérifié avec succès sur .193 (02.12.2026) :** 222 tests Node et 18 tests serveur, exécutions JS/Blocks JS réelles, sélecteurs HA de zones/appareils/étiquettes et sorties natives Blocks A/Jinja. Sauvegarde complète préalable ; options inchangées et projets existants conservés. Exemples arrêtés, démarrage automatique désactivé. Aucune commande physique ni écriture de capteur.

Depuis **0.1.148** : **Listes → Liste d’entités de zone / appareil / étiquette**. Choisir l’ID dans le sélecteur HA. Domaine vide = tous ; exemples : `light`, `sensor`, `switch`. Résultat trié sans doublons ; aucun résultat = `[]`. L’affectation est interrogée à l’exécution ; utiliser un déclencheur pour les changements suivants. Étiquettes directement sur les entités uniquement (`label_entities`), sans héritage depuis les appareils/zones.

Blocks JS filtre selon READ, y compris les cibles WRITE existantes. Plus de 100 résultats autorisés : erreur ; restreindre le domaine ou les autorisations. Aucun droit d’écriture ajouté. Requête asynchrone ; les étapes suivantes attendent. Blocks A génère du Jinja selon les droits de l’automatisation HA, sans les listes d’autorisation Studio. Résultat compatible avec les blocs de liste/boucle. Le bloc séquentiel existant conserve sa sélection fixe.

**Couleur → Température de couleur :** Kelvin ↔ Mired = `1000000 / valeur`, sans arrondi. Limiter renvoie des Kelvin entiers arrondis entre min/max entiers inclusifs ; .5 arrondi vers le haut. Valeurs 1–1000000 ; rejet des textes, booléens, zéro et nombres non finis. Sans couleur RGB ni commande physique. HA utilise `color_temp_kelvin` ; lire les limites par les attributs `min_color_temp_kelvin` et `max_color_temp_kelvin`. Exemples JS/TS ci-dessus.

Simulation avec ID `demo` : zone = `light.flur`, `binary_sensor.bewegung` ; appareil = `sensor.demo_temperature` ; étiquette = `light.flur`. Autres ID : listes simulées vides. Les affectations réelles nécessitent l’exécution HA. Projets, options et démarrage automatique existants conservés.

Sources: [HA area_entities](https://www.home-assistant.io/template-functions/area_entities/) · [HA label_entities](https://www.home-assistant.io/template-functions/label_entities/) · [HA light action](https://www.home-assistant.io/actions/light.turn_on/).
