# Grafik Visual Studio 0.1.316

## Material-Darstellungsvorlagen {#material-presets-316}

Neu in **0.1.316**: Im Eigenschaftenreiter WIDGET eines kompatiblen Material-Widgets öffnet **Material-Darstellungsvorlagen** drei eigene UGSo-Vorlagen: Kompakt, Ausgewogen und Groß. Das vorhandene Material-Paket 1.1.0 bleibt unverändert. Keine automatische Projektmigration.

1. Ein oder mehrere Widgets der aktuellen Seite auswählen (Mehrfachauswahl mit Strg + Umschalt + Klick).
2. Vorlage wählen. Die schematische Vorschau zeigt das erste kompatible Widget mit lokalen Beispieldaten, aktuellen Material-/Classic-Farben und Seitenthema. Sie ist keine pixelgenaue Runtime-Vorschau; Stilvorlagen, CSS und dynamische Bindungen können das Ergebnis überlagern.
3. Die Tabelle zeigt für jedes betroffene Widget Eigenschaft, bisherigen und vorgeschlagenen Wert. Nur vorhandene numerische Optionen des installierten Pakets und bereits aktive Eigenschafts-/CSS-Gruppen werden berücksichtigt. Bei ausgeschalteter CSS-Schriftgruppe wird etwa fontSize nicht verändert.
4. Zum Ersetzen vorhandener Darstellungswerte die angezeigte Bestätigung aktivieren. Eine andere Vorlagenauswahl setzt die Bestätigung zurück. Ohne Bestätigung bleibt Übernehmen gesperrt.
5. Übernehmen ändert nur den Projektentwurf; anschließend normal speichern. Der gesamte Vorgang lässt sich mit einem Rückgängig-Schritt zurücknehmen. Abbrechen oder Escape ändert nichts. Zwischenzeitlich veränderte Widgets/Paketschemata werden zurückgewiesen.

**Erhalten:** Entitäts-IDs und Attribute, Aktionen, Inhalte, URLs, Farben, Design-/Theme-Auswahl, Einheiten, Wertebereiche, Positionen, Abmessungen, Stilzuweisungen und CSS-Gruppen bleiben unverändert. Je Familie werden nur Schrift-/Symbolgrößen, Eckenradien, Zeilenhöhen/-abstände oder Linienbreiten angeboten. Nicht unterstützte Typen, Dialoge, Versionsanzeige, Farbpaletten und Industrial-Gehäuse bleiben unberührt. Die Vorschau führt keine Aktionen, Bilder-/HTML-/Iframe-Ladevorgänge, HA-Abfragen oder Hintergrunddienste aus.

**Originalvergleich:** Erneut mit typhosj/Scrounger, Commit b40dd70bc47b17c65d5bc3b9b4139e4513a01ec7, abgeglichen. Der dortige Abschnitt zu Presets ist weiterhin WORK IN PROGRESS; dies ist eine eigene begrenzte HA-Umsetzung, kein behauptetes neues Originalrelease oder vollständiger Port.

**Prüfstand:** 523 Node-/216 Python-Tests erfolgreich, 52/1 im allgemeinen Lauf übersprungen; ein separater Chrome-Test prüft den vollständigen Editor in DE/EN/FR, mobile Breite, Abbrechen, Bestätigung, Rückgängig, Speichern/Neuladen und die 49 Paketdefinitionen mit drei Vorlagen. Keine Geräteschaltungen. Live auf .193 / HA 2026.12.2 mit 58 eigenen Testwidgets geprüft, darunter alle 49 Material-Pakettypen. Abbrechen, zurückgesetzte Bestätigung, Einzel-/Mehrfachänderung, ein exakter Undo-Schritt, Speichern/Neuladen, Idempotenz, DE/EN/FR und ausgeschaltete CSS-Schriftgruppe bestätigt. Vollsicherung 733,52 MB plus separate App-/Projektsicherung. Originalprojekt bytegenau, Optionen und Paketbestand erhalten; eigener Projekt-/Paket-/Versionsverlauf exportiert und eigene Testobjekte bereinigt. Keine Geräteschaltungen, keine HA-Helfer-/Statistikänderung, kein Core-Neustart. .197 unverändert.


---

## Material appearance presets {#material-presets-316}

New in **0.1.316**: In a compatible Material widget's WIDGET properties tab, **Material appearance presets** opens three original UGSo presets: Compact, Balanced and Large. The existing Material package 1.1.0 is unchanged. No automatic project migration.

1. Select one or more widgets on the current page (Ctrl + Shift + click for multiple selection).
2. Choose a preset. The schematic preview shows the first compatible widget with local sample data, current Material/Classic colours and page theme. It is not a pixel-exact runtime preview; style templates, CSS and dynamic bindings may override the result.
3. The table shows each affected widget, property, previous and proposed value. Only existing numeric options from the installed package and already active property/CSS groups are considered. For example, fontSize is not changed when the CSS font group is disabled.
4. Explicitly confirm replacement of existing presentation values. Choosing another preset resets confirmation. Apply remains disabled without the required confirmation.
5. Apply changes the project draft only; save normally afterwards. One Undo step reverses the whole operation. Cancel or Escape changes nothing. Concurrent widget/package-schema changes are rejected.

**Retained:** entity IDs and attributes, actions, content, URLs, colours, design/theme selection, units, value ranges, positions, dimensions, style assignments and CSS groups. Depending on the family, only font/icon sizes, corner radii, row heights/gaps or line widths are offered. Unsupported types, dialogs, version display, colour palettes and Industrial housings remain untouched. Preview runs no actions, image/HTML/iframe loads, HA requests or background services.

**Original comparison:** rechecked against typhosj/Scrounger commit b40dd70bc47b17c65d5bc3b9b4139e4513a01ec7. Its presets section is still WORK IN PROGRESS; this is an original bounded HA implementation, not a claimed new upstream release or complete port.

**Verification:** 523 Node/216 Python tests passed, with 52/1 skipped in general suites; one separate Chrome test covers the full editor in DE/EN/FR, mobile width, cancellation, confirmation, Undo, save/reload and the 49 package definitions with three presets. No device switching. Tested live on .193 / HA 2026.12.2 with 58 own test widgets, including all 49 Material package types. Cancellation, reset confirmation, single/multiple changes, one exact Undo step, save/reload, idempotency, DE/EN/FR and the disabled CSS font group were verified. Full backup: 733.52 MB plus separate app/project backup. Original project byte-for-byte, options and package inventory retained; own project/package/version history exported and own test objects cleaned up. No device switching, HA helper/statistics changes or Core restart. .197 unchanged.


---

## Préréglages de présentation Material {#material-presets-316}

Nouveau dans **0.1.316** : dans l’onglet WIDGET d’un widget Material compatible, **Préréglages de présentation Material** ouvre trois préréglages UGSo originaux : Compact, Équilibré et Grand. Le paquet Material 1.1.0 existant reste inchangé. Aucune migration automatique du projet.

1. Sélectionner un ou plusieurs widgets de la page actuelle (Ctrl + Maj + clic pour la sélection multiple).
2. Choisir un préréglage. L’aperçu schématique montre le premier widget compatible avec des exemples locaux, ses couleurs Material/Classic et le thème de la page. Ce n’est pas une prévisualisation exacte de la runtime ; modèles de style, CSS et liaisons dynamiques peuvent modifier le résultat.
3. Le tableau indique chaque widget concerné, propriété, valeur précédente et valeur proposée. Seules les options numériques existantes du paquet installé et les groupes de propriétés/CSS déjà actifs sont pris en compte. Par exemple, fontSize reste inchangé si le groupe CSS des polices est désactivé.
4. Confirmer explicitement le remplacement des valeurs de présentation existantes. Choisir un autre préréglage réinitialise cette confirmation. Appliquer reste désactivé sans la confirmation requise.
5. Appliquer modifie seulement le brouillon du projet ; enregistrer ensuite normalement. Un seul retour arrière annule toute l’opération. Annuler ou Échap ne modifie rien. Les changements simultanés du widget ou du schéma du paquet sont refusés.

**Conservés :** identifiants et attributs d’entités, actions, contenu, URL, couleurs, choix du design/thème, unités, plages de valeurs, positions, dimensions, affectations de style et groupes CSS. Selon la famille, seules tailles de police/icône, rayons des coins, hauteurs/espacements des lignes ou épaisseurs des traits sont proposés. Types non compatibles, dialogues, affichage de version, palettes et boîtiers Industrial restent inchangés. L’aperçu n’exécute aucune action, aucun chargement d’image/HTML/iframe, requête HA ou service en arrière-plan.

**Comparaison originale :** nouvelle vérification du commit typhosj/Scrounger b40dd70bc47b17c65d5bc3b9b4139e4513a01ec7. La section des préréglages reste WORK IN PROGRESS ; il s’agit d’une réalisation HA originale et limitée, pas d’une nouvelle version amont annoncée ni d’un portage complet.

**Vérification :** 523 tests Node/216 Python réussis, 52/1 ignorés dans les suites générales ; un test Chrome séparé couvre l’éditeur complet DE/EN/FR, largeur mobile, annulation, confirmation, retour arrière, enregistrement/rechargement et les 49 définitions du paquet avec trois préréglages. Aucun appareil commandé. Testé sur .193 / HA 2026.12.2 avec 58 widgets de test propres, dont les 49 types du paquet Material. Annulation, confirmation réinitialisée, modifications simples/multiples, un retour arrière exact, enregistrement/rechargement, idempotence, DE/EN/FR et groupe CSS des polices désactivé vérifiés. Sauvegarde complète de 733,52 Mo plus copie séparée application/projets. Projet initial conservé octet par octet, options et inventaire des paquets inchangés ; projet/paquet/historique de test exportés et objets de test nettoyés. Aucun appareil commandé, aucune modification des assistants/statistiques HA ni redémarrage de Core. .197 inchangé.
