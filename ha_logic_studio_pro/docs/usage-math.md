# Entitätsverwendung, AVG und PLAUS · 0.1.160

## Deutsch

Neben der Projektsuche öffnet **Entitätsverwendung** eine Suche nach einer vollständigen
HA-ID, beispielsweise `sensor.temperatur`. Gespeicherte Studio-Projekte und aktuelle,
ungespeicherte Änderungen werden gelesen. Treffer enthalten Projektname, Codezeile
oder Feldpfad und einen Textauszug. Anklicken öffnet das Projekt; JS/TS markieren die
Zeile, Blockly und Funktionsplan den Baustein. Andere strukturierte Felder werden
mit Pfad angezeigt. Suche und Navigation speichern oder starten kein Projekt.

Keine globale HA-Abhängigkeitsanalyse: externe Automationen, Dashboards und noch
nicht als Studio-Projekt geöffnete Template-Dateien werden nicht durchsucht.
Kommentare können Treffer liefern; dynamisch zusammengesetzte IDs können fehlen.
Maximal 500 Treffer; `sensor.test_2` zählt nicht als `sensor.test`.

Unter **Arithmetik** stehen AVG und PLAUS. In Eigenschaften die Anzahl der
Messeingänge auf 2–16 einstellen. PLAUS besitzt zusätzlich DELTA; dieser Anschluss
zählt nicht zu den Messeingängen. Nur endliche Zahlen sind erlaubt.

- **AVG.OUT**: arithmetischer Mittelwert aller Eingänge, kein zeitlicher Mittelwert.
- **PLAUS**: Ein Wert wird verwendet, wenn mindestens ein anderer Eingang weniger
  als DELTA entfernt ist. Der Abstand ist strikt kleiner, nicht kleiner/gleich.
- **DELTA = 0**: alle Werte verwenden, ERR = FALSE.
- Ohne passendes Paar: alle Werte verwenden, ERR = TRUE. ERR ist eine Warnung und
  verhindert die Ausgabe nicht automatisch. Bei Bedarf über NOT mit STATE_OUT.EN verbinden.
- MIN, MAX und AVG stammen aus den verwendeten Werten; ERR ist BOOL.

Beispiel: -1.4, 2.8 und 2.2 bei DELTA 3 ergeben MIN 2.2, MAX 2.8, AVG 2.5 und ERR FALSE.
1 und 4 bei DELTA 3 ergeben MIN 1, MAX 4, AVG 2.5 und ERR TRUE.
Simulation und Runtime sowie JavaScript-/HA-YAML-Export sind unterstützt. Eine
Simulation schaltet keine Geräte. Vor Live-Start Ziele und WRITE-Freigaben prüfen.
Bereits bestätigte Geräteaktionen werden durch einen Projektstopp nicht rückgängig.

## English

**Entity usage**, next to project search, searches for a complete HA ID such as
`sensor.temperature`. It reads saved Studio projects and current unsaved edits.
Matches include project name, source line or field path and a text excerpt. Clicking
opens the project; JS/TS select the line, Blockly and function plans select the block.
Other structured fields show their path. Search/navigation never saves or starts a project.

This is not a global HA dependency analysis. External automations, dashboards and
template files not yet opened as Studio projects are excluded. Comments can match;
dynamically assembled IDs can be missed. Maximum 500 matches; `sensor.test_2` does
not match `sensor.test`.

**Arithmetic** includes AVG and PLAUS. Set 2–16 measurement inputs in Properties.
PLAUS additionally has DELTA, which is not counted as a measurement input. Inputs
must be finite numbers.

- **AVG.OUT**: arithmetic mean of all inputs, not a time-based moving average.
- **PLAUS** uses a value if another input is strictly less than DELTA away.
- **DELTA = 0** uses all values, ERR = FALSE.
- Without a matching pair it uses all values, ERR = TRUE. ERR warns; it does not
  suppress outputs. Connect through NOT to STATE_OUT.EN if required.
- MIN, MAX and AVG come from the selected values; ERR is BOOL.

Example: -1.4, 2.8, 2.2 with DELTA 3 gives MIN 2.2, MAX 2.8, AVG 2.5, ERR FALSE.
1 and 4 with DELTA 3 gives MIN 1, MAX 4, AVG 2.5, ERR TRUE.
Simulation/runtime and JavaScript/HA-YAML exports are supported. Simulation operates
no devices. Check targets and WRITE permissions before live use. Stopping a project
does not undo device actions already accepted.

## Français

**Utilisation des entités**, à côté de la recherche de projets, recherche un identifiant
HA complet, par exemple `sensor.temperature`. Les projets Studio enregistrés et les
modifications non enregistrées sont lus. Chaque résultat indique projet, ligne ou
chemin du champ et extrait. Un clic ouvre le projet ; JS/TS sélectionnent la ligne,
Blockly et le plan fonctionnel sélectionnent le bloc. Les autres champs structurés
affichent leur chemin. La recherche/navigation n’enregistre ni ne démarre de projet.

Ce n’est pas une analyse globale des dépendances HA. Automatisations, tableaux de bord
externes et fichiers template non ouverts comme projets Studio sont exclus. Un commentaire
peut correspondre ; les identifiants construits dynamiquement peuvent manquer.
500 résultats maximum ; `sensor.test_2` ne correspond pas à `sensor.test`.

**Arithmétique** comprend AVG et PLAUS. Choisir 2–16 entrées de mesure dans Propriétés.
PLAUS possède aussi DELTA, qui ne compte pas comme entrée de mesure. Les valeurs
doivent être des nombres finis.

- **AVG.OUT** : moyenne arithmétique de toutes les entrées, pas une moyenne temporelle.
- **PLAUS** utilise une valeur si une autre entrée est à distance strictement inférieure à DELTA.
- **DELTA = 0** utilise toutes les valeurs, ERR = FALSE.
- Sans paire correspondante, toutes les valeurs sont utilisées, ERR = TRUE. ERR avertit
  sans bloquer les sorties. Le relier via NOT à STATE_OUT.EN si nécessaire.
- MIN, MAX et AVG proviennent des valeurs retenues ; ERR est BOOL.

Exemple : -1.4, 2.8, 2.2 avec DELTA 3 donne MIN 2.2, MAX 2.8, AVG 2.5, ERR FALSE.
1 et 4 avec DELTA 3 donne MIN 1, MAX 4, AVG 2.5, ERR TRUE.
Simulation/runtime et exports JavaScript/HA-YAML pris en charge. La simulation ne
commande aucun appareil. Vérifier cibles et autorisations WRITE avant utilisation.
Arrêter un projet n’annule pas les commandes déjà acceptées.
