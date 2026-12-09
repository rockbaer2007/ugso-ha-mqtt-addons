# Festtags-Card-Editor 0.1.14

## Vérification de l’enregistrement après une mise à jour

L’app copie les nouveaux fichiers au démarrage ; HA ne les charge qu’après un
**redémarrage de HA**. Une ancienne intégration encore chargée peut ignorer les
actions malgré une réponse d’enregistrement positive, laissant la carte vide.
La version **0.1.14** détecte ce cas, bloque cet enregistrement et affiche un
conseil de redémarrage en conservant la saisie. Après l’enregistrement, l’éditeur
relit les actions depuis HA et les compare avant de confirmer la réussite.
Si les actions manquent ou si la relecture échoue, la saisie et le statut non
enregistré sont conservés. Les intégrations compatibles dès 0.1.13 sont acceptées.
Vérifié avec 54 tests Python, 23 tests JavaScript et des contrôles de navigateur
isolés avec ancienne/nouvelle intégration.

## Actions quotidiennes à heure fixe : commandes 6–9

Les commandes 1–5 conservent leurs horaires, identifiants et réglages de pause.
Les commandes 6–9 ajoutent chacune deux actions indépendantes : entité, heure et
**Marche** (`turn_on`) ou **Arrêt** (`turn_off`). Une entité vide reste inutilisée.
Chaque action nécessite une seule heure et fonctionne tous les jours, sans
restriction de saison. L’éditeur web et les options de l’intégration les proposent ;
la carte affiche la prochaine exécution et un interrupteur de pause.

Avec [HAIR](https://github.com/DAB-LABS/HAIR), choisir `switch.kerzen_aus`,
**22:00** et **Marche** si `turn_on` envoie le code infrarouge d’arrêt appris.
Le premier emplacement peut rester vide. Associer des codes distincts, pas une
bascule Marche/Arrêt. Le service est appelé chaque jour même si l’entité virtuelle
est déjà dans cet état. Aucun ordre opposé n’est envoyé pour réinitialiser l’entité.

Un marqueur est enregistré avant l’envoi pour éviter les doubles tentatives lors
d’un rechargement/redémarrage ou de l’heure répétée en hiver. Une heure inexistante
au printemps est décalée à la première minute valide. Les horaires manqués ne sont
pas rattrapés ; les erreurs ou interruptions incertaines ne sont pas répétées
automatiquement. Les erreurs sont affichées sur la carte. Un envoi ne confirme
pas la réception par l’appareil infrarouge.

Sauvegarder HA, mettre à jour l’app puis son intégration, redémarrer HA et
réenregistrer la ressource de la carte. Images, horaires et identifiants conservés.
Tests locaux : huit actions, conservation des réglages, redémarrage, pause,
erreurs et changements d’heure. Aucun test matériel infrarouge de cette version.

[Deutsch](../README.md) · [English](README.en.md)

Application Home Assistant, programmation locale de Noël et carte de tableau de bord.
Éditeur en allemand/anglais ; documentation DE/EN/FR. Aucune image n'est fournie.

## Installation et commandes

1. Créer une sauvegarde complète HA.
2. Installer/actualiser et démarrer l'application depuis le [dépôt UGSo](https://github.com/rockbaer2007/ugso-ha-mqtt-addons).
3. Redémarrer Home Assistant entièrement, pas seulement l'application.
4. Ouvrir l'éditeur ; à la première installation choisir **Set up integration**.
5. Régler région/pays, période et jusqu'à cinq entités (`light`, `switch`, `input_boolean`), puis enregistrer.
6. Cliquer sur **Register card resource** et recharger complètement le tableau de bord.

```yaml
type: custom:weihnachtssteuerung-card
title: Commande de Noël
```

Chaque cible possède ses horaires : tous les jours dans une période ou seulement aux fêtes sélectionnées. Période par défaut : premier dimanche de l'Avent jusqu'au 10 janvier inclus. Les dates de l'Avent et le passage à l'année suivante sont recalculés automatiquement. Les traditions occidentales, juliennes ou les deux sont disponibles pour 47 pays et des dates personnalisées. Les listes sont des propositions de fêtes/coutumes, pas un calendrier légal complet.

Les pauses sont conservées après redémarrage. La programmation continue dans HA Core lorsque l'éditeur est arrêté. Les icônes d'état facultatives suivent l'état réel : `mdi:lightbulb` allumé, `mdi:lightbulb-outline` éteint. La recherche d'entités utilise nom, identifiant, zone et appareil.

## Images, GIF et neige

- Images par pays/fête : `/config/www/weihnachtssteuerung/bilder`.
- Arrière-plans et décorations : `/config/www/weihnachtssteuerung/background`.
- PNG, JPG, WebP, GIF : maximum 5 Mio/16 mégapixels. Les animations sont conservées. SVG déjà présents associables, mais pas téléversables.
- Arrière-plan/décoration indépendants : transparence, taille, position X/Y et assombrissement. 0 % transparence = visible ; 100 % = invisible. X/Y 0/0 = haut gauche, 100/100 = bas droite.
- Images de fêtes : hauteur 110 px dans la carte ; aperçu 90 × 90 px. Textes et boutons restent utilisables au-dessus des effets.
- Neige : 6 à 40 flocons, diamètre réel 1 à 20 pixels CSS, par défaut 4 px.
- **Animate snowfall anyway** permet une exception explicite à la réduction des mouvements, uniquement pour cette carte. Désactivée par défaut. La pause hors écran/page masquée reste active.

Les fichiers homonymes ne sont pas écrasés. Supprimer une association ne supprime pas le fichier. Les réglages et images existants sont conservés. N'utiliser que des images avec les droits nécessaires.

## Test Chrome confirmé le 25 novembre 2026

Avec la carte 0.1.12, un GIF chargé et **30 flocons animés simultanément** ont été confirmés. L'animation `snow-fall` était en état `running` et les positions ont changé entre deux observations. Aucun réglage n'a été modifié pendant ce test combiné.

Chrome utilisait encore l'ancienne ressource **0.1.8**. **Register card resource**, puis un rechargement complet ont corrigé la référence périmée. Avec la réduction des mouvements active, enregistrer aussi l'exception explicite. Ce test ne garantit pas les performances de toutes les tablettes.

[Compte rendu DE/EN/FR](TEST-197.md) · [Guide complet en français](https://opensource.ugso-software.de/fr/projects/festtags-card-editor/) · [ZIP et version](https://github.com/rockbaer2007/ugso-ha-mqtt-addons/releases/tag/festtags-card-editor-v0.1.14).
