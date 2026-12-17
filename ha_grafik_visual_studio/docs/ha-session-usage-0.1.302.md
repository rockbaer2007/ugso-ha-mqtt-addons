# HA-Verbindung und Entitätsverwendung / HA session and entity usage / Connexion HA et utilisation des entités

## Deutsch

**0.1.302** hält eine gemeinsame serverseitige HA-WebSocket-Verbindung für alle
Editor-/Runtime-Fenster dieser App. Eine authentifizierte Verbindung allein genügt
nicht: HA muss `running` melden, das Ereignisabonnement muss bestätigt und der
erste vollständige Zustandsbestand geladen sein. Erst dann erscheint **HA bereit**.
Das bedeutet nicht, dass jede einzelne Integration oder Entität verfügbar ist.

Danach aktualisieren `state_changed`-Ereignisse den Cache. Browser abonnieren nur
Änderungen ihrer sichtbaren Quellen über begrenzte HTTP-Warteanfragen, maximal
20 Sekunden. Änderungen werden höchstens zweimal pro Sekunde zusammengeführt.
Bis zu 1.000 Quellen je Browser werden direkt beobachtet; weitere Quellen folgen
dem 30-Sekunden-Kontrollabruf, mit Hinweis im Verbindungsstatus.
Bestehende Attributfilter bleiben wirksam; Benachrichtigungen enthalten keine
Attributwerte oder Zugangsdaten. Ein 30-Sekunden-Kontrollabruf erhält Prognosen,
Betrachterdaten und Wiederanlauf; Zustände stammen dabei aus dem gemeinsamen Cache.
Versteckte Browser pausieren, bei Rückkehr werden die Quellen neu abgeglichen.

Bei Abbruch werden alte Cachewerte verworfen. Wiederanmeldung mit neuem vollständigem
Abgleich erfolgt mit steigender Wartezeit von 1 bis höchstens 30 Sekunden. Während
HA nicht bereit ist, werden Schaltaufträge abgewiesen, nicht aufgespart. Ein Auftrag
mit unklarem Ergebnis wird nicht automatisch wiederholt. Bestehende optionale
Runtime-Ausgänge behalten ihre Funktion; die neue Verbindung erzeugt keine eigenen
Schaltaufträge. Die Anmeldung bleibt im App-Server, ohne neue Tokenfelder im Browser.

Unter **Projekte → Entitätsverwendung** eine vollständige ID eingeben, etwa
`sensor.mein_verbrauch`, und **Suchen** wählen. Gespeicherte aktive Studio-Projekte
werden einschließlich eigener verschachtelter Tab-Seiten durchsucht. Treffer zeigen
Projekt, Seite, Widget und Feldpfad. ID-Bindungen und Vorkommen in freiem Text sind
unterschieden; es wird nichts automatisch ersetzt. Ein Ergebnis öffnet einen neuen
Editor-Tab mit Seite und ausgewähltem Widget. Offene Entwürfe im bisherigen Tab
bleiben dadurch erhalten. Bei eigenen Tab-Seiten führt der Link in deren Oberfläche.

Die Suche enthält keine Versionsarchive, gelöschten Projekte, ungespeicherten Entwürfe
oder HA-Automationen außerhalb des Studios. **Keine Verwendung** beweist deshalb
nicht, dass eine Entität gefahrlos gelöscht werden kann. Grenzen: 1.000 Projektdateien,
1 MB je Datei, 100 Treffer je UI-Seite, maximal 10.000 Treffer zur Navigation.
Übersprungene Dateien und Prüfgrenzen werden als unvollständiges Ergebnis gemeldet.
Suchdialog und Verbindungsanzeige unterstützen DE/EN/FR separat von der allgemeinen
Studio-Oberfläche (weiter DE/EN). Vorhandene Projekte, IDs, CSS-Gruppen und Einstellungen
werden nicht migriert oder umgeschrieben.

Prüfstand: 412 Node- und 151 Python-Tests erfolgreich; 46 Browser-Fixture-Tests und
ein optionaler Python-Test übersprungen. Zusätzlicher lokaler Browsertest mit
isolierter HA-Simulation: wechselnde Push-Werte, zwei Projekte, Zielwidget-Auswahl,
DE/EN/FR und Dialoglayout. Live-Test auf .193 mit HA 2026.12.2 am 17.12.2026:
Version 0.1.302, HA bereit und genau eine gemeinsame Verbindung; Testwerte 11 → 22 → 33,
separate Runtime, drei Bindungen in zwei Projekten und ausgewähltes Zielwidget in
zweifach verschachtelten eigenen Tabs. Suche DE/EN/FR geprüft. Nach zusätzlichem
App-Neustart erneut bereit. Ursprüngliche Projektliste und alle Projektdateien
bytegleich; App-Schalter unverändert. Eigene Testprojekte wiederherstellbar entfernt,
temporären Testsensor entfernt. Experimentell-Kennzeichnung entfernt.

## English

**0.1.302** maintains one server-owned HA WebSocket for this app's editor/runtime
windows. Authentication alone is insufficient: HA must report `running`, the event
subscription must be acknowledged and the initial state snapshot loaded before
**HA ready** appears. This does not guarantee every integration/entity is available.

`state_changed` events update the cache. Browsers watch their visible sources through
bounded HTTP long polling (up to 20 seconds), coalescing changes at most twice per
second. Up to 1,000 sources per browser are watched directly; further sources use
the 30-second watchdog, indicated in the connection status.
Existing attribute filtering remains; notifications contain no attribute
values or credentials. A 30-second watchdog preserves forecasts/viewer metadata and
recovery, with states served from the shared cache. Hidden browsers pause and refresh
their sources when returning.

Disconnect clears stale cache values. Reconnect resynchronizes the complete snapshot,
with backoff from 1 to 30 seconds. Offline actions are rejected, never queued; an
uncertain action is never retried automatically. Existing optional runtime outputs
retain their behavior; the new connection does not generate actions itself.
Authentication stays on the server, without new browser token fields.

Choose **Projects → Entity usage**, enter an exact full entity ID and **Search**.
Saved active Studio projects, including owned nested tab pages, are searched.
Results identify project/page/widget/field, distinguishing bindings from free text.
Nothing is replaced automatically. A result opens a new editor tab at the page and
selected widget (including owned tab surfaces), preserving drafts in the original tab.

Version archives, deleted projects, unsaved drafts and external HA automations are
excluded. **No usage found** is not proof that deleting an entity is safe. Limits:
1,000 project files, 1 MB per file, 100 results per UI page, navigation up to 10,000
results. Skipped files/scan limits are reported as incomplete. New search/status UI
supports DE/EN/FR; the general Studio shell remains DE/EN. Existing projects, IDs,
CSS groups and settings are not migrated or rewritten.

Verification: 412 Node and 151 Python tests passed; 46 browser-fixture tests and one
optional Python test skipped. Isolated local browser simulation verified changing
push values, two-project search, selected-widget links, DE/EN/FR and dialog layout.
Live verified on .193 with HA 2026.12.2 on 2026-12-17: version 0.1.302, HA ready,
one shared connection, test values 11 → 22 → 33, separate runtime, three bindings
across two projects and selected target in two nested owned tabs. Search checked
in DE/EN/FR. Ready again after an additional app restart. Original project list
and every original project file byte-identical; app switches preserved. Test
projects moved to recoverable trash and temporary test sensor removed.
Experimental package status removed.

## Français

**0.1.302** maintient une connexion WebSocket HA côté serveur partagée entre les
fenêtres de l’éditeur/runtime de cette app. L’authentification seule ne suffit pas :
HA doit indiquer `running`, l’abonnement doit être confirmé et le premier ensemble
d’états chargé avant **HA prêt**. Cela ne garantit pas la disponibilité de chaque
intégration ou entité.

Les événements `state_changed` actualisent le cache. Les navigateurs suivent les
sources visibles par des requêtes HTTP en attente (20 secondes maximum), avec
regroupement des changements au plus deux fois par seconde. Jusqu’à 1 000 sources
par navigateur sont suivies directement ; les autres utilisent le contrôle de
30 secondes, avec indication dans l’état de connexion. Les filtres d’attributs
existants restent actifs ; aucune valeur d’attribut ni donnée d’authentification dans
les notifications. Un contrôle toutes les 30 secondes conserve prévisions, données
du visiteur et reprise ; les états proviennent du cache partagé. Les navigateurs
masqués suspendent les requêtes et réactualisent leurs sources au retour.

Une coupure efface les anciennes valeurs. La reconnexion recharge tous les états,
avec attente progressive de 1 à 30 secondes. Les actions hors ligne sont refusées,
jamais mises en attente ; une action au résultat incertain n’est jamais répétée
automatiquement. Les sorties runtime optionnelles existantes conservent leur
fonctionnement ; la nouvelle connexion ne crée pas d’actions. L’authentification
reste côté serveur, sans nouveau champ de jeton dans le navigateur.

Dans **Projets → Utilisation des entités**, saisir un ID complet puis **Rechercher**.
La recherche couvre les projets Studio actifs enregistrés et les pages d’onglets
propres imbriquées. Les résultats indiquent projet/page/widget/champ et distinguent
liaisons et texte libre. Aucun remplacement automatique. Un lien ouvre un nouvel
onglet d’éditeur sur la page avec le widget sélectionné, y compris les surfaces
d’onglets propres, sans perdre les brouillons de l’onglet initial.

Archives de versions, projets supprimés, brouillons non enregistrés et automatisations
HA externes sont exclus. **Aucune utilisation trouvée** ne prouve pas qu’une entité
peut être supprimée sans risque. Limites : 1 000 fichiers, 1 Mo par fichier, 100
résultats par page, navigation jusqu’à 10 000 résultats. Fichiers ignorés et limites
sont signalés comme résultat incomplet. Nouveaux dialogues/états DE/EN/FR ; interface
générale toujours DE/EN. Projets, IDs, groupes CSS et paramètres existants conservés.

Vérifications : 412 tests Node et 151 tests Python réussis ; 46 tests avec environnement
navigateur dédié et un test Python facultatif ignorés. Simulation locale dans le
navigateur : valeurs push variables, recherche dans deux projets, widget sélectionné,
DE/EN/FR et disposition du dialogue. Vérifié sur .193 avec HA 2026.12.2 le 17/12/2026 :
version 0.1.302, HA prêt, une connexion partagée, valeurs 11 → 22 → 33, runtime séparé,
trois liaisons dans deux projets et widget sélectionné dans deux onglets propres
imbriqués. Recherche DE/EN/FR vérifiée. Prêt après un redémarrage supplémentaire
de l’app. Liste et fichiers des projets originaux identiques ; réglages conservés.
Projets de test supprimés de façon récupérable et capteur temporaire retiré.
Mention expérimentale retirée.

## Protocol reference

[Home Assistant WebSocket API](https://contributors.home-assistant.io/core/internals/websocket-api/)
and [HA 2026.12.2 get_config implementation](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/websocket_api/commands.py).
