# HA-Seitengenerator / HA page generator / Générateur de pages HA — 0.1.305

## Deutsch

**Seiten → Aus HA erzeugen** öffnet einen Assistenten in DE/EN/FR.

1. Bereiche, Etagen, Labels oder Geräte wählen und gewünschte Quellen markieren. Die Zahl hinter dem Namen berücksichtigt die aktuellen Filter.
2. Optional Domäne, Diagnose-/Konfigurationsentitäten und versteckte Entitäten einstellen. Deaktivierte Entitäten und Geräte sowie Entitäten ohne Zustand bleiben ausgeschlossen. unknown/unavailable werden angezeigt.
3. Die Entitätenliste prüfen und einzelne Einträge oder Suchtreffer abwählen. Die Suche filtert nur die Liste, nicht die Auswahl. Checkboxen und **Suchtreffer abwählen** schließen Einträge aus. Der Domänenfilter begrenzt die erzeugten Inhalte.
4. Namenspräfix und ein bis sechs Editor-Spalten festlegen. Die Vorschau zeigt die tatsächlichen Seitennamen und Entitätszahlen.
5. **Seiten hinzufügen** ergänzt den Projektentwurf. Danach speichern oder Auto-Save nutzen. Abbrechen verändert nichts; Rückgängig/Wiederholen, Seiten-/Projektexport und Versionsverlauf bleiben nutzbar.

Der eigene Bereich einer Entität hat Vorrang vor dem Gerätebereich. Die Etage folgt diesem wirksamen Bereich. Bei Labels zählen die Zuordnungen an Entität, Gerät und wirksamem Bereich gemeinsam. Eine Entität erscheint je erzeugter Seite höchstens einmal; mehrere gewählte Quellen dürfen sie auf unterschiedlichen Seiten zeigen.

Verwendet werden die vorhandenen Geräte-Kacheln: Schalter/input_boolean, einfache/dimmbare/farbige Lichter anhand der gemeldeten Farbmodi und Thermostate; andere Domänen erscheinen als reine Messwert-/Zustandsanzeige. Alle Kacheln starten mit **Nur lesen**. Schaltfreigaben später bewusst am einzelnen Widget bearbeiten. Der Assistent führt keine HA-Aktion aus und verändert weder HA-Zuordnungen noch bestehende Seiten, IDs oder Entitäten.

Je Seite höchstens 20 Kacheln; größere Quellen werden auf fortlaufend benannte Seiten verteilt. Bestehende Namen erhalten einen freien Nummernzusatz. Höchstens 20 Quellen und 20 neue Seiten pro Vorgang, sonst Auswahl verkleinern. Die Runtime nutzt responsive Sektionen; die Editor-Spalten bestimmen nur die gespeicherten Grundpositionen. Die Metadaten werden ausdrücklich neu gelesen; spätere HA-Zuordnungsänderungen verändern erzeugte Seiten nicht automatisch.

Listen zeigen höchstens 200 Quellen bzw. 1.000 Entitätstreffer zugleich; mit Suche eingrenzen. Angaben wie Farben, Geräteausstattung und Rollen basieren auf dem gelesenen Stand. Keine vollständige automatische Gestaltung aller HA-Domänen; zusätzliche Gerätetypen bleiben Roadmap-Punkt 8.

**Prüfstand:** 444 Node- und 155 Python-Tests erfolgreich, 46/1 umgebungsbedingt übersprungen. Isolierter Browser: DE/EN/FR, vier Quellarten, Bereichsüberschreibung, Labels, Filter/Ausschluss, 20/4-Aufteilung, Namenskonflikte, Erzeugen/Undo/Redo/Speichern/Neuladen, Read-only-Runtime und Dialog bei 390 × 844. Frische HA-Vollsicherung auf .193: 385,23 MB, HA 2026.12.2, plus separate App-/Options-/Projektsicherung. Live-Test 0.1.305 erfolgreich; Einzelheiten siehe unten.

## English

**Pages → Generate from HA** opens a DE/EN/FR assistant. Choose areas, floors, labels or devices, then select sources. Counts reflect the active filters. Optionally filter by domain and include diagnostics/configuration or hidden entities. Disabled entities/devices and missing states are excluded; unknown/unavailable are retained.

Review entities and deselect individual rows or search results. Search filters only the list; use checkboxes or **Deselect search results** to exclude entries. The domain filter affects generated content. Set a name prefix and one to six editor columns; preview shows actual page names and counts.

**Add pages** appends to the draft; then save or use auto-save. Cancel changes nothing. Undo/redo, page/project export and history remain available. Existing pages, IDs, entities and HA assignments are preserved; no HA action is executed.

Entity area overrides device area; the floor follows the effective area. Labels combine entity, device and effective area. Entities are unique within each page, but different sources may intentionally repeat them on separate pages. Existing device tiles represent switches/input_boolean, on/off/dimmable/color lights based on reported modes, thermostats, and read-only state/value displays for other domains. All generated tiles start **read-only**; enable controls later per widget deliberately.

Maximum 20 tiles per page, 20 sources and 20 new pages per operation. Larger sources split into numbered pages; existing names are preserved with free numeric suffixes. Runtime uses responsive sections; editor columns set stored base positions only. Explicit refresh reads metadata again; later HA assignment changes do not modify generated pages automatically. Lists show at most 200 sources/1,000 entity matches; refine search. This is not a full domain-specific dashboard designer; more device types remain roadmap point 8.

**Verification:** 444 Node and 155 Python tests passed, 46/1 environment-related skips. Isolated browser: DE/EN/FR, four source kinds, area override, labels, filters/exclusion, 20/4 split, name collisions, generation/undo/redo/save/reload, read-only runtime and 390 × 844 dialog. Fresh .193 full backup: 385.23 MB, HA 2026.12.2, plus app/options/project snapshots. Live 0.1.305 verification passed; details below.

## Français

**Pages → Générer depuis HA** ouvre un assistant DE/EN/FR. Choisir zones, étages, étiquettes ou appareils, puis les sources. Les nombres suivent les filtres actifs. Filtrer éventuellement par domaine et inclure diagnostic/configuration ou entités masquées. Entités/appareils désactivés et états absents exclus ; unknown/unavailable conservés.

Vérifier les entités et désélectionner des lignes ou résultats. La recherche filtre uniquement la liste ; utiliser les cases ou **Désélectionner les résultats** pour exclure des entrées. Le filtre de domaine agit sur le contenu généré. Choisir un préfixe et une à six colonnes d’éditeur ; l’aperçu indique les vrais noms et nombres.

**Ajouter les pages** complète le brouillon ; enregistrer ensuite ou utiliser l’enregistrement automatique. Annuler ne change rien. Annulation/rétablissement, export de page/projet et historique restent disponibles. Pages, identifiants, entités et affectations HA existants conservés ; aucune commande HA exécutée.

La zone de l’entité prime sur celle de l’appareil ; l’étage suit la zone effective. Les étiquettes de l’entité, de l’appareil et de la zone effective sont combinées. Une entité apparaît une fois par page ; des sources différentes peuvent la répéter sur des pages distinctes. Tuiles existantes pour interrupteurs/input_boolean, éclairages simples/variables/colorés selon les modes déclarés, thermostats, et affichage d’état/mesure pour les autres domaines. Toutes commencent en **lecture seule** ; activer volontairement les commandes par widget plus tard.

Maximum 20 tuiles par page, 20 sources et 20 nouvelles pages par opération. Les grandes sources sont divisées en pages numérotées ; suffixes libres pour préserver les noms existants. Runtime avec sections adaptatives ; les colonnes d’éditeur définissent seulement les positions de base. Relire explicitement les métadonnées ; les modifications HA ultérieures n’actualisent pas automatiquement les pages. Listes limitées à 200 sources/1 000 entités affichées ; préciser la recherche. Les types d’appareils supplémentaires restent le point 8 de la feuille de route.

**Vérification :** 444 tests Node et 155 Python réussis, 46/1 ignorés selon l’environnement. Navigateur isolé : DE/EN/FR, quatre sources, priorité de zone, étiquettes, filtres/exclusion, division 20/4, noms, création/annulation/rétablissement/enregistrement/rechargement, runtime en lecture seule et dialogue 390 × 844. Sauvegarde complète .193 : 385,23 Mo, HA 2026.12.2, plus copie app/options/projet. Test réel 0.1.305 réussi ; détails ci-dessous.

## Live verification / Live-Prüfung / Vérification réelle

**DE:** 0.1.305 am 18.12.2026 auf .193 / HA 2026.12.2 erfolgreich aktualisiert und gestartet. Label- und Geräteseiten erzeugt, DE/EN/FR und Filter geprüft; eine Gerätequelle mit 41 Entitäten wurde auf 20/20/1 Kacheln verteilt. Undo/Redo, Speichern/Neuladen, Read-only-Runtime mit Live-Werten sowie Export und Versionsverlauf bestanden. Die drei Bereiche enthalten keine geeigneten Entitäten, Etagen sind nicht eingerichtet; leere Auswahlen wurden korrekt behandelt. Alle vier Quellarten zusätzlich lokal mit Testdaten geprüft. Ursprüngliche Projekte bytegleich, App-Optionen und Startschalter unverändert. Eigenes Testprojekt anschließend wiederherstellbar gelöscht; keine HA-Aktion ausgeführt.

**EN:** 0.1.305 updated and started successfully on .193 / HA 2026.12.2 on 18 December 2026. Label/device pages, DE/EN/FR and filters passed; 41 device entities split into 20/20/1 tiles. Undo/redo, save/reload, read-only runtime with live values, export and history passed. The three areas contain no eligible entities and no floors are configured; empty selections behaved correctly. All four source kinds also covered by local fixtures. Original projects byte-identical, app options/start switches unchanged. Own test project soft-deleted afterwards; no HA action executed.

**FR :** 0.1.305 actualisé et démarré sur .193 / HA 2026.12.2 le 18 décembre 2026. Pages par étiquette/appareil, DE/EN/FR et filtres vérifiés ; 41 entités réparties en 20/20/1 tuiles. Annulation/rétablissement, enregistrement/rechargement, runtime en lecture seule avec valeurs réelles, export et historique réussis. Les trois zones n’ont aucune entité admissible et aucun étage n’est configuré ; sélections vides correctement traitées. Les quatre sources sont aussi couvertes localement. Projets originaux identiques octet par octet, options et démarrage inchangés. Projet de test supprimé de façon récupérable ensuite ; aucune commande HA exécutée.

## Protocol references

Read-only registry command names checked against Home Assistant 2026.12.2:
[areas](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/config/area_registry.py),
[floors](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/config/floor_registry.py),
[labels](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/config/label_registry.py).
