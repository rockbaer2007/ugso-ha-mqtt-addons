// DE/EN/FR widget vocabulary; values and technical IDs are never translated.
const builtinVocabulary=`
Text-Präfix|Text prefix|Préfixe du texte
Text-Suffix|Text suffix|Suffixe du texte
Beschriftungsdetails|Label details|Détails des libellés
Bezeichnungsfarbe|Label colour|Couleur du libellé
Einheitsfarbe|Unit colour|Couleur de l’unité
Skalen-Nachkommastellen|Scale decimal places|Décimales de l’échelle
Mehrzeilige Bezeichnung|Multiline label|Libellé multiligne
text|Text|Texte
HA Grafik – Spezial|HA Graphics – Special|Graphique HA – Spécial
HA Grafik – Gauges|HA Graphics – Gauges|Graphique HA – Jauges
HA Grafik – Datenfluss|HA Graphics – Data flow|Graphique HA – Flux de données
In Runtime verstecken|Hide in runtime|Masquer dans l’exécution
Bearbeiten|Edit|Modifier
Tag-Monat-Jahr|Day-month-year|Jour-mois-année
Monat-Tag-Jahr|Month-day-year|Mois-jour-année
Jahr-Monat-Tag|Year-month-day|Année-mois-jour
2-stellig|2 digits|2 chiffres
4-stellig|4 digits|4 chiffres
24 Stunden|24 hours|24 heures
12 Stunden|12 hours|12 heures
Punkt (.)|Dot (.)|Point (.)
Bindestrich (-)|Hyphen (-)|Tiret (-)
Schrägstrich (/)|Slash (/)|Barre oblique (/)
CSS Allgemein bleibt aktiv, damit Position und Größe gespeichert werden.|CSS General stays active so position and size are saved.|Le CSS général reste actif pour enregistrer la position et la taille.
Optionen dieser Gruppe im gespeicherten Projekt übernehmen|Include this group’s options in the saved project|Inclure les options de ce groupe dans le projet enregistré
Alle Punkte|All points|Tous les points
Raumseite|Room page|Page de pièce
Anschlüsse|Connections|Connexions
Ausgangspunkt|Output point|Point de sortie
Automatisch aktualisieren (60 s)|Refresh automatically (60 s)|Actualiser automatiquement (60 s)
Browser-Ortszeit|Browser local time|Heure locale du navigateur
CSS-Deklarationen verwenden, zum Beispiel font-weight: bold; color: #29c8b5;|Use CSS declarations, for example font-weight: bold; color: #29c8b5;|Utiliser des déclarations CSS, par exemple font-weight: bold; color: #29c8b5;
Datenfluss|Data flow|Flux de données
Den gewählten Andockpunkt aktivieren. Mehrere gültige Linienwerte werden mit Vorzeichen summiert. Ohne gültigen Eingang erscheint --; null ist ein gültiger Wert.|Enable the selected docking point. Multiple valid line values are summed with their signs. Without valid input, -- appears; zero is valid.|Activer le point de connexion choisi. Plusieurs valeurs de ligne valides sont additionnées avec leur signe. Sans entrée valide, -- apparaît ; zéro est valide.
Druckerbild|Printer image|Image de l’imprimante
Druckermodell und Bild|Printer model and image|Modèle et image de l’imprimante
Eigene Widget-Fläche|Own widget surface|Surface propre au widget
Eigenes Bild|Custom image|Image personnalisée
Eingangs-Dockpunkt|Input docking point|Point de connexion d’entrée
Einheiten-Schriftgröße (px)|Unit font size (px)|Taille de police de l’unité (px)
Energie heraus|Energy out|Énergie sortante
Energie hinein|Energy in|Énergie entrante
Farbbalken|Color bar|Barre de couleur
Foto Ihres Druckers (URL oder /local/... Pfad)|Photo of your printer (URL or /local/... path)|Photo de votre imprimante (URL ou chemin /local/...)
Gehäuse-Hintergrundfarbe|Enclosure background color|Couleur de fond du boîtier
Gespiegelt|Mirrored|En miroir
Groß (76 × 82 px)|Large (76 × 82 px)|Grand (76 × 82 px)
Halbe Größe|Half size|Demi-taille
Hintergrund anpassen|Customize background|Personnaliser le fond
Home-Assistant-Entität / Vorschau|Home Assistant entity / preview|Entité Home Assistant / aperçu
Kachel-Eckenradius (px)|Tile corner radius (px)|Rayon des coins de la tuile (px)
Kalenderkachelgröße|Calendar tile size|Taille de tuile du calendrier
Klein (44 × 52 px)|Small (44 × 52 px)|Petit (44 × 52 px)
Komma|Comma|Virgule
Legendentext|Legend text|Texte de légende
Livewert / Vorschauzustand|Live value / preview state|Valeur actuelle / état d’aperçu
Meine Kalender|My calendars|Mes calendriers
Mittel (58 × 64 px)|Medium (58 × 64 px)|Moyen (58 × 64 px)
Modellbezeichnung|Model name|Nom du modèle
Nixieröhre|Nixie tube|Tube Nixie
Nullstellung|Zero position|Position zéro
Nur aktive Andockpunkte erhalten eine Rolle. Eingänge werden mit Vorzeichen summiert; Ausgänge geben den Wert nur bei aktiviertem Haken weiter.|Only active docking points receive a role. Inputs are summed with their signs; outputs pass the value only when enabled.|Seuls les points de connexion actifs reçoivent un rôle. Les entrées sont additionnées avec leur signe ; les sorties transmettent la valeur uniquement lorsqu’elles sont activées.
Patronengröße|Cartridge size|Taille de cartouche
Position des Wertes|Value position|Position de la valeur
Punkt|Dot|Point
Quellfarbe|Source color|Couleur de la source
Rahmenbreite anpassen|Customize frame width|Personnaliser l’épaisseur du cadre
Schriftgröße oben (px, 0 = automatisch)|Top font size (px, 0 = automatic)|Taille de police du haut (px, 0 = automatique)
Schriftgröße unten (px, 0 = automatisch)|Bottom font size (px, 0 = automatic)|Taille de police du bas (px, 0 = automatique)
Sehr klein (36 × 44 px)|Very small (36 × 44 px)|Très petit (36 × 44 px)
Standardgrafik|Default graphic|Image par défaut
Stil|Style|Style
Strichskala|Tick scale|Échelle à graduations
Symbolgröße (px)|Symbol size (px)|Taille du symbole (px)
Tab-Hintergrundfarbe|Tab background color|Couleur de fond de l’onglet
Tab-Inhalt|Tab content|Contenu de l’onglet
Tab-Titel|Tab title|Titre de l’onglet
Tabfläche bearbeiten|Edit tab surface|Modifier la surface de l’onglet
Titel enthält|Title contains|Le titre contient
URL der Weboberfläche (auto = vom Drucker)|Web interface URL (auto = from printer)|URL de l’interface web (auto = depuis l’imprimante)
URL falls Wert|URL for value|URL pour la valeur
Verhältnis 1:1|1:1 ratio|Rapport 1:1
Volle Größe|Full size|Pleine taille
Vorhandene Projektseite|Existing project page|Page de projet existante
Wertanzeige|Value display|Affichage de valeur
Wertausgabe am gewählten aktiven Dockpunkt. Wert-Verbindungen laufen vom Start zum Ziel; ein Konverter-Eingang erlaubt genau eine Quelle.|Value output at the selected active docking point. Value connections run from start to target; a converter input accepts exactly one source.|Sortie de valeur au point de connexion actif choisi. Les connexions vont du départ à la cible ; une entrée de convertisseur accepte exactement une source.
Wertquelle|Value source|Source de valeur
Wie Vorlage|Like template|Comme le modèle
Überlauf X|Overflow X|Débordement X
Überlauf Y|Overflow Y|Débordement Y
Dashboard in widget|Dashboard in widget|Tableau de bord dans le widget
Dashboard|Dashboard|Tableau de bord
Dashboard-Ansicht (optional)|Dashboard view (optional)|Vue du tableau de bord (facultative)
HA-Basis-URL (optional)|HA base URL (optional)|URL de base HA (facultative)
SVG-Line|SVG line|Ligne SVG
Sichtbar|Visible|Visible
Startwidget|Start widget|Widget de départ
Andockpunkt|Docking point|Point de connexion
Links Mitte|Left center|Centre gauche
Rechts Mitte|Right center|Centre droit
Oben 1/4|Top 1/4|Haut 1/4
Oben Mitte|Top center|Centre haut
Oben 3/4|Top 3/4|Haut 3/4
Unten 1/4|Bottom 1/4|Bas 1/4
Unten Mitte|Bottom center|Centre bas
Unten 3/4|Bottom 3/4|Bas 3/4
Rechts 1/4|Right 1/4|Droite 1/4
Rechts 3/4|Right 3/4|Droite 3/4
Links 1/4|Left 1/4|Gauche 1/4
Links 3/4|Left 3/4|Gauche 3/4
Oder aktiver Sammelpunkt|Or active junction|Ou point de jonction actif
Freies X|Free X|X libre
Freies Y|Free Y|Y libre
Ziel|Target|Cible
Zielwidget|Target widget|Widget cible
Pfad und Sammelpunkte|Path and junctions|Trajet et points de jonction
Pfadart|Path type|Type de trajet
Gerade|Straight|Droit
Automatisch rechtwinklig|Automatic right angles|Angles droits automatiques
Kurve|Curve|Courbe
Manueller Zickzack-/Mehrpunktpfad|Manual zigzag/multipoint path|Trajet manuel en zigzag ou multipoint
Linienpunkte|Line points|Points de la ligne
Vertikale Startposition|Vertical start position|Position verticale de départ
Grundfarbe|Base color|Couleur de base
Animationsfarbe|Animation color|Couleur de l’animation
Dicke|Thickness|Épaisseur
Deckkraft|Opacity|Opacité
Linienart|Line style|Style de ligne
Strichlänge|Dash length|Longueur des tirets
Linienenden|Line caps|Extrémités de ligne
Pfeilspitzen|Arrowheads|Pointes de flèche
Am Anfang|At start|Au début
Am Ende|At end|À la fin
Animation|Animation|Animation
Zahlenwert / Teiler ergibt Zyklen pro Sekunde (0,05 bis 20). Ein aktiver SVG LineBox-Ausgang hat Vorrang vor der gewählten Richtungsquelle; Farbe und Linienart bleiben erhalten.|Numeric value / divisor gives cycles per second (0.05 to 20). An active SVG LineBox output overrides the selected direction source; color and line style are retained.|Valeur numérique / diviseur donne les cycles par seconde (0,05 à 20). Une sortie SVG LineBox active remplace la source de direction choisie ; couleur et style sont conservés.
Animationsart|Animation type|Type d’animation
Zweifarbenfluss|Two-color flow|Flux bicolore
Laufende Striche|Moving dashes|Tirets mobiles
Puls|Pulse|Pulsation
Lichtpunkt|Light dot|Point lumineux
Richtungsquelle|Direction source|Source de direction
Manuell|Manual|Manuel
Zahlen-Entität|Numeric entity|Entité numérique
Bool-Entität|Boolean entity|Entité booléenne
Teiler|Divisor|Diviseur
Teiler automatisch anpassen (Zahlen-Entität)|Automatically adjust divisor (numeric entity)|Adapter automatiquement le diviseur (entité numérique)
Zielgeschwindigkeit Zahlen-Entität (Zyklen/s)|Numeric entity target speed (cycles/s)|Vitesse cible de l’entité numérique (cycles/s)
Bool-Richtung umkehren|Reverse Boolean direction|Inverser la direction booléenne
Anfang → Ende|Start → End|Début → Fin
Ende → Anfang|End → Start|Fin → Début
Dauer (Sekunden)|Duration (seconds)|Durée (secondes)
Poti / SVG LineBox-Teiler (bei Übergabe)|Dial / SVG LineBox divisor (when passed)|Diviseur du potentiomètre / SVG LineBox (lors du transfert)
Teiler automatisch anpassen (Poti / SVG LineBox)|Automatically adjust divisor (dial / SVG LineBox)|Adapter automatiquement le diviseur (potentiomètre / SVG LineBox)
Zielgeschwindigkeit Poti / SVG LineBox (Zyklen/s)|Dial / SVG LineBox target speed (cycles/s)|Vitesse cible du potentiomètre / SVG LineBox (cycles/s)
Hauptlinie / Flussgruppe|Main line / flow group|Ligne principale / groupe de flux
Animationstakt der Hauptlinie übernehmen (eigene Farben behalten)|Use main line animation timing (keep own colors)|Utiliser le rythme de la ligne principale (conserver ses couleurs)
Synchronisierung|Synchronization|Synchronisation
Gleicher Takt|Same timing|Même rythme
Am Sammelpunkt synchron ankommen|Arrive at junction together|Arriver ensemble au point de jonction
Kreuzung und z-index|Crossing and z-index|Croisement et z-index
Kreuzungsdarstellung|Crossing display|Affichage du croisement
Überlagerung|Overlay|Superposition
Lücke|Gap|Espace
Brücke / Bogen|Bridge / arc|Pont / arc
z-index-Modus|z-index mode|Mode z-index
Darüber|Above|Au-dessus
Darunter|Below|Au-dessous
Klicks durchlassen|Pass clicks through|Laisser passer les clics
SVG LineBox|SVG LineBox|SVG LineBox
Verbindungspunkt|Connection point|Point de connexion
Kreis anzeigen|Show circle|Afficher le cercle
Durchmesser (px)|Diameter (px)|Diamètre (px)
Randbreite (px)|Border width (px)|Épaisseur du bord (px)
Ausgabewert anzeigen|Show output value|Afficher la valeur de sortie
Über dem Kreis|Above the circle|Au-dessus du cercle
Unter dem Kreis|Below the circle|Au-dessous du cercle
Zahlenhelfer-Ausgabe|Numeric helper output|Sortie vers une aide numérique
Die interne Übergabe bleibt aktiv. Ein optionaler input_number-Helfer erhält die Summe nur bei einer Wertänderung.|Internal transfer stays active. An optional input_number helper receives the sum only when the value changes.|Le transfert interne reste actif. Une aide input_number facultative reçoit la somme uniquement lorsque la valeur change.
Zusätzlich an Zahlenhelfer schreiben|Also write to numeric helper|Écrire aussi dans une aide numérique
Zahlenhelfer|Numeric helper|Aide numérique
SVG LineBox Math|SVG LineBox Math|Calcul SVG LineBox
Berechnung|Calculation|Calcul
Berechnung bearbeiten öffnet die Formel und Rollen A–P. Mehrere Leitungen an einem Eingang werden zuerst summiert. Ungültige Werte stoppen die Ausgabe.|Edit calculation opens the formula and roles A–P. Multiple lines at one input are summed first. Invalid values stop the output.|Modifier le calcul ouvre la formule et les rôles A–P. Plusieurs lignes sur une entrée sont d’abord additionnées. Les valeurs invalides arrêtent la sortie.
Ergebnis anzeigen|Show result|Afficher le résultat
In Runtime ausblenden|Hide in runtime|Masquer dans l’exécution
Icongröße (px)|Icon size (px)|Taille de l’icône (px)
Iconfarbe|Icon color|Couleur de l’icône
Ergebnistextfarbe|Result text color|Couleur du texte du résultat
Zusätzlicher CSS-Stil|Additional CSS style|Style CSS supplémentaire
Farbmesser|Color gauge|Jauge de couleur
Anzahl Farbstufen|Number of color levels|Nombre de niveaux de couleur
Instrument|Gauge|Instrument
Min./Max. anzeigen|Show min./max.|Afficher min./max.
Bogenwinkel (°)|Arc angle (°)|Angle de l’arc (°)
CSS Messinstrument|CSS gauge|Instrument CSS
Aktive Farbe|Active color|Couleur active
Enden abrunden|Round ends|Arrondir les extrémités
Wasserstand|Water level|Niveau d’eau
Wellen animieren|Animate waves|Animer les vagues
Wellenhöhe|Wave height|Hauteur des vagues
Wellendauer (s)|Wave duration (s)|Durée des vagues (s)
Orientierung|Orientation|Orientation
Horizontal|Horizontal|Horizontal
Vertikal|Vertical|Vertical
Batteriezellen|Battery cells|Cellules de batterie
Ladezustand-Entität|Charging state entity|Entité d’état de charge
Ladevorschau|Charging preview|Aperçu de charge
Ladesymbolfarbe|Charging icon color|Couleur de l’icône de charge
Bogenmesser|Arc gauge|Jauge en arc
Drehung (°)|Rotation (°)|Rotation (°)
Segmente|Segments|Segments
Segmentabstand (°)|Segment spacing (°)|Espacement des segments (°)
Von Null aus füllen|Fill from zero|Remplir depuis zéro
Zielwert-Entität|Target value entity|Entité de valeur cible
Zielwert (Vorschau)|Target value (preview)|Valeur cible (aperçu)
Zielmarkierung anzeigen|Show target marker|Afficher le repère cible
Zielfarbe|Target color|Couleur cible
Kompass|Compass|Boussole
Nordversatz (°)|North offset (°)|Décalage du nord (°)
Richtung umkehren|Reverse direction|Inverser la direction
Skala mitdrehen|Rotate scale|Faire tourner l’échelle
Zwischenrichtungen anzeigen|Show intermediate directions|Afficher les directions intermédiaires
Kompasswert|Compass value|Valeur de boussole
Grad und Richtung|Degrees and direction|Degrés et direction
Grad|Degrees|Degrés
Geschwindigkeits-Entität|Speed entity|Entité de vitesse
Geschwindigkeit (Vorschau)|Speed (preview)|Vitesse (aperçu)
Geschwindigkeitseinheit|Speed unit|Unité de vitesse
Linearmesser|Linear gauge|Jauge linéaire
Balken|Bar|Barre
Zeiger|Pointer|Aiguille
Skala anzeigen|Show scale|Afficher l’échelle
Hauptintervalle|Major intervals|Intervalles principaux
Unterteilungen|Subdivisions|Subdivisions
Rundinstrument|Round gauge|Instrument circulaire
Zeigertyp|Pointer type|Type d’aiguille
Instrumentenrahmen|Gauge frame|Cadre de l’instrument
Dünn|Thin|Fin
Metall|Metal|Métal
Ringe|Rings|Anneaux
Anzahl Ringe|Number of rings|Nombre d’anneaux
Legende|Legend|Légende
Seitlich|Side|Sur le côté
Keine|None|Aucun
Ringabstand (px)|Ring spacing (px)|Espacement des anneaux (px)
Tank|Tank|Réservoir
Tankform|Tank shape|Forme du réservoir
Zylinder|Cylinder|Cylindre
Liegender Tank|Horizontal tank|Réservoir horizontal
Prozentwert anzeigen|Show percentage|Afficher le pourcentage
Thermometer|Thermometer|Thermomètre
Skalenseite|Scale side|Côté de l’échelle
Beide|Both|Les deux
Wert-Berechnung|Value calculation|Calcul de valeur
Wert-Verbindung|Value connection|Connexion de valeur
Wert-Konverter|Value converter|Convertisseur de valeur
Konvertierung|Conversion|Conversion
Verschiedene Verlaufsattribute derselben Entität benötigen getrennte Verlaufwidgets.|Different history attributes of the same entity require separate history widgets.|Les attributs historiques différents d’une même entité nécessitent des widgets de suivi séparés.
`.trim().split('\n').map(row=>row.split('|'));
export const restVocabulary=[
...builtinVocabulary,
['Widget-Sprache','Widget language','Langue du widget'],
['Climate-Steuerung','Climate controls','Commandes climatiques'],
['Heiz-/Kühlbereich','Heating/cooling range','Plage chauffage/refroidissement'],
['Betriebsart','HVAC mode','Mode de fonctionnement'],
['Voreinstellung','Preset','Préréglage'],
['Lüftermodus','Fan mode','Mode du ventilateur'],
['Schwenkmodus','Swing mode','Mode d’oscillation'],
['Horizontal schwenken','Horizontal swing','Oscillation horizontale'],
['Soll-Feuchtigkeit','Target humidity','Humidité cible'],
['Ein-/Ausschalten','Power controls','Marche/arrêt'],
['Unterer Sollwert','Lower target','Consigne basse'],
['Oberer Sollwert','Upper target','Consigne haute'],
['Bereich übernehmen','Apply range','Appliquer la plage'],
['Ungültiger Temperaturbereich','Invalid temperature range','Plage de température invalide'],
['Befehl an HA übergeben','Submitted to HA','Transmis à HA'],
['Climate-Aktion fehlgeschlagen','Climate action failed','Échec de l’action climatique'],
['Keine gewählte Climate-Funktion verfügbar','No selected Climate function available','Aucune fonction climatique choisie disponible'],
['heat','Heat','Chauffage'],['cool','Cool','Refroidissement'],['heat_cool','Heat/cool','Chauffage/refroidissement'],['auto','Automatic','Automatique'],['dry','Dry','Déshumidification'],['fan_only','Fan only','Ventilation seule'],
['eco','Eco','Éco'],['away','Away','Absent'],['boost','Boost','Renforcé'],['comfort','Comfort','Confort'],['home','Home','Présent'],['sleep','Sleep','Sommeil'],['activity','Activity','Activité'],['none','None','Aucun'],
];
restVocabulary.push(...`
HA-Quellen und Einheiten|HA sources and units|Sources et unités HA
Quelle prüfen|Check source|Vérifier la source
Quellenprüfung|Source check|Vérification des sources
Quelle nicht verfügbar|Source unavailable|Source indisponible
Attribut nicht verfügbar|Attribute unavailable|Attribut indisponible
Numerische Quelle erforderlich|Numeric source required|Source numérique requise
Quell- und Zieleinheit erforderlich|Source and target units required|Unités source et cible requises
Einheiten sind nicht kompatibel|Units are incompatible|Unités incompatibles
Einheiten automatisch umrechnen|Convert units automatically|Convertir les unités automatiquement
Zieleinheit|Target unit|Unité cible
Attribut und automatische Umrechnung sind optional. Bestehende Quellen und Faktoren bleiben erhalten.|Attributes and automatic conversion are optional. Existing sources and factors are retained.|Attributs et conversion automatique facultatifs. Sources et facteurs existants conservés.
Quelle|Source|Source
Wert|Value|Valeur
Einheit|Unit|Unité
Zustand|State|État
Attribut|Attribute|Attribut
Nicht numerisch|Not numeric|Non numérique
Native Schreibziele bleiben unverändert.|Native write targets remain unchanged.|Les cibles d’écriture natives restent inchangées.
JSON-Struktur prüfen|Check JSON structure|Vérifier la structure JSON
Quelle ist strukturiert|Source is structured|Source structurée
Automatische Einheiten ersetzen den bisherigen Quellenfaktor.|Automatic units replace the previous source factor.|Les unités automatiques remplacent l’ancien facteur de source.
`.trim().split('\n').map(row=>row.split('|')));
restVocabulary.push(...`
Unbekannt|Unknown|Inconnu
Wird übertragen …|Sending …|Transmission …
Aktion fehlgeschlagen. Zustand prüfen und erneut versuchen.|Action failed. Check the state and retry.|Échec de l’action. Vérifier l’état et réessayer.
Aktion fehlgeschlagen. Zustand prüfen.|Action failed. Check state.|Échec de l’action. Vérifier l’état.
Nur Anzeige|Display only|Affichage seul
Soll, Ist und Stellmotor im Verlauf|Target, actual and actuator history|Historique consigne, température et actionneur
Keine aufgezeichneten Temperaturen|No recorded temperatures|Aucune température enregistrée
Soll|Target|Consigne
Ist|Actual|Actuelle
Verlauf wird geladen …|Loading history …|Chargement de l’historique …
Soll / Ist: ° · Stellmotor: % (rechte Achse)|Target / actual: ° · actuator: % (right axis)|Consigne / actuelle : ° · actionneur : % (axe droit)
Verlauf nicht verfügbar. HA-Recorder und Aufzeichnung prüfen.|History unavailable. Check HA Recorder and recording.|Historique indisponible. Vérifier HA Recorder et l’enregistrement.
7 Tage|7 days|7 jours
Schließen|Close|Fermer
Fenster und Rollo|Window and blind|Fenêtre et volet
Kontakt unbekannt|Unknown contact|Contact inconnu
Aktion fehlgeschlagen. Bitte erneut versuchen.|Action failed. Please try again.|Échec de l’action. Réessayer.
Rolloposition (0 = geschlossen, 100 = offen)|Blind position (0 = closed, 100 = open)|Position du volet (0 = fermé, 100 = ouvert)
Rolloposition|Blind position|Position du volet
Automatik → Manuell|Automatic → Manual|Automatique → Manuel
Ein|On|Marche
Aus|Off|Arrêt
Raum öffnen|Open room|Ouvrir la pièce
Raumseite|Room page|Page de pièce
Wird geschaltet …|Switching …|Commutation …
Ungebunden|Unbound|Sans liaison
Keine Raumtabelle verfügbar|No room table available|Aucun tableau de pièces disponible
Anzahl offener Räume unbekannt|Open room count unknown|Nombre de pièces ouvertes inconnu
Alle Fenster geschlossen|All windows closed|Toutes les fenêtres fermées
Räume mit offenen Fenstern|Rooms with open windows|Pièces avec fenêtres ouvertes
Keine Fensterliste verfügbar|No window list available|Aucune liste de fenêtres disponible
Offen|Open|Ouvert
Geschlossen|Closed|Fermé
Bitte ein HA-Benachrichtigungsziel konfigurieren.|Configure an HA notification destination.|Configurer une destination de notification HA.
Priorität|Priority|Priorité
Wichtig|Important|Important
Dringend|Urgent|Urgent
Nachricht|Message|Message
Senden|Send|Envoyer
Editor-Vorschau – Versand nur in der Runtime.|Editor preview – sending is available in runtime only.|Aperçu éditeur – envoi uniquement en exécution.
Bitte eine Nachricht eingeben.|Enter a message.|Saisir un message.
Wird übergeben …|Submitting …|Transmission …
An Home Assistant übergeben. Zustellung nicht bestätigt.|Submitted to Home Assistant. Delivery not confirmed.|Transmis à Home Assistant. Livraison non confirmée.
Übergabe fehlgeschlagen. Nachricht bleibt erhalten.|Submission failed. Message retained.|Échec de transmission. Message conservé.
Verlauf-Entitäten auswählen|Select history entities|Choisir les entités d’historique
Recorder-Verlauf nicht verfügbar|Recorder history unavailable|Historique Recorder indisponible
Zurück|Previous|Précédent
Heute|Today|Aujourd’hui
Weiter|Next|Suivant
Autarkie|Self-sufficiency|Autonomie
Eigenverbrauch|Self-consumption|Autoconsommation
Ruhe|Idle|Repos
Laden|Charging|Charge
Entladen|Discharging|Décharge
Gespeicherte Energie|Stored energy|Énergie stockée
Netz|Grid|Réseau
Preis|Price|Prix
Aktueller Preis|Current price|Prix actuel
Lädt…|Loading…|Chargement…
Grundgebühr|Base fee|Abonnement
Gesamtkosten|Total cost|Coût total
Keine gültigen Daten|No valid data|Aucune donnée valide
Einheiten unterscheiden sich|Units differ|Les unités diffèrent
Einheit und Multiplikatoren anpassen|Adjust units and factors|Adapter unités et facteurs
Tage|days|jours
Alle Kalender ausgeblendet|All calendars hidden|Tous les calendriers masqués
Keine Kalender gefunden|No calendars found|Aucun calendrier trouvé
Vorlauf|Supply|Départ
Rücklauf|Return|Retour
Kessel|Boiler|Chaudière
Pumpe|Pump|Pompe
Brenner|Burner|Brûleur
Störungsstatus|Fault status|État de défaut
Heizung mit Temperaturen, Pumpen- und Brennerstatus, Störung und Tankfüllstand|Heating system with temperatures, pump and burner status, fault and tank level|Chauffage avec températures, état de pompe/brûleur, défaut et niveau de cuve
Eigene Einstellungen|Own settings|Réglages propres
Keine Seite|No page|Aucune page
Icon oder Bild auswählen|Choose icon or image|Choisir une icône ou image
Seiten auswählen|Select pages|Choisir les pages
HA-Dashboard auswählen|Choose HA dashboard|Choisir le tableau de bord HA
eigene Farbe|custom color|couleur personnalisée
Optionen im Projekt speichern|Save options in project|Enregistrer les options dans le projet
aktivieren|Enable|Activer
vollständig aktivieren oder deaktivieren|Enable or disable entirely|Activer ou désactiver entièrement
Widget-Sprache für das Projekt|Project widget language|Langue des widgets du projet
Kacheleinstellungen|Tile settings|Réglages des tuiles
Alle Kalender werden automatisch erkannt und sind zunächst eingeblendet.|All calendars are detected and initially visible.|Tous les calendriers sont détectés et affichés initialement.
SONNIG|SUNNY|ENSOLEILLE
KLARE NACHT|CLEAR NIGHT|NUIT CLAIRE
BEWÖLKT|CLOUDY|NUAGEUX
TEILS WOLKIG|PARTLY CLOUDY|PARTIELLEMENT NUAGEUX
REGEN|RAIN|PLUIE
STARKREGEN|HEAVY RAIN|FORTE PLUIE
SCHNEE|SNOW|NEIGE
SCHNEEREGEN|SLEET|PLUIE ET NEIGE
HAGEL|HAIL|GRELE
GEWITTER|THUNDER|ORAGE
GEWITTER|THUNDERSTORM|ORAGE
NEBEL|FOG|BROUILLARD
WINDIG|WINDY|VENTEUX
KEIN WETTER|NO WEATHER|METEO INDISPONIBLE
FEUCHTE|HUM|HUMIDITE
WIND|WIND|VENT
`.trim().split('\n').map(row=>row.split('|')));
restVocabulary.push(...`
Status|State|État
original|Original|Original
7-Segment – LED|7-segment – LED|7 segments – LED
16-Segment – LED|16-segment – LED|16 segments – LED
16-Segment – LCD|16-segment – LCD|16 segments – LCD
METEORED-Wetter-Widget|METEORED weather widget|Widget météo METEORED
Auswahl|Selection|Sélection
Desktop-PC|Desktop PC|Ordinateur
Button (Power)|Button (power)|Bouton (alimentation)
Bettlampe|Bedside lamp|Lampe de chevet
Hängelampe|Pendant lamp|Lampe suspendue
Hängelampe rund|Round pendant lamp|Lampe suspendue ronde
Schreibtischlampe|Desk lamp|Lampe de bureau
Spots|Spots|Spots
LED-Streifen RGB|RGB LED strip|Ruban LED RGB
Tischlampe|Table lamp|Lampe de table
Lüfter|Fan|Ventilateur
Schlüssel|Key|Clé
Steckdose|Socket|Prise
es|Spanish|Espagnol
it|Italian|Italien
nl|Dutch|Néerlandais
`.trim().split('\n').map(row=>row.split('|')));
restVocabulary.push(...`
Abschnitte|Sections|Sections
Abschnitte senkrecht|Vertical sections|Sections verticales
Abstand (px)|Spacing (px)|Espacement (px)
Abstand zwischen Zeilen|Row spacing|Espacement des lignes
Achsenfarbe|Axis color|Couleur des axes
Achsentyp|Axis type|Type d’axe
Aktuelle Stunde|Current hour|Heure actuelle
Aktuelle Woche|Current week|Semaine actuelle
Allgemeine Heizparameter|General heating parameters|Paramètres généraux du chauffage
Allgemeines Diagramm|General chart|Graphique général
Anwesend|Present|Présent
Anzahl Farbbereiche|Number of color ranges|Nombre de plages de couleur
Anzahl Schalter|Number of switches|Nombre d’interrupteurs
Anzahl Zeilen|Number of rows|Nombre de lignes
Anzahl der Patronen|Number of cartridges|Nombre de cartouches
Anzahl der Serien|Number of series|Nombre de séries
Anzeige sichtbar|Display visible|Affichage visible
Anzeigeart|Display type|Type d’affichage
Attribut (leer = Zustand)|Attribute (empty = state)|Attribut (vide = état)
Ausgabe (release = Loslassen, continuous = beim Ziehen)|Output (release = on release, continuous = while dragging)|Sortie (release = au relâchement, continuous = pendant le glissement)
Ausgang|Output|Sortie
Entität|Entity|Entité
Entität (optional)|Entity (optional)|Entité (facultative)
Entität (leer = Poti)|Entity (empty = potentiometer)|Entité (vide = potentiomètre)
Entität (leer = Schieberegler)|Entity (empty = slider)|Entité (vide = curseur)
number/input_number-Entität|number/input_number entity|Entité number/input_number
Autarkie und Eigenverbrauch|Self-sufficiency and self-consumption|Autonomie et autoconsommation
Automatisch schließen (Sekunden, 0 = aus)|Auto-close (seconds, 0 = off)|Fermeture automatique (secondes, 0 = arrêt)
Balkendiagramm für zwei Wochen|Two-week bar chart|Histogramme sur deux semaines
Batterie|Battery|Batterie
Batteriemodul|Battery module|Module batterie
Batteriespeicher|Battery storage|Stockage par batterie
Bedien-Schrittweite|Control step|Pas de commande
Bei Klick außerhalb schließen|Close on outside click|Fermer au clic extérieur
Beispieldaten ohne Entitäten|Example data without entities|Données d’exemple sans entités
Beispieldaten ohne Wetterentität|Example data without weather entity|Données d’exemple sans entité météo
Benachrichtigungs-Entität (notify.send_message)|Notification entity (notify.send_message)|Entité de notification (notify.send_message)
Betreff / Nachrichtenüberschrift|Subject / message heading|Objet / titre du message
Bezugspreis je kWh|Import price per kWh|Prix d’achat par kWh
Bildschirm-Hintergrund|Screen background|Fond de l’écran
Bis Wert (letzter Bereich endet am Maximum)|Up to value (last range ends at maximum)|Jusqu’à la valeur (dernière plage au maximum)
Blindelement|Blank element|Élément vide
Boolean-Entität|Boolean entity|Entité booléenne
Breite in Rastereinheiten|Width in grid units|Largeur en unités de grille
Brennerstatus|Burner status|État du brûleur
CSS Diagramm|CSS chart|CSS graphique
Clock – Date|Clock – Date|Horloge – Date
Container-Abstand links (px)|Container left padding (px)|Marge gauche du conteneur (px)
Darstellung (ticks = Striche, ring = Farbring)|Display (ticks = marks, ring = color ring)|Affichage (ticks = graduations, ring = anneau coloré)
Daten|Data|Données
Daten und Bedienung|Data and controls|Données et commandes
Datenattribut (optional)|Data attribute (optional)|Attribut de données (facultatif)
Datenpunkt (EIN/AUS)|Data point (ON/OFF)|Point de données (marche/arrêt)
Datenpunkte|Data points|Points de données
Datenreihen|Data series|Séries de données
Datenstruktur|Data structure|Structure des données
Datum|Date|Date
Datum (YYYY-MM-DD, leer = heute)|Date (YYYY-MM-DD, empty = today)|Date (YYYY-MM-DD, vide = aujourd’hui)
Datum anzeigen|Show date|Afficher la date
Datum fett|Bold date|Date en gras
Datums-Schriftgröße|Date font size|Taille de police de date
Datumsfarbe|Date color|Couleur de date
Datumsformat X-Achse|X-axis date format|Format de date de l’axe X
Datumssprache|Date language|Langue de date
Desktop-PC-AN|Desktop PC on|Ordinateur allumé
Dezimalstellen|Decimal places|Décimales
Dezimaltrennzeichen|Decimal separator|Séparateur décimal
Diagramm|Chart|Graphique
Dienstag|Tuesday|Mardi
Vorschauwert|Preview value|Valeur d’aperçu
Differenz berechnen|Calculate difference|Calculer la différence
Dimmer – Light|Dimmer – Light|Variateur – Lumière
Display|Display|Affichage
Display Ein/Aus|Display on/off|Affichage marche/arrêt
Donnerstag|Thursday|Jeudi
Doppelpunkte blinken|Blink colons|Clignotement des deux-points
Drucker|Printer|Imprimante
Druckermodell|Printer model|Modèle d’imprimante
Druckstatus|Print status|État d’impression
Dynamischer Strompreis|Dynamic electricity price|Prix dynamique de l’électricité
EIN (Vorschau)|ON (preview)|Marche (aperçu)
Ein/Aus mit Helligkeit verknüpfen|Link power and brightness|Lier marche/arrêt et luminosité
Ein/Aus|On/off|Marche/arrêt
Einblenden Datum|Show date|Afficher la date
Einblenden Kalender Name|Show calendar name|Afficher le nom du calendrier
Eingang|Input|Entrée
Eingangsentität (Leistung)|Input entity (power)|Entité d’entrée (puissance)
Einheit aus Entität|Unit from entity|Unité de l’entité
Einheit des zweiten Werts|Second value unit|Unité de la seconde valeur
Einheiten-LED|Unit LED|LED d’unité
Einspeisung (optional)|Export (optional)|Injection (facultative)
Einspeisung|Export|Injection
Energiefluss|Energy flow|Flux d’énergie
Energiekosten|Energy costs|Coûts énergétiques
Energieverbrauch|Energy consumption|Consommation d’énergie
Ereignisse ausklappen|Expand events|Développer les événements
Erzeugung|Production|Production
Farbbereich|Color range|Plage de couleur
Farben|Colors|Couleurs
Farbmodus|Color mode|Mode de couleur
Fenster offen (Vorschau)|Window open (preview)|Fenêtre ouverte (aperçu)
Fensterliste|Window list|Liste des fenêtres
Fensterlisten-Entität|Window list entity|Entité de liste des fenêtres
Fensterlistenattribut (optional)|Window list attribute (optional)|Attribut de liste des fenêtres (facultatif)
Fensterstatus-Übersicht|Window status overview|Vue des états des fenêtres
Feste Position verwenden|Use fixed position|Utiliser une position fixe
Feuchtigkeit|Humidity|Humidité
Entität (%)|Entity (%)|Entité (%)
Fluss animieren|Animate flow|Animer le flux
Flusspfeile|Flow arrows|Flèches de flux
Flussrichtung umkehren|Reverse flow direction|Inverser le sens du flux
Format|Format|Format
Freitag|Friday|Vendredi
Führende Null beim Tag|Leading zero in day|Zéro initial du jour
Führende Nullen|Leading zeros|Zéros initiaux
Füllstand|Fill level|Niveau de remplissage
Füllstandsfarbe|Fill color|Couleur de remplissage
Ganzzahlstellen|Integer digits|Chiffres entiers
Gauge/Poti – 270°|Gauge/potentiometer – 270°|Jauge/potentiomètre – 270°
Gehäuse und Farben|Housing and colors|Boîtier et couleurs
Gespeicherte Energie (kWh, optional)|Stored energy (kWh, optional)|Énergie stockée (kWh, facultative)
Gewählter Raum|Selected room|Pièce sélectionnée
Griff|Handle|Poignée
Grundgebühr je Tag|Base fee per day|Abonnement par jour
Gäste anwesend|Guests present|Invités présents
Günstig|Cheap|Économique
Günstige / teure Stunden|Cheap / expensive hours|Heures économiques / chères
HA-Benachrichtigungsaktion|HA notification action|Action de notification HA
Haus|House|Maison
Hausverbrauch (optional)|House consumption (optional)|Consommation de la maison (facultative)
Heizkreis|Heating circuit|Circuit de chauffage
Heizkreispumpenstatus|Heating circuit pump status|État de pompe de chauffage
Heizkreistemperatur|Heating circuit temperature|Température du circuit de chauffage
Heizparameter-Entitäten|Heating parameter entities|Entités des paramètres de chauffage
Heizperiode aktiv|Heating period active|Période de chauffage active
Heizung|Heating|Chauffage
Heizung – Kessel und Öltank|Heating – boiler and oil tank|Chauffage – chaudière et cuve à fioul
Helligkeit (Vorschau)|Brightness (preview)|Luminosité (aperçu)
Helligkeit|Brightness|Luminosité
Entität (0–100)|Entity (0–100)|Entité (0–100)
Heute Feiertag|Holiday today|Jour férié aujourd’hui
ID der Zeitauswahl (optional)|Time selector ID (optional)|ID du sélecteur de période (facultatif)
Icon|Icon|Icône
Icon auswählen|Choose icon|Choisir l’icône
Icon-Farbe|Icon color|Couleur de l’icône
Icon-Größe (%)|Icon size (%)|Taille de l’icône (%)
Im zweiten Diagramm anzeigen|Show in second chart|Afficher dans le second graphique
Industrie-Uhr – Nixie / LED / LCD|Industrial clock – Nixie / LED / LCD|Horloge industrielle – Nixie / LED / LCD
Industrie-Wetter – LCD / LED|Industrial weather – LCD / LED|Météo industrielle – LCD / LED
Industriestyle|Industrial style|Style industriel
Inhalt|Content|Contenu
Innenabstand (px)|Padding (px)|Marge intérieure (px)
Ist-Temperatur|Actual temperature|Température actuelle
Jahresformat|Year format|Format d’année
Jetzt feiern|Party now|Fête maintenant
Kalender +|Calendar +|Calendrier +
Kaltwasser|Cold water|Eau froide
Kaltwassertemperatur|Cold water temperature|Température d’eau froide
Kaminmodus|Fireplace mode|Mode cheminée
Kapazität (kWh)|Capacity (kWh)|Capacité (kWh)
Kesseltemperatur|Boiler temperature|Température de chaudière
Kippschalter – 1 bis 4|Toggle switches – 1 to 4|Interrupteurs à levier – 1 à 4
Klickmodus|Click mode|Mode de clic
Klickverhalten / Popup|Click behavior / popup|Comportement du clic / fenêtre
Knoten|Node|Nœud
Konfiguration|Configuration|Configuration
Kontakt invertieren|Invert contact|Inverser le contact
Koppelpunkte immer anzeigen|Always show docking points|Toujours afficher les points de liaison
Kühlmodus|Cooling mode|Mode refroidissement
LCD-Hintergrundfarbe|LCD background color|Couleur du fond LCD
LCD-Segmentfarbe|LCD segment color|Couleur des segments LCD
LED-Farbe Aus|LED off color|Couleur LED arrêt
LED-Farbe Ein|LED on color|Couleur LED marche
LED-Leuchtfarbe|LED glow color|Couleur de lueur LED
Ladezustand (%)|State of charge (%)|État de charge (%)
Ladezustand (SoC)|State of charge (SoC)|État de charge (SoC)
Leistung|Power|Puissance
Leistungseinheit|Power unit|Unité de puissance
Leistungsrichtung|Power direction|Sens de puissance
Letzte Änderung: Fenster geschlossen|Last change: window closed|Dernier changement : fenêtre fermée
Letzte Änderung: Fenster offen|Last change: window open|Dernier changement : fenêtre ouverte
Linear-Gauge / Schieberegler|Linear gauge / slider|Jauge linéaire / curseur
Linear-Gauge / Schieberegler – Schmal|Linear gauge / slider – slim|Jauge linéaire / curseur – étroit
Luftfeuchtigkeit|Humidity|Humidité
Sensor|Sensor|Capteur
Manuell (Vorschau)|Manual (preview)|Manuel (aperçu)
Max. Temperaturfarbe|Maximum temperature color|Couleur de température maximale
Max.-Temperatur|Maximum temperature|Température maximale
Maximale Stunden (0 = alle)|Maximum hours (0 = all)|Heures maximales (0 = toutes)
Maximale Termine|Maximum events|Événements maximaux
Meinen Vermieter informieren|Notify my landlord|Informer mon propriétaire
Messwert|Reading|Mesure
Meteored-Widget-ID|Meteored widget ID|ID du widget Meteored
Min. Temperaturfarbe|Minimum temperature color|Couleur de température minimale
Min.-Temperatur|Minimum temperature|Température minimale
Mittwoch|Wednesday|Mercredi
Modus invertieren|Invert mode|Inverser le mode
Modus: Entität (aus = Auto, ein = Manuell)|Mode: entity (off = auto, on = manual)|Mode : entité (arrêt = auto, marche = manuel)
Monat und Wochentag tauschen|Swap month and weekday|Permuter mois et jour de semaine
Monatsformat|Month format|Format de mois
Montag|Monday|Lundi
Nach Tag gruppieren|Group by day|Grouper par jour
Nach Tag und Kalender gruppieren|Group by day and calendar|Grouper par jour et calendrier
Nachrichtentyp|Message type|Type de message
Name fett|Bold name|Nom en gras
Name horizontale Ausrichtung|Name horizontal alignment|Alignement horizontal du nom
Name vertikale Ausrichtung|Name vertical alignment|Alignement vertical du nom
Namens-Schriftgröße|Name font size|Taille de police du nom
Namensfarbe|Name color|Couleur du nom
Netz (positiv = Bezug, negativ = Einspeisung)|Grid (positive = import, negative = export)|Réseau (positif = achat, négatif = injection)
Netzbezug|Grid import|Achat réseau
Numerische Entität (0–100 %)|Numeric entity (0–100 %)|Entité numérique (0–100 %)
Nur ab jetzt|Only from now|Seulement à partir de maintenant
Offene Räume|Open rooms|Pièces ouvertes
Attribut (optional)|Attribute (optional)|Attribut (facultatif)
Ohne Eingang eingeschaltet|On without input|Activé sans entrée
Ohne Karte|Without card|Sans carte
Patrone|Cartridge|Cartouche
Patronen|Cartridges|Cartouches
Platz für Minuszeichen|Space for minus sign|Place pour signe moins
Popup-Breite|Popup width|Largeur de fenêtre
Popup-Eckenradius|Popup corner radius|Rayon des coins de fenêtre
Popup-Hintergrundfarbe|Popup background color|Couleur du fond de fenêtre
Popup-Höhe|Popup height|Hauteur de fenêtre
Popup-Position X|Popup X position|Position X de fenêtre
Popup-Position Y|Popup Y position|Position Y de fenêtre
Popup-Rahmenbreite|Popup border width|Largeur de bordure de fenêtre
Popup-Rahmenfarbe|Popup border color|Couleur de bordure de fenêtre
Position der Bezeichnung|Label position|Position du libellé
Position der Y-Achse|Y-axis position|Position de l’axe Y
Positive Leistung bedeutet|Positive power means|La puissance positive signifie
Positive Leistung bedeutet Laden|Positive power means charging|La puissance positive signifie charge
Preisdaten|Price data|Données de prix
Preise|Prices|Prix
Preisfarben|Price colors|Couleurs de prix
Preisfeld (leer = automatisch)|Price field (empty = automatic)|Champ du prix (vide = automatique)
Raumhintergrundfarbe|Room background color|Couleur du fond de pièce
Raumname|Room name|Nom de pièce
Raumname: Fenster geschlossen|Room name: window closed|Nom de pièce : fenêtre fermée
Raumname: Fenster offen|Room name: window open|Nom de pièce : fenêtre ouverte
Raumtabelle|Room table|Tableau des pièces
Raumtabellen-Entität|Room table entity|Entité du tableau des pièces
Regen|Rain|Pluie
Regen anzeigen|Show rain|Afficher la pluie
Regeneinheit|Rain unit|Unité de pluie
Regenfarbe|Rain color|Couleur de pluie
Regenwahrscheinlichkeit|Rain probability|Probabilité de pluie
Regenwahrscheinlichkeit anzeigen|Show rain probability|Afficher la probabilité de pluie
Regenwahrscheinlichkeitfarbe|Rain probability color|Couleur de probabilité de pluie
Regenwahrscheinlichkeitswerte|Rain probability values|Valeurs de probabilité de pluie
Regenwerte|Rain values|Valeurs de pluie
Regler-Hintergrund|Control background|Fond du réglage
Reihenfolge|Order|Ordre
Richtungssymbol anzeigen|Show direction symbol|Afficher le symbole de direction
Rollo invertieren|Invert cover|Inverser le volet
Rollo: cover-Entität|Cover: cover entity|Volet : entité cover
Rolloposition (Vorschau)|Cover position (preview)|Position du volet (aperçu)
Room – Overlay|Room – Overlay|Pièce – Superposition
Samstag|Saturday|Samedi
Schalter|Switch|Interrupteur
Schalterfarbe|Switch color|Couleur de l’interrupteur
Schildbeschriftung|Sign label|Libellé de plaque
Schließen-Button anzeigen|Show close button|Afficher le bouton de fermeture
Schriftgröße (px)|Font size (px)|Taille de police (px)
Segment- und Einheitenfarbe|Segment and unit color|Couleur des segments et unités
Segmentanzeige|Segment display|Affichage à segments
Seitenzähler|Page counter|Compteur de pages
Sekunden anzeigen|Show seconds|Afficher les secondes
Separate Einspeisung (optional)|Separate export (optional)|Injection séparée (facultative)
Serien-Entität|Series entity|Entité de série
Serienfarbe|Series color|Couleur de série
Serienname|Series name|Nom de série
Serientyp|Series type|Type de série
Skalenfarbe|Scale color|Couleur de l’échelle
Skalenmaximum|Scale maximum|Maximum de l’échelle
Skalenminimum|Scale minimum|Minimum de l’échelle
Skalenteilung|Scale division|Graduation de l’échelle
Skalenwerte anzeigen|Show scale values|Afficher les valeurs de l’échelle
Solar-Modul|Solar module|Module solaire
Solarpanel mit Standfuß|Solar panel with base|Panneau solaire avec pied
Soll-Temperatur|Target temperature|Température cible
Sonne oder Wolken|Sun or clouds|Soleil ou nuages
Sonntag|Sunday|Dimanche
Sortierung|Sorting|Tri
Standort-Entität (optional)|Location entity (optional)|Entité de lieu (facultative)
Stapel-Kopfteil|Stack head|Tête de pile
Startwert / Vorschauwert|Initial / preview value|Valeur initiale / d’aperçu
Startzustand|Initial state|État initial
Status – List|Status – List|État – Liste
Statusbeschriftung|Status label|Libellé d’état
Statusfarbe Aus|Off status color|Couleur d’état arrêt
Statusfarbe Ein|On status color|Couleur d’état marche
Statusmeldung anzeigen|Show status message|Afficher le message d’état
Statusmeldung|Status message|Message d’état
Statuszeile|Status row|Ligne d’état
Statuszeilen|Status rows|Lignes d’état
Stellen (einschließlich Minuszeichen)|Digits (including minus sign)|Chiffres (signe moins inclus)
Stellmotor|Actuator|Actionneur
Störungsanzeige|Fault indicator|Indicateur de défaut
Störungsfarbe|Fault color|Couleur de défaut
Switch – Boolean|Switch – Boolean|Interrupteur – Booléen
Symbol Energie heraus|Energy out symbol|Symbole énergie sortante
Symbol Energie hinein|Energy in symbol|Symbole énergie entrante
Tabellenattribut (optional)|Table attribute (optional)|Attribut de tableau (facultatif)
Tagesdatum|Day date|Date du jour
Tagesmaximum|Daily maximum|Maximum journalier
Tagesminimum/-maximum anzeigen|Show daily minimum/maximum|Afficher minimum/maximum journalier
Tagesminimum|Daily minimum|Minimum journalier
Tankfüllstand|Tank level|Niveau de cuve
Tarif|Tariff|Tarif
Temperatur|Temperature|Température
Temperatur anzeigen|Show temperature|Afficher la température
Temperatur-Maximalwerte|Maximum temperature values|Valeurs de température maximale
Temperatur-Minimalwerte|Minimum temperature values|Valeurs de température minimale
Temperatureinheit|Temperature unit|Unité de température
Teuer|Expensive|Cher
Theme|Theme|Thème
Thermostat – Temperature|Thermostat – Temperature|Thermostat – Température
Trennzeichen|Separator|Séparateur
Uhr|Clock|Horloge
Uhrzeit|Time|Heure
Uhrzeit anzeigen|Show time|Afficher l’heure
Uhrzeit fett|Bold time|Heure en gras
Uhrzeit-Schriftgröße|Time font size|Taille de police de l’heure
Uhrzeitfarbe|Time color|Couleur d’heure
Urlaub abwesend|Holiday away|Vacances absent
Urlaub zu Hause|Holiday at home|Vacances à domicile
Verbrauch|Consumption|Consommation
Verbrauchsvergleich|Consumption comparison|Comparaison de consommation
Vergütung je kWh|Export compensation per kWh|Rémunération d’injection par kWh
Verknüpfung|Binding|Liaison
Verlauf|History|Historique
Verlauf (HA-Recorder)|History (HA Recorder)|Historique (HA Recorder)
Verlauf Stellmotor-Farbe|Actuator history color|Couleur d’historique de l’actionneur
Verlauf berechnen|Calculate history|Calculer l’historique
Verlaufslinie Farbe (Ist)|Actual history line color|Couleur de ligne historique actuelle
Verlaufslinie Farbe (Soll)|Target history line color|Couleur de ligne historique cible
Vorhersageattribut (JSON)|Forecast attribute (JSON)|Attribut de prévision (JSON)
Vorschau|Preview|Aperçu
Vorschau (Tage)|Preview (days)|Aperçu (jours)
Vorschau-Daten (JSON)|Preview data (JSON)|Données d’aperçu (JSON)
Vorschau-Fensterliste (JSON)|Preview window list (JSON)|Liste d’aperçu des fenêtres (JSON)
Vorschau-Raumtabelle (HTML)|Preview room table (HTML)|Tableau d’aperçu des pièces (HTML)
Vorschauwert / Text|Preview value / text|Valeur d’aperçu / texte
Vorwoche|Previous week|Semaine précédente
Warmwasser|Hot water|Eau chaude
Warmwassertemperatur|Hot water temperature|Température d’eau chaude
Warnschwelle (%)|Warning threshold (%)|Seuil d’alerte (%)
Wechselrichter Solo|Standalone inverter|Onduleur autonome
Weitere Entitäten (kommagetrennt)|Additional entities (comma-separated)|Entités supplémentaires (séparées par virgules)
Werte-Spalten-Versatz (px)|Value column offset (px)|Décalage de colonne de valeurs (px)
Wetter-/JSON-Entität|Weather/JSON entity|Entité météo/JSON
Wetter-Widget|Weather widget|Widget météo
Wetterdisplay|Weather display|Affichage météo
Wetterentität|Weather entity|Entité météo
Windgeschwindigkeit|Wind speed|Vitesse du vent
Window – Wall|Window – Wall|Fenêtre – Mur
Wippschalter – 1 bis 4|Rocker switches – 1 to 4|Interrupteurs à bascule – 1 à 4
Wochentag|Weekday|Jour de semaine
Wochentag ausschreiben|Full weekday name|Nom complet du jour de semaine
Wochenwerte anzeigen|Show weekly values|Afficher les valeurs hebdomadaires
Wolken|Clouds|Nuages
Wolken anzeigen|Show clouds|Afficher les nuages
Wolkenfarbe|Cloud color|Couleur des nuages
Wolkenwerte|Cloud values|Valeurs des nuages
Währung|Currency|Devise
X-Achse|X axis|Axe X
X-Schlüssel|X key|Clé X
Y-Schlüssel|Y key|Clé Y
Zahlenfarbe|Number color|Couleur des chiffres
Zeige Dauer|Show duration|Afficher la durée
Zeige Ort|Show location|Afficher le lieu
Zeige Trenner|Show separators|Afficher les séparateurs
Zeige Wochentag|Show weekday|Afficher le jour de semaine
Zeige Zeit|Show time|Afficher l’heure
Zeige bevorstehende Ereignisse|Show upcoming events|Afficher les événements à venir
Zeige leere Tage|Show empty days|Afficher les jours vides
Zeile|Row|Ligne
Zeilen waagerecht anordnen|Arrange rows horizontally|Disposer les lignes horizontalement
Zeilen-Schriftgröße|Row font size|Taille de police des lignes
Zeilenbezeichnung|Row label|Libellé de ligne
Zeitfeld (leer = automatisch)|Time field (empty = automatic)|Champ horaire (vide = automatique)
Zeitpunkte|Time points|Instants
Zeitraum|Period|Période
Zeitraumauswahl|Period selection|Sélection de période
Zeitzone|Time zone|Fuseau horaire
Zirkulation|Circulation|Circulation
Zirkulationspumpenstatus|Circulation pump status|État de pompe de circulation
Zusatzknoten|Additional nodes|Nœuds supplémentaires
Zusätzliche Sensoren|Additional sensors|Capteurs supplémentaires
Zweiter Wert|Second value|Seconde valeur
Zählwerk|Counter|Compteur
Zählwerk – Schmal|Counter – slim|Compteur – étroit
Öffnungskontakt|Opening contact|Contact d’ouverture
Öl zum Brenner|Oil to burner|Fioul vers brûleur
Überschriftenfarbe|Heading color|Couleur de titre
Übersicht über Heizräume|Heating room overview|Vue des pièces chauffées
and|AND|ET
or|OR|OU
ascending|Ascending|Croissant
descending|Descending|Décroissant
black|Black|Noir
blue|Blue|Bleu
bool|Boolean|Booléen
cloud|Cloud|Nuage
column|Column|Colonne
comma|Comma|Virgule
continuous|Continuous|Continu
counter|Counter|Compteur
daily|Daily|Quotidien
dark|Dark|Sombre
dot|Dot|Point
ein-aus|ON/OFF (German)|Marche/arrêt (allemand)
email|Email|Courriel
full|Full|Complet
green|Green|Vert
history|History|Historique
home-assistant|Home Assistant|Home Assistant
hourly|Hourly|Horaire
in|In|Entrée
individual|Individual|Individuel
ink|Ink|Encre
inkjet|Inkjet|Jet d’encre
light|Light|Clair
live|Live|En direct
local|Local|Local
long|Long|Long
mfp|Multifunction printer|Imprimante multifonction
middle|Middle|Milieu
mirrored|Mirrored|En miroir
numeric|Numeric|Numérique
office|Office printer|Imprimante de bureau
on-off|ON/OFF|Marche/arrêt
one-zero|1/0|1/0
out|Out|Sortie
popup|Popup|Fenêtre
red|Red|Rouge
release|On release|Au relâchement
ring|Ring|Anneau
row|Row|Ligne
short|Short|Court
space|Space|Espace
sun|Sun|Soleil
switchView|Switch view|Changer de vue
ticks|Ticks|Graduations
toner|Toner|Toner
white|White|Blanc
yellow|Yellow|Jaune
`.trim().split('\n').map(row=>row.split('|')));
