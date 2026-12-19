# Grafik Visual Studio 0.1.314

## Interaktiv: Effekte, Themes und Uhren {#interactive-design-314}

Neu in **0.1.314**: Die Interaktiv-Palette enthält nun 14 Widgets, darunter **Effects**, **Digital Clock** und **Flip Clock**. Digital- und Flip-Uhr sind auch als Inhalt des Universal Elements verfügbar. Sekunden, 12-Stunden-Format, Zeitzone (leer: Browser), Text- und Ziffernfeldfarbe sind einstellbar. Eine ungültige Zeitzone zeigt einen Gedankenstrich. Die Uhren nutzen den vorhandenen gemeinsamen Sekundentakt und benötigen keine HA-Entität.

**Effekte:** Schnee, Regen, Konfetti, Blasen, Sterne, Matrix, Polarlicht und Farbverlauf. Ein eigenes Effektwidget oder die ausdrücklich aktivierte Gruppe **Effekte** eines Interaktiv-Widgets verwenden. Anzahl (höchstens 48), Farbe und Dauer sind begrenzt. Eine optionale Effekt-Entität schaltet die Darstellung bei `on`, `true` oder `1` ein; aus, unbekannt und nicht verfügbar bleiben inaktiv. Die Entität wird ausschließlich gelesen.

**Animierter Rahmen:** Die zusätzliche Gruppe ist zunächst aus. Nach Aktivierung zwischen Pulsieren, Farbzyklus und laufenden Strichen wählen; Farbe, Breite und Dauer einstellen. Effekte und Rahmen fangen keine Klicks ab. Animationen pausieren im Editor und in ausgeblendeten Tabs; reduzierte Bewegung wird berücksichtigt. Die Flip-Uhr animiert nur geänderte Ziffern.

**Themes:** Unter den projektweiten Stilvorlagen **Theme-Vorlage hinzufügen** wählen: Graphit, Hell, Ozean, Wald oder Hoher Kontrast. Jede Auswahl erstellt eine eigene, bearbeitbare Kopie. Erst Übernehmen ändert den Projektentwurf; anschließend speichern und bei Bedarf als Projektstandard zuweisen. Lokale Ausnahmen, vorhandene Werte und Industrial-Gehäuse bleiben erhalten. Projektpakete und Versionsverlauf enthalten die Stilvorlagen.

Dies ist eine eigene HA-Anpassung mit acht begrenzten CSS-Effekten und fünf Stilvorlagen, keine vollständige Portierung der Inventwo-Effekt-/Themeverwaltung oder ein Import ihrer ioBroker-Datenpunkte. Inspiration: [Inventwo 3.4.2](https://github.com/inventwo/ioBroker.vis-2-widgets-inventwo/tree/7b3ae20f9deb210c69d15854d3d4a57ceb5b42da). Neue optionale Gruppen bleiben bei bestehenden Widgets deaktiviert.

**Prüfstand:** 513 Node- und 216 Python-Tests erfolgreich, zusätzlich zwei isolierte Chrome-Tests einschließlich vollständigem Editor/Runtime, gemeinsamer Uhraktualisierung, Effektgrenzen, Mitternacht und Theme-Entwürfen. In den allgemeinen Läufen 49/1 Tests übersprungen; die zwei neuen Browsertests separat ausgeführt. Vollsicherung auf .193: 733,11 MB; separate App-/Projektsicherung vorhanden. Live-Test siehe unten. Keine Geräteschaltungen.


---

## Interactive: effects, themes and clocks {#interactive-design-314}

New in **0.1.314**: the Interactive palette now has 14 widgets, including **Effects**, **Digital Clock** and **Flip Clock**. Digital and flip clocks are also Universal Element content options. Configure seconds, 12-hour format, time zone (blank: browser), text and digit-panel colour. An invalid time zone displays a dash. Clocks use the existing shared one-second service and need no HA entity.

**Effects:** snow, rain, confetti, bubbles, stars, matrix, aurora and gradient. Use the dedicated effect widget or explicitly enable an Interactive widget's **Effects** group. Particle count (maximum 48), colour and duration are bounded. An optional effect entity activates the display for `on`, `true` or `1`; off, unknown and unavailable remain inactive. The entity is read only.

**Animated border:** this additional group starts disabled. Enable pulse, colour cycle or moving dashes and configure colour, width and duration. Effects and borders never capture clicks. Animations pause in the editor and hidden tabs and respect reduced motion. Flip clocks animate only changed digits.

**Themes:** in project style templates choose **Add theme template**: Graphite, Light, Ocean, Forest or High contrast. Each selection adds a separate editable copy. Apply changes the project draft; save afterwards and optionally assign the project default. Local overrides, existing values and Industrial housings are retained. Project packages and version history include the templates.

This is an original HA adaptation with eight bounded CSS effects and five style presets, not a complete port of Inventwo's effect/theme management or an import of its ioBroker data points. Inspiration: [Inventwo 3.4.2](https://github.com/inventwo/ioBroker.vis-2-widgets-inventwo/tree/7b3ae20f9deb210c69d15854d3d4a57ceb5b42da). New optional groups remain disabled for existing widgets.

**Verification:** 513 Node and 216 Python tests passed, plus two isolated Chrome tests including the full editor/runtime, shared clock updates, effect limits, midnight and theme drafts. General suites skipped 49/1 tests; the two new browser tests ran separately. Full .193 backup: 733.11 MB; separate app/project backup complete. See live verification below. No device switching.


---

## Interactif : effets, thèmes et horloges {#interactive-design-314}

Nouveau dans **0.1.314** : la palette Interactive comporte 14 widgets, dont **Effects**, **Digital Clock** et **Flip Clock**. Les horloges numérique et à volets sont également des contenus du Universal Element. Secondes, format 12 heures, fuseau horaire (vide : navigateur), couleurs du texte et du panneau sont réglables. Un fuseau invalide affiche un tiret. Les horloges utilisent le service commun d’une seconde, sans entité HA.

**Effets :** neige, pluie, confettis, bulles, étoiles, matrice, aurore et dégradé. Utiliser le widget dédié ou activer explicitement le groupe **Effets** d’un widget interactif. Nombre (48 maximum), couleur et durée sont bornés. Une entité facultative active l’affichage pour `on`, `true` ou `1` ; arrêt, inconnu et indisponible restent inactifs. L’entité est uniquement lue.

**Bordure animée :** ce groupe supplémentaire est désactivé au départ. Activer pulsation, cycle de couleurs ou tirets mobiles, puis régler couleur, largeur et durée. Effets et bordures n’interceptent aucun clic. Les animations sont suspendues dans l’éditeur et les onglets masqués et respectent la réduction des mouvements. L’horloge à volets anime seulement les chiffres modifiés.

**Thèmes :** dans les modèles de style du projet, choisir **Ajouter un thème** : Graphite, Clair, Océan, Forêt ou Contraste élevé. Chaque choix ajoute une copie indépendante et modifiable. Appliquer modifie le brouillon ; enregistrer ensuite et éventuellement affecter le défaut du projet. Exceptions locales, valeurs existantes et boîtiers Industrial conservés. Les paquets de projet et l’historique contiennent les modèles.

Il s’agit d’une adaptation HA originale avec huit effets CSS bornés et cinq styles, sans portage intégral de la gestion des effets/thèmes Inventwo ni import de ses points de données ioBroker. Inspiration : [Inventwo 3.4.2](https://github.com/inventwo/ioBroker.vis-2-widgets-inventwo/tree/7b3ae20f9deb210c69d15854d3d4a57ceb5b42da). Les nouveaux groupes facultatifs restent désactivés pour les widgets existants.

**Vérification :** 513 tests Node et 216 Python réussis, plus deux tests Chrome isolés : éditeur/runtime complet, mise à jour commune des horloges, limites des effets, minuit et brouillons des thèmes. 49/1 tests ignorés dans les suites générales ; les deux nouveaux tests navigateur exécutés séparément. Sauvegarde complète .193 : 733,11 Mo ; sauvegarde séparée application/projets effectuée. Test réel ci-dessous. Aucun appareil commandé.


**Live-Test .193 / HA 2026.12.2:** 0.1.314 installiert und gestartet. 16 eigene Testwidgets: acht Effekte, drei Rahmenarten, Digital-/Flip-Uhren und Universal-Inhalt. Gemeinsamer Uhrtakt, ungültige Zeitzone, automatische Effektsteuerung über eine künstliche Entität (an → aus → an), pausierte Editoranimationen und klickdurchlässige Rahmen bestätigt. Zwei getrennte Ozean-Kopien gespeichert, allen eigenen Widgets zugewiesen und nach Neuladen geprüft; Eigenschaften in DE/EN/FR geprüft und die Widget-Sprachzuordnung korrigiert. Originalprojekte bytegenau sowie App-Optionen/Paketbestand erhalten. Eigenes Projekt mit Versionsverlauf exportiert und wiederherstellbar gelöscht, künstliche Entität entfernt. Eine gemeinsame HA-Verbindung bleibt bereit. Keine Geräteschaltungen und kein Core-Neustart. ZIP und Dokumentation sind für die Veröffentlichung freigegeben.

**Live .193 / HA 2026.12.2:** installed and started 0.1.314. Sixteen own test widgets covered eight effects, three border modes, digital/flip clocks and Universal content. Shared clock ticks, invalid time zone, automatic effect gating through an artificial entity (on → off → on), paused editor animations and click-through borders verified. Two separate Ocean copies were saved, assigned to all own widgets and checked after reload; DE/EN/FR properties were checked and widget-language selection corrected. Original project bytes and app options/package inventory retained. Own project exported with history and soft-deleted; artificial entity removed. One shared HA connection remains ready. No device switching or Core restart. ZIP and documentation cleared for publication.

**Test réel .193 / HA 2026.12.2 :** 0.1.314 installé et démarré. Seize widgets propres : huit effets, trois bordures, horloges numériques/à volets et contenu Universal. Cadence commune, fuseau invalide, activation automatique par une entité artificielle (marche → arrêt → marche), animations suspendues dans l’éditeur et bordures laissant passer les clics vérifiés. Deux copies Océan indépendantes enregistrées, affectées à tous les widgets propres et contrôlées après rechargement ; propriétés DE/EN/FR vérifiées et choix de langue des widgets corrigé. Projets originaux conservés octet pour octet, options et paquets inchangés. Projet de test exporté avec historique puis supprimé de manière réversible ; entité artificielle retirée. Une connexion HA commune reste prête. Aucun appareil commandé ni redémarrage Core. ZIP et documentation validés pour publication.
