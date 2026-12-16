# Sensorplattformen · Sensor platforms · Plateformes de capteurs

## Deutsch

Ab **0.1.158** ergänzt **Neue Logik → HA-Template** sechs native Sensorplattformen.
Sie sind von echten Template-Sensoren getrennt und besitzen eigene Icons im Baum,
Tab und Editor. Vorhandene Definitionen werden in Packages, direkt eingebundenen
Sensorlisten und als `sensor:`-Einträge in configuration.yaml erkannt.

| Plattform | Eigenschaften |
|---|---|
| integration | Quelle, Präfix, Zeitbasis, Rundung, links/rechts/Trapez, maximales Aktualisierungsintervall |
| derivative | Quelle, Rundung, Präfix/Zeitbasis, Ausgabeeinheit, Zeitfenster und maximales Intervall |
| statistics | Quellentität, Kennwert, Anzahl/Alter der Messwerte, Genauigkeit, Perzentil, letzten Wert behalten |
| filter | Quellentität, geordnete Filterkette mit Parametern, Filter hinzufügen/entfernen/nach oben verschieben |
| min_max | Quellentitäten, Minimum/Maximum/letzter Wert/Mittelwert/Median/Spannweite/Summe und Rundung |
| history_stats | Quellentität, Zustand als Text oder Liste, Zeit/Anteil/Anzahl und genau zwei von Beginn/Ende/Dauer |

Die gemeinsame HA-Auswahl ergänzt manuelle Quell-IDs. Zeitspannen sind als
HH:MM:SS, Sekunden oder YAML-Mapping möglich. Zusätzliche Optionen bleiben im
vollständigen YAML erhalten. History-Stats-Zeitvorlagen bleiben Jinja-Text.
Filterreihenfolge und Parameter bleiben beim Verschieben zusammen.

Neue Einträge können an bestehende Sensorlisten angehängt oder in einem neuen
Package mit genau einem `sensor:`-Abschnitt angelegt werden. Eine reine
Template-Liste ist kein Ziel. Unbekannte Sensorplattformen und andere Inhalte
werden nicht umgeschrieben. Flow-/Alias-Strukturen werden bei nicht sicher
verlustfreier Bearbeitung abgelehnt.

**Erhaltung:** Bei vorhandenen Sensoren sind Name, Plattform, Unique-ID und
statistikprägende Optionen (Einheiten, Geräte-/Zustandsklasse, Statistik-Kennwert)
gesperrt. Für eine andere Messgröße einen neuen Sensor erstellen. Quelle und
Berechnungsoptionen bewusst prüfen, da sie die Bedeutung zukünftiger Werte ändern
können. Es gibt keine Statistik-Löschung und keine Zurücksetzung von Zählerständen.

**Speichern:** Entwurf speichern bleibt lokal im Studio. YAML-Code anzeigen und
Änderungen prüfen zeigen die gesamte Datei. In HA speichern benötigt die bestehende
Option Templates bearbeiten, Sicherung, Dateiversionsprüfung und gültige
HA-Konfiguration. Fehlschläge stellen das Original wieder her. Anschließend wird
die tatsächliche Plattform neu geladen, etwa `integration.reload` statt
`sensor.reload`. Fehlt deren Aktion, meldet der Editor die nötige manuelle Aktion.
Ein erster HA-Start eines bisher ungenutzten Bereichs kann einen Core-Neustart
erfordern. Die App startet HA niemals automatisch neu; Runtime-Freigaben bleiben
unverändert. Historienauswertungen sind durch die Recorder-Aufbewahrung begrenzt.

## English

From **0.1.158**, **New logic → HA template** offers six native sensor platforms
with distinct tree/tab/editor icons, separately from actual template sensors:
`integration`, `derivative`, `statistics`, `filter`, `min_max` and `history_stats`.
Existing definitions are discovered in packages, included sensor lists and inline
`sensor:` sections in configuration.yaml.

Integration/derivative expose source, units, rounding and timing; statistics exposes
characteristic, sample count/age, precision and percentile. Filter chains have
per-filter parameters, add/remove and move-up controls. Min/Max offers source lists
and aggregation. History Stats accepts text/list states and exactly two of
start/end/duration. HA selection supplements manual source IDs. Durations accept
HH:MM:SS, seconds or YAML mappings; time templates remain Jinja text. Advanced
options stay accessible in full YAML, and filter order retains its parameters.

Append to existing sensor lists or create a package with one `sensor:` section.
Template lists are not destinations. Unknown platforms and unrelated content are
preserved. Unsafe flow/alias layouts are rejected. Existing names, platforms,
unique IDs, units, device/state classes and statistic characteristics are locked
to preserve series identity. Create a new sensor for a different measurement.
Source/calculation changes affect future values; there is no statistics deletion
or accumulated-value reset.

Save draft stores only the Studio project. Full-file preview, explicit review,
backup, revision guard and HA configuration checking precede Save to HA, using the
existing Edit templates permission. Failed validation restores the original.
Reload targets the actual platform, for example `integration.reload`, never a
generic `sensor.reload`. Missing actions request manual reload/restart; a first
HA load may require a Core restart. The app never restarts HA automatically or
changes runtime permissions. History Stats is limited by recorder retention.

## Français

Depuis **0.1.158**, **Nouvelle logique → Template HA** propose six plateformes
natives avec icônes distinctes dans l’arbre, l’onglet et l’éditeur : `integration`,
`derivative`, `statistics`, `filter`, `min_max` et `history_stats`. Elles sont
séparées des vrais templates. Détection dans les packages, listes de capteurs
incluses et sections `sensor:` de configuration.yaml.

Intégrale/dérivée : source, unités, arrondi et intervalles. Statistiques :
caractéristique, nombre/âge des mesures, précision et percentile. Filtres : chaîne
ordonnée, paramètres, ajout/suppression et déplacement vers le haut. Min/Max :
sources et agrégation. History Stats : état texte/liste et exactement deux valeurs
parmi début/fin/durée. Sélecteur HA et saisie manuelle des sources. Durées en
HH:MM:SS, secondes ou mapping YAML ; les modèles temporels restent du texte Jinja.
Options avancées conservées dans le YAML complet ; les paramètres suivent le filtre.

Ajout dans une liste existante ou un package avec une seule section `sensor:`.
Une liste de templates n’est pas une destination. Plateformes inconnues et autres
contenus conservés ; structures flow/alias non modifiables sans perte refusées.
Noms, plateformes, identifiants uniques, unités, classes et caractéristiques
statistiques existants protégés. Créer un nouveau capteur pour une autre mesure.
Source/calcul influencent les valeurs futures ; aucune suppression de statistiques
ni remise à zéro des cumuls.

Enregistrer le brouillon reste propre à Studio. Aperçu du fichier complet,
vérification explicite, sauvegarde, contrôle de version et validation HA avant
Enregistrer dans HA, avec le droit existant Modifier les templates. Échec : fichier
original restauré. Rechargement de la plateforme réelle, par exemple
`integration.reload`, jamais `sensor.reload`. Sans action, rechargement/redémarrage
manuel ; premier chargement parfois avec redémarrage Core. Aucun redémarrage
automatique ni modification des droits runtime. History Stats dépend de la
rétention du recorder.

## References

- https://www.home-assistant.io/integrations/integration/
- https://www.home-assistant.io/integrations/derivative/
- https://www.home-assistant.io/integrations/statistics/
- https://www.home-assistant.io/integrations/filter/
- https://www.home-assistant.io/integrations/min_max/
- https://www.home-assistant.io/integrations/history_stats/
