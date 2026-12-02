# JSON-Pfad lesen / Read JSON path / Lire un chemin JSON

## Deutsch

Ab **0.1.143**, **Blocks JS → Objekt → JSON-Pfad lesen**. Objekt verbinden, Pfad eintragen und Ersatzwert anschließen. Beispiel: `daten.solar.leistung` oder `geraete[0].wert`. Listenindizes beginnen bei 0. Der Baustein liefert den gelesenen Wert; das Objekt bleibt unverändert.

JS/TS: `ha.jsonPath({geraete:[{wert:33.25}]}, 'geraete[0].wert', 0)` ergibt `33.25`. Fehlt der Pfad, wird der Ersatzwert zurückgegeben; ohne Ersatzwert `null`. Ein vorhandenes `null`, `false`, `0` oder ein leerer Text bleibt erhalten. Bei einem fehlenden Zwischenobjekt greift der Ersatzwert.

Nur eigene Objektschlüssel und nichtnegative Listenindizes, höchstens 512 Zeichen und 64 Segmente. Keine Wildcards, negativen Indizes, Funktionsaufrufe oder Schlüssel `__proto__`, `prototype`, `constructor`. Getter werden nicht aufgerufen. JSON-Text vorher in ein Objekt umwandeln. Keine HA-Verbindung, Freigabe oder Schreibaktion für diesen reinen Datenzugriff. Blocks A nutzt weiterhin seine nativen Objekt-/Jinja-Bausteine. Vorschläge 9–16 bleiben separat offen.

## English

Since **0.1.143**, **Blocks JS → Object → Read JSON path**. Connect an object, enter the path and connect a fallback. Examples: `daten.solar.leistung` or `devices[0].value`. List indices start at 0. The block returns the value without changing the object.

JS/TS: `ha.jsonPath({devices:[{value:33.25}]}, 'devices[0].value', 0)` returns `33.25`. Missing paths return the fallback, or `null` when omitted. An existing `null`, `false`, `0` or empty text is preserved. Missing intermediate objects use the fallback.

Own keys and nonnegative indices only, at most 512 characters and 64 segments. No wildcards, negative indices, function calls or keys `__proto__`, `prototype`, `constructor`. Getters are not invoked. Parse JSON text into an object first. This pure data access needs no HA connection, permission or write action. Blocks A retains native object/Jinja blocks. Proposals 9–16 remain open separately.

## Français

Depuis **0.1.143**, **Blocks JS → Objet → Lire un chemin JSON**. Connecter un objet, saisir le chemin et connecter la valeur de remplacement. Exemples : `daten.solar.leistung` ou `appareils[0].valeur`. Les indices commencent à 0. Le bloc renvoie la valeur sans modifier l’objet.

JS/TS : `ha.jsonPath({appareils:[{valeur:33.25}]}, 'appareils[0].valeur', 0)` renvoie `33.25`. Si le chemin manque, renvoie le remplacement, ou `null` si omis. Les valeurs existantes `null`, `false`, `0` et texte vide sont conservées. Un objet intermédiaire absent utilise le remplacement.

Clés propres et indices non négatifs uniquement, 512 caractères et 64 segments au maximum. Aucun joker, indice négatif, appel de fonction ni clé `__proto__`, `prototype`, `constructor`. Les accesseurs ne sont pas invoqués. Convertir d’abord le texte JSON en objet. Cet accès pur ne nécessite aucune connexion HA, autorisation ni écriture. Blocks A conserve ses blocs natifs objet/Jinja. Les propositions 9–16 restent ouvertes séparément.
