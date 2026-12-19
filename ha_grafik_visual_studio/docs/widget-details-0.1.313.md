# Widget details 0.1.313 — DE / EN / FR

## Technic-Textzeilen, Material-Texteingaben und Gauge-Details {#widget-details-313}

Neu in **0.1.313**: Technic **1.6.2** ergänzt den Werttyp `text` in Raum und Statusliste. Text-Präfix und Text-Suffix werden unverändert angefügt; Zahlenfolgen wie `00123`, Leerzeichen und Sonderzeichen bleiben Text. `unknown`/`unavailable` bleiben unbekannt. Bool-Zeilen erkennen ON/OFF auch in Großschreibung. Bisherige Felder, Standardwerte und Reihenfolgen sind beim Paketupdate erhalten; neue Felder werden angehängt. Bereits installierte Technic-Pakete bei Bedarf zusätzlich über die Paketverwaltung aktualisieren.

Bei Material bestimmt die Zielentität den Datentyp. `input_text`/`text` behalten Zeichenfolgen auch bei gewählter Zahlentastatur; es wird kein `00123` zu `123` oder `1e3` zu `1000`. Zahlenziele akzeptieren weiterhin Dezimalzahlen und echte Null, leere Eingaben werden nicht zu Null. Browservalidierung und serverseitige Textlängenprüfung bleiben wirksam. Schreibschutz und Berechtigungen bleiben erhalten. Das externe Material-Paket benötigt dafür keine neue Version.

Gauges erhalten die zunächst deaktivierte Gruppe **Beschriftungsdetails**. Nach Aktivierung sind Bezeichnungsfarbe, mehrzeilige Bezeichnung, bei Instrumenten mit Haupteinheit eine eigene Einheitsfarbe und bei numerischen Skalen separate Skalen-Nachkommastellen verfügbar. Unpassende Optionen erscheinen nicht. Wert-Nachkommastellen bleiben getrennt. Ring-Bezeichnungen unterstützen bis zu fünf SVG-Textzeilen. Ohne Aktivierung bleibt die bisherige Darstellung unverändert; Industrial-Gehäuse bleiben unverändert.

**Prüfstand:** 508 Node-Tests und 216 Python-Tests erfolgreich, zusätzlich ein isolierter Test im echten Chrome-Browser. 47/1 Tests in den allgemeinen Läufen übersprungen; der neue Browsertest wurde separat ausgeführt. Live-Test siehe unten. Keine Geräteschaltung in lokalen Tests.


## Technic text rows, Material text input and gauge details {#widget-details-313}

New in **0.1.313**: Technic **1.6.2** adds `text` rows to room/status lists, with literal prefixes/suffixes. Leading zeros, whitespace and accents remain text; unknown/unavailable stay unknown. Boolean rows accept uppercase ON/OFF. Existing defaults, fields and their ordering are preserved; new fields are appended. Update an already installed Technic package separately through package management when needed.

Material uses the target entity domain to determine the write type. `input_text`/`text` retain strings even with a numeric keyboard: `00123` and `1e3` are not coerced. Numeric targets still accept decimals and zero; blank input never becomes zero. Browser validation, server-side text-length limits, read-only settings and permissions remain enforced. The external Material package needs no version change.

The optional **Label details** gauge group defaults to disabled. Enable it for label colour/multiline labels, a separate main-unit colour where applicable and independent numeric scale precision. Irrelevant options are hidden; value precision stays separate. Ring captions support up to five SVG text lines. Existing rendering and Industrial housings remain unchanged when disabled.

**Verification:** 508 Node and 216 Python tests passed, plus one isolated real-Chrome test. General suites skipped 47/1 tests; the new browser test ran separately. See live verification below. No device actions in local tests.


## Lignes Technic, saisie Material et détails des jauges {#widget-details-313}

Nouveau en **0.1.313** : Technic **1.6.2** ajoute les lignes `text` dans les pièces/listes, avec préfixe et suffixe littéraux. Zéros initiaux, espaces et accents sont conservés ; unknown/unavailable restent inconnus. Les booléens acceptent ON/OFF en majuscules. Valeurs par défaut, champs et ordre existants sont conservés ; les nouveaux champs sont ajoutés à la fin. Mettre à jour séparément un paquet Technic déjà installé si nécessaire.

Le domaine de l’entité cible détermine le type envoyé par Material. `input_text`/`text` gardent les chaînes même avec un clavier numérique : `00123` et `1e3` ne sont pas convertis. Les cibles numériques acceptent décimales/zéro ; une saisie vide ne devient pas zéro. Validation du navigateur, limites de longueur côté serveur, lecture seule et droits sont conservés. Le paquet Material externe ne nécessite pas de nouvelle version.

Le groupe facultatif **Détails des libellés** est désactivé par défaut. Il propose couleur/libellé multiligne, couleur de l’unité principale et décimales de l’échelle selon l’instrument. Les options sans effet sont masquées ; la précision de la valeur reste distincte. Les anneaux acceptent cinq lignes SVG. Présentation existante et boîtiers Industrial conservés.

**Vérification :** 508 tests Node et 216 Python réussis, plus un test isolé dans Chrome réel. 47/1 ignorés dans les suites générales ; nouveau test navigateur exécuté séparément. Test réel ci-dessous. Aucun appareil commandé localement.



**Live-Test:** 0.1.313 nach Vollsicherung (732,94 MB) auf .193 / HA 2026.12.2 aktualisiert und gestartet. Eigenes Projekt mit Raum, Statusliste, Material-Eingabe und zwei Vergleichs-Gauges geprüft: `00123` und `1e3` über die echte HA-Texthelfer-Aktion unverändert geschrieben und automatisch in beiden Technic-Anzeigen aktualisiert; ON erkannt. Eigene Einheitsfarbe, mehrzeiliger Text und separate Skalenpräzision bestätigt, deaktivierte Gruppe unverändert. Editor-Optionen und Speicherung geprüft, keine JS-Konsolenfehler. Originalprojekt bytegleich, Optionen/Startschalter erhalten, zwei Testpakete entfernt und Projekt exportiert/wiederherstellbar entfernt. Eine gemeinsame HA-Verbindung; keine Geräteschaltung, kein Core-Neustart. Leere/ungültige Zahlen, Textlängen und weitere Eingabevarianten lokal geprüft; keine vollständige Prüfung aller Widgetoptionen.

**Live verification:** Production 0.1.313 updated/started on .193 / HA 2026.12.2 after a full 732.94 MB backup. Own room/status-list, Material input and two gauge controls verified. Literal values 00123 and 1e3 were sent through the real HA text-helper service and appeared automatically in both Technic displays; uppercase ON, separate unit colour, multiline caption, independent scale precision and disabled-group legacy rendering passed. Editor options/save passed without JS console errors. Original project bytes/options/start flags preserved; two test packages removed, own project exported/recoverably deleted. One shared HA connection; no device switching or Core restart. Blank/invalid numeric writes, text limits and further input variants were tested locally; no exhaustive option claim.

**Test réel :** 0.1.313 mis à jour/démarré sur .193 / HA 2026.12.2 après sauvegarde complète (732,94 Mo). Projet de test : pièce/liste, saisie Material et deux jauges. Les valeurs 00123 et 1e3 sont écrites sans conversion via le service HA du champ texte puis actualisées automatiquement dans les deux affichages Technic. ON majuscule, couleur de l’unité, libellé multiligne, précision de l’échelle et groupe désactivé vérifiés. Options/enregistrement contrôlés sans erreur JS. Projet original identique octet par octet, options/démarrage conservés ; deux paquets retirés, projet exporté/supprimé de façon récupérable. Une connexion HA ; aucun appareil commandé ni Core redémarré. Nombres invalides/vides, longueurs et autres variantes testés localement ; pas de test exhaustif.
