# Projektpakete und Projektversionen / Project packages and versions / Paquets et versions

## Deutsch

Studio **0.1.301** ergänzt im Dialog **Projekte** die Aktionen **Projektpaket
exportieren**, **Projektpaket importieren** und **Projektversionen**. Die neuen
Dialoge besitzen eine eigene Sprachauswahl DE/EN/FR. Die allgemeine Studio-
Oberfläche bleibt unverändert DE/EN.

Ein `.gvsp.zip` enthält das vollständige Projekt mit Seiten und Einstellungen,
referenzierte Dateien unter `/local/studio/`, benötigte installierte Widget-
Pakete als erneut geprüfte `.wg`-Dateien, Paketversionen/Lizenzangaben und ein
Manifest mit SHA-256-Prüfsummen. Andere HA-Konfigurationen, Anmeldungen und
globale Studio-Einstellungen werden nicht exportiert. Eigene Widgettexte und
URLs bleiben unverändert: Das ZIP ist nicht anonymisiert. Externe URLs und
Dateien außerhalb des Studio-Medienordners werden nicht heruntergeladen.
Globale Tool-Pakete gehören nicht zu den Projektabhängigkeiten.

Beim aktuellen Projekt enthält der Export auch den offenen Entwurf, ohne ihn
zu speichern. **Lokale Medien einschließen** kann deaktiviert werden, um eine
kleinere Datei zu erhalten. Fehlende lokale Dateien werden im Manifest gemeldet.
Die Datei darf höchstens 50 MB komprimiert und 100 MB entpackt enthalten;
einzelne Ressourcen höchstens 20 MB, die Projektdefinition höchstens 1 MB.

Beim Import zuerst die Datei wählen und **Datei prüfen** drücken. Die Vorschau
zeigt Prüfsumme, Ressourcen, Paketversionen und Entitätszuordnung. Fehlende
Entitäten werden markiert, wenn HA erreichbar ist. Entity-IDs lassen sich vor
der Übernahme zuordnen. Beigefügte fehlende Datenpakete werden nur nach eigener
Zustimmung installiert; eine abweichende bereits installierte Paketversion
blockiert den Import und muss separat geprüft werden. Keine automatische
Aktualisierung vorhandener Pakete. Fehlende Medien benötigen eine ausdrückliche
Bestätigung; ihre ursprünglichen Verweise bleiben erhalten.

**Als neues Projekt importieren** erstellt immer eine Kopie mit neuer ID und
einem eigenen Ordner unter `/local/studio/imports/`. Vorhandene Projekte und
Ressourcen werden nicht überschrieben. Interne Widget-/Seitenverweise und
Einstellungen bleiben erhalten. Import und Wiederherstellung starten keine
Runtime und führen keine HA-Aktionen aus. Eine Vorschau ist erst nach bewusstem
Öffnen der Runtime aktiv; bestehende schreibende Widgets können dort wie bisher
HA-Aktionen ausführen.

Der Versionsverlauf sichert geänderte Projektdefinitionen automatisch, auch vor
Umbenennen und Löschen. Ein unveränderter Speichervorgang erzeugt keine weitere
Version. Bei bestehenden Projekten wird der vorherige Stand beim ersten Ändern
gesichert; ältere historische Stände lassen sich nicht rückwirkend erzeugen.
Es bleiben höchstens 30 Versionen je Projekt. Medien und Paketinstallationen
werden nicht versioniert; dafür das vollständige ZIP oder ein HA-Backup nutzen.

Im Versionsdialog einen Stand wählen, den Vergleich prüfen und die Übernahme
bestätigen. Der aktuelle Stand wird zuvor gesichert. Andere Projekte bleiben
unverändert. Gelöschte Projekte sind im aufklappbaren Bereich wiederherstellbar.
Bei ungespeicherten Änderungen am betroffenen Projekt oder laufender Inline-
Vorschau bleibt die Wiederherstellung gesperrt. Externe Runtime-Fenster nach
einer Wiederherstellung bewusst neu laden.

Speichern und Wiederherstellen prüfen eine Inhaltsrevision. Hat ein zweites
Editorfenster inzwischen gespeichert, bleibt der eigene Entwurf erhalten,
anstatt den fremden Stand zu überschreiben. Den eigenen Entwurf als ZIP
exportieren und anschließend das Projekt neu laden. Alte offene Editorfenster
nach dem App-Update neu laden, da Speichern jetzt eine Revision erfordert.

Lokale Prüfung: 406 Node-Tests erfolgreich, 46 Browserprüfungen ohne gestartete
Testumgebung übersprungen; 133 Python-Tests erfolgreich, ein optionaler Test
übersprungen. Zusätzliche Browserprüfung von Import mit eigener Ressourcenkopie,
Versionsvergleich/Wiederherstellung und DE/EN/FR. Auf .193 mit HA 2026.12.2 nach
Vollbackup geprüft: API-Archiv-Rundlauf mit zwei Seiten und Medien, Einstellungen,
Speicherkonflikt, Versionsvergleich/Wiederherstellung im Editor und Wiederherstellung
eines gelöschten Testprojekts. Eigene aktive Testprojekte bereinigt; Originalprojekt
laut SHA-256 unverändert. Die automatisierte Dateiauswahl im Live-Browser wurde
von der Browsersteuerung zurückgesetzt und ist dort nicht vollständig bestätigt.

## English

Studio **0.1.301** adds **Export project package**, **Import project package**
and **Project versions** to **Projects**. New dialogs have a DE/EN/FR selector;
the existing general Studio shell remains DE/EN.

A `.gvsp.zip` contains the complete project including pages/settings, referenced
files under `/local/studio/`, required installed widget packages reconstructed
as validated `.wg` files, package versions/licenses and SHA-256 checksums.
HA configuration, authentication and global Studio settings are excluded.
User text/URLs remain unchanged; exports are not anonymized. External URLs and
files outside Studio's media directory are not downloaded. Global tool
packages are not project dependencies.

Exporting the active project includes its current draft without saving it.
Disable **Include local media** for a smaller archive. Missing files are listed
in the manifest. Limits: 50 MB compressed, 100 MB expanded, 20 MB per resource,
1 MB for the project definition.

Select the archive, then **Check file**. Preview the checksum, resource count,
package versions and entity mapping. Missing entities are marked when HA is
available; map entity IDs before importing. Missing included data packages need
explicit consent. A different installed package version blocks import until
reviewed separately; existing packages are never automatically updated.
Missing media require acknowledgement and retain their original references.

**Import as new project** always creates a new ID and a separate resource folder
under `/local/studio/imports/`. Existing projects/resources are not overwritten.
Internal widget/page references and project settings are retained. Import and
restore do not start a runtime or execute HA actions. Opening the runtime is a
separate deliberate action; existing writable widgets can then call HA as usual.

Changed project definitions are versioned automatically, including before rename
and deletion; unchanged saves add nothing. Existing projects get a baseline at
their first edit, not retroactive history. Retention is 30 versions per project.
Media/package installations are not versioned: use ZIP or HA backups for those.

Choose a version, inspect its comparison and confirm restore. The current project
is saved first; other projects remain unchanged. Deleted projects have a separate
recoverable list. Restore is blocked for unsaved changes in that project or an
active inline preview. Reload external runtime windows deliberately after restore.

Saves/restores check a content revision. A second editor's newer save causes a
conflict and preserves the local draft. Export that draft, then reload the
project. Reload old editor tabs after updating the app because saving now
requires a revision.

Local verification: 406 Node tests passed (46 browser tests skipped without their
test environment); 133 Python tests passed (one optional skip). Browser checks
covered resource-copy import, version comparison/restore and DE/EN/FR dialogs.
Verified on .193 with HA 2026.12.2 after a full backup: app-API archive round trip
with two pages/media/settings, save conflict, editor comparison/restore and deleted
test-project recovery. Own active tests cleaned up; original SHA-256 unchanged.
The live browser automation reset the file chooser; that interaction is not fully
confirmed there.

## Français

Studio **0.1.301** ajoute **Exporter le paquet du projet**, **Importer un paquet
de projet** et **Versions du projet** dans **Projets**. Les nouveaux dialogues
proposent DE/EN/FR ; l’interface générale existante reste DE/EN.

Le `.gvsp.zip` contient le projet complet (pages et paramètres), les fichiers
référencés sous `/local/studio/`, les paquets de widgets nécessaires reconstruits
en `.wg` validés, leurs versions/licences et les sommes SHA-256. Configuration HA,
identifiants de connexion et paramètres globaux du Studio sont exclus. Les textes
et URL personnels sont conservés : l’export n’est pas anonymisé. Les URL externes
et les fichiers hors du dossier média Studio ne sont pas téléchargés. Les outils
globaux ne sont pas des dépendances du projet.

L’export du projet actif inclut le brouillon ouvert sans l’enregistrer. Désactivez
**Inclure les médias locaux** pour réduire le fichier. Les fichiers manquants
sont signalés dans le manifeste. Limites : 50 Mo compressés, 100 Mo décompressés,
20 Mo par ressource et 1 Mo pour la définition du projet.

Choisissez le ZIP puis **Vérifier le fichier**. L’aperçu montre somme de contrôle,
ressources, versions de paquets et correspondance des entités. Les entités
manquantes sont signalées lorsque HA est accessible ; leurs identifiants peuvent
être associés avant l’import. L’installation des paquets de données joints
manquants exige un accord explicite. Une version différente déjà installée bloque
l’import et doit être examinée séparément ; aucune mise à jour automatique des
paquets existants. Les médias manquants exigent une confirmation et conservent
leurs références initiales.

**Importer comme nouveau projet** crée toujours une copie avec un nouvel ID et
son propre dossier sous `/local/studio/imports/`. Aucun projet ni fichier existant
n’est remplacé. Références internes et paramètres sont conservés. Importer ou
restaurer ne démarre pas la runtime et n’exécute aucune action HA. Son ouverture
reste une action distincte ; les widgets en écriture peuvent alors agir sur HA.

Les définitions modifiées sont versionnées automatiquement, notamment avant
renommage et suppression ; un enregistrement identique n’ajoute rien. Le premier
changement conserve l’état initial d’un projet existant, sans historique
rétroactif. Conservation : 30 versions par projet. Médias et installations de
paquets ne sont pas versionnés : utilisez un ZIP complet ou une sauvegarde HA.

Sélectionnez une version, examinez les différences et confirmez. L’état actuel est
d’abord conservé ; les autres projets restent inchangés. Les projets supprimés
possèdent une liste récupérable. Une modification non enregistrée du projet ou un
aperçu intégré actif bloque la restauration. Rechargez volontairement les fenêtres
runtime externes après restauration.

Chaque enregistrement/restauration vérifie la révision du contenu. Si une autre
fenêtre a enregistré, le brouillon local est conservé et un conflit est signalé.
Exportez-le puis rechargez le projet. Rechargez les anciens onglets après la mise
à jour car une révision est désormais nécessaire pour enregistrer.

Vérifications locales : 406 tests Node réussis (46 tests navigateur ignorés sans
environnement dédié) ; 133 tests Python réussis (un test facultatif ignoré).
Le navigateur a vérifié import et copie des ressources, comparaison/restauration
et dialogues DE/EN/FR. Vérifié sur .193 avec HA 2026.12.2 après sauvegarde complète :
aller-retour d’archive par l’API avec deux pages/médias/paramètres, conflit,
comparaison/restauration dans l’éditeur et récupération d’un projet de test supprimé.
Tests actifs nettoyés ; SHA-256 initial inchangé. L’automatisation du navigateur réel
a réinitialisé le sélecteur de fichier ; cette interaction n’y est pas entièrement
confirmée.
