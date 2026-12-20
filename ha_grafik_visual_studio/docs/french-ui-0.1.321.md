# Grafik Visual Studio 0.1.321

## Französische Oberfläche und bereinigte Texte {#french-ui-321}

Neu in **0.1.321**: Die eigene Studio-Oberfläche unterstützt vollständig **Deutsch, English und Français**: Menüs, Dialoge, Werkzeugleisten, Palette, Eigenschaften und Hilfetexte. Unter **Einstellungen → Sprache → App-Sprache** wählen. **Automatisch (Home Assistant)** erkennt auch regionale Angaben wie `fr-FR`, `fr-CH` und `de-DE`; andere Sprachen verwenden Englisch. Die App-Auswahl gilt nur für diesen Browser und bleibt beim Neuladen erhalten.

**Widget-Sprache** ist eine getrennte Projekteinstellung. **Automatisch (App-Sprache)** folgt der gewählten App-Sprache; eine ausdrücklich gewählte Widget-Sprache bleibt erhalten. Bereits vorhandene Sprachoptionen einzelner Widgets oder Dialoge gelten weiterhin. Datumsanzeigen verwenden die aufgelöste Widget-Sprache. Ein Sprachwechsel übersetzt die Oberfläche, ohne Projekte zu migrieren oder neue HA-Verbindungen anzulegen.

**Eigene Texte bleiben wörtlich erhalten:** Projekt-, Seiten- und Widgetnamen, Eingabewerte, Tabellenüberschriften/-daten, Entitäts-IDs, Dateipfade und gespeicherte Auswahlwerte. Auch eigene Namen wie „Speichern“ oder „Einstellungen“ werden nicht übersetzt. Technische Kennungen, CSS-Werte, Marken und externe Anbieterdiagnosen bleiben im Original. Fremde Widget-Pakete benötigen weiterhin eigene Übersetzungen; es erfolgt keine automatische Übersetzung fremder Inhalte.

Alte Hinweise wurden präzisiert: **Editor bereit** ersetzt den Grundgerüst-Text, **Home-Assistant-Entität** ersetzt die alte Object-ID-Beschriftung und **Seitenüberlauf** benennt die bisherige Body-overflow-Auswahl. Schlüssel und Funktionen bleiben kompatibel. Französische Werkzeugleisten zeigen **Modifier** und **Aligner**. Implizite HTML-Auswahlwerte werden vor Übersetzung gesichert, damit übersetzte Beschriftungen keine gespeicherten Werte verändern.

**Prüfstand:** 551 Node-/225 Python-Tests erfolgreich (57/1 übersprungen). Separater Chrome-Test mit automatischem Französisch, DE/EN/FR-Wechsel, Speichern/Neuladen, übersetzten Eigenschaften/Palette, wörtlichen eigenen Inhalten und 390 × 844. Native .193 / HA **2026.12.2** mit vier eigenen Widgets, Editor-/Entitäts-/Datei-/Projektdialogen, Datum und Runtime geprüft; bisherige automatische Browser-Sprache wiederhergestellt. Frische Vollsicherung **734,66 MB** plus App-/Projektsicherung. Originalprojekte bytegenau, Optionen, Paketbestand und Core erhalten; eigene Tests exportiert und bereinigt. Keine Geräte geschaltet und keine Schreib-/Fernsteuerungsrechte erweitert; .197 unverändert.

---

## French interface and clearer legacy labels {#french-ui-321}

New in **0.1.321**: The first-party Studio interface fully supports **Deutsch, English and Français**: menus, dialogs, toolbars, palette, properties and help. Choose **Settings → Language → App language**. **Automatic (Home Assistant)** also recognises regional locales such as `fr-FR`, `fr-CH` and `de-DE`; other languages fall back to English. This app preference applies only to this browser and survives reloads.

**Widget language** is a separate project setting. **Automatic (app language)** follows the selected app language; an explicit widget language remains intact. Existing language options of individual widgets or dialogs still apply. Dates use the resolved widget language. Changing language translates the interface without migrating projects or creating additional HA connections.

**User content stays literal:** project, page and widget names, input values, table headings/data, entity IDs, file paths and stored select values. Even user names such as “Speichern” or “Einstellungen” are never translated. Technical identifiers, CSS values, brands and external provider diagnostics stay original. Third-party widget packages still need their own translations; external content is not automatically translated.

Legacy labels are clearer: **Editor ready** replaces the scaffold message, **Home Assistant entity** replaces the old Object ID label, and **Page overflow** names the previous Body overflow selector. Storage keys and behaviour remain compatible. French toolbars show **Modifier** and **Aligner**. Implicit HTML option values are frozen before translation so translated labels cannot alter stored values.

**Verification:** 551 Node/225 Python tests passed (57/1 skipped). Separate Chrome test with automatic French, DE/EN/FR switching, save/reload, translated properties/palette, literal user content and 390 × 844. Native .193 / HA **2026.12.2** with four own widgets, editor/entity/file/project dialogs, date and runtime checked; original automatic browser preference restored. Fresh full backup **734.66 MB** plus app/project backup. Original projects byte-for-byte, options, packages and Core preserved; own tests exported and cleaned up. No device commands or expanded write/remote-control permissions; .197 unchanged.

---

## Interface française et libellés historiques clarifiés {#french-ui-321}

Nouveau dans **0.1.321** : l’interface propre au Studio prend entièrement en charge **Deutsch, English et Français** : menus, dialogues, barres d’outils, palette, propriétés et aides. Choisir **Paramètres → Langue → Langue de l’application**. **Automatique (Home Assistant)** reconnaît aussi les variantes `fr-FR`, `fr-CH` et `de-DE` ; les autres langues utilisent l’anglais. Ce choix ne concerne que ce navigateur et reste mémorisé après rechargement.

**Langue des widgets** est un réglage distinct du projet. **Automatique (langue de l’application)** suit la langue choisie ; une langue explicitement définie reste conservée. Les options de langue existantes des widgets ou dialogues restent applicables. Les dates suivent la langue résolue des widgets. Le changement de langue traduit l’interface sans migration des projets ni connexion HA supplémentaire.

**Les contenus personnels restent littéraux :** noms des projets, pages et widgets, valeurs saisies, en-têtes/données de tableau, ID d’entité, chemins et valeurs enregistrées des sélections. Même les noms « Speichern » ou « Einstellungen » ne sont pas traduits. Identifiants techniques, valeurs CSS, marques et diagnostics des fournisseurs externes restent d’origine. Les paquets de widgets tiers nécessitent leurs propres traductions ; aucun contenu externe n’est traduit automatiquement.

Les anciens libellés sont clarifiés : **Éditeur prêt** remplace le message de structure initiale, **Entité Home Assistant** remplace l’ancien Object ID et **Débordement de page** désigne l’ancien sélecteur Body overflow. Clés enregistrées et comportement compatibles. Les barres d’outils affichent **Modifier** et **Aligner**. Les valeurs implicites des options HTML sont fixées avant traduction afin de préserver les valeurs enregistrées.

**Vérification :** 551 tests Node/225 Python réussis (57/1 ignorés). Test Chrome séparé : français automatique, changement DE/EN/FR, enregistrement/rechargement, propriétés/palette traduites, contenus personnels littéraux et 390 × 844. Test natif .193 / HA **2026.12.2** avec quatre widgets propres, dialogues éditeur/entités/fichiers/projets, date et runtime ; préférence automatique initiale du navigateur restaurée. Sauvegarde complète récente **734,66 Mo** plus application/projets. Projets initiaux identiques, options, paquets et Core conservés ; essais exportés et nettoyés. Aucun appareil commandé ni droit d’écriture/télécommande élargi ; .197 inchangé.
