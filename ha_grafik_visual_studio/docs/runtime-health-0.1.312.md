# Widget isolation and project services — 0.1.312

## Deutsch

### Widget-Fehlerisolierung

Ein Fehler bei Initialisierung, Eigenschaftsbindungen oder Darstellung eines Widgets unterbricht die übrigen Widgets nicht. Stattdessen erscheint eine kompakte Fehlerkachel mit Name und **Erneut versuchen**. Die gespeicherten Widget-Daten werden nicht gelöscht oder durch die Kachel ersetzt. Auch ein nicht installiertes Widget-Paket blockiert weder Auswahl noch Projektexport. Unbekannte Widget-Felder bleiben beim Speichern erhalten.

Ein unverändert fehlerhaftes Widget wird bis zum manuellen Wiederholen oder einer Änderung seiner Konfiguration nicht immer wieder gerendert. Die Fehlerliste hält höchstens 100 Einträge im Arbeitsspeicher. Rohfehler, Stapelspuren und HA-Werte erscheinen dort nicht. Andere Widgets lassen sich weiterhin bedienen. Fehler in einzelnen hostgesteuerten Uhren werden ebenfalls getrennt behandelt.

### Projektweite Hintergrunddienste

**Runtime-Diagnose** zeigt isolierte Fehler und den Status der gemeinsamen HA-Live-Verbindung, des Wiederherstellungs-Takts, der Uhren und in der Runtime des Tablet-Lebenszyklus. Der Knopf steht in der Runtime unten links, im Editor bei der Statuszeile. Ein angehaltener Dienst lässt sich einzeln erneut starten.

Die vertrauenswürdigen Host-Dienste starten je geöffnetem Projekt und Browser genau einmal. Ein Seitenwechsel oder Widget-Neuzeichnen startet sie nicht neu. Beim Projektwechsel oder Schließen werden ihre Listener, Anfragen und Timer beendet; verspätete Rückmeldungen alter Dienstinstanzen werden verworfen. Ein fehlerhafter Dienst wird angehalten, andere laufen weiter. Der HA-Server behält seine bereits vorhandene gemeinsame Verbindung; es entsteht keine neue HA-Verbindung pro Widget.

Das sind **browsergebundene Dienste**, keine ständig laufenden serverseitigen Automationen: geschlossene Browser führen nichts aus, schlafende Tablets können Timer und Netzwerk pausieren. Widgets bleiben deklarativ; Pakete dürfen keine eigenen Skripte oder Dienste nachladen. Es werden keine neuen Geräteaktionen, Schreibrechte oder automatischen Wiederholungen von Schaltbefehlen aktiviert. Projekte, Optionen, IDs, Statistikdaten und Industrial-Gehäuse bleiben erhalten. Die optionale HA-Integration aus 0.1.311 benötigt für dieses Update keine Änderung.

### Prüfstand

**Prüfstand:** 500 Node- und 216 Python-Tests erfolgreich, 46/1 übersprungen. Produktionscontainer 0.1.312 auf .193 / HA 2026.12.2 nach Sicherung aller Inhalte (729,22 MB) und separater App-/Optionssicherung aktualisiert und gestartet. 192 Typen in 14 Sets mit sicheren Standardwerten geladen, ohne Geräteschaltung. Zwei absichtliche Fehler bleiben getrennt von gesundem Text und Live-Sensor; manuelle Wiederholung, Seitenwechsel, automatisch aktualisierter Wert 21,5 → 42,7, Editor-Auswahl/Speichern und DE/EN/FR-Diagnosen geprüft. Nach Korrektur des eigenen Projekts und Neuladen keine isolierten Fehler, alle Dienste aktiv und keine JS-Konsolenfehler. Gemeinsame HA-Verbindung blieb bei einer Verbindung. Originalprojekt bytegleich, Optionen/Startschalter und ursprünglicher leerer Paketbestand erhalten. Eigenes Projekt mit acht Paketabhängigkeiten exportiert und wiederherstellbar entfernt, Historie geprüft, acht temporäre Pakete und künstliche Testentität entfernt. Rechte und Fernsteuerungsfreigaben nicht aktiviert, Core nicht neu gestartet und .197 nicht berührt. Asynchrone Dienstfehler/Einzelneustart/Ressourcenfreigabe in lokalen Regressionen simuliert; keine physische Tablet-Schlafprüfung, keine vollständige Prüfung aller Optionen/Geräte oder Pixelgleichheit.

## English

### Widget error isolation

Initialization, presentation-binding and rendering errors are contained per widget. A compact error tile displays its name and **Try again**, while healthy peers continue. Stored widget data is retained. Missing widget packages no longer block selection or project export; unknown fields survive saving.

An unchanged failing configuration stays quarantined until retry or editing. Diagnostics retain at most 100 in-memory entries without raw exception messages, stacks or HA values. Individual host-managed clocks are guarded too.

### Project-wide background services

**Runtime diagnostics** lists widget errors and the shared HA live feed, recovery watchdog, clocks and runtime tablet lifecycle. Open it at the runtime's bottom left or the editor status row; failed services can be restarted individually.

Trusted host services run once per open project/browser, survive page changes and redraws, and dispose requests, listeners and timers on project change or closure. Late asynchronous failures cannot affect replacements. One failed service stops without stopping its peers. The existing shared server HA connection remains shared, without per-widget HA connections.

These are **browser services**, not always-on server automations. Closed browsers do not execute them; sleeping tablets may suspend timers and networking. Packages remain declarative and cannot supply executable services. No additional device actions, write permissions or automatic action retries are enabled. Projects, settings, IDs, statistics and Industrial housings are retained. The optional HA integration remains at 0.1.311 and needs no update for this feature.

### Verification

**Verification:** 500 Node and 216 Python tests passed, with 46/1 skips. Production container 0.1.312 updated/started on .193 / HA 2026.12.2 after a full-content 729.22 MB backup and separate app/options backup. All 192 types in 14 sets loaded with safe defaults, without device actions. Two intentional faults remained separate from healthy text and a live sensor; manual retry, page changes, automatic 21.5 → 42.7 update, editor selection/saving and DE/EN/FR diagnostics verified. Repairing the own project and reloading cleared isolated errors; all services stayed active, without JS console errors. The shared HA connection remained one. Original project bytes, options/start flags and original empty package inventory preserved. Own project exported with eight package dependencies and recoverably deleted; history checked, eight temporary packages and artificial test entity removed. Permissions/remote control were not enabled, Core was not restarted and .197 was untouched. Asynchronous service failure/restart/disposal was locally simulated; no physical tablet sleep test, exhaustive device/option test or pixel-parity claim.

## Français

### Isolation des erreurs des widgets

Les erreurs d’initialisation, de liaisons de présentation et de rendu sont isolées par widget. Une tuile compacte affiche son nom et **Réessayer** ; les autres widgets continuent. Les données enregistrées sont conservées. Un paquet absent ne bloque plus la sélection ni l’export du projet ; les champs inconnus sont préservés à l’enregistrement.

Une configuration inchangée reste isolée jusqu’à une nouvelle tentative manuelle ou une modification. La liste garde au plus 100 entrées en mémoire, sans messages bruts, traces d’exception ni valeurs HA. Les horloges gérées par l’hôte sont aussi protégées individuellement.

### Services du projet

**Diagnostic de la runtime** affiche les erreurs ainsi que le flux HA partagé, la surveillance de reprise, les horloges et le cycle de vie tablette. Le bouton se trouve en bas à gauche de la runtime et dans la ligne d’état de l’éditeur. Un service arrêté après une erreur peut être relancé séparément.

Les services de confiance démarrent une fois par projet et navigateur ouvert. Ils restent actifs lors des changements de page et des nouveaux rendus. Le changement de projet ou la fermeture libère requêtes, écouteurs et minuteries ; les erreurs asynchrones tardives n’affectent pas les nouvelles instances. Un service défaillant s’arrête sans interrompre les autres. La connexion HA partagée existante reste unique côté serveur.

Il s’agit de **services du navigateur**, pas d’automatisations serveur permanentes : ils ne fonctionnent pas après sa fermeture, et une tablette en veille peut suspendre réseau et minuteries. Les paquets restent déclaratifs, sans services exécutables. Aucune nouvelle action matérielle, autorisation d’écriture ou répétition automatique de commande n’est activée. Projets, réglages, identifiants, statistiques et boîtiers Industrial sont conservés. L’intégration HA facultative reste en 0.1.311, sans mise à jour nécessaire ici.

### Vérifications

**Vérification :** 500 tests Node et 216 Python réussis, avec 46/1 ignorés. Conteneur 0.1.312 mis à jour/démarré sur .193 / HA 2026.12.2 après sauvegarde de tous les contenus (729,22 Mo) et sauvegarde distincte app/options. Les 192 types de 14 ensembles ont été chargés avec des valeurs sûres, sans commande matérielle. Deux défauts volontaires restent isolés du texte sain et d’un capteur ; nouvelle tentative, changement de page, actualisation automatique 21,5 → 42,7, sélection/enregistrement et diagnostics DE/EN/FR vérifiés. Après correction du projet de test et rechargement, aucune erreur isolée, services actifs et aucune erreur JS. Une seule connexion HA partagée. Projet original identique octet par octet, options/démarrage et inventaire initial vide des paquets conservés. Projet exporté avec huit dépendances puis supprimé de manière récupérable ; historique vérifié, huit paquets temporaires et entité de test retirés. Droits/télécommande non activés, Core non redémarré, .197 intact. Erreurs asynchrones/relance/libération simulées localement ; pas de test physique de veille ni de vérification exhaustive des appareils/options ou d’équivalence visuelle.
