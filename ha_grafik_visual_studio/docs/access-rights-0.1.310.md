# Access rights / Zugriffsrechte / Droits d’accès — 0.1.310

## Serverseitige Zugriffsrechte {#access-rights}

**Studio 0.1.310** ergänzt eine zunächst ausgeschaltete Rechteverwaltung in DE/EN/FR. Bestehende Projekte, Einstellungen und Industrial-Gehäuse bleiben erhalten. Die Rechte liegen in der App-Datei `access-rights.json` unter `/data`, getrennt von Projektdateien und ZIP-Importen. **Ohne Aktivierung bleibt der bisherige Zugriff bestehen.**

### Rechte einrichten

1. Studio über Home-Assistant-Ingress als aktiver HA-Administrator öffnen. **Zugriffsrechte** in der oberen Menüleiste wählen. Der Dialog folgt der **Widget-Sprache** DE/EN/FR. Nur HA-Administratoren können Regeln sehen oder speichern; sie behalten immer ihren Verwaltungszugriff.
2. **Regel hinzufügen**: Projekt, **Alle Seiten / Projektregel**, HA-Benutzer oder Gruppe und Berechtigung wählen. Ohne passende Projektregel gibt es bei eingeschaltetem Schutz keinen Zugriff.
3. Optional für dieselbe Person oder Gruppe eine bestimmte Seite auswählen. Eine Seitenregel kann die Projektrechte nur weiter einschränken. Ohne Seitenregel werden die Projektrechte geerbt. Eigene Tab-Seiten gehören zur übergeordneten Projektseite.
4. Bei Bedienrechten die **freigegebenen Bedienziele** als vollständige Entitäts-IDs, eine je Zeile, eintragen. Das Ziel muss zusätzlich auf der gespeicherten Seite vorkommen. Bei einer ausdrücklichen Seitenregel muss es sowohl in der Projektregel als auch in der Seitenregel freigegeben sein. Eine leere Zielliste erlaubt keine HA-Schaltaktion.
5. Regeln zuerst prüfen, dann **Serverseitige Rechte aktivieren** und **Rechte speichern**. Rechte gelten unmittelbar für neue API-Anfragen; bereits laufende Anfragen werden nicht zurückgerufen. Bereits geöffnete Browser anschließend neu laden, damit auch die Oberfläche die neue Rolle zeigt.

| Berechtigung | Wirkung |
| --- | --- |
| Kein Zugriff | Projekt oder Seite sperren |
| Anzeigen | Freigegebene Seiten und ihre zugeordneten HA-Quellen lesen |
| Anzeigen und Bedienen | Zusätzlich native Aktionen für ausdrücklich freigegebene Ziele |
| Anzeigen, Bedienen und Bearbeiten | Zusätzlich erlaubte Seiten speichern; Bedienziele bleiben erforderlich |

Persönliche Regeln ersetzen Gruppenregeln innerhalb desselben Geltungsbereichs. Bei mehreren passenden Gruppenregeln gewinnt eine ausdrückliche Sperre; sonst gilt die höchste Rolle mit den vereinigten Bedienzielen. Die Rechte und Ziellisten einer ausdrücklichen Seitenregel werden mit denen der Projektregel geschnitten. Bis zu 500 eindeutige Regeln und 200 Zielentitäten je Regel; keine Platzhalter. Die bisherige Projekteinstellung `public`, Sichtbarkeitsregeln und ausgeblendete Schaltflächen ersetzen diese Serverprüfung nicht.

### Was der Server prüft

- Benutzer-ID nur vom vertrauenswürdigen Supervisor-Ingress übernehmen und gegen aktive HA-Benutzer prüfen. Ein frei gesetzter `X-Remote-User-Id`-Header aus einem direkten Container-/Netzwerkaufruf reicht nicht aus.
- Projektliste und Projektinhalt filtern. Verweigerte Seiten werden gar nicht an den Browser übertragen. Live-Zustände, Quellenattribute, Kalender, Wetter und historische Abfragen auf Quellen der erlaubten Seiten begrenzen; Entitäts-/Aktionsauswahl ebenfalls filtern.
- Bei teilweise freigegebenen Projekten nur Änderungen an bearbeitbaren Seiten übernehmen. Andere Seiten und globale Metadaten unter Projektsperre erhalten. Neue Seiten, Umordnung und globale Projekteinstellungen verlangen Editorrechte auf allen Seiten. Speicherkonflikte über die bestehende Projektrevision erkennen.
- Projektpakete und Versionen verlangen Editorrechte auf allen betroffenen Seiten. Historische Seitenrechte werden zusätzlich geprüft. Globale Entitätsverwendungssuche, Dateien, Pakete, Projektanlage/-umbenennung/-löschung, Import und Benachrichtigungsversand bleiben im geschützten Betrieb HA-Administratoren vorbehalten.
- Alle nativen Bedien-APIs vor dem HA-Aufruf prüfen. Szenen-/Skript-/Tasteraktionen müssen unverändert in einer aktiven, nicht schreibgeschützten Widget-Aktion der erlaubten Seite gespeichert sein. Entfernte Bestätigungen oder geänderte Skriptvariablen werden abgelehnt. Die bisherigen Werte-, Fähigkeits- und Bestätigungsprüfungen bleiben wirksam; keine automatische Wiederholung.

### Sicherung, Wiederherstellung und Grenzen

Regeln werden revisionsgesichert und atomar gespeichert; vorherige Fassungen liegen in `/data/access-history`. Bei einer beschädigten Rechte-Datei oder nicht verfügbarer HA-Benutzerprüfung wird der geschützte Zugriff verweigert, statt auf offene Rechte zurückzufallen. Eine beschädigte Datei aus einer geprüften App-/Vollsicherung oder der letzten gültigen Fassung wiederherstellen. Nicht unbedacht entfernen: Eine fehlende Datei bedeutet den ursprünglichen, ausgeschalteten Modus. Projekte importieren keine Benutzerrechte; diese nach einem Umzug ausdrücklich neu einrichten.

Der Schutz betrifft Studio-Projektinhalte und serverseitige Studio-APIs. Er schützt weder öffentliche HA-`/local`-Medien noch externe Webseiten, eingebettete URLs oder vom Browser direkt aufgerufene HTTP-Ziele. Er ersetzt keine HA-eigenen Benutzerrechte, Netzwerksicherung oder Gerätesicherheit. Freigegebene Studio-Daten werden über die gemeinsame Supervisor-Verbindung gelesen; die Studio-Regeln sind deshalb bewusst und unabhängig von rein optischen HA-Einschränkungen zu vergeben. Standalone/Docker hat hierdurch keine neue Benutzeranmeldung: Ohne vertrauenswürdigen HA-Ingress ist bei eingeschaltetem Schutz kein Benutzerzugriff möglich. HA-Tokens bleiben serverseitig.


Ältere Einzeloberflächen-Projekte mit `schemaVersion: 1` zuerst als HA-Administrator öffnen und im aktuellen Seitenformat speichern, bevor sie für andere Benutzer unter aktivem Schutz freigegeben werden. Im ausgeschalteten Modus bleiben sie unverändert nutzbar.

Prüfstand: **482 Node- und 197 Python-Tests erfolgreich** (46/1 übersprungen). Live 0.1.310 auf .193 / HA 2026.12.2 nach Voll- und App-/Optionssicherung installiert und gestartet. Reale HA-Ingress-Admin-Erkennung, zunächst ausgeschaltete Rechte, zwei Regeln für ein eigenes zweitseitiges Testprojekt, Ziel-ID, Speicherung/Neuladen und DE/EN/FR geprüft. Bei aktiviertem Schutz wurden sechs direkte Anfragen für Projekt, gefälschte Benutzer-ID, Rechteverwaltung, Speicherung, Schaltaktion und Export mit 403 verweigert; der echte HA-Administrator blieb zugriffsberechtigt. Anschließend ausgeschaltete Rechteverwaltung ohne Regeln wiederhergestellt und nach Neuladen geprüft. Originalprojekt bytegleich, Optionen/Startschalter und Paketbestand unverändert; Testprojekt wiederherstellbar entfernt, Export und Versionsverlauf geprüft, gemeinsame HA-Verbindung bereit, keine JS-Konsolenfehler. Positive Nicht-Admin-Rollen, Teilseiten-Speicherung, Vererbung und manipulierter Aktionsinhalt sind lokal mit simulierten Identitäten/HA-Antworten geprüft, nicht mit einem echten Nicht-Admin-Login auf .193. Keine realen Geräte geschaltet und keine Statistiken geändert. Der Supervisor hat den Produktionscontainer erfolgreich gebaut und gestartet; Docker Desktop auf dem PC war ausgeschaltet.

## Server-side access rights {#access-rights}

**Studio 0.1.310** adds initially disabled permission management in DE/EN/FR. Existing projects, settings and Industrial housing are retained. Permissions reside in the app’s `access-rights.json` under `/data`, separate from project files and ZIP imports. **Until explicitly enabled, existing access remains unchanged.**

### Configure permissions

1. Open Studio through Home Assistant Ingress as an active HA administrator. Choose **Access rights** in the top menu. The dialog follows the DE/EN/FR **Widget language**. Only HA administrators can inspect or save rules; they always retain administrative recovery access.
2. **Add rule**: choose a project, **All pages / project rule**, an HA user or group and a permission. With protection enabled, no matching project rule means no access.
3. Optionally select a specific page for the same user or group. A page rule can only restrict project permissions further. Without a page rule, project permissions are inherited. Owned tab surfaces belong to their parent project page.
4. For operation rights, enter **permitted action targets** as complete entity IDs, one per line. Each target must also occur on the saved page. An explicit page rule requires permission in both the project and page target lists. An empty list permits no HA control action.
5. Review the rules, then select **Enable server-side permissions** and **Save permissions**. Permissions immediately apply to new API requests; in-flight requests are not recalled. Reload already open browsers to update their role-dependent interface too.

| Permission | Effect |
| --- | --- |
| No access | Deny a project or page |
| View | Read permitted pages and their assigned HA sources |
| View and operate | Also execute native actions for explicitly permitted targets |
| View, operate and edit | Also save permitted pages; action targets remain mandatory |

Personal rules override group rules within the same scope. An explicit deny wins among matching groups; otherwise the highest role and combined action targets apply. An explicit page rule intersects both role and target list with the project rule. Up to 500 unique rules and 200 target entities per rule; no wildcards. The legacy project `public` setting, visibility rules and hidden buttons do not replace server authorization.

### Server enforcement

- Accept user IDs only from trusted Supervisor Ingress, verified against active HA users. A forged `X-Remote-User-Id` header on a direct container/network request is insufficient.
- Filter project lists and documents. Denied pages are never transferred to the browser. Restrict live states, source attributes, calendars, weather and history queries to sources assigned to accessible pages; filter entity/action selection too.
- In partially accessible projects, merge only editable-page changes under the project lock, retaining other pages and global metadata. Adding/reordering pages or changing global project settings requires editor access to every page. Existing revision guards detect save conflicts.
- Project packages and versions require editor access to every affected page. Historical page permissions are checked too. Global entity-usage search, files, packages, project creation/rename/deletion, import and notifications remain HA administrator-only while protected.
- Authorize every native action API before calling HA. Scene/script/button requests must exactly match an enabled, writable saved widget action on the permitted page. Removed confirmations and changed script variables are rejected. Existing value, capability and confirmation checks remain effective; no automatic retries.

### Backup, recovery and boundaries

Rules use revision checks and atomic writes; previous versions reside in `/data/access-history`. Corrupt policies and unavailable HA identity verification deny protected access instead of reverting to open permissions. Restore a corrupt file from a verified app/full backup or the last valid policy. Do not remove it casually: a missing file means the original disabled mode. Project imports never import user permissions; explicitly configure them again after moving installations.

Protection covers Studio project content and server-side Studio APIs. It does not protect public HA `/local` media, external sites, embedded URLs or HTTP destinations called directly by the browser. It replaces neither HA-native permissions nor network/device security. Permitted Studio data is read through the shared Supervisor connection; assign Studio grants deliberately, independently of purely visual HA restrictions. Standalone/Docker gains no new login system: enabled protection requires trusted HA Ingress for user access. HA tokens remain on the server.


First open older single-surface projects using `schemaVersion: 1` as an HA administrator and save them in the current page format before sharing them with protected users. Disabled mode retains existing legacy support.

Verification: **482 Node and 197 Python tests passed** (46/1 skipped). Live 0.1.310 installed and started on .193 / HA 2026.12.2 after full and separate app/options backups. Verified real HA Ingress administrator identity, initially disabled protection, two rules for an own two-page project, target ID, save/reload and DE/EN/FR. With protection enabled, six direct requests covering project access, forged user ID, policy management, saving, switching and export were denied with 403; the real HA administrator retained access. Restored disabled protection with no rules and verified after reload. Original project byte-identical, options/start flags and package inventory unchanged; own project recoverably removed, export/history verified, shared HA connection ready and no JS console errors. Positive non-admin roles, partial-page saving, inheritance and tampered action content were tested locally with simulated identities/HA responses, not through a real non-admin login on .193. No real devices switched or statistics modified. Supervisor successfully built and started the production container; Docker Desktop on the PC was off.

## Droits d’accès côté serveur {#access-rights}

**Studio 0.1.310** ajoute une gestion des droits initialement désactivée en DE/EN/FR. Projets, réglages et boîtiers Industrial sont conservés. Les droits résident dans le fichier de l’app `access-rights.json` sous `/data`, séparément des projets et imports ZIP. **Les accès existants restent inchangés avant activation explicite.**

### Configurer les droits

1. Ouvrez Studio via Home Assistant Ingress avec un administrateur HA actif. Choisissez **Droits d’accès** dans le menu supérieur. Le dialogue suit la **Langue des widgets** DE/EN/FR. Seuls les administrateurs HA peuvent consulter ou enregistrer les règles ; ils conservent toujours leur accès de récupération.
2. **Ajouter une règle** : sélectionnez le projet, **Toutes les pages / règle du projet**, un utilisateur ou groupe HA et une autorisation. Protection activée, l’absence de règle de projet correspondante interdit l’accès.
3. Sélectionnez éventuellement une page précise pour le même utilisateur ou groupe. Une règle de page peut seulement restreindre les droits du projet. Sans règle de page, les droits du projet sont hérités. Les surfaces d’onglets propres appartiennent à leur page parente.
4. Pour commander, saisissez les **cibles autorisées** comme identifiants complets d’entité, un par ligne. La cible doit aussi figurer sur la page enregistrée. Une règle de page explicite exige l’autorisation dans les deux listes, projet et page. Une liste vide n’autorise aucune commande HA.
5. Vérifiez les règles, puis cochez **Activer les droits côté serveur** et **Enregistrer les droits**. Les nouvelles requêtes API appliquent immédiatement les droits ; les requêtes en cours ne sont pas annulées. Rechargez les navigateurs déjà ouverts pour mettre aussi leur interface à jour.

| Autorisation | Effet |
| --- | --- |
| Aucun accès | Interdire un projet ou une page |
| Afficher | Lire les pages autorisées et leurs sources HA affectées |
| Afficher et commander | Exécuter aussi les actions natives sur les cibles explicitement autorisées |
| Afficher, commander et modifier | Enregistrer aussi les pages autorisées ; les cibles restent obligatoires |

Les règles personnelles remplacent celles des groupes dans un même périmètre. Un refus explicite est prioritaire entre groupes correspondants ; sinon le rôle le plus élevé et l’union des cibles s’appliquent. Une règle de page explicite intersecte rôle et liste des cibles avec la règle du projet. Maximum 500 règles uniques et 200 cibles par règle, sans joker. Le réglage historique `public`, les règles de visibilité et les boutons masqués ne remplacent pas le contrôle serveur.

### Contrôles du serveur

- Accepter les identifiants d’utilisateur uniquement depuis Supervisor Ingress fiable, après vérification des utilisateurs HA actifs. Un en-tête `X-Remote-User-Id` falsifié dans une requête directe au conteneur/réseau ne suffit pas.
- Filtrer listes et documents de projet. Les pages interdites ne sont jamais transmises au navigateur. Limiter états, attributs, calendriers, météo et historiques aux sources affectées aux pages accessibles ; filtrer aussi la sélection d’entités/actions.
- Pour un projet partiellement accessible, fusionner uniquement les modifications des pages éditables sous verrou du projet, en conservant les autres pages et métadonnées globales. Ajouter/réordonner des pages ou changer les réglages globaux exige les droits d’édition sur toutes les pages. Les révisions existantes détectent les conflits.
- Paquets et versions exigent les droits d’édition sur chaque page concernée ; les droits des pages historiques sont également vérifiés. Recherche globale d’utilisation, fichiers, paquets, création/renommage/suppression de projet, import et notifications restent réservés aux administrateurs HA lorsque la protection est active.
- Vérifier chaque API de commande native avant d’appeler HA. Les actions scène/script/bouton doivent correspondre exactement à une action de widget enregistrée, activée et modifiable sur la page autorisée. Supprimer une confirmation ou modifier les variables de script entraîne un refus. Les contrôles existants de valeurs, capacités et confirmations restent actifs ; aucune répétition automatique.

### Sauvegarde, récupération et limites

Les règles sont enregistrées atomiquement avec contrôle de révision ; les anciennes versions résident dans `/data/access-history`. Un fichier corrompu ou une vérification d’identité HA indisponible bloque l’accès protégé au lieu de rétablir des droits ouverts. Restaurez le fichier depuis une sauvegarde vérifiée de l’app/complète ou la dernière version valide. Ne le retirez pas inconsidérément : un fichier absent signifie le mode initial désactivé. Les imports de projet n’importent jamais les droits ; reconfigurez-les explicitement après un déménagement.

La protection concerne les projets Studio et les API Studio côté serveur. Elle ne protège ni médias HA `/local` publics, ni sites externes, URL intégrées ou destinations HTTP appelées directement par le navigateur. Elle ne remplace ni les droits natifs HA ni la sécurité du réseau/des appareils. Les données autorisées passent par la connexion Supervisor commune ; accordez donc les droits Studio délibérément, indépendamment des restrictions HA purement visuelles. Standalone/Docker n’obtient aucun nouveau système de connexion : la protection activée exige HA Ingress fiable. Les jetons HA restent sur le serveur.


Ouvrez d’abord les anciens projets à surface unique avec `schemaVersion: 1` en administrateur HA et enregistrez-les au format de pages actuel avant de les partager sous protection. Le mode désactivé conserve la compatibilité historique.

Vérification : **482 tests Node et 197 tests Python réussis** (46/1 ignorés). Version 0.1.310 installée et démarrée sur .193 / HA 2026.12.2 après sauvegardes complète et séparée app/options. Identité réelle d’administrateur HA Ingress, protection initialement désactivée, deux règles sur un projet propre de deux pages, cible, enregistrement/rechargement et DE/EN/FR vérifiés. Protection activée, six requêtes directes concernant projet, identité falsifiée, gestion des droits, enregistrement, commande et export ont été refusées avec 403 ; l’administrateur HA réel a conservé son accès. Protection désactivée sans règles rétablie et contrôlée après rechargement. Projet original identique octet par octet, options/démarrage et paquets inchangés ; projet propre retiré de manière récupérable, export/historique vérifiés, connexion HA commune prête, aucune erreur JS en console. Rôles non-administrateurs positifs, enregistrement partiel, héritage et contenu d’action modifié ont été testés localement avec des identités/réponses HA simulées, sans connexion réelle non-administrateur sur .193. Aucun appareil réel commandé ni statistique modifiée. Supervisor a construit et démarré le conteneur de production ; Docker Desktop du PC était arrêté.
