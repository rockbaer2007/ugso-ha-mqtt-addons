# Project styles / Projektstile / Styles du projet — 0.1.309

## Projektweite Stilvorlagen und lokale Ausnahmen {#project-styles}

**Studio 0.1.309** ergänzt benannte Stilvorlagen in DE/EN/FR. Bestehende Widgets behalten ihr Aussehen, bis ihnen ausdrücklich eine Vorlage zugewiesen wird. Industrial-Gehäuse und unsichtbare Verbindungen/Konverter sind ausgeschlossen.

1. Im Eigenschaftenbereich **CSS → Projektweite Stilvorlagen** öffnen; ein ausgewähltes Widget ist dafür nicht erforderlich.
2. Vorlage neu anlegen, duplizieren oder benennen. Nur angekreuzte Felder werden vererbt. **Einzelwerte übernehmen** liest die gespeicherten gemeinsamen Darstellungswerte des ausgewählten geeigneten Widgets.
3. Optional einen **Projektstandard** wählen. **Nur Vorlagen bearbeiten** verändert keine Zuweisungen. Alternativ ausdrücklich den Projektstandard den ausgewählten oder allen geeigneten Widgets auf allen Projektseiten zuweisen, einschließlich eigener Tab-Seiten. Vorhandene lokale Ausnahmen bleiben dabei erhalten.
4. Unter **WIDGET → Stilvorlage und lokale Ausnahmen** entweder dem Projektstandard folgen oder eine eigene Vorlage wählen. Pro Feld stehen **Vorlage**, **Ursprünglicher Einzelwert** und **Lokaler Wert** zur Verfügung. Auch `0` bei Radius, Innenabstand und Rahmenbreite ist ein gültiger lokaler Wert.
5. **Übernehmen** ändert zunächst den Projektentwurf; anschließend **Speichern**. Abbrechen verwirft den Dialogentwurf. Rückgängig/Wiederholen und Projektversionen erfassen die Änderungen.

Die Reihenfolge lautet: gespeicherte Einzelwerte → zugewiesene Vorlage → lokale Ausnahmen → aktive dynamische Eigenschaftsbindungen in der Runtime. **Ursprünglicher Einzelwert** unterdrückt die Vorlage für dieses Feld und verwendet den weiterhin gespeicherten Widgetwert. Eine Änderung am Projektstandard betrifft nur Widgets, die ihm folgen; direkt gewählte Vorlagen bleiben unabhängig. Deaktivierte oder fehlende Vorlagen zeigen die ursprüngliche Darstellung. Das Entfernen einer Vorlage löscht keine Widgets; verwaiste Zuweisungen können im Widgetdialog korrigiert werden.

| Unterstützte gemeinsame Felder | Grenzen |
| --- | --- |
| Text-, Hintergrund- und Rahmenfarbe | Typisierte Farben, keine URLs oder freien CSS-Anweisungen |
| Schriftgröße, -stärke, -familie, -stil und Textausrichtung | 6–160 px; vorgegebene Auswahlwerte, beschränkte Schriftnamen |
| Rahmenbreite/-stil, Eckenradius und Innenabstand | 0–32 px Rahmen; 0–200 px Radius/Abstand |
| Schatten | Aus, klein, weich oder innen |

Maximal 32 Vorlagen pro Projekt; Namen müssen eindeutig sein. Stilvorlagen wirken auf die gemeinsame Inhaltsfläche beziehungsweise den äußeren Kartenrahmen. Interne Diagramm-, Zustands-, Symbol- oder Segmentfarben und spezielle Typografie bleiben widgetspezifisch. Größe, Position, Quellen, Entitäts-IDs, Aktionen und Industrial-Gehäuse werden nicht übernommen. Bestehende CSS-Gruppen und Einzelwerte bleiben gespeichert; ausdrücklich gesetztes eigenes CSS mit `!important` unterliegt weiterhin der CSS-Kaskade.

Vorlagen und lokale Ausnahmen sind im vollständigen Projektpaket und Versionsverlauf enthalten. Ein einzelner Widgetexport enthält nur die Vorlagenreferenz; fehlt die Vorlage im Zielprojekt, bleibt dessen ursprüngliche Darstellung. Für die vollständige Übertragung das Projektpaket verwenden.

Prüfstand: **479 Node- und 173 Python-Tests erfolgreich** (46/1 übersprungen). Live 0.1.309 auf .193 / HA 2026.12.2 mit acht eigenen Widgets geprüft: Vererbung und Änderungen am Projektstandard, eigene Vorlage, lokale Farbe und Nullwerte, ursprünglicher Einzelwert, Deaktivierung und fehlende Vorlage, Zuweisung an ausgewählte/alle geeigneten Widgets, Undo/Redo, Speichern/Neuladen sowie Editor und Runtime. Dialoge DE/EN/FR geprüft; ursprünglicher Einzelwert auch nach Sprachwechsel gespeichert. Industrial-Gehäuse bleibt `#123456`, besitzt keinen Vorlagendialog und wird auch bei ausdrücklicher Sammelzuweisung ausgeschlossen. Energy-/Calendar-Rahmen übernehmen die Vorlage. Dynamische Bindungen mit gültiger Farbquelle haben lokal Vorrang; die Live-Testentitäten besitzen keine Messwerte und wurden nicht angelegt. Export und Versionsverlauf geprüft, keine JS-Konsolenfehler. Ursprüngliche Projekte bytegleich, Optionen/Startschalter und Paketbestand unverändert; Testprojekt wiederherstellbar gelöscht, nur temporäre Testpakete entfernt. Keine Geräte geschaltet und keine HA-Statistiken geändert.

## Project style templates and local overrides {#project-styles}

**Studio 0.1.309** adds named style templates in DE/EN/FR. Existing widgets keep their appearance until explicitly assigned a template. Industrial housing and invisible connections/converters are excluded.

1. Open **CSS → Project style templates** in properties; no selected widget is required.
2. Create, duplicate or name a template. Only checked fields are inherited. **Capture stored widget values** reads the selected eligible widget’s stored common presentation values.
3. Optionally select a **Project default**. **Edit templates only** leaves assignments unchanged. Alternatively, explicitly assign the default to selected widgets or all eligible widgets on every project page, including owned tab pages. Existing local overrides are retained.
4. Under **WIDGET → Style template and local overrides**, follow the project default or choose a specific template. Each field offers **Template**, **Original widget value** and **Local value**. `0` is a valid local radius, padding or border width.
5. **Apply** first changes the project draft; then **Save**. Cancel discards dialog changes. Undo/redo and project versions include these changes.

Precedence: stored widget values → assigned template → local overrides → active dynamic property bindings in runtime. **Original widget value** suppresses the template field and uses the widget’s retained stored value. Changing the project default affects only widgets following it; explicitly selected templates remain independent. Disabled or missing templates use the original presentation. Removing a template never deletes widgets; broken assignments can be repaired in the widget dialog.

| Supported common fields | Bounds |
| --- | --- |
| Text, background and border color | Typed colors; no URLs or arbitrary CSS declarations |
| Font size, weight, family, style and text alignment | 6–160 px; enumerated choices and restricted font names |
| Border width/style, radius and padding | 0–32 px border; 0–200 px radius/padding |
| Shadow | None, small, soft or inset |

Up to 32 templates per project; names must be unique. Templates affect the common content surface or outer card frame. Internal chart, state, icon or segment colors and special typography remain widget-specific. Geometry, sources, entity IDs, actions and Industrial housing are excluded. Existing CSS groups and stored widget values are retained; explicit custom CSS using `!important` still follows the CSS cascade.

Full project packages and version history retain templates and overrides. A single-widget export contains only its template reference; a missing target template falls back to original presentation. Use the full project package to transfer the complete library.

Verification: **479 Node and 173 Python tests passed** (46/1 skipped). Live 0.1.309 on .193 / HA 2026.12.2 used eight own widgets: inheritance/default changes, a selected template, local color and zeros, original widget value, disabled/missing templates, selected/all eligible assignments, undo/redo, save/reload, editor and runtime. DE/EN/FR dialogs verified; the original-value override remains saved across locale changes. Industrial housing stays `#123456`, has no template dialog and is excluded even from explicit bulk assignment. Energy/Calendar outer frames inherit the template. Dynamic bindings with a valid color source take precedence in local simulation; live test entities have no measurements and were not created. Export/history verified, no JS console errors. Original projects byte-identical, options/start flags and package inventory unchanged; own project recoverably deleted and only temporary test packages removed. No devices switched or HA statistics modified.

## Modèles de style du projet et exceptions locales {#project-styles}

**Studio 0.1.309** ajoute des modèles nommés en DE/EN/FR. Les widgets existants gardent leur apparence jusqu’à une affectation explicite. Les boîtiers Industrial et les connexions/convertisseurs invisibles sont exclus.

1. Ouvrez **CSS → Modèles de style du projet** dans les propriétés ; aucun widget sélectionné n’est nécessaire.
2. Créez, dupliquez ou nommez un modèle. Seuls les champs cochés sont hérités. **Reprendre les valeurs du widget** lit les valeurs communes enregistrées du widget compatible sélectionné.
3. Choisissez éventuellement un **Défaut du projet**. **Modifier seulement les modèles** conserve les affectations. Vous pouvez aussi affecter explicitement le défaut aux widgets sélectionnés ou à tous les widgets compatibles de toutes les pages, y compris les pages d’onglets propres. Les exceptions locales existantes sont conservées.
4. Sous **WIDGET → Modèle de style et exceptions locales**, suivez le défaut ou choisissez un modèle. Chaque champ propose **Modèle**, **Valeur initiale du widget** ou **Valeur locale**. `0` est valable pour le rayon, la marge intérieure et l’épaisseur de bordure.
5. **Appliquer** modifie d’abord le brouillon ; cliquez ensuite sur **Enregistrer**. Annuler abandonne les changements du dialogue. Annuler/rétablir et les versions du projet conservent ces modifications.

Priorité : valeurs enregistrées → modèle affecté → exceptions locales → liaisons dynamiques actives pendant l’exécution. **Valeur initiale du widget** ignore le champ du modèle et utilise la valeur toujours enregistrée du widget. Un changement du défaut ne touche que les widgets qui le suivent ; les modèles choisis directement restent indépendants. Un modèle désactivé ou absent conserve l’apparence initiale. Retirer un modèle ne supprime aucun widget ; corrigez les références manquantes dans le dialogue du widget.

| Champs communs compatibles | Limites |
| --- | --- |
| Couleurs du texte, du fond et de la bordure | Couleurs typées ; aucune URL ni déclaration CSS libre |
| Taille, graisse, famille, style et alignement du texte | 6–160 px ; choix prédéfinis et noms de police limités |
| Épaisseur/style de bordure, rayon et marge intérieure | Bordure 0–32 px ; rayon/marge 0–200 px |
| Ombre | Aucune, petite, douce ou intérieure |

32 modèles au maximum par projet, avec noms uniques. Les modèles affectent la surface commune du contenu ou le cadre extérieur des cartes. Les couleurs internes de graphique, d’état, d’icône ou de segment et la typographie spéciale restent propres au widget. Géométrie, sources, ID d’entité, actions et boîtiers Industrial sont exclus. Les groupes CSS et valeurs enregistrées restent conservés ; le CSS personnalisé explicite avec `!important` suit toujours la cascade CSS.

Les paquets complets et l’historique des versions conservent modèles et exceptions. Un export de widget seul ne contient que la référence du modèle ; si celui-ci manque dans la destination, l’apparence initiale reste utilisée. Utilisez le paquet complet pour transférer toute la bibliothèque.

Vérification : **479 tests Node et 173 tests Python réussis** (46/1 ignorés). Test réel 0.1.309 sur .193 / HA 2026.12.2 avec huit widgets propres : héritage/changement du défaut, modèle choisi, couleur locale et zéros, valeur initiale, modèles désactivés/absents, affectation sélectionnée/globale, annuler/rétablir, enregistrement/rechargement, éditeur et exécution. Dialogues DE/EN/FR vérifiés ; exception de valeur initiale conservée après changement de langue. Le boîtier Industrial reste `#123456`, sans dialogue de modèle et exclu même d’une affectation globale explicite. Les cadres Energy/Calendar héritent du modèle. La priorité des liaisons dynamiques avec une source couleur valide est vérifiée en simulation locale ; les entités de test réel n’ont pas de mesures et n’ont pas été créées. Export/historique vérifiés, aucune erreur JS en console. Projets originaux identiques octet par octet, options/démarrage et paquets conservés ; projet propre supprimé de manière récupérable et seuls les paquets temporaires retirés. Aucun appareil actionné ni statistique HA modifiée.

