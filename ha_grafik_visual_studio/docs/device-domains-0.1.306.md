# Device domains / Gerätedomänen / Domaines HA — 0.1.306

## Weitere HA-Gerätedomänen {#device-domains}

**0.1.306:** Unter **Geräte** stehen sechs weitere Typen jeweils als Kachel
und Grundrisssymbol bereit. Die fünf bisherigen Typen bleiben unverändert
verfügbar: insgesamt elf Typen / 22 Einträge. Neue Bilder und Bedienelemente
folgen dem Theme; die vollständigen CSS-Gruppen bleiben verfügbar.

| Typ / HA-Domäne | Unterstützte Bedienung |
| --- | --- |
| Rollladen / `cover` | Öffnen, Stoppen, Schließen und Position 0–100 %, nur mit gemeldeter Fähigkeit |
| Ventilator / `fan` | Ein, Aus und Drehzahl 0–100 %, nach unterstützten Funktionen |
| Mediaplayer / `media_player` | Wiedergabe, Pause, Stopp, vorheriger/nächster Titel und Lautstärke 0–100 % |
| Schloss / `lock` | Verriegeln und bestätigtes Entriegeln; keine Fallenöffnung und keine PIN-Verarbeitung |
| Saugroboter / `vacuum` | Start, Pause, Stopp und Rückkehr zur Basis, nach unterstützten Funktionen |
| Binärkontakt / `binary_sensor` | Nur Anzeige: Offen/Geschlossen bei Öffnungskontakten, Bewegung/Keine Bewegung bei Bewegung/Belegung/Anwesenheit, sonst Aktiv/Inaktiv |

Im Editor sind Bedienungen gesperrt. In der Runtime benötigt das Widget eine
passende Entität und eine ausgeschaltete Option **Nur lesen**. Unbekannte oder
nicht verfügbare Zustände bleiben gesperrt; nicht unterstützte Aktionen werden
ausgeblendet. Der Server prüft Zustand und Fähigkeiten unmittelbar vor jedem
Aufruf erneut. Laufende Anfragen werden nicht doppelt gesendet. Ein Fehler
erzeugt keine automatische Wiederholung; Zustand vor einem neuen Versuch prüfen.

Bei Schlössern muss jedes Entriegeln bestätigt werden. Bewegte/blockierte
Schlösser und Schlösser mit PIN-Anforderung benötigen die native HA-Bedienung.
Es werden keine Codes gespeichert. **Nur lesen** ist eine Widget-Einstellung,
keine serverseitige Benutzerberechtigung. Der spätere Rechteausbau bleibt offen.

**Seiten → Aus HA erzeugen** ordnet die sechs Domänen automatisch ihren neuen
Typen zu; erzeugte Kacheln bleiben zunächst **Nur lesen**. Bestehende Seiten
und gespeicherte Widgets werden nicht automatisch umgewandelt. Grundrisssymbole
öffnen dieselben Bedienungen im Popup. Zustandsänderungen aktualisieren Werte,
Regler und Fähigkeiten; größere Kacheln können bei vielen Aktionen sinnvoll sein.

Grenzen: keine Cover-Neigung/Geschwindigkeit, Fan-Presets/Oszillation,
Medienquellen/Streaming-URLs, Schloss-PINs/Fallenöffnung oder herstellerspezifischen
Saugroboter-Karten/Raumkommandos. Andere Domänen bleiben reine Wertanzeigen.
Die allgemeine Studio-Oberfläche bleibt DE/EN; Geräte-Eigenschaften und Runtime
unterstützen DE/EN/FR. Namen und Entitäts-IDs werden nicht übersetzt.

Prüfstand: 451 Node- und 159 Python-Tests erfolgreich, 46/1 umgebungsbedingt
übersprungen. Lokale Simulation ohne echte HA-Verbindung: Kacheln, Popups,
DE/EN/FR, feste Aktionen, Regler, Abbrechen/Bestätigen beim Entriegeln und
Live-Zustände geprüft. Frische Vollsicherung auf .193 / HA 2026.12.2: 385,34 MB.
Live-Test 0.1.306 auf .193 / HA 2026.12.2 erfolgreich: zwölf Kachel-/Grundriss-Widgets mit sechs eigenen Testzuständen, DE/EN/FR, Popups, Nur-lesen-Sperren, Ausfall/Wiederkehr, Speichern/Neuladen, Export und Versionsverlauf. Fehlende Cover-Fähigkeit und fehlende Entriegelungsbestätigung wurden vor der Befehlsweitergabe blockiert. Keine Geräteschaltung. Ursprüngliche Projekte bytegleich, App-Optionen/Startschalter unverändert; Testprojekt und Testzustände anschließend bereinigt. Dies prüft die Software mit künstlichen Zuständen, keine vollständige reale Geräteabdeckung.

## Additional HA device domains {#device-domains}

**0.1.306:** **Devices** offers six more types as tiles and floor-plan markers.
The original five remain available: eleven types / 22 entries in total.
Artwork and controls follow the theme; full standard CSS groups remain available.

| Type / HA domain | Supported controls |
| --- | --- |
| Cover / `cover` | Open, stop, close and position 0–100 %, with reported capabilities |
| Fan / `fan` | On, off and speed 0–100 %, according to supported features |
| Media player / `media_player` | Play, pause, stop, previous/next track and volume 0–100 % |
| Lock / `lock` | Lock and confirmed unlock; no latch opening or PIN processing |
| Vacuum / `vacuum` | Start, pause, stop and return to base, according to features |
| Binary contact / `binary_sensor` | Display only: open/closed for opening contacts, motion/no motion for motion/occupancy/presence, otherwise active/inactive |

Controls are disabled in the editor. Runtime requires a matching entity and
**Read only** disabled on the widget. Unknown/unavailable states stay disabled;
unsupported actions are hidden. The server rechecks state and capabilities before
every action. Concurrent duplicates are suppressed. Errors never trigger an
automatic retry; check state before trying again deliberately.

Every unlock needs confirmation. Moving/jammed locks and locks requiring a PIN
need native HA controls. No codes are stored. **Read only** is a widget setting,
not a server-side user permission; the separate permission roadmap remains open.

**Pages → Generate from HA** maps these six domains to their new types;
generated tiles still start **read-only**. Existing pages/widgets are not converted.
Floor-plan markers open the same controls in a popup. Live changes update states,
sliders and capabilities. Larger tiles can help when many actions are available.

Limits: no cover tilt/speed, fan presets/oscillation, media sources/streaming URLs,
lock PINs/latch opening or vendor-specific vacuum maps/room commands. Other
domains remain value displays. The overall shell remains DE/EN; device properties
and runtime support DE/EN/FR. User names and entity IDs are never translated.

Verification: 451 Node and 159 Python tests passed, with 46/1 environment-related
skips. Isolated local simulation: tiles, popups, DE/EN/FR, native actions, sliders,
unlock cancel/confirm and live states passed. Fresh .193 / HA 2026.12.2 full backup:
385.34 MB. Live 0.1.306 passed on .193 / HA 2026.12.2: twelve tile/floor-plan widgets with six own test states, DE/EN/FR, popups, read-only guards, unavailable/recovery, save/reload, export and history. Missing cover capability and missing unlock confirmation blocked commands before dispatch. No device switching. Original projects byte-identical, app options/start switches unchanged; own project/test states cleaned up. Software tested with artificial states, not full physical device coverage.

## Domaines HA supplémentaires {#device-domains}

**0.1.306 :** **Appareils** propose six types supplémentaires, en tuile et en
marqueur de plan. Les cinq types précédents restent disponibles : onze types /
22 entrées. Images et commandes suivent le thème ; groupes CSS complets conservés.

| Type / domaine HA | Commandes prises en charge |
| --- | --- |
| Volet / `cover` | Ouvrir, arrêter, fermer et position 0–100 %, selon les capacités déclarées |
| Ventilateur / `fan` | Marche, arrêt et vitesse 0–100 %, selon les fonctions disponibles |
| Lecteur multimédia / `media_player` | Lecture, pause, arrêt, titre précédent/suivant et volume 0–100 % |
| Serrure / `lock` | Verrouiller et déverrouiller après confirmation ; sans ouverture du pêne ni code PIN |
| Aspirateur robot / `vacuum` | Démarrer, pause, arrêter et retour à la base, selon les fonctions |
| Contact binaire / `binary_sensor` | Affichage seul : ouvert/fermé pour les contacts d’ouverture, mouvement/aucun mouvement pour mouvement/occupation/présence, sinon actif/inactif |

Commandes désactivées dans l’éditeur. En exécution, choisir une entité adaptée
et désactiver **Lecture seule** sur le widget. États inconnus/indisponibles bloqués ;
actions non prises en charge masquées. Le serveur revérifie état et capacités
avant chaque action. Requêtes concurrentes dédoublonnées ; aucune répétition
automatique après erreur. Vérifier l’état avant un nouvel essai volontaire.

Tout déverrouillage exige une confirmation. Serrures en mouvement/bloquées ou
exigeant un PIN : utiliser les commandes HA natives. Aucun code enregistré.
**Lecture seule** est un réglage de widget, pas un droit utilisateur côté serveur ;
la gestion séparée des droits reste un chantier ouvert.

**Pages → Générer depuis HA** associe ces domaines aux nouveaux types ; les
tuiles générées commencent toujours en **lecture seule**. Pages/widgets existants
non convertis. Les marqueurs ouvrent les mêmes commandes dans une fenêtre.
Les changements actualisent états, curseurs et capacités. Agrandir les tuiles
si de nombreuses actions sont disponibles.

Limites : sans inclinaison/vitesse des volets, préréglages/oscillation des
ventilateurs, sources/URL multimédias, PIN/ouverture du pêne ou cartes/commandes
de pièces propres aux aspirateurs. Autres domaines : affichage de valeur.
Interface générale DE/EN ; propriétés et exécution des appareils DE/EN/FR.
Noms personnels et identifiants d’entité jamais traduits.

Vérification : 451 tests Node et 159 Python réussis, 46/1 ignorés selon
l’environnement. Simulation locale isolée : tuiles, fenêtres, DE/EN/FR,
actions natives, curseurs, annulation/confirmation du déverrouillage et états
en direct vérifiés. Sauvegarde complète .193 / HA 2026.12.2 : 385,34 Mo.
Test réel 0.1.306 sur .193 / HA 2026.12.2 réussi : douze widgets tuile/plan avec six états de test, DE/EN/FR, fenêtres, lecture seule, indisponibilité/retour, enregistrement/rechargement, export et historique. Capacité de volet absente et confirmation de déverrouillage absente : commandes bloquées avant envoi. Aucun appareil actionné. Projets originaux identiques octet par octet, options/démarrage inchangés ; projet et états de test nettoyés. Logiciel testé avec des états artificiels, sans couverture matérielle complète.

## References

Native feature flags/actions checked against Home Assistant Core 2026.12.2: [cover](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/cover/const.py), [fan](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/fan/const.py), [media_player](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/media_player/const.py), [lock](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/lock/const.py), [vacuum](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/vacuum/const.py).
