# Runtime-/Tablet-Fernsteuerung / Runtime remote control / Télécommande du runtime

## Deutsch

Studio **0.1.311** ergänzt vier HA-Fernbefehle für die Runtime. App-Freigabe und browserlokale Zustimmung sind zunächst aus. Bestehende Projekte, Optionen, IDs, Statistiken und Industrial-Gehäuse bleiben erhalten. Die Befehle ändern keine Projektdateien.

### Einrichten

1. Vor dem Update eine vollständige HA-Sicherung einschließlich Studio erstellen. App aktualisieren. Die optionale Integration aus `grafik-runtime-ha-integration-0.1.311.zip` nach `/config/custom_components/` entpacken; der Ordner muss anschließend `/config/custom_components/ha_grafik_visual_studio/` heißen. Vorhandene Integrationsdateien zuvor sichern und mit der neuen Version ersetzen. HA-Konfiguration prüfen und Core neu starten. Die Integration gehört zur UGSo-App, sie ist kein Bestandteil von HA Core.
2. Unter **Einstellungen → Geräte & Dienste → Integration hinzufügen → HA Grafik Visual Studio Panels** einmal einrichten. Ein vorhandener YAML-Eintrag `ha_grafik_visual_studio:` funktioniert weiter; in diesem Fall keine zusätzliche Einrichtung nötig. Die Integration ergänzt die bisherigen Admin-Seiten und die HA-Aktion `ha_grafik_visual_studio.runtime_command`.
3. Im Studio-Editor über vertrauenswürdigen HA-Ingress als aktiver HA-Administrator **Runtime-Fernsteuerung** öffnen und die App-Freigabe speichern. Der Dialog folgt der Widget-Sprache DE/EN/FR. Diese Freigabe ist unabhängig von der optionalen Rechteverwaltung aus 0.1.310; auch bei ausgeschalteten Projektrechten benötigt Fernsteuerung eine echte Ingress-Identität.
4. Die eigenständige Runtime im gewünschten Browser öffnen oder nach Aktivierung neu laden. Unten rechts **Runtime-Fernsteuerung** wählen, einen Namen vergeben und **Diesen Browser fernsteuern lassen** speichern. Zustimmung gilt browserlokal; jeder Tab hat eine eigene Ziel-ID. Ein Editor, Inline-Runtime oder eingebetteter Tab meldet sich nicht als Empfänger an.
5. Den YAML-Vorschlag aus dem Browserdialog oder der aktiven Browserliste in eine HA-Automation übernehmen. Studio-ID, Projekt-ID, Browser-ID und Seiten-ID exakt aus dem Dialog kopieren. Eine Studio-ID gehört zur konkreten App-Installation und wird nicht mit Projektpaketen exportiert. `browser_id: all` adressiert alle aktuell freigegebenen Browser des angegebenen Projekts.

```yaml
actions:
  - action: ha_grafik_visual_studio.runtime_command
    data:
      studio_id: "STUDIO_ID_AUS_DIALOG"
      project_id: "main"
      browser_id: "BROWSER_ID_AUS_DIALOG"
      command: show_page
      page_id: "SEITEN_ID_AUS_DIALOG"
```

Die Großbuchstaben sind Platzhalter und müssen vor Ausführung ersetzt werden.

| `command` | Zusätzliche Angaben | Wirkung |
| --- | --- | --- |
| `show_page` | `page_id` | Gespeicherte sichtbare Seite innerhalb desselben Projekts anzeigen; aktuelle Seitenrechte gelten zusätzlich |
| `refresh` | Keine | HA-Werte über die gemeinsame Verbindung neu lesen |
| `reload` | Keine | Runtime nach Quittierung neu laden; die aktuell angezeigte Seite beibehalten, keine Projektdatei speichern |
| `message` | `message`, optional `duration: 5` | Reinen Text einblenden, 1–500 Zeichen, 3–30 Sekunden; kein HTML |

Die HA-Aktion ist HA-Administratoren und systemseitigen Automationen vorbehalten. Sie versendet ein natives HA-Ereignis über die vorhandene gemeinsame HA-Verbindung. Ein erfolgreicher HA-Aktionsaufruf bestätigt **den Versand, nicht die Ausführung auf dem Tablet**. Im Studio-Dialog die Ergebnisliste aktualisieren: `applied` bedeutet ausgeführt beziehungsweise bei `reload` zum Neuladen angenommen; `busy`, `hidden`, `denied`, `expired` und `failed` zeigen verworfene/fehlgeschlagene Befehle. Für mehrere Befehle genügend Abstand lassen und Quittungen prüfen; ein offener Befehl wird nicht ersetzt oder automatisch wiederholt.

### Grenzen und Rücknahme

Nur sichtbare, verbundene und freigegebene Runtime-Fenster reagieren. Ein HA-Ereignis verfällt spätestens zehn Sekunden nach Erzeugung. Keine dauerhafte Warteschlange: offline, nach Wiederverbindung, bei Server-Neustart oder entzogenen Rechten werden alte Befehle nicht nachgeholt. Offene Dialoge, laufende Schreibvorgänge und erfasste Drag-/Bedienvorgänge blockieren die Ausführung. Änderungen an Rechten gelten bei der nächsten Anfrage. Bis zu 32 aktive Browser, kurzlebige Sitzungstoken nur im Arbeitsspeicher; die Admin-Liste zeigt keine Token und keine Meldungstexte im Ergebnisverlauf.

Dies schaltet keinen Bildschirm ein, entsperrt kein Tablet und setzt keine Helligkeit. Ein schlafender Browser muss durch Betriebssystem/Companion/Kiosk-Software aufgeweckt werden; deren Einbindung ist nicht Bestandteil dieser Version. Standalone ohne authentifizierten HA-Ingress erhält keine neue Anmeldung. Zum Abschalten die Zustimmung im Browser entfernen und die App-Freigabe ausschalten. Die Freigabe liegt getrennt von Projekten in `/data/runtime-control.json`, frühere Konfigurationen in `/data/runtime-control-history/`; Projektimporte aktivieren sie nicht.

**Prüfstand:** 490 Node- und 216 Python-Tests erfolgreich (46/1 übersprungen). Live 0.1.311 auf .193 / HA 2026.12.2 nach Vollbackup (728,26 MB) und separater App-/Optionssicherung installiert und gestartet. Optionale Integration per UI eingerichtet, native HA-Aktion sowie Seitenwechsel, Datenaktualisierung, Neuladen auf aktueller Seite und Klartextmeldung mit vier `applied`-Quittungen geprüft. Offener Dialog ergab `busy`; Editor blieb auf seiner Seite. App- und Browser-Freigabe danach ausgeschaltet, keine aktiven Browser; DE/EN/FR geprüft. Native HA-Editor-Seite nach Korrektur des App-Detailabrufs, versioniertem Modul/Element und Schutz vor Doppelregistrierung fehlerfrei. Sechs direkte/gefälschte API-Anfragen mit 403 verweigert. Originalprojekt bytegleich, Optionen/Startschalter und Paketbestand unverändert; Testprojekt wiederherstellbar entfernt, Export und Historie geprüft, HA-Verbindung nach Core-Neustarts bereit. Keine Geräte geschaltet oder Statistiken geändert. Nicht-Admin-, Ablauf-, Offline- und Rechteentzugfälle lokal simuliert; keine physische Tablet-Schlaf-/Weckprüfung. Finaler Runtime-/Panel-Test ohne JS-Konsolenfehler. Produktionscontainer auf .193 erfolgreich gebaut; Docker Desktop lokal ausgeschaltet.

## English

Studio **0.1.311** adds four HA commands for runtime browsers. App permission and browser-local consent default to off. Existing projects, options, IDs, statistics and Industrial housing are preserved; commands never save project files.

### Setup

1. Make a full HA backup including Studio, then update the app. Extract `grafik-runtime-ha-integration-0.1.311.zip` into `/config/custom_components/`, producing `/config/custom_components/ha_grafik_visual_studio/`. Back up existing integration files before replacing them. Check HA configuration and restart Core. This optional integration belongs to UGSo, not HA Core.
2. Add **HA Grafik Visual Studio Panels** under **Settings → Devices & services → Add integration**. Existing YAML configuration `ha_grafik_visual_studio:` remains supported and needs no additional entry. The integration provides the previous administrator panels and `ha_grafik_visual_studio.runtime_command`.
3. As an active HA administrator through trusted HA Ingress, open **Runtime remote control** in the editor and allow the app. The dialog follows the DE/EN/FR widget language. This permission is independent of 0.1.310 project permissions: remote control always requires an authentic Ingress user.
4. Open or reload the standalone runtime in the target browser. Use its bottom-right **Runtime remote control** button, enter a name and save **Allow remote control of this browser**. Consent is local; each tab has its own target ID. Editors, inline runtimes and embedded tabs never register as recipients.
5. Copy the generated HA YAML action from the browser dialog or active browser list. Use the exact studio, project, browser and page IDs. The installation-specific studio ID is excluded from project exports. `browser_id: all` targets all currently opted-in browsers of the selected project. The example above uses placeholders, which must be replaced.

| Command | Additional data | Effect |
| --- | --- | --- |
| `show_page` | `page_id` | Display a saved visible page in the same project, subject to current page permissions |
| `refresh` | None | Refresh HA values through the shared connection |
| `reload` | None | Acknowledge and reload the runtime, keeping its current page without saving a project |
| `message` | `message`, optional `duration: 5` | Plain text, 1–500 characters, 3–30 seconds; no HTML |

The native HA action is administrator-only and supports system-owned automations. It emits an event through the existing shared HA connection. A successful HA action confirms **dispatch, not tablet delivery**. Refresh the Studio results list: `applied` means executed, or accepted for reload; `busy`, `hidden`, `denied`, `expired` and `failed` indicate rejected/failed commands. Leave time between commands and inspect results. Pending commands are neither replaced nor retried automatically.

### Limits and disabling

Only visible, connected, opted-in runtime windows respond. Events expire ten seconds after creation. No persistent offline queue or replay after reconnect, server restart or permission revocation. Open dialogs and tracked write/drag interactions block execution. Permission changes apply to the next request. Up to 32 browsers; session secrets stay in memory and are excluded from administrator lists. Result history omits message text.

Screen wake, tablet unlock and brightness are not provided. Sleeping browsers need OS/Companion/kiosk support outside this version. Standalone deployments gain no new login. Disable browser consent and app permission to stop control. Configuration is separate from project imports: `/data/runtime-control.json` with previous versions in `/data/runtime-control-history/`.

**Verification:** 490 Node and 216 Python tests passed (46/1 skipped). Live 0.1.311 installed/started on .193 / HA 2026.12.2 after a full 728.26 MB backup and separate app/options backup. Optional integration configured through HA UI; native HA action, page navigation, data refresh, reload keeping the current page and plain-text message verified with four `applied` acknowledgements. An open dialog returned `busy`; the editor retained its page. App/browser permission subsequently disabled, no active browsers; DE/EN/FR checked. Native HA editor panel verified after fixing app-detail lookup, versioned module/element and duplicate registration. Six direct/spoofed requests rejected with 403. Original project bytes, options/start flags and package inventory preserved; own fixture recoverably removed, export/history checked and shared HA session ready after Core restarts. No devices switched or statistics changed. Non-admin, expiry, offline and permission-revocation cases locally simulated; no physical tablet sleep/wake test. Final runtime/panel checks had no JS console errors. Production container built on .193; local Docker Desktop was off.

## Français

Studio **0.1.311** ajoute quatre commandes HA pour les navigateurs runtime. L’autorisation dans l’app et le consentement local du navigateur sont désactivés par défaut. Projets, options, identifiants, statistiques et boîtiers Industrial sont conservés ; les commandes n’enregistrent aucun fichier de projet.

### Installation

1. Effectuer une sauvegarde HA complète comprenant Studio, puis mettre l’app à jour. Extraire `grafik-runtime-ha-integration-0.1.311.zip` dans `/config/custom_components/` pour obtenir `/config/custom_components/ha_grafik_visual_studio/`. Sauvegarder les anciens fichiers avant leur remplacement. Vérifier la configuration HA et redémarrer Core. Cette intégration facultative appartient à UGSo et non à HA Core.
2. Ajouter **HA Grafik Visual Studio Panels** dans **Paramètres → Appareils et services → Ajouter une intégration**. L’entrée YAML existante `ha_grafik_visual_studio:` reste prise en charge sans ajout. L’intégration fournit les panneaux administrateur précédents et l’action `ha_grafik_visual_studio.runtime_command`.
3. En tant qu’administrateur HA actif, via Ingress HA de confiance, ouvrir **Télécommande du runtime** dans l’éditeur et autoriser l’app. Le dialogue suit la langue DE/EN/FR des widgets. Cette autorisation est indépendante des droits de projet de 0.1.310 : une identité Ingress authentique reste obligatoire.
4. Ouvrir ou recharger le runtime autonome dans le navigateur cible. Son bouton en bas à droite permet de nommer le navigateur et d’enregistrer **Autoriser la télécommande de ce navigateur**. Consentement local, identifiant distinct par onglet. Éditeurs, runtimes intégrés et aperçus ne s’inscrivent jamais comme destinataires.
5. Copier l’action YAML proposée dans le dialogue ou la liste des navigateurs actifs, avec les identifiants exacts du studio, projet, navigateur et page. L’identifiant du studio est propre à l’installation et exclu des exports. `browser_id: all` cible tous les navigateurs actuellement autorisés du projet choisi. Remplacer les paramètres fictifs de l’exemple ci-dessus.

| Commande | Données supplémentaires | Effet |
| --- | --- | --- |
| `show_page` | `page_id` | Afficher une page enregistrée et visible du même projet, selon ses droits actuels |
| `refresh` | Aucune | Actualiser les valeurs HA par la connexion partagée |
| `reload` | Aucune | Accuser réception puis recharger le runtime en conservant la page courante, sans enregistrer le projet |
| `message` | `message`, facultatif `duration: 5` | Texte brut, 1–500 caractères, 3–30 secondes, sans HTML |

L’action HA native est réservée aux administrateurs et aux automatisations système. Elle émet un événement sur la connexion HA partagée existante. Sa réussite confirme **l’envoi, pas l’exécution sur la tablette**. Actualiser les résultats dans Studio : `applied` signifie exécuté ou accepté pour rechargement ; `busy`, `hidden`, `denied`, `expired` et `failed` indiquent un rejet/échec. Espacer les commandes et vérifier les résultats. Aucune commande en attente n’est remplacée ou répétée automatiquement.

### Limites et désactivation

Seuls les runtimes visibles, connectés et autorisés réagissent. Les événements expirent dix secondes après leur création. Aucune file persistante ni reprise après reconnexion, redémarrage du serveur ou retrait des droits. Dialogues ouverts, écritures et manipulations suivies bloquent l’exécution. Les droits sont revérifiés à la requête suivante. Maximum 32 navigateurs ; secrets de session uniquement en mémoire, absents des listes administrateur. L’historique des résultats ne contient pas les textes des messages.

Réveil d’écran, déverrouillage et luminosité ne sont pas fournis. Le réveil du navigateur dépend du système/Companion/kiosque, hors de cette version. Aucun nouvel accès autonome sans Ingress authentifié. Retirer le consentement du navigateur et désactiver l’app pour arrêter. Configuration distincte des imports de projets : `/data/runtime-control.json`, anciennes versions dans `/data/runtime-control-history/`.

**Vérification :** 490 tests Node et 216 Python réussis (46/1 ignorés). Version 0.1.311 installée/démarrée sur .193 / HA 2026.12.2 après sauvegarde complète de 728,26 Mo et sauvegarde distincte app/options. Intégration facultative configurée dans HA ; action HA native, changement de page, actualisation, rechargement sur la page courante et texte brut vérifiés avec quatre accusés `applied`. Un dialogue ouvert a renvoyé `busy` ; l’éditeur a conservé sa page. Autorisations app/navigateur ensuite désactivées, aucun navigateur actif ; DE/EN/FR vérifiés. Panneau éditeur HA natif vérifié après correction de la lecture des détails de l’app, versionnement du module/élément et protection contre la double inscription. Six requêtes directes/usurpées refusées par 403. Projet original identique octet par octet, options/démarrage et paquets conservés ; projet de test supprimé de manière récupérable, export/historique vérifiés et connexion HA prête après redémarrages de Core. Aucun appareil actionné ni statistique modifiée. Non-administrateurs, expiration, fonctionnement hors ligne et retrait des droits simulés localement ; aucune vérification physique de veille/réveil d’une tablette. Tests finaux runtime/panneau sans erreur JS. Conteneur construit sur .193 ; Docker Desktop local arrêté.
