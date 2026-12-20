# Grafik Visual Studio 0.1.317

## Mediaplayer: Shuffle, Repeat und Album {#media-player-317}

Neu in **0.1.317** für die integrierten Typen `device-media-tile` und `device-media-floorplan`. Vorhandene Widgets behalten ihre bisherige Darstellung; es wird kein Projekt automatisch umgestellt und kein neues Widget-Paket benötigt. Industrial-Gehäuse bleiben unverändert.

Im WIDGET-Reiter sind zwei zusätzliche Gruppen zunächst ausgeschaltet:

- **Mediaplayer-Erweiterungen** (`mediaExtrasEnabled`): Stopp bei Bedarf ausblenden, Zufallswiedergabe und Wiederholung hinzufügen sowie Medientitel, Interpret und Album einzeln anzeigen. Stopp bleibt ohne diese Gruppe wie bisher sichtbar, sofern das Gerät ihn unterstützt.
- **Mediaplayer-Größen** (`mediaSizesEnabled`): Titel-, Interpret- und Albumschrift von 8 bis 64 px, Bedienhöhe von 24 bis 80 px und Bedienschrift von 10 bis 32 px. Leere Werte übernehmen die bisherige Schrift/Bedienung. Importierte Werte werden für die Darstellung begrenzt; Position und Widget-Abmessungen werden nicht verändert.

**HA-Bedienung:** Shuffle verwendet `media_player.shuffle_set` mit einem echten Boolean; Repeat verwendet `media_player.repeat_set` mit `off`, `one` oder `all`. Die Auswahl wird übersetzt, die technischen Werte bleiben gleich. Frontend und Server prüfen Entitätsdomäne, Verfügbarkeit und HA-Fähigkeiten erneut (`SHUFFLE_SET` 32768, `REPEAT_SET` 262144). Ohne Unterstützung fehlen die neuen Bedienelemente. Bei unbekanntem Shuffle-Zustand bleibt die Umschaltung gesperrt; Repeat zeigt zunächst einen unbekannten Zustand und sendet nur nach einer ausdrücklichen gültigen Auswahl.

Editor und „Nur lesen“ senden keine Befehle. Während eines Auftrags bleiben Eingaben gesperrt; keine automatischen Wiederholungen und keine optimistische Änderung der HA-Werte. Bei einem Fehler erscheint eine Rückmeldung; ein späterer bewusster Versuch ist möglich. Bestehende serverseitige Zugriffsrechte bleiben wirksam.

**Informationen:** `media_title`, `media_artist` beziehungsweise ersatzweise `media_album_artist` sowie `media_album_name` werden als Text dargestellt. Auch reine Attributänderungen bei unverändertem Wiedergabestatus aktualisieren die Anzeige. Leere oder nicht verfügbare Angaben werden ausgeblendet. In Grundriss-Markern stehen diese Informationen im Popup. Lange Texte umbrechen, kleine Kacheln können vertikal scrollen. Neue Bedienelemente folgen dem App-Theme; gespeicherte Entitäten, Farben, Aktionen und Größen bleiben erhalten.

**Originalvergleich:** [VIS-2 README](https://github.com/ioBroker/ioBroker.vis-2/blob/06b5e8d1e83aa182386fe8eae8011b7a1efe90c0/README.md#L438) und `packages/iobroker.vis-2/src-vis/src/Vis/Widgets/Standard/devices/mediaDevice.tsx`, geprüft am 20.12.2026. Aktuelles master 06b5e8d1e83aa182386fe8eae8011b7a1efe90c0, letztes Release v2.20.19. Die Player-Änderungen aus #757 stehen weiterhin unter WORK IN PROGRESS. Dies ist eine eigene HA-Umsetzung ohne übernommenen VIS-2-Code, keine Behauptung vollständiger Original-/Pixelgleichheit.

**Prüfstand:** 531 Node-/220 Python-Tests erfolgreich, 53/1 im allgemeinen Lauf übersprungen; separater Chrome-Test in DE/EN/FR mit Editor/Runtime, alten Widgets, Aktualisierung reiner Attribute, typisierten Befehlen gegen lokale Testantworten, Gerätefähigkeitsverlust, unbekannten Werten, Fehler/Wiederholung, Grundriss-Popup, 96 × 72 und 390 × 844 sowie Hell-/Dunkel-Theme. Keine Geräteschaltungen. Frische Vollsicherung auf .193: 733,96 MB plus separate Projekt-/Optionssicherung. Live auf .193 / HA 2026.12.2 mit zehn eigenen Widgets und vier temporären Mediaplayer-Zuständen geprüft: Speichern/Neuladen, optionale Größen, unveränderte Altansicht, Grundriss-Popup sowie automatische Attributaktualisierung und Ausfall/Wiederverbindung erfolgreich. Alle Testwidgets nur lesend; ungültige Befehle serverseitig abgewiesen. Originalprojekt bytegenau, Optionen und Paketbestand erhalten; eigener Projekt-/Versionsverlauf exportiert und Testobjekte bereinigt. Keine Geräteschaltungen, kein Core-Neustart; .197 unverändert.


---

## Media player: shuffle, repeat and album {#media-player-317}

New in **0.1.317** for the built-in `device-media-tile` and `device-media-floorplan` types. Existing widgets retain their previous appearance; no project is migrated automatically and no additional widget package is needed. Industrial housings remain unchanged.

Two additional groups in the WIDGET tab are initially disabled:

- **Media player extensions** (`mediaExtrasEnabled`): optionally hide Stop, add Shuffle and Repeat, and show media title, artist and album independently. Without this group, Stop remains visible as before when supported by the device.
- **Media player sizes** (`mediaSizesEnabled`): title/artist/album fonts from 8 to 64 px, control height from 24 to 80 px and control font from 10 to 32 px. Empty values inherit the previous text/control styling. Imported values are bounded for rendering; positions and widget dimensions are not changed.

**HA controls:** Shuffle uses `media_player.shuffle_set` with a real Boolean; Repeat uses `media_player.repeat_set` with `off`, `one` or `all`. Labels are translated; technical values remain stable. Frontend and server recheck entity domain, availability and HA features (`SHUFFLE_SET` 32768, `REPEAT_SET` 262144). Unsupported controls are hidden. Unknown shuffle state disables toggling; Repeat initially shows an unknown state and sends only after an explicit valid selection.

Editor and Read only send no commands. Inputs stay disabled during a request; no automatic retries or optimistic HA state changes. A failure is reported and a later deliberate retry is possible. Existing server-side access rights remain effective.

**Information:** `media_title`, `media_artist` with `media_album_artist` as fallback, and `media_album_name` are rendered as text. Attribute-only changes update the display even when playback state stays the same. Empty or unavailable information is hidden. Floor-plan markers show this information in the popup. Long text wraps and small tiles can scroll vertically. New controls follow the app theme; stored entities, colours, actions and sizes are retained.

**Original comparison:** [VIS-2 README](https://github.com/ioBroker/ioBroker.vis-2/blob/06b5e8d1e83aa182386fe8eae8011b7a1efe90c0/README.md#L438) and `packages/iobroker.vis-2/src-vis/src/Vis/Widgets/Standard/devices/mediaDevice.tsx`, checked on 20 December 2026. Current master 06b5e8d1e83aa182386fe8eae8011b7a1efe90c0, latest release v2.20.19. Player changes from #757 remain WORK IN PROGRESS. This is an original HA implementation with no copied VIS-2 code, not a claim of full upstream/pixel parity.

**Verification:** 531 Node/220 Python tests passed, with 53/1 skipped in general suites; a separate Chrome test covers DE/EN/FR editor/runtime, legacy widgets, attribute-only updates, typed commands against local test responses, capability loss, unknown values, failure/retry, floor-plan popup, 96 × 72 and 390 × 844, and light/dark themes. No device switching. Fresh full .193 backup: 733.96 MB plus separate project/options backup. Tested live on .193 / HA 2026.12.2 with ten own widgets and four temporary media-player states: save/reload, optional sizes, unchanged legacy appearance, floor-plan popup, automatic attribute updates and loss/recovery passed. All test widgets read-only; invalid commands rejected by the server. Original project bytes, options and package inventory retained; own project/version history exported and test objects cleaned up. No device switching or Core restart; .197 unchanged.


---

## Lecteur multimédia : lecture aléatoire, répétition et album {#media-player-317}

Nouveau dans **0.1.317**, pour les types intégrés `device-media-tile` et `device-media-floorplan`. Les widgets existants conservent leur présentation ; aucune migration automatique de projet ni paquet supplémentaire. Les boîtiers Industrial restent inchangés.

Deux groupes supplémentaires de l’onglet WIDGET sont initialement désactivés :

- **Extensions du lecteur multimédia** (`mediaExtrasEnabled`) : masquer Arrêter si nécessaire, ajouter Lecture aléatoire et Répétition, afficher séparément titre du média, interprète et album. Sans ce groupe, Arrêter reste visible comme auparavant si l’appareil le permet.
- **Tailles du lecteur multimédia** (`mediaSizesEnabled`) : polices titre/interprète/album de 8 à 64 px, hauteur des commandes de 24 à 80 px et texte des commandes de 10 à 32 px. Les valeurs vides héritent du style précédent. Les valeurs importées sont bornées pour l’affichage ; positions et dimensions des widgets restent inchangées.

**Commandes HA :** Lecture aléatoire utilise `media_player.shuffle_set` avec un vrai booléen ; Répétition utilise `media_player.repeat_set` avec `off`, `one` ou `all`. Les libellés sont traduits, les valeurs techniques restent stables. Interface et serveur revérifient domaine de l’entité, disponibilité et capacités HA (`SHUFFLE_SET` 32768, `REPEAT_SET` 262144). Les commandes non prises en charge sont masquées. Un état aléatoire inconnu désactive le basculement ; Répétition indique d’abord un état inconnu et n’envoie qu’après un choix valide explicite.

L’éditeur et Lecture seule n’envoient aucune commande. Les entrées restent désactivées pendant une requête ; aucune relance automatique ni modification optimiste de l’état HA. Une erreur est signalée ; un nouvel essai volontaire reste possible. Les droits existants côté serveur restent effectifs.

**Informations :** `media_title`, `media_artist` avec repli sur `media_album_artist`, et `media_album_name` sont affichés comme texte. Les seuls changements d’attributs actualisent l’affichage même si l’état de lecture reste identique. Les informations vides ou indisponibles sont masquées. Les marqueurs du plan présentent ces informations dans la fenêtre. Les textes longs reviennent à la ligne et les petites tuiles peuvent défiler verticalement. Les nouvelles commandes suivent le thème de l’application ; entités, couleurs, actions et tailles enregistrées sont conservées.

**Comparaison originale :** [VIS-2 README](https://github.com/ioBroker/ioBroker.vis-2/blob/06b5e8d1e83aa182386fe8eae8011b7a1efe90c0/README.md#L438) et `packages/iobroker.vis-2/src-vis/src/Vis/Widgets/Standard/devices/mediaDevice.tsx`, vérifiés le 20 décembre 2026. Master actuel 06b5e8d1e83aa182386fe8eae8011b7a1efe90c0, dernière version v2.20.19. Les changements du lecteur issus de #757 restent WORK IN PROGRESS. Réalisation HA originale sans code VIS-2 copié ; aucune équivalence complète ou pixel par pixel annoncée.

**Vérification :** 531 tests Node/220 Python réussis, 53/1 ignorés dans les suites générales ; test Chrome séparé DE/EN/FR : éditeur/runtime, anciens widgets, changements d’attributs, commandes typées avec réponses locales de test, perte de capacités, valeurs inconnues, erreur/nouvel essai, fenêtre du plan, 96 × 72 et 390 × 844, thèmes clair/sombre. Aucun appareil commandé. Sauvegarde complète récente sur .193 : 733,96 Mo et copie séparée projets/options. Testé sur .193 / HA 2026.12.2 avec dix widgets propres et quatre états multimédias temporaires : enregistrement/rechargement, tailles facultatives, ancienne présentation inchangée, fenêtre du plan, actualisation automatique des attributs et perte/reprise réussis. Widgets de test en lecture seule ; commandes invalides refusées par le serveur. Projet initial conservé octet par octet, options et paquets inchangés ; projet/historique exportés et tests nettoyés. Aucun appareil commandé ni redémarrage de Core ; .197 inchangé.
