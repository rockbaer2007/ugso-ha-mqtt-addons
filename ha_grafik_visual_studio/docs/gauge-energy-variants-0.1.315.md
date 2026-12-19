# Grafik Visual Studio 0.1.315

## Gauges und Energy: Größen, Quellen und Einspeisung {#gauge-energy-variants-315}

Neu in **0.1.315**: gezielte Variantenprüfung aller zehn Gauges und acht Energy-Typen in vier Größen (96 × 72, 160 × 100, 240 × 240 und 480 × 320), insgesamt 72 lokale Browserfälle. Zusätzlich werden Quellen mit Attributen, automatische Einheitenumrechnung und originale HA-Verlaufs-IDs im vollständigen Editor geprüft. Keine Geräteschaltungen.

**Einspeisung:** Ohne separate Einspeisequelle bleibt die Netzquelle vorzeichenbehaftet: positiver Bezug, negative Einspeisung. Bei gewählter separater positiver Einspeisequelle wird nur der positive Bezugsanteil der Netzquelle verwendet und die Einspeisung einmal abgezogen. Beispiel: Netz −200 W plus separate Einspeisung 200 W ergeben −200 W, nicht −400 W. Ist die gewählte Einspeisequelle unbekannt, bleibt die Netzbilanz unbekannt; echte Null bleibt Null. Verteilung und Autarkie nutzen dieselbe Berechnung.

**Quellen und Einheiten:** Energy wertet Attribute und Umrechnungen selbst aus. Anzeige und Recorder-Anfragen behalten originale Entitäts-IDs statt browserinterner Hilfs-IDs. 2000 W werden bei aktivierter Umrechnung nach kW einmal zu 2 kW. Auch Zweitwerte an Verteilungsknoten berücksichtigen die Quellenoptionen. Unvereinbare Einheiten bleiben unbekannt. Keine Entitäten oder Statistiken werden umbenannt oder migriert; das vorhandene Energy-Paket bleibt verwendbar.

**Kleine Karten:** Energy-Wertzeilen umbrechen innerhalb ihrer Karte; Bedienelemente bleiben auf die Kartenbreite begrenzt. Bei sehr kleinen Karten kann vertikales Scrollen nötig sein. Gauges behalten ihre SVG-Proportionen und gespeicherten Werte, Beschriftungen, Farben und Präzision. Kleine Anzeigen sind kein Ersatz für ausreichend große, gut lesbare Ansichten. Industrial-Gehäuse bleiben unverändert.

**Prüfstand:** 517 Node- und 216 Python-Tests sowie zwei zusätzliche Chrome-Tests erfolgreich. Die allgemeinen Läufe überspringen 51/1 Tests; die neuen Browsertests werden separat ausgeführt. Vollsicherung auf .193: 733,23 MB plus separate App-/Projektsicherung. Die Energy-Fehler wurden zunächst in 0.1.314 mit 39 eigenen Widgets reproduziert; zehn kleine Gauges zeigten dabei keine ungültige Geometrie. Abschlusstest siehe unten.


---

## Gauges and Energy: sizes, sources and export {#gauge-energy-variants-315}

New in **0.1.315**: focused checks of all ten Gauges and eight Energy kinds at four sizes (96 × 72, 160 × 100, 240 × 240 and 480 × 320), totalling 72 local browser cases. Additional full-editor checks cover attributes, automatic unit conversion and original HA history IDs. No device switching.

**Export:** without a separate export source the grid source remains signed: positive import, negative export. With a separate positive export source selected, only the positive import part of the grid source is used and export is subtracted once. Example: grid −200 W plus separate export 200 W produces −200 W, not −400 W. An unknown selected export source leaves the grid balance unknown; real zero stays zero. Distribution and self-sufficiency share the calculation.

**Sources and units:** Energy resolves attributes and conversions itself. Display and Recorder requests retain original entity IDs instead of browser-internal helper IDs. With conversion enabled, 2000 W becomes 2 kW once. Secondary distribution-node values also respect source options. Incompatible units remain unknown. No entities or statistics are renamed or migrated; the existing Energy package remains compatible.

**Small cards:** Energy value rows wrap inside the card and controls remain bounded by its width. Very small cards may require vertical scrolling. Gauges preserve SVG proportions and saved values, labels, colours and precision. Tiny displays do not replace adequately sized, readable views. Industrial housings remain unchanged.

**Verification:** 517 Node and 216 Python tests plus two additional Chrome tests passed. General suites skip 51/1 tests; the new browser tests run separately. Full .193 backup: 733.23 MB plus separate app/project backup. The 0.1.314 baseline used 39 own widgets to reproduce Energy issues and check valid geometry of ten small Gauges. See final live verification below.


---

## Gauges et Energy : tailles, sources et injection {#gauge-energy-variants-315}

Nouveau en **0.1.315** : vérification ciblée des dix Gauges et huit types Energy en quatre tailles (96 × 72, 160 × 100, 240 × 240 et 480 × 320), soit 72 cas locaux dans le navigateur. Les tests de l’éditeur complet couvrent aussi attributs, conversion automatique et identifiants HA originaux de l’historique. Aucun appareil commandé.

**Injection :** sans source séparée, la valeur réseau reste signée : importation positive, injection négative. Avec une source d’injection positive séparée, seule la partie positive de l’importation réseau est utilisée et l’injection est soustraite une fois. Exemple : réseau −200 W et injection séparée 200 W donnent −200 W, pas −400 W. Une source d’injection sélectionnée mais inconnue laisse le bilan inconnu ; un vrai zéro reste zéro. Distribution et autonomie partagent le même calcul.

**Sources et unités :** Energy traite lui-même attributs et conversions. Affichage et requêtes Recorder conservent les identifiants originaux des entités, sans identifiants auxiliaires internes au navigateur. Avec conversion activée, 2000 W deviennent 2 kW une seule fois. Les valeurs secondaires des nœuds respectent aussi les options de source. Les unités incompatibles restent inconnues. Aucun renommage ni migration d’entités/statistiques ; paquet Energy existant compatible.

**Petites cartes :** les lignes Energy reviennent à la ligne dans la carte et les commandes restent limitées à sa largeur. Un défilement vertical peut être nécessaire. Les Gauges conservent proportions SVG, valeurs, libellés, couleurs et précision enregistrés. Une petite taille ne remplace pas une vue suffisamment grande et lisible. Boîtiers Industrial inchangés.

**Vérification :** 517 tests Node et 216 Python, plus deux tests Chrome supplémentaires réussis. 51/1 tests ignorés dans les suites générales ; nouveaux tests navigateur exécutés séparément. Sauvegarde complète .193 : 733,23 Mo, plus sauvegarde séparée application/projets. La vérification initiale en 0.1.314 utilisait 39 widgets propres pour reproduire les erreurs Energy et contrôler la géométrie de dix petites Gauges. Test final ci-dessous.


**Live-Test .193 / HA 2026.12.2:** 0.1.315 installiert und gestartet. Alle 39 eigenen Widgets auf drei Seiten geprüft: zehn kleine und zehn normale Gauges sowie 19 Energy-Varianten. Separate Einspeisung −200 W statt −400 W, unbekannte Quelle ohne falsche Null/Anteile und 2000-W-Attribut als 2 kW bestätigt. Batterie: 60 %, 2 kW, 6 kWh, zwei Stunden; Preisdiagramm mit 24 eigenen Testpreisen einschließlich negativem Preis. Automatische Änderung auf 110 kWh ergab 33 statt 30 EUR; kein manueller Neuabruf. Gauges mit Null, 500, unbekannt und wieder 37,5 ohne ungültige Geometrie; schmale Karten ohne horizontalen Überlauf. Eigene Recorder-Attributabfrage mit originaler Entitäts-ID bestätigt; fehlende historische Ausgangswerte bleiben unbekannt. Originalprojekte bytegenau, Optionen und Paketbestand erhalten. Eigenes Projekt samt Paket/Verlauf exportiert und wiederherstellbar gelöscht, eigenes Energy-Testpaket sowie zehn künstliche Sensorzustände entfernt. Eine gemeinsame HA-Verbindung bleibt bereit. Keine Geräteschaltungen, keine Statistikmigration und kein Core-Neustart.

**Live .193 / HA 2026.12.2:** installed and started 0.1.315. All 39 own widgets on three pages checked: ten small and ten normal Gauges plus 19 Energy variants. Separate export produced −200 W instead of −400 W; missing sources showed no false zero/shares; a 2000-W attribute became 2 kW. Battery: 60 %, 2 kW, 6 kWh, two hours; price chart with 24 own test prices including a negative price. Automatic update to 110 kWh produced 33 instead of 30 EUR without a manual refresh. Gauges handled zero, 500, unknown and 37.5 again with valid geometry; narrow cards had no horizontal overflow. Own Recorder attribute request retained the original entity ID; absent historical baselines remain unknown. Original project bytes, options and package inventory retained. Own project exported with package/history and soft-deleted; own Energy test package and ten artificial sensor states removed. One shared HA connection remains ready. No device switching, statistics migration or Core restart.

**Test réel .193 / HA 2026.12.2 :** 0.1.315 installé et démarré. Les 39 widgets propres de trois pages vérifiés : dix petites Gauges, dix normales et 19 variantes Energy. Injection séparée −200 W au lieu de −400 W, source absente sans faux zéro/parts et attribut 2000 W converti en 2 kW confirmés. Batterie : 60 %, 2 kW, 6 kWh, deux heures ; diagramme de 24 prix de test dont un négatif. Mise à jour automatique à 110 kWh donnant 33 au lieu de 30 EUR, sans actualisation manuelle. Gauges testées avec zéro, 500, inconnu puis 37,5 ; géométrie valide et aucune carte étroite ne déborde horizontalement. Requête Recorder d’attribut avec identifiant original vérifiée ; absence de référence historique laissée inconnue. Projets originaux conservés octet pour octet, options et paquets inchangés. Projet propre exporté avec paquet/historique puis supprimé de manière réversible ; paquet Energy de test et dix états artificiels retirés. Une connexion HA commune reste prête. Aucun appareil commandé, aucune migration de statistiques ni redémarrage Core.
