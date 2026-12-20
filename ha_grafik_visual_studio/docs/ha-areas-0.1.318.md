# Grafik Visual Studio 0.1.318

## Wetter und Heizung nach HA-Bereich auswählen {#ha-areas-318}

Neu in **0.1.318**: An den Entitätsfeldern von Wetterdiagrammen, Heizraumübersicht, Heizparametern, Technic-Temperatur, Industrial-Wetter/-Heizung und Geräte-Thermostaten gibt es zusätzlich **HA-Bereich auswählen** (Haussymbol). Der bisherige Entitätswähler und direkte Eingaben bleiben verfügbar. Sichtbarkeits- und Überschriftsfelder behalten ihre bisherige Auswahl.

Im Dialog einen Bereich wählen, Entitäten suchen, einen Treffer markieren und **Übernehmen** drücken. **Alle Bereiche** und **Ohne Bereich** sind explizite Möglichkeiten, etwa für eine Wetterentität ohne Raum. Entitätsbereich hat Vorrang vor Gerätebereich. Deaktivierte Geräte/Entitäten, versteckte Entitäten sowie Diagnose-/Konfigurationseinträge und fehlende Zustände werden ausgelassen. `unknown`/`unavailable` bleiben sichtbar; eine vorhandene Zuordnung darf vorbereitet werden, ohne Geräte zu schalten. Thermostatfelder zeigen nur `climate`, das Technic-Sollwertfeld zusätzlich `input_number`. Die übrigen Felder behalten ihre bisherige domänenübergreifende Auswahl; HA-Fähigkeiten werden weiterhin beim Bedienen geprüft.

Nur das gewählte Feld wird nach ausdrücklicher Übernahme geändert. Die gespeicherte `haAreaId` merkt den Auswahlfilter für den nächsten Dialog. **Kein automatischer Raumwechsel im Runtime:** Die konkrete Entitäts-ID bleibt gebunden, auch wenn HA-Bereiche später umbenannt oder Zuordnungen geändert werden. Fehlende Bereiche zeigen keine automatische Ersatzentität. Abbrechen/Escape und Ladefehler ändern keine Bindung; **Neu lesen** verwirft veraltete Treffer. Maximal 200 Treffer, bei Bedarf Suche verfeinern.

Verwendet die vorhandene, nur lesende Bereichskatalog-API. Keine neue HA-Verbindung, kein Timer, keine Änderungen an HA-Bereichen, Helfern, IDs oder Statistiken. Rechte bleiben wirksam. Widgets, CSS-Gruppen, Stilvorlagen und Industrial-Gehäuse bleiben erhalten. Keine Projektmigration und kein neues Pflichtpaket.

**Prüfstand:** 535 Node-/220 Python-Tests erfolgreich (54/1 im allgemeinen Lauf übersprungen). Separater Chrome-Test in DE/EN/FR: Gerätebereich/Entitätsvorrang, Domänen, Suche, Abbrechen, Speichern/Neuladen, unbekannte Bereiche, Fehler/erneutes Laden, wörtliche Texte und 390 × 844. Native Prüfung auf .193 / HA 2026.12.2 mit vier eigenen Widgets und vorhandenen, nur gelesenen HA-Bereichen; keine Geräteschaltungen. Vollsicherung 734,11 MB plus separate App-/Projektsicherung. Originalprojekt und Optionen erhalten, eigene Tests exportiert/bereinigt. .197 unverändert.

---

## Select weather and heating entities by HA area {#ha-areas-318}

New in **0.1.318**: Entity fields of weather charts, heating-room overview, heating parameters, Technic temperature, Industrial weather/heating and device thermostats provide **Select HA area** (house symbol). Existing entity pickers and direct entry remain available. Visibility and heading fields retain their existing selection.

Choose an area, search entities, select a result and press **Apply**. **All areas** and **Without area** are explicit choices, including for weather entities without a room. Entity area overrides device area. Disabled devices/entities, hidden entities, diagnostic/configuration entries and missing states are omitted. `unknown`/`unavailable` remain visible; a binding can be prepared without operating a device. Thermostat fields show `climate` only; the Technic target field also supports `input_number`. Other fields retain their existing cross-domain selection; HA capabilities are still checked when operating devices.

Only the selected field changes after explicit Apply. Saved `haAreaId` remembers the filter for the next dialog. **No automatic runtime room switch:** The explicit entity ID remains bound even if HA areas are renamed or assignments change. Missing areas never select a replacement. Cancel/Escape and loading errors preserve bindings; **Read again** discards stale results. Up to 200 results; refine the search as needed.

Uses the existing read-only registry catalog API. No new HA connection, timer or changes to HA areas, helpers, IDs or statistics. Existing permissions remain effective. Widgets, CSS groups, style templates and Industrial housings are preserved. No project migration or new mandatory package.

**Verification:** 535 Node/220 Python tests passed (54/1 skipped in general suites). Separate Chrome test in DE/EN/FR: device area/entity override, domains, search, cancellation, save/reload, missing areas, failure/retry, literal text and 390 × 844. Native .193 / HA 2026.12.2 testing with four own widgets and existing read-only HA areas; no device switching. Full backup 734.11 MB plus separate app/project backup. Original project and options retained; own tests exported/cleaned up. .197 unchanged.

---

## Choisir météo et chauffage par zone HA {#ha-areas-318}

Nouveau dans **0.1.318** : les champs d’entité des graphiques météo, aperçu des pièces chauffées, paramètres de chauffage, température Technic, météo/chauffage Industrial et thermostats proposent **Choisir la zone HA** (symbole maison). Sélecteur habituel et saisie directe restent disponibles. Les champs de visibilité et d’en-tête gardent leur sélection habituelle.

Choisir une zone, rechercher les entités, sélectionner un résultat puis **Appliquer**. **Toutes les zones** et **Sans zone** sont des choix explicites, par exemple pour une entité météo sans pièce. La zone de l’entité prime sur celle de l’appareil. Appareils/entités désactivés, entités masquées, entrées de diagnostic/configuration et états absents sont exclus. `unknown`/`unavailable` restent visibles ; préparer une association ne commande aucun appareil. Les thermostats affichent uniquement `climate` ; la consigne Technic accepte aussi `input_number`. Les autres champs conservent leur sélection multidomaine ; capacités HA toujours vérifiées lors des commandes.

Seul le champ choisi change après Appliquer. `haAreaId` mémorise le filtre du prochain dialogue. **Aucun changement automatique de pièce dans le runtime :** l’identifiant d’entité reste associé même si les zones HA sont renommées ou réaffectées. Une zone disparue ne sélectionne aucun remplacement. Annuler/Échap et erreur de lecture préservent les associations ; **Relire** abandonne les résultats périmés. 200 résultats au maximum ; préciser la recherche.

Utilise l’API de catalogue existante en lecture seule. Aucune nouvelle connexion HA, minuterie ou modification des zones, assistants, identifiants et statistiques. Droits existants conservés. Widgets, groupes CSS, styles et boîtiers Industrial inchangés. Aucune migration ni nouveau paquet obligatoire.

**Vérification :** 535 tests Node/220 Python réussis (54/1 ignorés dans les suites générales). Test Chrome séparé DE/EN/FR : priorité de zone, domaines, recherche, annulation, enregistrement/rechargement, zone disparue, erreur/relecture, texte littéral et 390 × 844. Test .193 / HA 2026.12.2 avec quatre widgets propres et zones HA existantes en lecture seule ; aucun appareil commandé. Sauvegarde complète de 734,11 Mo plus copie application/projets. Projet initial et options conservés ; tests exportés/nettoyés. .197 inchangé.
