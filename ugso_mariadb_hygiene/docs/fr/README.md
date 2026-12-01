# UGSo MariaDB Hygiene Manager

**La conception fondamentale et le développement original reviennent à Andreas Felsch
(Raketenschnecke), auteur de [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager).
UGSo a étendu et adapté son travail. Il s’agit d’un fork, pas d’une création indépendante.**

Prise en charge MariaDB et interface UGSo en DE/EN/FR pour le Recorder de HA.
Fork de [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager)
d’Andreas Felsch (Raketenschnecke). Son excellent travail fournit le cockpit,
les graphiques, les règles et les vues détaillées conservés dans ce fork.
La [licence MIT et les droits d’auteur](../../LICENSE) sont conservés.

[English](../../README.md) · [Deutsch](../../README.de.md)

## Version 0.1.15 — poursuite automatique de l’analyse principale

L’analyse principale MariaDB par lots reprend automatiquement après une pause
de 30 secondes toutes les trois minutes. La pause reste annulable et la même
tâche reste active. Aucun clic supplémentaire n’est nécessaire. Le délai SQL
de cinq secondes, les petits lots et les pauses entre requêtes sont conservés.
Une erreur SQL ou une annulation volontaire ne déclenche jamais de relance automatique.

Un résultat enregistré avec succès n’est plus déclaré arrêté à cause du contrôle
final du délai. L’analyse lourde des attributs conserve son autorisation distincte
et reçoit son propre budget de trois minutes. Si elle s’arrête, l’interface
distingue l’analyse principale terminée de cette seconde phase interrompue.
SQLite, paramètres, règles et données Recorder sont conservés.

Vérifié sur .197 le 1 décembre 2026 : un seul démarrage a terminé l’analyse
principale en 46:54 minutes avec pauses automatiques, sans reprise manuelle ni
faux arrêt. Résultats conservés après redémarrage, options originales rétablies,
aucune suppression. Les 124 tests Python et 19 tests d’interface ont réussi
localement. [Vérifications et limites](../RELEASE_0.1.15.md).

### Version précédente 0.1.14 — analyse principale par lots

L’analyse MariaDB lit les états, les deux tables de statistiques et les événements
par pages de clé primaire de 5 000 lignes au maximum, sans regroupement global.
Chaque page et ses agrégats sont enregistrés ensemble dans un point de reprise
local à l’application. Après un arrêt ou le budget de trois minutes, **Démarrer
l’analyse** reprend le parcours incomplet. Aucune relance immédiate automatique.
Une page interrompue par le délai SQL n’est pas comptée ; le prochain démarrage
explicite utilise des pages plus petites.

Le délai SQL de cinq secondes et les pauses restent actifs. Seul un résultat
complet remplace le cache précédent. Les nouvelles lignes dépassant les limites
d’ID initiales attendent le parcours suivant ; ce n’est pas un instantané
transactionnel du Recorder actif. Après achèvement, changement de cible ou
24 heures, un nouveau parcours commence. Le chemin SQLite est conservé.
Les longueurs d’attributs de la vue MariaDB sont explicitement un échantillon
d’au plus 500 lignes récentes, en octets.

La mise à jour de la même application du dépôt conserve les options, identifiants,
règles et données. Aucune installation d’intégration de suppression ni suppression
dans le Recorder n’est nécessaire.
Vérification locale : 119 tests Python et 17 tests d’interface réussis. Une analyse
MariaDB isolée avec 280 000 lignes artificielles supplémentaires a terminé en
75,55 secondes avec le délai SQL de cinq secondes actif.
[Résultats et limites](../RELEASE_0.1.14.md).

### Version précédente 0.1.13

Corrige la traduction répétée de fragments déjà traduits (« Attributess »).
Les traductions sont protégées et le texte original reste disponible pour changer
de langue. Les 112 tests Python et 16 tests d’interface ont réussi, y compris
l’interface SQLite artificielle complète et les dialogues des deux moteurs.
Correction vérifiée localement ; dernière vérification des textes sur HA : 0.1.12.

### Avis adaptés au moteur depuis 0.1.12

Avis et confirmations d’analyse/attributs adaptés au type de base en DE/EN/FR.
SQLite ne promet plus les limites de requêtes ni les pages MariaDB avec reprise ;
avant le premier statut, l’avis reste neutre. Les 112 tests Python et 15 tests
d’interface ont réussi localement. 0.1.12 est aussi installé sur .193 : avis SQLite
et confirmation de l’analyse principale vérifiés en DE/EN/FR, sans nouvelle analyse ;
autorisations désactivées. Les mesures d’analyse ci-dessous proviennent de 0.1.11.

- MariaDB est le choix par défaut. Le chemin d’analyse SQLite hérité reste disponible.
  Connexion SQLite, analyse principale, tables, graphiques et commandes DE/EN/FR
  également vérifiés sur HA 2026.11.3 : 97 208 états, 507 entités, analyse de 0,4 seconde.
  L’analyse des attributs SQLite et la suppression réelle ne sont pas qualifiées.
  [Test SQLite réel](../SQLITE_LIVE_TEST_193.md).
- Cockpit, indicateurs, graphiques, tables, règles, prévisualisations et prévisions
  conservés ; interface UGSo compacte avec Auto / Clair / Sombre et DE/EN/FR.
- Analyse en lecture seule, autorisation distincte des attributs, comptage sans
  suppression, masquage des secrets et intégration de suppression séparée.
- Une connexion réussie est distinguée d’un schéma Recorder absent ou incomplet.
  Le contrôle ne crée aucune table et ne reconfigure pas Recorder.
- 0.1.11 fonctionne sur les deux installations vérifiées avec MariaDB et schéma 53.
  Paramètres conservés, connexion et DE/EN/FR vérifiés ; intégration désactivée à la
  fin de ces tests. [Rapport actuel](../RELEASE_0.1.11.md).
- Les 13 tables historiques du Raspberry ont été vérifiées avant/après la migration
  administrative distincte. L’ancien fichier SQLite reste une copie antérieure.
  Ce n’est **pas une migration automatique proposée par l’application**.
  [Rapport de migration](../RECORDER_MIGRATION_177.md).

## Maîtrise de la charge

Analyses au démarrage/la nuit et analyse lourde des attributs désactivées par défaut.
Requêtes d’analyse MariaDB limitées à cinq secondes, pauses adaptatives de 0,5–30
secondes. L’analyse principale reprend automatiquement après une pause de
30 secondes toutes les trois minutes. L’analyse distincte des attributs conserve
son budget coopératif de trois minutes avec annulation. Lecture par pages
de 500 états et 100 entités ; reprise manuelle avec points de contrôle, y compris
l’agrégation et la sortie locales. Publication du cache complet uniquement à la fin.
Fermeture de connexion PyMySQL corrigée.

Ces mécanismes ne constituent **pas un quota CPU**. Des pointes restent possibles.
Lors d’une analyse supervisée volumineuse, les pics échantillonnés étaient de
8,92 % pour l’application et 5,71 % pour MariaDB : mesures par application,
pas la charge totale ni une garantie pour un autre matériel. L’analyse principale
en lecture seule du Pi a duré 29,8 secondes.
[Mesures détaillées](../OUTPUT_TESTS.md).

## Installation

Ajouter le [dépôt UGSo HA Apps](https://github.com/rockbaer2007/ugso-ha-mqtt-addons)
au magasin d’applications Home Assistant puis installer cette application.
[Ajouter le dépôt](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Frockbaer2007%2Fugso-ha-mqtt-addons)

**Passer d’une application locale à celle du dépôt ne transfère pas automatiquement les paramètres.**
Une installation locale et une installation depuis ce dépôt sont des applications
distinctes. Sauvegarder et transférer les paramètres explicitement ; conserver
l’installation fonctionnelle jusqu’à la vérification de la nouvelle. L’intégration
de suppression n’est pas nécessaire pour analyser et n’est pas activée automatiquement.

Sauvegarder l’ancienne application, configurer la même source Recorder et les
identifiants dans la nouvelle, puis transférer les règles par export/import.
Caches, points de reprise et journaux ne sont pas copiés automatiquement. Un transfert
complet des données doit être vérifié séparément ; cette version ne fournit pas
d’assistant de migration. Conserver l’ancienne application et sa sauvegarde jusqu’au
contrôle de la nouvelle. Une mise à jour ordinaire de la même application conserve
ses paramètres et données. L’historique Recorder reste dans la base MariaDB/SQLite.
[Documentation](https://opensource.ugso-software.de/fr/projects/mariadb-hygiene-manager/).

## Affichage

Le cockpit, les indicateurs, les relations entre tables, les diagrammes circulaires,
les entités, les événements, les recommandations, les règles, les aperçus des
suppressions, les journaux et les prévisions sont conservés. L’en-tête UGSo ajoute
des accents turquoise, une interface en pleine largeur et les boutons Auto /
Clair / Sombre et DE / EN / FR. Les préférences sont enregistrées.

Les fichiers de langue sont fournis localement. EN/FR ont été traduits avec une
assistance automatique ; les commandes principales et les paramètres techniques
ont été vérifiés. Une relecture humaine exhaustive des textes d’aide reste à faire.
Aucun service de traduction n’est contacté pendant le fonctionnement de l’application.

## MariaDB et nettoyage

Configurer le type, l’hôte, le port, le nom de la base et un utilisateur distinct
disposant uniquement du droit SELECT. L’application MariaDB officielle utilise
généralement `core-mariadb:3306`. Une autorité de certification facultative active
TLS avec vérification du certificat et du nom d’hôte. Conserver l’URL Recorder existante.

Les analyses sont en lecture seule. Le mot de passe n’est pas transmis à l’interface
web ni inclus dans les erreurs de base de données. Les tailles des tables/index sont
des estimations. Aucun OPTIMIZE TABLE automatique ni VACUUM MariaDB n’est exécuté.

L’application et l’intégration utilisent le domaine distinct `ugso_mariadb_hygiene`.
Les données et réglages RS existants ne sont pas remplacés ni importés. Les suppressions
passent par la file du Recorder HA et vérifient le nom de la base et l’identifiant
du serveur. Une nouvelle analyse est nécessaire après un changement de connexion.
Les protections, limites, aperçus et contrôles de schéma sont conservés ; le schéma
Recorder initialement autorisé reste le 53.

Ne désactiver la purge HA qu’après validation de la sauvegarde et du remplacement.
Les règles ne restaurent pas les données déjà supprimées. Voir les instructions de
[test local](../LOCAL_TESTS.md) et le [README anglais](../../README.md).
