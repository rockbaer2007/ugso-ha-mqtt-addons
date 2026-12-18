# Shared action editor / Gemeinsamer Aktionseditor / Éditeur d’actions — 0.1.307

## Gemeinsamer Aktionseditor {#action-editor}

**0.1.307:** Bei **Icon Toggle Button** und **Universal Element** unter **WIDGET → HA-Aktionen bearbeiten** stehen dieselben nativen HA-Aktionen bereit. Den gemeinsamen Editor ausdrücklich aktivieren, dann für **Einzelklick / Enter**, **Doppelklick** und **langes Drücken (800 ms)** jeweils eine Belegung oder **Keine Aktion** wählen.

| Aktion | HA-Aufruf | Optionale Daten |
| --- | --- | --- |
| Szene aktivieren | `scene.turn_on` | Übergang 0–300 Sekunden |
| Skript starten | `script.turn_on` | JSON-Objekt mit maximal 32 Variablen / 8 KB |
| Skript stoppen | `script.turn_off` | Keine |
| HA-Taster drücken | `button.press` | Keine |
| Helfer-Taster drücken | `input_button.press` | Keine |

Die Zielauswahl zeigt vorhandene Entitäten der passenden Domäne und angebotene HA-Aktionen. Bestehende IDs bleiben bei einem Verbindungsfehler erhalten. Die Vorschau zeigt nur den nativen Aufruf; im Editor wird nichts ausgeführt. **Übernehmen** ändert den Entwurf, anschließend **Speichern** oder Auto-Save verwenden. Skriptvariablen behalten ihre JSON-Typen; keine JavaScript-Ausführung oder freien Dienstnamen. Für Abläufe, Bedingungen und Verzögerungen ein HA-Skript auswählen.

Ohne Aktivierung bleibt die bisherige Bedienung erhalten. Bei Aktivierung ersetzen die Belegungen die bisherigen Klick-/Haltefunktionen dieses Widgets; **Keine Aktion** löst auch keinen alten Schaltbefehl aus. Universal-Elemente benötigen eine bedienbare Interaktion; **Nur lesen**, Durchklicken und gesperrte Sichtbarkeits-/Mehrfachbedingungen bleiben wirksam. Mit Doppelklick-Belegung wartet ein Einzelklick 300 ms; ein Doppelklick unterdrückt Einzelaktionen. Nach langem Drücken wird kein zusätzlicher Klick gesendet. Enter/Leertaste führen die Einzelaktion aus; Wiederholung bei gehaltener Taste ist gesperrt.

Optional jede Aktion vor Ausführung bestätigen. Ziele und angebotene Dienste werden serverseitig unmittelbar vor dem einmaligen Aufruf geprüft. Nicht verfügbare Ziele bleiben gesperrt; `unknown` ist für zustandslose Szenen/Taster zulässig, Skripte benötigen `on` oder `off`. Laufende Anfragen werden nicht doppelt gesendet. Bei Fehlern gibt es keine automatische Wiederholung; Zustand vor einem neuen Versuch prüfen. Die Bestätigung ist eine Bedienhilfe und **keine serverseitige Benutzerberechtigung**; deren Ausbau bleibt offen. Aktionen können Geräte über die gewählte Szene oder das Skript verändern.

Neue Einstellungen sind im Projekt gespeichert und werden mit Import/Export und Versionsverlauf übernommen. Projekte, Entitäts-IDs, bisherige Widget-Einstellungen und CSS-Gruppen werden nicht automatisch verändert. Aktionsdialog und Rückmeldungen folgen der Widget-Sprache DE/EN/FR; technische IDs bleiben unverändert.

Prüfstand: 460 Node- und 164 Python-Tests erfolgreich, 46/1 umgebungsbedingt übersprungen. Lokale Simulation: native Szenen-, Skript- und Tasteraufrufe, Gestentrennung, Bestätigung und Fehlerfälle geprüft. Live-Test 0.1.307 auf .193 / HA 2026.12.2 erfolgreich: eigenes Projekt mit sieben Widgets und vier künstlichen HA-Zuständen, Zielauswahl, native Vorschau, DE/EN/FR, typisierte Variablen und Bestätigung nach Speichern/Neuladen, Lesesperren, Ausfall/Wiederkehr, abgebrochene Bestätigung, Export und Versionsverlauf. Drei ungültige Anfragen wurden vor der Befehlsweitergabe blockiert. Keine Geräteschaltung und keine positiven HA-Dienstaufrufe im Live-Test. Ursprüngliche Projekte bytegleich, Optionen/Startschalter unverändert; Testprojekt und Testzustände bereinigt. Positive Befehlsweitergabe ist lokal simuliert geprüft, keine vollständige reale Geräteabdeckung.

## Shared action editor {#action-editor}

**0.1.307:** **Icon Toggle Button** and **Universal Element** share native HA actions under **WIDGET → Edit HA actions**. Explicitly enable the shared editor, then configure one action or **No action** for **single click / Enter**, **double click** and **long press (800 ms)**.

| Action | HA call | Optional data |
| --- | --- | --- |
| Activate scene | `scene.turn_on` | Transition 0–300 seconds |
| Start script | `script.turn_on` | JSON object, maximum 32 variables / 8 KB |
| Stop script | `script.turn_off` | None |
| Press HA button | `button.press` | None |
| Press helper button | `input_button.press` | None |

Target selection lists existing entities in the matching domain with available HA actions. Existing IDs survive connection failures. The preview only shows the native call; nothing runs in the editor. **Apply** changes the draft; **Save** or use auto-save afterwards. Script variables retain their JSON types; no JavaScript execution or arbitrary services. Select an HA script for sequences, conditions and delays.

Without activation existing behavior is retained. When enabled these bindings replace the widget’s previous click/hold behavior; **No action** never falls back to an old switch command. Universal Elements need an interactive mode; **Read only**, click-through and blocked visibility/multiple conditions remain effective. With a double-click binding, a single click waits 300 ms; a double click suppresses single actions. Long press does not send an extra release click. Enter/Space run the single action; held-key repeats are blocked.

Each action can require confirmation. The server rechecks targets and available services immediately before the single native call. Unavailable targets are blocked; `unknown` is allowed for stateless scenes/buttons, while scripts require `on` or `off`. Concurrent duplicates are suppressed. Errors never trigger an automatic retry; check state before trying again. Confirmation is a UI aid, **not server-side user authorization**; that permission roadmap remains open. Selected scenes/scripts may change physical devices.

New settings belong to the project and travel with import/export and version history. Projects, entity IDs, existing widget settings and CSS groups are not automatically changed. The action dialog and feedback follow widget language DE/EN/FR; technical IDs remain unchanged.

Verification: 460 Node and 164 Python tests passed, with 46/1 environment-dependent skips. Local simulation verified native scene/script/button calls, gesture arbitration, confirmation and failures. Live 0.1.307 verification on .193 / HA 2026.12.2 passed: own project with seven widgets and four artificial HA states, target selection, native preview, DE/EN/FR, typed variables and confirmation after save/reload, read-only guards, unavailable/recovery, cancelled confirmation, export and version history. Three invalid requests were blocked before dispatch. No device switching or positive HA service calls in the live test. Original projects byte-identical, options/start flags unchanged; own project/states cleaned up. Positive dispatch was verified in local simulation, not full hardware coverage.

## Éditeur d’actions commun {#action-editor}

**0.1.307 :** **Icon Toggle Button** et **Universal Element** partagent les actions HA natives dans **WIDGET → Modifier les actions HA**. Activez explicitement l’éditeur commun, puis choisissez une action ou **Aucune action** pour le **clic simple / Entrée**, le **double clic** et l’**appui long (800 ms)**.

| Action | Appel HA | Données facultatives |
| --- | --- | --- |
| Activer une scène | `scene.turn_on` | Transition de 0 à 300 secondes |
| Démarrer un script | `script.turn_on` | Objet JSON, maximum 32 variables / 8 Ko |
| Arrêter un script | `script.turn_off` | Aucune |
| Appuyer sur un bouton HA | `button.press` | Aucune |
| Appuyer sur un bouton auxiliaire | `input_button.press` | Aucune |

La sélection propose les entités existantes du domaine adapté et les actions disponibles. Les identifiants existants sont conservés en cas de problème de connexion. L’aperçu affiche uniquement l’appel natif ; rien n’est exécuté dans l’éditeur. **Appliquer** modifie le brouillon ; **Enregistrer** ou utiliser l’enregistrement automatique ensuite. Les variables conservent leurs types JSON ; aucun JavaScript ni service arbitraire. Utilisez un script HA pour les séquences, conditions et délais.

Sans activation, le fonctionnement existant reste inchangé. Après activation, ces actions remplacent les clics/appuis précédents ; **Aucune action** ne déclenche jamais une ancienne commande. Les Universal Elements nécessitent un mode interactif ; **Lecture seule**, le passage des clics et les conditions bloquantes restent applicables. Si le double clic est configuré, le clic simple attend 300 ms ; le double clic supprime les actions simples. Un appui long n’ajoute pas de clic au relâchement. Entrée/Espace exécutent l’action simple ; les répétitions d’une touche maintenue sont bloquées.

Chaque action peut demander confirmation. Le serveur revérifie la cible et les services disponibles juste avant l’appel natif unique. Les cibles indisponibles sont bloquées ; `unknown` est admis pour les scènes/boutons sans état, les scripts exigent `on` ou `off`. Les doublons simultanés sont bloqués. Aucune nouvelle tentative automatique après erreur ; vérifier l’état avant de réessayer. La confirmation est une aide d’interface, **pas une autorisation utilisateur côté serveur** ; cette évolution reste ouverte. Les scènes/scripts sélectionnés peuvent agir sur des appareils physiques.

Ces réglages sont conservés dans le projet, l’import/export et l’historique des versions. Projets, identifiants d’entité, réglages existants et groupes CSS ne sont pas modifiés automatiquement. Le dialogue et ses messages suivent la langue des widgets DE/EN/FR ; les identifiants techniques restent inchangés.

Vérification : 460 tests Node et 164 tests Python réussis, avec 46/1 tests ignorés selon l’environnement. Simulation locale : appels natifs scène/script/bouton, séparation des gestes, confirmation et erreurs vérifiés. Test 0.1.307 sur .193 / HA 2026.12.2 réussi : projet propre avec sept widgets et quatre états HA artificiels, sélection des cibles, aperçu natif, DE/EN/FR, variables typées et confirmation après enregistrement/rechargement, lecture seule, indisponibilité/rétablissement, confirmation annulée, export et historique. Trois requêtes invalides bloquées avant transmission. Aucun appareil actionné et aucun appel HA positif pendant le test réel. Projets originaux identiques octet par octet, options/démarrage inchangés ; projet/états de test nettoyés. Transmission positive vérifiée en simulation locale, sans couverture matérielle complète.

