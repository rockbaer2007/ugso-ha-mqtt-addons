# Eigenschaftsbindungen und Mehrfachbedingungen / Property bindings / Liaisons — 0.1.304

## Deutsch

Widget auswählen → **WIDGET → Eigenschaften verbinden**. Der neue Dialog bietet DE/EN/FR.
Alle neuen Funktionen starten deaktiviert; bestehende Projekte brauchen keine Migration.

- **Eigenschaftsbindungen:** Ziel wählen, HA-Entität und optional ein primitives Attribut auswählen. Direkte Übernahme, Zahl × Faktor + Offset oder ein bedingtes Ergebnis mit getrennten Werten bei wahr/falsch.
- Ziele: X/Y, Breite/Höhe, Deckkraft, Schriftgröße, Rahmenbreite, Eckenradius, Text-/Hintergrund-/Rahmenfarbe und Tooltip. Reiner Textinhalt ist nur beim Text-Widget verfügbar. Industrial-Gehäuse bleiben geschützt: dort nur X/Y, Deckkraft und Tooltip; Leitungen nur Deckkraft/Tooltip, Lineboxen zusätzlich X/Y.
- **Mehrfachbedingungen:** verschachtelte Gruppen mit Alle (UND), Mindestens eine (ODER) und Keine. Bedingungen vergleichen Zustand oder Attribut mit ==, !=, >, >=, <, <=, Enthält, Verfügbar oder Nicht verfügbar. Einträge verschieben, entfernen oder Untergruppen hinzufügen. Bei nicht erfüllter Bedingung das Widget ausblenden oder deaktivieren. Bestehende Sichtbarkeits-, Gruppen- und Filterregeln gelten zusätzlich.
- **Live-Vorschau:** aktuelle Quellen ausdrücklich neu lesen und Ergebnisse ohne Speichern kontrollieren. **Übernehmen** ändert den Entwurf; danach **Speichern** oder Auto-Save nutzen. Rückgängig, Projekt-/Seitenexport und Versionsverlauf erhalten die Regeln.

Bindungen wirken in der Runtime, einschließlich eigener Tab-Flächen. Der Editor behält die gespeicherte Grundgeometrie. Angedockte Leitungen verwenden die aufgelöste Geometrie, auch beim responsiven Layout. Bereits aktivierte globale CSS-Regeln oder feste Stile im Widget-Inhalt können eine Sichtprüfung erfordern. Farben/Schrift/Rahmen betreffen den Inhaltscontainer, nicht beliebige interne Diagramm- oder SVG-Elemente.

`0` und `false` sind gültige Werte. `on/off` werden als Zustände verglichen und nicht automatisch in `true/false` umgewandelt. Fehlende, unbekannte, nicht verfügbare oder ungültige Quellen behalten bei Bindungen den Grundwert. Eine unbestimmte Mehrfachbedingung gilt als nicht erfüllt; ein sicher falscher UND-Zweig oder sicher wahrer ODER-Zweig kann das Ergebnis bereits bestimmen. Verfügbar/Nicht verfügbar sind ausdrückliche Prüfungen.

Grenzen: 16 Bindungen mit eindeutigen Zielen, 16 Einträge pro Gruppe, vier Gruppenebenen einschließlich der Hauptgruppe, 64 Knoten pro Bedingungsbaum. Numerische Zielgrenzen werden geprüft; Farben erlauben nur inerte CSS-Farbwerte. Keine ausführbaren Ausdrücke, HA-Aktionen, URLs, HTML oder Änderungen an Entitäts-/Aktionszielen. Sichtbarkeit ist kein Zugriffsschutz. Gespeicherte Werte, Einstellungen und IDs bleiben erhalten.

**Prüfstand:** 435 Node- und 151 Python-Tests erfolgreich, 46/1 umgebungsbedingt übersprungen. Isolierter Browser: DE/EN/FR, Live-Vorschau einschließlich Attribut 0, verschachtelte Gruppen mit Speichern/Neuladen, Push-Aktualisierung, lokale Schalterstellung und angedockte Geometrie. Frische Vollsicherung auf .193: 384,92 MB, HA 2026.12.2, plus separate App-/Options-/Projektsicherung. Auf .193 mit HA 2026.12.2 geprüft: Entitätsauswahl, Attribut 0, direkte/numerische/bedingte Bindungen, UND/ODER/KEINE, Ausblenden/Deaktivieren, Quellenausfall, DE/EN/FR, Undo/Redo, Speichern/Neuladen, Versionsverlauf und Projektpaket. Push-Test 50 → 75: X 110 → 160 px, Deckkraft 0,5 → 0,75 und Linienanfang 310 → 360 px; lokale Schalterstellung erhalten. Originalprojekte bytegleich, Optionen und App-Schalter unverändert. Testprojekt wiederherstellbar gelöscht, eigene temporäre Zustände entfernt; keine Geräteaktionen.

## English

Select a widget → **WIDGET → Bind properties**. The dialog supports DE/EN/FR.
All new features default to disabled; existing projects need no migration.

- **Property bindings:** select an allowed target, HA entity and optional primitive attribute. Use a direct value, number × factor + offset, or a conditional result with separate true/false outputs.
- Targets: X/Y, width/height, opacity, font size, border width, corner radius, text/background/border color and tooltip. Plain text content is available only for Text. Industrial housing is preserved: only X/Y, opacity and tooltip; connections allow only opacity/tooltip, lineboxes also X/Y.
- **Multiple conditions:** nested All (AND), At least one (OR) and None groups. Compare state/attribute using ==, !=, >, >=, <, <=, Contains, Available or Unavailable. Move/remove entries or add subgroups. Hide or disable the widget when the condition is not met. Existing visibility, group and filter rules still apply.
- **Live preview:** explicitly read current sources and check results without saving. **Apply** changes the draft; then **Save** or use auto-save. Undo, project/page export and version history retain the rules.

Bindings affect runtime, including owned tab surfaces. The editor keeps saved base geometry. Docked connections use resolved geometry, also in responsive layouts. Existing global CSS or fixed internal widget styles may require visual checking. Colors/fonts/borders affect the content container, not arbitrary internal charts or SVG elements.

`0` and `false` remain valid. `on/off` are literal states and are not converted automatically to `true/false`. Missing, unknown, unavailable or invalid sources retain the base value for bindings. Indeterminate conditions count as not met; a definite false AND branch or true OR branch may already determine the result. Available/Unavailable are explicit checks.

Limits: 16 bindings with unique targets, 16 entries per group, four group levels including the root group, 64 nodes per condition tree. Numeric target ranges and inert CSS colors are validated. No executable expressions, HA actions, URLs, HTML or changes to entity/action targets. Visibility is not access control. Saved values, settings and IDs are preserved.

**Verification:** 435 Node and 151 Python tests passed, 46/1 environment-related skips. Isolated browser: DE/EN/FR, live preview including attribute 0, nested groups with save/reload, push updates, local switch state and docked geometry. Fresh .193 full backup: 384.92 MB, HA 2026.12.2, plus app/options/project snapshots. Verified on .193 with HA 2026.12.2: entity selection, attribute 0, direct/numeric/conditional bindings, AND/OR/NONE, hide/disable, source failure, DE/EN/FR, undo/redo, save/reload, history and project package. Push test 50 → 75: X 110 → 160 px, opacity 0.5 → 0.75 and line start 310 → 360 px; local switch state retained. Original projects byte-identical, options and app switches unchanged. Test project recoverably deleted, own temporary states removed; no device actions.

## Français

Sélectionner un widget → **WIDGET → Lier les propriétés**. Dialogue DE/EN/FR.
Les nouvelles fonctions sont désactivées par défaut ; aucune migration des projets existants.

- **Liaisons :** choisir une cible autorisée, une entité HA et éventuellement un attribut primitif. Valeur directe, nombre × facteur + décalage, ou résultat conditionnel avec valeurs distinctes si vrai/faux.
- Cibles : X/Y, largeur/hauteur, opacité, taille du texte, épaisseur de bordure, rayon des coins, couleurs du texte/fond/bordure et infobulle. Texte brut uniquement pour Text. Boîtiers Industrial préservés : X/Y, opacité et infobulle seulement ; connexions : opacité/infobulle, lineboxes également X/Y.
- **Conditions multiples :** groupes imbriqués Toutes (ET), Au moins une (OU) et Aucune. Comparer état/attribut avec ==, !=, >, >=, <, <=, Contient, Disponible ou Indisponible. Déplacer/retirer les éléments ou ajouter des sous-groupes. Masquer ou désactiver le widget si la condition n’est pas remplie. Les règles existantes de visibilité, groupes et filtres restent actives.
- **Aperçu en direct :** relire explicitement les sources sans enregistrer. **Appliquer** modifie le brouillon ; ensuite **Enregistrer** ou utiliser l’enregistrement automatique. Annulation, export de projet/page et historique conservent les règles.

Les liaisons agissent dans le runtime, y compris les onglets appartenant au projet. L’éditeur garde la géométrie de base enregistrée. Les connexions ancrées suivent la géométrie résolue, aussi en disposition adaptative. Les CSS globaux ou styles internes fixes peuvent demander une vérification visuelle. Couleurs/texte/bordures concernent le conteneur du contenu, pas tous les éléments internes des graphiques ou SVG.

`0` et `false` restent valides. `on/off` sont des états littéraux sans conversion automatique en `true/false`. Une source absente, inconnue, indisponible ou invalide conserve la valeur de base. Une condition indéterminée est considérée non remplie ; une branche ET certainement fausse ou OU certainement vraie peut déjà déterminer le résultat. Disponible/Indisponible sont des vérifications explicites.

Limites : 16 liaisons à cibles uniques, 16 éléments par groupe, quatre niveaux de groupes, racine comprise, 64 nœuds par arbre. Validation des plages numériques et des couleurs CSS inertes. Aucune expression exécutable, commande HA, URL, HTML ni modification des cibles d’action/entité. La visibilité ne constitue pas un contrôle d’accès. Valeurs, réglages et identifiants conservés.

**Vérification :** 435 tests Node et 151 Python réussis, 46/1 ignorés selon l’environnement. Navigateur isolé : DE/EN/FR, aperçu avec attribut 0, groupes imbriqués enregistrés/rechargés, mise à jour, état du commutateur local et géométrie ancrée. Sauvegarde complète .193 : 384,92 Mo, HA 2026.12.2, plus copie app/options/projet. Vérifié sur .193 avec HA 2026.12.2 : sélection d’entité, attribut 0, liaisons directes/numériques/conditionnelles, ET/OU/AUCUNE, masquage/désactivation, source indisponible, DE/EN/FR, annulation/rétablissement, enregistrement/rechargement, historique et paquet de projet. Test 50 → 75 : X 110 → 160 px, opacité 0,5 → 0,75 et début de ligne 310 → 360 px ; état du commutateur local conservé. Projets originaux identiques octet par octet, options et interrupteurs de l’app inchangés. Projet de test supprimé de façon récupérable et états temporaires retirés ; aucune commande d’appareil.
